// ---- A-Shell: bridge for screen surfaces (themes, wallpaper, launcher, lock ...; the design's engine
// screens/engine.js). Opening/closing goes through the design's own open()/close().
function feed(comp, r) {}
function post(o) { return o; }
function hit(x, y) {
  const w = (CFG.TW || 2560) + 32, h = (CFG.TH || 1080) + 32;
  return x >= 1280 - w / 2 && x <= 1280 + w / 2 && y <= h;
}
function closedStart(comp) {}
function openNow(comp) { comp.open(null); }
function closeNow(comp) { comp.close(); }
function isClosed(comp) { const q = comp.m; return !!q && q.tg === 0 && q.x < 0.002 && q.a.x < 0.01 && q.b.x < 0.01; }
function isStill(comp) { const q = comp.m; return !!q && q.tg === 1 && Math.abs(q.x - 1) < 0.0006 && Math.abs(q.a.x - 1) < 0.0006 && Math.abs(q.b.x - 1) < 0.0006; }
// keyboard as in the browser (KeyboardEvent.key)
function keyEvent(k, shift) { const e = { key: k, shiftKey: !!shift, _stop: false, defaultPrevented: false }; e.preventDefault = () => { e.defaultPrevented = true; }; e.stopPropagation = () => { e._stop = true; }; return e; }
// Real themes and wallpapers instead of the placeholders. api = { setTheme(id), setWallpaper(path), wallpapers: [path...], current }
var __api = null, __wpOrig = null;
const __TH_ID = { tokyo: 'tokyonight', blockwelt: 'minecraft' };
function bind(comp, api) {
  __api = api;
  bindApps(comp, api);
  bindLock(comp, api);
  bindLogin(comp, api);
  if (typeof WP !== 'undefined' && api.wallpapers && api.wallpapers.length) {
    const orig = __wpOrig || (__wpOrig = WP.slice());
    // real images; fields the design needs per image come from the sample at the same position (until real image analysis exists)
    const list = api.wallpapers.map((p, i) => Object.assign({}, orig[i % orig.length], { n: p.split('/').pop().replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), file: p.split('/').pop(), ref: 'file://' + p, path: p }));
    WP.length = 0; list.forEach((w) => WP.push(w));
    if (comp.setWp && !comp.__wpReal) {
      const set = comp.setWp.bind(comp);
      comp.setWp = (i) => { set(i); const w = WP[i]; if (w && __api) __api.setWallpaper(w.path); };
      if (typeof comp.initWall === 'function') comp.initWall();   // buttons anew on the real list
      comp.__wpReal = true;
    }
  }
  if (comp.applyH && typeof TH !== 'undefined' && !comp.__thReal) {
    const ap = comp.applyH;
    comp.applyH = (e) => { const t = TH[comp.state.pend]; ap(e); if (t && __api) __api.setTheme(__TH_ID[t.id] || t.id); };
    comp.__thReal = true;
  }
}
function wpSrc(ref) { ref = String(ref || '').replace(/^#/, ''); return ref.indexOf('file://') === 0 ? ref : ''; }
// Launcher: real programs (.desktop) instead of the placeholders. Icons stay in the theme's language:
// the same program in the design -> its icon, otherwise the category's icon.
var __appsOrig = null;
function bindApps(comp, api) {
  if (typeof APPS === 'undefined' || !api.apps || !api.apps.length) return;
  const orig = __appsOrig || (__appsOrig = APPS.slice()), byId = {};
  orig.forEach((a) => { byId[a.id] = a; byId[a.name.toLowerCase()] = a; });
  const catIc = typeof CAT_IC !== 'undefined' ? CAT_IC : {};
  const list = api.apps.map((x) => {
    const d = byId[x.id] || byId[x.name.toLowerCase()];
    const u = (api.usage || {})[x.id] || {};
    return { id: x.id, name: x.name, kind: x.comment || (d ? d.kind : ''), cat: x.cat, ic: d ? d.ic : (catIc[x.cat] || (orig[0] && orig[0].ic)),
      last: u.last !== undefined ? u.last : 99999, uses: u.uses || 0 };
  });
  APPS.length = 0; list.forEach((a) => APPS.push(a));
  comp.use = {}; APPS.forEach((a) => { comp.use[a.id] = { last: a.last, uses: a.uses }; });
  if (!comp.__appReal) {
    const la = comp.launch.bind(comp);
    comp.launch = (a) => { la(a); if (__api && __api.launch) __api.launch(a.id); };
    comp.__appReal = true;
  }
}
// Lock: real password via PAM. The design keeps its flow (waiting time, error message, 3 attempts,
// unlock animation); PAM only decides whether it continues as correct (>= 4 characters) or wrong (< 4).
function bindLock(comp, api) {
  if (!api.auth || comp.__lockReal || typeof comp.submit !== 'function') return;
  const sub = comp.submit.bind(comp);
  comp.submit = () => {
    const s = comp.state, pw = comp.pwBuf || '';
    if (s.busy || !s.open || (comp.locked && comp.locked()) || !pw) return sub();
    comp.setState({ busy: true, err: '' });
    api.auth(pw, (ok) => { comp.setState({ busy: false }); comp.pwBuf = ok ? '****' : '*'; sub(); });
  };
  comp.__lockReal = true;
}
// Login (SDDM): real users and sessions instead of the placeholders, power via the greeter.
// api = { users: [{ n: Login, real: Anzeigename }], sess: [Name], host, power(kind: sleep|reboot|off) }
function bindLogin(comp, api) {
  if (K !== 'login' || comp.__loginReal) return;
  if (api.users && api.users.length) {
    PLACEHOLDER.users.length = 0;
    api.users.forEach((u) => { const n = u.real || u.n; PLACEHOLDER.users.push({ n: n, login: u.n, ini: n.charAt(0).toUpperCase(), role: u.role || 'Benutzer', pw: true, last: u.last || '' }); });
    PLACEHOLDER.user = PLACEHOLDER.users[0].n;
  }
  if (api.sess && api.sess.length) { PLACEHOLDER.sess.length = 0; api.sess.forEach((x) => PLACEHOLDER.sess.push(String(x).replace(/^.*\(uwsm-managed\)$/i, 'UWSM'))); }
  if (api.host) PLACEHOLDER.host = api.host;
  comp.initLogin();                              // buttons anew on the real lists
  comp.setState({ u: Math.min(api.user || 0, PLACEHOLDER.users.length - 1), sess: Math.min(api.session || 0, PLACEHOLDER.sess.length - 1) });
  if (api.power && comp.confYes) {
    const yes = comp.confYes;
    comp.confYes = (e) => { const c = comp.state.conf; yes(e); if (c) api.power(c); };
  }
  comp.__loginReal = true;
}
function unlocked(comp) { return !!comp.state.ok && isClosed(comp); }
function typeKey(comp, k) {
  // the design's password field: characters, delete, enter
  const s = comp.state;
  if (s.ph === 'idle') return false;
  if (k === 'Backspace') { comp.pwBuf = (comp.pwBuf || '').slice(0, -1); comp.setState({ pw: comp.pwBuf }); return true; }
  if (k === 'Enter') { comp.submit(); return true; }
  return false;
}
