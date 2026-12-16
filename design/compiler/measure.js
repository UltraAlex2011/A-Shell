// Measures every element instance of a canvas marked with tree.py in the browser:
// position (without transforms), computed styles, SVG attributes, text layout. Output: measure.json
//   node measure.js <url> <out.json> [w h waitMs]   (build tool only: Brave + playwright-core)
const { chromium } = require(process.env.PW || 'playwright-core');
const fs = require('fs');
(async () => {
  const [,, url, out, w = '2560', h = '1080', wait = '4000'] = process.argv;
  const b = await chromium.launch({ executablePath: process.env.BROWSER || '/usr/bin/brave', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  if (process.env.FONTS) await p.route(/fonts\.googleapis\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: fs.readFileSync(process.env.FONTS, 'utf8').replace(/url\(\/fs/g, 'url(' + (process.env.FONTS_BASE || new URL(url).origin + '/fs')) }));
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(+wait);
  console.log('fonts', await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight).join(', ')));
  const res = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const HP = ['display', 'visibility', 'opacity', 'position', 'backgroundColor', 'backgroundImage', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
      'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'borderTopStyle', 'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius',
      'color', 'fontFamily', 'fontWeight', 'fontSize', 'fontStyle', 'letterSpacing', 'lineHeight', 'textAlign', 'whiteSpace', 'textTransform', 'textOverflow', 'overflow', 'overflowX', 'overflowY',
      'transform', 'transformOrigin', 'translate', 'scale', 'rotate', 'zIndex', 'pointerEvents', 'paddingLeft', 'paddingTop', 'paddingRight', 'paddingBottom', 'writingMode', 'cursor', 'clipPath', 'boxShadow', 'mixBlendMode', 'filter', 'left', 'top', 'width', 'height', 'boxSizing', 'perspective', 'perspectiveOrigin', 'transformStyle'];
    const SP = ['display', 'visibility', 'opacity', 'fill', 'fillOpacity', 'fillRule', 'stroke', 'strokeWidth', 'strokeOpacity', 'strokeLinecap', 'strokeLinejoin', 'strokeDasharray', 'strokeDashoffset', 'strokeMiterlimit',
      'transform', 'transformOrigin', 'clipPath', 'color', 'fontFamily', 'fontWeight', 'fontSize', 'letterSpacing', 'textAnchor', 'dominantBaseline'];
    const els = [...document.querySelectorAll('[data-n]')];
    const pre = els.map(e => { const c = getComputedStyle(e), o = {}; (e instanceof SVGElement && e.tagName !== 'svg' ? SP : HP).forEach(k => { o[k] = c[k]; }); return o; });
    const st = document.createElement('style');
    st.textContent = '*{transform:none!important;translate:none!important;scale:none!important;rotate:none!important;transition:none!important;animation:none!important}';
    document.head.appendChild(st);
    const R = (r) => [+r.x.toFixed(2), +r.y.toFixed(2), +r.width.toFixed(2), +r.height.toFixed(2)];
    const occ = {}, out = {};
    els.forEach((e, i) => {
      const n = e.dataset.n, k = occ[n] = (occ[n] || 0) + 1;
      const o = { k: k - 1, cs: pre[i] };
      if (!(e instanceof SVGElement) || e.tagName === 'svg') {
        o.r = R(e.getBoundingClientRect());
        const pa = e.parentElement && e.parentElement.closest('[data-n]');
        if (pa) { const q = pa.getBoundingClientRect(); o.rel = [+(o.r[0] - q.x).toFixed(2), +(o.r[1] - q.y).toFixed(2)]; } else o.rel = [o.r[0], o.r[1]];
      } else if (/url\(/.test(pre[i].fill || '') && e.getBBox) { const bb = e.getBBox(); o.bb = [bb.x, bb.y, bb.width, bb.height]; }
      if (e instanceof SVGElement) { const at = {}; for (const a of e.attributes) if (a.name !== 'data-n' && a.name !== 'style') at[a.name] = a.value; o.at = at; }
      const tn = [...e.childNodes].filter(x => x.nodeType === 3 && x.nodeValue.trim());
      if (tn.length) {
        const rg = document.createRange(); rg.setStartBefore(tn[0]); rg.setEndAfter(tn[tn.length - 1]);
        const rs = [...rg.getClientRects()].filter(r => r.width > 0);
        if (rs.length) { const x0 = Math.min(...rs.map(r => r.x)), y0 = Math.min(...rs.map(r => r.y)), x1 = Math.max(...rs.map(r => r.right)), y1 = Math.max(...rs.map(r => r.bottom)); o.tr = [+x0.toFixed(2), +y0.toFixed(2), +(x1 - x0).toFixed(2), +(y1 - y0).toFixed(2)]; o.lines = rs.length; }
        o.txt = tn.map(x => x.nodeValue).join('');
      }
      (out[n] = out[n] || []).push(o);
    });
    return out;
  });
  fs.writeFileSync(out, JSON.stringify(res));
  console.log('instances', Object.values(res).reduce((a, x) => a + x.length, 0), 'nodes', Object.keys(res).length);
  await b.close();
})();
