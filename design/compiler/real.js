// ---- A-Shell: real system values instead of the design's placeholders (appended by logic.py).
// The design's graphics ask for their values as a function of time (histories = earlier points in time);
// so every measurement is stored with the logic's time and smoothly interpolated in between.
var __hist = [], __real = null;
var __o = { dCores: dCores, dCpu: dCpu, dGpuAt: dGpuAt, dDown: dDown, dUp: dUp, dRd: dRd, dWr: dWr, dProcPct: dProcPct, dwCalc: Component.prototype.dwCalc };
function __at(t, k) {
  const h = __hist;
  if (!h.length) return 0;
  if (t >= h[h.length - 1].t) return h[h.length - 1][k];
  for (let i = h.length - 1; i > 0; i--) {
    const a = h[i - 1], b = h[i];
    if (t >= a.t) {
      const f = (t - a.t) / Math.max(1e-6, b.t - a.t), va = a[k], vb = b[k];
      return Array.isArray(va) ? va.map((x, j) => x + ((vb[j] === undefined ? x : vb[j]) - x) * f) : va + (vb - va) * f;
    }
  }
  return h[0][k];
}
const __16 = (c) => { const o = []; if (!c || !c.length) return o; for (let i = 0; i < 16; i++) { const a = Math.floor(i * c.length / 16), b = Math.max(a + 1, Math.floor((i + 1) * c.length / 16)); let s = 0; for (let j = a; j < b; j++) s += c[j % c.length]; o.push(s / (b - a)); } return o; };
dCores = (t) => __real ? __at(t, 'cores') : __o.dCores(t);
dCpu = (t) => __real ? __at(t, 'cpu') : __o.dCpu(t);
dGpuAt = (t) => __real ? __at(t, 'gpu') : __o.dGpuAt(t);
dDown = (t) => __real ? __at(t, 'down') : __o.dDown(t);
dUp = (t) => __real ? __at(t, 'up') : __o.dUp(t);
dRd = (t) => __real ? __at(t, 'rd') : __o.dRd(t);
dWr = (t) => __real ? __at(t, 'wr') : __o.dWr(t);
dProcPct = (i, t) => { if (!__real) return __o.dProcPct(i, t); const p = __real.topProcs[i]; return p ? p[1] : 0; };
Component.prototype.dwCalc = function (t) {
  const D = __o.dwCalc.call(this, t), r = __real;
  if (!r) return D;
  const ok = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  D.cores = dCores(t); D.cpu = dCpu(t); D.gpu = dGpuAt(t);
  D.ram = r.ramUsed; D.cache = r.cache; D.swap = r.swapUsed;
  D.tcpu = ok(r.cpuTemp, D.tcpu); D.tgpu = ok(r.gpuTemp, D.tgpu); D.tnv = ok(r.nvmeTemp, D.tnv);
  D.vram = r.vram; D.gclk = r.gpuClk; D.fans = [0, 1, 2].map((i) => r.fans[i] || 0);
  D.down = dDown(t); D.up = dUp(t); D.rd = dRd(t); D.wr = dWr(t);
  D.pw = [r.cpuPower, r.gpuPower, Math.max(0, ok(r.restPower, 34))];
  return D;
};
// take over a measurement of the A-Shell (services/DashStats)
function feed(comp, r) {
  __real = r;
  const t = comp.dw ? comp.dw.t : comp.t;
  __hist.push({ t: t, cpu: r.cpu, cores: __16(r.cores), gpu: r.gpu, down: r.down, up: r.up, rd: r.rd, wr: r.wr });
  while (__hist.length > 2 && __hist[0].t < t - 180) __hist.shift();
  const P = PLACEHOLDER, n = r.threads || P.cpu.threads;
  P.cpu.threads = n; P.cpu.maxGHz = r.maxGhz || P.cpu.maxGHz; P.cpu.baseGHz = r.ghz - 1.4 * r.cpu; P.cpu.governor = (r.governor || P.cpu.governor).toUpperCase(); P.cpu.processes = r.procs;
  P.ram.totalGB = Math.round(r.ramTotal); P.disk.rootPct = r.diskPct[0]; P.disk.homePct = r.diskPct[1];
  P.system.kernel = r.kernel || P.system.kernel; P.system.shell = r.shellName || P.system.shell; P.system.packages = r.packages || P.system.packages;
  P.system.uptimeStartS = Math.max(0, Math.floor(r.uptime - (comp.dw ? comp.dw.t : 0)));
  Object.assign(PH_TXT, { processes: String(r.procs), threads: String(n), governor: P.cpu.governor, maxGHz: PHF(P.cpu.maxGHz, 2) + ' GHz',
    kernel: P.system.kernel, shell: P.system.shell, packages: String(P.system.packages) });
  r.topProcs.forEach((p, i) => { if (DPROC[i]) DPROC[i][0] = p[0]; });
}
// replace texts the design computes only from placeholders with measurements
function post(o) {
  const r = __real;
  if (!r) return o;
  if (r.load1) { o.dCpuL1 = r.load1; o.dCpuL5 = r.load5; }
  return o;
}
// uniforms of the design shaders (like FXGL.start in the design), once per logic frame
function fxu(comp, now) {
  const p = comp.props || {}, sw = comp.dwShaderWin, ge = comp.dwGeo;
  const m = [comp.mx ?? -9999, comp.my ?? -9999, (comp.on && !((comp.tbTab || 0) === 0 && comp.mx > 660 && comp.mx < 1900 && comp.my < 760)) ? 1 : 0, comp.tbTab || 0];
  const su = SZU.schritt(comp, now);
  return { t: now / 1000, m: m, base: typeof FX_BASE === 'function' ? FX_BASE(comp) : FX_BASE, su: su, wk: sw ? sw[4] : -1,
    zw: ge && sw ? [(su.z[0] - ge[0]) / ge[2] - 16, (su.z[1] - ge[1]) / ge[2] - 72] : [-9999, -9999],
    kbg: (p.hintergrund ?? true) ? 1 : 0, kfx: (p.shader ?? true) ? Math.max(0, Math.min(1, (p.shaderStaerke ?? 100) / 100)) : 0 };
}
// Does a point belong to the dashboard (frame of the island or a tile/widget)? Outside = close
function hit(x, y) {
  for (const k in DW_RECT) { const r = DW_RECT[k]; if (x >= r[0] - 8 && x <= r[0] + r[2] + 8 && y >= r[1] - 8 && y <= r[1] + r[3] + 8) return true; }
  const e = (DSK && DSK.edge) || [568, 1992];
  return x >= e[0] && x <= e[1] && y <= 900;
}
// initial state: closed (in the island), so the design itself opens out of the island
function closedStart(comp) {
  const q = comp.iq; q.x = 0; q.v = 0; q.a.x = 0; q.a.v = 0; q.b.x = 0; q.b.v = 0; q.tg = 0;
  for (const k in q.t) { q.t[k].x = 0; q.t[k].v = 0; }
}
function isClosed(comp) { const q = comp.iq; return q.tg === 0 && q.x < 0.002 && q.a.x < 0.01 && q.b.x < 0.01; }
function isStill(comp) { const q = comp.iq; return q.tg === 1 && q.x === 1 && Math.abs(q.a.x - 1) < 0.0006 && Math.abs(q.b.x - 1) < 0.0006; }
function openNow(comp) { closedStart(comp); comp.iqOpenH(null); }
function closeNow(comp) { comp.iqCloseH(); }
function keyEvent(k, shift) { const e = { key: k, shiftKey: !!shift, _stop: false }; e.preventDefault = () => {}; e.stopPropagation = () => { e._stop = true; }; return e; }
