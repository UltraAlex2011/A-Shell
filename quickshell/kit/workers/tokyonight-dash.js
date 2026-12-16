(function () {

var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __now = 0;
var __performance = { now: function() {
  return __now;
} };
var __requestAnimationFrame = function() {
  return 0;
}, __cancelAnimationFrame = function() {
};
var DCLogic = class {
  constructor(p) {
    this.props = p || {};
    this.state = {};
  }
  setState(s) {
    Object.assign(this.state, typeof s === "function" ? s(this.state) : s);
  }
};
if (!Object.fromEntries) Object.fromEntries = function(it) {
  const o = {};
  for (const e of it) o[e[0]] = e[1];
  return o;
};
if (!Array.prototype.flat) Array.prototype.flat = function(d) {
  d = d === void 0 ? 1 : d;
  return d < 1 ? this.slice() : this.reduce((a, x) => a.concat(Array.isArray(x) ? x.flat(d - 1) : [x]), []);
};
if (!Array.prototype.flatMap) Array.prototype.flatMap = function(f, t) {
  return this.map(f, t).flat(1);
};
if (!Array.prototype.at) Array.prototype.at = function(i) {
  i = Math.trunc(i) || 0;
  if (i < 0) i += this.length;
  return this[i];
};
if (!String.prototype.at) String.prototype.at = function(i) {
  i = Math.trunc(i) || 0;
  if (i < 0) i += this.length;
  return this[i];
};
if (!String.prototype.replaceAll) String.prototype.replaceAll = function(a, b) {
  return typeof a === "string" ? this.split(a).join(b) : this.replace(a, b);
};
if (typeof __structuredClone === "undefined") var __structuredClone = function(x) {
  return JSON.parse(JSON.stringify(x));
};
if (typeof __queueMicrotask === "undefined") var __queueMicrotask = function(f) {
  Promise.resolve().then(f);
};
var __timers = [], __tid = 0, __ev = {};
var __setTimeout = function(fn, ms) {
  const id = ++__tid;
  __timers.push({ id, fn, at: __now + (ms || 0), every: 0 });
  return id;
};
var __setInterval = function(fn, ms) {
  const id = ++__tid;
  __timers.push({ id, fn, at: __now + (ms || 0), every: Math.max(1, ms || 0) });
  return id;
};
var __clearTimeout = function(id) {
  __timers = __timers.filter((t) => t.id !== id);
}, __clearInterval = __clearTimeout;
function __pump(ms) {
  __now = ms;
  const due = __timers.filter((t) => t.at <= ms);
  due.forEach((t) => {
    if (t.every) t.at = ms + t.every;
    else __timers = __timers.filter((x) => x !== t);
    try {
      t.fn();
    } catch (e) {
      console.warn("Design-Timer:", e);
    }
  });
}
var __target = { addEventListener: function(n, f) {
  (__ev[n] = __ev[n] || []).push(f);
}, removeEventListener: function(n, f) {
  __ev[n] = (__ev[n] || []).filter((x) => x !== f);
} };
var __window = Object.assign({ innerWidth: 2560, innerHeight: 1080, devicePixelRatio: 1 }, __target);
var __document = Object.assign({ hidden: false, documentElement: { style: { setProperty: function(k, v) {
  __css[k] = v;
} } } }, __target);
var __css = {};
function __dispatch(n, e) {
  (__ev[n] || []).forEach((f) => {
    try {
      f(e);
    } catch (x) {
      console.warn("Design-Ereignis:", x);
    }
  });
}
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const bump = (c, d) => c >= 0 && c < d ? Math.sin(Math.PI * c / d) : 0;
const easeOut = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (s) => s[Math.floor(Math.random() * s.length)];
const KATA = "\u30A2\u30A4\u30A6\u30A8\u30AA\u30AB\u30AD\u30AF\u30B1\u30B3\u30B5\u30B7\u30B9\u30BB\u30BD\u30BF\u30C1\u30C4\u30C6\u30C8\u30CA\u30CB\u30CC\u30CD\u30CE\u30CF\u30D2\u30D5\u30D8\u30DB\u30DE\u30DF\u30E0\u30E1\u30E2\u30E4\u30E6\u30E8\u30E9\u30EA\u30EB\u30EC\u30ED\u30EF\u30F2\u30F30123456789";
const R = {
  rain: [541, 38, 98, 136],
  cells: [536, 222, 108, 120],
  fan: [532, 367, 116, 118],
  hex: [530, 504, 120, 89],
  reactor: [500, 752, 165, 165],
  uplink: [1907, 10, 125, 140],
  radar: [1910, 174, 122, 122],
  fft: [1915, 321, 112, 71],
  sector: [1909, 415, 123, 187],
  warn: [1918, 621, 106, 121],
  heat: [1908, 776, 126, 98],
  sign: [2069, 420, 40, 169],
  osc: [703, 786, 299, 77],
  g1: [1030, 802, 44, 44],
  g2: [1080, 802, 44, 44],
  main: [1163, 793, 235, 105],
  term: [1432, 784, 321, 80],
  leds: [1773, 780, 94, 90]
};
const inR = (r, x, y) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
const MODS = [
  ["rain", "DATASTREAM"],
  ["cells", "PWR.CELLS"],
  ["fan", "TURBINE"],
  ["hex", "HEX.GRID"],
  ["reactor", "REACTOR 07"],
  ["uplink", "UPLINK ARRAY"],
  ["radar", "RADAR"],
  ["fft", "FFT 44.1kHz"],
  ["sector", "SECTOR 7G"],
  ["warn", "CORE TEMP"],
  ["heat", "HEATSINK"],
  ["sign", "NEON"],
  ["osc", "SCOPE CH1"],
  ["g1", "PSI"],
  ["g2", "RPM"],
  ["main", "NEO TOKYO"],
  ["term", "TTY7"],
  ["leds", "BUS"]
];
const GLYPHS = "-_/<>[]#$%&@*+=0123456789ABCDEFXZ";
const hashStr = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
const decipher = (txt, u, pool) => {
  if (u >= 1) return txt;
  const n = txt.length, order = [];
  let h = hashStr(txt);
  for (let i = 0; i < n; i++) order.push(i);
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ h >>> 15, 2246822507) >>> 0;
    const k = h % (i + 1);
    const tmp = order[i];
    order[i] = order[k];
    order[k] = tmp;
  }
  const shown = new Set(order.slice(0, Math.round(n * clamp(u, 0, 1))));
  let s = "";
  for (let i = 0; i < n; i++) s += txt[i] === " " || shown.has(i) ? txt[i] : pick(pool || GLYPHS);
  return s;
};
const brackets = (r, u) => {
  const e = easeOut(u), pad = 3;
  const w = r[2] + 2 * pad, h = r[3] + 2 * pad, cx = r[0] - pad + w / 2, cy = r[1] - pad + h / 2, s = 0.6 + 0.4 * e;
  const bx = cx - w / 2 * s, by = cy - h / 2 * s, bw = w * s, bh = h * s, L = Math.min(14, bw / 4, bh / 4) * e;
  if (L < 0.5) return "";
  const f = (v) => v.toFixed(1);
  return "M" + f(bx) + " " + f(by + L) + "V" + f(by) + "H" + f(bx + L) + "M" + f(bx + bw - L) + " " + f(by) + "H" + f(bx + bw) + "V" + f(by + L) + "M" + f(bx + bw) + " " + f(by + bh - L) + "V" + f(by + bh) + "H" + f(bx + bw - L) + "M" + f(bx + L) + " " + f(by + bh) + "H" + f(bx) + "V" + f(by + bh - L);
};
const modAt = (x, y) => {
  for (const m of MODS) if (inR(R[m[0]], x, y)) return m[0];
  return null;
};
const rect = (x, y, w, h) => "M" + x.toFixed(1) + " " + y.toFixed(1) + "h" + w.toFixed(1) + "v" + h.toFixed(1) + "h" + (-w).toFixed(1) + "z";
const TUBES = [[540, 24], [578, 23], [616, 24]];
const LADS = [565, 603, 611];
const RC = [1970.75, 233.75];
const ANT = [[2046, 36, 2112, 24], [2046, 75, 2090, 62], [2046, 115, 2119, 103]];
const HEXR = 6;
const HEX = (() => {
  const out = [];
  for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) {
    const x = 536 + 10.39 * i + j % 2 * 5.2, y = 510 + 9 * j;
    if (x + 5.2 > 649) continue;
    out.push({ i, j, x, y, q: i - (j - (j & 1)) / 2, r: j });
  }
  return out;
})();
const hexPath = (h) => {
  let s = "";
  for (let k = 0; k < 6; k++) {
    const a = Math.PI / 180 * (60 * k - 90);
    s += (k ? "L" : "M") + (h.x + HEXR * Math.cos(a)).toFixed(1) + " " + (h.y + HEXR * Math.sin(a)).toFixed(1);
  }
  return s + "Z";
};
const HEXGRID = HEX.map(hexPath).join("");
const hexDist = (a, b) => {
  const dq = a.q - b.q, dr2 = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dr2) + Math.abs(dq + dr2)) / 2;
};
const T = (t, c) => ({ t, c });
const C = { p: "#7aa2f7", w: "#c0caf5", d: "#636c7f", ok: "#8eb0b9", warn: "#d0d8e0", fail: "#eef3f7", hex: "#3d5f9a" };
const CMDS = [
  [[T("\u03BB ~ \u276F ", C.p), T("date", C.w)], [[T((/* @__PURE__ */ new Date()).toLocaleString("de-DE", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }), C.w)]]],
  [[T("\u03BB ~ \u276F ", C.p), T("echo $THEME", C.w)], [[T("tokyonight", C.hex)]]],
  [[T("\u03BB ~ \u276F ", C.p), T("qs ipc call theme set tokyonight", C.w)], [[T("[ OK ] ", C.ok), T("kitty \xB7 nvim \xB7 glas ...... umgestellt", C.w)]]],
  [[T("\u03BB ~ \u276F ", C.p), T("qs ipc call launcher toggle", C.w)], [[T("[ OK ] ", C.ok), T("launcher ................ offen", C.w)]]],
  [[T("\u03BB ~ \u276F ", C.p), T("ping -c 3 1.1.1.1", C.w)], [[T("[ OK ] ", C.ok), T("3 pakete \xB7 0 % verlust", C.w)]]]
];
const NB = {
  orbit: [250, 24, 160, 150],
  helix: [250, 194, 160, 130],
  life: [250, 344, 160, 170],
  vu: [250, 534, 160, 130],
  pulse: [250, 684, 160, 150],
  warp: [250, 854, 160, 206],
  clocks: [2150, 24, 160, 150],
  cipher: [2150, 194, 160, 130],
  stars: [2150, 344, 160, 170],
  load: [2150, 534, 160, 130],
  keypad: [2150, 684, 160, 150],
  globe: [2150, 854, 160, 206],
  skyline: [700, 950, 350, 116],
  marquee: [1080, 950, 400, 116],
  highway: [1510, 950, 350, 116]
};
const NOFF = {
  orbit: [440, 48],
  life: [610, -282],
  helix: [780, -112],
  pulse: [440, -414],
  vu: [610, -254],
  warp: [780, -612],
  clocks: [-440, 48],
  stars: [-610, -282],
  cipher: [-780, -112],
  keypad: [-440, -414],
  load: [-610, -254],
  globe: [-780, -612],
  skyline: [-10, -324],
  marquee: [0, -324],
  highway: [10, -324]
};
const NMINI = {
  // middle column 1200..1360 below the clock nose: three on top, below them three narrow modules
  pls: [1200, 96, 44, 180],
  sig: [1258, 96, 44, 180],
  flx: [1316, 96, 44, 180],
  alt: [1200, 299, 44, 140],
  que: [1258, 286, 44, 166],
  lft: [1316, 299, 44, 140],
  // row of small modules 690..1870, y 458..616, each vertically centered in its field
  bars: [690, 479, 107.5, 116],
  sw: [821.14, 479, 107.5, 116],
  rng: [952.27, 496, 77.5, 82],
  mat: [1053.41, 496, 77.5, 82],
  tx: [1154.55, 458, 40, 158],
  chg: [1218.18, 479, 50, 116],
  fan: [1291.82, 479, 50, 116],
  rx: [1365.45, 458, 40, 158],
  dial: [1429.09, 496, 77.5, 82],
  bin: [1530.23, 496, 77.5, 82],
  wave: [1631.36, 479, 107.5, 116],
  scan: [1762.5, 479, 107.5, 116]
};
const NRECT = (id) => {
  if (NMINI[id]) return NMINI[id];
  const r = NB[id], o = NOFF[id];
  return [r[0] + o[0], r[1] + o[1], r[2], r[3]];
};
const NMODS = [
  ["orbit", "ORBIT 3"],
  ["helix", "HELIX"],
  ["life", "LIFE 20x18"],
  ["vu", "VU 8CH"],
  ["pulse", "PULSE"],
  ["warp", "WARP CORE"],
  ["clocks", "WORLD CLOCK"],
  ["cipher", "CIPHER"],
  ["stars", "STARMAP"],
  ["load", "LOAD"],
  ["keypad", "KEYPAD"],
  ["globe", "HOLO GLOBE"],
  ["skyline", "SKYLINE"],
  ["marquee", "MARQUEE"],
  ["highway", "DATA HIGHWAY"],
  ["rng", "RING"],
  ["mat", "MATRIX"],
  ["dial", "DIAL"],
  ["bin", "BINARY"],
  ["bars", "BARS"],
  ["sw", "SWITCH"],
  ["wave", "WAVE"],
  ["scan", "SCAN"],
  ["pls", "PLS"],
  ["sig", "SIG"],
  ["alt", "ALT"],
  ["tx", "TX"],
  ["chg", "CHG"],
  ["flx", "FLX"],
  ["que", "QUE"],
  ["lft", "LFT"],
  ["rx", "RX"],
  ["fan", "FAN"]
];
const NS = (r) => [r[0] + 8, r[1] + 15, r[2] - 16, r[3] - 23];
const nh = (i, k) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const nf = (v) => v.toFixed(1);
const nrect = (x, y, w, h) => "M" + nf(x) + " " + nf(y) + "h" + nf(w) + "v" + nf(h) + "h" + nf(-w) + "z";
const ncirc = (x, y, r) => "M" + nf(x - r) + " " + nf(y) + "a" + nf(r) + " " + nf(r) + " 0 1 0 " + nf(2 * r) + " 0a" + nf(r) + " " + nf(r) + " 0 1 0 " + nf(-2 * r) + " 0";
const nclip = (x, y, w, h, a, b) => {
  const x0 = Math.max(x, a), x1 = Math.min(x + w, b);
  return x1 > x0 ? nrect(x0, y, x1 - x0, h) : "";
};
const nin = (r, x, y) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
const F57 = {
  A: [126, 17, 17, 17, 126],
  B: [127, 73, 73, 73, 54],
  C: [62, 65, 65, 65, 34],
  D: [127, 65, 65, 34, 28],
  E: [127, 73, 73, 73, 65],
  F: [127, 9, 9, 9, 1],
  G: [62, 65, 73, 73, 122],
  H: [127, 8, 8, 8, 127],
  I: [0, 65, 127, 65, 0],
  J: [32, 64, 65, 63, 1],
  K: [127, 8, 20, 34, 65],
  L: [127, 64, 64, 64, 64],
  M: [127, 2, 12, 2, 127],
  N: [127, 4, 8, 16, 127],
  O: [62, 65, 65, 65, 62],
  P: [127, 9, 9, 9, 6],
  Q: [62, 65, 81, 33, 94],
  R: [127, 9, 25, 41, 70],
  S: [70, 73, 73, 73, 49],
  T: [1, 1, 127, 1, 1],
  U: [63, 64, 64, 64, 63],
  V: [31, 32, 64, 32, 31],
  W: [63, 64, 56, 64, 63],
  X: [99, 20, 8, 20, 99],
  Y: [7, 8, 112, 8, 7],
  Z: [97, 81, 73, 69, 67],
  0: [62, 81, 73, 69, 62],
  1: [0, 66, 127, 64, 0],
  2: [66, 97, 81, 73, 70],
  3: [33, 65, 69, 75, 49],
  4: [24, 20, 18, 127, 16],
  5: [39, 69, 69, 69, 57],
  6: [60, 74, 73, 73, 48],
  7: [1, 113, 9, 5, 3],
  8: [54, 73, 73, 73, 54],
  9: [6, 73, 73, 41, 30],
  " ": [0, 0, 0, 0, 0],
  "-": [8, 8, 8, 8, 8],
  ".": [0, 96, 96, 0, 0],
  ":": [0, 54, 54, 0, 0],
  "+": [8, 8, 62, 8, 8],
  ">": [0, 65, 34, 20, 8],
  "/": [32, 16, 8, 4, 2],
  "%": [35, 19, 8, 100, 98]
};
const MQ_TXT = [
  "NEO TOKYO  >  TOKYO NIGHT  >  18 MODULES ONLINE  >  UPLINK OK  >  CORE 847K  >  A-SHELL  >  ",
  "SYSTEM 100%  >  WARP READY  >  GRID 7G CLEAR  >  NIGHT CITY  >  SIGNAL 5/5  >  "
];
const mqCols = (s) => {
  const c = [];
  for (const ch of s) {
    for (const b of F57[ch] || F57[" "]) c.push(b);
    c.push(0);
  }
  return c;
};
const MQ_COLS = MQ_TXT.map(mqCols);
const NCITY = [
  [139.69, 35.68, 1],
  [-0.13, 51.5, 0],
  [13.4, 52.52, 0],
  [-74, 40.71, 0],
  [-118.24, 34.05, 0],
  [151.2, -33.87, 0],
  [103.82, 1.35, 0],
  [37.62, 55.75, 0],
  [-46.63, -23.55, 0],
  [77.21, 28.61, 0],
  [2.35, 48.86, 0],
  [126.98, 37.57, 0],
  [31.24, 30.04, 0],
  [-99.13, 19.43, 0]
];
const NZONES = [["TYO", "Asia/Tokyo"], ["BER", "Europe/Berlin"], ["NYC", "America/New_York"]];
const NFMT = NZONES.map((z) => {
  try {
    return new Intl.DateTimeFormat("en-GB", { timeZone: z[1], hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  } catch (e) {
    return null;
  }
});
const ECG = (u) => {
  if (u < 0.1) return 0;
  if (u < 0.2) return -4 * Math.sin(Math.PI * (u - 0.1) / 0.1);
  if (u < 0.3) return 0;
  if (u < 0.33) return 4 * (u - 0.3) / 0.03;
  if (u < 0.37) return 4 - 34 * (u - 0.33) / 0.04;
  if (u < 0.41) return -30 + 40 * (u - 0.37) / 0.04;
  if (u < 0.44) return 10 - 10 * (u - 0.41) / 0.03;
  if (u < 0.6) return 0;
  if (u < 0.76) return -7 * Math.sin(Math.PI * (u - 0.6) / 0.16);
  return 0;
};
const NX = {
  init(s) {
    s.nx = {
      orbPh: [0, 2.1, 4.2],
      orbFlash: -1,
      orbPing: -1,
      helPh: 0,
      helMut: -1,
      helMutCols: [],
      life: new Uint8Array(360),
      lifeNew: new Uint8Array(360),
      lifeAcc: 0,
      lifeGen: 0,
      vu: new Array(8).fill(0.3),
      vuPk: new Array(8).fill(0.3),
      vuPkT: new Array(8).fill(0),
      vuBurst: -1,
      ecg: new Array(129).fill(0),
      ecgHead: 0,
      ecgPh: 0,
      bpm: 72,
      ecgShock: -1,
      warpPh: 0,
      warpOver: -1,
      warpLad: 0,
      warpPow: 0.6,
      clkSync: -1,
      cip: Array.from({ length: 8 }, () => NX.hexRow()),
      cipAcc: 0,
      cipDec: -1,
      cipDecRow: 0,
      stars: [],
      starWarp: -1,
      cross: [2230, 432.5],
      ld: [new Array(33).fill(0.5), new Array(33).fill(0.4), new Array(33).fill(0.3)],
      ldAcc: 0,
      ldSpike: -1,
      kpCode: "",
      kpAcc: 0,
      kpPress: -1,
      kpKey: -1,
      kpRes: "",
      kpResT: -1,
      glRot: 0,
      glPing: -1,
      skyOut: -1,
      sky: NX.skyBuild(),
      mqPos: 0,
      mqMsg: 0,
      mqCol: 0,
      mqFlash: -1,
      hwPos: [0, 0, 0, 0, 0],
      hwBurst: -1,
      lad: 0,
      mini: Object.fromEntries(Object.keys(NMINI).map((k) => [k, { ph: 0, fl: -1 }]))
    };
    NX.starSeed(s.nx, 1);
    NX.lifeSeed(s.nx);
    const sk = s.nx.sky;
    let life = "", mq = "", st = "";
    for (let k = 0; k < 360; k++) life += nrect(270.5 + 6 * (k % 20), 379 + 6 * Math.floor(k / 20), 5, 5);
    for (let c = 0; c < 74; c++) for (let r = 0; r < 7; r++) mq += nrect(1095.5 + 5 * c, 989 + 5 * r, 4, 4);
    for (let i = 0; i < 16; i++) st += nrect(712 + nh(i, 81) * 326, 968 + nh(i, 82) * 26, 1, 1);
    let pl = "", sc = "", br = "", la = "", lb = "";
    const labels = [];
    for (const [id, nm] of NMODS) {
      const [x, y, w, h] = NRECT(id);
      pl += "M" + x + " " + (y + 9) + "L" + (x + 9) + " " + y + "H" + (x + w - 9) + "L" + (x + w) + " " + (y + 9) + "V" + (y + h - 9) + "L" + (x + w - 9) + " " + (y + h) + "H" + (x + 9) + "L" + x + " " + (y + h - 9) + "Z";
      sc += nrect(x + 8, y + 15, w - 16, h - 23);
      br += "M" + (x - 4) + " " + (y + 4) + "V" + (y - 4) + "H" + (x + 4) + "M" + (x + w - 4) + " " + (y - 4) + "H" + (x + w + 4) + "V" + (y + 4) + "M" + (x + w + 4) + " " + (y + h - 4) + "V" + (y + h + 4) + "H" + (x + w - 4) + "M" + (x + 4) + " " + (y + h + 4) + "H" + (x - 4) + "V" + (y + h - 4);
      const ly = w < 60 ? y + h - 5.5 : y + 5.5;
      la += nrect(x + 14, ly, 3, 3);
      lb += nrect(x + w - 17, ly, 3, 3);
      labels.push({ x: x + w / 2 + 0.5, y: y + 10.6, t: nm });
    }
    ["TYO", "BER", "NYC"].forEach((z, i) => labels.push({ x: 2184 + 46 * i + 0.5 + NOFF.clocks[0], y: 122 + NOFF.clocks[1], t: z }));
    labels.push({ x: 2230.5 + NOFF.globe[0], y: 1027.5 + NOFF.globe[1], t: "NEO TOKYO 35.68N 139.69E" });
    s.nx.fix = {
      nxFixLife: life,
      nxFixMq: mq,
      nxFixStars: st,
      nxFixSkyB: sk.pb,
      nxFixSkyF: sk.pf,
      nxFixPlate: pl,
      nxFixScreen: sc,
      nxFixBrk: br,
      nxFixLedA: la,
      nxFixLedB: lb,
      nxLabels: labels
    };
  },
  hexRow() {
    const h = () => Math.floor(Math.random() * 256).toString(16).toUpperCase().padStart(2, "0");
    return "0x" + h() + h() + "  " + h() + " " + h() + " " + h() + " " + h() + " " + h();
  },
  starSeed(n, k) {
    n.stars = [];
    for (let i = 0; i < 46; i++) n.stars.push({ x: 2163 + nh(i, 11 + k) * 134, y: 364 + nh(i, 12 + k) * 137, s: nh(i, 13 + k) < 0.15 ? 2.5 : nh(i, 13 + k) < 0.5 ? 1.8 : 1.2, c: nh(i, 14 + k) < 0.2 ? 1 : nh(i, 14 + k) < 0.3 ? 2 : 0 });
    const pts = [3, 8, 15, 21, 27, 33].map((i) => n.stars[i]);
    n.constel = "M" + pts.map((p) => nf(p.x) + " " + nf(p.y)).join("L");
  },
  lifeSeed(n) {
    for (let k = 0; k < 360; k++) n.life[k] = Math.random() < 0.28 ? 1 : 0;
    n.lifeGen = 0;
  },
  lifeStep(n) {
    const a = n.life, b = new Uint8Array(360), nw = new Uint8Array(360);
    let alive = 0;
    for (let r = 0; r < 18; r++) for (let c = 0; c < 20; c++) {
      let z = 0;
      for (let dr2 = -1; dr2 <= 1; dr2++) for (let dc = -1; dc <= 1; dc++) if (dr2 || dc) z += a[(r + dr2 + 18) % 18 * 20 + (c + dc + 20) % 20];
      const k = r * 20 + c, v = a[k] ? z === 2 || z === 3 ? 1 : 0 : z === 3 ? 1 : 0;
      b[k] = v;
      if (v && !a[k]) nw[k] = 1;
      alive += v;
    }
    n.life = b;
    n.lifeNew = nw;
    n.lifeGen++;
    if (alive < 12 || n.lifeGen > 300) NX.lifeSeed(n);
  },
  skyBuild() {
    const S = NS(NB.skyline), X0 = S[0], W = S[2], GND = 1045;
    const mk = (nr, minB, maxB, minH, maxH) => {
      const b = [];
      let sum = 0, i = 0;
      while (sum < W) {
        const w = minB + (maxB - minB) * nh(i, nr);
        b.push(w);
        sum += w;
        i++;
      }
      const f = W / sum, out = [];
      let x = X0;
      b.forEach((w, k) => {
        const x2 = k === b.length - 1 ? X0 + W : Math.round(x + w * f);
        out.push({ x: Math.round(x), w: x2 - Math.round(x), h: Math.round(minH + (maxH - minH) * nh(k, nr + 1)), k, nr });
        x = x2;
      });
      return out;
    };
    const back = mk(31, 16, 30, 46, 74), front = mk(41, 12, 26, 22, 48);
    let pb = "", pf = "";
    const wins = [], beacons = [], signs = [];
    back.forEach((h) => {
      pb += nrect(h.x, GND - h.h, h.w, h.h);
      if (h.h > 64) beacons.push([h.x + h.w / 2, GND - h.h - 3]);
    });
    front.forEach((h, j) => {
      pf += nrect(h.x, GND - h.h, h.w, h.h);
      const cols = Math.floor((h.w - 4 + 2) / 4), rows = Math.floor((h.h - 6 + 3) / 5);
      const x0 = h.x + (h.w - (cols * 4 - 2)) / 2;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) wins.push({ x: x0 + 4 * c, y: GND - h.h + 4 + 5 * r, id: j * 101 + r * 13 + c });
      if (nh(j, 51) > 0.6 && h.w > 14) signs.push({ x: h.x + (h.w - 8) / 2, y: GND - h.h - 4, id: j });
    });
    back.forEach((h, j) => {
      if (h.h > 60) {
        const cols = Math.floor((h.w - 4 + 2) / 4), x0 = h.x + (h.w - (cols * 4 - 2)) / 2, top = GND - h.h;
        for (let r = 0; r < Math.floor((h.h - 50) / 5); r++) for (let c = 0; c < cols; c++) wins.push({ x: x0 + 4 * c, y: top + 4 + 5 * r, id: 5e3 + j * 101 + r * 13 + c });
      }
    });
    return { pb, pf, wins, beacons, signs, gnd: GND };
  },
  tick(s, dt, t, on, mx, my) {
    const n = s.nx, hov = (id) => on && nin(NRECT(id), mx, my);
    const ux = (id) => mx - NOFF[id][0], uy = (id) => my - NOFF[id][1];
    const so = hov("orbit") ? 3 : 1;
    [1.4, 0.9, 0.55].forEach((w, i) => {
      n.orbPh[i] += w * so * dt;
    });
    if (n.orbFlash >= 0 && (n.orbFlash += dt) > 0.45) n.orbFlash = -1;
    if (n.orbPing >= 0 && (n.orbPing += dt) > 0.7) n.orbPing = -1;
    n.helPh += dt * (hov("helix") ? 4.5 : 1.3);
    if (n.helMut >= 0 && (n.helMut += dt) > 0.7) n.helMut = -1;
    n.lifeAcc += dt;
    const step = hov("life") ? 0.07 : 0.14;
    if (n.lifeAcc > step) {
      n.lifeAcc = 0;
      NX.lifeStep(n);
    }
    if (hov("life")) {
      const c = Math.floor((ux("life") - 270.5) / 6), r = Math.floor((uy("life") - 379) / 6);
      if (c >= 0 && c < 20 && r >= 0 && r < 18) n.life[r * 20 + c] = 1;
    }
    if (n.vuBurst >= 0 && (n.vuBurst += dt) > 0.9) n.vuBurst = -1;
    for (let i = 0; i < 8; i++) {
      let e = 0.38 + 0.22 * Math.sin(t * (1.7 + i * 0.37) + i) + 0.16 * Math.sin(t * 4.3 + i * 2.1) + (Math.random() - 0.5) * 0.12;
      e += Math.min(0.4, (s.speed || 0) / 3e3);
      if (hov("vu")) e += 0.6 * Math.exp(-Math.pow((274 + 16 * i - ux("vu")) / 14, 2));
      if (n.vuBurst >= 0) e = 1;
      e = Math.max(0.04, Math.min(1, e));
      n.vu[i] = e > n.vu[i] ? n.vu[i] + (e - n.vu[i]) * Math.min(1, dt * 25) : Math.max(e, n.vu[i] - dt * 1.4);
      if (n.vu[i] >= n.vuPk[i]) {
        n.vuPk[i] = n.vu[i];
        n.vuPkT[i] = 0.6;
      } else if ((n.vuPkT[i] -= dt) < 0) n.vuPk[i] = Math.max(n.vu[i], n.vuPk[i] - dt * 0.6);
    }
    const bpmT = 72 + (hov("pulse") ? 48 : 0) + Math.min(40, (s.speed || 0) / 60) + (n.ecgShock >= 0 ? 70 : 0);
    n.bpm += (bpmT - n.bpm) * Math.min(1, dt * 2);
    if (n.ecgShock >= 0 && (n.ecgShock += dt) > 1.5) n.ecgShock = -1;
    const px = 64 * dt;
    let left = px;
    while (left > 0) {
      const d = Math.min(1, left);
      n.ecgHead += d;
      n.ecgPh += d / 64 * n.bpm / 60;
      const hx = Math.floor(n.ecgHead) % 129;
      n.ecg[hx] = ECG(n.ecgPh % 1) * (n.ecgShock >= 0 && n.ecgShock < 0.3 ? 1.4 : 1);
      left -= d;
    }
    n.warpPow += ((hov("warp") ? 0.95 : 0.55 + 0.15 * Math.sin(t * 0.8)) - n.warpPow) * Math.min(1, dt * 3);
    if (n.warpOver >= 0) {
      n.warpPow = 1;
      if ((n.warpOver += dt) > 1.2) n.warpOver = -1;
    }
    n.warpPh += dt * (0.35 + 0.9 * n.warpPow + (n.warpOver >= 0 ? 2 : 0));
    n.warpLad += dt * (6 + 14 * n.warpPow);
    if (n.clkSync >= 0 && (n.clkSync += dt) > 0.8) n.clkSync = -1;
    if (!hov("cipher")) {
      n.cipAcc += dt;
      if (n.cipAcc > 0.12) {
        n.cipAcc = 0;
        n.cip.shift();
        n.cip.push(NX.hexRow());
        if (n.cipDec >= 0) n.cipDecRow = Math.max(0, n.cipDecRow - 1);
      }
    }
    if (n.cipDec >= 0 && (n.cipDec += dt) > 1.4) n.cipDec = -1;
    if (hov("stars")) n.cross = [Math.max(2158, Math.min(2302, ux("stars"))), Math.max(359, Math.min(506, uy("stars")))];
    else n.cross = [2230 + 56 * Math.sin(t * 0.7), 432.5 + 60 * Math.sin(t * 0.53 + 1)];
    if (n.starWarp >= 0 && (n.starWarp += dt) > 0.7) {
      n.starWarp = -1;
      NX.starSeed(n, Math.floor(t * 10) % 50 + 2);
    }
    n.ldAcc += dt;
    if (n.ldAcc > 0.1) {
      n.ldAcc = 0;
      n.ld.forEach((a, i) => {
        let v = a[a.length - 1] + (Math.random() - 0.5) * 0.16 + (0.5 - a[a.length - 1]) * 0.08 + (i === 0 ? Math.min(0.2, (s.speed || 0) / 8e3) : 0);
        if (i === 0 && n.ldSpike >= 0) v = 0.98;
        a.shift();
        a.push(Math.max(0.03, Math.min(0.97, v)));
      });
    }
    if (n.ldSpike >= 0 && (n.ldSpike += dt) > 0.25) n.ldSpike = -1;
    if (n.kpResT >= 0 && (n.kpResT += dt) > 1.2) {
      n.kpResT = -1;
      n.kpRes = "";
      n.kpCode = "";
    }
    if (n.kpPress >= 0 && (n.kpPress += dt) > 0.15) n.kpPress = -1;
    if (!hov("keypad") && n.kpResT < 0) {
      n.kpAcc += dt;
      if (n.kpAcc > 0.55) {
        n.kpAcc = 0;
        NX.kpHit(s, Math.floor(Math.random() * 12));
      }
    }
    if (hov("globe")) {
      const tr = (ux("globe") - 2230) * 2.2;
      const d = ((tr - n.glRot) % 360 + 540) % 360 - 180;
      n.glRot += d * Math.min(1, dt * 6);
    } else n.glRot += 18 * dt;
    if (n.glPing >= 0 && (n.glPing += dt) > 1.2) n.glPing = -1;
    if (n.skyOut >= 0 && (n.skyOut += dt) > 1.6) n.skyOut = -1;
    if (!hov("marquee")) n.mqPos += dt * 14;
    if (n.mqFlash >= 0 && (n.mqFlash += dt) > 0.3) n.mqFlash = -1;
    if (n.hwBurst >= 0 && (n.hwBurst += dt) > 0.9) n.hwBurst = -1;
    const lane = hov("highway") ? Math.floor((uy("highway") - 976.5) / 14) : -1;
    for (let k = 0; k < 5; k++) n.hwPos[k] += dt * (40 + 12 * k) * (lane === k ? 3 : 1) * (n.hwBurst >= 0 ? 4 : 1);
    n.lad += dt * (on ? 16 : 8);
    for (const k in n.mini) {
      const m = n.mini[k];
      m.ph += dt * (hov(k) ? 3 : 1);
      if (m.fl >= 0 && (m.fl += dt) > 0.35) m.fl = -1;
    }
  },
  kpHit(s, k) {
    const n = s.nx, KEYS = "123456789*0#";
    n.kpKey = k;
    n.kpPress = 0;
    if (n.kpResT >= 0) return;
    if (KEYS[k] === "*" || KEYS[k] === "#") {
      n.kpCode = "";
      return;
    }
    n.kpCode += KEYS[k];
    if (n.kpCode.length >= 4) {
      n.kpRes = n.kpCode === "1999" || Math.random() < 0.7 ? "ACCESS" : "DENIED";
      n.kpResT = 0;
      if (s.log) s.log("keypad", [T(n.kpRes === "ACCESS" ? "[ OK ] " : "[FAIL] ", n.kpRes === "ACCESS" ? C.ok : C.fail), T("keypad " + n.kpCode + " ............ " + n.kpRes.toLowerCase(), C.w)]);
    }
  },
  click(s, x, y) {
    const n = s.nx, L = (k, txt) => s.log && s.log(k, [T("[ OK ] ", C.ok), T(txt, C.w)]);
    let id = null;
    for (const m of NMODS) if (nin(NRECT(m[0]), x, y)) {
      id = m[0];
      break;
    }
    if (!id) return false;
    if (NMINI[id]) {
      n.mini[id].fl = 0;
      return true;
    }
    x -= NOFF[id][0];
    y -= NOFF[id][1];
    if (nin(NB.orbit, x, y)) {
      n.orbFlash = 0;
      n.orbPing = 0;
      L("orbit", "orbit 3 ............. eclipse");
      return true;
    }
    if (nin(NB.helix, x, y)) {
      n.helMut = 0;
      n.helMutCols = [0, 1, 2].map(() => Math.floor(Math.random() * 17));
      L("helix", "helix ........... 3 mutationen");
      return true;
    }
    if (nin(NB.life, x, y)) {
      const c = Math.floor((x - 270.5) / 6), r = Math.floor((y - 379) / 6);
      for (const [dc, dr2] of [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]]) n.life[(r + dr2 + 18) % 18 * 20 + (c + dc + 20) % 20] = 1;
      L("life", "life 20x18 ............ glider");
      return true;
    }
    if (nin(NB.vu, x, y)) {
      n.vuBurst = 0;
      return true;
    }
    if (nin(NB.pulse, x, y)) {
      n.ecgShock = 0;
      s.log && s.log("pulse", [T("[WARN] ", C.warn), T("pulse ............... defib 200J", C.w)]);
      return true;
    }
    if (nin(NB.warp, x, y)) {
      n.warpOver = 0;
      s.log && s.log("warp", [T("[WARN] ", C.warn), T("warp core ........... overdrive", C.w)]);
      return true;
    }
    if (nin(NB.clocks, x, y)) {
      n.clkSync = 0;
      L("clocks", "world clock ...... tyo ber nyc");
      return true;
    }
    if (nin(NB.cipher, x, y)) {
      n.cipDec = 0;
      n.cipDecRow = Math.max(0, Math.min(7, Math.floor((y - 218) / 11)));
      L("cipher", "cipher ........... entschluesselt");
      return true;
    }
    if (nin(NB.stars, x, y)) {
      n.starWarp = 0;
      L("stars", "starmap ............ warp 9.9");
      return true;
    }
    if (nin(NB.load, x, y)) {
      n.ldSpike = 0;
      return true;
    }
    if (nin(NB.keypad, x, y)) {
      const c = Math.floor((x - 2179) / 36), r = Math.floor((y - 735.5) / 21);
      if (c >= 0 && c < 3 && r >= 0 && r < 4 && (x - 2179) % 36 <= 30) NX.kpHit(s, r * 3 + c);
      return true;
    }
    if (nin(NB.globe, x, y)) {
      n.glPing = 0;
      L("globe", "holo globe ...... ping neo tokyo");
      return true;
    }
    if (nin(NB.skyline, x, y)) {
      n.skyOut = 0;
      s.log && s.log("sky", [T("[WARN] ", C.warn), T("skyline ......... blackout + boot", C.w)]);
      return true;
    }
    if (nin(NB.marquee, x, y)) {
      n.mqMsg = (n.mqMsg + 1) % MQ_TXT.length;
      n.mqCol = (n.mqCol + 1) % 3;
      n.mqPos = 0;
      n.mqFlash = 0;
      return true;
    }
    if (nin(NB.highway, x, y)) {
      n.hwBurst = 0;
      L("hw", "data highway ......... burst x4");
      return true;
    }
    return false;
  },
  status(s, id) {
    const n = s.nx;
    switch (id) {
      case "orbit":
        return n.orbFlash >= 0 ? "ECLIPSE" : "3 SAT";
      case "helix":
        return n.helMut >= 0 ? "MUTATION" : "STABLE";
      case "life":
        return "GEN " + n.lifeGen;
      case "vu":
        return Math.round(Math.max(...n.vu) * 100) + "% PEAK";
      case "pulse":
        return Math.round(n.bpm) + " BPM";
      case "warp":
        return n.warpOver >= 0 ? "OVERDRIVE" : Math.round(n.warpPow * 100) + "% CORE";
      case "clocks":
        return "TYO BER NYC";
      case "cipher":
        return n.cipDec >= 0 ? "DECRYPT" : "AES-256";
      case "stars":
        return "X " + Math.round(n.cross[0] - 2158) + " Y " + Math.round(n.cross[1] - 359);
      case "load":
        return Math.round(n.ld[0][32] * 100) + "% CPU";
      case "keypad":
        return n.kpRes || n.kpCode.length + "/4";
      case "globe":
        return "ROT " + Math.round((n.glRot % 360 + 360) % 360) + "\xB0";
      case "skyline":
        return n.skyOut >= 0 ? "BLACKOUT" : "LIGHTS ON";
      case "marquee":
        return "MSG " + (n.mqMsg + 1) + "/" + MQ_TXT.length;
      case "highway":
        return n.hwBurst >= 0 ? "BURST" : "5 LANES";
    }
    if (NMINI[id]) return n.mini[id].fl >= 0 ? "FLASH" : { rng: "CHASE", mat: "7x7", dial: "SWEEP", bin: "COUNT", bars: "7 CH", sw: "8 SW", wave: "2 CH", scan: "SWEEP", pls: "PLASMA", sig: "2x26 SEG", alt: "TAPE", tx: "TX DATA", chg: "CHARGE", flx: "FLUX", que: "STACK", lft: "FLOOR", rx: "RX FALL", fan: "RPM" }[id];
    return null;
  },
  render(s, t, on, mx, my) {
    const n = s.nx, o = Object.assign({}, n.fix), hov = (id) => on && nin(NRECT(id), mx, my);
    const ux = (id) => mx - NOFF[id][0], uy = (id) => my - NOFF[id][1];
    {
      const cx = 330, cy = 102.5, RX = [28, 44, 62], RY = RX.map((r) => r * 0.38);
      let f = ["", "", ""], b = "";
      n.orbPh.forEach((a, i) => {
        const x = cx + RX[i] * Math.cos(a), y = cy + RY[i] * Math.sin(a);
        if (Math.sin(a) >= 0) f[i] += ncirc(x, y, 3);
        else if (Math.hypot(x - cx, y - cy) > 11.5) b += ncirc(x, y, 2);
      });
      o.nxOrbF0 = f[0];
      o.nxOrbF1 = f[1];
      o.nxOrbF2 = f[2];
      o.nxOrbB = b;
      o.nxPlanet = n.orbFlash >= 0 && Math.floor(n.orbFlash / 0.075) % 2 === 0 ? "#eef3f7" : "#1c2d48";
      o.nxOrbPing = n.orbPing >= 0 ? ncirc(cx, cy, 12 + 54 * n.orbPing / 0.7) : "";
    }
    {
      const cy = 262.5, A = 32;
      let r1 = "", rh = "", d1 = "", d2 = "", db = "", dm = "";
      const hc = hov("helix") ? Math.round((ux("helix") - 266) / 8) : -1;
      for (let k = 0; k < 17; k++) {
        const x = 266 + 8 * k, a = n.helPh + k * 0.5, y1 = cy + A * Math.sin(a), y2 = cy - A * Math.sin(a), front = Math.cos(a) > 0;
        const rung = "M" + nf(x) + " " + nf(y1) + "V" + nf(y2);
        if (k === hc) rh += rung;
        else r1 += rung;
        const mut = n.helMut >= 0 && n.helMutCols.includes(k);
        if (mut) {
          dm += ncirc(x, y1, 3) + ncirc(x, y2, 3);
          continue;
        }
        if (front) {
          d1 += ncirc(x, y1, 3);
          db += ncirc(x, y2, 1.8);
        } else {
          d2 += ncirc(x, y2, 3);
          db += ncirc(x, y1, 1.8);
        }
      }
      Object.assign(o, { nxHelR: r1, nxHelRH: rh, nxHel1: d1, nxHel2: d2, nxHelB: db, nxHelM: dm });
    }
    {
      let a = "", b = "", h = "";
      const hc = hov("life") ? Math.floor((ux("life") - 270.5) / 6) : -9, hr = hov("life") ? Math.floor((uy("life") - 379) / 6) : -9;
      for (let k = 0; k < 360; k++) {
        const c = k % 20, r = Math.floor(k / 20), p = nrect(270.5 + 6 * c, 379 + 6 * r, 5, 5);
        if (c === hc && r === hr) h += p;
        else if (n.life[k]) {
          if (n.lifeNew[k]) b += p;
          else a += p;
        }
      }
      Object.assign(o, { nxLifeOn: a, nxLifeNew: b, nxLifeHot: h });
    }
    {
      const band = ["", "", "", ""], off = [];
      let pOff = "", pPk = "";
      for (let i = 0; i < 8; i++) {
        const x = 268 + 16 * i, L = Math.round(n.vu[i] * 12), P = Math.min(11, Math.round(n.vuPk[i] * 12) - 1);
        for (let k = 0; k < 12; k++) {
          const p = nrect(x, 638.5 - 7 * k, 12, 5);
          if (k < L) band[k < 6 ? 0 : k < 9 ? 1 : k < 11 ? 2 : 3] += p;
          else if (k === P && P >= L) pPk += p;
          else pOff += p;
        }
      }
      Object.assign(o, { nxVu0: band[0], nxVu1: band[1], nxVu2: band[2], nxVu3: band[3], nxVuOff: pOff, nxVuPk: pPk });
    }
    {
      const hx = Math.floor(n.ecgHead) % 129;
      let a = "", b = "";
      for (let x = 0; x <= 128; x++) {
        if (x > hx && x <= hx + 6) continue;
        const y = 758 + n.ecg[x], seg = x <= hx ? "a" : "b";
        const prevGap = x === 0 || x === hx + 7;
        const cmd = (prevGap ? "M" : "L") + (266 + x) + " " + nf(y);
        if (seg === "a") a += cmd;
        else b += cmd;
      }
      o.nxEcgA = a;
      o.nxEcgB = b;
      o.nxEcgHead = nrect(266 + hx - 1.5, 758 + n.ecg[hx] - 1.5, 3, 3);
      const beat = n.ecgPh % 1 > 0.33 && n.ecgPh % 1 < 0.5;
      o.nxHeart = beat ? "#ff007c" : "#2c1030";
      o.nxBpm = String(Math.round(n.bpm)).padStart(3, "0") + " BPM";
    }
    {
      const rg = ["", "", ""];
      for (let k = 0; k < 7; k++) {
        const q = ((n.warpPh + k / 7) % 1 + 1) % 1, y = 1037 - q * 157;
        rg[n.warpOver >= 0 ? 2 : k % 3] += nrect(314, y, 32, 4);
      }
      let on1 = "", off1 = "", run = "";
      const lvl = Math.round(n.warpPow * 16), rk = Math.floor(n.warpLad) % 16;
      for (const x of [293, 361]) for (let k = 0; k < 16; k++) {
        const p = nrect(x, 1028 - 9.27 * k, 6, 4);
        if (k === rk && k < lvl) run += p;
        else if (k < lvl) on1 += p;
        else off1 += p;
      }
      Object.assign(o, { nxWarp0: rg[0], nxWarp1: rg[1], nxWarp2: rg[2], nxWarpOn: on1, nxWarpOff: off1, nxWarpRun: run });
    }
    {
      let lOn = "", lOff = "", lCur = "", hand = "", sec = "";
      const now = /* @__PURE__ */ new Date();
      NZONES.forEach((z, i) => {
        const cx = 2184 + 46 * i, cy = 91;
        let hh = now.getHours(), mm = now.getMinutes(), ss = now.getSeconds();
        if (NFMT[i]) {
          const p = NFMT[i].format(now).split(":");
          hh = +p[0];
          mm = +p[1];
          ss = +p[2];
        }
        o["nxClkT" + i] = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
        const hovC = hov("clocks") && Math.abs(ux("clocks") - cx) < 23;
        const sweep = n.clkSync >= 0 ? Math.floor(n.clkSync / 0.8 * 24) : -1;
        for (let k = 0; k < 24; k++) {
          const a = k / 24 * Math.PI * 2, p = nrect(cx + 18 * Math.sin(a) - 1.3, cy - 18 * Math.cos(a) - 1.3, 2.6, 2.6);
          const cur = k === hh;
          if (sweep >= 0 ? k <= sweep : cur && (!hovC || Math.floor(t * 4) % 2)) lCur += p;
          else if (k < hh || hovC && !cur) lOn += p;
          else lOff += p;
        }
        const am = mm / 60 * Math.PI * 2, as = ss / 60 * Math.PI * 2;
        hand += "M" + cx + " " + cy + "L" + nf(cx + 12 * Math.sin(am)) + " " + nf(cy - 12 * Math.cos(am));
        sec += "M" + nf(cx + 8 * Math.sin(as)) + " " + nf(cy - 8 * Math.cos(as)) + "L" + nf(cx + 14 * Math.sin(as)) + " " + nf(cy - 14 * Math.cos(as));
      });
      Object.assign(o, { nxClkOn: lOn, nxClkOff: lOff, nxClkCur: lCur, nxClkHand: hand, nxClkSec: sec });
    }
    {
      const hr = hov("cipher") ? Math.max(0, Math.min(7, Math.floor((uy("cipher") - 218) / 11))) : -1;
      for (let i = 0; i < 8; i++) {
        let txt = n.cip[i];
        if (n.cipDec >= 0 && i === n.cipDecRow) txt = decipher("ACCESS GRANTED >> 0K", n.cipDec / 0.8);
        o["nxCip" + i] = txt;
      }
      const row = n.cipDec >= 0 ? n.cipDecRow : hr;
      o.nxCipHl = row >= 0 ? nrect(2162, 218 + 11 * row, 136, 10) : "";
    }
    {
      const st = ["", "", "", ""];
      let warp = "";
      const W = n.starWarp >= 0 ? n.starWarp / 0.7 : -1;
      n.stars.forEach((p, i) => {
        if (W >= 0) {
          const dx = p.x - 2230, dy = p.y - 432.5, d = Math.hypot(dx, dy) || 1, L = 4 + 40 * W;
          const x2 = Math.max(2159, Math.min(2301, p.x + dx / d * L)), y2 = Math.max(360, Math.min(505, p.y + dy / d * L));
          warp += "M" + nf(p.x) + " " + nf(p.y) + "L" + nf(x2) + " " + nf(y2);
          return;
        }
        const lit = nh(i, Math.floor(t * 2 + i * 0.37)) > 0.22;
        st[lit ? p.c : 3] += nrect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      });
      const [cx, cy] = n.cross;
      let best = null, bd = 12;
      for (const p of n.stars) {
        const d = Math.hypot(p.x - cx, p.y - cy);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
      const lines = "M2158 " + nf(cy) + "H2302M" + nf(cx) + " 359V506";
      let br = "";
      const b = (x, y, q) => "M" + nf(x - q) + " " + nf(y - q + 3) + "V" + nf(y - q) + "H" + nf(x - q + 3) + "M" + nf(x + q - 3) + " " + nf(y - q) + "H" + nf(x + q) + "V" + nf(y - q + 3) + "M" + nf(x + q) + " " + nf(y + q - 3) + "V" + nf(y + q) + "H" + nf(x + q - 3) + "M" + nf(x - q + 3) + " " + nf(y + q) + "H" + nf(x - q) + "V" + nf(y + q - 3);
      br = b(cx, cy, 6);
      Object.assign(o, {
        nxStarA: st[0],
        nxStarB: st[1],
        nxStarC: st[2],
        nxStarD: st[3],
        nxStarWarp: warp,
        nxConst: n.constel,
        nxCrossL: W >= 0 ? "" : lines,
        nxCrossB: W >= 0 ? "" : br,
        nxCrossLock: best && W < 0 ? b(best.x, best.y, 4) : ""
      });
    }
    {
      const mk = (a) => a.map((v, i) => (i ? "L" : "M") + (2166 + 4 * i) + " " + nf(642.5 - v * 80)).join("");
      o.nxLd0 = mk(n.ld[0]);
      o.nxLd1 = mk(n.ld[1]);
      o.nxLd2 = mk(n.ld[2]);
      if (hov("load")) {
        const i = Math.max(0, Math.min(32, Math.round((ux("load") - 2166) / 4))), x = 2166 + 4 * i;
        o.nxLdCur = "M" + x + " 562.5V642.5";
        o.nxLdDots = n.ld.map((a) => nrect(x - 2, 642.5 - a[i] * 80 - 2, 4, 4)).join("");
      } else {
        o.nxLdCur = "";
        o.nxLdDots = "";
      }
    }
    {
      const hk = hov("keypad") ? (() => {
        const c = Math.floor((ux("keypad") - 2179) / 36), r = Math.floor((uy("keypad") - 735.5) / 21);
        return c >= 0 && c < 3 && r >= 0 && r < 4 ? r * 3 + c : -1;
      })() : -1;
      for (let k = 0; k < 12; k++) o["nxKey" + k] = n.kpPress >= 0 && n.kpKey === k ? "#7dcfff" : k === hk ? "#12223f" : "#0f1e38";
      if (n.kpResT >= 0) {
        o.nxKpTxt = Math.floor(n.kpResT / 0.15) % 2 === 0 ? n.kpRes : "";
        o.nxKpCol = n.kpRes === "ACCESS" ? "#7dcfff" : "#ff007c";
      } else {
        o.nxKpTxt = (n.kpCode + "____").slice(0, 4).split("").join(" ");
        o.nxKpCol = "#c2cad2";
      }
    }
    {
      const cx = 2230, cy = 949.5, R2 = 56, rot = n.glRot * Math.PI / 180;
      let fr = "", bk = "";
      for (let k = 0; k < 6; k++) {
        const lam = k * Math.PI / 6 + rot;
        let p = "";
        for (let j = 0; j <= 18; j++) {
          const ph = -Math.PI / 2 + j * Math.PI / 18;
          p += (j ? "L" : "M") + nf(cx + R2 * Math.cos(ph) * Math.sin(lam)) + " " + nf(cy - R2 * Math.sin(ph));
        }
        if (Math.cos(lam) >= 0) fr += p;
        else bk += p;
        const lam2 = lam + Math.PI;
        let p2 = "";
        for (let j = 0; j <= 18; j++) {
          const ph = -Math.PI / 2 + j * Math.PI / 18;
          p2 += (j ? "L" : "M") + nf(cx + R2 * Math.cos(ph) * Math.sin(lam2)) + " " + nf(cy - R2 * Math.sin(ph));
        }
        if (Math.cos(lam2) >= 0) fr += p2;
        else bk += p2;
      }
      let ct = "", hot = "", ring = "";
      NCITY.forEach((c, i) => {
        const lam = c[0] * Math.PI / 180 + rot, ph = c[1] * Math.PI / 180;
        if (Math.cos(ph) * Math.cos(lam) <= 0) return;
        const x = cx + R2 * Math.cos(ph) * Math.sin(lam), y = cy - R2 * Math.sin(ph);
        if (c[2]) {
          hot += nrect(x - 2.5, y - 2.5, 5, 5);
          if (n.glPing >= 0) {
            for (let q = 0; q < 2; q++) {
              const u = n.glPing / 1.2 - q * 0.3;
              if (u > 0 && u < 0.7) ring += ncirc(x, y, 4 + 30 * u);
            }
          }
        } else if (nh(i, Math.floor(t * 1.5 + i * 0.3)) > 0.3) ct += nrect(x - 1.5, y - 1.5, 3, 3);
      });
      Object.assign(o, { nxGlF: fr, nxGlB: bk, nxCity: ct, nxCityHot: hot, nxCityRing: ring });
    }
    {
      const sk = n.sky, w = ["", "", ""];
      const st = Math.floor(t * 1.5), hx = hov("skyline") ? ux("skyline") : -999;
      const bo = n.skyOut >= 0 ? n.skyOut : -1;
      for (const win of sk.wins) {
        let lit = nh(win.id, Math.floor((st + win.id) / (3 + win.id % 5))) < 0.45 || Math.abs(win.x - hx) < 26;
        if (bo >= 0) lit = bo > 0.4 && win.x < 708 + (bo - 0.4) / 1.2 * 334 ? lit : false;
        if (!lit) continue;
        const c = win.id % 11 === 0 ? 2 : win.id % 4 === 0 ? 1 : 0;
        w[c] += nrect(win.x, win.y, 2, 2);
      }
      let bc = "", sg = "";
      sk.beacons.forEach((b, i) => {
        if ((Math.floor(t * 2) + i) % 3 === 0 && bo < 0) bc += nrect(b[0] - 1.5, b[1] - 1.5, 3, 3);
      });
      sk.signs.forEach((g) => {
        if (nh(g.id, Math.floor(t * 6)) > 0.12 && bo < 0) sg += nrect(g.x, g.y, 8, 2);
      });
      let tw = "", tp = "";
      for (let k = 0; k < 9; k++) {
        const L = 6 + 8 * nh(k, 61);
        const xr = 708 - L + (t * (60 + 20 * nh(k, 64)) + nh(k, 62) * 400) % (334 + L);
        const xl = 1042 - (t * (50 + 20 * nh(k, 65)) + nh(k, 63) * 400) % (334 + L);
        tw += nclip(xr, 1049, L, 2, 708, 1042);
        tp += nclip(xl, 1053, L, 2, 708, 1042);
      }
      Object.assign(o, { nxSkyW0: w[0], nxSkyW1: w[1], nxSkyW2: w[2], nxSkyBc: bc, nxSkySg: sg, nxSkyTw: tw, nxSkyTp: tp });
    }
    {
      const cols = MQ_COLS[n.mqMsg], N = cols.length, off = Math.floor(n.mqPos);
      let p = "";
      for (let c = 0; c < 74; c++) {
        const bits = cols[((off + c) % N + N) % N];
        if (!bits) continue;
        for (let r = 0; r < 7; r++) if (bits >> r & 1) p += nrect(1095.5 + 5 * c, 989 + 5 * r, 4, 4);
      }
      o.nxMqOn = p;
      o.nxMqCol = n.mqFlash >= 0 ? "#eef3f7" : ["#7dcfff", "#bb9af7", "#c2cad2"][n.mqCol];
      let ba = "", bb = "", bo = "";
      const ph = Math.floor(t * 4), hb = hov("marquee");
      for (let k = 0; k < 35; k++) {
        const pth = nrect(1108 + 10 * k, 1033, 4, 4);
        if (hb || (k + ph) % 2 === 0) {
          if (k % 2) bb += pth;
          else ba += pth;
        } else bo += pth;
      }
      Object.assign(o, { nxBulbA: ba, nxBulbB: bb, nxBulbOff: bo });
    }
    {
      const pk = ["", "", "", "", ""];
      let gOn = "", gOff = "";
      for (let k = 0; k < 5; k++) {
        const y = 983.5 + 14 * k - 2, dir = k % 2 ? -1 : 1;
        let hit2 = false;
        for (let j = 0; j < 6; j++) {
          const L = 8 + 8 * nh(k * 7 + j, 71), span = 334 + L;
          const q = ((n.hwPos[k] + nh(k * 7 + j, 72) * span) % span + span) % span;
          const x = dir > 0 ? 1518 - L + q : 1852 - q;
          pk[k] += nclip(x, y, L, 4, 1518, 1852);
          if (x <= 1685 && x + L >= 1685) hit2 = true;
        }
        const g = nrect(1683, y, 4, 4);
        if (hit2 || n.hwBurst >= 0) gOn += g;
        else gOff += g;
      }
      Object.assign(o, { nxHw0: pk[0], nxHw1: pk[1], nxHw2: pk[2], nxHw3: pk[3], nxHw4: pk[4], nxHwGate: gOn, nxHwGateOff: gOff });
    }
    {
      let lOn = "", lOff = "", run = "", hot = "";
      const head = Math.floor(n.lad);
      const seg = (cx, y0, cnt) => {
        for (let k = 0; k < cnt; k++) {
          const p = nrect(cx - 2, y0 - 12 * k - 2, 4, 4), d = ((head - k) % 6 + 6) % 6;
          if (d === 0) hot += p;
          else if (d === 1) run += p;
          else if (d === 2) lOn += p;
          else lOff += p;
        }
      };
      Object.assign(o, { nxLadOn: lOn, nxLadOff: lOff, nxLadRun: run, nxLadHot: hot });
      for (let k = 0; k < 3; k++) o["nxSign" + k] = nh(k + 7, Math.floor(t * 6)) > 0.07 ? "#d0d2d4" : "#2c3158";
    }
    {
      const L = { on: "", on2: "", hot: "", off: "", pink: "", line: "", line2: "", tick: "", grid: "", box: "" };
      const sq = (x, y, w, h) => nrect(x, y, w, h);
      for (const id in NMINI) {
        const m = n.mini[id], S = NS(NMINI[id]), cx = S[0] + S[2] / 2, cy = S[1] + S[3] / 2, fl = m.fl >= 0, ph = m.ph;
        if (id === "rng") {
          const head = Math.floor(ph * 8) % 16;
          for (let k = 0; k < 16; k++) {
            const a = k / 16 * Math.PI * 2, p = sq(cx + 24.5 * Math.sin(a) - 1.5, cy - 24.5 * Math.cos(a) - 1.5, 3, 3), d = (head - k + 16) % 16;
            if (fl || d === 0) L.hot += p;
            else if (d < 4) L.on += p;
            else L.off += p;
          }
          L[Math.floor(ph * 2) % 2 || fl ? "pink" : "off"] += sq(cx - 2.5, cy - 2.5, 5, 5);
        } else if (id === "mat") {
          for (let k = 0; k < 49; k++) {
            const p = sq(cx - 23.5 + 7 * (k % 7), cy - 23.5 + 7 * Math.floor(k / 7), 5, 5);
            if (fl) L.hot += p;
            else if (nh(k, Math.floor(ph * 3 + k * 0.13)) > 0.55) L[k % 5 ? "on" : "on2"] += p;
            else L.off += p;
          }
        } else if (id === "dial") {
          const px = cx, py = cy + 10;
          for (let k = 0; k <= 8; k++) {
            const a2 = (-90 + 22.5 * k) * Math.PI / 180;
            L.tick += "M" + nf(px + 18 * Math.sin(a2)) + " " + nf(py - 18 * Math.cos(a2)) + "L" + nf(px + 22 * Math.sin(a2)) + " " + nf(py - 22 * Math.cos(a2));
          }
          const v = fl ? 1 : hov(id) ? Math.max(0, Math.min(1, (mx - S[0]) / S[2])) : 0.5 + 0.45 * Math.sin(ph * 1.3), a = (-90 + 180 * v) * Math.PI / 180;
          L.line += "M" + nf(px) + " " + nf(py) + "L" + nf(px + 19 * Math.sin(a)) + " " + nf(py - 19 * Math.cos(a));
          L.hot += ncirc(px, py, 2);
        } else if (id === "bin") {
          const c1 = Math.floor(ph * 4) % 64, c2 = c1 * 7 % 64;
          for (let k = 0; k < 6; k++) {
            const x = cx - 25.5 + 9 * k, b1 = c1 >> 5 - k & 1, b2 = c2 >> 5 - k & 1;
            L[fl ? "hot" : b1 ? "on" : "off"] += sq(x, cy - 9, 6, 6);
            L[fl ? "hot" : b2 ? "on2" : "off"] += sq(x, cy + 3, 6, 6);
          }
        } else if (id === "bars") {
          for (let i = 0; i < 7; i++) {
            const lv = fl ? 10 : Math.round(Math.max(0.1, Math.min(1, 0.45 + 0.3 * Math.sin(ph * (1.3 + i * 0.4) + i) + 0.2 * Math.sin(ph * 3.1 + i * 2))) * 10);
            for (let k = 0; k < 10; k++) {
              const p = sq(cx - 40.5 + 12 * i, cy + 33 - 8 * k, 9, 6);
              if (k < lv) L[fl ? "hot" : k < 6 ? "on" : k < 8 ? "on2" : "pink"] += p;
              else L.off += p;
            }
          }
        } else if (id === "sw") {
          for (let i = 0; i < 8; i++) {
            const col = i % 2, row = Math.floor(i / 2), x = cx - 39 + 44 * col, y = cy - 32 + 18 * row, st = fl || nh(i, Math.floor(ph * 0.8 + i * 0.37)) > 0.5;
            L[st ? "pink" : "off"] += sq(x, y + 3, 4, 4);
            L.off += sq(x + 8, y, 26, 10);
            L[st ? "on" : "tick2"] = (L[st ? "on" : "tick2"] || "") + sq(st ? x + 23 : x + 9, y + 1, 10, 8);
          }
        } else if (id === "wave") {
          const x0 = cx - 40.5, y0 = cy - 30;
          L.box += sq(x0, y0, 81, 60);
          for (let k = 1; k < 6; k++) L.grid += "M" + nf(x0 + 13.5 * k) + " " + nf(y0) + "V" + nf(y0 + 60);
          L.grid += "M" + nf(x0) + " " + nf(cy) + "H" + nf(x0 + 81);
          let a = "", b = "";
          for (let x = 0; x <= 81; x += 1.5) {
            const u = x / 81;
            a += (x ? "L" : "M") + nf(x0 + x) + " " + nf(cy + (fl ? 27 : 18) * Math.sin(Math.PI * 2 * (u * 2 - ph * 0.5)));
            b += (x ? "L" : "M") + nf(x0 + x) + " " + nf(cy + (fl ? 20 : 10) * Math.sin(Math.PI * 2 * (u * 3.3 + ph * 0.7)));
          }
          L.line += a;
          L.line2 += b;
        } else if (id === "pls") {
          const x0 = cx - 7, top = S[1] + 5, bot = S[1] + S[3] - 5, hg = bot - top;
          L.box += sq(x0, top, 14, hg);
          const lv = fl ? 0.96 : 0.6 + 0.22 * Math.sin(ph * 0.8) + 0.08 * Math.sin(ph * 2.1);
          const ly = Math.round(bot - 2 - (hg - 6) * lv), rg = bot - 6 - ly;
          L.on += sq(x0 + 2, ly, 10, bot - 2 - ly);
          L.hot += sq(x0 + 2, ly - 2, 10, 2);
          for (let k = 0; k < 6; k++) {
            const y = bot - 6 - (ph * (20 + 22 * nh(k, 101)) + nh(k, 102) * rg) % rg;
            L.pink += sq(x0 + 3 + 4 * (k % 2) + (k % 3 === 0 ? 1 : 0), Math.round(y), 3, 3);
          }
        } else if (id === "sig") {
          for (let c = 0; c < 2; c++) {
            const lv = fl ? 26 : Math.max(1, Math.min(25, Math.round(26 * (0.45 + 0.3 * Math.sin(ph * (1.7 + c * 0.6) + c * 2) + 0.18 * Math.sin(ph * 4.3 + c)))));
            for (let k = 0; k < 26; k++) {
              const p = sq(cx - 11 + 12 * c, cy + 73 - 6 * k, 10, 4);
              if (k < lv) L[fl ? "hot" : k < 16 ? "on" : k < 22 ? "on2" : "pink"] += p;
              else if (k === lv + 1) L.hot += p;
              else L.off += p;
            }
          }
        } else if (id === "alt") {
          const b = ph * (fl ? 90 : 14), j0 = Math.floor(b / 6);
          for (let j = j0; j < j0 + 21; j++) {
            const y = S[1] + S[3] - 4 - (j * 6 - b);
            if (y < S[1] + 4 || y > S[1] + S[3] - 4) continue;
            const l = j % 5 === 0 ? 9 : 4;
            L.tick += "M" + nf(cx - l) + " " + nf(y) + "H" + nf(cx + l);
          }
          L.hot += sq(cx - 13, cy - 1, 4, 2) + sq(cx + 9, cy - 1, 4, 2);
          L.pink += sq(cx - 1.5, cy - 1.5, 3, 3);
        } else if (id === "tx") {
          const row = Math.floor(ph * 8) % 13;
          for (let k = 0; k < 13; k++) for (let c = 0; c < 2; c++) {
            const p = sq(cx - 8 + 10 * c, cy - 63 + 10 * k, 6, 6);
            if (fl || k === row) L.hot += p;
            else if (nh(k * 2 + c, Math.floor(ph * 6 + k * 0.37)) > 0.55) L[c ? "on2" : "on"] += p;
            else L.off += p;
          }
        } else if (id === "chg") {
          L.box += sq(cx - 10, cy - 32, 20, 69);
          L.knob += sq(cx - 5, cy - 37, 10, 4);
          const c = Math.floor(ph * 1.5) % 8;
          for (let i = 0; i < 6; i++) {
            const p = sq(cx - 7, cy + 33 - 8 - 10.5 * i, 14, 8);
            if (fl) L.hot += p;
            else if (c >= 6) L[c === 7 ? "hot" : "on2"] += p;
            else if (i < c) L.on += p;
            else if (i === c && Math.floor(ph * 4) % 2) L.hot += p;
            else L.off += p;
          }
        } else if (id === "flx") {
          const head = Math.floor(ph * 6) % 20;
          for (let k = 0; k < 20; k++) {
            const lit = Math.max(0, Math.min(2, Math.round(1 + 1.2 * Math.sin(ph * 2 - k * 0.5))));
            for (let c = 0; c < 3; c++) {
              const p = sq(cx - 10 + 7 * c, cy - 78.5 + 8 * k, 6, 5);
              if (fl) L.hot += p;
              else if (c === lit) L[k === head ? "hot" : k % 2 ? "on2" : "on"] += p;
              else L.off += p;
            }
          }
        } else if (id === "que") {
          const cyc = ph * 1.2, h = Math.floor(cyc) % 19, u = cyc - Math.floor(cyc);
          const fc = Math.floor(nh(Math.floor(cyc), 7) * 3), fr = Math.floor(u * (18 - h));
          for (let r = 0; r < 18; r++) for (let c = 0; c < 3; c++) {
            const p = sq(cx - 11.5 + 8 * c, cy + 71.5 - 7 - 8 * r, 7, 7);
            if (fl || h === 18) L.pink += p;
            else if (r < h) L[r % 2 ? "on2" : "on"] += p;
            else if (c === fc && 17 - r === fr) L.hot += p;
            else L.off += p;
          }
        } else if (id === "lft") {
          const f = Math.max(0, Math.min(8, Math.floor(4.5 + 4.4 * Math.sin(ph * 0.6)))), up = Math.cos(ph * 0.6) > 0;
          for (let k = 0; k < 9; k++) {
            const p = sq(cx - 4, cy + 51 - 6 - 12 * k, 8, 6);
            if (fl || k === f) L.hot += p;
            else if (k < f) L.on += p;
            else L.off += p;
          }
          const ay = cy + 51 - 3 - 12 * f + (up ? -6 : 6);
          if (Math.floor(ph * 3) % 2) L.pink += sq(cx - 12, ay - 1.5, 3, 3) + sq(cx + 9, ay - 1.5, 3, 3);
        } else if (id === "rx") {
          const st = Math.floor(ph * 5);
          for (let r = 0; r < 13; r++) for (let c = 0; c < 3; c++) {
            const p = sq(cx - 11 + 8 * c, cy - 63 + 10 * r, 6, 6), on2 = nh(c + 3 * (st - r), 33) > 0.5;
            if (fl) L.hot += p;
            else if (on2) L[r === 0 ? "hot" : r < 4 ? "on" : "on2"] += p;
            else L.off += p;
          }
        } else if (id === "fan") {
          L.box += ncirc(cx, cy, 15);
          const a0 = ph * (fl ? 20 : 4);
          for (let k = 0; k < 4; k++) {
            const a = a0 + k * Math.PI / 2;
            L.line += "M" + nf(cx + 4 * Math.cos(a)) + " " + nf(cy + 4 * Math.sin(a)) + "L" + nf(cx + 12 * Math.cos(a + 0.35)) + " " + nf(cy + 12 * Math.sin(a + 0.35));
          }
          L.hot += ncirc(cx, cy, 2.5);
          const n5 = fl ? 5 : 1 + Math.floor(4.99 * (0.5 + 0.5 * Math.sin(ph * 0.7)));
          for (let i = 0; i < 5; i++) {
            const lit = i < n5;
            L[lit ? "on" : "off"] += sq(cx - 14 + 6 * i, cy + 24, 4, 4);
            L[lit ? "on2" : "off"] += sq(cx + 10 - 6 * i, cy - 28, 4, 4);
          }
        } else if (id === "scan") {
          L.box += ncirc(cx, cy, 38);
          L.grid += "M" + nf(cx - 38) + " " + nf(cy) + "H" + nf(cx + 38) + "M" + nf(cx) + " " + nf(cy - 38) + "V" + nf(cy + 38) + ncirc(cx, cy, 19);
          const sw = ph * 2;
          L.line += "M" + nf(cx) + " " + nf(cy) + "L" + nf(cx + 37 * Math.cos(sw)) + " " + nf(cy + 37 * Math.sin(sw));
          for (let k = 0; k < 6; k++) {
            const ba = nh(k, 91) * Math.PI * 2, br = 8 + 26 * nh(k, 92), d = ((sw - ba) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
            const p = sq(cx + br * Math.cos(ba) - 2, cy + br * Math.sin(ba) - 2, 4, 4);
            if (fl) L.pink += p;
            else if (d < 1.4) L.hot += p;
            else L.off += p;
          }
        }
      }
      Object.assign(o, {
        nxMiOn: L.on,
        nxMiOn2: L.on2,
        nxMiHot: L.hot,
        nxMiOff: L.off,
        nxMiPink: L.pink,
        nxMiLine: L.line,
        nxMiLine2: L.line2,
        nxMiTick: L.tick,
        nxMiKnob: L.tick2 || "",
        nxMiGrid: L.grid,
        nxMiBox: L.box
      });
    }
    return o;
  }
};
const FXGL = {
  KOPF: `precision highp float;
uniform vec2 uR;
uniform float uT;
uniform float uK;
uniform vec4 uM;
uniform vec3 uB;
uniform float uWk;
uniform vec3 uZ;
uniform vec2 uZw;
uniform float uD[14];
uniform float uPh[14];
uniform float uX[48];
uniform float uTd;
float SZS=1.0;
vec2 P(){return vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*vec2(2560.0,1080.0)/uR;}
float PX(){return 2560.0/uR.x;}
float H(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float H1(float n){return fract(sin(n*91.3458+1.7)*47453.5453);}
float FEIN(float per){return clamp((per/PX()-1.5)/1.5,0.0,1.0);}
float E(float d){return clamp(0.5-d/PX(),0.0,1.0);}
vec3 C(float r,float g,float b){return vec3(r,g,b)/255.0;}
float AA(float d){return clamp(0.5-d/PX(),0.0,1.0);}
void auf(inout vec4 o,vec3 c,float a){a=clamp(a,0.0,1.0);o=vec4(c*a,a)+o*(1.0-a);}`,
  hex(h) {
    const v = parseInt(h.slice(1), 16);
    return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255];
  },
  bau(bgSrc, fxSrc) {
    const cv = __document.createElement("canvas");
    cv.width = 64;
    cv.height = 27;
    let gl = null;
    try {
      gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    } catch (e) {
      gl = null;
    }
    if (!gl) return null;
    const sh = (typ, src) => {
      const s = gl.createShader(typ);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn("FXGL", gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const prog = (src) => {
      const v = sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}"), f = sh(gl.FRAGMENT_SHADER, FXGL.KOPF + "\n" + src);
      if (!v || !f) return null;
      const p = gl.createProgram();
      gl.attachShader(p, v);
      gl.attachShader(p, f);
      gl.bindAttribLocation(p, 0, "a");
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      const u = (n) => gl.getUniformLocation(p, n);
      return { p, R: u("uR"), T: u("uT"), K: u("uK"), M: u("uM"), B: u("uB"), Wk: u("uWk"), Z: u("uZ"), Zw: u("uZw"), D: u("uD"), Ph: u("uPh"), X: u("uX"), Td: u("uTd") };
    };
    const bg = prog(bgSrc), fx = prog(fxSrc);
    if (!bg || !fx) return null;
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return { cv, gl, bg, fx };
  },
  mal(g, pr, ziel, t, k, m, base) {
    var _a;
    const gl = g.gl, w = g.cv.width, h = g.cv.height;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(pr.p);
    gl.uniform2f(pr.R, w, h);
    gl.uniform1f(pr.T, t);
    gl.uniform1f(pr.K, k);
    gl.uniform4f(pr.M, m[0], m[1], m[2], m[3]);
    gl.uniform3f(pr.B, base[0], base[1], base[2]);
    if (pr.Wk) gl.uniform1f(pr.Wk, (_a = g.wk) != null ? _a : -1);
    if (g.su) {
      gl.uniform3f(pr.Z, g.su.z[0], g.su.z[1], g.su.z[2]);
      gl.uniform2f(pr.Zw, g.zw[0], g.zw[1]);
      gl.uniform1fv(pr.D, g.su.d);
      gl.uniform1fv(pr.Ph, g.su.ph);
      gl.uniform1fv(pr.X, g.su.x);
      gl.uniform1f(pr.Td, g.su.td);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (ziel.width !== w || ziel.height !== h) {
      ziel.width = w;
      ziel.height = h;
    }
    const c = ziel.getContext("2d");
    c.clearRect(0, 0, w, h);
    c.drawImage(g.cv, 0, 0);
  },
  start(comp, bgSrc, fxSrc, base) {
    const st = { t0: __performance.now(), last: -1e9, raf: 0, g: null, aus: false, fxLeer: false };
    comp.fxSt = st;
    const step = (now) => {
      var _a, _b, _c, _d, _e;
      st.raf = __requestAnimationFrame(step);
      if (now - st.last < 33 || __document.hidden) return;
      const b = comp.fxBgEl, f = comp.fxFxEl;
      if (!b || !f) return;
      const r = f.getBoundingClientRect();
      if (r.width < 4 || r.bottom < 0 || r.right < 0 || r.top > __window.innerHeight || r.left > __window.innerWidth) return;
      st.last = now;
      if (!st.g && !st.aus) {
        st.g = FXGL.bau(bgSrc, fxSrc);
        if (!st.g) st.aus = true;
      }
      if (!st.g) return;
      const w = Math.max(64, Math.min(2560, Math.round(r.width * (__window.devicePixelRatio || 1)))), h = Math.max(27, Math.round(w * 1080 / 2560));
      if (st.g.cv.width !== w || st.g.cv.height !== h) {
        st.g.cv.width = w;
        st.g.cv.height = h;
      }
      const p = comp.props || {}, t = (now - st.t0) / 1e3, m = [(_a = comp.mx) != null ? _a : -9999, (_b = comp.my) != null ? _b : -9999, comp.on && !((comp.tbTab || 0) === 0 && comp.mx > 660 && comp.mx < 1900 && comp.my < 760) ? 1 : 0, comp.tbTab || 0];
      const bs = typeof base === "function" ? base(comp) : base;
      const sw = comp.dwShaderWin;
      st.g.wk = sw ? sw[4] : -1;
      st.g.su = SZU.schritt(comp, now);
      {
        const ge = comp.dwGeo;
        st.g.zw = ge && sw ? [(st.g.su.z[0] - ge[0]) / ge[2] - 16, (st.g.su.z[1] - ge[1]) / ge[2] - 72] : [-9999, -9999];
      }
      FXGL.mal(st.g, st.g.bg, b, t, ((_c = p.hintergrund) != null ? _c : true) ? 1 : 0, m, bs);
      const wc = comp.dwWinEl;
      if (wc && sw && wc.isConnected) {
        const sc = w / 2560, cw = Math.max(1, Math.round(432 * sc)), ch = Math.max(1, Math.round(812 * sc));
        if (wc.width !== cw || wc.height !== ch) {
          wc.width = cw;
          wc.height = ch;
        }
        wc.getContext("2d").drawImage(b, 38 * sc, 144 * sc, 432 * sc, 812 * sc, 0, 0, cw, ch);
      }
      const k = ((_d = p.shader) != null ? _d : true) ? Math.max(0, Math.min(1, ((_e = p.shaderStaerke) != null ? _e : 100) / 100)) : 0;
      if (k > 0) {
        FXGL.mal(st.g, st.g.fx, f, t, k, m, bs);
        st.fxLeer = false;
      } else if (!st.fxLeer && f.width) {
        f.getContext("2d").clearRect(0, 0, f.width, f.height);
        st.fxLeer = true;
      }
    };
    st.raf = __requestAnimationFrame(step);
  },
  stop(comp) {
    const st = comp.fxSt;
    if (!st) return;
    __cancelAnimationFrame(st.raf);
    if (st.g) {
      const x = st.g.gl.getExtension("WEBGL_lose_context");
      if (x) x.loseContext();
    }
    comp.fxSt = null;
  }
};
const FX_BG = `const vec3 B0=vec3(0.0235,0.0471,0.1020); const vec3 KC=vec3(0.4902,0.8118,1.0000); const vec3 KP=vec3(0.7333,0.6039,0.9686); const vec3 KB=vec3(0.2392,0.3490,0.6314); const vec3 KM=vec3(1.0000,0.0000,0.4863); const vec3 KW=vec3(0.9020,0.9569,1.0000);
vec3 tn(vec3 c){return mix(B0,c,SZS);}
vec2 dreh(vec2 p,float a){float c=cos(a);float s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
float sg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a;vec2 ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);return length(pa-ba*h);}
float bx(vec2 p,vec2 h){vec2 d=abs(p)-h;return max(d.x,d.y);}
void LN(inout vec3 c,vec3 col,float d,float w){c=mix(c,col,AA(abs(d)-w));}
void FL(inout vec3 c,vec3 col,float d){c=mix(c,col,AA(d));}
vec2 pr(vec3 v,float ax,float ay){float c1=cos(ax);float s1=sin(ax);v=vec3(v.x,v.y*c1-v.z*s1,v.y*s1+v.z*c1);float c2=cos(ay);float s2=sin(ay);v=vec3(v.x*c2+v.z*s2,v.y,-v.x*s2+v.z*c2);return v.xy*3.0/(v.z+4.2);}
vec3 pat(float k,vec2 l,vec2 s,float t,vec2 m){
  vec3 c=B0; float mn=min(s.x,s.y); float gr=mn>200.0?1.0:0.6; vec3 dm=mix(B0,KB,SZS*0.6); vec3 cc=tn(KC); vec3 cp=tn(KP); vec3 cb=tn(KB); vec3 cw=tn(KW);
  if(k<0.5){ // CPU: reactor core - counter-rotating segment rings, 16 spokes breathe with the load
    vec2 q=l-s*0.5; float r=length(q); float a=atan(q.y,q.x); float p=uPh[0];
    for(int i=0;i<4;i++){ float fi=float(i); float rr=mn*(0.11+0.065*fi); float n=8.0+4.0*fi; float dir=mod(fi,2.0)*2.0-1.0; float sm=fract((a+dir*p*(0.55-0.09*fi))*n/6.2832);
      FL(c,mod(fi,2.0)<0.5?cc:cp,max(abs(r-rr)-mn*0.016,-(min(sm,1.0-sm)-0.11)*6.2832/n*rr)); }
    FL(c,cw,r-mn*(0.04+0.011*sin(p*1.3))); LN(c,cc,r-mn*0.075,0.8);
    { float f2=fract((a-p*0.06)*96.0/6.2832); if(abs(r-mn*0.345)<3.0*gr&&min(f2,1.0-f2)*6.2832/96.0*r<0.7) c=dm; }
    { float si=floor(a*16.0/6.2832+0.5); float am=si*6.2832/16.0; vec2 e=vec2(cos(am),sin(am)); float len=mn*(0.025+0.075*(0.5+0.5*sin(p*1.1+si*1.9))*(0.4+0.6*uD[0])); LN(c,cc,sg(q,e*mn*0.375,e*(mn*0.375+len)),1.3*gr); }
  }
  else if(k<1.5){ // RAM: memory bank - blocks move in and out of the slots
    float nx=max(1.0,floor(s.x/(104.0*gr))); float cx=s.x/nx; float rh=40.0*gr; float ny=floor(s.y/rh); float y0=(s.y-ny*rh)*0.5;
    vec2 ce=vec2(floor(l.x/cx),floor((l.y-y0)/rh)); vec2 g=vec2(l.x-(ce.x+0.5)*cx,(l.y-y0)-(ce.y+0.5)*rh);
    if(ce.y>=0.0&&ce.y<ny){ vec2 hb=vec2(cx*0.5-7.0*gr,rh*0.5-5.0*gr); LN(c,dm,bx(g,hb),0.6); float hz=H(ce);
      float fz=clamp(uD[1]+0.36*sin(uPh[1]*(0.5+0.7*hz)+hz*6.28),0.05,1.0); float x0=-hb.x+3.0*gr; float x1=x0+(2.0*hb.x-6.0*gr)*fz;
      FL(c,hz<0.5?cc:cp,max(abs(g.y)-(hb.y-3.0*gr),max(x0-g.x,g.x-x1))); if(g.x>x0&&g.x<x1&&abs(g.y)<hb.y-3.0*gr&&mod(g.x-x0,8.0*gr)<1.2) c=B0; }
  }
  else if(k<2.5){ // Temperature: cooling circuit - pipes with flowing segments, tempo and color = temperature
    float ph=56.0*gr; float ny=floor(s.y/ph); float y0=(s.y-ny*ph)*0.5; float row=floor((l.y-y0)/ph); float gy=(l.y-y0)-(row+0.5)*ph; float mx=16.0*gr;
    LN(c,cb,min(abs(l.x-mx),abs(l.x-(s.x-mx))),1.4*gr);
    if(row>=0.0&&row<ny&&l.x>mx&&l.x<s.x-mx){ float dir=mod(row,2.0)*2.0-1.0; LN(c,cb,abs(gy)-8.0*gr,0.6);
      float fl=fract((l.x*dir-uPh[2]*48.0)/(46.0*gr)); FL(c,tn(mix(KC,KM,uD[2])),max(abs(gy)-4.0*gr,(abs(fl-0.28)-0.28)*46.0*gr)); }
  }
  else if(k<3.5){ // GPU: Drahtgitter-Koerper dreht, Scan-Ebene pendelt
    float sc=mn*0.30; vec2 q=(l-vec2(s.x*0.5,s.y*0.5))/sc; float ax=uPh[3]*0.5; float ay=uPh[3]*0.33;
    vec2 a0=pr(vec3(-1.0,-1.0,-1.0),ax,ay); vec2 a1=pr(vec3(1.0,-1.0,-1.0),ax,ay); vec2 a2=pr(vec3(1.0,1.0,-1.0),ax,ay); vec2 a3=pr(vec3(-1.0,1.0,-1.0),ax,ay);
    vec2 b0=pr(vec3(-1.0,-1.0,1.0),ax,ay); vec2 b1=pr(vec3(1.0,-1.0,1.0),ax,ay); vec2 b2=pr(vec3(1.0,1.0,1.0),ax,ay); vec2 b3=pr(vec3(-1.0,1.0,1.0),ax,ay);
    float d=min(min(min(sg(q,a0,a1),sg(q,a1,a2)),min(sg(q,a2,a3),sg(q,a3,a0))),min(min(sg(q,b0,b1),sg(q,b1,b2)),min(sg(q,b2,b3),sg(q,b3,b0))));
    d=min(d,min(min(sg(q,a0,b0),sg(q,a1,b1)),min(sg(q,a2,b2),sg(q,a3,b3)))); LN(c,cc,d*sc,1.1*gr);
    vec2 o0=pr(vec3(1.5,0.0,0.0),ay,-ax); vec2 o1=pr(vec3(-1.5,0.0,0.0),ay,-ax); vec2 o2=pr(vec3(0.0,1.5,0.0),ay,-ax); vec2 o3=pr(vec3(0.0,-1.5,0.0),ay,-ax); vec2 o4=pr(vec3(0.0,0.0,1.5),ay,-ax); vec2 o5=pr(vec3(0.0,0.0,-1.5),ay,-ax);
    float e=min(min(min(sg(q,o0,o2),sg(q,o2,o1)),min(sg(q,o1,o3),sg(q,o3,o0))),min(min(sg(q,o0,o4),sg(q,o4,o1)),min(sg(q,o1,o5),sg(q,o5,o0))));
    e=min(e,min(min(sg(q,o2,o4),sg(q,o4,o3)),min(sg(q,o3,o5),sg(q,o5,o2)))); LN(c,cp,e*sc,0.8*gr);
    float ys=s.y*0.5+sc*1.25*cos(uPh[3]*0.7); if(abs(l.x-s.x*0.5)<sc*1.5) LN(c,cw,l.y-ys,0.6); FL(c,cw,bx(vec2(abs(l.x-s.x*0.5)-sc*1.5,l.y-ys),vec2(1.0,5.0*gr)));
  }
  else if(k<4.5){ // Fan: turbine turns, airflow particles in the ducts, tempo = speed
    vec2 q=l-s*0.5; float r=length(q); float a=atan(q.y,q.x); float rr=mn*0.34;
    if(r<rr&&r>mn*0.07){ float bl=fract((a-uPh[4]*1.1+r/rr*1.1)*9.0/6.2832); FL(c,cb,-(min(bl,0.42-bl))*6.2832/9.0*r); }
    LN(c,cc,r-rr,1.2*gr); FL(c,cc,r-mn*0.045); LN(c,cc,r-mn*0.07,0.7);
    for(int i=0;i<4;i++){ float fi=float(i); float yc=s.y*0.5+(mod(fi,2.0)*2.0-1.0)*(rr+mn*(0.10+0.15*floor(fi*0.5))); float hh=mn*0.05; float gy=l.y-yc;
      if(abs(gy)<hh+1.0){ LN(c,dm,abs(gy)-hh,0.5); float lane=floor(gy/(6.0*gr)); float x=l.x-uPh[4]*(90.0+40.0*H1(lane+fi*7.0))-H1(lane+2.0+fi)*200.0;
        if(abs(gy)<hh-2.0&&mod(x,70.0*gr)<16.0*gr&&fract(gy/(6.0*gr))<0.4) c=cc; } }
  }
  else if(k<5.5){ // Network: data highway - packets on lanes, down on the left, up on the right
    bool qu=s.x>s.y*1.6; vec2 q=qu?l.yx:l; vec2 z=qu?s.yx:s; float n=8.0; float lw=z.x/n; float lane=floor(q.x/lw); float gx=q.x-(lane+0.5)*lw; bool dn=lane<n*0.5;
    LN(c,dm,abs(gx)-lw*0.5,0.5); float y=q.y-(dn?1.0:-1.0)*uPh[5]*(60.0+50.0*H1(lane))+H1(lane+5.0)*300.0; float per=(90.0+60.0*H1(lane+9.0))*gr; float cell=floor(y/per); float fy=y-cell*per;
    float len=per*(0.25+0.45*H(vec2(lane,cell))); FL(c,dn?cc:cp,max(abs(gx)-lw*0.2,abs(fy-len*0.5)-len*0.5));
    LN(c,cw,q.x-z.x*0.5,0.7);
  }
  else if(k<6.5){ // Storage: disk spindle turns, the read arm swings
    vec2 pc=vec2(s.x*0.5,s.y*0.46); vec2 q=l-pc; float r=length(q); float a=atan(q.y,q.x); float rr=mn*0.37; float rot=a-uPh[6]*0.9;
    if(r<rr&&r>mn*0.05){ float tr=fract(r/(9.0*gr)); float ti=floor(r/(9.0*gr)); if(tr<0.13) c=dm;
      float bl=fract(rot*(3.0+mod(ti,4.0))/6.2832+H1(ti)); if(tr>0.3&&tr<0.82&&bl<0.3+0.4*H1(ti+3.0)) c=mod(ti,3.0)<0.5?cc:cb;
      float sc=fract(rot*12.0/6.2832); if(min(sc,1.0-sc)*6.2832/12.0*r<0.6) c=dm; }
    LN(c,cc,r-rr,1.2*gr); FL(c,cw,r-mn*0.03);
    vec2 pv=pc+vec2(rr*1.02,rr*0.98); float aw=3.9+0.30*sin(uPh[6]*0.8)+0.10*sin(uPh[6]*2.3); vec2 hd=pv+vec2(cos(aw),sin(aw))*rr*1.15;
    LN(c,cp,sg(l,pv,hd),2.0*gr); FL(c,cp,length(l-pv)-6.0*gr); FL(c,cw,bx(l-hd,vec2(5.0,4.0)*gr));
  }
  else if(k<7.5){ // Processes: scheduler timeline - blocks flow to the left, the now mark stays
    float rh=26.0*gr; float ny=floor(s.y/rh); float y0=(s.y-ny*rh)*0.5; float row=floor((l.y-y0)/rh); float gy=(l.y-y0)-(row+0.5)*rh;
    if(row>=0.0&&row<ny){ LN(c,dm,abs(gy)-rh*0.5,0.4); float x=l.x+uPh[7]*(26.0+50.0*H1(row))+H1(row+3.0)*400.0; float per=(70.0+90.0*H1(row+7.0))*gr; float cell=floor(x/per); float fx=x-cell*per;
      float len=per*(0.2+0.6*H(vec2(cell,row))); float hc=H(vec2(cell+5.0,row)); FL(c,hc<0.4?cc:(hc<0.75?cb:cp),max(abs(gy)-rh*0.27,abs(fx-len*0.5)-len*0.5)); }
    LN(c,cw,l.x-s.x*0.72,0.7);
  }
  else if(k<8.5){ // Performance: energy cells with a fill level wave, power rails with running marks
    float cx=s.x/5.0; float i=floor(l.x/cx); vec2 g=vec2(l.x-(i+0.5)*cx,l.y-s.y*0.5); vec2 hb=vec2(cx*0.5-8.0*gr,min(s.y*0.30,mn*0.62)); float d=bx(g,hb);
    LN(c,cc,d,1.0); FL(c,cc,bx(g-vec2(0.0,-hb.y-4.0*gr),vec2(hb.x*0.35,3.0*gr)));
    float lv=hb.y*(1.0-2.0*clamp(uD[8]*0.9+0.08*sin(uPh[8]*0.6+i*1.3),0.05,0.97))+3.0*gr*sin(g.x*0.12/gr+uPh[8]*2.0+i);
    FL(c,mod(i,2.0)<0.5?cb:cp,max(d+3.0*gr,lv-g.y));
    for(int j=0;j<2;j++){ float sgn=float(j)*2.0-1.0; float yb=s.y*0.5+sgn*(hb.y+18.0*gr); LN(c,dm,l.y-yb,0.8); FL(c,cc,max(abs(l.y-yb)-2.5*gr,abs(mod(l.x-sgn*uPh[8]*70.0,44.0*gr)-6.0*gr)-6.0*gr)); }
  }
  else if(k<9.5){ // System: radar over a honeycomb map, satellites circle
    vec2 q=l-s*0.5; float r=length(q); float a=atan(q.y,q.x); float rr=mn*0.42; float hr=22.0*gr; vec2 sz=vec2(1.7320508*hr,3.0*hr); vec2 hh=sz*0.5;
    vec2 ha=mod(q,sz)-hh; vec2 hb=mod(q-hh,sz)-hh; vec2 g=dot(ha,ha)<dot(hb,hb)?ha:hb; if(hr*0.8660254-max(abs(g.x),abs(g.x)*0.5+abs(g.y)*0.8660254)<0.7) c=dm;
    for(int i=1;i<4;i++) LN(c,cb,r-rr*float(i)/3.0,0.7);
    float sw=uPh[9]*0.7; LN(c,cc,sg(q,vec2(0.0),vec2(cos(sw),sin(sw))*rr),1.2*gr); FL(c,cw,r-3.0*gr);
    for(int i=0;i<3;i++){ float fi=float(i); float ro=rr*(0.38+0.26*fi); float dir=mod(fi,2.0)<0.5?1.0:-1.0; float ao=uPh[9]*(0.35-0.09*fi)*dir+fi*2.1; vec2 sp=vec2(cos(ao),sin(ao))*ro;
      float da=(mod(a-ao+3.14159,6.28318)-3.14159)*dir; if(da<0.0&&da>-0.7) LN(c,cp,r-ro,0.8); FL(c,cp,length(q-sp)-4.0*gr); }
  }
  else if(k<10.5){ // Notes: a plotter draws a continuous line, paper feed at the edge
    vec2 ce=vec2(s.x*0.5,s.y*0.5); vec2 am=vec2(s.x*0.40,min(s.y*0.38,mn*0.95)); float p=uPh[10]*0.9; float d=1.0e4; vec2 pv=ce+am*vec2(sin(3.0*(p-2.6)),sin(2.0*(p-2.6)+0.7));
    for(int i=1;i<=36;i++){ float tt=p-2.6+2.6*float(i)/36.0; vec2 pn=ce+am*vec2(sin(3.0*tt),sin(2.0*tt+0.7)); d=min(d,sg(l,pv,pn)); pv=pn; }
    LN(c,cc,d,1.1*gr); vec2 hd=ce+am*vec2(sin(3.0*p),sin(2.0*p+0.7)); LN(c,cw,min(sg(l,hd-vec2(8.0,0.0)*gr,hd+vec2(8.0,0.0)*gr),sg(l,hd-vec2(0.0,8.0)*gr,hd+vec2(0.0,8.0)*gr)),0.7); LN(c,cw,length(l-hd)-4.5*gr,0.7);
    if(mod(l.y+uPh[10]*12.0,14.0*gr)<1.2&&(l.x<8.0*gr||l.x>s.x-8.0*gr)) c=dm;
  }
  else if(k<11.5){ // Power: fuse box - rotary switches swing, a ring segment runs around
    bool br=s.x>s.y*1.6; vec2 cs=vec2(s.x/(br?4.0:2.0),s.y/(br?1.0:3.0)); vec2 ce=floor(l/cs); vec2 g=l-(ce+0.5)*cs; float rr=min(cs.x,cs.y)*0.27; float r=length(g); float a=atan(g.y,g.x); float hz=H(ce);
    LN(c,cb,r-rr,1.0); { float f2=fract(a*24.0/6.2832); if(r>rr*1.1&&r<rr*1.22&&min(f2,1.0-f2)*6.2832/24.0*r<0.6) c=dm; }
    float an=-1.5708+1.9*sin(uPh[11]*(0.5+0.4*hz)+hz*6.28); vec2 e=vec2(cos(an),sin(an)); LN(c,cc,sg(g,e*rr*0.15,e*rr*0.9),1.5*gr); FL(c,cc,r-rr*0.13);
    float ar=mod(a-uPh[11]*0.8*(hz-0.5)*2.0,6.28318); FL(c,cp,max(abs(r-rr*1.36)-1.3*gr,(abs(ar-0.7)-0.7)*r));
  }
  else if(k<12.5){ // Switches: patch panel - cables swing, a chaser light glides on the rail
    float cs=34.0*gr; vec2 q=l-s*0.5; vec2 g=q-(floor(q/cs)+0.5)*cs; LN(c,dm,length(g)-cs*0.2,0.6);
    for(int i=0;i<4;i++){ float fi=float(i); vec2 a0=vec2(s.x*(0.14+0.24*fi),s.y*(0.20+0.15*fi)); vec2 a1=vec2(s.x*(0.86-0.24*fi),a0.y+s.y*0.07);
      float u=clamp((l.x-a0.x)/(a1.x-a0.x),0.0,1.0); float sag=mn*(0.15+0.04*fi)*(1.0+0.2*sin(uPh[12]*0.9+fi*1.7)); float yc=mix(a0.y,a1.y,u)+sag*4.0*u*(1.0-u);
      float sl=((a1.y-a0.y)+sag*4.0*(1.0-2.0*u))/(a1.x-a0.x); if(l.x>min(a0.x,a1.x)&&l.x<max(a0.x,a1.x)) LN(c,mod(fi,2.0)<0.5?cc:cp,(l.y-yc)/sqrt(1.0+sl*sl),1.5*gr);
      FL(c,cw,length(l-a0)-4.0*gr); FL(c,cw,length(l-a1)-4.0*gr); }
    float yr=10.0*gr; LN(c,dm,l.y-yr,0.6); FL(c,cc,bx(l-vec2(s.x*(0.5+0.42*sin(uPh[12]*0.6)),yr),vec2(12.0,2.5)*gr));
  }
  else { // Updates: Foerderschacht - Pakete sinken, Zahnraeder drehen
    float cx=s.x/3.0; float i=floor(l.x/cx); float gx=l.x-(i+0.5)*cx; float hw=cx*0.30; LN(c,cb,abs(gx)-hw,0.8);
    float y=l.y-uPh[13]*(34.0+14.0*i)+i*57.0; float per=hw*3.2; float fy=y-(floor(y/per)+0.5)*per; float d=bx(vec2(gx,fy),vec2(hw*0.6)); LN(c,cc,d,1.0); if(d<0.0) LN(c,cc,min(abs(gx),abs(fy)),0.5);
    for(int j=0;j<2;j++){ vec2 gc=vec2(cx*(1.0+float(j)),s.y-mn*0.13); vec2 q=l-gc; float a=atan(q.y,q.x)+(float(j)*2.0-1.0)*uPh[13]*0.9; float rg=mn*0.075*(1.0+0.17*step(0.0,sin(a*10.0)));
      FL(c,B0,length(q)-rg-1.5); LN(c,cp,length(q)-rg,1.0); FL(c,cp,length(q)-mn*0.022); }
  }
  return c;
}
bool dash(vec2 p,float t,inout vec3 c){
  float k=-1.0; vec2 o=vec2(0.0); vec2 sz=vec2(1.0);
  if(p.x>1092.0&&p.x<1468.0&&p.y>288.0&&p.y<562.0){ k=0.0; o=vec2(1092.0,288.0); sz=vec2(376.0,274.0); }
  if(p.x>1092.0&&p.x<1468.0&&p.y>124.0&&p.y<234.0){ k=1.0; o=vec2(1092.0,124.0); sz=vec2(376.0,110.0); }
  if(p.x>888.0&&p.x<1060.0&&p.y>288.0&&p.y<398.0){ k=2.0; o=vec2(888.0,288.0); sz=vec2(172.0,110.0); }
  if(p.x>1500.0&&p.x<1672.0&&p.y>288.0&&p.y<398.0){ k=3.0; o=vec2(1500.0,288.0); sz=vec2(172.0,110.0); }
  if(p.x>1500.0&&p.x<1876.0&&p.y>124.0&&p.y<234.0){ k=4.0; o=vec2(1500.0,124.0); sz=vec2(376.0,110.0); }
  if(p.x>684.0&&p.x<1060.0&&p.y>124.0&&p.y<234.0){ k=5.0; o=vec2(684.0,124.0); sz=vec2(376.0,110.0); }
  if(p.x>1500.0&&p.x<1672.0&&p.y>452.0&&p.y<562.0){ k=6.0; o=vec2(1500.0,452.0); sz=vec2(172.0,110.0); }
  if(p.x>1704.0&&p.x<1876.0&&p.y>288.0&&p.y<562.0){ k=7.0; o=vec2(1704.0,288.0); sz=vec2(172.0,274.0); }
  if(p.x>888.0&&p.x<1060.0&&p.y>452.0&&p.y<562.0){ k=8.0; o=vec2(888.0,452.0); sz=vec2(172.0,110.0); }
  if(p.x>684.0&&p.x<856.0&&p.y>288.0&&p.y<562.0){ k=9.0; o=vec2(684.0,288.0); sz=vec2(172.0,274.0); }
  if(p.x>1092.0&&p.x<1468.0&&p.y>616.0&&p.y<726.0){ k=10.0; o=vec2(1092.0,616.0); sz=vec2(376.0,110.0); }
  if(p.x>684.0&&p.x<1060.0&&p.y>616.0&&p.y<726.0){ k=11.0; o=vec2(684.0,616.0); sz=vec2(376.0,110.0); }
  if(p.x>1500.0&&p.x<1672.0&&p.y>616.0&&p.y<726.0){ k=12.0; o=vec2(1500.0,616.0); sz=vec2(172.0,110.0); }
  if(p.x>1704.0&&p.x<1876.0&&p.y>616.0&&p.y<726.0){ k=13.0; o=vec2(1704.0,616.0); sz=vec2(172.0,110.0); }
  if(k<-0.5) return false;
  SZS=0.2; c=pat(k,p-o,sz,t,uZ.xy-o); return true;
}
void main(){
  vec2 p=P(); vec3 c=C(4.0,5.0,10.0); float t=uT;
  if(uK>0.5){
    if(uWk>-0.5&&gl_FragCoord.x>-1.0){ vec2 q=P(); if(q.x>40.0&&q.x<468.0&&q.y>204.0&&q.y<956.0){ SZS=0.44; gl_FragColor=vec4(pat(uWk,q-vec2(40.0,204.0),vec2(428.0,752.0),uT,uZw),1.0); return; } }
    if(uM.w<0.5){ vec3 dc=vec3(0.0); if(dash(P(),uT,dc)){ gl_FragColor=vec4(dc,1.0); return; } }
    vec2 sc=floor(p/9.0); float sh=H(sc); vec2 sf=p-sc*9.0;
    if(p.y<600.0 && sh>0.982 && sf.x<1.6 && sf.y<1.6 && H(sc+floor(t*1.3+sh*7.0))>0.3) c=C(16.0,22.0,42.0);
    float x1=p.x+t*7.0; float i1=floor(x1/38.0); float f1=x1-i1*38.0; float top1=300.0+320.0*H1(i1);
    if(p.y>top1) c=C(6.0,8.0,18.0);
    if(H1(i1+3.0)>0.72 && abs(f1-19.0)<1.0 && p.y>top1-16.0 && p.y<=top1) c=C(6.0,8.0,18.0);
    if(H1(i1+3.0)>0.72 && abs(f1-19.0)<2.0 && p.y>top1-20.0 && p.y<=top1-15.0 && fract(t*0.6+H1(i1))<0.5) c=C(46.0,12.0,26.0);
    float x2=p.x+t*19.0; float i2=floor(x2/64.0); float f2=x2-i2*64.0; float top2=520.0+330.0*H1(i2+40.0);
    if(p.y>top2 && f2>3.0 && f2<61.0){
      c=C(8.0,11.0,25.0);
      vec2 w=vec2(f2-3.0,p.y-top2); vec2 ce=floor(w/vec2(9.0,13.0)); vec2 wf=w-ce*vec2(9.0,13.0);
      if(wf.x>2.0 && wf.x<6.0 && wf.y>3.0 && wf.y<9.0){
        float id=H(ce+vec2(i2*7.0,3.0));
        if(H(ce+vec2(i2,floor(t*0.35+id*9.0)))>0.6) c= id>0.92 ? C(32.0,13.0,30.0) : (id>0.6 ? C(22.0,18.0,46.0) : C(15.0,23.0,48.0));
      }
    }
    for(int k=0;k<4;k++){
      float fk=float(k); float yy=90.0+fk*170.0+30.0*H1(fk+2.0);
      float xx=mod(t*(90.0+fk*35.0)+fk*900.0,3000.0)-220.0; if(mod(fk,2.0)>0.5) xx=2560.0-xx;
      if(abs(p.y-yy)<1.5 && p.x>xx && p.x<xx+8.0) c=C(36.0,50.0,84.0);
    }
    float u=p.x+p.y*0.18; float cl=floor(u/6.0); float fu=u-cl*6.0;
    if(fu<1.0 && H1(cl)>0.55){ float yr=mod(p.y+t*(420.0+160.0*H1(cl+9.0))+H1(cl+4.0)*1000.0,170.0); if(yr<20.0) c=max(c,C(11.0,17.0,36.0)); }
  }
  gl_FragColor=vec4(c,1.0);
}`;
const FX_FX = `void main(){
  vec2 p=P(); vec4 o=vec4(0.0); float k=uK; float t=uT;
  auf(o,C(8.0,20.0,60.0),0.12*k);
  float f=FEIN(3.0); float ln=step(p.y-3.0*floor(p.y/3.0),1.0);
  auf(o,vec3(0.0),mix(0.333,ln,f)*0.24*k);
  float g=FEIN(12.0); vec2 q=p-12.0*floor(p/12.0); float d1=step(q.x,1.2)*step(q.y,1.2);
  auf(o,C(125.0,207.0,255.0),mix(0.01,d1,g)*0.12*k);
  float yb=mod(p.y-t*90.0,1300.0);
  if(yb<26.0) auf(o,C(125.0,207.0,255.0),0.05*k); else if(yb<29.0) auf(o,C(230.0,244.0,255.0),0.09*k);
  float st=floor(t*9.0); float row=floor(p.y/6.0); float gh=H(vec2(row,st));
  if(gh>0.992){ float x0=H(vec2(row+1.0,st))*2560.0; float w=40.0+260.0*H(vec2(row+2.0,st)); if(p.x>x0 && p.x<x0+w) auf(o,gh>0.997?C(255.0,0.0,124.0):C(125.0,207.0,255.0),0.16*k); }
  if(uM.z>0.5){ vec2 d=abs(p-uM.xy); float lw=max(0.6,0.6*PX());
    if((d.x<lw && d.y<56.0 && d.y>16.0)||(d.y<lw && d.x<56.0 && d.x>16.0)) auf(o,C(125.0,207.0,255.0),0.45*k); }
  gl_FragColor=o;
}`;
const FX_BASE = FXGL.hex("#05060c");
const DSK = { "seg": "seg", "ring": "seg", "shape": "chamfer", "deco": "hud", "name": "tokyo", "fanBl": 7, "edge": [488, 2108], "ws": 0.896, "lw": { "cpu": 22.5, "ram": 22.5, "temp": 75, "gpu": 22.5, "fan": 45, "net": 60, "disk": 60, "proc": 60, "power": 60, "sys": 45, "note": 52.5, "energy": 52.5, "sw": 60, "upd": 52.5 }, "cw": 7.5, "c": { "acc": "#7dcfff", "acc2": "#bb9af7", "warn": "#ff007c", "hi": "#e6f4ff", "tx": "#c2cad2", "dim": "#a4bcc6", "off": "#1c2d48", "mid": "#3d59a1", "line": "#333f4b", "line2": "#3c4658", "sel": "#0d2242", "btn": "rgba(3, 7, 18, 0.5)", "edge": "#3c4658", "htx": "#9fc4ce", "hon": "#030712", "hbar": "#1c3b70", "sc": "#2a4a6e" }, "f": { "lab": "11px 'Chakra Petch', monospace", "hf": "11px 'Chakra Petch', monospace", "txt": "11px 'Chakra Petch', monospace", "n14": "700 14px Orbitron, sans-serif", "n22": "700 22px Orbitron, sans-serif" }, "ohneLauf": { "ram": true, "disk": true, "sys": true, "upd": true, "gpu": true }, "wv": { "cpu": 15, "ram": 14, "temp": 27, "gpu": 32, "fan": 22, "net": 26, "disk": 24, "proc": 35, "power": 19, "sys": 15, "note": 10, "energy": 26, "sw": 10, "upd": 16 } };
const DW_RECT = { "cpu": [1082, 256, 396, 316], "ram": [1082, 92, 396, 152], "temp": [878, 256, 192, 152], "gpu": [1490, 256, 192, 152], "fan": [1490, 92, 396, 152], "net": [674, 92, 396, 152], "disk": [1490, 420, 192, 152], "proc": [1694, 256, 192, 316], "power": [878, 420, 192, 152], "sys": [674, 256, 192, 316], "note": [1082, 584, 396, 152], "energy": [674, 584, 396, 152], "sw": [1490, 584, 192, 152], "upd": [1694, 584, 192, 152], "kal": [46, 92, 192, 152], "weck": [250, 92, 192, 152], "timer": [46, 256, 192, 152], "welt": [250, 256, 192, 152], "todo": [46, 420, 192, 152], "clip": [250, 420, 192, 152], "shot": [46, 584, 192, 152], "farbe": [250, 584, 192, 152], "wlan": [2136, 92, 192, 152], "bt": [2340, 92, 192, 152], "ping": [2136, 256, 192, 152], "dl": [2340, 256, 192, 152], "akku": [2136, 420, 192, 152], "lw": [2340, 420, 192, 152], "dienst": [2136, 584, 192, 152], "mel": [2340, 584, 192, 152] };
const DW_LED = { "cpu": "M52.5 7h6v11h-6z", "ram": "M52.5 7h6v11h-6z", "temp": "M107.3 7h6v11h-6z", "gpu": "M52.5 7h6v11h-6z", "fan": "M76 7h6v11h-6z", "net": "M91.6 7h6v11h-6z", "disk": "M91.6 7h6v11h-6z", "proc": "M91.6 7h6v11h-6z", "power": "M91.6 7h6v11h-6z", "sys": "M76 7h6v11h-6z", "note": "M83.8 7h6v11h-6z", "energy": "M83.8 7h6v11h-6z", "sw": "M91.6 7h6v11h-6z", "upd": "M83.8 7h6v11h-6z", "kal": "M91.6 7h6v11h-6z", "weck": "M76 7h6v11h-6z", "timer": "M68.1 7h6v11h-6z", "welt": "M83.8 7h6v11h-6z", "todo": "M91.6 7h6v11h-6z", "clip": "M76 7h6v11h-6z", "shot": "M91.6 7h6v11h-6z", "farbe": "M68.1 7h6v11h-6z", "wlan": "M60.3 7h6v11h-6z", "bt": "M99.4 7h6v11h-6z", "ping": "M60.3 7h6v11h-6z", "dl": "M99.4 7h6v11h-6z", "akku": "M60.3 7h6v11h-6z", "lw": "M99.4 7h6v11h-6z", "dienst": "M83.8 7h6v11h-6z", "mel": "M122.9 7h6v11h-6z" };
const DW_BOX = {};
const DW_ORDER = ["cpu", "ram", "temp", "gpu", "fan", "net", "disk", "proc", "power", "sys", "note", "energy", "sw", "upd", "kal", "weck", "timer", "welt", "todo", "clip", "shot", "farbe", "wlan", "bt", "ping", "dl", "akku", "lw", "dienst", "mel"];
const DW_NAME = { "cpu": "cpu", "ram": "ram", "temp": "temperatur", "gpu": "gpu", "fan": "l\xFCfter", "net": "netzwerk", "disk": "speicher", "proc": "prozesse", "power": "leistung", "sys": "system", "note": "notizen", "energy": "energie", "sw": "schalter", "upd": "updates", "kal": "kalender", "weck": "wecker", "timer": "timer", "welt": "weltuhr", "todo": "aufgaben", "clip": "ablage", "shot": "aufnahme", "farbe": "farbe", "wlan": "wlan", "bt": "bluetooth", "ping": "ping", "dl": "downloads", "akku": "akku", "lw": "laufwerke", "dienst": "dienste", "mel": "mitteilungen" };
const DW_SUB = { cpu: "processor with 16 threads", ram: "arbeitsspeicher", temp: "all sensors", gpu: "grafikkarte", fan: "k\xFChlung", net: "wlan0 is connected", disk: "drives, input and output", proc: "laufende prozesse", power: "leistungsaufnahme", sys: "systeminformationen", note: "drei notizen", energy: "herunterfahren, neustart, sperren", sw: "switches and sliders", upd: "pacman and aur", kal: "month and events", weck: "alarm times and snooze", timer: "focus and breaks", welt: "uhrzeit in anderen st\xE4dten", todo: "list for today", clip: "clipboard history", shot: "screenshot and video", farbe: "palette color picker", wlan: "networks and vpn", bt: "devices and search", ping: "latency to three targets", dl: "laufende \xFCbertragungen", akku: "charge and power profile", lw: "partitions and removable media", dienst: "systemd and journal", mel: "benachrichtigungen" };
const DN = (i, t) => Math.sin(t * 0.7 + i * 1.3) * 0.5 + Math.sin(t * 1.9 + i * 2.7) * 0.3 + Math.sin(t * 0.23 + i) * 0.2;
const dcl = (v, a, b) => Math.max(a, Math.min(b, v));
let DRV = 1;
const DW_PH = [0.34, 0.7];
const IQ_HW = 856, IQ_H = 950;
const dH = (n) => {
  const x = Math.sin(n * 91.3458 + 1.7) * 47453.5453;
  return x - Math.floor(x);
};
const q1 = (v) => v.toFixed(1);
const dr = (x, y, w, h) => w <= 0 || h <= 0 ? "" : "M" + q1(x) + " " + q1(y) + "h" + q1(w) + "v" + q1(h) + "h" + q1(-w) + "z";
const dRR = (x, y, w, h, r) => {
  if (w <= 0 || h <= 0) return "";
  r = Math.min(r, w / 2, h / 2);
  if (r < 0.3) return dr(x, y, w, h);
  return "M" + q1(x + r) + " " + q1(y) + "H" + q1(x + w - r) + "A" + q1(r) + " " + q1(r) + " 0 0 1 " + q1(x + w) + " " + q1(y + r) + "V" + q1(y + h - r) + "A" + q1(r) + " " + q1(r) + " 0 0 1 " + q1(x + w - r) + " " + q1(y + h) + "H" + q1(x + r) + "A" + q1(r) + " " + q1(r) + " 0 0 1 " + q1(x) + " " + q1(y + h - r) + "V" + q1(y + r) + "A" + q1(r) + " " + q1(r) + " 0 0 1 " + q1(x + r) + " " + q1(y) + "Z";
};
const dCirc = (cx, cy, r) => r <= 0.2 ? "" : "M" + q1(cx - r) + " " + q1(cy) + "a" + q1(r) + " " + q1(r) + " 0 1 0 " + q1(2 * r) + " 0a" + q1(r) + " " + q1(r) + " 0 1 0 " + q1(-2 * r) + " 0";
const segP = (x, y, w, h) => {
  switch (DSK.seg) {
    case "ascii":
      return dr(x + w * 0.12, y, w * 0.76, h);
    case "block":
      return dr(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
    case "dot":
      return dCirc(x + w / 2, y + h / 2, Math.min(w, h) * 0.46);
    case "line":
      return dr(x, y + h * 0.3, w, Math.max(1, h * 0.4));
    case "smooth":
      return dRR(x, y, w, h, Math.min(w, h) / 2);
    default:
      return dr(x, y, w, h);
  }
};
const barH = (x, y, w, h, n, frac) => {
  frac = dcl(frac * DRV, 0, 1);
  if (DSK.seg === "smooth") return [frac > 1e-3 ? dRR(x, y, Math.max(h, w * frac), h, h / 2) : "", dRR(x, y, w, h, h / 2)];
  const g = DSK.seg === "dot" ? 0 : Math.max(1, w / n * 0.22), sw = (w - g * (n - 1)) / n, k = Math.round(frac * n);
  let on = "", off = "";
  for (let i = 0; i < n; i++) {
    const p = segP(x + i * (sw + g), y, sw, h);
    if (i < k) on += p;
    else off += p;
  }
  return [on, off];
};
const barV = (x, y, w, h, n, frac) => {
  frac = dcl(frac * DRV, 0, 1);
  if (DSK.seg === "smooth") {
    const hh = Math.max(w, h * frac);
    return [frac > 1e-3 ? dRR(x, y + h - hh, w, hh, w / 2) : "", dRR(x, y, w, h, w / 2)];
  }
  const g = DSK.seg === "dot" ? 0 : Math.max(1, h / n * 0.25), sh = (h - g * (n - 1)) / n, k = Math.round(frac * n);
  let on = "", off = "";
  for (let i = 0; i < n; i++) {
    const p = segP(x, y + h - (i + 1) * sh - i * g, w, sh);
    if (i < k) on += p;
    else off += p;
  }
  return [on, off];
};
const PT = (cx, cy, r, a) => q1(cx + r * Math.cos(a)) + " " + q1(cy + r * Math.sin(a));
const arcBand = (cx, cy, r0, r1, a0, a1) => {
  if (a1 - a0 < 0.01) return "";
  if (a1 - a0 > 2 * Math.PI - 0.01) return arcBand(cx, cy, r0, r1, a0, a0 + Math.PI) + arcBand(cx, cy, r0, r1, a0 + Math.PI, a0 + 2 * Math.PI - 0.011);
  const hw = (r1 - r0) / 2, lg = a1 - a0 > Math.PI ? 1 : 0;
  return "M" + PT(cx, cy, r1, a0) + "A" + q1(r1) + " " + q1(r1) + " 0 " + lg + " 1 " + PT(cx, cy, r1, a1) + "A" + q1(hw) + " " + q1(hw) + " 0 0 1 " + PT(cx, cy, r0, a1) + "A" + q1(r0) + " " + q1(r0) + " 0 " + lg + " 0 " + PT(cx, cy, r0, a0) + "A" + q1(hw) + " " + q1(hw) + " 0 0 1 " + PT(cx, cy, r1, a0) + "Z";
};
const arcQuad = (cx, cy, r0, r1, a0, a1) => "M" + PT(cx, cy, r0, a0) + "L" + PT(cx, cy, r1, a0) + "L" + PT(cx, cy, r1, a1) + "L" + PT(cx, cy, r0, a1) + "Z";
const ringP = (cx, cy, r0, r1, a0, a1, frac, n) => {
  frac = dcl(frac * DRV, 0, 1);
  if (DSK.ring === "smooth") return [frac > 5e-3 ? arcBand(cx, cy, r0, r1, a0, a0 + (a1 - a0) * frac) : "", arcBand(cx, cy, r0, r1, a0, a1)];
  const st = (a1 - a0) / n, k = Math.round(frac * n), rm = (r0 + r1) / 2, hw = (r1 - r0) / 2;
  let on = "", off = "";
  for (let i = 0; i < n; i++) {
    const am = a0 + (i + 0.5) * st;
    let p;
    if (DSK.ring === "dot") p = dCirc(cx + rm * Math.cos(am), cy + rm * Math.sin(am), Math.min(hw, rm * st * 0.42));
    else if (DSK.ring === "block") {
      const s = Math.min(r1 - r0, rm * st * 0.8);
      p = dr(Math.round(cx + rm * Math.cos(am) - s / 2), Math.round(cy + rm * Math.sin(am) - s / 2), Math.round(s), Math.round(s));
    } else if (DSK.ring === "tick") {
      const d = 0.012 + st * 0.12;
      p = arcQuad(cx, cy, r0, r1, am - d, am + d);
    } else p = arcQuad(cx, cy, r0, r1, a0 + i * st + st * 0.12, a0 + (i + 1) * st - st * 0.12);
    if (i < k) on += p;
    else off += p;
  }
  return [on, off];
};
const fanP = (cx, cy, rh, rr, n, rot) => {
  let s = "";
  const sw = 0.95, wr = Math.PI * 2 / n * 0.42, wt = Math.PI * 2 / n * 0.52;
  for (let i = 0; i < n; i++) {
    const a = rot + i * Math.PI * 2 / n, rm = (rh + rr) / 2;
    s += "M" + PT(cx, cy, rh, a) + "Q" + PT(cx, cy, rm, a + sw * 0.45) + " " + PT(cx, cy, rr, a + sw) + "A" + q1(rr) + " " + q1(rr) + " 0 0 1 " + PT(cx, cy, rr, a + sw + wt) + "Q" + PT(cx, cy, rm, a + sw * 0.45 + wr * 1.1) + " " + PT(cx, cy, rh, a + wr) + "Z";
  }
  return s;
};
const dBars = (x0, base, w, pitch, vals, maxH, down) => {
  let s = "";
  vals.forEach((v, i) => {
    const h = Math.max(1, Math.min(maxH, v * DRV * maxH));
    s += (DSK.seg === "smooth" ? dRR : DSK.seg === "dot" ? (xx, yy, ww, hh) => {
      let d = "";
      for (let k = 0; k < Math.max(1, Math.floor(hh / ww)); k++) d += dCirc(xx + ww / 2, down ? yy + ww * (k + 0.5) : yy + hh - ww * (k + 0.5), ww * 0.45);
      return d;
    } : dr)(x0 + i * pitch, down ? base : base - h, w, h, w / 2);
  });
  return s;
};
const DPROC = [
  ["firefox", 2310, 1840],
  ["Hyprland", 1104, 212],
  ["quickshell", 1187, 268],
  ["kitty", 2771, 96],
  ["code", 3120, 980],
  ["pipewire", 902, 44],
  ["spotify", 3410, 410],
  ["fish", 2780, 12],
  ["btop", 3555, 18],
  ["nvim", 3601, 64],
  ["dunst", 1190, 22],
  ["xdg-desktop-portal", 980, 38]
];
const DUPD = [
  ["linux-zen", "6.17.3", "6.17.4", 142],
  ["mesa", "25.2.4", "25.2.5", 38],
  ["hyprland", "0.51.1", "0.52.0", 9],
  ["firefox", "144.0", "144.0.2", 71],
  ["pipewire", "1.4.8", "1.4.9", 3],
  ["quickshell-git", "r812", "r830", 2],
  ["python", "3.13.7", "3.13.8", 24],
  ["nvidia-utils", "580.82", "580.95", 290],
  ["kitty", "0.43.1", "0.44.0", 12],
  ["fish", "4.1.1", "4.1.2", 8],
  ["openssl", "3.6.0", "3.6.1", 7],
  ["systemd", "258.1", "258.2", 18]
];
const DEN = [["AUS", "HERUNTERFAHREN"], ["NEUSTART", "NEUSTART"], ["SPERREN", "SPERREN"], ["ABMELDEN", "ABMELDEN"], ["STANDBY", "BEREITSCHAFT"], ["RUHE", "RUHEZUSTAND"]];
var dCores = (t) => {
  const c = [];
  for (let i = 0; i < 16; i++) c.push(dcl(0.32 + 0.3 * DN(i, t) + 0.12 * Math.sin(t * 3.1 + i * 1.7), 0.03, 0.99));
  return c;
};
var dCpu = (t) => dCores(t).reduce((a, b) => a + b, 0) / 16;
const PLACEHOLDER = {
  cpu: { threads: 16, maxGHz: 5.4, baseGHz: 2.9, governor: "SCHEDUTIL", processes: 286, threadsTotal: 1924 },
  ram: { usedGB: 12.4, cacheGB: 6.1, swapGB: 0.2, totalGB: 32, swapTotalGB: 8 },
  temp: { cpuBaseC: 54, gpuBaseC: 50, nvmeBaseC: 41, limitC: 100 },
  gpu: { vramGB: 5.2, vramTotalGB: 12, memClockMHz: 10501, powerLimitW: 220 },
  disk: { drives: 3, totalTB: 3.5, freeTB: 1.28, rootPct: 41, homePct: 66, health: 98, readTodayGB: 48.2, writtenTodayGB: 11.7 },
  net: { iface: "wlan0", ssid: "A-Shell-5G", ipv4: "192.168.1.42", gateway: "192.168.1.1", dns: "1.1.1.1" },
  system: {
    distro: "ARCH LINUX",
    kernel: "6.17.4",
    kernelFull: "6.17.4-zen1-1-zen",
    wm: "Hyprland",
    wmFull: "Hyprland 0.52",
    shell: "fish 4.1",
    shellFull: "fish 4.1.1",
    terminal: "kitty 0.43",
    packages: 1342,
    aur: 38,
    resolution: "2560x1080 @ 144 Hz",
    uptimeStartS: 3 * 3600 + 12 * 60
  },
  updates: { count: 12, top: "linux-zen 6.17.4" },
  // share of the total CPU value: sum 0.78 → the process list always stays below the CPU load
  procShare: [0.26, 0.07, 0.05, 0.03, 0.14, 0.02, 0.06, 0.01, 0.05, 0.04, 0.01, 0.04],
  media: { title: "Midnight City", artist: "M83" },
  workspaces: { count: 9, active: 1 }
};
const PHF = (v, d) => Number(v).toFixed(d).replace(".", ",");
const PH_TXT = {
  processes: String(PLACEHOLDER.cpu.processes),
  threads: String(PLACEHOLDER.cpu.threads),
  governor: PLACEHOLDER.cpu.governor,
  maxGHz: PHF(PLACEHOLDER.cpu.maxGHz, 2) + " GHz",
  distro: PLACEHOLDER.system.distro,
  kernel: PLACEHOLDER.system.kernel,
  wm: PLACEHOLDER.system.wm,
  shell: PLACEHOLDER.system.shell,
  packages: String(PLACEHOLDER.system.packages),
  updates: String(PLACEHOLDER.updates.count),
  updTop: PLACEHOLDER.updates.top
};
var dProcPct = (i, t) => dcl(dCpu(t) * 100 * (PLACEHOLDER.procShare[i] || 0.01) * (0.85 + 0.3 * Math.abs(DN(90 + i, t * 0.6))), 0.1, 99);
var dGpuAt = (t) => dcl(0.45 + 0.35 * DN(40, t * 0.6), 0.02, 0.99);
var dDown = (t) => Math.max(0.1, 18 + 16 * DN(60, t));
var dUp = (t) => Math.max(0.05, 1.2 + 0.9 * DN(61, t));
var dRd = (t) => Math.max(0, 40 + 38 * DN(70, t));
var dWr = (t) => Math.max(0, 12 + 11 * DN(71, t));
const dHist = (fn, t, n, step) => {
  const a = [];
  for (let i = n - 1; i >= 0; i--) a.push(fn(t - i * step));
  return a;
};
const dRow = (x, y, w, t, a, c, f) => ({ x: q1(x), y: q1(y), w: q1(w), t, a: a || "left", c: c || DSK.c.tx, f: f || DSK.f.txt });
const dPair = (L, x, y, w, k, v, vc) => {
  L.push(dRow(x, y, w, k, "left", DSK.c.dim, DSK.f.lab));
  L.push(dRow(x, y, w, v, "right", vc || DSK.c.tx));
};
const DW_INIT = () => ({
  id: null,
  side: "R",
  p: 0,
  tg: 0,
  t: 0,
  fanA: [0, 0, 0, 0, 0, 0],
  arm: null,
  done: null,
  sw: [true, true, false, false, true, false],
  prof: 1,
  upd: 0,
  updT: 0,
  hell: 70,
  laut: 45,
  cur: 0,
  notes: ["Termin Do 14:00\nZahnarzt", "A-Shell\n- finish the bar\n- build the dashboard\n- cursors into the repo", "Einkauf\nKaffee, Milch, Brot"]
});
const dRing = (cx, cy, r0, r1, a0, a1, n) => {
  const out = [], st = (a1 - a0) / n, rm = (r0 + r1) / 2, hw = (r1 - r0) / 2;
  for (let i = 0; i < n; i++) {
    const am = a0 + (i + 0.5) * st;
    let p;
    if (DSK.ring === "smooth") p = arcQuad(cx, cy, r0, r1, a0 + i * st, a0 + (i + 1) * st + 4e-3);
    else if (DSK.ring === "dot") p = dCirc(cx + rm * Math.cos(am), cy + rm * Math.sin(am), Math.min(hw, rm * st * 0.42));
    else if (DSK.ring === "block") {
      const s = Math.min(r1 - r0, rm * st * 0.8);
      p = dr(Math.round(cx + rm * Math.cos(am) - s / 2), Math.round(cy + rm * Math.sin(am) - s / 2), Math.round(s), Math.round(s));
    } else if (DSK.ring === "tick") {
      const dd = 0.012 + st * 0.12;
      p = arcQuad(cx, cy, r0, r1, am - dd, am + dd);
    } else p = arcQuad(cx, cy, r0, r1, a0 + i * st + st * 0.12, a0 + (i + 1) * st - st * 0.12);
    out.push(p);
  }
  return out;
};
const dSegs = (x0, y, w, h, pitch, n, k) => {
  let on = "", off = "";
  k = Math.round(k * DRV);
  for (let i = 0; i < n; i++) {
    const p = segP(x0 + i * pitch, y, w, h);
    if (i < k) on += p;
    else off += p;
  }
  return [on, off];
};
const dRingG = (cx, cy, r0, r1, a0, a1, n) => {
  if (DSK.ring !== "smooth") return dRing(cx, cy, r0, r1, a0, a1, n);
  const st = (a1 - a0) / n, o = [];
  for (let i = 0; i < n; i++) o.push(arcBand(cx, cy, r0, r1, a0 + i * st + st * 0.14, a0 + (i + 1) * st - st * 0.14));
  return o;
};
const tickRing = (cx, cy, r0, r1, n, rot, maj) => {
  let s = "";
  for (let i = 0; i < n; i++) {
    const a = rot + i * Math.PI * 2 / n, ri = maj && i % maj === 0 ? r0 - (r1 - r0) * 0.8 : r0;
    s += "M" + PT(cx, cy, ri, a) + "L" + PT(cx, cy, r1, a);
  }
  return s;
};
const SZU = {
  schritt(comp, now) {
    const s = comp.szU || (comp.szU = { d: new Float32Array(14), ph: new Float32Array(14), x: new Float32Array(48), td: 0, z: [0, 0, 0], last: 0 });
    const dt = s.last ? Math.min(0.1, (now - s.last) / 1e3) : 0;
    s.last = now;
    const D = comp.dwData, d = comp.dw, cl = (v) => Math.max(0, Math.min(1, v));
    if (D && d) {
      const mul = [0.7, 1, 1.4][d.prof], v = [
        D.cpu,
        D.ram / 32,
        (D.tcpu - 30) / 70,
        D.gpu,
        (D.fans[0] + D.fans[1] + D.fans[2]) * mul / 3 / 2e3,
        D.down / 36,
        (D.rd + D.wr) / 110,
        0.5,
        (D.pw[0] + D.pw[1] + D.pw[2]) / 340,
        0.3,
        0.3,
        0.3,
        d.sw.filter(Boolean).length / 6,
        0.5
      ];
      const a = dt ? 1 - Math.exp(-dt * 1.5) : 1;
      for (let i = 0; i < 14; i++) {
        s.d[i] += (cl(v[i]) - s.d[i]) * a;
        s.ph[i] += dt * (0.3 + 1.2 * s.d[i]);
      }
      const xv = D.cores.slice(0, 16);
      xv.push(D.fans[0] * mul / 2e3, D.fans[1] * mul / 2e3, D.fans[2] * mul / 2e3, D.up / 2.4, 0.412, 0.656, 0.94, D.pw[0] / 340, D.pw[1] / 340, D.pw[2] / 340, D.vram / 12, (D.tgpu - 30) / 70, D.swap / 8, D.cache / 32, d.hell / 100, d.laut / 100);
      DPROC.map((p, i) => dProcPct(i, d.t)).sort((p, q) => q - p).slice(0, 10).forEach((q) => xv.push(q / 40));
      for (let i = 0; i < 6; i++) xv.push(d.sw[i] ? 1 : 0);
      for (let i = 0; i < 48; i++) s.x[i] += (cl(xv[i] || 0) - s.x[i]) * a;
      s.td = d.t;
    }
    const b = 1 - Math.exp(-dt * 2.2);
    if (comp.on) {
      if (s.z[2] < 0.01) {
        s.z[0] = comp.mx;
        s.z[1] = comp.my;
      }
      s.z[0] += (comp.mx - s.z[0]) * b;
      s.z[1] += (comp.my - s.z[1]) * b;
    }
    s.z[2] += ((comp.on ? 1 : 0) - s.z[2]) * (1 - Math.exp(-dt * 1.2));
    return s;
  }
};
const dTwC = { c: null };
const dTw = (s, f) => {
  if (!dTwC.c) dTwC.c = __document.createElement("canvas").getContext("2d");
  dTwC.c.font = f;
  return dTwC.c.measureText(s).width;
};
const dPl = (x, y, w, h) => {
  const sh = DSK.shape;
  if (sh === "round") return dRR(x, y, w, h, 10);
  if (sh === "chamfer" || sh === "ornate") return "M" + q1(x) + " " + q1(y) + "H" + q1(x + w - 8) + "L" + q1(x + w) + " " + q1(y + 8) + "V" + q1(y + h) + "H" + q1(x + 8) + "L" + q1(x) + " " + q1(y + h - 8) + "Z";
  return dr(x, y, w, h);
};
const dLeg = (L, items, cx, y, put) => {
  const ws = items.map((g) => 16 + dTw(g, DSK.f.txt)), tot = ws.reduce((a, b) => a + b, 0) + 24 * (items.length - 1);
  let x = cx - tot / 2;
  items.forEach((g, j) => {
    put(j, segP(x, y + 2, 10, 10));
    L.push(dRow(x + 16, y, 100, g, "left", DSK.c.dim));
    x += ws[j] + 24;
  });
};
const dSec = (x, y, w, h, lab) => {
  const g0 = x + 8, g1 = lab ? x + 14 + dTw(lab, DSK.f.hf) + 6 : x + 8, sh = DSK.shape;
  if (sh === "round") {
    const r = 10;
    return ["M" + q1(g1) + " " + q1(y) + "H" + q1(x + w - r) + "A" + r + " " + r + " 0 0 1 " + q1(x + w) + " " + q1(y + r) + "V" + q1(y + h - r) + "A" + r + " " + r + " 0 0 1 " + q1(x + w - r) + " " + q1(y + h) + "H" + q1(x + r) + "A" + r + " " + r + " 0 0 1 " + q1(x) + " " + q1(y + h - r) + "V" + q1(y + r) + "A" + r + " " + r + " 0 0 1 " + q1(x + r) + " " + q1(y) + (g0 > x + r ? "H" + q1(g0) : ""), ""];
  }
  if (sh === "chamfer" || sh === "ornate") {
    const c = 8;
    return [
      "M" + q1(g1) + " " + q1(y) + "H" + q1(x + w - c) + "L" + q1(x + w) + " " + q1(y + c) + "V" + q1(y + h) + "H" + q1(x + c) + "L" + q1(x) + " " + q1(y + h - c) + "V" + q1(y) + "H" + q1(g0),
      sh === "chamfer" ? "M" + q1(x) + " " + q1(y + 14) + "V" + q1(y) + "M" + q1(x + w - 14) + " " + q1(y + h) + "H" + q1(x + w) + "V" + q1(y + h - 14) : "M" + q1(x + w - c - 3) + " " + q1(y) + "l3 -3 3 3 -3 3zM" + q1(x + c + 3) + " " + q1(y + h) + "l3 -3 3 3 -3 3z"
    ];
  }
  if (sh === "pixel") {
    const p = 3;
    return ["M" + q1(g1) + " " + q1(y) + "H" + q1(x + w - p) + "V" + q1(y + p) + "H" + q1(x + w) + "V" + q1(y + h - p) + "H" + q1(x + w - p) + "V" + q1(y + h) + "H" + q1(x + p) + "V" + q1(y + h - p) + "H" + q1(x) + "V" + q1(y + p) + "H" + q1(x + p) + "V" + q1(y) + "H" + q1(g0), ""];
  }
  return ["M" + q1(g1) + " " + q1(y) + "H" + q1(x + w) + "V" + q1(y + h) + "H" + q1(x) + "V" + q1(y) + "H" + q1(g0), ""].map((v, i) => i ? v : v + "M" + q1(g1) + " " + q1(y + 3.5) + "H" + q1(x + w - 3.5) + "V" + q1(y + h - 3.5) + "H" + q1(x + 3.5) + "V" + q1(y + 3.5) + "H" + q1(g0));
};
const NOTH = (comp, k, D, d, o, L, mul) => {
  const c = DSK.c, f = DSK.f, row = (y, a, b, bc) => {
    L.push(dRow(41, y + 56, 348, a, "left", c.dim, f.lab));
    L.push(dRow(41, y + 56, 348, b, "right", bc || c.tx, f.txt));
  };
  const mid = (x, y, w, t, col, font) => L.push(dRow(x + 1 - w / 2, y + 56, w, t, "center", col || c.dim, font || f.lab));
  if (k === "cpu") {
    o.wBig = Math.round(D.cpu * 100) + "%";
    o.wSub = "LAST";
    mid(214, 578, 300, "16 THREADS", c.dim);
    row(626, "TAKT", (PLACEHOLDER.cpu.baseGHz + 1.4 * D.cpu).toFixed(2).replace(".", ",") + " GHz");
    row(660, "TEMPERATUR", Math.round(D.tcpu) + " \xB0C");
    row(694, "PROZESSE", PH_TXT.processes);
  } else if (k === "ram") {
    o.wBig = PHF(D.ram, 1);
    o.wSub = "GB VON " + PLACEHOLDER.ram.totalGB + " \xB7 " + Math.round(D.ram / 32 * 100) + "% BELEGT";
    row(626, "CACHE", D.cache.toFixed(1).replace(".", ",") + " GB");
    row(660, "SWAP", D.swap.toFixed(2).replace(".", ",") + " / " + PLACEHOLDER.ram.swapTotalGB + " GB");
    row(694, "GR\xD6SSTER", "firefox \xB7 " + Math.round(DPROC[0][2] * (1 + 0.04 * DN(100, d.t))) + " MB");
  } else if (k === "temp") {
    o.wBig = Math.round(D.tcpu) + "\xB0";
    o.wSub = "CPU PAKET \xB7 GRENZE " + PLACEHOLDER.temp.limitC + " \xB0C";
    [[40, "30"], [214, "65"], [388, "100"]].forEach((q) => mid(q[0], 322, 40, q[1], c.dim));
    [["KERN 0", D.tcpu - 2 + 3 * DN(110, d.t)], ["KERN 4", D.tcpu - 4 + 3 * DN(111, d.t)], ["KERN 8", D.tcpu - 3 + 3 * DN(112, d.t)], ["KERN 12", D.tcpu - 5 + 3 * DN(113, d.t)], ["GPU", D.tgpu], ["NVME", D.tnv]].forEach((s, i) => row(378 + i * 46, s[0], s[1].toFixed(1).replace(".", ",") + " \xB0C"));
  } else if (k === "gpu") {
    o.wBig = Math.round(D.gpu * 100) + "%";
    o.wSub = "LAST";
    row(470, "VRAM", D.vram.toFixed(1).replace(".", ",") + " / " + PLACEHOLDER.gpu.vramTotalGB + " GB");
    row(510, "TAKT", Math.round(D.gclk) + " MHz");
    row(550, "TEMPERATUR", D.tgpu.toFixed(1).replace(".", ",") + " \xB0C");
    row(590, "LEISTUNG", Math.round(D.pw[1]) + " / " + PLACEHOLDER.gpu.powerLimitW + " W");
    row(630, "L\xDCFTER", Math.round(D.fans[1] * mul) + " U/min");
  } else if (k === "fan") {
    const rp = D.fans.map((r) => r * mul);
    o.wBig = "" + Math.round((rp[0] + rp[1] + rp[2]) / 3);
    o.wSub = "U/min \xB7 PROFIL " + ["LEISE", "AUSGEWOGEN", "VOLL"][d.prof];
    [84, 214, 344].forEach((x, i) => {
      mid(x, 360, 120, Math.round(rp[i]) + "", c.hi, f.n14);
      mid(x, 382, 120, ["CPU", "GPU", "GEH\xC4USE"][i], c.dim);
    });
    mid(52, 580, 40, "30\xB0", c.dim);
    mid(214, 580, 40, "60\xB0", c.dim);
    mid(376, 580, 40, "90\xB0", c.dim);
    [0, 1, 2].forEach((i) => {
      const a = d.prof === i;
      o["wPrP" + i] = a ? "true" : "false";
      o["wPrBd" + i] = a ? c.acc : c.line2;
      o["wPrBg" + i] = a ? c.sel : c.btn;
      o["wPrFg" + i] = a ? c.hi : c.dim;
      o["wPr" + i] = comp.dwPrH[i];
    });
  } else if (k === "net") {
    o.wBig = PHF(D.down, 1);
    o.wSub = "\u2193 MB/s \xB7 \u2191 " + D.up.toFixed(2).replace(".", ",") + " MB/s";
    row(560, "SSID", PLACEHOLDER.net.ssid);
    row(596, "IPV4", PLACEHOLDER.net.ipv4);
    row(632, "GATEWAY", PLACEHOLDER.net.gateway);
    row(668, "SIGNAL", Math.round(-52 + 3 * DN(120, d.t)) + " dBm");
  } else if (k === "disk") {
    o.wBig = "1.28";
    o.wSub = "TB FREI VON " + PHF(PLACEHOLDER.disk.totalTB, 1);
    [[84, "/", PLACEHOLDER.disk.rootPct + "%"], [214, "/HOME", PLACEHOLDER.disk.homePct + "%"], [344, "/MNT", "94%"]].forEach((q, i) => {
      mid(q[0], 348, 120, q[1], c.dim);
      mid(q[0], 366, 120, q[2], c.hi, f.txt);
    });
    L.push(dRow(35, 410 + 56, 300, "LESEN " + D.rd.toFixed(1).replace(".", ",") + " MB/s", "left", c.dim, f.lab));
    L.push(dRow(35, 500 + 56, 300, "SCHREIBEN " + D.wr.toFixed(1).replace(".", ",") + " MB/s", "left", c.dim, f.lab));
    row(620, "NVME TEMPERATUR", D.tnv.toFixed(1).replace(".", ",") + " \xB0C");
    row(656, "LEBENSDAUER", PLACEHOLDER.disk.health + "%");
  } else if (k === "proc") {
    o.wBig = PH_TXT.processes;
    o.wSub = "PROZESSE \xB7 NACH CPU";
    DPROC.map((p, i) => [p, dProcPct(i, d.t)]).sort((a, b) => b[1] - a[1]).slice(0, 10).forEach((q, i) => {
      const y = 196 + i * 46;
      L.push(dRow(35, y + 56, 220, q[0][0], "left", c.tx, f.lab));
      L.push(dRow(175, y + 56, 220, q[1].toFixed(1).replace(".", ",") + "%", "right", c.hi, f.txt));
    });
  } else if (k === "power") {
    const tot = D.pw[0] + D.pw[1] + D.pw[2];
    o.wBig = "" + Math.round(tot);
    o.wSub = "WATT";
    [[80, "CPU " + Math.round(D.pw[0])], [214, "GPU " + Math.round(D.pw[1])], [348, "REST " + Math.round(D.pw[2])]].forEach((q) => mid(q[0], 444, 120, q[1], c.dim));
    ["MO", "DI", "MI", "DO", "FR", "SA", "SO"].forEach((s, i) => mid(70 + i * 48, 640, 40, s, c.dim));
    mid(214, 668, 200, "KWH JE TAG", c.dim);
  } else if (k === "sys") {
    o.wBig = "A-SHELL";
    o.wSub = "ARCH LINUX";
    [["KERNEL", PLACEHOLDER.system.kernelFull], ["WM", PLACEHOLDER.system.wmFull], ["SHELL", PLACEHOLDER.system.shellFull], ["PAKETE", PLACEHOLDER.system.packages + " \xB7 " + PLACEHOLDER.system.aur + " AUR"], ["CPU", PLACEHOLDER.cpu.threads + " Threads \xB7 " + PH_TXT.maxGHz], ["UPTIME", comp.dwUptimeTxt()]].forEach((s, i) => row(452 + i * 40, s[0], s[1], i === 5 ? c.hi : c.tx));
  } else if (k === "note") {
    for (let i = 0; i < 3; i++) {
      const a = d.cur === i;
      o["wNtP" + i] = a ? "true" : "false";
      o["wNtBd" + i] = a ? c.acc : c.line2;
      o["wNtBg" + i] = a ? c.sel : c.btn;
      o["wNtFg" + i] = a ? c.hi : c.dim;
      o["wNtL" + i] = (d.notes[i].split("\n")[0] || "Leer").slice(0, 18);
      o["wNt" + i] = comp.dwNtH[i];
    }
    o.wNote = d.notes[d.cur];
    o.wNoteSet = comp.dwNoteSet;
  } else if (k === "energy") {
    o.wSub = "ARCH \xB7 ANGEMELDET SEIT 08:14";
    row(620, "SITZUNG", "Hyprland (Wayland)");
    row(656, "UPTIME", comp.dwUptimeTxt(), c.hi);
  } else if (k === "sw") {
    for (let i = 0; i < 6; i++) {
      const s = d.sw[i];
      o["wSwBg" + i] = s ? "#f2f2f2" : "#1e1e1e";
      o["wSwIc" + i] = s ? "#000000" : "#8a8a8a";
      o["wSwFg" + i] = s ? c.hi : c.dim;
    }
    o.wHell = d.hell;
    o.wLaut = d.laut;
    o.wHellTxt = d.hell + "%";
    o.wLautTxt = d.laut + "%";
    o.wHellSet = comp.dwHellSet;
    o.wLautSet = comp.dwLautSet;
    row(640, "KOPFH\xD6RER", "verbunden \xB7 80%");
    row(672, "MAUS", "verbunden \xB7 55%");
    row(704, "CONTROLLER", "getrennt", c.dim);
  } else if (k === "upd") {
    o.wBig = "" + DUPD.length;
    o.wSub = "UPDATES \xB7 " + DUPD.reduce((a, u) => a + u[3], 0) + " MB";
    DUPD.slice(0, 5).forEach((u, i) => row(404 + i * 40, u[0], u[1] + " \u2192 " + u[2], c.hi));
    o.wAct = comp.dwUpdH;
    o.wActL = d.upd === 1 ? "SICHER?" : d.upd === 2 ? "L\xC4UFT \xB7 ENTWURF" : "ALLE AKTUALISIEREN";
    o.wActBg = d.upd ? c.sel : c.btn;
  }
};
const TB = { act: "#0d2242", actfg: "#e6f4ff", actbd: "#7dcfff", bg: "#081327", fg: "#81a5af", bd: "#3c4658" };
const TVC = { "tog": ["#a4bcc6", "#7dcfff"], "q": { "fg": ["#c2cad2", "#e6f4ff"], "bg": ["transparent", "#0d2242"], "sub": ["#030712", "#7dcfff"], "mk": ["", "\u25B6", "\u275A\u275A"] }, "qn": 8, "bins": 48, "viz": [{ "kind": "steps", "x": 522, "y": 46, "w": 666, "h": 200, "n": 48, "rows": 16, "gap": 3, "peak": true, "off": true }, { "kind": "wave", "x": 36, "y": 544, "w": 388, "h": 60, "n": 36, "lines": 2 }], "segs": { "n": 40, "v": 20, "c": ["#1c2d48", "#7dcfff"] }, "tc": [[99, "#7dcfff"]], "hours": { "mode": "chart", "x": 56, "y": 384, "w": 608, "h": 114, "rh": 0, "ry": 0, "rw": 10, "pad": 0 }, "days": { "fg": ["#a4bcc6", "#e6f4ff"], "bg": ["transparent", "#0d2242"], "sub": ["#a4bcc6", "#7dcfff"], "bd": ["transparent", "#7dcfff"] }, "moon": { "r": 25 }, "au": { "cava": { "x": 74, "y": 58, "w": 760, "h": 150, "n": 64, "gap": 2, "kind": "steps", "rows": 16 }, "grad": ["tvaTokyob", "tvaTokyom"], "chip": { "fg": ["#a4bcc6", "#e6f4ff"], "bg": ["#010206", "#0d2242"], "bd": ["#3c4658", "#7dcfff"] }, "row": { "fg": ["#a4bcc6", "#e6f4ff"], "bg": ["#010206", "#0d2242"], "bd": ["#1c2d48", "#7dcfff"], "sub": ["#a4bcc6", "#7dcfff"], "dot": "#ff007c" }, "pre": { "fg": ["#a4bcc6", "#e6f4ff"], "bg": ["transparent", "transparent"], "bd": ["#1c2d48", "#7dcfff"], "sub": ["#a4bcc6", "#7dcfff"], "cc": ["#a4bcc6", "#7dcfff"], "mw": 96, "mh": 20 }, "eq": { "x": 948, "y": 190, "w": 228, "h": 26 }, "meter": { "n": 24, "c": ["#1c2d48", "#7dcfff", "#bb9af7", "#ff007c"] }, "sw": { "bg": ["#1c2d48", "#0d2242"], "on": "30px", "off": "2px", "knob": ["#a4bcc6", "#7dcfff"] }, "talk": ["#010206", "#0d2242", "#c2cad2", "#e6f4ff"], "warn": "#ff007c", "tx": "#c2cad2", "dim": "#a4bcc6", "hi": "#e6f4ff", "acc": "#7dcfff", "track": "#1c2d48", "fill": "#7dcfff" }, "ga": { "ft": { "x": 792, "y": 196, "w": 400, "h": 150, "bars": 48 }, "row": { "fg": ["#c2cad2", "#e6f4ff"], "bg": ["transparent", "#0d2242"], "bd": ["#1c2d48", "#7dcfff"], "sub": ["#c2cad2", "#e6f4ff"], "dot": "#ff007c" }, "pad": { "fill": "#7dcfff", "low": "#ff007c", "ch": "#bb9af7", "off": "#1c2d48", "fg": ["#a4bcc6", "#e6f4ff"] }, "sw": { "bg": ["#1c2d48", "#0d2242"], "on": "38px", "off": "4px", "knob": ["#a4bcc6", "#7dcfff"] }, "chip": { "fg": ["#a4bcc6", "#e6f4ff"], "bg": ["#010206", "#0d2242"], "bd": ["#3c4658", "#7dcfff"] }, "acc": "#7dcfff", "dim": "#a4bcc6", "spike": "#ff007c", "bar": "#7dcfff" } };
const TV_TRACKS = [
  ["Midnight City", "M83", "Hurry Up, We're Dreaming", 2011, 243],
  ["Wait", "M83", "Hurry Up, We're Dreaming", 2011, 343],
  ["Nightcall", "Kavinsky", "OutRun", 2013, 258],
  ["Resonance", "HOME", "Odyssey", 2014, 212],
  ["Tech Noir", "Gunship", "Gunship", 2015, 298],
  ["A Real Hero", "College & Electric Youth", "Drive", 2011, 267],
  ["Sunset", "The Midnight", "Endless Summer", 2016, 316],
  ["Intro", "M83", "Hurry Up, We're Dreaming", 2011, 322]
];
const TV_WX = { ort: "Berlin", tage: [
  ["regen", 9, 4, 70, 18, 250, 82, 1, 1012, 9, 451, 975],
  ["wolken", 8, 3, 30, 14, 270, 78, 1, 1016, 12, 453, 974],
  ["heiter", 10, 2, 10, 9, 200, 70, 2, 1021, 18, 454, 972],
  ["sonne", 11, 1, 0, 7, 160, 64, 2, 1024, 25, 456, 971],
  ["schauer", 9, 5, 60, 22, 230, 85, 1, 1008, 10, 458, 970],
  ["gewitter", 12, 7, 80, 31, 210, 88, 1, 1001, 7, 459, 969],
  ["nebel", 7, 3, 20, 5, 90, 94, 0, 1018, 2, 461, 968]
] };
const TV_COND = { sonne: "Sonnig", klar: "Klar", heiter: "Heiter", wolken: "Bew\xF6lkt", regen: "Leichter Regen", schauer: "Schauer", gewitter: "Gewitter", schnee: "Schnee", nebel: "Nebel" };
const TV_CLOUD = "M6.5 15A3.5 3.5 0 0 1 6.2 8a5.5 5.5 0 0 1 10.6-1.2A4 4 0 0 1 17 15z";
const TV_IC = {
  sonne: "M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  klar: "M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z",
  heiter: "M9 3v1.5M3 9h1.5M4.8 4.8l1 1M13.2 4.8l-1 1M5.7 11.6A3.4 3.4 0 0 1 11.7 7.2M9.5 20A3 3 0 0 1 9.2 14a4.6 4.6 0 0 1 8.9-1A3.4 3.4 0 0 1 18.2 20z",
  wolken: "M6.5 18A3.5 3.5 0 0 1 6.2 11a5.5 5.5 0 0 1 10.6-1.2A4 4 0 0 1 17 18z",
  regen: TV_CLOUD + "M8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5",
  schauer: TV_CLOUD + "M9.5 18l-1 2.5M14.5 18l-1 2.5M12 21.5h.01",
  gewitter: TV_CLOUD + "M12.5 16l-2 3h3l-2 3",
  schnee: TV_CLOUD + "M8.5 18.5h.01M12.5 18.5h.01M16.5 18.5h.01M10.5 21h.01M14.5 21h.01",
  nebel: "M4 8h16M6 11.5h12M4 15h16M7 18.5h10"
};
const TV_P = { play: "M8 5v14l11-7z", pause: "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" };
const TV_TAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const TV_MON = ["Januar", "Februar", "M\xE4rz", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const TV_RI = ["N", "NO", "O", "SO", "S", "SW", "W", "NW"];
const tvCl = (v, a, b) => Math.max(a, Math.min(b, v));
const tvF = (v) => (Math.round(v * 10) / 10).toString();
const tvMs = (s) => {
  s = Math.max(0, Math.floor(s));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};
const tvHm = (m) => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(Math.floor(m % 60)).padStart(2, "0");
const tvR = (x, y, w, h) => "M" + tvF(x) + " " + tvF(y) + "h" + tvF(w) + "v" + tvF(h) + "h" + tvF(-w) + "z";
const tvN = (a) => {
  const x = Math.sin(a * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const tvNs = (d, h, k) => {
  const t = (d * 24 + h) / 3, i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return (tvN(i + k * 917) * (1 - u) + tvN(i + 1 + k * 917) * u) * 2 - 1;
};
const TV_RAINEV = {
  regen: [[15.5, 3.2, 0.95], [20.5, 1.6, 0.55], [3, 1.4, 0.25]],
  schauer: [[11, 0.9, 0.8], [15, 0.7, 0.95], [18.5, 0.8, 0.6]],
  gewitter: [[17, 1.1, 1], [19.5, 1.5, 0.6], [13, 0.8, 0.35]],
  wolken: [[9, 1.5, 0.3]],
  nebel: [[6, 2, 0.15]],
  heiter: [],
  sonne: [],
  klar: [],
  schnee: [[12, 3, 0.7]]
};
const TV_MM = { regen: 2.4, schauer: 4.5, gewitter: 9, wolken: 0.4, nebel: 0.1, schnee: 1.5, heiter: 0, sonne: 0, klar: 0 };
const TV_CL0 = { regen: 0.82, schauer: 0.55, gewitter: 0.7, wolken: 0.78, nebel: 0.95, heiter: 0.3, sonne: 0.08, klar: 0.05, schnee: 0.9 };
function tvHour(d, h) {
  d = tvCl(d, 0, 6);
  const D = TV_WX.tage[d], up = D[10] / 60, dn = D[11] / 60, tMin = up - 0.4, tMax = (up + dn) / 2 + 2.2;
  let w;
  if (h >= tMin && h <= tMax) w = Math.pow(Math.sin(Math.PI / 2 * (h - tMin) / (tMax - tMin)), 1.25);
  else {
    const L = tMin + 24 - tMax, sx = ((h - tMax) % 24 + 24) % 24;
    w = (Math.exp(-2.4 * sx / L) - Math.exp(-2.4)) / (1 - Math.exp(-2.4));
  }
  const ev = TV_RAINEV[D[0]] || [], i = tvCl(ev.reduce((a, e) => a + e[2] * Math.exp(-Math.pow((h - e[0]) / e[1], 2)), 0) + 0.1 * tvNs(d, h, 2), 0, 1);
  const t = D[2] + (D[1] - D[2]) * w + 0.55 * tvNs(d, h, 1) + 0.2 * (tvN(d * 97 + h) - 0.5) - 1.3 * i;
  const r = Math.round(tvCl(D[3] * 0.35 + 72 * i + 9 * tvNs(d, h, 3), 0, 100) / 5) * 5, mm = i > 0.14 ? Math.round(Math.pow(i, 1.6) * (TV_MM[D[0]] || 0) * 10) / 10 : 0;
  const cl = tvCl((TV_CL0[D[0]] || 0.4) + 0.35 * i + 0.18 * tvNs(d, h, 4), 0, 1), night = h < up - 0.5 || h > dn + 0.5;
  const ws = Math.max(1, Math.round(D[4] * (0.72 + 0.4 * w) + 4 * tvNs(d, h, 5) + 9 * i)), gu = Math.round(ws * (1.32 + 0.22 * tvN(d * 13 + h * 7)) + 11 * i);
  const hu = Math.round(tvCl(D[6] - 15 * w + 9 * i + 3 * tvNs(d, h, 6), 30, 100)), gm = Math.log(hu / 100) + 17.62 * t / (243.12 + t), td = 243.12 * gm / (17.62 - gm);
  let c = D[0];
  if (c === "regen") c = i >= 0.25 ? "regen" : "wolken";
  else if (c === "schauer") c = i >= 0.3 ? "schauer" : cl < 0.5 ? "heiter" : "wolken";
  else if (c === "gewitter") c = i >= 0.6 ? "gewitter" : i >= 0.25 ? "regen" : "wolken";
  if (night && (c === "sonne" || c === "heiter")) c = "klar";
  return { t, c, r, w: ws, g: gu, wd: Math.round(((D[5] + 28 * tvNs(d, h, 7)) % 360 + 360) % 360), hu, td, mm, cl, i, night };
}
function tvP(ah) {
  const x = tvCl((ah - 12) / 24, 0, 6), k = Math.floor(x), k2 = tvCl(k + 1, 0, 6), f = x - k, u = f * f * (3 - 2 * f);
  return TV_WX.tage[k][8] * (1 - u) + TV_WX.tage[k2][8] * u + 0.6 * tvNs(0, ah, 8);
}
function tvMetar(Dd, h, H, p, vis) {
  const p2 = (v) => String(Math.abs(Math.round(v))).padStart(2, "0"), kt = (v) => Math.round(v / 1.852), tt = (v) => (v < -0.5 ? "M" : "") + p2(v);
  const okta = Math.round(H.cl * 8), cov = okta === 0 ? "SKC" : okta <= 2 ? "FEW" : okta <= 4 ? "SCT" : okta <= 7 ? "BKN" : "OVC", base = H.c === "nebel" ? 2 : H.i > 0.25 ? 14 : 30 + Math.round(tvN(h) * 15);
  const wx = H.c === "gewitter" ? "TSRA" : H.c === "schauer" ? H.mm > 2 ? "SHRA" : "-SHRA" : H.c === "regen" || H.mm > 0 ? H.mm >= 2.5 ? "RA" : "-RA" : H.c === "nebel" ? vis < 1 ? "FG" : "BR" : "";
  const v4 = vis >= 10 ? "9999" : String(Math.round(vis * 1e3)).padStart(4, "0"), dir = String(Math.round(H.wd / 10) * 10).padStart(3, "0");
  const raw = "EDDB " + p2(Dd.getDate()) + p2(h) + "20Z " + dir + p2(kt(H.w)) + (H.g - H.w >= 18 ? "G" + p2(kt(H.g)) : "") + "KT " + v4 + (wx ? " " + wx : "") + " " + (cov === "SKC" ? "SKC" : cov + String(base).padStart(3, "0")) + " " + tt(H.t) + "/" + tt(H.td) + " Q" + Math.round(p);
  const wxl = { TSRA: "thunderstorm with rain", SHRA: "Regenschauer", "-SHRA": "leichte Schauer", RA: "Regen", "-RA": "leichter Regen", FG: "Nebel", BR: "Dunst" }[wx] || "no weather";
  const covl = { SKC: "wolkenlos", FEW: "gering", SCT: "aufgelockert", BKN: "stark bew\xF6lkt", OVC: "bedeckt" }[cov];
  return { raw, dec: "Wind " + dir + "\xB0 " + kt(H.w) + " kt" + (H.g - H.w >= 18 ? ", B\xF6en " + kt(H.g) : "") + " \xB7 Sicht " + (vis >= 10 ? "10+ km" : String(vis).replace(".", ",") + " km") + " \xB7 " + wxl + " \xB7 " + covl + (cov === "SKC" ? "" : " ab " + base * 100 + " ft"), okta };
}
function tvSmooth(P, close) {
  const n = P.length;
  if (n < 2) return "";
  const g = (i) => P[close ? (i + n) % n : tvCl(i, 0, n - 1)];
  let s = "M" + tvF(P[0][0]) + " " + tvF(P[0][1]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    s += "C" + tvF(p1[0] + (p2[0] - p0[0]) / 6) + " " + tvF(p1[1] + (p2[1] - p0[1]) / 6) + " " + tvF(p2[0] - (p3[0] - p1[0]) / 6) + " " + tvF(p2[1] - (p3[1] - p1[1]) / 6) + " " + tvF(p2[0]) + " " + tvF(p2[1]);
  }
  return s + (close ? "Z" : "");
}
function tvMoon(r, ph) {
  const k = Math.cos(2 * Math.PI * ph), rx = tvF(Math.abs(k) * r), top = r + " 0", bot = r + " " + 2 * r;
  if (ph < 0.5) return "M" + top + "A" + r + " " + r + " 0 0 1 " + bot + "A" + rx + " " + r + " 0 0 " + (k > 0 ? 0 : 1) + " " + top + "Z";
  return "M" + top + "A" + r + " " + r + " 0 0 0 " + bot + "A" + rx + " " + r + " 0 0 " + (k > 0 ? 1 : 0) + " " + top + "Z";
}
const TV_DEV = [["Lautsprecher", "Analog, 48 kHz Stereo", "spk"], ["Kopfh\xF6rer", "USB, 48 kHz Stereo", "hp"], ["HDMI", "Monitor, 48 kHz Stereo", "hdmi"], ["Bluetooth", "AAC, Akku 82 %", "bt"]];
const TV_APPS = [["Spotify", "Musik", 0.8, "mus"], ["Firefox", "Video", 0.55, "web"], ["Discord", "Sprachchat", 0.7, "chat"], ["Steam", "Spiel", 0.6, "game"], ["System", "Hinweist\xF6ne", 0.35, "bell"]];
const TV_PRE = [
  ["Neutral", "Flach, unver\xE4ndert", [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Bass Boost", "Mehr Tiefen", [7, 6, 4, 2, 0, 0, 0, 0, 0, 0]],
  ["Gaming", "Schritte & Ortung", [1, 0, -1, -1, 0, 2, 4, 5, 3, 1]],
  ["Film", "Kino-Wumms", [5, 4, 2, 0, -1, 1, 2, 3, 2, 1]],
  ["Sprache", "Klare Stimmen", [-5, -3, -1, 1, 3, 5, 4, 2, 0, -2]],
  ["Nacht", "Quiet & soft", [-3, -2, -1, 0, 0, 0, -1, -2, -4, -5]]
];
const TV_BANDS = ["31", "62", "125", "250", "500", "1k", "2k", "4k", "8k", "16k"];
const TV_AIC = {
  spk: "M7 3h10v18H7zM12 7h.01M12 12a3 3 0 1 0 0 6a3 3 0 0 0 0-6z",
  hp: "M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z",
  hdmi: "M3 5h18v11H3zM8 20h8M12 16v4",
  bt: "M7 7l10 10l-5 4V3l5 4L7 17",
  mus: "M9 18a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0zM9 18V6l10-2v12",
  web: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9z",
  chat: "M4 5h16v11H10l-4 3.5V16H4z",
  game: "M7 8h10a4.5 4.5 0 0 1 4.4 5.4l-.5 2.5a2.6 2.6 0 0 1-4.6 1L14.8 15H9.2l-1.5 1.9a2.6 2.6 0 0 1-4.6-1l-.5-2.5A4.5 4.5 0 0 1 7 8z",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4",
  vol: "M4 9.5h3.5L12 6v12l-4.5-3.5H4zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11",
  mute: "M4 9.5h3.5L12 6v12l-4.5-3.5H4zM16 9.5l5 5M21 9.5l-5 5"
};
const TV_GAMES = [
  ["Planet Coaster 2", "Steam", 0, 38, "Proton Experimental", 1840, 74],
  ["RimWorld", "Steam", 1, 412, "Nativ (Linux)", 96, 144],
  ["Terraria", "Steam", 3, 236, "Nativ (Linux)", 210, 165],
  ["Nightmare Kart", "Steam", 6, 9, "Proton 9.0-4", 310, 120],
  ["Hades", "Heroic", 9, 27, "GE-Proton9-20", 520, 118],
  ["Cyberpunk 2077", "Heroic", 21, 64, "GE-Proton9-20", 3420, 58]
];
const TV_PADS = [["Xbox Elite Series 2", "Bluetooth", 64, "pad", false], ["Switch Pro Controller", "USB-C", 88, "pad", true], ["MSI Claw 8 AI+", "Remote Play", 81, "hand", false]];
const TV_DL = ["Nightmare Kart", "Update", 2.4, 18.4];
const TV_PP = ["Sparsam", "Ausgewogen", "Performance"];
const TV_GIC = {
  pad: "M7 8h10a4.5 4.5 0 0 1 4.4 5.4l-.5 2.5a2.6 2.6 0 0 1-4.6 1L14.8 15H9.2l-1.5 1.9a2.6 2.6 0 0 1-4.6-1l-.5-2.5A4.5 4.5 0 0 1 7 8zM8 11v3M6.5 12.5h3M15.5 12h.01M17.5 13.5h.01",
  hand: "M3 8h18v9H3zM6 11v3M4.5 12.5h3M17 11.5h.01M18.5 13h.01M10 10.5h4v4h-4z",
  play: "M8 5v14l11-7z",
  stop: "M7 7h10v10H7z",
  pause: "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z",
  dl: "M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14",
  bolt: "M13 3L5 13.5h6L10 21l8-10.5h-6z",
  link: "M9.5 14.5l5-5M8 11l-2 2a3.5 3.5 0 0 0 5 5l2-2M16 13l2-2a3.5 3.5 0 0 0-5-5l-2 2"
};
const WG_KEYS = ["kal", "weck", "timer", "welt", "todo", "clip", "shot", "farbe", "wlan", "bt", "ping", "dl", "akku", "lw", "dienst", "mel"];
const WG_SET = new Set(WG_KEYS);
const WG_MON = ["Januar", "Februar", "M\xE4rz", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const WG_WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const WG_EV = [["09:00", "Stand-up"], ["11:30", "Review A-Shell"], ["14:00", "Zahnarzt"], ["16:00", "Paket abholen"], ["19:30", "Kino"], ["10:00", "Steam-Sale endet"], ["18:00", "Sport"]];
const WG_ALARM = [["07:15", "Mo\u2013Fr", [1, 2, 3, 4, 5]], ["09:00", "Sa", [6]], ["10:30", "So", [0]], ["06:00", "Mo", [1]]];
const WG_PRE = [[25, 5], [50, 10], [15, 3]];
const WG_CITY = [["Berlin", 1], ["Tokio", 9], ["New York", -5], ["London", 0], ["Sydney", 11], ["Los Angeles", -8]];
const WG_TODO = ["Finish building the bar", "Cursor ins Repo", "Mails beantworten", "Backup pr\xFCfen", "Kaffee kaufen", "Bibliothek aufr\xE4umen"];
const WG_CLIP = [["TXT", "pacman -Syu"], ["URL", "github.com/quickshell"], ["TXT", "hyprctl reload"], ["BILD", "bildschirm-1543.png"], ["TXT", "git push origin main"], ["URL", "wiki.archlinux.org"], ["TXT", "Termin Do 14:00"], ["TXT", "ssh alex@nas"]];
const WG_SHOT = [["BEREICH", "Bereich"], ["FENSTER", "Window"], ["GANZ", "Bildschirm"], ["VIDEO", "Video"]];
const WG_FILES = [["bildschirm-1543.png", "4 min ago"], ["fenster-kitty.png", "1 h ago"], ["aufnahme-0212.mp4", "yesterday"], ["bereich-0911.png", "yesterday"], ["bildschirm-0844.png", "Mo"]];
const WG_NET = [["Heimnetz-5G", "5 GHz", 4, "WPA3"], ["Heimnetz", "2,4 GHz", 3, "WPA2"], ["Gast", "2,4 GHz", 3, "WPA2"], ["Werkstatt", "5 GHz", 2, "WPA3"], ["Caf\xE9 Mitte", "2,4 GHz", 1, "offen"]];
const WG_VPN = [["wg-home", "WireGuard \xB7 Zuhause"], ["vpn-de", "WireGuard \xB7 Frankfurt"]];
const WG_BT = [["Kopfh\xF6rer", 80], ["Controller", 55], ["Maus", 62], ["Lautsprecher", 0], ["Tastatur", 91]];
const WG_PING = [["1.1.1.1", 12], ["archlinux.org", 28], ["Router", 2]];
const WG_DL = [["Planet Coaster 2", 21.4, 0.62], ["arch-2026.11.iso", 9.8, 0.34], ["proton-ge-10.tar.zst", 4.1, 0.81], ["firefox-145.tar.xz", 2.2, 0.12]];
const WG_PROF = [["SPAR", "Sparen", 0.55], ["NORM", "Ausgewogen", 1], ["MAX", "Performance", 1.8]];
const WG_LW = [["/", "nvme0n1p2", 0.41, 1e3], ["/home", "nvme1n1", 0.66, 2e3], ["USB-Stick", "sda1", 0.23, 64], ["NAS", "nfs \xB7 192.168.1.20", 0.78, 8e3]];
const WG_SVC = [["NetworkManager", "Netzwerk"], ["pipewire", "Audio"], ["sshd", "Fernzugang"], ["docker", "Container"], ["bluetooth", "Bluetooth"], ["cups", "Drucker"]];
const WG_LOG = [
  "NetworkManager: connection Heimnetz-5G active",
  "pipewire: output to headphones",
  "kernel: usb 3-2: neues Ger\xE4t",
  "systemd: Backup-Timer gestartet",
  "sshd: Anmeldung von 192.168.1.20",
  "docker: Container nas-sync l\xE4uft",
  "bluetoothd: Controller verbunden",
  "systemd: snapper-cleanup fertig",
  "kernel: nvme0: Temperatur normal",
  "pipewire: Mikrofon stumm",
  "cups: Druckauftrag 12 fertig",
  "systemd: Uhrzeit synchronisiert"
];
const WG_MEL = [
  ["Discord", "Max: bist du online?", "2 min ago"],
  ["Steam", "Planet Coaster 2 is ready", "9 min ago"],
  ["System", "12 Updates verf\xFCgbar", "20 min ago"],
  ["Kalender", "Zahnarzt in 30 min", "31 min ago"],
  ["Firefox", "Download abgeschlossen", "1 h ago"],
  ["Mail", "3 new messages", "2 h ago"]
];
const wgHM = (h, m) => String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
const wgMS = (s) => {
  s = Math.max(0, Math.ceil(s));
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
};
const wgLine = (h, x, y, w, ht, mx) => h.map((v, i) => (i ? "L" : "M") + q1(x + i * w / (h.length - 1)) + " " + q1(y + ht - Math.min(1, v / mx) * ht)).join("");
const wgKW = (d) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const n = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - n);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y0) / 864e5 + 1) / 7);
};
const wgRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const wgHsl = (h) => {
  const [r, g, b] = wgRgb(h).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let s = 0, u = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    u = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    u *= 60;
  }
  return [Math.round(u), Math.round(s * 100), Math.round(l * 100)];
};
const wgBars = (n, x, y, w, ht) => {
  let s = "";
  const bw = w / 4 - 2;
  for (let i = 0; i < 4; i++) {
    const hh = ht * (i + 1) / 4;
    s += dr(x + i * (bw + 2), y + ht - hh, bw, hh);
  }
  return s;
};
const wgBarsOn = (n, x, y, w, ht) => {
  const a = ["", ""];
  const bw = w / 4 - 2;
  for (let i = 0; i < 4; i++) {
    const hh = ht * (i + 1) / 4;
    a[i < n ? 0 : 1] += dr(x + i * (bw + 2), y + ht - hh, bw, hh);
  }
  return a;
};
class Component {
  constructor(props) {
    this.props = props || {};
    this.state = {};
    this.fxBgRef = (el) => {
      this.fxBgEl = el;
    };
    this.fxFxRef = (el) => {
      this.fxFxEl = el;
    };
    this.tbTab = 0;
    this.tbPick = [0, 1, 2, 3, 4].map((i) => (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
      this.tbTab = i;
      this.setState({ tbTab: i });
    });
    this.dwBind();
    this.iqInit();
    this.tvInit();
    this.wgInit();
    this.state = { v: 0 };
    this.t = 0;
    this.mx = -9999;
    this.my = -9999;
    this.on = false;
    this.speed = 0;
    this.vx = 0;
    this.lt = 0;
    this.rain = Array.from({ length: 9 }, (_, i) => ({ x: 546 + 10 * i, head: rnd(-4, 14), sp: rnd(5, 11), len: Math.floor(rnd(5, 11)), ch: Array.from({ length: 14 }, () => pick(KATA)) }));
    this.decode = null;
    this.cells = [0.92, 0.55, 0.3];
    this.charge = -1;
    this.fanA = 0;
    this.fanV = 0;
    this.hexLit = /* @__PURE__ */ new Map();
    this.hexRip = null;
    this.hexIdle = 0;
    this.ra = 0;
    this.rb = 0;
    this.raV = 0;
    this.rbV = 0;
    this.overload = -1;
    this.upA = 0;
    this.upIdle = 0;
    this.packets = [];
    this.tips = [0, 0, 0];
    this.sweep = -90;
    this.blips = [{ a: 30, d: 30, t: 0 }, { a: 200, d: 20, t: 0 }, { a: 300, d: 40, t: 0 }];
    this.ping = -1;
    this.locked = false;
    this.fft = new Array(24).fill(2);
    this.peaks = new Array(24).fill(2);
    this.drop = -1;
    this.sec = Array.from({ length: 56 }, () => Math.floor(rnd(0, 4)));
    this.secHold = /* @__PURE__ */ new Set();
    this.secRip = null;
    this.secIdle = 0;
    this.temp = 847;
    this.flow = 0.32;
    this.flush = -1;
    this.stripe = 0;
    this.hot = false;
    this.heat = new Array(12).fill(0.08);
    this.coolWave = -1;
    this.signOff = [0, 0, 0];
    this.short = -1;
    this.oscPh = 0;
    this.oscA = 18;
    this.oscF = 3.5;
    this.trig = -1;
    this.trigX = 0;
    this.frozen = null;
    this.g = [{ v: 0.3, w: 0 }, { v: 0.2, w: 0 }];
    this.roll = -1;
    this.rollSeed = [];
    this.lines = [
      [T("\u03BB ~ \u276F ", C.p), T("qs ipc call theme set tokyonight", C.w)],
      [T("[ OK ] ", C.ok), T("insel .................... bereit", C.w)],
      [T("[ OK ] ", C.ok), T("theme ................ tokyonight", C.w)],
      [T("[INFO] ", C.d), T("dashboard ......... SUPER+SHIFT+D", C.w)],
      [T("[INFO] ", C.d), T("launcher ...... SUPER+SHIFT+SPACE", C.w)],
      [T("[INFO] ", C.d), T("theme wechseln ..... SUPER+SHIFT+T", C.hex)]
    ];
    this.queue = [];
    this.typing = null;
    this.lastLog = {};
    this.ledPos = 0;
    this.count = 0;
    this.countT = -1;
    this.focus = null;
    this.focusT = 0;
    this.prevFocus = null;
    this.prevT = 9;
    this.glitch = null;
    this.glitchT = 9;
    this.slices = [];
    this.sliceT = 0;
    this.scanT = 0;
    this.boot = -1;
    this.booted = false;
    this.lockT = 9;
    this.microT = 2;
    this.micro = null;
    this.clockTxt = "";
    this.clockDec = 1;
    NX.init(this);
    this.raf = 0;
    this.prev = 0;
    this.acc = 0;
    this.move = this.move.bind(this);
    this.leave = this.leave.bind(this);
    this.click = this.click.bind(this);
    this.tick = this.tick.bind(this);
  }
  // ---- Dashboard: Bedienung
  dwBind() {
    this.dw = DW_INIT();
    this.dwWinRef = (el) => {
      this.dwWinEl = el;
    };
    const stop = (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
    };
    this.dwOpenH = {};
    DW_ORDER.forEach((k) => {
      this.dwOpenH[k] = (e) => {
        stop(e);
        this.dwOpen(k);
      };
    });
    this.dwCloseH = (e) => {
      stop(e);
      this.dw.tg = 0;
    };
    this.dwEnH = [0, 1, 2, 3, 4, 5].map((i) => (e) => {
      stop(e);
      const d = this.dw;
      if (d.arm && d.arm.i === i) {
        d.done = { i, t: 0 };
        d.arm = null;
      } else d.arm = { i, t: 0 };
    });
    this.dwSwH = [0, 1, 2, 3, 4, 5].map((i) => (e) => {
      stop(e);
      this.dw.sw[i] = !this.dw.sw[i];
    });
    this.dwPrH = [0, 1, 2].map((i) => (e) => {
      stop(e);
      this.dw.prof = i;
    });
    this.dwNtH = [0, 1, 2].map((i) => (e) => {
      stop(e);
      this.dw.cur = i;
    });
    this.dwNoteSet = (e) => {
      this.dw.notes[this.dw.cur] = e.target.value;
      this.setState({ dwn: e.target.value.length });
    };
    this.dwHellSet = (e) => {
      this.dw.hell = +e.target.value;
    };
    this.dwLautSet = (e) => {
      this.dw.laut = +e.target.value;
    };
    this.dwUpdH = (e) => {
      stop(e);
      const d = this.dw;
      if (d.upd === 1) {
        d.upd = 2;
        d.updT = 0;
      } else if (d.upd === 0) {
        d.upd = 1;
        d.updT = 0;
      }
    };
  }
  // Open: same page and already open -> only unfold again; another page -> slide out anew
  dwOpen(k) {
    const d = this.dw, r = DW_RECT[k], side = r[0] + r[2] / 2 < 1280 ? "L" : "R";
    if (this.iq && this.iq.t[k]) this.iq.t[k].pv = -3.4;
    if (d.id === k && d.tg === 1) {
      d.tg = 0;
      return;
    }
    if (d.id && d.side !== side) d.p = 0;
    else if (d.id) d.p = Math.min(d.p, DW_PH[0]);
    d.id = k;
    d.side = side;
    d.tg = 1;
  }
  dwStep() {
    const d = this.dw, now = __performance.now(), dt = Math.min(0.25, Math.max(0, (now - (d.last || now)) / 1e3));
    d.last = now;
    d.t += dt;
    if ((this.tbTab || 0) !== 0) d.tg = 0;
    d.p = dcl(d.p + (d.tg ? dt / 0.9 : -dt / 0.55), 0, 1);
    if (!d.tg && d.p <= 0) d.id = null;
    const D = this.dwData = this.dwCalc(d.t), mul = [0.7, 1, 1.4][d.prof];
    D.fans.forEach((rpm, i) => {
      d.fanA[i] = (d.fanA[i] + rpm * mul * dt * 4e-3) % (Math.PI * 2);
    });
    if (d.arm && (d.arm.t += dt) > 3) d.arm = null;
    if (d.done && (d.done.t += dt) > 2.5) d.done = null;
    if (d.upd === 1 && (d.updT += dt) > 3) d.upd = 0;
    if (d.upd === 2 && (d.updT += dt) > 6) d.upd = 0;
  }
  dwCalc(t) {
    const cores = dCores(t), cpu = cores.reduce((a, b) => a + b, 0) / 16, gpu = dGpuAt(t);
    return {
      t,
      cores,
      cpu,
      gpu,
      ram: PLACEHOLDER.ram.usedGB + 1.3 * DN(20, t * 0.3),
      cache: PLACEHOLDER.ram.cacheGB + 0.4 * DN(21, t * 0.2),
      swap: PLACEHOLDER.ram.swapGB + 0.05 * DN(22, t * 0.1),
      tcpu: PLACEHOLDER.temp.cpuBaseC + 10 * cpu + 4 * DN(30, t * 0.4),
      tgpu: PLACEHOLDER.temp.gpuBaseC + 8 * DN(31, t * 0.35),
      tnv: PLACEHOLDER.temp.nvmeBaseC + 2 * DN(32, t * 0.2),
      vram: PLACEHOLDER.gpu.vramGB + 0.6 * DN(41, t * 0.2),
      gclk: 1500 + 700 * gpu,
      fans: [900 + 900 * cpu, 700 + 1e3 * gpu, 650 + 60 * DN(50, t)],
      down: dDown(t),
      up: dUp(t),
      rd: dRd(t),
      wr: dWr(t),
      pw: [35 + 90 * cpu, 25 + 180 * gpu, 38 + 4 * DN(80, t)]
    };
  }
  dwBtn(i, long) {
    const d = this.dw, a = d.arm && d.arm.i === i, ok = d.done && d.done.i === i, c = DSK.c;
    return { bg: a ? c.sel : c.btn, bd: a ? c.acc : ok ? c.warn : c.line2, fg: a || ok ? c.hi : c.tx, ic: ok ? c.warn : c.acc, l: a ? "SICHER?" : ok ? "ENTWURF" : DEN[i][long ? 1 : 0] };
  }
  // ring with three levels (on / warm / hot)
  dwTri(cx, cy, r0, r1, a0, a1, frac, n, t1, t2) {
    if (DSK.ring === "smooth") {
      const p = ringP(cx, cy, r0, r1, a0, a1, frac, n);
      return frac < t1 ? [p[0], "", "", p[1]] : frac < t2 ? ["", p[0], "", p[1]] : ["", "", p[0], p[1]];
    }
    const segs = dRing(cx, cy, r0, r1, a0, a1, n), k = Math.round(dcl(frac * DRV, 0, 1) * n);
    const o = ["", "", "", ""];
    segs.forEach((s, i) => {
      if (i >= k) o[3] += s;
      else if (i < n * t1) o[0] += s;
      else if (i < n * t2) o[1] += s;
      else o[2] += s;
    });
    return o;
  }
  // head lights per theme: [on, off], switched hard
  dwLed(k, i, t, on) {
    const p = DW_LED[k];
    if (!p) return ["", ""];
    const blink = on || t % 1.06 < 0.53;
    return blink ? [p, ""] : ["", p];
  }
  // ---- Island <-> Dashboard ------------------------------------------------------------
  // One spring (x: 0 = island, 1 = dashboard) drives everything: shape, content, tiles. It can be interrupted
  // at any time and keeps its velocity. Quickshell: SpringAnimation on a progress property.
  iqInit() {
    const S = (x) => ({ x, v: 0 });
    this.iq = { x: 1, v: 0, tg: 1, last: 0, w0: 300, h0: 38, r0: 19, tp: 1, a: S(1), b: S(1), j: S(0), jd: true, t: {} };
    DW_ORDER.forEach((k) => {
      this.iq.t[k] = { x: 1, v: 0, h: 0, hv: 0, p: 0, pv: 0 };
    });
    this.iqOpenH = (r) => {
      const q = this.iq;
      if (r && r.w) {
        q.w0 = r.w;
        q.h0 = r.h;
        q.r0 = r.r;
      }
      q.tg = 1;
      q.last = 0;
      q.jd = false;
    };
    this.iqCloseH = (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
      const q = this.iq;
      if (q.tg) {
        q.a.v += 0.5;
        q.b.v += 0.28;
      }
      q.tg = 0;
      q.h0 = 38;
      if (q.r0 > 4) q.r0 = 19;
      q.last = 0;
      q.jd = false;
      this.dw.tg = 0;
    };
  }
  // Motion 2 · springs instead of curves. Quickshell: one SpringAnimation each for content (x), width (a), height (b),
  // island rebound (j) and per tile appear/hover/press. Everything can be interrupted at any time and keeps its velocity.
  iqStep() {
    const q = this.iq, now = __performance.now(), dt = Math.min(0.05, Math.max(0, (now - (q.last || now)) / 1e3));
    q.last = now;
    const n = Math.max(1, Math.ceil(dt / 4e-3)), h = dt / n, op = q.tg === 1;
    const sp = (s, tg, k, c) => {
      s.v += (-k * (s.x - tg) - c * s.v) * h;
      s.x += s.v * h;
    };
    const hov = this.on && op && q.x > 0.985 && (this.tbTab || 0) === 0, mx = this.mx, my = this.my;
    for (let i = 0; i < n; i++) {
      sp(q, q.tg, op ? 150 : 230, op ? 19.5 : 30);
      sp(q.a, op ? 1 : q.b.x < 0.5 ? 0 : 1, op ? 250 : 240, op ? 22.5 : 28.5);
      sp(q.b, op ? q.a.x > 0.14 ? 1 : 0 : 0, op ? 165 : 310, op ? 19.5 : 35);
      sp(q.j, 0, 420, 15);
      if (!op && !q.jd && q.a.x < 0.06) {
        q.j.v += 9;
        q.jd = true;
      }
      for (let m = 0; m < DW_ORDER.length; m++) {
        const k = DW_ORDER[m], s = q.t[k], r = DW_RECT[k], dd = Math.hypot(r[0] + r[2] / 2 - 1280, r[1] + r[3] / 2) / 900;
        const tg = op && q.x > 0.3 + 0.5 * Math.min(dd, 1.3) ? 1 : 0;
        s.v += (-(tg ? 300 : 560) * (s.x - tg) - (tg ? 21 : 46) * s.v) * h;
        s.x += s.v * h;
        const ht = hov && mx >= r[0] && mx <= r[0] + r[2] && my >= r[1] && my <= r[1] + r[3] ? 1 : 0;
        s.hv += (-380 * (s.h - ht) - 26 * s.hv) * h;
        s.h += s.hv * h;
        s.pv += (-520 * s.p - 20 * s.pv) * h;
        s.p += s.pv * h;
      }
    }
    if (Math.abs(q.x - q.tg) < 4e-4 && Math.abs(q.v) < 4e-3) {
      q.x = q.tg;
      q.v = 0;
    }
    const tt = (this.tbTab || 0) === 0 ? 1 : 0;
    q.tp += (tt - q.tp) * (1 - Math.exp(-dt * 11));
    if (Math.abs(tt - q.tp) < 2e-3) q.tp = tt;
  }
  iqVals() {
    const q = this.iq, x = q.x, xc = dcl(x, 0, 1), o = {}, sm = (v) => {
      v = dcl(v, 0, 1);
      return v * v * (3 - 2 * v);
    };
    const FULL = "position: absolute; left: 0; top: 0; width: 2560px; height: 1080px";
    o.iqOpenH = this.iqOpenH;
    o.iqCloseH = this.iqCloseH;
    const rest = (s, tg) => Math.abs(s.x - tg) < 6e-4 && Math.abs(s.v) < 6e-3;
    const still = q.tg === 1 && x === 1 && rest(q.a, 1) && rest(q.b, 1), tabStill = q.tp === 1 || q.tp === 0;
    if (still) {
      o.iqBody = "display: none";
      o.iqRim = "display: none";
      o.iqClip = FULL;
      o.iqWrap = FULL;
      o.iqIsl = "display: none";
    } else {
      const a = q.a.x, b = q.b.x, jx = Math.abs(q.j.x) < 8e-4 && Math.abs(q.j.v) < 0.01 ? 0 : q.j.x;
      const hw = Math.max(24, q.w0 / 2 + (IQ_HW - q.w0 / 2) * a), hh = Math.max(14, Math.min(1080, q.h0 + (IQ_H - q.h0) * b)), rr = Math.max(0, q.r0 + (44 - q.r0) * dcl(Math.min(a, b), 0, 1)), ins = (1280 - hw).toFixed(1);
      const bo = 1 - sm((xc - 0.3) / 0.5), op = sm((xc - 0.06) / 0.4), io = 1 - sm(xc / 0.2);
      const rim = dcl((Math.abs(q.a.v) + Math.abs(q.b.v)) * 0.17, 0, 1) * (1 - io);
      const box = "position: absolute; left: " + ins + "px; width: " + (2 * hw).toFixed(1) + "px; border-radius: 0 0 " + rr.toFixed(1) + "px " + rr.toFixed(1) + "px; pointer-events: none; ";
      o.iqBody = box + "top: 0; height: " + hh.toFixed(1) + "px; background: #000000; opacity: " + bo.toFixed(3);
      o.iqRim = rim < 4e-3 ? "display: none" : box + "top: -2px; height: " + (hh + 2).toFixed(1) + "px; box-sizing: border-box; border: 2px solid " + DSK.c.acc + "; border-top: 0; opacity: " + rim.toFixed(3);
      o.iqClip = FULL + "; clip-path: inset(0px " + ins + "px " + (1080 - hh).toFixed(1) + "px " + ins + "px round 0px 0px " + rr.toFixed(1) + "px " + rr.toFixed(1) + "px)" + (q.tg ? "" : "; pointer-events: none");
      o.iqWrap = FULL + "; transform-origin: 1280px 0; transform: translateY(" + (-(1 - b) * 26).toFixed(2) + "px) scale(" + (0.91 + 0.045 * (a + b)).toFixed(4) + "); opacity: " + op.toFixed(3);
      o.iqIsl = xc < 0.24 ? "opacity: " + io.toFixed(3) + (jx ? "; transform-origin: 800px 0; transform: scale(" + (1 + 0.22 * jx).toFixed(4) + ", " + (1 - 0.3 * jx).toFixed(4) + ")" : "") + (q.tg ? "; pointer-events: none" : "") : "display: none";
    }
    DW_ORDER.forEach((k) => {
      const s = q.t[k], r = DW_RECT[k], cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
      const lt = q.tp === 1 ? 1 : sm(q.tp * 1.6 - (cx - 660) / 1240 * 0.6);
      if (lt === 1 && Math.abs(s.x - 1) < 6e-4 && Math.abs(s.v) < 6e-3 && Math.abs(s.h) < 2e-3 && Math.abs(s.hv) < 0.02 && Math.abs(s.p) < 2e-3 && Math.abs(s.pv) < 0.02) {
        o["iqT_" + k] = "";
        return;
      }
      const p = dcl(s.x, 0, 1.25), tx = (1280 - cx) * 0.15 * (1 - p), ty = -(cy * 0.15 + 8) * (1 - p) + (1 - lt) * 10 - 3 * s.h;
      const sc = (0.84 + 0.16 * p) * (0.96 + 0.04 * lt) * (1 + 0.012 * s.h) * (1 + 0.45 * s.p);
      o["iqT_" + k] = "opacity: " + (dcl(p * 1.7, 0, 1) * lt).toFixed(3) + "; transform: translate(" + tx.toFixed(2) + "px, " + ty.toFixed(2) + "px) scale(" + sc.toFixed(4) + ")";
    });
    return o;
  }
  // ---- Dashboard: values for the template
  dashVals() {
    this.dwStep();
    this.iqStep();
    const d = this.dw, D = this.dwData || this.dwCalc(d.t), t = d.t, o = {}, mul = [0.7, 1, 1.4][d.prof], c = DSK.c;
    const show = (this.tbTab || 0) === 0;
    o.dwShow = show || this.iq.tp > 0.02;
    o.ph = PH_TXT;
    o.nxDim = (0.3 * (1 - this.iq.tp)).toFixed(3);
    Object.assign(o, this.iqVals());
    const open = show && d.id !== null;
    o.dwAny = open;
    this.dwShaderWin = null;
    o.dwWinRef = this.dwWinRef;
    DW_ORDER.forEach((k, i) => {
      const on = open && d.id === k;
      o["dwSt_" + k] = on ? c.acc : DW_BOX[k] || c.edge;
      o["dwBk_" + k] = on ? c.acc : "none";
      o["dwHc_" + k] = on ? c.hon : c.htx;
      o["dwHb_" + k] = on ? c.acc : c.hbar;
      o["dwHi_" + k] = on ? c.hi : c.dim;
      o["dwX_" + k] = on ? "true" : "false";
      o["dwOpen_" + k] = this.dwOpenH[k];
      o["dwIs_" + k] = d.id === k;
      const led = this.dwLed(k, i, t, on);
      o["dwLa_" + k] = led[0];
      o["dwLo_" + k] = led[1];
    });
    const L = {};
    const lay = (k) => L[k] = L[k] || { A: "", B: "", M: "", W: "", Off: "", Tk: "", Sc: "" };
    {
      const l = lay("Cpu"), X = 198, Y = 150;
      l.Sc += tickRing(X, Y, 91, 96, 72, t * 0.12, 6);
      const r = ringP(X, Y, 70, 84, Math.PI * 0.75, Math.PI * 2.25, D.cpu, 40);
      l.A += r[0];
      l.Off += r[1];
      dRingG(X, Y, 55, 64, -Math.PI / 2, Math.PI * 1.5, 16).forEach((p, i) => {
        const v = D.cores[i];
        if (v > 0.8) l.W += p;
        else if (v > 0.5) l.A += p;
        else l.B += p;
      });
      l.Sc += dCirc(X, Y, 50);
      l.B += dBars(19, 298, 3, 5, dHist(dCpu, t, 72, 0.2), 40);
      o.dCpuTxt = Math.round(D.cpu * 100) + "%";
      o.chLicht = Math.min(1, 0.45 + 0.9 * D.cpu).toFixed(3);
      o.dCpuT = (PLACEHOLDER.cpu.baseGHz + 1.4 * D.cpu).toFixed(2).replace(".", ",") + " GHz";
      o.dCpuC = Math.round(D.tcpu) + " \xB0C";
      o.dCpuL1 = PHF(D.cpu * 16, 2);
      o.dCpuL5 = PHF(D.cpu * 15.2, 2);
    }
    {
      const l = lay("Ram"), nu = Math.round(D.ram / 32 * 40), nc = Math.round(D.cache / 32 * 40);
      for (let i = 0; i < 40; i++) {
        const ch = Math.floor(i / 5), j = i % 5, p = segP(22.75 + ch * 25.5, 92 - j * 10.5, 20, 8);
        if (i < nu) l.A += p;
        else if (i < nu + nc) l.B += p;
        else l.Off += p;
      }
      const bu = barH(240, 120, 136, 7, 20, (D.ram + D.cache) / 32), ba = barH(240, 120, 136, 7, 20, D.ram / 32);
      l.Off += bu[1];
      l.B += bu[0];
      l.A += ba[0];
      o.dRamTxt = D.ram.toFixed(1).replace(".", ",") + " GB";
      o.dRamSub = "VON " + PLACEHOLDER.ram.totalGB + " GB \xB7 " + Math.round(D.ram / PLACEHOLDER.ram.totalGB * 100) + "%";
      o.dRamC = "CACHE " + D.cache.toFixed(1).replace(".", ",") + " GB";
      o.dRamS = "SWAP " + D.swap.toFixed(2).replace(".", ",") + " GB";
    }
    {
      const l = lay("Net");
      l.A += dBars(142.5, 85, 3, 5, dHist(dDown, t, 47, 0.25).map((v) => v / 36), 38);
      l.B += dBars(142.5, 90, 3, 5, dHist(dUp, t, 47, 0.25).map((v) => v / 2.4), 38, true);
      const sig = DN(120, t) > 0.25 ? 5 : 4;
      for (let i = 0; i < 5; i++) {
        const hh = 4 + 3 * i, p = segP(52 + i * 9, 132 - hh, 6, hh);
        if (i < sig) l.A += p;
        else l.Off += p;
      }
      o.dNetDown = PHF(D.down, 1);
      o.dNetUp = PHF(D.up, 2);
    }
    {
      const l = lay("Temp"), fr = dcl((D.tcpu - 30) / 70, 0, 1), r = this.dwTri(96, 106, 44, 54, Math.PI, Math.PI * 2, fr, 20, 0.6, 0.8);
      l.A += r[0];
      l.B += r[1];
      l.W += r[2];
      l.Off += r[3];
      l.Tk = "M96 106L" + PT(96, 106, 37, Math.PI + fr * Math.PI);
      o.dTempTxt = Math.round(D.tcpu) + " \xB0C";
    }
    {
      const l = lay("Gpu"), a = ringP(62, 87, 35, 43, -Math.PI / 2, Math.PI * 1.5, D.gpu, 32), b = ringP(62, 87, 25, 30, -Math.PI / 2, Math.PI * 1.5, D.vram / 12, 24);
      l.B += a[0];
      l.Off += a[1] + b[1];
      l.A += b[0];
      l.Sc += dCirc(62, 87, 20) + tickRing(62, 87, 45, 48, 24, 0, 0);
      l.Tk = "M62 87L" + PT(62, 87, 19, t * 1.8);
      o.dGpuTxt = Math.round(D.gpu * 100) + "%";
      o.dGpuV = D.vram.toFixed(1).replace(".", ",") + " GB";
      o.dGpuClk = Math.round(D.gclk) + " MHz";
    }
    {
      const l = lay("Disk"), a = barH(18, 54, 156, 8, 18, 412 / 1e3), b = barH(18, 86, 156, 8, 18, 1312 / 2e3);
      l.A += a[0] + b[0];
      l.Off += a[1] + b[1];
      const rOn = dH(Math.floor(t * 9)) < D.rd / 90, wOn = dH(Math.floor(t * 9) + 50) < D.wr / 30;
      if (rOn) l.A += segP(18, 110, 8, 8);
      else l.Off += segP(18, 110, 8, 8);
      if (wOn) l.B += segP(166, 110, 8, 8);
      else l.Off += segP(166, 110, 8, 8);
      o.dDisk0 = PLACEHOLDER.disk.rootPct + "%";
      o.dDisk1 = PLACEHOLDER.disk.homePct + "%";
      o.dDiskRd = D.rd.toFixed(1).replace(".", ",") + " MB/s";
      o.dDiskWr = D.wr.toFixed(1).replace(".", ",") + " MB/s";
    }
    {
      const l = lay("Pow"), tot = D.pw[0] + D.pw[1] + D.pw[2], n = 26, g = DSK.seg === "dot" ? 0 : 1.6, sw = (156 - g * (n - 1)) / n;
      const k0 = Math.round(D.pw[0] / 400 * n), k1 = k0 + Math.round(D.pw[1] / 400 * n), k2 = k1 + Math.round(D.pw[2] / 400 * n);
      for (let i = 0; i < n; i++) {
        const p = segP(18 + i * (sw + g), 70, sw, 10);
        if (i < k0) l.A += p;
        else if (i < k1) l.B += p;
        else if (i < k2) l.M += p;
        else l.Off += p;
      }
      l.A += dBars(18.8, 138, 2.4, 4, dHist((tt) => (35 + 90 * dCpu(tt) + 25 + 180 * dGpuAt(tt) + 38) / 340, t, 39, 0.25), 30);
      o.dPowTxt = Math.round(tot) + " W";
      ["CPU ", "GPU ", "REST "].forEach((s, j) => {
        o["dPowL" + j] = s + Math.round(D.pw[j]);
      });
    }
    {
      const l = lay("Sys");
      l.Sc += tickRing(96, 94, 44, 49, 36, t * 0.25, 3);
    }
    {
      L.Fan = { Bl: "" };
      D.fans.forEach((rpm, i) => {
        L.Fan.Bl += fanP(74 + i * 124, 74, 8, 28, DSK.fanBl, d.fanA[i]);
        o["dFanR" + i] = Math.round(rpm * mul) + " U/min";
      });
    }
    {
      const l = lay("Proc"), rows = [];
      DPROC.slice(0, 8).forEach((p, i) => {
        const v = dProcPct(i, t), y = 38 + i * 33.5;
        rows.push({ y: q1(y), n: p[0], p: v.toFixed(1).replace(".", ",") + "%" });
        const b = barH(18, y + 17, 156, 4, 26, v / 40);
        l.A += b[0];
        l.Off += b[1];
      });
      o.dProcRows = rows;
    }
    Object.keys(L).forEach((k) => {
      const l = L[k];
      Object.keys(l).forEach((n) => {
        o["d" + k + n] = l[n];
      });
    });
    o.dSysUp = this.dwUptimeTxt();
    o.dNote = d.notes[d.cur];
    o.dNoteSet = this.dwNoteSet;
    for (let i = 0; i < 6; i++) {
      const b = this.dwBtn(i, false), bl = this.dwBtn(i, true);
      o["dEnBg" + i] = b.bg;
      o["dEnBd" + i] = b.bd;
      o["dEnFg" + i] = b.fg;
      o["dEnIc" + i] = b.ic;
      o["dEnL" + i] = b.l;
      o["dEnW" + i] = bl.l;
      o["dEnPick" + i] = this.dwEnH[i];
    }
    for (let i = 0; i < 6; i++) {
      const s = d.sw[i];
      o["dSwP" + i] = s ? "true" : "false";
      o["dSwBg" + i] = s ? c.sel : c.btn;
      o["dSwBd" + i] = s ? c.acc : c.line2;
      o["dSwFg" + i] = s ? c.hi : c.dim;
      o["dSwIc" + i] = s ? c.acc : c.dim;
      o["dSwS" + i] = s ? "AN" : "AUS";
      o["dSwPick" + i] = this.dwSwH[i];
    }
    o.dUpdN = DUPD.length + "";
    if (open) Object.assign(o, this.dwWin(d.id, D, t, mul));
    return o;
  }
  dwWin(k, D, t, mul) {
    const d = this.dw, o = {}, L = [], r = DW_RECT[k];
    const ez = (v) => 1 - Math.pow(1 - dcl(v, 0, 1), 3);
    const bk = (v) => {
      const q = dcl(v, 0, 1) - 1;
      return 1 + 1.9 * q * q * q + 0.9 * q * q;
    };
    const io = (v) => {
      const q = dcl(v, 0, 1);
      return q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
    };
    const e = d.tg ? bk(d.p / DW_PH[0]) : ez(d.p / DW_PH[0]), u = io((d.p - DW_PH[0] + 0.07) / (DW_PH[1] - DW_PH[0] + 0.07)), rv = ez((d.p - DW_PH[0] - 0.04) / (1 - DW_PH[0] - 0.04));
    DRV = rv;
    const left = d.side === "L", s = DSK.ws, EL = DSK.edge[0], ER = DSK.edge[1], OW = 460, OH = 840;
    const wx = left ? EL / 2 - OW / 2 * s : (2560 - ER) / 2 - OW / 2 * s, wy = 540 - OH / 2 * s, cy = Math.round(dcl(r[1] + r[3] / 2, wy + 90 * s, wy + 790 * s)) + 0.5;
    o.dwClipX = left ? 0 : ER;
    o.dwClipW = left ? EL : 2560 - ER;
    o.dwWinX = q1(wx);
    o.dwWinY = q1(wy);
    o.dwScale = s;
    o.dwShift = ((left ? 1 : -1) * (1 - e) * (left ? EL - wx + 2 : wx + OW * s + 2)).toFixed(1);
    this.dwShaderWin = [0, 0, 0, 0, DW_ORDER.indexOf(k)];
    this.dwGeo = [wx + parseFloat(o.dwShift), wy, s];
    const xr = left ? wx + OW * s : ER + wx, linked = d.p >= DW_PH[0];
    o.dwBridge = linked ? left ? "M" + q1(xr) + " " + cy + "H" + (EL - 4) : "M" + (ER + 4) + " " + cy + "H" + q1(xr) : "";
    o.dwEdge = linked ? left ? dr(EL - 6, cy - 12.5, 5, 24) : dr(ER + 1, cy - 12.5, 5, 24) : "";
    o.dwBrO = ((left ? 1 : -1) * (t * 36 % 18)).toFixed(1);
    const sy = 72 + u * 752;
    o.dwClipB = q1(840 - sy);
    o.dwScan = u > 0 && u < 1 ? "M16 " + q1(sy) + "H444M18 " + q1(sy - 8) + "v16M442 " + q1(sy - 8) + "v16" : "";
    {
      const a = t * 2.4 % (Math.PI * 2);
      o.dwRadar = "M40 38L" + PT(40, 38, 13, a);
      let bl = "";
      [[1.1, 8], [3.9, 10], [5.2, 5]].forEach((q) => {
        const ph = (a - q[0] + Math.PI * 2) % (Math.PI * 2);
        if (ph < 2.2) bl += dCirc(40 + q[1] * Math.cos(q[0]), 38 + q[1] * Math.sin(q[0]), 1.8 * Math.sin(ph / 2.2 * Math.PI));
      });
      o.dwRadarA = bl;
      let co = "";
      for (let j = 0; j < 12; j++) co += segP(159.5 + j * 12, 830, 9, 4);
      const cp = 0.5 - 0.5 * Math.cos(t * 0.9);
      o.dwChA = dr(159.5 + 132 * cp, 830, 9, 4) + dr(159.5 + 132 * (1 - cp), 830, 9, 4);
      o.dwChO = co;
      if ((DSK.ohneLauf || {})[k]) {
        o.dwChA = "";
        o.dwChO = "";
      }
    }
    o.dwWinSt = DSK.c.acc;
    o.dwTitle = DW_NAME[k];
    o.dwSub = DW_SUB[k];
    o.dwClose = this.dwCloseH;
    let F = "", Fa = "", R2 = "", Pl = "", Pl2 = "";
    const sec = (x, y, w, h, lab) => {
      const q = dSec(x, y, w, h, lab);
      F += q[0];
      Fa += q[1];
      Pl += dPl(x, y, w, h);
      if (lab) Pl2 += DSK.shape === "round" ? dRR(x + 9, y - 8, dTw(lab, DSK.f.hf) + 12, 16, 8) : dr(x + 9, y - 8, dTw(lab, DSK.f.hf) + 12, 16);
      if (lab) L.push(dRow(x + 14, y - 7, 300, lab, "left", DSK.c.acc, DSK.f.hf));
    };
    const scan = (x0, x1, y0, y1, sp) => {
      const x = x0 + (x1 - x0) * (0.5 - 0.5 * Math.cos(t * sp * Math.PI / (x1 - x0)));
      R2 += "M" + q1(x) + " " + y0 + "V" + y1;
    };
    let A = "", B = "", C2 = "", Dd = "", E = "", G = "", Ln = "", Nn = "";
    const WC = 215;
    if (WG_SET.has(k)) {
      const q = this.wgWin(k, D, t);
      q.sec.forEach((v) => sec(...v));
      q.rows.forEach((r2) => L.push(dRow(...r2)));
      A += q.A;
      B += q.B;
      C2 += q.C;
      Dd += q.D;
      E += q.E;
      G += q.G;
      Ln += q.L;
      Nn += q.N;
      R2 += q.R;
      Object.assign(o, q.o);
    } else if (DSK.deco === "nothing") {
      NOTH(this, k, D, d, o, L, mul);
    } else if (k === "cpu") {
      o.wBig = Math.round(D.cpu * 100) + "%";
      o.wSub = (PLACEHOLDER.cpu.baseGHz + 1.4 * D.cpu).toFixed(2).replace(".", ",") + " GHz \xB7 16 THREADS \xB7 " + Math.round(D.tcpu) + " \xB0C";
      D.cores.forEach((v, i) => {
        const x = 20 + i % 4 * 100, y = 168 + Math.floor(i / 4) * 62;
        G += dr(x + 0.5, y + 0.5, 90, 52);
        {
          const bb = barH(x + 8, y + 32, 74, 10, 12, v);
          A += bb[1];
          C2 += bb[0];
        }
        L.push(dRow(x + 8, y + 9, 74, "T" + i, "left", DSK.c.dim));
        L.push(dRow(x + 8, y + 9, 74, Math.round(v * 100) + "%", "right", DSK.c.hi));
      });
      sec(10, 154, 410, 262, "KERNE");
      sec(10, 424, 410, 164, "VERLAUF");
      sec(10, 600, 410, 162, "DETAILS");
      G += "M20 506.5H410";
      scan(21, 409, 432, 582, 40);
      B = dBars(21, 578, 4, 5, dHist(dCpu, t, 78, 0.2), 144);
      const st = [
        ["TAKT", (PLACEHOLDER.cpu.baseGHz + 1.4 * D.cpu).toFixed(2).replace(".", ",") + " GHz"],
        ["MAX", PH_TXT.maxGHz],
        ["LAST 1M", PHF(D.cpu * 16, 2)],
        ["LAST 5M", PHF(D.cpu * 15.2, 2)],
        ["PROZESSE", PH_TXT.processes],
        ["THREADS", String(PLACEHOLDER.cpu.threadsTotal)],
        ["TEMPERATUR", Math.round(D.tcpu) + " \xB0C"],
        ["GOVERNOR", PLACEHOLDER.cpu.governor]
      ];
      st.forEach((s2, i) => dPair(L, 20 + i % 2 * 205, 614 + Math.floor(i / 2) * 36, 185, s2[0], s2[1]));
    } else if (k === "ram") {
      o.wBig = D.ram.toFixed(1).replace(".", ",") + " GB";
      o.wSub = "VON " + PLACEHOLDER.ram.totalGB + " GB \xB7 " + Math.round(D.ram / PLACEHOLDER.ram.totalGB * 100) + "% BELEGT";
      const nu = Math.round(D.ram / 32 * 336 * DRV), nc = Math.round(D.cache / 32 * 336 * DRV);
      for (let i = 0; i < 336; i++) {
        const x = 21.1 + i % 24 * 16.25, y = 160 + Math.floor(i / 24) * 16.25, p = segP(x, y, 14, 14);
        if (i < nu) {
          if (Math.sin(i * 12.9898) > 0.9) Dd += p;
          else C2 += p;
        } else if (i < nu + nc) B += p;
        else A += p;
      }
      dLeg(L, ["BELEGT", "CACHE", "FREI"], WC, 400, (j, p) => {
        if (j === 0) C2 += p;
        else if (j === 1) B += p;
        else A += p;
      });
      sec(10, 148, 410, 276, "BELEGUNG");
      sec(10, 432, 410, 50, "");
      sec(10, 492, 410, 272, "PROZESSE");
      dPair(L, 20, 440, 390, "SWAP", D.swap.toFixed(2).replace(".", ",") + " / " + PLACEHOLDER.ram.swapTotalGB + " GB");
      const sw = dSegs(20.75, 462, 8.25, 12, 9.75, 40, Math.max(1, Math.round(D.swap / 8 * 40)));
      C2 += sw[0];
      A += sw[1];
      DPROC.slice(0, 7).forEach((p, i) => {
        const y = 500 + i * 38, mb = p[2] * (1 + 0.04 * DN(100 + i, t));
        dPair(L, 20, y, 390, p[0], Math.round(mb) + " MB");
        {
          const bb = barH(20, y + 19, 390, 4, 60, mb / 2e3);
          A += bb[1];
          B += bb[0];
        }
      });
    } else if (k === "temp") {
      o.wBig = Math.round(D.tcpu) + " \xB0C";
      o.wSub = "CPU PAKET \xB7 GRENZE " + PLACEHOLDER.temp.limitC + " \xB0C";
      const segs = dRing(WC, 322, 114, 138, Math.PI, 2 * Math.PI, 40, 0.03), lit = Math.round(dcl((D.tcpu - 30) / 70, 0, 1) * 40 * DRV);
      segs.forEach((s2, i) => {
        if (i >= lit) A += s2;
        else if (i < 24) C2 += s2;
        else if (i < 32) Dd += s2;
        else E += s2;
      });
      sec(10, 152, 410, 196, "CPU PAKET");
      sec(10, 362, 410, 376, "SENSOREN");
      for (let j = 0; j < 60; j++) {
        const a2 = Math.PI + j * Math.PI / 59, q = 100 - 4 * Math.max(0, Math.cos((j + t * 4) / 6 * 2 * Math.PI));
        R2 += "M" + PT(WC, 322, q, a2) + "L" + PT(WC, 322, 104, a2);
      }
      const a = Math.PI + dcl((D.tcpu - 30) / 70, 0, 1) * Math.PI * DRV;
      Nn = "M" + WC + " 322L" + (WC + 104 * Math.cos(a)).toFixed(1) + " " + (322 + 104 * Math.sin(a)).toFixed(1);
      ["30", "65", "100"].forEach((s2, i) => L.push(dRow([69, 195, 321][i], i === 1 ? 166 : 328, 40, s2, "center", DSK.c.dim)));
      const sens = [
        ["CPU PAKET", D.tcpu],
        ["KERN 0", D.tcpu - 2 + 3 * DN(110, t)],
        ["KERN 4", D.tcpu - 4 + 3 * DN(111, t)],
        ["KERN 8", D.tcpu - 3 + 3 * DN(112, t)],
        ["KERN 12", D.tcpu - 5 + 3 * DN(113, t)],
        ["GPU", D.tgpu],
        ["NVME", D.tnv],
        ["MAINBOARD", 36 + DN(114, t)]
      ];
      sens.forEach((s2, i) => {
        const y = 372 + i * 46;
        dPair(L, 20, y, 390, s2[0], s2[1].toFixed(1).replace(".", ",") + " \xB0C");
        const n = Math.round(dcl((s2[1] - 20) / 80, 0, 1) * 30 * DRV);
        for (let j = 0; j < 30; j++) {
          const p = segP(20 + j * 13, y + 20, 11, 8);
          if (j >= n) A += p;
          else if (j < 18) C2 += p;
          else if (j < 24) Dd += p;
          else E += p;
        }
      });
    } else if (k === "gpu") {
      o.wBig = Math.round(D.gpu * 100) + "%";
      o.wSub = Math.round(D.gclk) + " MHz \xB7 " + Math.round(D.tgpu) + " \xB0C \xB7 " + Math.round(D.pw[1]) + " W";
      [[D.gpu, "LAST"], [D.vram / 12, "VRAM"], [D.pw[1] / 220, "LEISTUNG"]].forEach((g, j) => {
        const cx = [85, 215, 345][j], segs = dRing(cx, 236, 44, 56, -Math.PI / 2, 1.5 * Math.PI, 36, 0.05), lit = Math.round(dcl(g[0], 0, 1) * 36 * DRV);
        R2 += tickRing(cx, 236, 61, 64, 36, t * 0.4 * (j === 1 ? -1 : 1), 0);
        segs.forEach((s2, i) => {
          if (i >= lit) A += s2;
          else if (j === 0) Dd += s2;
          else if (j === 1) C2 += s2;
          else B += s2;
        });
        L.push(dRow(cx - 50, 229, 100, Math.round(g[0] * 100) + "%", "center", DSK.c.hi, DSK.f.n14));
        L.push(dRow(cx - 50, 302, 100, g[1], "center", DSK.c.dim));
      });
      [
        ["GPU-TAKT", Math.round(D.gclk) + " MHz"],
        ["SPEICHERTAKT", PLACEHOLDER.gpu.memClockMHz + " MHz"],
        ["TEMPERATUR", D.tgpu.toFixed(1).replace(".", ",") + " \xB0C"],
        ["L\xDCFTER", Math.round(D.fans[1] * mul) + " U/min"],
        ["LEISTUNG", Math.round(D.pw[1]) + " / " + PLACEHOLDER.gpu.powerLimitW + " W"],
        ["VRAM", D.vram.toFixed(1).replace(".", ",") + " / " + PLACEHOLDER.gpu.vramTotalGB + " GB"],
        ["TREIBER", "580.82"]
      ].forEach((s2, i) => dPair(L, 20, 348 + i * 28, 390, s2[0], s2[1]));
      sec(10, 162, 410, 164, "AUSLASTUNG");
      sec(10, 334, 410, 210, "DATEN");
      sec(10, 560, 410, 168, "VERLAUF");
      scan(21, 409, 572, 720, 40);
      Dd += dBars(21, 718, 4, 5, dHist(dGpuAt, t, 78, 0.2), 144);
    } else if (k === "fan") {
      const rp = D.fans.map((r2) => r2 * mul);
      o.wBig = Math.round((rp[0] + rp[1] + rp[2]) / 3) + " U/min";
      o.wSub = "PROFIL " + ["LEISE", "AUSGEWOGEN", "VOLL"][d.prof];
      o.wFanBl = [85, 215, 345].map((cx, i) => fanP(cx, 222, 12, 48, DSK.fanBl, d.fanA[i])).join("");
      [0, 1, 2].forEach((i) => {
        o["wFan" + i] = d.fanA[i].toFixed(1);
        L.push(dRow([85, 215, 345][i] - 60, 290, 120, Math.round(rp[i]) + " U/min", "center", DSK.c.hi));
        L.push(dRow([85, 215, 345][i] - 60, 308, 120, ["CPU", "GPU", "GEH\xC4USE"][i], "center", DSK.c.dim));
      });
      sec(10, 150, 410, 182, "TURBINEN");
      sec(10, 346, 410, 334, "KENNLINIE");
      G = dr(30.5, 360.5, 369, 280);
      for (let j = 1; j < 6; j++) G += "M" + (30 + j * 61.5).toFixed(1) + " 360V640";
      for (let j = 1; j < 4; j++) G += "M30 " + (360 + j * 70) + "H400";
      const cur = [[30, 0.25], [45, 0.3], [55, 0.45], [65, 0.62], [75, 0.8], [85, 1], [90, 1]];
      const X = (tc) => 30 + (tc - 30) / 60 * 370, Y = (v) => 640 - v * 280 * [0.7, 1, 1.4][d.prof] / 1.4;
      Ln = cur.map((c, i) => (i ? "L" : "M") + X(c[0]).toFixed(1) + " " + Y(c[1]).toFixed(1) + (i < cur.length - 1 ? "H" + X(cur[i + 1][0]).toFixed(1) : "")).join("");
      [D.tcpu, D.tgpu, 40].forEach((tc, i) => {
        const v = cur.reduce((acc, c) => tc >= c[0] ? c[1] : acc, 0.25);
        E += dr(X(tc) - 4, Y(v) - 4, 8, 8);
      });
      ["30\xB0", "60\xB0", "90\xB0"].forEach((s2, i) => L.push(dRow([15, 200, 385][i], 650, 30, s2, "center", DSK.c.dim)));
      [0, 1, 2].forEach((i) => {
        const a = d.prof === i;
        o["wPrP" + i] = a ? "true" : "false";
        o["wPrBd" + i] = a ? DSK.c.acc : DSK.c.line2;
        o["wPrBg" + i] = a ? DSK.c.sel : DSK.c.btn;
        o["wPrFg" + i] = a ? DSK.c.hi : DSK.c.dim;
        o["wPr" + i] = this.dwPrH[i];
      });
    } else if (k === "net") {
      o.wBig = "\u2193 " + D.down.toFixed(1).replace(".", ",") + " MB/s";
      o.wSub = "\u2191 " + D.up.toFixed(2).replace(".", ",") + " MB/s \xB7 WLAN0";
      sec(10, 152, 410, 258, "DURCHSATZ");
      sec(10, 420, 410, 178, "VERBINDUNG");
      sec(10, 612, 410, 128, "AKTIVE VERBINDUNGEN");
      G = "M20 280.5H410";
      scan(21, 409, 162, 400, 40);
      C2 = dBars(21, 279, 4, 5, dHist(dDown, t, 78, 0.2).map((v) => v / 36), 116);
      Dd = dBars(21, 282, 4, 5, dHist(dUp, t, 78, 0.2).map((v) => v / 2.4), 116, true);
      [["SCHNITTSTELLE", "wlan0"], ["SSID", PLACEHOLDER.net.ssid], ["IPV4", PLACEHOLDER.net.ipv4], ["GATEWAY", PLACEHOLDER.net.gateway], ["DNS", PLACEHOLDER.net.dns], ["SIGNAL", Math.round(-52 + 3 * DN(120, t)) + " dBm"]].forEach((s2, i) => dPair(L, 20, 428 + i * 28, 390, s2[0], s2[1]));
      [["firefox", "github.com:443"], ["spotify", "audio-ak.spotify.com"], ["pacman", "geo.mirror.pkgbuild.com"], ["code", "marketplace.visualstudio.com"]].forEach((s2, i) => dPair(L, 20, 624 + i * 30, 390, s2[0], s2[1], DSK.c.acc));
    } else if (k === "disk") {
      o.wBig = PHF(PLACEHOLDER.disk.freeTB, 2) + " TB FREI";
      o.wSub = PLACEHOLDER.disk.drives + " LAUFWERKE \xB7 " + PHF(PLACEHOLDER.disk.totalTB, 1) + " TB GESAMT";
      [["NVME0N1P2  /", 412, 1e3], ["NVME0N1P3  /HOME", 1312, 2e3], ["SDA1  /MNT/DATEN", 470, 500]].forEach((dv, i) => {
        const y = 160 + i * 66;
        dPair(L, 20, y, 390, dv[0], dv[1] + " / " + dv[2] + " GB");
        const s2 = dSegs(20.75, y + 22, 8.25, 16, 9.75, 40, Math.round(dv[1] / dv[2] * 40));
        if (dv[1] / dv[2] > 0.9) E += s2[0];
        else C2 += s2[0];
        A += s2[1];
      });
      sec(10, 148, 410, 196, "LAUFWERKE");
      sec(10, 356, 410, 250, "EIN/AUSGABE");
      sec(10, 618, 410, 126, "ZUSTAND");
      G = "M20 482.5H410";
      scan(21, 409, 392, 572, 40);
      C2 += dBars(21, 481, 4, 5, dHist(dRd, t, 78, 0.2).map((v) => v / 80), 84);
      Dd = dBars(21, 484, 4, 5, dHist(dWr, t, 78, 0.2).map((v) => v / 80), 84, true);
      L.push(dRow(26, 372, 200, "LESEN " + D.rd.toFixed(1).replace(".", ",") + " MB/s", "left", DSK.c.acc));
      L.push(dRow(26, 578, 200, "SCHREIBEN " + D.wr.toFixed(1).replace(".", ",") + " MB/s", "left", DSK.c.acc2));
      [["NVME TEMPERATUR", D.tnv.toFixed(1).replace(".", ",") + " \xB0C"], ["LEBENSDAUER", PLACEHOLDER.disk.health + "%"], ["GELESEN HEUTE", PHF(PLACEHOLDER.disk.readTodayGB, 1) + " GB"], ["GESCHRIEBEN HEUTE", PHF(PLACEHOLDER.disk.writtenTodayGB, 1) + " GB"]].forEach((s2, i) => dPair(L, 20, 630 + i * 28, 390, s2[0], s2[1]));
    } else if (k === "proc") {
      o.wBig = PH_TXT.processes;
      o.wSub = "PROZESSE \xB7 SORTIERT NACH CPU";
      L.push(dRow(20, 160, 160, "NAME", "left", DSK.c.dim));
      L.push(dRow(190, 160, 60, "PID", "right", DSK.c.dim));
      L.push(dRow(260, 160, 70, "CPU", "right", DSK.c.dim));
      L.push(dRow(340, 160, 70, "RAM", "right", DSK.c.dim));
      sec(10, 148, 410, 574, "TOP 12");
      G = "M20 180.5H410";
      DPROC.map((p, i) => [p, dProcPct(i, t)]).sort((a, b) => b[1] - a[1]).forEach((q, i) => {
        const y = 190 + i * 44, p = q[0];
        L.push(dRow(20, y, 170, p[0], "left", DSK.c.tx));
        L.push(dRow(190, y, 60, p[1] + "", "right", DSK.c.dim));
        L.push(dRow(260, y, 70, q[1].toFixed(1).replace(".", ",") + "%", "right", DSK.c.acc));
        L.push(dRow(340, y, 70, p[2] + " MB", "right", DSK.c.tx));
        {
          const bb = barH(20, y + 22, 390, 4, 60, q[1] / 40);
          A += bb[1];
          B += bb[0];
        }
      });
    } else if (k === "power") {
      const tot = D.pw[0] + D.pw[1] + D.pw[2];
      o.wBig = Math.round(tot) + " W";
      o.wSub = "CPU " + Math.round(D.pw[0]) + " \xB7 GPU " + Math.round(D.pw[1]) + " \xB7 REST " + Math.round(D.pw[2]) + " W";
      const segs = dRing(WC, 294, 80, 102, -Math.PI / 2, 1.5 * Math.PI, 60, 0.03), n0 = Math.round(D.pw[0] / tot * 60), n1 = Math.round(D.pw[1] / tot * 60), nl = Math.round(60 * DRV);
      segs.forEach((s2, i) => {
        if (i >= nl) A += s2;
        else if (i < n0) C2 += s2;
        else if (i < n0 + n1) Dd += s2;
        else B += s2;
      });
      sec(10, 166, 410, 280, "VERTEILUNG");
      sec(10, 458, 410, 130, "VERLAUF");
      sec(10, 600, 410, 154, "KWH JE TAG");
      R2 += tickRing(WC, 294, 108, 112, 72, t * 0.1, 6);
      L.push(dRow(WC - 80, 280, 160, Math.round(tot) + " W", "center", DSK.c.hi, DSK.f.n22));
      L.push(dRow(WC - 80, 306, 160, "GESAMT", "center", DSK.c.dim));
      dLeg(L, ["CPU", "GPU", "REST"], WC, 420, (j, p) => {
        if (j === 0) C2 += p;
        else if (j === 1) Dd += p;
        else B += p;
      });
      C2 += dBars(21, 578, 4, 5, dHist((tt) => (35 + 90 * dCpu(tt) + 25 + 180 * dGpuAt(tt) + 38) / 340, t, 78, 0.2), 98);
      const wk = [1.9, 2.4, 1.6, 2.8, 2.2, 3.1, 1.7];
      wk.forEach((v, i) => {
        const x = 35 + i * 54, h = v / 3.2 * 78 * DRV;
        B += dBars(x, 720, 36, 0, [h / 78 / DRV], 78);
        L.push(dRow(x - 7, 726, 50, ["MO", "DI", "MI", "DO", "FR", "SA", "SO"][i], "center", DSK.c.dim));
        L.push(dRow(x - 7, 700 - h, 50, PHF(v, 1), "center", DSK.c.tx));
      });
    } else if (k === "sys") {
      o.wBig = "A-SHELL";
      o.wSub = "ARCH@A-SHELL";
      const hx = (i) => {
        const a = Math.PI / 6 + i * Math.PI / 3;
        return (WC + 58 * Math.cos(a)).toFixed(1) + " " + (230 + 58 * Math.sin(a)).toFixed(1);
      };
      sec(10, 318, 410, 444, "DETAILS");
      R2 += tickRing(WC, 230, 68, 73, 48, t * 0.2, 4) + tickRing(WC, 230, 78, 80, 96, -t * 0.08, 0);
      Ln = "M" + [0, 1, 2, 3, 4, 5].map(hx).join("L") + "ZM" + (WC - 27) + " 260L" + WC + " 194L" + (WC + 27) + " 260M" + (WC - 16) + " 236H" + (WC + 16);
      [
        ["HOST", "a-shell"],
        ["BENUTZER", "arch"],
        ["OS", "Arch Linux x86_64"],
        ["KERNEL", PLACEHOLDER.system.kernelFull],
        ["WM", "Hyprland 0.52 (Wayland)"],
        ["SHELL", PLACEHOLDER.system.shellFull],
        ["TERMINAL", PLACEHOLDER.system.terminal],
        ["PAKETE", PLACEHOLDER.system.packages + " (pacman), " + PLACEHOLDER.system.aur + " (aur)"],
        ["AUFL\xD6SUNG", PLACEHOLDER.system.resolution],
        ["CPU", PLACEHOLDER.cpu.threads + " Threads @ " + PH_TXT.maxGHz],
        ["GPU", PLACEHOLDER.gpu.vramTotalGB + " GB VRAM"],
        ["UPTIME", this.dwUptimeTxt()]
      ].forEach((s2, i) => dPair(L, 20, 332 + i * 36, 390, s2[0], s2[1], i === 11 ? DSK.c.acc : DSK.c.tx));
    } else if (k === "upd") {
      o.wBig = DUPD.length + " UPDATES";
      o.wSub = DUPD.reduce((a, u2) => a + u2[3], 0) + " MB DOWNLOAD \xB7 PACMAN";
      sec(10, 148, 410, 556, "PAKETE");
      G = "M20 180.5H410";
      L.push(dRow(20, 160, 150, "PAKET", "left", DSK.c.dim));
      L.push(dRow(170, 160, 160, "VERSION", "left", DSK.c.dim));
      L.push(dRow(330, 160, 80, "GR\xD6SSE", "right", DSK.c.dim));
      DUPD.forEach((u2, i) => {
        const y = 192 + i * 42;
        L.push(dRow(20, y, 150, u2[0], "left", DSK.c.tx));
        L.push(dRow(170, y, 160, u2[1] + " \u2192 " + u2[2], "left", DSK.c.acc));
        L.push(dRow(330, y, 80, u2[3] + " MB", "right", DSK.c.tx));
        G += "M20 " + (y + 28.5) + "H410";
      });
      o.wAct = this.dwUpdH;
      o.wActL = d.upd === 1 ? "SICHER?" : d.upd === 2 ? "L\xC4UFT \xB7 ENTWURF" : "ALLE AKTUALISIEREN";
      o.wActBg = d.upd ? DSK.c.sel : DSK.c.btn;
    } else if (k === "note") {
      for (let i = 0; i < 3; i++) {
        const a = d.cur === i;
        o["wNtP" + i] = a ? "true" : "false";
        o["wNtBd" + i] = a ? DSK.c.acc : DSK.c.line2;
        o["wNtBg" + i] = a ? DSK.c.sel : DSK.c.btn;
        o["wNtFg" + i] = a ? DSK.c.hi : DSK.c.dim;
        o["wNtL" + i] = (d.notes[i].split("\n")[0] || "Leer").slice(0, 18);
        o["wNt" + i] = this.dwNtH[i];
      }
      o.wNote = d.notes[d.cur];
      o.wNoteSet = this.dwNoteSet;
      sec(10, 168, 410, 600, "");
    } else if (k === "energy") {
      o.wSub = "ARCH \xB7 ANGEMELDET SEIT 08:14";
      sec(10, 590, 410, 150, "STATUS");
      [["SITZUNG", "Hyprland (Wayland)"], ["BENUTZER", "arch"], ["UPTIME", this.dwUptimeTxt()], ["GEPLANT", "no action"]].forEach((s2, i) => dPair(L, 20, 600 + i * 34, 390, s2[0], s2[1], i === 2 ? DSK.c.acc : DSK.c.tx));
    } else if (k === "sw") {
      sec(10, 460, 410, 196, "REGLER");
      sec(10, 672, 410, 96, "GER\xC4TE");
      [["KOPFH\xD6RER", "verbunden \xB7 80%"], ["MAUS", "verbunden \xB7 55%"], ["CONTROLLER", "getrennt"]].forEach((q, i) => dPair(L, 20, 684 + i * 26, 390, q[0], q[1], i < 2 ? DSK.c.acc : DSK.c.dim));
      o.wHell = d.hell;
      o.wLaut = d.laut;
      o.wHellTxt = d.hell + "%";
      o.wLautTxt = d.laut + "%";
      o.wHellSet = this.dwHellSet;
      o.wLautSet = this.dwLautSet;
    }
    if (o.wBig && DSK.deco !== "nothing") o.wBig = o.wBig.replace(/\d+(\.\d+)?/g, (m) => (parseFloat(m) * rv).toFixed((m.split(".")[1] || "").length));
    if (o.wSub && DSK.deco !== "nothing") Pl += dPl(WC - 150, 72, 300, 74);
    Object.assign(o, { wA: A, wB: B, wC: C2, wD: Dd, wE: E, wGrid: G, wL: Ln, wN: Nn, wList: L, wF: F, wFa: Fa, wR: R2, wPl: Pl, wPl2: Pl2, wTop: 16 + ((DSK.wv || {})[k] || 0) });
    DRV = 1;
    return o;
  }
  dwUptimeTxt() {
    const up = PLACEHOLDER.system.uptimeStartS + Math.floor(this.dw.t), h = Math.floor(up / 3600), m = Math.floor(up / 60) % 60, s = up % 60;
    return h + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }
  // ---- tv:start  (tabs Music + Weather · GENERATED from _quellen/tabs)
  tvInit() {
    if (typeof __window !== "undefined" && !__window.__fx3d) {
      __window.__fx3d = 1;
      let fxR = 0, fxX = 0, fxY = 0, fxLX = 9, fxLY = 9;
      const fxSet = () => {
        fxR = 0;
        if (Math.abs(fxX - fxLX) < 4e-3 && Math.abs(fxY - fxLY) < 4e-3) return;
        fxLX = fxX;
        fxLY = fxY;
        const r = __document.documentElement.style;
        r.setProperty("--gx", fxX.toFixed(3));
        r.setProperty("--gy", fxY.toFixed(3));
      };
      __window.addEventListener("pointermove", (e) => {
        fxX = Math.max(-1, Math.min(1, e.clientX / Math.max(1, __window.innerWidth) * 2 - 1));
        fxY = Math.max(-1, Math.min(1, e.clientY / Math.max(1, __window.innerHeight) * 2 - 1));
        if (!fxR) fxR = __requestAnimationFrame(fxSet);
      }, { passive: true });
      __document.addEventListener("pointerleave", () => {
        fxX = 0;
        fxY = 0;
        if (!fxR) fxR = __requestAnimationFrame(fxSet);
      });
    }
    const stop = (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
    };
    const T2 = this.tv = { p: [1, 0, 0, 0, 0], last: 0, play: true, i: 0, pos: 37, t0: __performance.now(), shuf: false, rep: false, like: { 0: true }, vol: 0.7, sp: [], pk: [], d: 0, h: null, wa: 1 };
    const now = () => __performance.now();
    this.tvPosNow = () => T2.play ? T2.pos + (now() - T2.t0) / 1e3 : T2.pos;
    this.tvGo = (i, p) => {
      T2.i = (i % TV_TRACKS.length + TV_TRACKS.length) % TV_TRACKS.length;
      T2.pos = p || 0;
      T2.t0 = now();
    };
    this.tvPlayH = (e) => {
      stop(e);
      T2.pos = this.tvPosNow();
      T2.t0 = now();
      T2.play = !T2.play;
    };
    this.tvNextH = (e) => {
      stop(e);
      this.tvGo(T2.shuf ? T2.i + 3 : T2.i + 1);
    };
    this.tvPrevH = (e) => {
      stop(e);
      if (this.tvPosNow() > 3) this.tvGo(T2.i);
      else this.tvGo(T2.i - 1);
    };
    this.tvShufH = (e) => {
      stop(e);
      T2.shuf = !T2.shuf;
    };
    this.tvRepH = (e) => {
      stop(e);
      T2.rep = !T2.rep;
    };
    this.tvLikeH = (e) => {
      stop(e);
      T2.like[T2.i] = !T2.like[T2.i];
    };
    const frac = (e) => {
      const el = e && e.currentTarget, r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (!r || !r.width) return null;
      return el.getAttribute && el.getAttribute("data-v") ? tvCl(1 - (e.clientY - r.top) / r.height, 0, 1) : tvCl((e.clientX - r.left) / r.width, 0, 1);
    };
    this.tvSeekH = (e) => {
      stop(e);
      const f = frac(e);
      if (f == null) return;
      T2.pos = f * TV_TRACKS[T2.i][4];
      T2.t0 = now();
    };
    this.tvVolH = (e) => {
      stop(e);
      const f = frac(e);
      if (f == null) return;
      T2.vol = Math.round(f * 20) / 20;
    };
    this.tvQH = TV_TRACKS.map((_, i) => (e) => {
      stop(e);
      this.tvGo(i);
      T2.play = true;
    });
    this.tvDayH = [0, 1, 2, 3, 4, 5, 6].map((d) => (e) => {
      stop(e);
      T2.d = d;
      T2.h = null;
    });
    this.tvHourH = Array.from({ length: 24 }, (_, h) => (e) => {
      stop(e);
      T2.h = T2.h === h ? null : h;
    });
    this.tvSubH = (d, h) => (e) => {
      stop(e);
      T2.d = tvCl(d, 0, 6);
      T2.h = h;
    };
    this.tvNowH = (e) => {
      stop(e);
      T2.d = 0;
      T2.h = null;
    };
    const A = T2.au = { dev: 0, mute: false, master: 0.72, vol: TV_APPS.map((a) => a[2]), am: TV_APPS.map(() => false), gain: 0.62, ns: true, ptt: false, talk: false, mm: false, pre: 0, cm: 0, cv: [], cp: [], ml: 0, al: TV_APPS.map(() => 0), msg: "", msgT: 0 };
    const say = (m) => {
      A.msg = m;
      A.msgT = __performance.now();
    };
    this.tvDevH = TV_DEV.map((d, i) => (e) => {
      stop(e);
      A.dev = i;
      say("Ausgabe: " + d[0]);
    });
    this.tvMasterH = (e) => {
      stop(e);
      const f = frac(e);
      if (f != null) {
        A.master = Math.round(f * 20) / 20;
        A.mute = false;
      }
    };
    this.tvMuteH = (e) => {
      stop(e);
      A.mute = !A.mute;
    };
    this.tvAppH = TV_APPS.map((_, i) => (e) => {
      stop(e);
      const f = frac(e);
      if (f != null) {
        A.vol[i] = Math.round(f * 20) / 20;
        A.am[i] = false;
      }
    });
    this.tvAppMH = TV_APPS.map((_, i) => (e) => {
      stop(e);
      A.am[i] = !A.am[i];
    });
    this.tvGainH = (e) => {
      stop(e);
      const f = frac(e);
      if (f != null) A.gain = Math.round(f * 20) / 20;
    };
    this.tvNsH = (e) => {
      stop(e);
      A.ns = !A.ns;
      say("Rauschunterdr\xFCckung " + (A.ns ? "an" : "aus"));
    };
    this.tvPttH = (e) => {
      stop(e);
      A.ptt = !A.ptt;
      A.talk = false;
      say("Push-to-Talk " + (A.ptt ? "an" : "aus"));
    };
    this.tvMicMH = (e) => {
      stop(e);
      A.mm = !A.mm;
    };
    this.tvTalkD = (e) => {
      stop(e);
      A.talk = true;
    };
    this.tvTalkU = (e) => {
      stop(e);
      A.talk = false;
    };
    this.tvPreH = TV_PRE.map((p, i) => (e) => {
      stop(e);
      A.pre = i;
      say("Preset: " + p[0]);
    });
    this.tvCmH = [0, 1, 2].map((m) => (e) => {
      stop(e);
      A.cm = m;
    });
    const G = T2.ga = {
      run: 0,
      last: 0,
      start: -1,
      st0: 0,
      ft: [],
      acc: 0,
      shp: 1,
      dl: 0.63,
      dlp: false,
      gm: false,
      mh: true,
      co: false,
      pp: 1,
      gw: 0,
      gwT: 0,
      pads: TV_PADS.map((d) => ({ bat: d[2], on: true, ch: d[4] })),
      played: TV_GAMES.map((g) => g[2])
    };
    const tnow = () => __performance.now() / 1e3;
    this.tvGameH = TV_GAMES.map((_, i) => (e) => {
      stop(e);
      if (G.run === i || G.start === i) return;
      G.start = i;
      G.st0 = tnow();
      G.run = -1;
      G.ft = [];
    });
    this.tvGStopH = (e) => {
      stop(e);
      G.run = -1;
      G.start = -1;
      G.ft = [];
    };
    this.tvGLastH = (e) => {
      stop(e);
      this.tvGameH[G.last](e);
    };
    this.tvGwOpenH = (e) => {
      stop(e);
      G.gwT = 1;
    };
    this.tvGwCloseH = (e) => {
      stop(e);
      G.gwT = 0;
    };
    this.tvGmH = (e) => {
      stop(e);
      G.gm = !G.gm;
    };
    this.tvMhH = (e) => {
      stop(e);
      G.mh = !G.mh;
    };
    this.tvCoH = (e) => {
      stop(e);
      G.co = !G.co;
    };
    this.tvPpH = [0, 1, 2].map((k) => (e) => {
      stop(e);
      G.pp = k;
    });
    this.tvGxH = (e) => {
      stop(e);
      const on = G.gm && G.co && G.pp === 2;
      G.gm = !on;
      G.co = !on;
      G.pp = on ? 1 : 2;
      if (!on) G.mh = true;
    };
    this.tvPadH = TV_PADS.map((_, i) => (e) => {
      stop(e);
      G.pads[i].on = !G.pads[i].on;
    });
    this.tvDlH = (e) => {
      stop(e);
      if (G.dl < 1) G.dlp = !G.dlp;
    };
  }
  tvVals() {
    const T2 = this.tv, C2 = TVC, ms = __performance.now(), dt = tvCl((ms - (T2.last || ms)) / 1e3, 0, 0.1), tt = ms / 1e3;
    T2.last = ms;
    const tab = this.tbTab || 0, tp = this.iq ? this.iq.tp : 1, o = {};
    for (let k = 1; k <= 4; k++) {
      const want = tab === k && tp < 0.55 && T2.p.every((v, j) => j === 0 || j === k || v < 0.35) ? 1 : 0;
      T2.p[k] += (want - T2.p[k]) * (1 - Math.exp(-dt * (want ? 8 : 14)));
      if (Math.abs(want - T2.p[k]) < 3e-3) T2.p[k] = want;
    }
    const vis = (k) => {
      const p = T2.p[k], e = p * p * (3 - 2 * p);
      return "position: absolute; left: 674px; top: 92px; width: 1212px; height: 644px; transform-origin: 606px 322px; opacity: " + e.toFixed(3) + "; transform: translateY(" + ((1 - e) * 16).toFixed(2) + "px) scale(" + (0.982 + 0.018 * e).toFixed(4) + ")" + (e < 0.6 ? "; pointer-events: none" : "");
    };
    o.tvM = T2.p[1] > 2e-3 || tab === 1;
    o.tvW = T2.p[2] > 2e-3 || tab === 2;
    o.tvA = T2.p[3] > 2e-3 || tab === 3;
    o.tvG = T2.p[4] > 2e-3 || tab === 4;
    o.tvMs = vis(1);
    o.tvWs = vis(2);
    o.tvAs = vis(3);
    o.tvGs = vis(4);
    o.nxDim = (0.3 * (1 - tp) * (1 - Math.max(T2.p[1], T2.p[2], T2.p[3], T2.p[4]))).toFixed(3);
    let pos = this.tvPosNow();
    if (pos >= TV_TRACKS[T2.i][4]) {
      if (T2.rep) this.tvGo(T2.i);
      else this.tvGo(T2.shuf ? T2.i + 3 : T2.i + 1);
      pos = 0;
    }
    if (T2.ga) this.tvGameTick(T2, dt);
    if (!o.tvM && !o.tvW && !o.tvA && !o.tvG) return o;
    const tr = TV_TRACKS[T2.i], dur = tr[4], f = pos / dur, NT = TV_TRACKS.length;
    Object.assign(o, {
      tvTitle: tr[0],
      tvArtist: tr[1],
      tvAlbum: tr[2],
      tvYear: String(tr[3]),
      tvPos: tvMs(pos),
      tvDur: tvMs(dur),
      tvRest: "\u2212" + tvMs(dur - pos),
      tvPct: (f * 100).toFixed(2) + "%",
      tvNr: String(T2.i + 1).padStart(2, "0"),
      tvAnz: String(NT).padStart(2, "0"),
      tvPlay: T2.play,
      tvPlayIc: T2.play ? TV_P.pause : TV_P.play,
      tvPlayL: T2.play ? "Pause" : "Abspielen",
      tvPlayS: T2.play ? "Spielt" : "Pausiert",
      tvPlayH: this.tvPlayH,
      tvNextH: this.tvNextH,
      tvPrevH: this.tvPrevH,
      tvShufH: this.tvShufH,
      tvRepH: this.tvRepH,
      tvLikeH: this.tvLikeH,
      tvSeekH: this.tvSeekH,
      tvVolH: this.tvVolH,
      tvNowH: this.tvNowH,
      tvShufC: C2.tog[T2.shuf ? 1 : 0],
      tvRepC: C2.tog[T2.rep ? 1 : 0],
      tvLikeC: C2.tog[T2.like[T2.i] ? 1 : 0],
      tvShufP: T2.shuf ? "true" : "false",
      tvRepP: T2.rep ? "true" : "false",
      tvLikeP: T2.like[T2.i] ? "true" : "false",
      tvLikeF: T2.like[T2.i] ? C2.tog[1] : "none",
      tvVol: Math.round(T2.vol * 100) + " %",
      tvVolPct: Math.round(T2.vol * 100) + "%",
      tvNext: TV_TRACKS[(T2.i + 1) % NT][0] + " \u2013 " + TV_TRACKS[(T2.i + 1) % NT][1],
      tvSpin: T2.play ? "running" : "paused"
    });
    if (C2.tbg) {
      o.tvShufB = C2.tbg[T2.shuf ? 1 : 0];
      o.tvRepB = C2.tbg[T2.rep ? 1 : 0];
      o.tvLikeB = C2.tbg[T2.like[T2.i] ? 1 : 0];
    }
    const Q = C2.q || { fg: ["", ""], bg: ["", ""], sub: ["", ""], mk: ["", "", ""] }, q = [];
    for (let k = 0; k < Math.min(C2.qn || NT, NT); k++) {
      const i = C2.qrot ? (T2.i + k) % NT : k, t = TV_TRACKS[i], on = i === T2.i;
      q.push({ n: String(i + 1).padStart(2, "0"), t: t[0], a: t[1], al: t[2], d: tvMs(t[4]), lead: on ? Q.mk[T2.play ? 1 : 2] : String(i + 1).padStart(2, "0"), on, eq: on && T2.play ? "inline-flex" : "none", ld: on ? T2.play ? "" : Q.mk[2] : String(i + 1).padStart(2, "0"), fg: Q.fg[on ? 1 : 0], bg: Q.bg[on ? 1 : 0], sub: Q.sub[on ? 1 : 0], mk: on ? Q.mk[T2.play ? 1 : 2] : Q.mk[0], pick: this.tvQH[i], cur: on ? "true" : "false" });
    }
    o.tvQ = q;
    const NB2 = C2.bins || 48;
    if (T2.sp.length !== NB2) {
      T2.sp = new Array(NB2).fill(0);
      T2.pk = new Array(NB2).fill(0);
    }
    const beat = Math.exp(-(tt * 105 / 60 % 1) * 5);
    for (let i = 0; i < NB2; i++) {
      const u = i / (NB2 - 1), env = 0.92 - 0.5 * u;
      const tg = T2.play ? tvCl(env * (0.3 + 0.7 * Math.abs(Math.sin(tt * 2.3 + i * 0.83) * Math.sin(tt * 1.37 + i * i * 0.041))) + beat * 0.38 * (1 - u) * (1 - u), 0, 1) * (0.55 + 0.45 * T2.vol) : 0;
      T2.sp[i] += (tg - T2.sp[i]) * (tg > T2.sp[i] ? 0.55 : 0.14);
      T2.pk[i] = Math.max(T2.pk[i] - dt * 0.55, T2.sp[i]);
    }
    T2.wa += ((T2.play ? 1 : 0) - T2.wa) * (1 - Math.exp(-dt * 6));
    (C2.viz || []).forEach((v, k) => {
      const S = (i) => T2.sp[Math.min(NB2 - 1, Math.floor(i * NB2 / v.n))], Pk = (i) => T2.pk[Math.min(NB2 - 1, Math.floor(i * NB2 / v.n))];
      let a = "", b = "", c = "";
      if (v.kind === "bars" || v.kind === "mirror") {
        const bw = (v.w - (v.n - 1) * v.gap) / v.n;
        for (let i = 0; i < v.n; i++) {
          const x = v.x + i * (bw + v.gap), hh = Math.max(v.min || 2, S(i) * v.h);
          if (v.kind === "bars") {
            a += tvR(x, v.y + v.h - hh, bw, hh);
            if (v.peak) b += tvR(x, v.y + v.h - Math.max(hh, Pk(i) * v.h) - v.peak - 3, bw, v.peak);
          } else a += tvR(x, v.y + (v.h - hh) / 2, bw, hh);
        }
      } else if (v.kind === "steps" || v.kind === "dots") {
        const cw = (v.w - (v.n - 1) * v.gap) / v.n, ch = (v.h - (v.rows - 1) * v.gap) / v.rows, d = v.kind === "dots";
        for (let i = 0; i < v.n; i++) {
          const lit = Math.round(S(i) * v.rows), pk = Math.min(v.rows - 1, Math.round(Pk(i) * v.rows)), x = v.x + i * (cw + v.gap);
          for (let r = 0; r < v.rows; r++) {
            const y = v.y + v.h - (r + 1) * ch - r * v.gap, s = d ? "M" + tvF(x + cw / 2) + " " + tvF(y + ch / 2) + "h0" : tvR(x, y, cw, ch);
            if (r < lit) a += s;
            else if (v.peak && r === pk && pk >= lit) c += s;
            else if (v.off) b += s;
          }
        }
      } else if (v.kind === "lines") {
        const G = ["", "", ""];
        for (let i = 0; i < v.n; i++) {
          const x = v.x + (i + 0.5) * v.w / v.n, hh = Math.max(v.min || 2, S(i) * v.h), y1 = v.center ? v.y + (v.h - hh) / 2 : v.y + v.h - hh;
          G[i % (v.groups || 3)] += "M" + tvF(x) + " " + tvF(y1) + "V" + tvF(y1 + hh);
        }
        a = G[0];
        b = G[1];
        c = G[2];
      } else if (v.kind === "ring") {
        for (let i = 0; i < v.n; i++) {
          const g = i / v.n * 2 * Math.PI - Math.PI / 2, r1 = v.r + Math.max(v.min || 2, S(i) * v.len), cs = Math.cos(g), sn = Math.sin(g);
          a += "M" + tvF(v.cx + v.r * cs) + " " + tvF(v.cy + v.r * sn) + "L" + tvF(v.cx + r1 * cs) + " " + tvF(v.cy + r1 * sn);
        }
      } else if (v.kind === "wave") {
        for (let L = 0; L < (v.lines || 1); L++) {
          const P = [];
          for (let i = 0; i <= v.n; i++) {
            const u = i / v.n, e = Math.sin(Math.PI * u), amp = (0.15 + S(i % v.n)) * v.h / 2 * T2.wa;
            P.push([v.x + u * v.w, v.y + v.h / 2 + amp * e * Math.sin(u * (6 + L * 2.5) * Math.PI + tt * (1.4 + L * 0.7) + L * 1.7)]);
          }
          const p = tvSmooth(P);
          if (L === 0) a = p;
          else if (L === 1) b = p;
          else c = p;
        }
      } else if (v.kind === "text") {
        const BL = " \u2581\u2582\u2583\u2584\u2585\u2586\u2587\u2588", rows = [];
        for (let r = 0; r < v.rows; r++) {
          let s = "";
          for (let i = 0; i < v.n; i++) {
            const L = S(i) * v.rows * 8, q8 = Math.round(tvCl(L - (v.rows - 1 - r) * 8, 0, 8));
            s += BL[q8].repeat(v.cw || 1) + (v.sp || "");
          }
          rows.push({ s, c: v.cols ? v.cols[Math.min(v.cols.length - 1, Math.floor(r * v.cols.length / v.rows))] : "" });
        }
        o["tvVizT" + k] = rows;
      }
      o["tvViz" + k] = a;
      o["tvVizB" + k] = b;
      o["tvVizC" + k] = c;
    });
    if (C2.ring) {
      const L = 2 * Math.PI * C2.ring.r;
      o.tvRing = tvF(L * f) + " " + tvF(L);
      o.tvRingRot = "rotate(" + tvF(f * 360) + "deg)";
    }
    if (C2.wave) {
      const W = C2.wave, xe = W.x + W.w * f;
      let p = "M" + W.x + " " + W.y;
      for (let x = W.x + 2; x <= xe; x += 2) p += "L" + tvF(x) + " " + tvF(W.y + W.amp * T2.wa * Math.sin((x - W.x) / W.len * 2 * Math.PI - tt * 5));
      o.tvWave = p;
      o.tvWaveRest = xe + W.gap < W.x + W.w ? "M" + tvF(xe + W.gap) + " " + W.y + "H" + (W.x + W.w) : "";
      o.tvWaveX = tvF(xe);
    }
    if (C2.ascii) {
      const A = C2.ascii, k = Math.round(f * A.n);
      o.tvBar = A.l + A.ch[0].repeat(Math.max(0, k - 1)) + (k > 0 ? A.ch[1] : "") + A.ch[2].repeat(A.n - k) + A.r;
      const kv = Math.round(T2.vol * A.v);
      o.tvVolBar = A.ch[0].repeat(kv) + A.ch[2].repeat(A.v - kv);
    }
    if (C2.segs) {
      const S = C2.segs, k = Math.round(f * S.n);
      o.tvSegs = Array.from({ length: S.n }, (_, i) => ({ c: i < k ? S.c[1] : S.c[0] }));
      const kv = Math.round(T2.vol * S.v);
      o.tvVSegs = Array.from({ length: S.v }, (_, i) => ({ c: i < kv ? S.c[1] : S.c[0] }));
    }
    const D0 = /* @__PURE__ */ new Date(), dd = T2.d, Dd = new Date(D0.getTime() + dd * 864e5), day = TV_WX.tage[dd], nowM = D0.getHours() * 60 + D0.getMinutes();
    const hSel = T2.h != null ? T2.h : dd === 0 ? D0.getHours() : 14, H = tvHour(dd, hSel);
    Object.assign(o, {
      tvOrt: TV_WX.ort,
      tvDatum: TV_TAG[Dd.getDay()] + ", " + Dd.getDate() + ". " + TV_MON[Dd.getMonth()],
      tvDatK: Dd.getDate() + "." + (Dd.getMonth() + 1) + ".",
      tvTagK: dd === 0 ? "Heute" : dd === 1 ? "Morgen" : TV_TAG[Dd.getDay()],
      tvSel: T2.h != null ? tvHm(T2.h * 60) + " Uhr" : dd === 0 ? "Jetzt" : "Tags\xFCber",
      tvSelOn: T2.h != null || dd !== 0,
      tvTemp: Math.round(H.t) + "\xB0",
      tvTempN: String(Math.round(H.t)),
      tvFeel: Math.round(H.t - H.w / 12) + "\xB0",
      tvCond: TV_COND[H.c],
      tvIc: TV_IC[H.c],
      tvCk: H.c,
      tvHi: day[1] + "\xB0",
      tvLo: day[2] + "\xB0",
      tvRain: H.r + " %",
      tvRainN: String(H.r),
      tvRainPct: H.r + "%",
      tvRainD: day[3] + " %",
      tvWind: H.w + " km/h",
      tvWindN: String(H.w),
      tvWindDir: TV_RI[Math.round(day[5] / 45) % 8],
      tvWindRot: "rotate(" + day[5] + "deg)",
      tvHum: H.hu + " %",
      tvHumN: String(H.hu),
      tvHumPct: H.hu + "%",
      tvUV: String(day[7]),
      tvUVL: day[7] <= 2 ? "Niedrig" : day[7] <= 5 ? "M\xE4\xDFig" : "Hoch",
      tvDruck: day[8] + " hPa",
      tvDruckN: String(day[8]),
      tvSicht: day[9] + " km",
      tvTau: Math.round(H.td) + "\xB0",
      tvAuf: tvHm(day[10]),
      tvUnter: tvHm(day[11]),
      tvTagL: Math.floor((day[11] - day[10]) / 60) + " h " + (day[11] - day[10]) % 60 + " min"
    });
    {
      const ah = dd * 24 + hSel, pz = tvP(ah), dp = pz - tvP(ah - 3), M = tvMetar(Dd, hSel, H, pz, day[9]), bf = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118].filter((v) => H.w >= v).length;
      Object.assign(o, {
        tvGust: H.g + " km/h",
        tvGustN: String(H.g),
        tvKt: Math.round(H.w / 1.852) + " kt",
        tvWdeg: H.wd + "\xB0",
        tvTd: Math.round(H.td) + "\xB0",
        tvOkta: M.okta + "/8",
        tvMm: String(H.mm).replace(".", ",") + " mm",
        tvBft: String(bf),
        tvBftL: ["Windstille", "leiser Zug", "leichte Brise", "schwache Brise", "m\xE4\xDFige Brise", "frische Brise", "starker Wind", "steifer Wind", "st\xFCrmisch", "Sturm", "schwerer Sturm", "orkanartig", "Orkan"][bf],
        tvMetar: M.raw,
        tvMetarD: M.dec,
        tvDruckP: String(Math.round(pz)),
        tvDruckT: (dp <= -0.5 ? "f\xE4llt " : dp >= 0.5 ? "steigt " : "steady ") + (Math.abs(dp) >= 0.5 ? tvF(Math.abs(dp)).replace(".", ",") + " hPa / 3 h" : "\xB7 \xB10 / 3 h")
      });
    }
    const wet = /regen|schauer|gewitter/.test(H.c);
    Object.assign(o, {
      tvNight: H.night,
      tvWet: wet ? "block" : "none",
      tvStars: H.night && !wet && H.c !== "nebel" ? "block" : "none",
      tvStorm: H.c === "gewitter" ? "block" : "none",
      tvFogO: H.c === "nebel" ? "1" : "0",
      tvSunny: !H.night && (H.c === "sonne" || H.c === "heiter") ? "block" : "none"
    });
    const syn = 29.530588853, ph = ((Dd.getTime() - Date.UTC(2e3, 0, 6, 18, 14)) / 864e5 % syn + syn) % syn / syn;
    o.tvMond = ph < 0.03 || ph > 0.97 ? "Neumond" : ph < 0.22 ? "Zunehmende Sichel" : ph < 0.28 ? "Erstes Viertel" : ph < 0.47 ? "Zunehmender Mond" : ph < 0.53 ? "Vollmond" : ph < 0.72 ? "Abnehmender Mond" : ph < 0.78 ? "Letztes Viertel" : "Abnehmende Sichel";
    o.tvMondPct = Math.round((1 - Math.cos(2 * Math.PI * ph)) / 2 * 100) + " %";
    if (C2.moon) o.tvMondP = tvMoon(C2.moon.r, ph);
    const sf = (nowM - day[10]) / (day[11] - day[10]), up = sf >= 0 && sf <= 1;
    if (C2.sun) {
      const S = C2.sun, u = tvCl(sf, 0, 1), sp = (v) => [S.x + S.w * v, S.y + S.h - S.h * Math.sin(Math.PI * v)];
      const p = sp(u);
      o.tvSunX = tvF(p[0]);
      o.tvSunY = tvF(p[1]);
      o.tvSunO = up ? "1" : "0.35";
      o.tvSunT = "translate(" + tvF(p[0]) + "px, " + tvF(p[1]) + "px)";
      const P = [];
      for (let i = 0; i <= 32; i++) P.push(sp(u * i / 32));
      o.tvSunArc = "M" + P.map((q2) => tvF(q2[0]) + " " + tvF(q2[1])).join("L");
    }
    const HC = C2.hours || {}, all = [];
    for (let h = 0; h < 24; h++) all.push(tvHour(dd, h));
    const tmin = Math.min.apply(null, all.map((x) => x.t)), tmax = Math.max.apply(null, all.map((x) => x.t));
    const tc = (t) => {
      const L = C2.tc || [[99, ""]];
      for (let i = 0; i < L.length; i++) if (t < L[i][0]) return L[i][1];
      return L[L.length - 1][1];
    };
    const hrs = all.map((x, h) => {
      const on = T2.h === h, nw = dd === 0 && h === D0.getHours(), st = on ? 2 : nw ? 1 : 0, tn = (x.t - tmin) / Math.max(1, tmax - tmin);
      const e = {
        h,
        hl: String(h).padStart(2, "0"),
        hu: String(h).padStart(2, "0") + ":00",
        t: Math.round(x.t) + "\xB0",
        tn,
        r: x.r + " %",
        rn: x.r,
        ic: TV_IC[x.c],
        c: TV_COND[x.c],
        on,
        now: nw,
        pick: this.tvHourH[h],
        dot: tc(x.t),
        fg: HC.fg ? HC.fg[st] : "",
        bg: HC.bg ? HC.bg[st] : "",
        ring: HC.ring ? HC.ring[st] : "",
        p: on ? "true" : "false",
        major: h % 3 === 0
      };
      if (HC.mode === "orbit") {
        const g = h / 24 * 2 * Math.PI + Math.PI / 2, cs = Math.cos(g), sn = Math.sin(g);
        e.x = tvF(HC.cx + HC.r * cs);
        e.y = tvF(HC.cy + HC.r * sn);
        e.lx = tvF(HC.cx + HC.rl * cs);
        e.ly = tvF(HC.cy + HC.rl * sn);
        e.box = "left: " + tvF(HC.cx + HC.rl * cs - HC.bw / 2) + "px; top: " + tvF(HC.cy + HC.rl * sn - HC.bh / 2) + "px";
        if (HC.r2) e.box2 = "left: " + tvF(HC.cx + HC.r2 * cs - HC.tw / 2) + "px; top: " + tvF(HC.cy + HC.r2 * sn - HC.th / 2) + "px" + (h % (HC.every || 3) ? "; display: none" : "");
      }
      if (HC.mode === "chart") {
        e.x = tvF(HC.x + h * HC.w / 23);
        e.y = tvF(HC.y + HC.h - tn * HC.h);
        e.box = "left: " + tvF(HC.x + h * HC.w / 23 - HC.w / 46) + "px";
      }
      return e;
    });
    o.tvHours = hrs;
    o.tvTmin = Math.round(tmin) + "\xB0";
    o.tvTmax = Math.round(tmax) + "\xB0";
    if (HC.mode === "chart") {
      const P = hrs.map((e) => [+e.x, +e.y]);
      o.tvHPath = tvSmooth(P);
      o.tvHArea = o.tvHPath + "L" + tvF(HC.x + HC.w) + " " + (HC.y + HC.h + (HC.pad || 0)) + "L" + HC.x + " " + (HC.y + HC.h + (HC.pad || 0)) + "Z";
      let rb = "";
      if (HC.rh) all.forEach((x, h) => {
        const hh = x.r / 100 * HC.rh;
        if (hh > 0) rb += tvR(HC.x + h * HC.w / 23 - (HC.rw || 6) / 2, HC.ry + HC.rh - hh, HC.rw || 6, hh);
      });
      o.tvHRain = rb;
      const sh = T2.h != null ? T2.h : dd === 0 ? D0.getHours() : null;
      o.tvHCur = sh == null ? "display: none" : "left: " + tvF(HC.x + sh * HC.w / 23) + "px";
      o.tvHCx = sh == null ? "-99" : tvF(HC.x + sh * HC.w / 23);
      o.tvHCy = sh == null ? "-99" : tvF(HC.y + HC.h - (all[sh].t - tmin) / Math.max(1, tmax - tmin) * HC.h);
    }
    if (HC.mode === "orbit") {
      o.tvNowRot = "rotate(" + tvF((dd === 0 ? D0.getHours() + D0.getMinutes() / 60 : T2.h != null ? T2.h : 14) / 24 * 360 + 90) + "deg)";
      if (HC.rr) {
        let rb = "";
        all.forEach((x, h) => {
          const g = h / 24 * 2 * Math.PI + Math.PI / 2, r1 = HC.rr + Math.max(1.5, x.r / 100 * HC.rlen);
          rb += "M" + tvF(HC.cx + HC.rr * Math.cos(g)) + " " + tvF(HC.cy + HC.rr * Math.sin(g)) + "L" + tvF(HC.cx + r1 * Math.cos(g)) + " " + tvF(HC.cy + r1 * Math.sin(g));
        });
        o.tvHRain = rb;
      }
      if (HC.rt) {
        const P = all.map((x, h) => {
          const g = h / 24 * 2 * Math.PI + Math.PI / 2, rr = HC.rt + (x.t - tmin) / Math.max(1, tmax - tmin) * HC.tl;
          return [HC.cx + rr * Math.cos(g), HC.cy + rr * Math.sin(g)];
        });
        o.tvHPath = tvSmooth(P, true);
      }
    }
    if (C2.sub) {
      const st = dd === 0 ? D0.getHours() : 6, SB = C2.sub;
      o.tvSub = Array.from({ length: SB.n }, (_, k) => {
        const ab = st + k * SB.step, d2 = dd + Math.floor(ab / 24), h2 = ab % 24, x = tvHour(d2, h2), on = T2.h === h2 && d2 === dd, nw = dd === 0 && k === 0;
        return {
          hl: nw ? "Jetzt" : String(h2).padStart(2, "0") + (SB.suf || ""),
          t: Math.round(x.t) + "\xB0",
          tn: (x.t - tmin) / Math.max(1, tmax - tmin),
          r: x.r + " %",
          rn: x.r,
          ic: TV_IC[x.c],
          c: TV_COND[x.c],
          on,
          now: nw,
          dot: tc(x.t),
          pick: this.tvSubH(d2, h2),
          fg: SB.fg ? SB.fg[on ? 2 : nw ? 1 : 0] : "",
          bg: SB.bg ? SB.bg[on ? 2 : nw ? 1 : 0] : "",
          p: on ? "true" : "false",
          bar: Math.round(18 + (x.t - tmin) / Math.max(1, tmax - tmin) * 82) + "%"
        };
      });
    }
    const lows = TV_WX.tage.map((x) => x[2]), highs = TV_WX.tage.map((x) => x[1]), mn = Math.min.apply(null, lows), mx = Math.max.apply(null, highs), DC = C2.days || {};
    o.tvDays = TV_WX.tage.map((x, d) => {
      const t = new Date(D0.getTime() + d * 864e5), on = d === dd;
      return {
        wd: d === 0 ? "Heute" : TV_TAG[t.getDay()].slice(0, 2),
        wl: d === 0 ? "Heute" : d === 1 ? "Morgen" : TV_TAG[t.getDay()],
        dt: t.getDate() + "." + (t.getMonth() + 1) + ".",
        hi: x[1] + "\xB0",
        lo: x[2] + "\xB0",
        ic: TV_IC[x[0]],
        c: TV_COND[x[0]],
        r: x[3] + " %",
        rn: x[3],
        on,
        p: on ? "true" : "false",
        pick: this.tvDayH[d],
        bl: tvF((x[2] - mn) / (mx - mn) * 100) + "%",
        bw: tvF((x[1] - x[2]) / (mx - mn) * 100) + "%",
        fg: DC.fg ? DC.fg[on ? 1 : 0] : "",
        bg: DC.bg ? DC.bg[on ? 1 : 0] : "",
        sub: DC.sub ? DC.sub[on ? 1 : 0] : "",
        bd: DC.bd ? DC.bd[on ? 1 : 0] : "",
        dot: tc((x[1] + x[2]) / 2)
      };
    });
    if (C2.art) {
      o.tvArt = C2.art[H.c] || C2.art.wolken;
      o.tvArtC = (C2.artc || {})[H.c] || "";
    }
    if (o.tvA && C2.au) this.tvAudio(o, T2, C2.au, tt, dt);
    if (o.tvG && C2.ga) this.tvGaming(o, T2, C2.ga, tt, dt);
    if (this.tvExtra) this.tvExtra(o, T2, H, day, dd);
    return o;
  }
  tvAudio(o, T2, U, tt, dt) {
    const A = T2.au, n = U.cava.n, pre = TV_PRE[A.pre][2], sp = TV_APPS[0];
    const out = A.mute ? 0 : A.master, music = T2.play && !A.am[0] ? A.vol[0] * out : 0;
    if (A.cv.length !== n) {
      A.cv = new Array(n).fill(0);
      A.cp = new Array(n).fill(0);
      A.cg = new Array(n).fill(0);
    }
    const beat = Math.exp(-(tt * 105 / 60 % 1) * 4.5), raw = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), b2 = Math.min(9, Math.floor(u * 10)), g = Math.pow(10, pre[b2] / 20);
      raw.push(music ? tvCl((0.95 - 0.55 * u) * (0.28 + 0.72 * Math.abs(Math.sin(tt * 2.1 + i * 0.61) * Math.sin(tt * 1.13 + i * i * 0.013 + 1.3))) + beat * 0.45 * Math.pow(1 - u, 2.2), 0, 1) * g * (0.45 + 0.75 * music) : 0);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) raw[j] = Math.max(raw[j], raw[i] / Math.pow(1.6, Math.abs(i - j)));
    for (let i = 0; i < n; i++) {
      const t2 = tvCl(raw[i], 0, 1);
      if (t2 >= A.cv[i]) {
        A.cv[i] = t2;
        A.cg[i] = 0;
      } else {
        A.cg[i] += dt * 3.2;
        A.cv[i] = Math.max(t2, A.cv[i] - A.cg[i] * dt * 2.4);
      }
      A.cp[i] = Math.max(A.cp[i] - dt * 0.42, A.cv[i]);
    }
    const V = U.cava, bw = (V.w - (n - 1) * V.gap) / n;
    let a = "", p = "", b = "";
    let wv = "", wl = "";
    if (A.cm === 2) {
      const P = [];
      for (let i = 0; i < n; i++) P.push([V.x + (i + 0.5) * (V.w / n), V.y + V.h - Math.max(0.01, A.cv[i]) * V.h]);
      wl = tvSmooth(P);
      wv = wl + "L" + tvF(V.x + V.w - V.w / n / 2) + " " + (V.y + V.h) + "L" + tvF(V.x + V.w / n / 2) + " " + (V.y + V.h) + "Z";
    } else if (V.kind === "steps" || V.kind === "dots") {
      const R2 = V.rows, ch = (V.h - (R2 - 1) * V.gap) / R2;
      for (let i = 0; i < n; i++) {
        const x = V.x + i * (bw + V.gap), lit2 = Math.round(A.cv[i] * R2), pk = Math.min(R2 - 1, Math.round(A.cp[i] * R2));
        for (let r = 0; r < R2; r++) {
          const y = V.y + V.h - (r + 1) * ch - r * V.gap, q = V.kind === "dots" ? "M" + tvF(x + bw / 2) + " " + tvF(y + ch / 2) + "h0" : tvR(x, y, bw, ch);
          const on = A.cm === 1 ? Math.abs(r + 0.5 - R2 / 2) < A.cv[i] * R2 / 2 : r < lit2;
          if (on) a += q;
          else if (A.cm === 0 && r === pk && pk >= lit2 && pk > 0) p += q;
          else b += q;
        }
      }
    } else if (A.cm === 1) {
      for (let i = 0; i < n; i++) {
        const x = V.x + i * (bw + V.gap), hh = Math.max(2, A.cv[i] * V.h);
        a += tvR(x, V.y + (V.h - hh) / 2, bw, hh);
      }
    } else {
      for (let i = 0; i < n; i++) {
        const x = V.x + i * (bw + V.gap), hh = Math.max(2, A.cv[i] * V.h);
        a += tvR(x, V.y + V.h - hh, bw, hh);
        if (A.cp[i] > 0.02) p += tvR(x, V.y + V.h - A.cp[i] * V.h - 4, bw, 2.5);
      }
    }
    if (V.kind === "text") {
      const BL = " \u2581\u2582\u2583\u2584\u2585\u2586\u2587\u2588", rows = [], R2 = V.rows;
      for (let r = 0; r < R2; r++) {
        let s = "";
        for (let i = 0; i < n; i++) {
          const L = A.cv[i] * R2 * 8;
          if (A.cm === 1) {
            const half = A.cv[i] * R2 / 2, d = Math.abs(r + 0.5 - R2 / 2);
            s += d < half ? "\u2588" : " ";
          } else if (A.cm === 2) {
            const top = R2 - 1 - Math.min(R2 - 1, Math.floor(A.cv[i] * R2));
            s += r === top ? "\u2022" : r > top ? "\xB7" : " ";
          } else s += BL[Math.round(tvCl(L - (R2 - 1 - r) * 8, 0, 8))];
        }
        const ci = A.cm === 1 ? Math.round((1 - Math.abs(r + 0.5 - R2 / 2) / (R2 / 2)) * (V.cols.length - 1)) : Math.min(V.cols.length - 1, Math.floor(r * V.cols.length / R2));
        rows.push({ s, c: V.cols[tvCl(ci, 0, V.cols.length - 1)] });
      }
      o.tvCvT = rows;
    }
    const bass = A.cv.slice(0, 6).reduce((x, y) => x + y, 0) / 6;
    o.tvBassS = "scale(" + tvF(1 + bass * 0.07) + ")";
    o.tvCv = a;
    o.tvCvP = p;
    o.tvCvB = b;
    o.tvCvW = wv;
    o.tvCvL = wl;
    o.tvCvG = U.grad[A.cm === 1 && V.kind !== "steps" && V.kind !== "dots" ? 1 : 0];
    o.tvCm = [0, 1, 2].map((m) => ({ l: ["Balken", "Spiegel", "Welle"][m], pick: this.tvCmH[m], p: A.cm === m ? "true" : "false", fg: U.chip.fg[A.cm === m ? 1 : 0], bg: U.chip.bg[A.cm === m ? 1 : 0], bd: U.chip.bd[A.cm === m ? 1 : 0] }));
    o.tvDev = TV_DEV.map((d, i) => {
      const on = A.dev === i;
      return { n: d[0], sub: d[1], ic: TV_AIC[d[2]], pick: this.tvDevH[i], p: on ? "true" : "false", fg: U.row.fg[on ? 1 : 0], bg: U.row.bg[on ? 1 : 0], bd: U.row.bd[on ? 1 : 0], su: U.row.sub[on ? 1 : 0], dot: on ? U.row.dot : "transparent" };
    });
    o.tvDevN = TV_DEV[A.dev][0];
    o.tvDevS = TV_DEV[A.dev][1];
    o.tvDevIc = TV_AIC[TV_DEV[A.dev][2]];
    o.tvMasterN = A.mute ? "\u2014" : String(Math.round(A.master * 100));
    o.tvMasterDeg = "rotate(" + tvF(-135 + 270 * A.master) + "deg)";
    o.tvMasterArc = tvF(A.master * 100);
    o.tvMasterPct = Math.round(A.master * 100) + "%";
    o.tvMasterT = A.mute ? "Stumm" : Math.round(A.master * 100) + " %";
    o.tvMuteIc = A.mute ? TV_AIC.mute : TV_AIC.vol;
    o.tvMuteC = A.mute ? U.warn : U.tx;
    o.tvMuteP = A.mute ? "true" : "false";
    o.tvMuteX = A.mute ? "MM" : "OO";
    o.tvMasterKO = A.mute ? "0" : "1";
    o.tvMuteB = U.mb ? U.mb[A.mute ? 1 : 0] : U.track;
    o.tvMasterF = A.mute ? U.track : U.fill;
    o.tvOutLvl = tvF(music ? Math.min(100, A.cv.slice(0, 12).reduce((x, y) => x + y, 0) / 12 * 120) : 0) + "%";
    const env = (k) => Math.max(0, Math.sin(tt * (1.7 + k * 0.4) + k) * Math.sin(tt * (5.3 + k) + k * 2));
    const lv = [music ? A.cv.slice(0, 20).reduce((x, y) => x + y, 0) / 20 : 0, 0, env(2) > 0.35 ? env(2) * 0.8 : 0.02, 0.25 + 0.15 * Math.abs(Math.sin(tt * 3.1)), tt % 7 < 0.25 ? 0.6 : 0];
    o.tvApps = TV_APPS.map((ap, i) => {
      const m = A.am[i], tg = m ? 0 : lv[i] * A.vol[i] * (A.mute ? 0 : 1);
      A.al[i] += (tg - A.al[i]) * (tg > A.al[i] ? 0.5 : 0.12);
      return {
        n: ap[0],
        sub: ap[1],
        ic: TV_AIC[ap[3]],
        nr: String(i + 1),
        num: m ? "\u2014" : String(Math.round(A.vol[i] * 100)),
        db: m ? "stumm" : A.vol[i] > 0 ? (20 * Math.log10(A.vol[i])).toFixed(1).replace(".", ",") + " dB" : "\u2212\u221E",
        pct: Math.round(A.vol[i] * 100) + "%",
        vt: m ? "Stumm" : Math.round(A.vol[i] * 100) + " %",
        lvl: tvF(A.al[i] * 100) + "%",
        set: this.tvAppH[i],
        mute: this.tvAppMH[i],
        mic: m ? TV_AIC.mute : TV_AIC.vol,
        mc: m ? U.warn : U.dim,
        mp: m ? "true" : "false",
        mx: m ? "MM" : "OO",
        ko: m ? "0" : "1",
        col: m ? U.track : U.appc ? U.appc[i] : U.fill,
        mb: U.mb ? U.mb[m ? 1 : 0] : U.track,
        fill: m ? U.track : U.fill,
        fg: m ? U.dim : U.hi
      };
    });
    const open = !A.mm && (!A.ptt || A.talk), speech = (0.5 + 0.5 * Math.sin(tt * 1.3)) * Math.abs(Math.sin(tt * 8.7) * Math.sin(tt * 3.1 + 1)), noise = (A.ns ? 0.015 : 0.11) * (0.6 + 0.4 * Math.sin(tt * 23));
    const ml = open ? tvCl((speech * 0.9 + noise) * (0.4 + A.gain * 1.1), 0, 1) : 0;
    A.ml += (ml - A.ml) * (ml > A.ml ? 0.55 : 0.15);
    const M = U.meter, NS2 = M.n || 24, lit = Math.round(A.ml * NS2);
    o.tvMicSegs = Array.from({ length: NS2 }, (_, i) => ({ c: i < lit ? i >= NS2 * 0.85 ? M.c[3] : i >= NS2 * 0.65 ? M.c[2] : M.c[1] : M.c[0], tf: "rotate(" + tvF(-135 + i * 270 / (NS2 - 1)) + "deg)" }));
    o.tvMicPct = tvF(A.ml * 100) + "%";
    o.tvMicDeg = "rotate(" + tvF(-48 + 96 * Math.min(1, A.ml * 1.15)) + "deg)";
    o.tvMicN = String(Math.round(A.ml * 100));
    o.tvMicSY = "scaleY(" + tvF(0.3 + Math.min(1, A.ml * 1.2) * 0.85) + ")";
    o.tvMicDb = A.ml > 0.01 ? Math.round(20 * Math.log10(A.ml)) + " dB" : "\u2212\u221E dB";
    o.tvGainPct = Math.round(A.gain * 100) + "%";
    o.tvGainT = Math.round(A.gain * 100) + " %";
    o.tvMicSt = A.mm ? "Stumm" : A.ptt ? A.talk ? "Sendet" : "Hold the key" : "Offen";
    o.tvMicStC = A.mm ? U.warn : A.ptt && !A.talk ? U.dim : U.acc;
    const sw = (k, on) => {
      o["tvSw" + k + "B"] = U.sw.bg[on ? 1 : 0];
      o["tvSw" + k + "K"] = on ? U.sw.on : U.sw.off;
      o["tvSw" + k + "C"] = U.sw.knob[on ? 1 : 0];
      o["tvSw" + k + "T"] = on ? "An" : "Aus";
      o["tvSw" + k + "P"] = on ? "true" : "false";
      o["tvSw" + k + "X"] = on ? "x" : " ";
    };
    sw("Ns", A.ns);
    sw("Ptt", A.ptt);
    sw("Mm", A.mm);
    Object.assign(o, {
      tvDevHs: this.tvDevH,
      tvMasterH: this.tvMasterH,
      tvMuteH: this.tvMuteH,
      tvGainH: this.tvGainH,
      tvNsH: this.tvNsH,
      tvPttH: this.tvPttH,
      tvMicMH: this.tvMicMH,
      tvTalkD: this.tvTalkD,
      tvTalkU: this.tvTalkU,
      tvTalkBg: A.talk && A.ptt ? U.talk[1] : U.talk[0],
      tvTalkFg: A.talk && A.ptt ? U.talk[3] : U.talk[2],
      tvTalkO: A.ptt ? "1" : "0.45",
      tvTalkDis: A.ptt ? "false" : "true",
      tvTalkPE: A.ptt ? "auto" : "none",
      tvTalkL: A.ptt ? A.talk ? "Sendet \u2026" : "Hold to talk" : "Push-to-talk is off"
    });
    const Ebox = U.eq, curve = (vals, X, Y, W2, H2) => tvSmooth(vals.map((v, i) => [X + i * W2 / 9, Y + H2 / 2 - v / 12 * H2 / 2]));
    o.tvPre = TV_PRE.map((pr, i) => {
      const on = A.pre === i;
      return {
        n: pr[0],
        d: pr[1],
        pick: this.tvPreH[i],
        p: on ? "true" : "false",
        fg: U.pre.fg[on ? 1 : 0],
        bg: U.pre.bg[on ? 1 : 0],
        bd: U.pre.bd[on ? 1 : 0],
        su: U.pre.sub[on ? 1 : 0],
        cur: curve(pr[2], 4, 4, U.pre.mw - 8, U.pre.mh - 8),
        cc: U.pre.cc[on ? 1 : 0]
      };
    });
    o.tvPreN = TV_PRE[A.pre][0];
    o.tvPreD = TV_PRE[A.pre][1];
    o.tvPreDeg = "rotate(" + tvF(-215 + A.pre * 50) + "deg)";
    TV_PRE.forEach((_, i) => {
      o["tvPreH" + i] = this.tvPreH[i];
      o["tvPreC" + i] = U.pre.fg[A.pre === i ? 1 : 0];
      o["tvPreP" + i] = A.pre === i ? "true" : "false";
      o["tvPreB" + i] = U.pre.bd[A.pre === i ? 1 : 0];
      o["tvPreG" + i] = U.pre.bg[A.pre === i ? 1 : 0];
    });
    o.tvPreNr = String(A.pre + 1);
    o.tvEq = curve(pre, Ebox.x, Ebox.y, Ebox.w, Ebox.h);
    o.tvEqA = o.tvEq + "L" + (Ebox.x + Ebox.w) + " " + tvF(Ebox.y + Ebox.h / 2) + "L" + Ebox.x + " " + tvF(Ebox.y + Ebox.h / 2) + "Z";
    o.tvEqPts = pre.map((v, i) => ({ l: TV_BANDS[i], v: (v > 0 ? "+" : "") + v, box: "left: " + tvF(Ebox.x + i * Ebox.w / 9 - 18) + "px", dot: "left: " + tvF(Ebox.x + i * Ebox.w / 9 - 5) + "px; top: " + tvF(Ebox.y + Ebox.h / 2 - v / 12 * Ebox.h / 2 - 5) + "px" }));
    const idle = A.mute ? 1 : !T2.play ? 2 : 0;
    Object.assign(o, { tvAuIdle: idle ? "flex" : "none", tvAuIdleT: ["", "Output is muted", "Wiedergabe pausiert"][idle], tvAuIdleB: ["", "Ton einschalten", "Weiter abspielen"][idle], tvAuIdleH: idle === 1 ? this.tvMuteH : this.tvPlayH });
    o.tvAuMsg = A.msg && __performance.now() - A.msgT < 2200 ? A.msg : "";
    o.tvAuMsgO = o.tvAuMsg ? "1" : "0";
  }
  tvGameTick(T2, dt) {
    const G = T2.ga, t = __performance.now() / 1e3;
    if (G.start >= 0 && t - G.st0 > 1.6) {
      G.run = G.start;
      G.last = G.start;
      G.played[G.start] = 0;
      G.start = -1;
      G.shp = TV_GAMES[G.run][4].indexOf("Nativ") === 0 ? 1 : 0;
      G.ft = [];
    }
    if (G.run >= 0 && G.shp < 1) G.shp = Math.min(1, G.shp + dt / 6);
    G.gw += (G.gwT - G.gw) * (1 - Math.exp(-dt * (G.gwT ? 14 : 18)));
    if (Math.abs(G.gwT - G.gw) < 4e-3) G.gw = G.gwT;
    if (G.dl < 1 && !G.dlp) G.dl = Math.min(1, G.dl + TV_DL[3] / (TV_DL[2] * 1024) * dt);
    G.pads.forEach((p, i) => {
      if (!p.on) return;
      p.bat = p.ch ? Math.min(100, p.bat + dt / 20) : Math.max(3, p.bat - dt / 45);
    });
    if (G.run < 0) return;
    G.acc += dt;
    while (G.acc > 1 / 30) {
      G.acc -= 1 / 30;
      const g = TV_GAMES[G.run], f = [0.74, 0.9, 1][G.pp] * (G.gm ? 1.05 : 1) * (G.co ? 1.03 : 1) * (G.mh ? 0.99 : 1) * (G.shp < 1 ? 0.8 : 1);
      let ft = 1e3 / (g[6] * f) * (1 + 0.05 * Math.sin(t * 1.9) + 0.06 * (Math.random() - 0.5));
      if (Math.random() < (G.shp < 1 ? 0.09 : G.gm && G.co ? 6e-3 : 0.022)) ft *= 1.7 + Math.random();
      G.ft.push(ft);
      if (G.ft.length > 120) G.ft.shift();
    }
  }
  tvGaming(o, T2, U, tt, dt) {
    const G = T2.ga, run = G.run, gw = G.gw, e = gw * gw * (3 - 2 * gw), de = (d) => d === 0 ? "Heute" : d === 1 ? "Gestern" : "vor " + d + " Tagen";
    const maxPt = Math.max(...TV_GAMES.map((g2) => g2[3])), R2 = U.row;
    o.tvGames = TV_GAMES.map((g2, i) => {
      const r = run === i, s = G.start === i, k = r || s ? 1 : 0;
      return {
        n: g2[0],
        src: g2[1],
        last: de(G.played[i]),
        pt: g2[3] + " h",
        ptw: tvF(g2[3] / maxPt * 100) + "%",
        rt: g2[4],
        st: r ? "L\xE4uft" : s ? "Startet \u2026" : "",
        act: r ? "L\xE4uft" : s ? "Startet \u2026" : "Spielen",
        pick: this.tvGameH[i],
        p: r || s ? "true" : "false",
        gc: U.gc ? U.gc[i % U.gc.length] : "",
        fg: R2.fg[k],
        bg: R2.bg[k],
        bd: R2.bd[k],
        su: R2.sub[k],
        dot: r ? R2.dot : s ? R2.sub[1] : "transparent",
        ic: TV_GIC[r ? "play" : "play"]
      };
    });
    const g = run >= 0 ? TV_GAMES[run] : null, sg = G.start >= 0 ? TV_GAMES[G.start] : null;
    o.tvGRun = g ? g[0] : "";
    o.tvGRunSrc = g ? g[1] : "";
    o.tvGRunPt = g ? g[3] + " h gespielt" : "";
    o.tvGaIdle = g ? "none" : "flex";
    o.tvGaIdleT = sg ? sg[0] + " startet \u2026" : "Kein Spiel l\xE4uft";
    o.tvGaIdleB = sg ? "Bitte warten" : TV_GAMES[G.last][0] + " starten";
    o.tvGaIdleH = this.tvGLastH;
    o.tvGaIdleBo = sg ? "0.5" : "1";
    o.tvGStopH = this.tvGStopH;
    o.tvGRunD = g ? "flex" : "none";
    const F = G.ft, n = F.length, B = U.ft;
    if (g && n > 4) {
      const avg = F.reduce((a, b) => a + b, 0) / n, srt = F.slice().sort((a, b) => a - b), p99 = srt[Math.min(n - 1, Math.floor(n * 0.99))];
      o.tvFps = String(Math.round(1e3 / avg));
      o.tvLow = String(Math.round(1e3 / p99));
      o.tvFt = avg.toFixed(1).replace(".", ",") + " ms";
      const top = Math.max(25, 2.6 * 1e3 / g[6]), X = (i) => B.x + (i + 120 - n) / 119 * B.w, Y = (v) => B.y + B.h - Math.min(1, v / top) * B.h;
      let d = "";
      F.forEach((v, i) => {
        d += (i ? "L" : "M") + tvF(X(i)) + " " + tvF(Y(v));
      });
      o.tvFtL = d;
      o.tvFtA = d + "L" + tvF(X(n - 1)) + " " + (B.y + B.h) + "L" + tvF(X(0)) + " " + (B.y + B.h) + "Z";
      const y60 = Y(16.67);
      o.tvFt60 = "M" + B.x + " " + tvF(y60) + "H" + (B.x + B.w);
      o.tvFt60Y = tvF(y60 - 18) + "px";
      const nb = B.bars || 40;
      o.tvFtBars = Array.from({ length: nb }, (_, k) => {
        const v = F[Math.max(0, n - nb + k)] || 0;
        return { h: tvF(Math.min(1, v / top) * 100) + "%", c: v > 1.5 * avg ? U.spike : U.bar };
      });
      const SP = " \u2581\u2582\u2583\u2584\u2585\u2586\u2587\u2588";
      o.tvFtSp = F.slice(-48).map((v) => SP[Math.max(1, Math.min(8, Math.round(v / top * 8)))]).join("");
    } else {
      o.tvFps = "\u2014";
      o.tvLow = "\u2014";
      o.tvFt = "\u2014";
      o.tvFtL = "";
      o.tvFtA = "";
      o.tvFt60 = "";
      o.tvFt60Y = "-99px";
      o.tvFtBars = [];
      o.tvFtSp = "";
    }
    o.tvPrV = g ? g[4] : sg ? sg[4] : "\u2014";
    o.tvPrN = g && g[4].indexOf("Nativ") === 0 ? "true" : "false";
    const mb = g ? g[5] : 0;
    o.tvShader = g ? mb >= 1e3 ? (mb / 1024).toFixed(1).replace(".", ",") + " GB" : mb + " MB" : "\u2014";
    o.tvShPct = tvF((g ? G.shp : 0) * 100) + "%";
    o.tvShSt = !g ? "No game active" : G.shp < 1 ? "Preparing shaders, " + Math.round(G.shp * 100) + " %" : "Shader-Cache bereit";
    const dlg = TV_DL[2] * G.dl;
    o.tvDlN = TV_DL[0];
    o.tvDlK = TV_DL[1];
    o.tvDlPct = tvF(G.dl * 100) + "%";
    o.tvDlNr = Math.floor(G.dl * 100) + " %";
    o.tvDlT = dlg.toFixed(1).replace(".", ",") + " von " + String(TV_DL[2]).replace(".", ",") + " GB";
    o.tvDlS = G.dl >= 1 ? "Installiert" : G.dlp ? "Pausiert" : String(TV_DL[3]).replace(".", ",") + " MB/s, left " + Math.ceil((1 - G.dl) * TV_DL[2] * 1024 / TV_DL[3]) + " s";
    o.tvDlB = G.dl >= 1 ? "Fertig" : G.dlp ? "Fortsetzen" : "Pausieren";
    o.tvDlH = this.tvDlH;
    o.tvDlIc = TV_GIC[G.dlp ? "play" : "pause"];
    o.tvDlBo = G.dl >= 1 ? "0.45" : "1";
    const P = U.pad;
    o.tvPads = TV_PADS.map((d, i) => {
      const p = G.pads[i], b = Math.round(p.bat), low = p.on && b < 20;
      return {
        n: d[0],
        con: p.on ? p.ch ? d[1] + ", l\xE4dt" : d[1] : "Getrennt",
        bat: p.on ? b + " %" : "\u2014",
        batp: (p.on ? b : 0) + "%",
        ic: TV_GIC[d[3]],
        pick: this.tvPadH[i],
        p: p.on ? "true" : "false",
        fill: !p.on ? P.off : low ? P.low : p.ch ? P.ch : P.fill,
        fg: p.on ? P.fg[1] : P.fg[0],
        lab: (p.on ? "Trennen: " : "Verbinden: ") + d[0],
        lvl: Math.round((p.on ? b : 0) / 25),
        o2: p.on && b > 25 ? "1" : "0.2",
        o3: p.on && b > 50 ? "1" : "0.2",
        o4: p.on && b > 75 ? "1" : "0.2"
      };
    });
    const on = G.gm && G.co && G.pp === 2, sw = (k, v) => {
      o["tvSw" + k + "B"] = U.sw.bg[v ? 1 : 0];
      o["tvSw" + k + "K"] = v ? U.sw.on : U.sw.off;
      o["tvSw" + k + "C"] = U.sw.knob[v ? 1 : 0];
      o["tvSw" + k + "T"] = v ? "An" : "Aus";
      o["tvSw" + k + "P"] = v ? "true" : "false";
      o["tvSw" + k + "X"] = v ? "x" : " ";
    };
    sw("Gm", G.gm);
    sw("Mh", G.mh);
    sw("Co", G.co);
    sw("Gx", on);
    o.tvGmSt = on ? "Game mode on" : "Game mode off";
    o.tvGmStC = on ? U.acc : U.dim;
    o.tvGmOn = on ? "true" : "false";
    o.tvPp = TV_PP.map((l, k) => ({ l, pick: this.tvPpH[k], p: G.pp === k ? "true" : "false", fg: U.chip.fg[G.pp === k ? 1 : 0], bg: U.chip.bg[G.pp === k ? 1 : 0], bd: U.chip.bd[G.pp === k ? 1 : 0] }));
    o.tvPpN = TV_PP[G.pp];
    Object.assign(o, {
      tvGmH: this.tvGmH,
      tvMhH: this.tvMhH,
      tvCoH: this.tvCoH,
      tvGxH: this.tvGxH,
      tvGwOpenH: this.tvGwOpenH,
      tvGwCloseH: this.tvGwCloseH,
      tvGw: gw > 2e-3,
      tvGwS: "opacity: " + e.toFixed(3) + "; transform: translateY(" + ((1 - e) * 10).toFixed(2) + "px) scale(" + (0.96 + 0.04 * e).toFixed(4) + ")" + (e < 0.6 ? "; pointer-events: none" : ""),
      tvGwP: G.gwT ? "true" : "false"
    });
  }
  tvExtra(o, T2, H, day, dd) {
    const now = /* @__PURE__ */ new Date(), hSel = T2.h != null ? T2.h : dd === 0 ? now.getHours() : 14, all = [];
    for (let h = 0; h < 24; h++) all.push(tvHour(dd, h));
    const tx = (t) => 24 + (tvCl(t, -10, 20) + 10) / 30 * 372;
    o.tvRulB = "left: " + tvF(tx(day[2])) + "px; width: " + tvF(tx(day[1]) - tx(day[2])) + "px; transition: left 400ms ease, width 400ms ease";
    o.tvRulN = "left: " + tvF(tx(H.t)) + "px; transition: left 500ms cubic-bezier(.2, .8, .2, 1)";
    o.tvRulF = "left: " + tvF(tx(H.t - H.w / 12)) + "px; transition: left 500ms ease";
    o.tvWdRot = "transform: rotate(" + H.wd + "deg); transition: transform 700ms cubic-bezier(.2, .8, .2, 1)";
    const ds = all.map((x) => x.wd), dmn = Math.min.apply(null, ds), dmx = Math.max.apply(null, ds), R2 = 82, P = (a) => [110 + R2 * Math.cos((a - 90) * Math.PI / 180), 166 + R2 * Math.sin((a - 90) * Math.PI / 180)];
    {
      const a = P(dmn - 4), b = P(dmx + 4);
      o.tvGustArc = "M" + tvF(a[0]) + " " + tvF(a[1]) + "A" + R2 + " " + R2 + " 0 " + (dmx - dmn > 172 ? 1 : 0) + " 1 " + tvF(b[0]) + " " + tvF(b[1]);
    }
    const bf = +o.tvBft, BC = ["#3d59a1", "#3d59a1", "#3d59a1", "#7aa2f7", "#7aa2f7", "#7aa2f7", "#7dcfff", "#7dcfff", "#7dcfff", "#e6f4ff", "#e6f4ff", "#e6f4ff", "#e6f4ff"];
    o.tvBfC = {};
    for (let i = 0; i < 13; i++) o.tvBfC["c" + i] = i <= bf && bf > 0 ? "background: " + BC[i] : "box-shadow: inset 0 0 0 1px #3c4658";
    const ah = dd * 24 + hSel, ps = [];
    for (let k = -24; k <= 24; k++) ps.push(tvP(ah + k));
    const pmn = Math.floor(Math.min.apply(null, ps) - 1), pmx = Math.ceil(Math.max.apply(null, ps) + 1), bx = 232, bw = 210, by = 160, bh = 80, BY = (v) => by + bh - (v - pmn) / Math.max(1, pmx - pmn) * bh;
    const pt = (k) => tvF(bx + (k + 24) / 48 * bw) + " " + tvF(BY(ps[k + 24]));
    o.tvBaro = "M" + Array.from({ length: 25 }, (_, i) => pt(i - 24)).join("L");
    o.tvBaroF = "M" + Array.from({ length: 25 }, (_, i) => pt(i)).join("L");
    o.tvBaroY = tvF(BY(ps[24]));
    o.tvBaroHi = pmx + "";
    o.tvBaroLo = pmn + "";
    const gx = 56, gw = 608, X = (h) => gx + h * gw / 23, tds = all.map((x) => x.td);
    const lo = Math.floor(Math.min(Math.min.apply(null, all.map((x) => x.t)), Math.min.apply(null, tds))) - 1, hi = Math.ceil(Math.max.apply(null, all.map((x) => x.t))) + 1;
    const TY = (t) => 186 - (t - lo) / Math.max(1, hi - lo) * 114;
    o.tvTPath = "M" + all.map((x, h) => tvF(X(h)) + " " + tvF(TY(x.t))).join("L");
    o.tvDewPath = "M" + all.map((x, h) => tvF(X(h)) + " " + tvF(TY(x.td))).join("L");
    o.tvTPts = all.map((x, h) => tvR(X(h) - 1.5, TY(x.t) - 1.5, 3, 3)).join("");
    o.tvTsHi = hi + "\xB0";
    o.tvTsLo = lo + "\xB0";
    let im = 0;
    all.forEach((x, h) => {
      if (x.t > all[im].t) im = h;
    });
    o.tvTmaxPos = "left: " + tvF(tvCl(X(im), 126, 594)) + "px; top: " + tvF(Math.max(86, TY(all[im].t))) + "px";
    o.tvTmaxL = "max " + tvF(all[im].t).replace(".", ",") + "\xB0 \xB7 " + String(im).padStart(2, "0") + " Uhr";
    const mmx = Math.max(2, Math.ceil(Math.max.apply(null, all.map((x) => x.mm))));
    o.tvRainBar = all.map((x, h) => x.mm > 0 ? tvR(X(h) - 9, 248 - x.mm / mmx * 52, 18, x.mm / mmx * 52) : "").join("") || "M0 0";
    o.tvMmMax = mmx + " mm";
    o.tvRainPr = "M" + all.map((x, h) => tvF(X(h)) + " " + tvF(248 - x.r / 100 * 52)).join("L");
    o.tvClouds = all.map((x, h) => ({ st: "left: " + tvF(X(h) - gw / 46) + "px; width: " + tvF(gw / 23 - 2) + "px; opacity: " + (0.08 + x.cl * 0.62).toFixed(2) }));
    o.tvTcx = tvF(X(hSel));
    o.tvTcy = tvF(TY(all[hSel].t));
    const barb = (kt) => {
      let d = "M-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0M0 -1.5V-22", y = -22, k = Math.round(kt / 5) * 5;
      if (k < 3) return "M-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0";
      while (k >= 50) {
        d += "M0 " + y + "L8 " + (y + 2) + "L0 " + (y + 4) + "Z";
        y += 5;
        k -= 50;
      }
      while (k >= 10) {
        d += "M0 " + y + "L8 " + (y - 3);
        y += 3;
        k -= 10;
      }
      if (k >= 5) {
        const yy = y === -22 ? y + 4 : y;
        d += "M0 " + yy + "L4 " + (yy - 1.5);
      }
      return d;
    };
    o.tvBarbs = all.filter((x, h) => h % 2 === 0).map((x, k) => ({ d: barb(x.w / 1.852), st: "transform: translate(" + tvF(X(k * 2)) + "px, 278px) rotate(" + x.wd + "deg); transition: transform 500ms ease" }));
    const lows = TV_WX.tage.map((x) => x[2]), highs = TV_WX.tage.map((x) => x[1]), mn = Math.min.apply(null, lows), mx = Math.max.apply(null, highs);
    (o.tvDays || []).forEach((x, d) => {
      let s = 0;
      for (let h = 0; h < 24; h++) s += tvHour(d, h).mm;
      x.mm = s > 0.05 ? tvF(s).replace(".", ",") + " mm" : "none";
      x.now = d === 0 ? "left: " + tvF(tvCl((tvHour(0, now.getHours()).t - mn) / (mx - mn), 0, 1) * 100) + "%" : "display: none";
    });
    const up = day[10] / 1440 * 100, dn = day[11] / 1440 * 100, tw = 35 / 1440 * 100, seg = (a, b, c, op) => ({ st: "left: " + tvF(a) + "%; width: " + tvF(b - a) + "%; background: " + c + "; opacity: " + op });
    o.tvDl = [seg(0, up - tw, "#1c2d48", 1), seg(up - tw, up, "#3d59a1", 1), seg(up, dn, "#7dcfff", 0.75), seg(dn, dn + tw, "#3d59a1", 1), seg(dn + tw, 100, "#1c2d48", 1)];
    o.tvDlNow = "left: " + tvF(18 + 290 * (dd === 0 && T2.h == null ? now.getHours() + now.getMinutes() / 60 : hSel) / 24) + "px; transition: left 400ms ease";
  }
  // ---- tv:ende
  // bar at the top: active tab opaque in the accent color, time small below it
  // ---- wg:start  (widgets · GENERATED from _quellen/tabs/wg.js)
  // ---- Widgets: state, controls (all buttons stop the event so no window opens)
  wgInit() {
    const st = (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
    };
    const H = (f) => (e) => {
      st(e);
      f();
    };
    const n = /* @__PURE__ */ new Date();
    this.wg = {
      t: 0,
      last: __performance.now(),
      mon: 0,
      sel: n.getDate(),
      al: [true, true, false, false],
      snz: 1,
      tm: { run: false, left: 1500, len: 1500, ph: 0, n: 1, pre: 0 },
      city: 1,
      todo: [true, false, false, true, false, false],
      hide: false,
      clip: -1,
      clipT: -9,
      leer: false,
      shot: -1,
      shotT: -9,
      rec: false,
      recT: 0,
      delay: 0,
      col: 0,
      fmt: 0,
      hist: [0, 3, 1],
      net: 0,
      netT: -9,
      vpn: [false, false],
      bt: [true, true, false, false, true],
      scan: -9,
      pSel: 0,
      pP: false,
      pt: 0,
      ph: WG_PING.map((p, i) => Array.from({ length: 60 }, (_, j) => p[1] * (1 + 0.3 * DN(200 + i, j * 0.4)))),
      dl: [false, false, true, false],
      dlx: [false, false, false, false],
      dlp: WG_DL.map((d) => d[2]),
      prof: 1,
      chg: true,
      mnt: [true, true, true, false],
      svc: [true, true, false, true, true, false],
      mel: [true, true, true, true, true, true],
      dnd: false
    };
    const w = this.wg, tg = (a, i) => H(() => {
      a[i] = !a[i];
    });
    const N = (k) => Array.from({ length: k }, (_, i) => i);
    this.wgH = {
      mon: [-1, 1].map((d) => H(() => {
        w.mon += d;
        w.sel = 1;
      })),
      heute: H(() => {
        w.mon = 0;
        w.sel = (/* @__PURE__ */ new Date()).getDate();
      }),
      day: N(42).map((i) => H(() => {
        const c = this.wgCal();
        if (c.cells[i].cur) w.sel = c.cells[i].d;
        else {
          w.mon += i < 7 ? -1 : 1;
          w.sel = c.cells[i].d;
        }
      })),
      al: N(4).map((i) => tg(w.al, i)),
      snz: N(3).map((i) => H(() => {
        w.snz = i;
      })),
      tmGo: H(() => {
        w.tm.run = !w.tm.run;
      }),
      tmReset: H(() => {
        w.tm.run = false;
        w.tm.ph = 0;
        w.tm.len = WG_PRE[w.tm.pre][0] * 60;
        w.tm.left = w.tm.len;
      }),
      tmPre: N(3).map((i) => H(() => {
        w.tm.pre = i;
        w.tm.ph = 0;
        w.tm.len = WG_PRE[i][0] * 60;
        w.tm.left = w.tm.len;
        w.tm.run = false;
      })),
      city: N(6).map((i) => H(() => {
        w.city = i;
      })),
      todo: N(6).map((i) => tg(w.todo, i)),
      hide: H(() => {
        w.hide = !w.hide;
      }),
      todoAll: H(() => {
        const all = w.todo.every((v) => v);
        w.todo.fill(!all);
      }),
      clip: N(8).map((i) => H(() => {
        w.clip = i;
        w.clipT = w.t;
      })),
      leer: H(() => {
        w.leer = !w.leer;
        w.clip = -1;
      }),
      shot: N(3).map((i) => H(() => {
        w.shot = i;
        w.shotT = w.t + [0, 3, 10][w.delay];
      })),
      rec: H(() => {
        w.rec = !w.rec;
        w.recT = w.t;
      }),
      delay: N(3).map((i) => H(() => {
        w.delay = i;
      })),
      col: N(20).map((i) => H(() => {
        w.col = i;
        w.hist = [i].concat(w.hist.filter((v) => v !== i)).slice(0, 5);
      })),
      fmt: N(3).map((i) => H(() => {
        w.fmt = i;
      })),
      net: N(5).map((i) => H(() => {
        if (w.net !== i) {
          w.net = i;
          w.netT = w.t;
        }
      })),
      netNext: H(() => {
        w.net = (w.net + 1) % WG_NET.length;
        w.netT = w.t;
      }),
      vpn: N(2).map((i) => tg(w.vpn, i)),
      bt: N(5).map((i) => tg(w.bt, i)),
      scan: H(() => {
        w.scan = w.t;
      }),
      ping: N(3).map((i) => H(() => {
        w.pSel = i;
      })),
      pNext: H(() => {
        w.pSel = (w.pSel + 1) % 3;
      }),
      pP: H(() => {
        w.pP = !w.pP;
      }),
      dl: N(4).map((i) => tg(w.dl, i)),
      dlx: N(4).map((i) => tg(w.dlx, i)),
      prof: N(3).map((i) => H(() => {
        w.prof = i;
      })),
      chg: H(() => {
        w.chg = !w.chg;
      }),
      mnt: N(4).map((i) => tg(w.mnt, i)),
      svc: N(6).map((i) => tg(w.svc, i)),
      mel: N(6).map((i) => H(() => {
        w.mel[i] = false;
      })),
      melAll: H(() => {
        const any = w.mel.some((v) => v);
        w.mel.fill(!any);
      }),
      dnd: H(() => {
        w.dnd = !w.dnd;
      })
    };
  }
  wgCal() {
    const w = this.wg, n = /* @__PURE__ */ new Date(), first = new Date(n.getFullYear(), n.getMonth() + w.mon, 1), y = first.getFullYear(), m = first.getMonth();
    const days = new Date(y, m + 1, 0).getDate(), lead = (first.getDay() + 6) % 7, prev = new Date(y, m, 0).getDate(), cells = [];
    for (let i = 0; i < 42; i++) {
      const d = i - lead + 1;
      cells.push(d < 1 ? { d: prev + d, cur: false } : d > days ? { d: d - days, cur: false } : { d, cur: true });
    }
    if (w.sel > days) w.sel = days;
    return { y, m, days, cells, today: w.mon === 0 ? n.getDate() : -1 };
  }
  wgEv(y, m, d) {
    const c = [0, 1, 2, 0, 1][(d * 7 + m * 3) % 5], o = [];
    for (let j = 0; j < c; j++) o.push(WG_EV[(d + j * 3 + m) % WG_EV.length]);
    return o.sort((a, b) => a[0] < b[0] ? -1 : 1);
  }
  wgNext() {
    const w = this.wg, n = /* @__PURE__ */ new Date();
    let best = null;
    WG_ALARM.forEach((a, i) => {
      if (!w.al[i]) return;
      const [hh, mm] = a[0].split(":").map(Number);
      for (let k = 0; k < 8; k++) {
        const d = new Date(n.getFullYear(), n.getMonth(), n.getDate() + k, hh, mm);
        if (d > n && a[2].includes(d.getDay())) {
          if (!best || d < best.d) best = { d, i };
          break;
        }
      }
    });
    if (!best) return { t: "--:--", s: "no alarm set", i: -1 };
    const min = Math.round((best.d - n) / 6e4);
    return { t: WG_ALARM[best.i][0], s: WG_ALARM[best.i][1] + " \xB7 in " + Math.floor(min / 60) + " h " + min % 60 + " min", i: best.i };
  }
  wgCity(i) {
    const n = /* @__PURE__ */ new Date(), h = (n.getUTCHours() + WG_CITY[i][1] + 24) % 24, m = n.getUTCMinutes();
    return { t: wgHM(h, m), h, day: h >= 7 && h < 19, off: WG_CITY[i][1] - WG_CITY[0][1] };
  }
  wgCols() {
    return [...new Set(Object.values(DSK.c).filter((v) => /^#[0-9a-f]{6}$/i.test(v)))].slice(0, 20);
  }
  wgColTxt(h, f) {
    const r = wgRgb(h), s = wgHsl(h);
    return f === 1 ? "rgb(" + r.join(", ") + ")" : f === 2 ? "hsl(" + s[0] + ", " + s[1] + "%, " + s[2] + "%)" : h.toUpperCase();
  }
  wgAkku() {
    const w = this.wg, rate = WG_PROF[w.prof][2], lvl = dcl(76 - w.t / 60 * rate, 5, 100);
    return { lvl, left: lvl / (12 * rate) * 60, rate };
  }
  // button (on = pressed; undefined = action button without state); row = transparent button under texts
  wgB(L, x, y, w, h, l, on, a, p, ex) {
    const s = p === true, c = DSK.c;
    const b = Object.assign({ x, y, w, h, l, on, a: a || l, bg: s ? c.sel : c.btn, bd: s ? c.acc : c.line2, fg: s ? c.hi : c.tx }, ex || {});
    if (p === void 0) L.ba.push(b);
    else {
      b.p = s ? "true" : "false";
      L.bt.push(b);
    }
  }
  wgRow(L, x, y, w, h, on, a, p) {
    const c = DSK.c, s = p === true;
    this.wgB(L, x, y, w, h, "", on, a, p, { bg: s && !L.win ? c.sel : "transparent", bd: s ? c.acc : "transparent" });
  }
  wgVals() {
    const w = this.wg, now = __performance.now(), dt = Math.min(0.25, Math.max(0, (now - w.last) / 1e3));
    w.last = now;
    w.t += dt;
    if (w.tm.run) {
      w.tm.left -= dt;
      if (w.tm.left <= 0) {
        w.tm.ph = 1 - w.tm.ph;
        if (w.tm.ph === 0) w.tm.n = w.tm.n % 4 + 1;
        w.tm.len = WG_PRE[w.tm.pre][w.tm.ph] * 60;
        w.tm.left = w.tm.len;
      }
    }
    if (!w.pP && (w.pt += dt) > 0.4) {
      w.pt = 0;
      WG_PING.forEach((p, i) => {
        const h = w.ph[i];
        h.push(p[1] * (1 + 0.32 * DN(200 + i, w.t * 1.7)) + (dH(Math.floor(w.t * 2.5) + i * 77) > 0.94 ? p[1] * 1.8 : 0));
        if (h.length > 60) h.shift();
      });
    }
    WG_DL.forEach((d, i) => {
      if (!w.dl[i] && !w.dlx[i]) w.dlp[i] = (w.dlp[i] + dt * d[1] / 900) % 1;
    });
    const o = {}, c = DSK.c, F = DSK.f;
    WG_KEYS.forEach((k) => {
      const L = { A: "", B: "", C: "", D: "", E: "", G: "", Ln: "", N: "", tx: [], bt: [], ba: [] };
      this.wgTile(k, L, w, c, F);
      o["wgA_" + k] = L.A;
      o["wgB_" + k] = L.B;
      o["wgC_" + k] = L.C;
      o["wgD_" + k] = L.D;
      o["wgE_" + k] = L.E;
      o["wgG_" + k] = L.G;
      o["wgL_" + k] = L.Ln;
      o["wgN_" + k] = L.N;
      o["wgTx_" + k] = L.tx;
      o["wgBt_" + k] = L.bt;
      o["wgBa_" + k] = L.ba;
    });
    o.wgWOn = this.dw && this.dw.id !== null && WG_SET.has(this.dw.id);
    if (!o.wgWOn) {
      o.wgWT = [];
      o.wgWA = [];
      o.wgBig = "";
      o.wgSub = "";
    }
    return o;
  }
  // Kachel 192×152, Inhalt etwa x 14…178, y 36…140
  wgTile(k, L, w, c, F) {
    const R2 = (x, y, wd, t, a, col, f, h) => L.tx.push({ x: q1(x), y: q1(y), w: q1(wd), h: h || 14, t, a: a || "left", c: col || c.tx, f: f || F.txt });
    const H = this.wgH;
    if (k === "kal") {
      const cal = this.wgCal();
      R2(14, 36, 112, WG_MON[cal.m] + " " + cal.y, "left", c.hi, F.lab);
      this.wgB(L, 130, 34, 22, 17, "\u2039", H.mon[0], "Previous month");
      this.wgB(L, 156, 34, 22, 17, "\u203A", H.mon[1], "Next month");
      ["M", "D", "M", "D", "F", "S", "S"].forEach((d, i) => R2(14 + i * 23.4, 55, 23.4, d, "center", c.dim, F.lab));
      cal.cells.forEach((q, i) => {
        const x = 14 + i % 7 * 23.4, y = 69 + Math.floor(i / 7) * 12.2, td = q.cur && q.d === cal.today, se = q.cur && q.d === w.sel;
        this.wgB(
          L,
          q1(x + 1),
          q1(y),
          21.4,
          12,
          String(q.d),
          H.day[i],
          q.d + ". " + (q.cur ? WG_MON[cal.m] : "other month"),
          void 0,
          { bg: td ? c.sel : "transparent", bd: se ? c.acc : "transparent", fg: td || se ? c.hi : q.cur ? c.tx : c.dim, cls: "wgd" }
        );
      });
    } else if (k === "weck") {
      const nx = this.wgNext();
      R2(14, 38, 164, nx.t, "left", c.hi, F.n22, 26);
      R2(14, 66, 164, nx.s, "left", c.dim);
      [0, 1].forEach((i) => {
        const y = 88 + i * 26, on = w.al[i];
        R2(14, y + 3, 64, WG_ALARM[i][0], "left", on ? c.tx : c.dim, F.n14, 16);
        R2(80, y + 4, 48, WG_ALARM[i][1], "left", c.dim);
        this.wgB(L, 132, y, 46, 22, on ? "AN" : "AUS", H.al[i], "Wecker " + WG_ALARM[i][0], on);
      });
    } else if (k === "timer") {
      const tm = w.tm, fr = tm.left / tm.len, r = ringP(52, 88, 30, 38, -Math.PI / 2, Math.PI * 1.5, fr, 36);
      if (tm.ph) L.D += r[0];
      else L.C += r[0];
      L.A += r[1];
      R2(22, 81, 60, wgMS(tm.left), "center", c.hi, F.n14, 16);
      R2(100, 38, 78, tm.ph ? "PAUSE" : "FOKUS", "left", tm.ph ? c.acc2 : c.acc, F.lab);
      R2(100, 54, 78, "Runde " + tm.n + " / 4", "left", c.dim);
      this.wgB(L, 100, 78, 78, 24, tm.run ? "PAUSE" : "START", H.tmGo, tm.run ? "Timer anhalten" : "Timer starten", tm.run);
      this.wgB(L, 100, 108, 78, 24, "RESET", H.tmReset, "Reset timer");
    } else if (k === "welt") {
      [1, 2, 4].forEach((ci, j) => {
        const y = 36 + j * 35, q = this.wgCity(ci), s = w.city === ci;
        this.wgRow(L, 14, y, 164, 32, H.city[ci], "Weltuhr " + WG_CITY[ci][0], s);
        R2(22, y + 3, 90, WG_CITY[ci][0], "left", c.tx, F.lab);
        R2(22, y + 16, 90, (q.off >= 0 ? "+" : "") + q.off + " h \xB7 " + (q.day ? "Tag" : "Nacht"), "left", c.dim);
        R2(100, y + 8, 70, q.t, "right", c.hi, F.n14, 16);
        if (q.day) L.C += dCirc(172, y + 6, 2.5);
        else L.D += dCirc(172, y + 6, 2.5);
      });
    } else if (k === "todo") {
      const done = w.todo.filter((v) => v).length;
      R2(14, 36, 100, "Heute", "left", c.dim, F.lab);
      R2(116, 36, 62, done + " / " + w.todo.length, "right", c.acc, F.lab);
      const ids = [0, 1, 2, 3, 4, 5].filter((i) => !(w.hide && w.todo[i])).slice(0, 4);
      ids.forEach((i, j) => {
        const y = 54 + j * 21, on = w.todo[i];
        this.wgRow(L, 14, y, 164, 19, H.todo[i], "Aufgabe " + WG_TODO[i], on);
        L.G += dr(20.5, y + 5.5, 8, 8);
        if (on) L.C += dr(22.5, y + 7.5, 4, 4);
        R2(36, y + 3, 138, WG_TODO[i], "left", on ? c.dim : c.tx);
      });
      if (!ids.length) R2(14, 60, 164, "Alles erledigt", "left", c.acc);
    } else if (k === "clip") {
      R2(14, 36, 90, "Verlauf", "left", c.dim, F.lab);
      R2(104, 36, 74, w.leer ? "leer" : WG_CLIP.length + " Eintr\xE4ge", "right", c.dim, F.lab);
      if (w.leer) R2(14, 70, 164, "Nichts kopiert", "left", c.dim);
      else [0, 1, 2].forEach((i) => {
        const y = 54 + i * 29, ok = w.clip === i && w.t - w.clipT < 1.5;
        this.wgRow(L, 14, y, 164, 26, H.clip[i], "Kopieren: " + WG_CLIP[i][1], w.clip === i);
        R2(20, y + 6, 36, WG_CLIP[i][0], "left", c.acc2, F.lab);
        R2(58, y + 6, 114, ok ? "kopiert \u2713" : WG_CLIP[i][1], "left", ok ? c.acc : c.tx);
      });
    } else if (k === "shot") {
      [0, 1, 2].forEach((i) => {
        const x = 14 + i % 2 * 84, y = 38 + Math.floor(i / 2) * 50, wait = w.shot === i && w.shotT > w.t, ok = w.shot === i && w.t - w.shotT < 1.5 && w.t >= w.shotT;
        this.wgB(L, x, y, 80, 44, wait ? "IN " + Math.ceil(w.shotT - w.t) + " S" : ok ? "FERTIG" : WG_SHOT[i][0], H.shot[i], "Aufnahme " + WG_SHOT[i][1]);
      });
      this.wgB(L, 98, 88, 80, 44, w.rec ? "\u25CF " + wgMS(w.t - w.recT) : "VIDEO", H.rec, w.rec ? "Videoaufnahme beenden" : "Videoaufnahme starten", w.rec, w.rec ? { fg: c.hi, bd: c.warn } : {});
    } else if (k === "farbe") {
      const cols = this.wgCols();
      cols.slice(0, 10).forEach((h2, i) => this.wgB(L, 14 + i % 5 * 33.5, 37 + Math.floor(i / 5) * 33, 30, 29, "", H.col[i], "Color " + h2.toUpperCase(), w.col === i, { bg: h2, bd: w.col === i ? c.hi : c.line2 }));
      const h = cols[w.col] || cols[0];
      R2(14, 106, 164, this.wgColTxt(h, w.fmt), "left", c.hi, F.n14, 16);
      R2(14, 125, 164, "RGB " + wgRgb(h).join(" "), "left", c.dim);
    } else if (k === "wlan") {
      const n = WG_NET[w.net], con = w.t - w.netT < 1.2, b = wgBarsOn(con ? 0 : n[2], 150, 36, 28, 16);
      L.C += b[0];
      L.A += b[1];
      R2(14, 36, 130, n[0], "left", c.hi, F.lab);
      R2(14, 53, 164, con ? "verbinde \u2026" : n[1] + " \xB7 " + (w.vpn[0] || w.vpn[1] ? "VPN active" : n[3]), "left", con ? c.acc : c.dim);
      L.B += dBars(14, 98, 3, 5, dHist((tt) => 0.35 + 0.3 * DN(220, tt) + 0.2 * DN(221, tt * 3), w.t, 33, 0.25), 26);
      this.wgB(L, 14, 108, 80, 26, "VPN", H.vpn[0], "VPN " + WG_VPN[0][0], w.vpn[0]);
      this.wgB(L, 98, 108, 80, 26, "WECHSELN", H.netNext, "Next network");
    } else if (k === "bt") {
      [0, 1, 2].forEach((i) => {
        const y = 36 + i * 35, on = w.bt[i], bb = barH(14, y + 19, 76, 6, 10, on ? WG_BT[i][1] / 100 : 0);
        R2(14, y + 2, 112, WG_BT[i][0], "left", on ? c.tx : c.dim, F.lab);
        L.C += bb[0];
        L.A += bb[1];
        R2(92, y + 15, 36, on ? WG_BT[i][1] + "%" : "\u2013", "right", c.dim);
        this.wgB(L, 132, y + 4, 46, 24, on ? "AN" : "AUS", H.bt[i], "Bluetooth " + WG_BT[i][0], on);
      });
    } else if (k === "ping") {
      const p = WG_PING[w.pSel], h = w.ph[w.pSel], cur = h[h.length - 1], mx = Math.max(...h) * 1.15, avg = h.reduce((a, b) => a + b, 0) / h.length;
      R2(14, 36, 100, p[0], "left", c.dim, F.lab);
      R2(14, 52, 100, Math.round(cur) + " ms", "left", c.hi, F.n22, 26);
      R2(100, 58, 78, "\xD8 " + Math.round(avg) + " ms", "right", c.dim);
      this.wgB(L, 118, 34, 60, 19, "ZIEL \u203A", H.pNext, "Next target");
      L.G += "M14 136.5H178M14 104.5H178";
      L.Ln += wgLine(h.slice(-40), 14, 84, 164, 52, mx);
    } else if (k === "dl") {
      const ids = [0, 1, 2, 3].filter((i) => !w.dlx[i]).slice(0, 2);
      ids.forEach((i, j) => {
        const y = 36 + j * 51, pz = w.dl[i], bb = barH(14, y + 18, 112, 7, 16, w.dlp[i]);
        R2(14, y, 164, WG_DL[i][0], "left", c.tx, F.lab);
        if (pz) L.B += bb[0];
        else L.C += bb[0];
        L.A += bb[1];
        R2(14, y + 29, 116, (pz ? "pausiert" : PHF(WG_DL[i][1] * (0.9 + 0.2 * DN(240 + i, w.t)), 1) + " MB/s") + " \xB7 " + Math.round(w.dlp[i] * 100) + "%", "left", c.dim);
        this.wgB(L, 132, y + 14, 46, 24, pz ? "LOS" : "PAUSE", H.dl[i], (pz ? "Fortsetzen: " : "Anhalten: ") + WG_DL[i][0], pz);
      });
      if (!ids.length) R2(14, 60, 164, "Keine Downloads", "left", c.dim);
    } else if (k === "akku") {
      const a = this.wgAkku(), bb = barH(126, 41, 44, 16, 6, a.lvl / 100);
      L.G += dr(122.5, 37.5, 50, 23) + dr(172.5, 44.5, 4, 9);
      a.lvl < 20 ? L.E += bb[0] : L.C += bb[0];
      L.A += bb[1];
      R2(14, 38, 104, Math.round(a.lvl) + " %", "left", c.hi, F.n22, 26);
      R2(14, 66, 164, "noch " + Math.floor(a.left / 60) + " h " + Math.round(a.left % 60) + " min", "left", c.dim);
      WG_PROF.forEach((p, i) => this.wgB(L, 14 + i * 56, 88, 52, 24, p[0], H.prof[i], "Energieprofil " + p[1], w.prof === i));
      R2(14, 122, 164, PHF(9.8 * a.rate, 1) + " W \xB7 " + WG_PROF[w.prof][1], "left", c.dim);
    } else if (k === "lw") {
      [0, 1, 2].forEach((i) => {
        const y = 36 + i * 35, m = w.mnt[i], d = WG_LW[i], bb = barH(14, y + 18, 164, 6, 24, m ? d[2] : 0);
        if (i > 0) this.wgRow(L, 12, y - 2, 168, 32, H.mnt[i], (m ? "Aush\xE4ngen: " : "Einh\xE4ngen: ") + d[0], m);
        R2(14, y + 1, 84, d[0], "left", m ? c.tx : c.dim, F.lab);
        R2(96, y + 1, 82, m ? Math.round(d[2] * 100) + " % \xB7 " + (d[3] >= 1e3 ? d[3] / 1e3 + " TB" : d[3] + " GB") : "ausgeh\xE4ngt", "right", c.dim);
        m && d[2] > 0.85 ? L.E += bb[0] : L.C += bb[0];
        L.A += bb[1];
      });
    } else if (k === "dienst") {
      [0, 1, 2, 3].forEach((i) => {
        const y = 36 + i * 26, on = w.svc[i];
        if (on) L.C += dCirc(19, y + 11, 3.5);
        else L.E += dCirc(19, y + 11, 3.5);
        R2(28, y + 4, 100, WG_SVC[i][0], "left", on ? c.tx : c.dim, F.lab);
        this.wgB(L, 132, y, 46, 22, on ? "AN" : "AUS", H.svc[i], "Dienst " + WG_SVC[i][0], on);
      });
    } else if (k === "mel") {
      const ids = [0, 1, 2, 3, 4, 5].filter((i) => w.mel[i]);
      R2(14, 36, 100, ids.length + " neu", "left", c.dim, F.lab);
      this.wgB(L, 118, 33, 60, 19, "RUHE", H.dnd, "Nicht st\xF6ren", w.dnd);
      ids.slice(0, 3).forEach((i, j) => {
        const y = 57 + j * 28;
        R2(14, y, 140, WG_MEL[i][0], "left", w.dnd ? c.dim : c.acc, F.lab);
        R2(14, y + 13, 140, WG_MEL[i][1], "left", c.tx);
        this.wgB(L, 156, y + 3, 22, 22, "\xD7", H.mel[i], "Mitteilung schlie\xDFen: " + WG_MEL[i][0]);
      });
      if (!ids.length) R2(14, 70, 164, "Alles gelesen", "left", c.acc);
    }
  }
  // Window (body 430×800): sections, rows and surfaces in the theme's style, plus buttons (wgWT/wgWA)
  wgWin(k, D, t) {
    const w = this.wg, c = DSK.c, F = DSK.f, H = this.wgH, W = { o: {}, sec: [], rows: [], A: "", B: "", C: "", D: "", E: "", G: "", L: "", N: "", R: "" };
    const L = { bt: [], ba: [], win: true }, R2 = (x, y, wd, tx, a, col, f) => W.rows.push([x, y, wd, tx, a || "left", col || c.tx, f]);
    const P = (x, y, wd, a, b, col) => {
      R2(x, y, wd, a, "left", c.dim, F.lab);
      R2(x, y, wd, b, "right", col || c.tx);
    };
    const S = (x, y, wd, h, l) => W.sec.push([x, y, wd, h, l]), o = W.o;
    if (k === "kal") {
      const cal = this.wgCal(), sd = new Date(cal.y, cal.m, w.sel), ev = this.wgEv(cal.y, cal.m, w.sel);
      o.wgBig = WG_WD[sd.getDay()] + " " + w.sel + ". " + WG_MON[cal.m];
      o.wgSub = (ev.length ? ev.length + (ev.length > 1 ? " Termine" : " Termin") : "Keine Termine") + " \xB7 KW " + wgKW(sd);
      S(10, 160, 410, 330, WG_MON[cal.m].toUpperCase() + " " + cal.y);
      ["MO", "DI", "MI", "DO", "FR", "SA", "SO"].forEach((d, i) => R2(22 + i * 56, 178, 54, d, "center", c.dim, F.lab));
      cal.cells.forEach((q, i) => {
        const x = 22 + i % 7 * 56, y = 198 + Math.floor(i / 7) * 46, td = q.cur && q.d === cal.today, se = q.cur && q.d === w.sel;
        this.wgB(L, x, y, 52, 40, String(q.d), H.day[i], q.d + ". " + (q.cur ? WG_MON[cal.m] : "other month"), void 0, { bg: td ? c.sel : "transparent", bd: se ? c.acc : td ? c.line2 : "transparent", fg: td || se ? c.hi : q.cur ? c.tx : c.dim });
        if (q.cur && this.wgEv(cal.y, cal.m, q.d).length) W.C += dCirc(x + 26, y + 33, 2);
      });
      this.wgB(L, 10, 506, 130, 34, "\u2039 MONAT", H.mon[0], "Previous month");
      this.wgB(L, 150, 506, 130, 34, "HEUTE", H.heute, "Go to today");
      this.wgB(L, 290, 506, 130, 34, "MONAT \u203A", H.mon[1], "Next month");
      S(10, 566, 410, 210, "TERMINE");
      if (!ev.length) R2(24, 590, 380, "No events on this day", "left", c.dim);
      ev.forEach((e, i) => {
        R2(24, 590 + i * 40, 80, e[0], "left", c.acc, F.n14);
        R2(110, 590 + i * 40, 296, e[1], "left", c.tx);
        W.G += "M24 " + (614.5 + i * 40) + "H406";
      });
    } else if (k === "weck") {
      const nx = this.wgNext();
      o.wgBig = nx.t;
      o.wgSub = nx.s;
      S(10, 160, 410, 270, "WECKZEITEN");
      WG_ALARM.forEach((a, i) => {
        const y = 180 + i * 60, on = w.al[i];
        R2(24, y + 6, 100, a[0], "left", on ? c.hi : c.dim, F.n14);
        R2(24, y + 26, 200, a[1] + (i === nx.i ? " \xB7 als N\xE4chstes" : ""), "left", i === nx.i ? c.acc : c.dim);
        this.wgB(L, 320, y + 6, 90, 34, on ? "AN" : "AUS", H.al[i], "Wecker " + a[0], on);
        if (i < 3) W.G += "M24 " + (y + 54.5) + "H406";
      });
      S(10, 452, 410, 120, "SCHLUMMERN");
      ["5 MIN", "9 MIN", "15 MIN"].forEach((l, i) => this.wgB(L, 22 + i * 132, 478, 122, 36, l, H.snz[i], "Schlummern " + l, w.snz === i));
      R2(24, 530, 380, "Sound: sunrise \xB7 gets louder over 60 s", "left", c.dim);
      S(10, 594, 410, 182, "WOCHE");
      ["MO", "DI", "MI", "DO", "FR", "SA", "SO"].forEach((d, i) => {
        const wd = (i + 1) % 7, n = WG_ALARM.filter((a, j) => w.al[j] && a[2].includes(wd)).length;
        R2(24 + i * 55, 744, 50, d, "center", c.dim, F.lab);
        W.A += dr(34 + i * 55, 624, 30, 110);
        if (n) W.C += dr(34 + i * 55, 734 - 50 * n, 30, 50 * n);
      });
    } else if (k === "timer") {
      const tm = w.tm, r = ringP(215, 320, 104, 124, -Math.PI / 2, Math.PI * 1.5, tm.left / tm.len, 90);
      o.wgBig = wgMS(tm.left);
      o.wgSub = (tm.ph ? "PAUSE" : "FOKUS") + " \xB7 Runde " + tm.n + " von 4";
      S(10, 160, 410, 330, "PHASE");
      if (tm.ph) W.D += r[0];
      else W.C += r[0];
      W.A += r[1];
      R2(115, 300, 200, tm.ph ? "Pause" : "Fokus", "center", tm.ph ? c.acc2 : c.acc, F.n14);
      R2(115, 324, 200, WG_PRE[tm.pre][0] + " / " + WG_PRE[tm.pre][1] + " min", "center", c.dim);
      this.wgB(L, 10, 506, 200, 36, tm.run ? "PAUSE" : "START", H.tmGo, tm.run ? "Timer anhalten" : "Timer starten", tm.run);
      this.wgB(L, 220, 506, 200, 36, "ZUR\xDCCKSETZEN", H.tmReset, "Reset timer");
      S(10, 566, 410, 90, "VORLAGEN");
      WG_PRE.forEach((p, i) => this.wgB(L, 22 + i * 132, 590, 122, 36, p[0] + " / " + p[1], H.tmPre[i], "Vorlage " + p[0] + " Minuten Fokus, " + p[1] + " Minuten Pause", tm.pre === i));
      S(10, 676, 410, 100, "HEUTE");
      W.B += dBars(24, 762, 10, 14, Array.from({ length: 27 }, (_, i) => dH(i * 13 + 5) > 0.45 ? 0.3 + 0.7 * dH(i * 7 + 1) : 0.04), 60);
    } else if (k === "welt") {
      const q = this.wgCity(w.city);
      o.wgBig = q.t;
      o.wgSub = WG_CITY[w.city][0] + " \xB7 " + (q.off >= 0 ? "+" : "") + q.off + " h \xB7 " + (q.day ? "Tag" : "Nacht");
      S(10, 160, 410, 470, "ST\xC4DTE");
      WG_CITY.forEach((cy, i) => {
        const y = 176 + i * 74, z = this.wgCity(i);
        this.wgRow(L, 16, y, 398, 66, H.city[i], "Weltuhr " + cy[0], w.city === i);
        R2(28, y + 8, 200, cy[0], "left", c.tx, F.lab);
        R2(28, y + 26, 200, (z.off >= 0 ? "+" : "") + z.off + " h \xB7 " + (z.day ? "Tag" : "Nacht"), "left", c.dim);
        R2(240, y + 12, 160, z.t, "right", c.hi, F.n14);
        for (let hh = 0; hh < 24; hh++) {
          const p = dr(28 + hh * 15.5, y + 48, 13.5, 6);
          if (hh >= 7 && hh < 19) W.B += p;
          else W.A += p;
        }
        W.N += "M" + q1(28 + (z.h + (/* @__PURE__ */ new Date()).getUTCMinutes() / 60) * 15.5) + " " + (y + 44) + "v14";
      });
      S(10, 650, 410, 126, "ZU BERLIN");
      [1, 2, 4].forEach((i, j) => P(24, 670 + j * 30, 382, WG_CITY[i][0], (WG_CITY[i][1] - 1 >= 0 ? "+" : "") + (WG_CITY[i][1] - 1) + " h"));
    } else if (k === "todo") {
      const done = w.todo.filter((v) => v).length, bb = barH(24, 190, 382, 10, 30, done / w.todo.length);
      o.wgBig = done + " / " + w.todo.length;
      o.wgSub = "done today";
      S(10, 160, 410, 60, "FORTSCHRITT");
      W.C += bb[0];
      W.A += bb[1];
      S(10, 240, 410, 400, "AUFGABEN");
      [0, 1, 2, 3, 4, 5].filter((i) => !(w.hide && w.todo[i])).forEach((i, j) => {
        const y = 258 + j * 62, on = w.todo[i];
        this.wgRow(L, 16, y, 398, 54, H.todo[i], "Aufgabe " + WG_TODO[i], on);
        W.G += dr(28.5, y + 18.5, 16, 16);
        if (on) {
          W.C += dr(32.5, y + 22.5, 8, 8);
          W.G += "M60 " + (y + 27.5) + "H" + q1(64 + dTw(WG_TODO[i], F.txt));
        }
        R2(60, y + 20, 340, WG_TODO[i], "left", on ? c.dim : c.tx);
      });
      this.wgB(L, 10, 660, 200, 36, w.hide ? "ALLE ZEIGEN" : "ERLEDIGTE AUSBLENDEN", H.hide, w.hide ? "Alle Aufgaben zeigen" : "Erledigte ausblenden", w.hide);
      this.wgB(L, 220, 660, 200, 36, w.todo.every((v) => v) ? "ALLE OFFEN" : "ALLE ABHAKEN", H.todoAll, "Alle Aufgaben umschalten");
    } else if (k === "clip") {
      const sel = w.clip >= 0 ? WG_CLIP[w.clip] : null, ok = sel && w.t - w.clipT < 1.5;
      o.wgBig = w.leer ? "LEER" : ok ? "KOPIERT" : WG_CLIP.length + " EINTR\xC4GE";
      o.wgSub = "Text, links and images";
      S(10, 160, 410, 476, "VERLAUF");
      if (w.leer) R2(24, 186, 380, "The history is empty", "left", c.dim);
      else WG_CLIP.forEach((q, i) => {
        const y = 176 + i * 56;
        this.wgRow(L, 16, y, 398, 50, H.clip[i], "Kopieren: " + q[1], w.clip === i);
        R2(28, y + 18, 60, q[0], "left", c.acc2, F.lab);
        R2(90, y + 18, 310, w.clip === i && ok ? "kopiert \u2713" : q[1], "left", w.clip === i && ok ? c.acc : c.tx);
      });
      S(10, 656, 410, 70, "AUSGEW\xC4HLT");
      R2(24, 682, 380, sel && !w.leer ? sel[1] : "Click an entry to copy it", "left", sel && !w.leer ? c.hi : c.dim);
      this.wgB(L, 115, 740, 200, 36, w.leer ? "WIEDERHERSTELLEN" : "VERLAUF LEEREN", H.leer, w.leer ? "Verlauf wiederherstellen" : "Verlauf leeren");
    } else if (k === "shot") {
      const wait = w.shot >= 0 && w.shotT > w.t;
      o.wgBig = w.rec ? "\u25CF " + wgMS(w.t - w.recT) : wait ? "IN " + Math.ceil(w.shotT - w.t) + " S" : w.shot >= 0 && w.t - w.shotT < 2 ? "GESPEICHERT" : "BEREIT";
      o.wgSub = w.rec ? "Video l\xE4uft \xB7 ~/Videos" : "Saves to ~/Bilder";
      S(10, 160, 410, 220, "AUFNEHMEN");
      WG_SHOT.forEach((s, i) => {
        const x = 22 + i % 2 * 196, y = 180 + Math.floor(i / 2) * 96;
        if (i < 3) this.wgB(L, x, y, 186, 84, s[0], H.shot[i], "Aufnahme " + s[1]);
        else this.wgB(L, x, y, 186, 84, w.rec ? "\u25CF STOPP" : "VIDEO", H.rec, w.rec ? "Videoaufnahme beenden" : "Videoaufnahme starten", w.rec, w.rec ? { fg: c.hi, bd: c.warn } : {});
      });
      S(10, 400, 410, 90, "VERZ\xD6GERUNG");
      ["SOFORT", "3 S", "10 S"].forEach((l, i) => this.wgB(L, 22 + i * 132, 424, 122, 36, l, H.delay[i], "Verz\xF6gerung " + l, w.delay === i));
      S(10, 510, 410, 266, "ZULETZT");
      WG_FILES.forEach((f, i) => {
        P(24, 534 + i * 46, 382, f[0], f[1], c.dim);
        if (i < 4) W.G += "M24 " + (562.5 + i * 46) + "H406";
      });
    } else if (k === "farbe") {
      const cols = this.wgCols(), h = cols[w.col] || cols[0], s = wgHsl(h);
      o.wgBig = this.wgColTxt(h, w.fmt);
      o.wgSub = "RGB " + wgRgb(h).join(" ") + " \xB7 HSL " + s.join(" ");
      S(10, 160, 410, 330, "PALETTE");
      cols.forEach((col, i) => this.wgB(L, 22 + i % 5 * 79, 180 + Math.floor(i / 5) * 74, 70, 64, "", H.col[i], "Color " + col.toUpperCase(), w.col === i, { bg: col, bd: w.col === i ? c.hi : c.line2 }));
      S(10, 510, 410, 90, "FORMAT");
      ["HEX", "RGB", "HSL"].forEach((l, i) => this.wgB(L, 22 + i * 132, 534, 122, 36, l, H.fmt[i], "Format " + l, w.fmt === i));
      S(10, 620, 410, 156, "ZULETZT");
      w.hist.forEach((ci, i) => {
        const col = cols[ci];
        if (!col) return;
        this.wgB(L, 22 + i * 79, 644, 70, 64, "", H.col[ci], "Color " + col.toUpperCase(), void 0, { bg: col, bd: c.line2 });
        R2(22 + i * 79, 716, 70, col.toUpperCase(), "center", c.dim, F.lab);
      });
    } else if (k === "wlan") {
      const n = WG_NET[w.net], con = w.t - w.netT < 1.2;
      o.wgBig = n[0];
      o.wgSub = con ? "verbinde \u2026" : n[1] + " \xB7 866 Mbit/s \xB7 \u2212" + (40 + (5 - n[2]) * 9) + " dBm";
      S(10, 160, 410, 330, "NETZE");
      WG_NET.forEach((q, i) => {
        const y = 176 + i * 62, b = wgBarsOn(q[2], 366, y + 14, 34, 24);
        this.wgRow(L, 16, y, 398, 56, H.net[i], "Connect to " + q[0], w.net === i);
        R2(28, y + 12, 300, q[0] + (w.net === i ? con ? " \xB7 verbinde \u2026" : " \xB7 verbunden" : ""), "left", w.net === i ? c.hi : c.tx, F.lab);
        R2(28, y + 32, 300, q[1] + " \xB7 " + q[3], "left", c.dim);
        W.C += b[0];
        W.A += b[1];
      });
      S(10, 510, 410, 130, "VPN");
      WG_VPN.forEach((v, i) => {
        R2(24, 534 + i * 46, 260, v[1], "left", c.tx);
        this.wgB(L, 320, 528 + i * 46, 90, 30, w.vpn[i] ? "AN" : "AUS", H.vpn[i], "VPN " + v[0], w.vpn[i]);
      });
      S(10, 660, 410, 116, "VERKEHR");
      W.C += dBars(24, 760, 4, 7, dHist((tt) => 0.4 + 0.3 * DN(220, tt) + 0.2 * DN(221, tt * 3), t, 55, 0.2), 70);
    } else if (k === "bt") {
      const scan = w.t - w.scan < 4, on = w.bt.filter((v) => v).length;
      o.wgBig = on + " VERBUNDEN";
      o.wgSub = scan ? "Suche l\xE4uft \u2026" : "Bluetooth on \xB7 visible as arch";
      S(10, 160, 410, 340, "GER\xC4TE");
      WG_BT.forEach((d, i) => {
        const y = 176 + i * 64, s = w.bt[i], bb = barH(24, y + 36, 200, 8, 20, s ? d[1] / 100 : 0);
        R2(24, y + 10, 220, d[0], "left", s ? c.tx : c.dim, F.lab);
        R2(230, y + 33, 70, s && d[1] ? d[1] + " %" : s ? "no battery" : "getrennt", "right", c.dim);
        W.C += bb[0];
        W.A += bb[1];
        this.wgB(L, 320, y + 14, 90, 34, s ? "TRENNEN" : "VERBINDEN", H.bt[i], (s ? "Trennen: " : "Verbinden: ") + d[0], s);
      });
      this.wgB(L, 10, 516, 410, 36, scan ? "SUCHE \u2026" : "GER\xC4TE SUCHEN", H.scan, "Nach Ger\xE4ten suchen", scan);
      S(10, 574, 410, 202, "IN DER N\xC4HE");
      [30, 60, 90].forEach((r) => {
        W.G += dCirc(110, 676, r);
      });
      W.G += "M20 676.5H200M110 586V766";
      if (scan) {
        const a = (w.t - w.scan) * 3;
        W.N += "M110 676L" + PT(110, 676, 90, a);
        [[0.6, 50], [2.4, 74], [4.1, 36]].forEach((q, i) => {
          if (a > q[0] + 0.3) W.C += dCirc(110 + q[1] * Math.cos(q[0]), 676 + q[1] * Math.sin(q[0]), 4);
        });
        ["Fernseher", "Handy von Alex", "Smartwatch"].forEach((nm, i) => {
          if (a > [0.9, 2.7, 4.4][i]) P(220, 600 + i * 40, 186, nm, "\u2212" + (52 + i * 9) + " dBm", c.dim);
        });
      } else R2(220, 660, 186, "Start a search to find devices", "left", c.dim);
    } else if (k === "ping") {
      const h0 = w.ph[w.pSel];
      o.wgBig = Math.round(h0[h0.length - 1]) + " ms";
      o.wgSub = WG_PING[w.pSel][0] + " \xB7 Jitter \xB1 " + Math.round((Math.max(...h0) - Math.min(...h0)) / 2) + " ms \xB7 0 % Verlust";
      WG_PING.forEach((p, i) => {
        const y = 160 + i * 190, h = w.ph[i], mx = Math.max(...h) * 1.2;
        S(10, y, 410, 172, p[0].toUpperCase() + (w.pSel === i ? " \xB7 AUSGEW\xC4HLT" : ""));
        W.G += "M24 " + (y + 120.5) + "H406M24 " + (y + 60.5) + "H406";
        if (w.pSel === i) W.L += wgLine(h, 24, y + 24, 382, 96, mx);
        else W.R += wgLine(h, 24, y + 24, 382, 96, mx);
        P(24, y + 136, 104, "MIN", Math.round(Math.min(...h)) + " ms");
        P(163, y + 136, 104, "MITTEL", Math.round(h.reduce((a, b) => a + b, 0) / h.length) + " ms");
        P(302, y + 136, 104, "MAX", Math.round(Math.max(...h)) + " ms");
        W.G += "M" + 140.5 + " " + (y + 132) + "v20M" + 279.5 + " " + (y + 132) + "v20";
        if (w.pSel !== i) this.wgB(L, 310, y + 18, 100, 28, "W\xC4HLEN", H.ping[i], "Target " + p[0] + " w\xE4hlen");
      });
      this.wgB(L, 10, 740, 410, 36, w.pP ? "WEITER MESSEN" : "MESSUNG ANHALTEN", H.pP, w.pP ? "Messung fortsetzen" : "Messung anhalten", w.pP);
    } else if (k === "dl") {
      let tot = 0;
      WG_DL.forEach((d, i) => {
        if (!w.dl[i] && !w.dlx[i]) tot += d[1] * (0.9 + 0.2 * DN(240 + i, w.t));
      });
      o.wgBig = PHF(tot, 1) + " MB/s";
      o.wgSub = WG_DL.filter((d, i) => !w.dl[i] && !w.dlx[i]).length + " active \xB7 " + WG_DL.filter((d, i) => w.dl[i] && !w.dlx[i]).length + " pausiert";
      S(10, 160, 410, 470, "\xDCBERTRAGUNGEN");
      WG_DL.forEach((d, i) => {
        const y = 176 + i * 112, x = w.dlx[i], pz = w.dl[i], bb = barH(24, y + 34, 382, 10, 30, x ? 0 : w.dlp[i]);
        R2(24, y + 10, 382, d[0], "left", x ? c.dim : c.tx, F.lab);
        pz ? W.B += bb[0] : W.C += bb[0];
        W.A += bb[1];
        R2(24, y + 56, 200, x ? "abgebrochen" : pz ? "pausiert \xB7 " + Math.round(w.dlp[i] * 100) + " %" : PHF(d[1], 1) + " MB/s \xB7 " + Math.round(w.dlp[i] * 100) + " %", "left", c.dim);
        if (!x) this.wgB(L, 216, y + 52, 92, 32, pz ? "WEITER" : "PAUSE", H.dl[i], (pz ? "Fortsetzen: " : "Anhalten: ") + d[0], pz);
        this.wgB(L, 318, y + 52, 92, 32, x ? "NEU" : "STOPP", H.dlx[i], (x ? "Neu starten: " : "Abbrechen: ") + d[0]);
      });
      S(10, 650, 410, 126, "VERLAUF");
      W.C += dBars(24, 762, 4, 7, dHist((tt) => 0.45 + 0.35 * DN(250, tt), t, 55, 0.2), 90);
    } else if (k === "akku") {
      const a = this.wgAkku();
      o.wgBig = Math.round(a.lvl) + " %";
      o.wgSub = "noch " + Math.floor(a.left / 60) + " h " + Math.round(a.left % 60) + " min \xB7 entl\xE4dt";
      S(10, 160, 410, 200, "LADUNG \xB7 24 H");
      W.C += dBars(24, 340, 10, 16, Array.from({ length: 24 }, (_, i) => dcl(0.35 + 0.6 * (0.5 + 0.5 * Math.sin(i * 0.4 + 1)), 0.1, 1)), 150);
      S(10, 380, 410, 100, "PROFIL");
      WG_PROF.forEach((p, i) => this.wgB(L, 22 + i * 132, 406, 122, 40, p[1].toUpperCase(), H.prof[i], "Energieprofil " + p[1], w.prof === i));
      S(10, 500, 410, 276, "DETAILS");
      P(24, 524, 382, "LEISTUNG", PHF(9.8 * a.rate, 1) + " W");
      P(24, 558, 382, "ZYKLEN", "214");
      P(24, 592, 382, "KAPAZIT\xC4T", "92 % von 57 Wh");
      P(24, 626, 382, "TEMPERATUR", "34 \xB0C");
      R2(24, 674, 240, "Only charge to 80 %", "left", c.tx);
      this.wgB(L, 320, 666, 90, 32, w.chg ? "AN" : "AUS", H.chg, "Only charge to 80 percent", w.chg);
    } else if (k === "lw") {
      const d1 = WG_LW[1];
      o.wgBig = "/home " + Math.round(d1[2] * 100) + " %";
      o.wgSub = PHF(d1[2] * d1[3] / 1e3, 2) + " TB von " + d1[3] / 1e3 + " TB belegt";
      S(10, 160, 410, 460, "LAUFWERKE");
      WG_LW.forEach((d, i) => {
        const y = 176 + i * 110, m = w.mnt[i], bb = barH(24, y + 36, 382, 10, 30, m ? d[2] : 0), sz = (v) => v >= 1e3 ? PHF(v / 1e3, 2) + " TB" : Math.round(v) + " GB";
        R2(24, y + 10, 200, d[0], "left", m ? c.tx : c.dim, F.lab);
        R2(220, y + 10, 186, d[1], "right", c.dim);
        m && d[2] > 0.85 ? W.E += bb[0] : W.C += bb[0];
        W.A += bb[1];
        R2(24, y + 58, 200, m ? sz(d[2] * d[3]) + " von " + sz(d[3]) : "ausgeh\xE4ngt", "left", c.dim);
        if (i > 0) this.wgB(L, 300, y + 54, 106, 32, m ? "AUSH\xC4NGEN" : "EINH\xC4NGEN", H.mnt[i], (m ? "Aush\xE4ngen: " : "Einh\xE4ngen: ") + d[0], m);
      });
      S(10, 640, 410, 136, "LESEN / SCHREIBEN");
      W.C += dBars(24, 700, 4, 7, dHist((tt) => 0.4 + 0.4 * DN(260, tt), t, 55, 0.2), 50);
      W.D += dBars(24, 706, 4, 7, dHist((tt) => 0.3 + 0.3 * DN(261, tt), t, 55, 0.2), 50, true);
    } else if (k === "dienst") {
      const on = w.svc.filter((v) => v).length;
      o.wgBig = on + " / " + w.svc.length + " AKTIV";
      o.wgSub = "systemd \xB7 user and system";
      S(10, 160, 410, 370, "DIENSTE");
      WG_SVC.forEach((s, i) => {
        const y = 176 + i * 58, a = w.svc[i];
        if (a) W.C += dCirc(30, y + 22, 5);
        else W.E += dCirc(30, y + 22, 5);
        R2(46, y + 8, 240, s[0], "left", a ? c.tx : c.dim, F.lab);
        R2(46, y + 26, 240, s[1] + " \xB7 " + (a ? "l\xE4uft" : "gestoppt"), "left", c.dim);
        this.wgB(L, 320, y + 8, 90, 32, a ? "STOPP" : "START", H.svc[i], (a ? "Stoppen: " : "Starten: ") + s[0], a);
      });
      S(10, 550, 410, 226, "JOURNAL");
      const off = Math.floor(w.t / 2.2), n0 = /* @__PURE__ */ new Date();
      for (let j = 0; j < 7; j++) {
        const li = WG_LOG[(off + j) % WG_LOG.length], ts = new Date(n0 - (6 - j) * 23e3);
        R2(24, 574 + j * 28, 382, wgHM(ts.getHours(), ts.getMinutes()) + "  " + li, "left", j === 6 ? c.hi : c.tx);
      }
    } else if (k === "mel") {
      const ids = [0, 1, 2, 3, 4, 5].filter((i) => w.mel[i]);
      o.wgBig = ids.length + (ids.length === 1 ? " MITTEILUNG" : " MITTEILUNGEN");
      o.wgSub = w.dnd ? "Do not disturb is on" : "Neueste zuerst";
      S(10, 160, 410, 470, "MITTEILUNGEN");
      if (!ids.length) R2(24, 186, 380, "Alles gelesen", "left", c.acc);
      ids.forEach((i, j) => {
        const y = 176 + j * 74, m = WG_MEL[i];
        R2(24, y + 8, 200, m[0], "left", w.dnd ? c.dim : c.acc, F.lab);
        R2(220, y + 8, 120, m[2], "right", c.dim);
        R2(24, y + 30, 316, m[1], "left", c.tx);
        this.wgB(L, 356, y + 12, 50, 40, "\xD7", H.mel[i], "Mitteilung schlie\xDFen: " + m[0]);
        if (j < ids.length - 1) W.G += "M24 " + (y + 66.5) + "H406";
      });
      this.wgB(L, 10, 650, 200, 36, ids.length ? "ALLE L\xD6SCHEN" : "ALLE ZUR\xDCCK", H.melAll, ids.length ? "Alle Mitteilungen l\xF6schen" : "Bring notifications back");
      this.wgB(L, 220, 650, 200, 36, "NICHT ST\xD6REN", H.dnd, "Nicht st\xF6ren", w.dnd);
    }
    o.wgWT = L.bt;
    o.wgWA = L.ba;
    return W;
  }
  // ---- wg:ende
  tbVals() {
    const d = /* @__PURE__ */ new Date(), o = { tbZeit: String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") };
    for (let i = 0; i < 5; i++) {
      const a = this.tbTab === i;
      o["tbBg" + i] = a ? TB.act : TB.bg;
      o["tbFg" + i] = a ? TB.actfg : TB.fg;
      o["tbBd" + i] = a ? TB.actbd : TB.bd;
      o["tbP" + i] = a ? "true" : "false";
      o["tbPick" + i] = this.tbPick[i];
    }
    return o;
  }
  componentDidMount() {
    this.prev = __performance.now();
    this.raf = __requestAnimationFrame(this.tick);
    FXGL.start(this, FX_BG, FX_FX, FX_BASE);
  }
  componentWillUnmount() {
    if (this.raf) __cancelAnimationFrame(this.raf);
    this.raf = 0;
    FXGL.stop(this);
  }
  local(e) {
    const r = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - r.left) * 2560 / r.width, (e.clientY - r.top) * 1080 / r.height];
  }
  move(e) {
    const [x, y] = this.local(e);
    const now = __performance.now(), dt = Math.max(8, now - this.lt) / 1e3;
    if (this.on) {
      const v = Math.hypot(x - this.mx, y - this.my) / dt;
      this.speed = Math.max(this.speed * 0.7, Math.min(4e3, v));
      this.vx = this.vx * 0.6 + 0.4 * (x - this.mx) / dt;
    }
    this.lt = now;
    this.mx = x;
    this.my = y;
    this.on = true;
    if (!this.booted) {
      this.booted = true;
      this.boot = 0;
      this.log("boot", [T("[ OK ] ", C.ok), T("system online ......... 18 modules", C.w)]);
    }
    const m = modAt(x, y);
    if (m !== this.focus) {
      if (this.focus) {
        this.prevFocus = this.focus;
        this.prevT = 0;
      }
      this.focus = m;
      this.focusT = 0;
    }
  }
  leave() {
    this.on = false;
    if (this.focus) {
      this.prevFocus = this.focus;
      this.prevT = 0;
    }
    this.focus = null;
  }
  log(key, segs) {
    if (this.lastLog[key] && this.t - this.lastLog[key] < 4) return;
    this.lastLog[key] = this.t;
    this.queue.push({ segs, cps: 140 });
  }
  click(e) {
    if (this.iq.tg !== 1 || this.iq.x < 0.985) return;
    if ((this.tbTab || 0) === 0) {
      const q0 = this.local(e);
      if (q0[0] > 660 && q0[0] < 1900 && q0[1] > 84 && q0[1] < 760) return;
    }
    const [x, y] = this.local(e);
    const gm = modAt(x, y);
    if (gm) {
      this.glitch = gm;
      this.glitchT = 0;
      this.sliceT = 0;
    }
    if (!gm && NX.click(this, x, y)) return;
    if (inR(R.rain, x, y)) {
      let col = 0, best = 1e9;
      this.rain.forEach((c, i) => {
        const d = Math.abs(c.x + 4 - x);
        if (d < best) {
          best = d;
          col = i;
        }
      });
      this.decode = { col, row: clamp(Math.round((y - 48) / 9.5) - 1, 0, 11), t: 0 };
    } else if (inR(R.cells, x, y)) {
      this.charge = 0;
      this.log("cells", [T("[ OK ] ", C.ok), T("pwr cells ........ OVERCHARGE", C.w)]);
    } else if (inR(R.fan, x, y)) {
      this.fanV = -1500;
      this.log("fan", [T("[WARN] ", C.warn), T("turbine reverse thrust ...... ON", C.w)]);
    } else if (inR(R.hex, x, y)) {
      let best = null, bd = 1e9;
      for (const h of HEX) {
        const d = Math.hypot(h.x - x, h.y - y);
        if (d < bd) {
          bd = d;
          best = h;
        }
      }
      this.hexRip = { h: best, t: 0 };
    } else if (inR(R.reactor, x, y)) {
      this.overload = 0;
      this.raV = 1800;
      this.rbV = -1800;
      this.log("reactor", [T("[FAIL] ", C.fail), T("reactor 7 ................ OVERLOAD", C.w)]);
    } else if (inR(R.uplink, x, y)) {
      for (let i = 0; i < 3; i++) this.packets.push({ line: i, t: -i * 0.12 });
      this.log("uplink", [T("[ OK ] ", C.ok), T("uplink burst ............. 3 pkt", C.w)]);
    } else if (inR(R.radar, x, y)) {
      this.ping = 0;
      for (const b of this.blips) b.t = 0;
    } else if (inR(R.fft, x, y)) {
      this.drop = 0;
      for (let i = 0; i < 24; i++) {
        this.fft[i] = 12;
        this.peaks[i] = 12;
      }
    } else if (inR(R.sector, x, y)) {
      const c = Math.floor((x - 1919) / 9), r = Math.floor((y - 441) / 8.6);
      if (c >= 0 && c < 4 && r >= 0 && r < 14) {
        const k = r * 4 + c;
        if (this.secHold.has(k)) this.secHold.delete(k);
        else this.secHold.add(k);
        this.secRip = { c, r, t: 0 };
        this.log("sector", [T("[INFO] ", C.d), T("sector 7g ping ........ " + "ABCD"[c] + (r + 1), C.w)]);
      }
    } else if (inR(R.warn, x, y)) {
      this.flush = 0;
      this.log("flush", [T("[ OK ] ", C.ok), T("coolant flush ............ 100%", C.w)]);
    } else if (inR(R.heat, x, y)) {
      this.coolWave = 0;
    } else if (inR(R.sign, x, y)) {
      this.short = 0;
    } else if (inR(R.osc, x, y)) {
      this.trig = 0;
      this.trigX = clamp(x, 706, 998);
      this.frozen = this.oscPaths();
    } else if (inR(R.g1, x, y)) {
      this.g[0].w += 7;
    } else if (inR(R.g2, x, y)) {
      this.g[1].w += 7;
    } else if (inR(R.main, x, y)) {
      this.clockDec = -0.6;
      this.log("sync", [T("[ OK ] ", C.ok), T("time sync ......... ntp.neo-tokyo", C.w)]);
    } else if (inR(R.term, x, y)) {
      const c = pick(CMDS);
      this.queue.push({ segs: c[0], cps: 28 });
      for (const o of c[1]) this.queue.push({ segs: o, cps: 160 });
    } else if (inR(R.leds, x, y)) {
      this.count = (this.count + 1) % 64;
      this.countT = 0;
    }
  }
  tick(now) {
    const dt = Math.min(0.05, Math.max(1e-3, (now - this.prev) / 1e3));
    this.prev = now;
    this.t += dt;
    const t = this.t, on = this.on, mx = this.mx, my = this.my;
    this.speed *= Math.exp(-dt * 2.5);
    this.vx *= Math.exp(-dt * 2.5);
    for (let i = 0; i < this.rain.length; i++) {
      const c = this.rain[i];
      const near = on && inR(R.rain, mx, my) && Math.abs(c.x + 4 - mx) < 8;
      c.head += c.sp * (near ? 3.2 : 1) * dt;
      if (c.head - c.len > 14) {
        c.head = -rnd(0, 5);
        c.sp = rnd(5, 11);
        c.len = Math.floor(rnd(5, 11));
      }
      if (Math.random() < dt * 6) c.ch[Math.floor(rnd(0, 14))] = pick(KATA);
    }
    if (this.decode) {
      this.decode.t += dt;
      if (this.decode.t > 1.6) this.decode = null;
    }
    const base = [0.9 + 0.06 * Math.sin(t * 0.7), 0.55 + 0.1 * Math.sin(t * 0.7 + 2), 0.32 + 0.1 * Math.sin(t * 0.7 + 4)];
    const total = base[0] + base[1] + base[2];
    let target = base.slice();
    if (on && inR(R.cells, mx, my)) {
      let k = -1;
      TUBES.forEach((tb, i) => {
        if (mx >= tb[0] - 4 && mx <= tb[0] + tb[1] + 10) k = i;
      });
      if (k >= 0) {
        target[k] = clamp((329 - my) / 100, 0.04, 1);
        const rest = total - target[k], others = [0, 1, 2].filter((i) => i !== k);
        const sum = base[others[0]] + base[others[1]];
        for (const i of others) target[i] = clamp(rest * base[i] / sum, 0.04, 1);
      }
    }
    if (this.charge >= 0) {
      this.charge += dt;
      if (this.charge < 1.1) target = [1, 1, 1];
      else this.charge = -1;
    }
    for (let i = 0; i < 3; i++) this.cells[i] += (target[i] - this.cells[i]) * (1 - Math.exp(-dt * 5));
    const fd = Math.hypot(mx - 589.5, my - 424.6);
    const fanT = on ? 1100 * clamp(1 - fd / 230, 0, 1) : 0;
    this.fanV += (fanT - this.fanV) * (1 - Math.exp(-dt * 1.3));
    this.fanA = (this.fanA + this.fanV * dt) % 360;
    this.hexIdle -= dt;
    if (this.hexIdle < 0) {
      this.hexIdle = 0.18;
      const h = pick(HEX);
      this.hexLit.set(h, { until: t + rnd(0.4, 1.2), c: 0 });
    }
    if (on && inR(R.hex, mx, my)) {
      let best = null, bd = 1e9;
      for (const h of HEX) {
        const d = Math.hypot(h.x - mx, h.y - my);
        if (d < bd) {
          bd = d;
          best = h;
        }
      }
      if (best && bd < 8) this.hexLit.set(best, { until: t + 0.5, c: 2 });
    }
    const scanRow = t % 5 < 0.9 ? Math.floor(t % 5 / 0.1) : -1;
    if (scanRow >= 0) {
      for (const h of HEX) if (h.j === scanRow) this.hexLit.set(h, { until: t + 0.1, c: 1 });
    }
    if (this.hexRip) {
      this.hexRip.t += dt;
      const ring = Math.floor(this.hexRip.t / 0.07);
      for (const h of HEX) if (hexDist(h, this.hexRip.h) === ring) this.hexLit.set(h, { until: t + 0.14, c: 1 });
      if (ring > 14) this.hexRip = null;
    }
    for (const [h, v] of this.hexLit) if (v.until < t) this.hexLit.delete(h);
    const rd = Math.hypot(mx - 581.5, my - 835.5), rp = on ? clamp(1 - rd / 260, 0, 1) : 0;
    this.raV += (260 * rp - this.raV) * (1 - Math.exp(-dt * 1.2));
    this.rbV += (-260 * rp - this.rbV) * (1 - Math.exp(-dt * 1.2));
    this.ra = (this.ra + this.raV * dt) % 360;
    this.rb = (this.rb + this.rbV * dt) % 360;
    if (this.overload >= 0) {
      this.overload += dt;
      if (this.overload > 1) this.overload = -1;
    }
    this.rp = rp;
    this.upIdle += 12 * dt;
    let upT = this.upIdle;
    const ud = Math.hypot(mx - 1968.5, my - 86.5);
    if (on && ud < 300) upT = Math.atan2(my - 86.5, mx - 1968.5) * 180 / Math.PI - 180;
    let diff = ((upT - this.upA) % 360 + 540) % 360 - 180;
    this.upA += diff * (1 - Math.exp(-dt * 6));
    for (const p of this.packets) p.t += dt;
    for (const p of this.packets) if (p.t >= 0.5 && !p.done) {
      p.done = true;
      this.tips[p.line] = 0.2;
    }
    this.packets = this.packets.filter((p) => p.t < 0.5);
    this.tips = this.tips.map((v) => Math.max(0, v - dt));
    const ta = Math.atan2(my - RC[1], mx - RC[0]) * 180 / Math.PI, tdist = clamp(Math.hypot(mx - RC[0], my - RC[1]) / 14, 6, 44);
    const hovR = on && inR(R.radar, mx, my);
    const prevSweep = this.sweep;
    if (hovR) {
      const d = ((ta - this.sweep) % 360 + 540) % 360 - 180;
      this.sweep += d * (1 - Math.exp(-dt * 9));
    } else this.sweep += 110 * dt;
    if (on) {
      const a0 = (prevSweep % 360 + 360) % 360, a1 = (this.sweep % 360 + 360) % 360, tt = (ta + 360) % 360;
      const crossed = a0 <= a1 ? tt > a0 && tt <= a1 : tt > a0 || tt <= a1;
      if (crossed || hovR && Math.random() < dt * 3) this.blips.push({ a: ta, d: tdist, t: 0, tgt: true });
    }
    for (const b of this.blips) {
      const ba = (b.a % 360 + 360) % 360, a0 = (prevSweep % 360 + 360) % 360, a1 = (this.sweep % 360 + 360) % 360;
      if (!b.tgt && (a0 <= a1 ? ba > a0 && ba <= a1 : ba > a0 || ba <= a1)) b.t = 0;
      b.t += dt;
    }
    this.blips = this.blips.filter((b) => !b.tgt || b.t < 2.2).slice(-14);
    if (hovR && !this.locked) this.log("radar", [T("[ OK ] ", C.ok), T("radar: target locked ...... TGT-" + Math.floor(rnd(10, 99)), C.w)]);
    this.locked = hovR;
    this.tgt = [ta, tdist];
    if (this.ping >= 0) {
      this.ping += dt;
      if (this.ping > 0.8) this.ping = -1;
    }
    const hovF = on && inR(R.fft, mx, my);
    for (let i = 0; i < 24; i++) {
      let e = 3.5 + 2.2 * Math.sin(t * 3.1 + i * 0.7) + 1.6 * Math.sin(t * 5.3 + i * 1.9) + rnd(-0.6, 0.6);
      e += this.speed / 380 * (1.2 - i / 30) * rnd(0.6, 1.1);
      if (hovF) e += 7 * Math.exp(-Math.pow((1921 + 4.2 * i + 1.5 - mx) / 9, 2));
      e = clamp(e, 1, 12);
      if (e > this.fft[i]) this.fft[i] += (e - this.fft[i]) * (1 - Math.exp(-dt * 22));
      else this.fft[i] = Math.max(e, this.fft[i] - 16 * dt);
      if (this.fft[i] > this.peaks[i]) this.peaks[i] = this.fft[i];
      else this.peaks[i] = Math.max(this.fft[i], this.peaks[i] - 5 * dt);
    }
    this.secIdle -= dt;
    if (this.secIdle < 0) {
      this.secIdle = 0.12;
      for (let k = 0; k < 3; k++) this.sec[Math.floor(rnd(0, 56))] = Math.floor(rnd(0, 4));
    }
    if (this.secRip) {
      this.secRip.t += dt;
      if (this.secRip.t > 1) this.secRip = null;
    }
    const hovW = on && inR(R.warn, mx, my);
    if (this.flush >= 0) {
      this.flush += dt;
      this.flow += (1 - this.flow) * (1 - Math.exp(-dt * 6));
      this.temp += (420 - this.temp) * (1 - Math.exp(-dt * 2.2));
      if (this.flush > 2.2) this.flush = -1;
    } else {
      this.flow += (0.32 - this.flow) * (1 - Math.exp(-dt * 0.6));
      if (hovW) this.temp = Math.min(999, this.temp + 48 * dt);
      else {
        const tt = 847 + 6 * Math.sin(t * 0.9);
        this.temp += (tt - this.temp) * (1 - Math.exp(-dt * (this.temp < 800 ? 0.5 : 1.2)));
      }
    }
    if (this.temp > 950 && !this.hot) this.log("hot", [T("[WARN] ", C.warn), T("core temperature .......... " + Math.round(this.temp) + " K", C.w)]);
    this.hot = this.temp > 950;
    this.stripe = (this.stripe + (10 + Math.max(0, this.temp - 700) * 0.25) * dt) % 10;
    const hovH = on && inR(R.heat, mx, my);
    const nh2 = this.heat.slice();
    for (let i = 0; i < 12; i++) {
      const xi = 1922.3 + 8.4 * i + 2.5;
      let h = this.heat[i];
      if (hovH) h += 2.4 * dt * Math.exp(-Math.pow((xi - mx) / 11, 2));
      const l = this.heat[Math.max(0, i - 1)], r = this.heat[Math.min(11, i + 1)];
      h += 0.9 * dt * ((l + r) / 2 - h);
      h -= 0.22 * dt * (h - 0.08);
      nh2[i] = clamp(h, 0, 1);
    }
    this.heat = nh2;
    if (this.coolWave >= 0) {
      this.coolWave += dt;
      const pos = this.coolWave / 0.6 * 12;
      for (let i = 0; i < 12; i++) if (i < pos) this.heat[i] = Math.min(this.heat[i], 0);
      if (this.coolWave > 0.9) this.coolWave = -1;
    }
    if (this.short >= 0) {
      this.short += dt;
      if (this.short > 1.3) this.short = -1;
    }
    for (let k = 0; k < 3; k++) {
      if (this.signOff[k] > 0) this.signOff[k] -= dt;
      else if (Math.random() < dt * 0.25) this.signOff[k] = rnd(0.05, 0.14);
    }
    const hovO = on && inR(R.osc, mx, my);
    const aT = hovO ? clamp(Math.abs(my - 823) * 1.1, 3, 24) : 18, fT = hovO ? 1 + (mx - 706) / 292 * 11 : 3.5 + 0.6 * Math.sin(t * 0.3);
    this.oscA += (aT - this.oscA) * (1 - Math.exp(-dt * 6));
    this.oscF += (fT - this.oscF) * (1 - Math.exp(-dt * 6));
    this.oscPh += dt * 1.2;
    if (this.trig >= 0) {
      this.trig += dt;
      if (this.trig > 1.6) {
        this.trig = -1;
        this.frozen = null;
      }
    }
    const p1 = on ? clamp(1 - Math.hypot(mx - 1052, my - 824) / 420, 0, 1) : 0;
    const targets = [0.2 + 0.72 * p1, 0.12 + clamp(this.speed / 2600, 0, 0.85)];
    for (let i = 0; i < 2; i++) {
      const g = this.g[i];
      g.w += ((targets[i] - g.v) * 70 - g.w * 9) * dt;
      g.v = clamp(g.v + g.w * dt, 0, 1.06);
      if (g.v >= 1.06 && g.w > 0) g.w = -g.w * 0.4;
    }
    if (this.roll >= 0) {
      this.roll += dt;
      if (this.roll > 1) this.roll = -1;
    }
    if (!this.typing && this.queue.length) this.typing = { item: this.queue.shift(), n: 0 };
    if (this.typing) {
      const total2 = this.typing.item.segs.reduce((s, x) => s + x.t.length, 0);
      this.typing.n += this.typing.item.cps * dt;
      if (this.typing.n >= total2) {
        this.lines.push(this.typing.item.segs);
        this.lines = this.lines.slice(-6);
        this.typing = null;
      }
    }
    const lsp = on && inR(R.leds, mx, my) ? clamp(this.vx / 120, -14, 14) : 4;
    this.ledPos += (Math.abs(lsp) < 1 ? Math.sign(lsp || 1) : lsp) * dt;
    if (this.countT >= 0) {
      this.countT += dt;
      if (this.countT > 1.6) this.countT = -1;
    }
    this.focusT += dt;
    this.prevT += dt;
    this.glitchT += dt;
    this.scanT += dt;
    this.lockT = this.locked ? this.lockT + dt : 0;
    if (this.boot >= 0) {
      this.boot += dt;
      if (this.boot > 1.6) this.boot = -1;
    }
    if (this.glitchT < 0.32) {
      this.sliceT -= dt;
      if (this.sliceT <= 0) {
        this.sliceT = 0.04;
        const r = R[this.glitch];
        this.slices = Array.from({ length: Math.floor(rnd(4, 7)) }, () => {
          const w = rnd(r[2] * 0.25, r[2] * 0.9), x = r[0] + rnd(-6, r[2] - w * 0.6);
          return { x, y: r[1] + rnd(0, r[3] - 3), w, h: rnd(1, 4), c: Math.floor(rnd(0, 3)) };
        });
      }
    } else this.slices = [];
    this.microT -= dt;
    if (this.microT <= 0) {
      this.microT = rnd(2.2, 4.5);
      const id = pick(MODS)[0], r = R[id];
      this.micro = { t: 0, s: Array.from({ length: Math.floor(rnd(1, 3)) }, () => {
        const w = rnd(r[2] * 0.3, r[2] * 0.8);
        return { x: r[0] + rnd(0, r[2] - w), y: r[1] + rnd(0, r[3] - 2), w, h: rnd(1, 2.5), c: Math.floor(rnd(0, 3)) };
      }) };
    }
    if (this.micro) {
      this.micro.t += dt;
      if (this.micro.t > 0.07) this.micro = null;
    }
    const nowD = /* @__PURE__ */ new Date(), p2 = (n) => String(n).padStart(2, "0");
    const want = on && inR(R.main, mx, my) ? p2(nowD.getMinutes()) + p2(nowD.getSeconds()) : p2(nowD.getHours()) + p2(nowD.getMinutes());
    if (want !== this.clockTxt) {
      if (this.clockTxt && want.slice(0, 2) !== this.clockTxt.slice(0, 2)) this.clockDec = Math.min(this.clockDec, 0);
      this.clockTxt = want;
    }
    this.clockDec += dt / 0.45;
    NX.tick(this, dt, t, on, mx, my);
    this.setState({ v: this.state.v + 1 });
    this.raf = __requestAnimationFrame(this.tick);
  }
  status(id) {
    const nxs = NX.status(this, id);
    if (nxs !== null) return nxs;
    const r1 = (v) => v.toFixed(1);
    switch (id) {
      case "rain":
        return "RX " + Math.round(40 + this.speed / 20) + " kb/s";
      case "cells":
        return this.cells.map((v) => Math.round(v * 100)).join("/") + "%";
      case "fan":
        return Math.round(1200 + Math.abs(this.fanV) * 9) + " RPM";
      case "hex":
        return this.hexLit.size + " ACTIVE";
      case "reactor":
        return this.overload >= 0 ? "OVERLOAD" : r1(98.7 + 1.2 * (this.rp || 0)) + "% OUT";
      case "uplink":
        return "AZ " + Math.round((this.upA % 360 + 540) % 360) + "\xB0";
      case "radar":
        return this.locked ? "LOCK" : "SWEEP";
      case "fft":
        return "PEAK " + (1 + this.fft.indexOf(Math.max(...this.fft))) * 0.9 + "k";
      case "sector": {
        const c = Math.floor((this.mx - 1919) / 9), r = Math.floor((this.my - 441) / 8.6);
        return c >= 0 && c < 4 && r >= 0 && r < 14 ? "CELL " + "ABCD"[c] + (r + 1) : "GRID 4x14";
      }
      case "warn":
        return Math.round(this.temp) + " K";
      case "heat":
        return Math.round(Math.max(...this.heat) * 100) + "% LOAD";
      case "sign":
        return this.short >= 0 ? "FAULT" : "STABLE";
      case "osc":
        return r1(this.oscF * 100) + " Hz";
      case "g1":
        return r1(this.g[0].v * 150) + " psi";
      case "g2":
        return Math.round(this.g[1].v * 9e3) + " rpm";
      case "main":
        return "JST";
      case "term":
        return this.queue.length ? "BUSY" : "IDLE";
      case "leds":
        return this.countT >= 0 ? this.count.toString(2).padStart(6, "0") : "CHASE";
    }
    return "";
  }
  oscPaths() {
    const A = this.oscA, F = this.oscF, ph = this.oscPh, n = this.speed / 4e3;
    const mk = (fn) => {
      let s = "";
      for (let x = 706; x <= 998; x += 2) {
        const u = (x - 706) / 292;
        s += (x === 706 ? "M" : "L") + x + " " + fn(u).toFixed(1);
      }
      return s;
    };
    return [
      mk((u) => 823 + A * Math.sin(TAU * (F * u - ph))),
      mk((u) => 823 + 0.65 * A * Math.sin(TAU * (1.5 * F * u - 1.3 * ph) + 1)),
      mk((u) => 823 + 0.4 * A * Math.sin(TAU * (2.7 * F * u + 0.7 * ph)) + (Math.random() - 0.5) * 14 * n)
    ];
  }
  renderVals() {
    var _a;
    const t = this.t, on = this.on, mx = this.mx, my = this.my;
    const rain = [];
    this.rain.forEach((c, ci) => {
      const dec = this.decode && this.decode.col === ci;
      for (let r = 0; r < 14; r++) {
        const y = 48 + r * 9.5;
        if (dec) {
          const k = r - this.decode.row;
          if (k >= 0 && k < 3) rain.push({ x: c.x - 1, y: y + 1, ch: "\u6771\u4EAC\u591C"[k], f: "#eef3f7" });
          continue;
        }
        const d = c.head - r;
        if (d < 0 || d > c.len) continue;
        if (on && inR(R.rain, mx, my) && Math.abs(c.x + 4 - mx) < 12 && Math.abs(y - 4 - my) < 11) continue;
        let f = d < 1 ? "#e6edf5" : d < 3 ? "#a9b9cc" : d < 6 ? "#5d7ea8" : "#2f4a78";
        if (on && Math.hypot(c.x + 4 - mx, y - 4 - my) < 22) f = "#eef3f7";
        rain.push({ x: c.x, y, ch: c.ch[r], f });
      }
    });
    let cellFill = "", cellTop = "", cellLad = "", cellDim = "", cellFlow = "";
    TUBES.forEach(([x, w], i) => {
      const L = clamp(this.cells[i], 0, 1), top = 329 - L * 100;
      cellFill += rect(x, top, w, 329 - top);
      cellTop += rect(x, top, w, 2);
      for (let k = 0; k < 18; k++) {
        const y = 325 - k * 5.35, lit2 = k < L * 18;
        if (lit2) cellLad += rect(LADS[i], y, 5, 3);
        else cellDim += rect(LADS[i], y, 5, 3);
      }
      const fk = Math.floor((t * 14 + i * 5) % 18);
      if (fk < L * 18 && (this.charge >= 0 || on && inR(R.cells, mx, my))) cellFlow += rect(LADS[i], 325 - fk * 5.35, 5, 3);
    });
    let hexA = "", hexB = "", hexC = "";
    for (const [h, v] of this.hexLit) {
      const p = hexPath(h);
      if (v.c === 2) hexC += p;
      else if (v.c === 1) hexB += p;
      else hexA += p;
    }
    const ov = this.overload >= 0;
    const coreFill = ov ? Math.floor(this.overload / 0.11) % 2 ? "#7dcfff" : "#eef3f7" : "#c4d7df";
    const coreTxt = ov ? "OVR" : (98.7 + 1.2 * (this.rp || 0)).toFixed(1).replace(".", ",") + "%";
    let pk = "";
    for (const p of this.packets) {
      if (p.t < 0) continue;
      const [x0, y0, x1, y1] = ANT[p.line], u = clamp(p.t / 0.5, 0, 1);
      pk += rect(x0 + (x1 - x0) * u - 2, y0 + (y1 - y0) * u - 2, 4, 4);
    }
    const tip = (i) => this.tips[i] > 0 ? 5 : 2.5;
    const sa = this.sweep * Math.PI / 180, sb = sa - 28 * Math.PI / 180, rr = 47;
    const P = (a, r) => (RC[0] + r * Math.cos(a)).toFixed(1) + " " + (RC[1] + r * Math.sin(a)).toFixed(1);
    const sweep = "M" + RC[0] + " " + RC[1] + "L" + P(sb, rr) + "A" + rr + " " + rr + " 0 0 1 " + P(sa, rr) + "Z";
    const sweepEdge = "M" + RC[0] + " " + RC[1] + "L" + P(sa, rr);
    let blips = "";
    for (const b of this.blips) {
      const s = (b.tgt ? 5 : 3.5) * Math.max(0, 1 - b.t / 2.2);
      if (s < 0.4) continue;
      const a = b.a * Math.PI / 180, cx = RC[0] + b.d * Math.cos(a), cy = RC[1] + b.d * Math.sin(a);
      blips += "M" + cx.toFixed(1) + " " + (cy - s).toFixed(1) + "L" + (cx + s).toFixed(1) + " " + cy.toFixed(1) + "L" + cx.toFixed(1) + " " + (cy + s).toFixed(1) + "L" + (cx - s).toFixed(1) + " " + cy.toFixed(1) + "Z";
    }
    let lock = "", radarTxt = "SCAN-360";
    if (this.locked && this.tgt) {
      const a = this.tgt[0] * Math.PI / 180, cx = RC[0] + this.tgt[1] * Math.cos(a), cy = RC[1] + this.tgt[1] * Math.sin(a), q = 6 + 16 * (1 - easeOut(this.lockT / 0.25)), l = 3;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const x = cx + sx * q, y = cy + sy * q;
        lock += "M" + (x - sx * l).toFixed(1) + " " + y.toFixed(1) + "L" + x.toFixed(1) + " " + y.toFixed(1) + "L" + x.toFixed(1) + " " + (y - sy * l).toFixed(1);
      }
      radarTxt = decipher("TGT " + (this.tgt[1] / 44 * 2.4).toFixed(2) + " KM", this.lockT / 0.4);
    }
    const pu = this.ping >= 0 ? this.ping / 0.8 : -1;
    let fftBars = "", fftPeaks = "", fftBase = "";
    for (let i = 0; i < 24; i++) {
      const x = 1921 + 4.2 * i, L = Math.round(this.fft[i]);
      fftBase += rect(x, 383, 3, 3);
      for (let k = 1; k < L; k++) fftBars += rect(x, 383 - 4 * k, 3, 3);
      const pkk = Math.round(this.peaks[i]);
      if (pkk > L) fftPeaks += rect(x, 383 - 4 * pkk, 3, 3);
    }
    const sec = ["", "", "", ""];
    const hovS = on && inR(R.sector, mx, my);
    const hc = Math.floor((mx - 1919) / 9), hr = Math.floor((my - 441) / 8.6);
    for (let k = 0; k < 56; k++) {
      const c = k % 4, r = Math.floor(k / 4);
      let s = this.sec[k];
      if (this.secHold.has(k)) s = 3;
      if (hovS && (c === clamp(hc, 0, 3) || r === clamp(hr, 0, 13))) s = Math.max(s, 2);
      if (hovS && c === hc && r === hr) s = 3;
      if (this.secRip) {
        const d = Math.abs(c - this.secRip.c) + Math.abs(r - this.secRip.r), u = this.secRip.t - d * 0.05;
        if (u > 0 && u < 0.1) s = 3;
      }
      sec[s] += rect(1919 + 9 * c, 441 + 8.6 * r, 7, 6);
    }
    let dashOn = "", dashOff = "";
    const dRow2 = hovS ? clamp(Math.floor((my - 430) / 36), 0, 3) : -1;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
      const lit2 = dRow2 >= 0 ? r === dRow2 : (Math.floor(t * 1.5) + r + c * 2) % 3 !== 0;
      const p = rect(c ? 2004 : 1979, 444 + 36 * r, 15, 4);
      if (lit2) dashOn += p;
      else dashOff += p;
    }
    const clip = (poly) => {
      const edges = [
        [(p) => p[0] >= 1919, (a, b) => [1919, a[1] + (b[1] - a[1]) * (1919 - a[0]) / (b[0] - a[0])]],
        [(p) => p[0] <= 2024, (a, b) => [2024, a[1] + (b[1] - a[1]) * (2024 - a[0]) / (b[0] - a[0])]]
      ];
      let out = poly;
      for (const [inside, cut] of edges) {
        const inp = out;
        out = [];
        for (let i = 0; i < inp.length; i++) {
          const a = inp[i], b = inp[(i + 1) % inp.length];
          if (inside(b)) {
            if (!inside(a)) out.push(cut(a, b));
            out.push(b);
          } else if (inside(a)) out.push(cut(a, b));
        }
        if (!out.length) break;
      }
      return out.length ? "M" + out.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z" : "";
    };
    let stripes = "";
    for (let x = 1905 - this.stripe; x < 2030; x += 10) stripes += clip([[x, 637], [x + 5, 637], [x + 20, 622], [x + 15, 622]]);
    const blinkHot = this.temp > 950 && Math.floor(t / 0.2) % 2 === 0;
    let barOn = "", barOff = "";
    const lit = Math.round(this.flow * 10);
    for (let i = 0; i < 10; i++) {
      const p = rect(1923 + 9.4 * i, 713, 8, 10);
      if (i < lit) barOn += p;
      else barOff += p;
    }
    const finP = ["", "", "", "", ""], slotP = ["", "", "", ""];
    this.heat.forEach((h, i) => {
      const x = 1922.3 + 8.4 * i, k = h < 0.02 && this.coolWave >= 0 ? 0 : h < 0.2 ? 1 : h < 0.45 ? 2 : h < 0.7 ? 3 : 4;
      finP[k] += "M" + x.toFixed(1) + " 795h5v67h-5z";
      if (i < 11) {
        const g = (h + this.heat[i + 1]) / 2, sk = g < 0.15 ? 0 : g < 0.35 ? 1 : g < 0.6 ? 2 : 3;
        slotP[sk] += "M" + (x + 6.1).toFixed(1) + " 797h2.2v63h-2.2z";
      }
    });
    const hovSign = on && inR(R.sign, mx, my);
    const sc = (k) => {
      if (this.short >= 0) {
        const u = this.short - k * 0.12;
        if (u > 0 && u < 0.5) return "#2c3158";
        if (u >= 0.5 && u < 0.8) return Math.floor(u / 0.06) % 2 ? "#2c3158" : "#d0d2d4";
      }
      if (hovSign) return "#eef1f6";
      return this.signOff[k] > 0 ? "#2c3158" : "#d0d2d4";
    };
    const osc = this.frozen || this.oscPaths();
    const trigOn = this.trig >= 0;
    const needle = (cx, v) => {
      const th = (-135 + 270 * v + 1.5 * Math.sin(t * 37)) * Math.PI / 180;
      return "M" + cx + " 824L" + (cx + 13 * Math.sin(th)).toFixed(1) + " " + (824 - 13 * Math.cos(th)).toFixed(1);
    };
    const hovM = on && inR(R.main, mx, my);
    const dtxt = decipher(this.clockTxt || "0000", this.clockDec, "0123456789");
    const colon = hovM || t % 1 < 0.5 ? "#d0d8e0" : "#0f1e38";
    let eq = "";
    for (let i = 0; i < 24; i++) {
      const h = clamp(3 + 3 * Math.abs(Math.sin(t * 4 + i * 1.3)) + this.speed / 300 * Math.abs(Math.sin(t * 9 + i * 2.1)), 2, 15);
      eq += rect(1278 + 4.85 * i, 868 - h, 3, h);
    }
    const cw = 4.64, tl = [];
    const shown = this.lines.slice();
    let typingLine = null;
    if (this.typing) {
      let n = Math.floor(this.typing.n);
      const segs = [];
      for (const s of this.typing.item.segs) {
        if (n <= 0) break;
        segs.push(T(s.t.slice(0, n), s.c));
        n -= s.t.length;
      }
      typingLine = segs;
    }
    const all = shown.concat([typingLine || [T("\u03BB ~ \u276F ", C.p)]]).slice(-7);
    let curX = 0, curY = 0;
    all.forEach((segs, i) => {
      let col = 0;
      const y = 794 + 10 * i;
      for (const s of segs) {
        if (s.t) tl.push({ x: (1437 + col * cw).toFixed(1), y, t: s.t, c: s.c });
        col += s.t.length;
      }
      if (i === all.length - 1) {
        curX = 1437 + col * cw + 1;
        curY = y - 7;
      }
    });
    const hovT = on && inR(R.term, mx, my);
    const hlI = hovT ? clamp(Math.floor((my - 786) / 10), 0, 6) : -1;
    const LED = [[1781, 812], [1811, 812], [1841, 812], [1841, 850], [1811, 850], [1781, 850]];
    const ORDER = [0, 1, 2, 3, 4, 5];
    let ledOn = "", ledOff = "";
    const pos = (Math.floor(this.ledPos) % 6 + 6) % 6;
    LED.forEach(([x, y], i) => {
      let litL;
      if (this.countT >= 0) litL = this.count >> 5 - [0, 1, 2, 5, 4, 3].indexOf(i) & 1;
      else litL = ORDER[i] === pos || ORDER[i] === (pos + 5) % 6;
      const p = rect(x, y, 17, 4);
      if (litL) ledOn += p;
      else ledOff += p;
    });
    let brk = "", brkOut = "", brkHot = "";
    let tag = { x: 0, y: 0, w: 0, h: 0, tx: 0, ty: 0, t: "" };
    if (this.focus) {
      const r = R[this.focus], u = this.focusT / 0.25;
      if (this.focusT > 0.25 && this.focusT < 0.33) brkHot = brackets(r, 1);
      else brk = brackets(r, u);
      const name = MODS.find((m) => m[0] === this.focus)[1];
      const txt = decipher(name, this.focusT / 0.4) + "  " + this.status(this.focus);
      const w = txt.length * 3.56 + 7, h = 10;
      let x = r[0] - 3, y = r[1] - 3 - h - 2;
      if (y < 2) y = r[1] + r[3] + 5;
      if (x + w > 2556) x = 2556 - w;
      tag = { x: x.toFixed(1), y: y.toFixed(1), w: w.toFixed(1), h, tx: (x + 3.5).toFixed(1), ty: (y + 7.4).toFixed(1), t: txt };
    }
    if (this.prevFocus && this.prevT < 0.18) brkOut = brackets(R[this.prevFocus], 1 - this.prevT / 0.18);
    let scan = "";
    if (this.focus && this.focusT < 0.35) {
      const r = R[this.focus], u = this.focusT / 0.35;
      scan += rect(r[0], r[1] + u * r[3], r[2], 1.5);
    }
    const sc9 = this.scanT % 9;
    MODS.forEach((m, i) => {
      const u = (sc9 - i * 0.05) / 0.3;
      if (u >= 0 && u <= 1) {
        const r = R[m[0]];
        scan += rect(r[0], r[1] + u * r[3], r[2], 1);
      }
    });
    const gl = ["", "", ""];
    for (const s of this.slices.concat(this.micro ? this.micro.s : [])) gl[s.c] += rect(s.x, s.y, s.w, s.h);
    if (this.glitchT < 0.1 && this.glitch) brkHot += brackets(R[this.glitch], 1);
    let bootCover = "";
    if (this.boot >= 0) MODS.forEach((m, i) => {
      const u = this.boot - i * 0.05;
      if (u < 0 || u < 0.24 && Math.floor(u / 0.04) % 2 === 0) {
        const r = R[m[0]];
        bootCover += rect(r[0], r[1], r[2], r[3]);
      }
    });
    return Object.assign(NX.render(this, t, on, mx, my), __spreadProps(__spreadValues(__spreadValues(__spreadValues(__spreadValues({
      brk,
      brkOut,
      brkHot,
      tagX: tag.x,
      tagY: tag.y,
      tagW: tag.w,
      tagH: tag.h,
      tagTX: tag.tx,
      tagTY: tag.ty,
      tagTxt: tag.t,
      scan,
      glA: gl[0],
      glB: gl[1],
      glC: gl[2],
      bootCover,
      insel: (_a = this.props.insel) != null ? _a : true,
      fxBgRef: this.fxBgRef,
      fxFxRef: this.fxFxRef
    }, this.tbVals()), this.dashVals()), this.tvVals()), this.wgVals()), {
      move: this.move,
      leave: this.leave,
      click: this.click,
      fan: this.fanA.toFixed(2),
      ra: this.ra.toFixed(2),
      rb: this.rb.toFixed(2),
      up: this.upA.toFixed(2),
      rain,
      cellFill,
      cellTop,
      cellLad,
      cellDim,
      cellFlow,
      hexA,
      hexB,
      hexC,
      hexGrid: HEXGRID,
      coreFill,
      coreTxt,
      pk,
      tipA: tip(0),
      tipB: tip(1),
      tipC: tip(2),
      dash: (-t * 8).toFixed(1),
      sweep,
      sweepEdge,
      blips,
      lock,
      pingR: pu >= 0 ? (8 + 48 * easeOut(pu)).toFixed(1) : 0,
      pingW: pu >= 0 ? (3 * (1 - pu)).toFixed(2) : 0,
      radarTxt,
      fftBase,
      fftBars,
      fftPeaks,
      sec0: sec[0],
      sec1: sec[1],
      sec2: sec[2],
      sec3: sec[3],
      dashOn,
      dashOff,
      stripes,
      temp: String(Math.round(this.temp)),
      tempFill: blinkHot ? "#3a4660" : "#e6edf5",
      barOn,
      barOff,
      flowTxt: "COOLANT FLOW " + Math.round(this.flow * 100) + "%",
      fin0: finP[0],
      fin1: finP[1],
      fin2: finP[2],
      fin3: finP[3],
      fin4: finP[4],
      slot0: slotP[0],
      slot1: slotP[1],
      slot2: slotP[2],
      slot3: slotP[3],
      s0: sc(0),
      s1: sc(1),
      s2: sc(2),
      osc1: osc[0],
      osc2: osc[1],
      osc3: osc[2],
      trigX: trigOn ? (this.trigX - 0.75).toFixed(1) : 0,
      trigW: trigOn ? 1.5 : 0,
      trigTxt: trigOn ? "TRIG \u0394 " + ((this.trigX - 706) / 292 * 10).toFixed(1) + " MS" : "",
      needles: needle(1052, this.g[0].v) + needle(1102, this.g[1].v),
      d0: dtxt[0],
      d1: dtxt[1],
      d2: dtxt[2],
      d3: dtxt[3],
      colon,
      eq,
      tl,
      curX: curX.toFixed(1),
      curY,
      curH: t % 0.8 < 0.45 ? 9 : 0,
      hlY: hlI >= 0 ? 786 + 10 * hlI : 0,
      hlH: hlI >= 0 ? 10 : 0,
      ledOn,
      ledOff
    }));
  }
}
Component.prototype.setState = DCLogic.prototype.setState;
function create(props) {
  return new Component(props || {});
}
function setNow(ms) {
  __now = ms;
}
function pump(ms) {
  __pump(ms);
}
function dispatch(n, e) {
  __dispatch(n, e);
}
function cssVars() {
  return __css;
}
var __hist = [], __real = null;
var __o = { dCores, dCpu, dGpuAt, dDown, dUp, dRd, dWr, dProcPct, dwCalc: Component.prototype.dwCalc };
function __at(t, k) {
  const h = __hist;
  if (!h.length) return 0;
  if (t >= h[h.length - 1].t) return h[h.length - 1][k];
  for (let i = h.length - 1; i > 0; i--) {
    const a = h[i - 1], b = h[i];
    if (t >= a.t) {
      const f = (t - a.t) / Math.max(1e-6, b.t - a.t), va = a[k], vb = b[k];
      return Array.isArray(va) ? va.map((x, j) => x + ((vb[j] === void 0 ? x : vb[j]) - x) * f) : va + (vb - va) * f;
    }
  }
  return h[0][k];
}
const __16 = (c) => {
  const o = [];
  if (!c || !c.length) return o;
  for (let i = 0; i < 16; i++) {
    const a = Math.floor(i * c.length / 16), b = Math.max(a + 1, Math.floor((i + 1) * c.length / 16));
    let s = 0;
    for (let j = a; j < b; j++) s += c[j % c.length];
    o.push(s / (b - a));
  }
  return o;
};
dCores = (t) => __real ? __at(t, "cores") : __o.dCores(t);
dCpu = (t) => __real ? __at(t, "cpu") : __o.dCpu(t);
dGpuAt = (t) => __real ? __at(t, "gpu") : __o.dGpuAt(t);
dDown = (t) => __real ? __at(t, "down") : __o.dDown(t);
dUp = (t) => __real ? __at(t, "up") : __o.dUp(t);
dRd = (t) => __real ? __at(t, "rd") : __o.dRd(t);
dWr = (t) => __real ? __at(t, "wr") : __o.dWr(t);
dProcPct = (i, t) => {
  if (!__real) return __o.dProcPct(i, t);
  const p = __real.topProcs[i];
  return p ? p[1] : 0;
};
Component.prototype.dwCalc = function(t) {
  const D = __o.dwCalc.call(this, t), r = __real;
  if (!r) return D;
  const ok = (v, d) => typeof v === "number" && isFinite(v) ? v : d;
  D.cores = dCores(t);
  D.cpu = dCpu(t);
  D.gpu = dGpuAt(t);
  D.ram = r.ramUsed;
  D.cache = r.cache;
  D.swap = r.swapUsed;
  D.tcpu = ok(r.cpuTemp, D.tcpu);
  D.tgpu = ok(r.gpuTemp, D.tgpu);
  D.tnv = ok(r.nvmeTemp, D.tnv);
  D.vram = r.vram;
  D.gclk = r.gpuClk;
  D.fans = [0, 1, 2].map((i) => r.fans[i] || 0);
  D.down = dDown(t);
  D.up = dUp(t);
  D.rd = dRd(t);
  D.wr = dWr(t);
  D.pw = [r.cpuPower, r.gpuPower, Math.max(0, ok(r.restPower, 34))];
  return D;
};
function feed(comp, r) {
  __real = r;
  const t = comp.dw ? comp.dw.t : comp.t;
  __hist.push({ t, cpu: r.cpu, cores: __16(r.cores), gpu: r.gpu, down: r.down, up: r.up, rd: r.rd, wr: r.wr });
  while (__hist.length > 2 && __hist[0].t < t - 180) __hist.shift();
  const P = PLACEHOLDER, n = r.threads || P.cpu.threads;
  P.cpu.threads = n;
  P.cpu.maxGHz = r.maxGhz || P.cpu.maxGHz;
  P.cpu.baseGHz = r.ghz - 1.4 * r.cpu;
  P.cpu.governor = (r.governor || P.cpu.governor).toUpperCase();
  P.cpu.processes = r.procs;
  P.ram.totalGB = Math.round(r.ramTotal);
  P.disk.rootPct = r.diskPct[0];
  P.disk.homePct = r.diskPct[1];
  P.system.kernel = r.kernel || P.system.kernel;
  P.system.shell = r.shellName || P.system.shell;
  P.system.packages = r.packages || P.system.packages;
  P.system.uptimeStartS = Math.max(0, Math.floor(r.uptime - (comp.dw ? comp.dw.t : 0)));
  Object.assign(PH_TXT, {
    processes: String(r.procs),
    threads: String(n),
    governor: P.cpu.governor,
    maxGHz: PHF(P.cpu.maxGHz, 2) + " GHz",
    kernel: P.system.kernel,
    shell: P.system.shell,
    packages: String(P.system.packages)
  });
  r.topProcs.forEach((p, i) => {
    if (DPROC[i]) DPROC[i][0] = p[0];
  });
}
function post(o) {
  const r = __real;
  if (!r) return o;
  if (r.load1) {
    o.dCpuL1 = r.load1;
    o.dCpuL5 = r.load5;
  }
  return o;
}
function fxu(comp, now) {
  var _a, _b, _c, _d, _e;
  const p = comp.props || {}, sw = comp.dwShaderWin, ge = comp.dwGeo;
  const m = [(_a = comp.mx) != null ? _a : -9999, (_b = comp.my) != null ? _b : -9999, comp.on && !((comp.tbTab || 0) === 0 && comp.mx > 660 && comp.mx < 1900 && comp.my < 760) ? 1 : 0, comp.tbTab || 0];
  const su = SZU.schritt(comp, now);
  return {
    t: now / 1e3,
    m,
    base: typeof FX_BASE === "function" ? FX_BASE(comp) : FX_BASE,
    su,
    wk: sw ? sw[4] : -1,
    zw: ge && sw ? [(su.z[0] - ge[0]) / ge[2] - 16, (su.z[1] - ge[1]) / ge[2] - 72] : [-9999, -9999],
    kbg: ((_c = p.hintergrund) != null ? _c : true) ? 1 : 0,
    kfx: ((_d = p.shader) != null ? _d : true) ? Math.max(0, Math.min(1, ((_e = p.shaderStaerke) != null ? _e : 100) / 100)) : 0
  };
}
function hit(x, y) {
  for (const k in DW_RECT) {
    const r = DW_RECT[k];
    if (x >= r[0] - 8 && x <= r[0] + r[2] + 8 && y >= r[1] - 8 && y <= r[1] + r[3] + 8) return true;
  }
  const e = DSK && DSK.edge || [568, 1992];
  return x >= e[0] && x <= e[1] && y <= 900;
}
function closedStart(comp) {
  const q = comp.iq;
  q.x = 0;
  q.v = 0;
  q.a.x = 0;
  q.a.v = 0;
  q.b.x = 0;
  q.b.v = 0;
  q.tg = 0;
  for (const k in q.t) {
    q.t[k].x = 0;
    q.t[k].v = 0;
  }
}
function isClosed(comp) {
  const q = comp.iq;
  return q.tg === 0 && q.x < 2e-3 && q.a.x < 0.01 && q.b.x < 0.01;
}
function isStill(comp) {
  const q = comp.iq;
  return q.tg === 1 && q.x === 1 && Math.abs(q.a.x - 1) < 6e-4 && Math.abs(q.b.x - 1) < 6e-4;
}
function openNow(comp) {
  closedStart(comp);
  comp.iqOpenH(null);
}
function closeNow(comp) {
  comp.iqCloseH();
}
function keyEvent(k, shift) {
  const e = { key: k, shiftKey: !!shift, _stop: false };
  e.preventDefault = () => {
  };
  e.stopPropagation = () => {
    e._stop = true;
  };
  return e;
}

// GENERATED by design/kit/workers.py - do not edit by hand.
// Computes the dashboard's values (geometry of the rings, bars, histories, texts) with the design's
// logic in a thread of its own; only changed values go to the interface.

var comp = null, sent = {}, props = {}, fnTab = {};

function conv(v, path) {
    if (typeof v === "function") { fnTab[path] = v; return "\u0001" + path; }
    if (Array.isArray(v)) return v.map((x, i) => conv(x, path + "." + i));
    if (v && typeof v === "object") { const o = {}; for (const k in v) o[k] = conv(v[k], path + "." + k); return o; }
    return v;
}

function ev(m) {
    const e = { clientX: m.x || 0, clientY: m.y || 0, _stop: false, target: { value: m.value } };
    e.stopPropagation = () => { e._stop = true; }; e.preventDefault = () => {};
    e.currentTarget = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 2560, height: 1080 }) };
    return e;
}

function handle(m) {
    if (m.type === "init") { props = m.props || {}; comp = create(props); sent = {}; fnTab = {}; if (m.stats) feed(comp, m.stats); return; }
    if (!comp) return;
    if (m.type === "stats") { feed(comp, m.stats); return; }
    if (m.type === "move") { comp.move(ev(m)); return; }
    if (m.type === "leave") { comp.leave(); return; }
    if (m.type === "call") {
        const f = fnTab[m.id], e = ev(m);
        if (typeof f === "function") f(e);
        if (!e._stop && m.bubble && comp.click) comp.click(e);
        return;
    }
    if (m.type === "frame") {
        if (pump) pump(m.now); else setNow(m.now);
        comp.tick(m.now);
        // everything of the design except canvas parts: frame decoration, tiles, widgets
        const o = Object.assign({}, props, comp.renderVals());
        post(o);
        const d = {};
        let n = 0;
        for (const k in o) {
            if (k.indexOf("iq") === 0) continue;          // the design's springs: the interface does those itself
            const v = conv(o[k], k);
            const key = v !== null && typeof v === "object" ? JSON.stringify(v) : v;
            if (k in sent && sent[k] === key) continue;
            sent[k] = key; d[k] = v; n++;
        }
        if (n) WorkerScript.sendMessage({ type: "vals", d: d });
    }
}

WorkerScript.onMessage = function (m) {
    try { handle(m); } catch (e) { WorkerScript.sendMessage({ type: "err", msg: String(e) + " " + (e.stack || "") }); }
};

})();
