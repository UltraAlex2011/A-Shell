// Renders a design canvas (marked beforehand with prep.py) in the browser and takes it apart:
//   scene.json  texts (position, font, color, slot), animations (keyframes, timing), tiles, canvases
//   plate-*.png static graphics per tile and rest (without text, animated parts and canvases)
//   sprite-*.png per animated element (without transform), identical pictures only once
// node capture.js <url> <outdir> <w> <h> [warteMs] [aktionenJSON]
// Build tool only (needs Brave + playwright-core), never at shell runtime.
const { chromium } = require(process.env.PW || 'playwright-core');
const fs = require('fs');
const crypto = require('crypto');

(async () => {
  const [,, url, out, w, h, wait = '5000', actions = '[]'] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.BROWSER || '/usr/bin/brave', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  if (process.env.FONTS) await p.route(/fonts\.googleapis\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: fs.readFileSync(process.env.FONTS, 'utf8').replace(/url\(\/fs/g, 'url(' + new URL(url).origin + '/fs') }));
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(+wait);
  for (const a of JSON.parse(actions)) {
    if (a.click) await p.mouse.click(a.click[0], a.click[1]);
    if (a.eval) await p.evaluate(a.eval);
    if (a.wait) await p.waitForTimeout(a.wait);
  }
  // stop animations (state at 0) so everything is reproducible
  const scene = await p.evaluate(() => {
    let n = 0;
    document.querySelectorAll('*').forEach(e => { e.dataset.cid = String(n++); });
    const R = (r) => [+r.x.toFixed(2), +r.y.toFixed(2), +r.width.toFixed(2), +r.height.toFixed(2)];
    const opa = (e) => { let o = 1; for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden') return 0; o *= +c.opacity; } return o; };
    const anims = document.getAnimations().filter(a => a.effect && a.effect.target);
    const animated = new Set(anims.map(a => a.effect.target));
    const inAnim = (e) => { for (let x = e; x; x = x.parentElement) if (animated.has(x)) return x; return null; };
    const tileOf = (e) => { const t = e.closest && e.closest('[data-tile]'); return t ? t.dataset.tile : ''; };
    const texts = [];
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t = tw.nextNode(); t; t = tw.nextNode()) {
      const s = t.nodeValue; if (!s.trim()) continue;
      const e = t.parentElement; if (!e || ['STYLE', 'SCRIPT', 'TEXTAREA', 'TITLE'].includes(e.tagName)) continue;
      const o = opa(e); if (o < 0.01) continue;
      const rg = document.createRange(); rg.selectNodeContents(t); const rs = [...rg.getClientRects()].filter(r => r.width > 0);
      if (!rs.length) continue;
      const c = getComputedStyle(e), box = e.getBoundingClientRect();
      const an = inAnim(e);
      texts.push({ cid: +e.dataset.cid, text: s, rects: rs.map(R), box: R(box), font: [c.fontFamily, c.fontSize, c.fontWeight, c.fontStyle], ls: c.letterSpacing,
        lh: c.lineHeight, color: c.color, fill: c.webkitTextFillColor, align: c.textAlign, ws: c.whiteSpace, ov: c.textOverflow, op: +o.toFixed(3), shadow: c.textShadow,
        hole: (e.closest('[data-t]') || {}).dataset?.t || '', tile: tileOf(e), anim: an ? +an.dataset.cid : -1, svg: e instanceof SVGElement, tf: c.transform, wm: c.writingMode, tt: c.textTransform, valign: c.verticalAlign });
    }
    const A = anims.map(a => {
      const e = a.effect.target, c = getComputedStyle(e), tm = a.effect.getTiming();
      return { cid: +e.dataset.cid, tag: e.tagName, name: a.animationName || '', kf: a.effect.getKeyframes().map(k => { const o = {}; for (const x in k) if (!['composite', 'computedOffset'].includes(x)) o[x] = k[x]; o.offset = k.computedOffset; return o; }),
        dur: tm.duration, delay: tm.delay, iter: tm.iterations, dir: tm.direction, easing: tm.easing, fill: tm.fill, t: a.currentTime, origin: c.transformOrigin, tile: tileOf(e), op: opa(e) };
    });
    const tiles = [...document.querySelectorAll('[data-tile]')].map(e => ({ key: e.dataset.tile, cid: +e.dataset.cid, box: R(e.getBoundingClientRect()) }));
    const canv = [...document.querySelectorAll('canvas')].map(e => ({ cid: +e.dataset.cid, box: R(e.getBoundingClientRect()), tile: tileOf(e) }));
    return { texts, anims: A, tiles, canvases: canv };
  });
  // animations to base state: cancel (base style without animation values)
  // stop the page's frame loops (otherwise it redraws every frame and everything gets sluggish)
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; document.getAnimations().forEach(a => a.pause()); });
  await p.waitForTimeout(300);
  await p.addStyleTag({ content: '*{-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}html,body{background:transparent!important}canvas{visibility:hidden!important}' });
  const animCids = [...new Set(scene.anims.map(a => a.cid))];
  // plates: animated parts off, each tile isolated
  const isolate = (keep, hideCids) => p.evaluate(([keep, hide]) => {
    // remember the elements' own opacity (often from data slots) and restore it exactly
    document.querySelectorAll('[data-iso]').forEach(e => { const [v, pr] = JSON.parse(e.dataset.iso); if (v) e.style.setProperty('opacity', v, pr); else e.style.removeProperty('opacity'); e.removeAttribute('data-iso'); });
    const off = (e) => { if (!e.dataset.iso) e.dataset.iso = JSON.stringify([e.style.getPropertyValue('opacity'), e.style.getPropertyPriority('opacity')]); e.style.setProperty('opacity', '0', 'important'); };
    hide.forEach(c => { const e = document.querySelector(`[data-cid="${c}"]`); if (e) off(e); });
    if (keep === null) return;
    const ks = keep.map(c => document.querySelector(`[data-cid="${c}"]`));
    const onPath = new Set(); ks.forEach(k => { for (let x = k; x; x = x.parentElement) onPath.add(x); });
    onPath.forEach(x => { if (ks.includes(x)) return; [...x.children].forEach(ch => { if (!onPath.has(ch)) off(ch); }); });
  }, [keep, hideCids]);
  const shot = async (file, box, pad) => {
    const x = Math.max(0, Math.floor(box[0] - pad)), y = Math.max(0, Math.floor(box[1] - pad));
    const x2 = Math.min(+w, Math.ceil(box[0] + box[2] + pad)), y2 = Math.min(+h, Math.ceil(box[1] + box[3] + pad));
    if (x2 - x < 1 || y2 - y < 1) return null;
    const buf = await p.screenshot({ clip: { x, y, width: x2 - x, height: y2 - y }, omitBackground: true });
    fs.writeFileSync(out + '/' + file, buf);
    return [x, y, x2 - x, y2 - y];
  };
  scene.plates = [];
  // What is drawn before the first (opaque) canvas is not visible in the design; ancestors without their own surface
  await p.evaluate(() => {
    const cv = document.querySelector('canvas'); if (!cv) return;
    const anc = new Set(); for (let x = cv.parentElement; x; x = x.parentElement) anc.add(x);
    anc.forEach(x => { x.style.setProperty('background', 'transparent', 'important'); x.style.setProperty('box-shadow', 'none', 'important'); });
    const all = [...document.body.querySelectorAll('*')];
    for (const e of all) { if (e === cv) break; if (!anc.has(e) && !e.contains(cv)) e.style.setProperty('visibility', 'hidden', 'important'); }
  });
  // photograph canvases (shaders/effects) one by one while they are still visible
  for (const [i, c] of scene.canvases.entries()) {
    await isolate([c.cid], []);
    await p.evaluate((cid) => { document.querySelectorAll('canvas').forEach(e => e.style.setProperty('visibility', e.dataset.cid === String(cid) ? 'visible' : 'hidden', 'important')); }, c.cid);
    const f = `canvas-${i}.png`;
    c.file = f; c.rect = await shot(f, c.box, 0);
  }
  await p.evaluate(() => { document.querySelectorAll('canvas').forEach(e => e.style.setProperty('visibility', 'hidden', 'important')); });
  const tileCids = scene.tiles.map(t => t.cid);
  // rest: all tiles off
  await isolate(null, [...animCids, ...tileCids]);
  scene.plates.push({ key: '', file: 'plate-rest.png', rect: await shot('plate-rest.png', [0, 0, +w, +h], 0) });
  console.log('platte rest');
  for (const t of scene.tiles) {
    await isolate([t.cid], animCids);
    const f = `plate-${t.key}.png`;
    scene.plates.push({ key: t.key, file: f, rect: await shot(f, t.box, 28) });
  }
  // sprites: each animated element isolated, animation cancelled, without transform
  scene.sprites = {};
  const seen = {};
  const sig = await p.evaluate((cids) => Object.fromEntries(cids.map(c => { const e = document.querySelector(`[data-cid="${c}"]`); const r = e.getBoundingClientRect();
    return [c, e.outerHTML.replace(/ data-cid="\d+"/g, '').replace(/animation[^;"]*;?/g, '') + '|' + Math.round(r.width) + 'x' + Math.round(r.height)]; })), animCids);
  const bySig = {};
  let done = 0;
  for (const c of animCids) {
    if (++done % 50 === 0) console.log('sprites', done, '/', animCids.length);
    const info = await p.evaluate((c) => {
      const e = document.querySelector(`[data-cid="${c}"]`);
      e.getAnimations().forEach(a => a.cancel());
      const op0 = +getComputedStyle(e).opacity;
      e.style.setProperty('transform', 'none', 'important'); e.style.setProperty('opacity', '1', 'important');
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      return { box: [r.x, r.y, r.width, r.height], op0, dash: e instanceof SVGGeometryElement ? { d: e.getAttribute('d'), ctm: (() => { const m = e.getScreenCTM(); return [m.a, m.b, m.c, m.d, m.e, m.f]; })(), stroke: cs.stroke, sw: cs.strokeWidth, da: cs.strokeDasharray, cap: cs.strokeLinecap, fill: cs.fill, op: cs.strokeOpacity } : null };
    }, c);
    scene.sprites[c] = info;
    if (info.dash) continue; // the stroke chaser light is drawn natively
    if (bySig[sig[c]]) { info.file = bySig[sig[c]]; info.rect = [Math.max(0, Math.floor(info.box[0]) - 2), Math.max(0, Math.floor(info.box[1]) - 2)]; continue; }
    await isolate([c], animCids.filter(x => x !== c));
    const buf = await p.screenshot({ clip: { x: Math.max(0, Math.floor(info.box[0]) - 2), y: Math.max(0, Math.floor(info.box[1]) - 2), width: Math.max(1, Math.ceil(info.box[2]) + 4), height: Math.max(1, Math.ceil(info.box[3]) + 4) }, omitBackground: true }).catch(() => null);
    if (!buf) continue;
    const hsh = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 12);
    if (!seen[hsh]) { fs.writeFileSync(`${out}/sprite-${hsh}.png`, buf); seen[hsh] = 1; }
    info.file = `sprite-${hsh}.png`; bySig[sig[c]] = info.file; info.rect = [Math.max(0, Math.floor(info.box[0]) - 2), Math.max(0, Math.floor(info.box[1]) - 2)];
  }
  fs.writeFileSync(out + '/scene.json', JSON.stringify(scene));
  console.log('texte', scene.texts.length, 'anim', scene.anims.length, 'platten', scene.plates.length, 'sprites', Object.keys(seen).length);
  await b.close();
})();
