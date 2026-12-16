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
const f1 = (v) => (Math.round(v * 10) / 10).toString();
const mix = (a, b, k) => a + (b - a) * k;
const easeOut = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
const easeIn = (u) => Math.pow(clamp(u, 0, 1), 3);
const easeInOut = (u) => {
  u = clamp(u, 0, 1);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};
const backOut = (u) => {
  u = clamp(u, 0, 1);
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
};
const bump = (x, a, w) => x >= a && x < a + w ? Math.sin(Math.PI * (x - a) / w) : 0;
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixCol = (a, b, k) => {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const A = hexRgb(a), B = hexRgb(b);
  return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",") + ")";
};
const S = (x) => ({ x, v: 0 });
const spring = (s, target, k, d, dt) => {
  s.v += (k * (target - s.x) - d * s.v) * dt;
  s.x += s.v * dt;
  return s.x;
};
const inBox = (b, x, y) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];
const dot = (x, y, r) => r <= 0.05 ? "" : "M" + f1(x - r) + " " + f1(y) + "a" + f1(r) + " " + f1(r) + " 0 1 0 " + f1(2 * r) + " 0a" + f1(r) + " " + f1(r) + " 0 1 0 " + f1(-2 * r) + " 0";
const rr4 = (x, y, w, h, tl, tr, br, bl) => {
  if (w <= 0.2 || h <= 0.2) return "";
  const m = Math.min(w, h) / 2;
  tl = Math.min(tl, m);
  tr = Math.min(tr, m);
  br = Math.min(br, m);
  bl = Math.min(bl, m);
  const A = (r, x2, y2) => "A" + f1(r) + " " + f1(r) + " 0 0 1 " + f1(x2) + " " + f1(y2);
  return "M" + f1(x + tl) + " " + f1(y) + "H" + f1(x + w - tr) + A(tr, x + w, y + tr) + "V" + f1(y + h - br) + A(br, x + w - br, y + h) + "H" + f1(x + bl) + A(bl, x, y + h - bl) + "V" + f1(y + tl) + A(tl, x + tl, y) + "Z";
};
const rr = (x, y, w, h, r) => rr4(x, y, w, h, r, r, r, r);
const polar = (cx, cy, R, fn, n = 144) => {
  let s = "";
  for (let i = 0; i < n; i++) {
    const t = TAU * i / n, r = Math.max(0.5, R * fn(t));
    s += (i ? "L" : "M") + f1(cx + Math.cos(t) * r) + " " + f1(cy + Math.sin(t) * r);
  }
  return s + "Z";
};
const SH = {
  cookie9: (u) => 1 + 0.075 * Math.cos(9 * u),
  cookie12: (u) => 1 + 0.055 * Math.cos(12 * u),
  klee4: (u) => 0.7 + 0.3 * Math.pow(Math.abs(Math.cos(2 * u)), 0.55),
  burst: (u) => (1 + 0.16 * Math.cos(10 * u)) / 1.16,
  blume8: (u) => 0.8 + 0.2 * Math.pow(Math.cos(4 * u), 2),
  sunny: (u) => (1 + 0.06 * Math.cos(8 * u)) / 1.06,
  cookie4: (u) => (1 + 0.1 * Math.cos(4 * u)) / 1.1,
  pent: (u) => {
    const n = 5, w = TAU / n;
    const a = ((u + Math.PI / 2) % w + w) % w - w / 2;
    return 0.3 * 0.9 + 0.7 * Math.cos(Math.PI / n) / Math.cos(a);
  },
  pill: (u) => Math.pow(Math.pow(Math.abs(Math.cos(u)), 4) + Math.pow(Math.abs(Math.sin(u) / 0.58), 4), -0.25),
  oval: (u) => 1 / Math.sqrt(Math.pow(Math.cos(u), 2) + Math.pow(Math.sin(u) / 0.7, 2))
};
const rms = (fn) => {
  let s = 0;
  for (let i = 0; i < 360; i++) {
    const v = fn(TAU * i / 360);
    s += v * v;
  }
  return Math.sqrt(s / 360);
};
const HEART = (() => {
  const P = [];
  for (let i = 0; i < 4e3; i++) {
    const s = TAU * i / 4e3;
    P.push([16 * Math.pow(Math.sin(s), 3), -(13 * Math.cos(s) - 5 * Math.cos(2 * s) - 2 * Math.cos(3 * s) - Math.cos(4 * s))]);
  }
  let ax = 0, ay = 0;
  P.forEach((p) => {
    ax += p[0];
    ay += p[1];
  });
  ax /= P.length;
  ay /= P.length;
  const R = new Array(360).fill(0);
  P.forEach(([x, y]) => {
    const a = Math.atan2(y - ay, x - ax), k = (Math.round(a / TAU * 360) % 360 + 360) % 360;
    R[k] = Math.max(R[k], Math.hypot(x - ax, y - ay));
  });
  for (let k = 0; k < 360; k++) if (!R[k]) R[k] = (R[(k + 359) % 360] + R[(k + 1) % 360]) / 2;
  const m = Math.max(...R);
  return R.map((v) => v / m);
})();
const heartFn = (t) => {
  const a = (t / TAU * 360 % 360 + 360) % 360, i = Math.floor(a), f = a - i;
  return mix(HEART[i], HEART[(i + 1) % 360], f);
};
const SEQ = ["burst", "cookie9", "pent", "pill", "sunny", "cookie4", "oval"];
const SEQ_K = SEQ.map((k) => rms(SH.burst) / rms(SH[k]));
const ICONS = { "home": { "p": [[["M", -8.4, 35.4], ["L", -8.4, 10.4], ["L", 8.4, 10.4], ["L", 8.4, 35.4], ["L", 29.1, 35.4], ["L", 29.1, 2], ["L", 41.6, 2], ["L", 0, -35.4], ["L", -41.6, 2], ["L", -29.1, 2], ["L", -29.1, 35.4], ["Z"]]], "w": 83.2, "h": 70.8 }, "magnify": { "p": [[["M", -9.3, -36.4], ["Q", -2.1, -36.4, 4.2, -32.8], ["Q", 10.5, -29.2, 14.1, -23], ["Q", 17.7, -16.8, 17.7, -9.4], ["Q", 17.7, 0.6, 11.2, 8.2], ["L", 12.4, 9.4], ["L", 15.7, 9.4], ["L", 36.5, 30.2], ["L", 30.2, 36.4], ["L", 9.5, 15.6], ["L", 9.5, 12.4], ["L", 8.2, 11.2], ["Q", 0.7, 17.6, -9.3, 17.6], ["Q", -16.8, 17.6, -23, 14], ["Q", -29.2, 10.4, -32.9, 4.2], ["Q", -36.5, -2, -36.5, -9.4], ["Q", -36.5, -16.8, -32.9, -23], ["Q", -29.2, -29.2, -23, -32.8], ["Q", -16.8, -36.4, -9.3, -36.4], ["Z"]], [["M", -9.3, -28], ["Q", -17.2, -28, -22.6, -22.6], ["Q", -28.1, -17.2, -28.1, -9.3], ["Q", -28.1, -1.4, -22.6, 4], ["Q", -17.2, 9.4, -9.3, 9.4], ["Q", -1.5, 9.4, 4, 4], ["Q", 9.5, -1.4, 9.5, -9.3], ["Q", 9.5, -17.2, 4, -22.6], ["Q", -1.6, -28, -9.3, -28], ["Z"]]], "w": 72.9, "h": 72.8 }, "music": { "p": [[["M", 39.6, -37.5], ["L", 39.6, 14.6], ["Q", 39.6, 20.7, 35.2, 24.9], ["Q", 31, 29.1, 24.9, 29.1], ["Q", 18.9, 29.1, 14.7, 24.9], ["Q", 10.5, 20.7, 10.5, 14.7], ["Q", 10.5, 8.6, 14.7, 4.3], ["Q", 18.9, -0, 25, -0], ["Q", 28.2, -0, 31.2, 1.4], ["L", 31.2, -23], ["L", -10.5, -14.3], ["L", -10.5, 22.9], ["Q", -10.5, 29, -14.8, 33.2], ["Q", -19.1, 37.5, -25.1, 37.5], ["Q", -31.2, 37.5, -35.4, 33.2], ["Q", -39.6, 28.9, -39.6, 22.9], ["Q", -39.6, 16.8, -35.4, 12.6], ["Q", -31.2, 8.4, -25.1, 8.4], ["Q", -21.8, 8.4, -18.9, 9.8], ["L", -18.9, -25], ["Z"]]], "w": 79.1, "h": 75 }, "cog": { "p": [[["M", 0, 14.6], ["Q", -6.1, 14.6, -10.4, 10.4], ["Q", -14.6, 6.1, -14.6, -0], ["Q", -14.6, -6.1, -10.4, -10.4], ["Q", -6.1, -14.6, 0, -14.6], ["Q", 6.1, -14.6, 10.4, -10.4], ["Q", 14.6, -6.1, 14.6, -0], ["Q", 14.6, 6.1, 10.4, 10.4], ["Q", 6.1, 14.6, 0, 14.6], ["Z"]], [["M", 31.1, 4.1], ["Q", 31.3, 1.8, 31.2, -0], ["Q", 31.2, -1.8, 31.1, -4.1], ["L", 39.8, -10.9], ["Q", 40.4, -11.5, 40.5, -12.2], ["Q", 40.6, -12.9, 40.2, -13.7], ["L", 31.8, -28.1], ["Q", 31.6, -28.7, 30.9, -29], ["Q", 30.1, -29.3, 29.3, -28.9], ["L", 18.9, -24.8], ["Q", 15.4, -27.5, 11.9, -28.9], ["L", 10.4, -39.8], ["Q", 10.4, -40.6, 9.8, -41.1], ["Q", 9.2, -41.6, 8.4, -41.6], ["L", -8.4, -41.6], ["Q", -9.2, -41.6, -9.8, -41.1], ["Q", -10.4, -40.6, -10.4, -39.8], ["L", -11.9, -28.9], ["Q", -15.4, -27.5, -18.9, -24.8], ["L", -29.3, -28.9], ["Q", -30.1, -29.3, -30.9, -29], ["Q", -31.6, -28.7, -31.8, -28.1], ["L", -40.2, -13.7], ["Q", -40.6, -12.9, -40.5, -12.2], ["Q", -40.4, -11.5, -39.8, -10.9], ["L", -31.1, -4.1], ["Q", -31.3, -1.8, -31.2, -0], ["Q", -31.2, 1.8, -31.1, 4.1], ["L", -39.8, 10.9], ["Q", -40.4, 11.5, -40.5, 12.2], ["Q", -40.6, 12.9, -40.2, 13.7], ["L", -31.8, 28.1], ["Q", -31.6, 28.7, -30.9, 29], ["Q", -30.1, 29.3, -29.3, 28.9], ["L", -18.9, 24.8], ["Q", -15.4, 27.5, -11.9, 28.9], ["L", -10.4, 39.8], ["Q", -10.4, 40.6, -9.8, 41.1], ["Q", -9.2, 41.6, -8.4, 41.6], ["L", 8.4, 41.6], ["Q", 9.2, 41.6, 9.8, 41.1], ["Q", 10.4, 40.6, 10.4, 39.8], ["L", 11.9, 28.9], ["Q", 15.6, 27.3, 18.9, 24.8], ["L", 29.3, 28.9], ["Q", 30.1, 29.3, 30.9, 29], ["Q", 31.6, 28.7, 31.8, 28.1], ["L", 40.2, 13.7], ["Q", 40.6, 12.9, 40.5, 12.2], ["Q", 40.4, 11.5, 39.8, 10.9], ["Z"]]], "w": 81, "h": 83.2 }, "bell": { "p": [[["M", 37.5, 27], ["L", 37.5, 31.2], ["L", -37.5, 31.2], ["L", -37.5, 27], ["L", -29.1, 18.8], ["L", -29.1, -6.2], ["Q", -29.1, -16, -23.4, -23.7], ["Q", -17.6, -31.4, -8.4, -34.2], ["L", -8.4, -35.6], ["Q", -8.4, -38.8, -6, -41.3], ["Q", -3.5, -43.8, 0, -43.8], ["Q", 3.5, -43.8, 6, -41.3], ["Q", 8.4, -38.8, 8.4, -35.6], ["L", 8.4, -34.2], ["Q", 17.6, -31.4, 23.4, -23.7], ["Q", 29.1, -16, 29.1, -6.2], ["L", 29.1, 18.8], ["Z"]], [["M", 8.4, 35.4], ["Q", 8.4, 38.8, 6, 41.3], ["Q", 3.5, 43.8, 0, 43.8], ["Q", -3.5, 43.8, -6, 41.3], ["Q", -8.4, 38.8, -8.4, 35.4], ["Z"]]], "w": 75, "h": 87.6 }, "wifi": { "p": [[["M", 0, 37.5], ["L", 15, 17.6], ["Q", 8.4, 12.5, 0, 12.5], ["Q", -8.4, 12.5, -15, 17.6], ["Z"]], [["M", 0, -37.5], ["Q", -12.5, -37.5, -24, -33.6], ["Q", -35.4, -29.7, -44.9, -22.5], ["L", -37.5, -12.5], ["Q", -29.5, -18.6, -20, -21.8], ["Q", -10.4, -25, 0, -25], ["Q", 10.4, -25, 20, -21.8], ["Q", 29.5, -18.6, 37.5, -12.5], ["L", 44.9, -22.5], ["Q", 35.3, -29.7, 23.9, -33.6], ["Q", 12.5, -37.5, 0, -37.5], ["Z"]], [["M", 0, -12.5], ["Q", -8.2, -12.5, -15.9, -9.9], ["Q", -23.6, -7.2, -30.1, -2.5], ["L", -22.5, 7.4], ["Q", -12.5, -0, 0, -0], ["Q", 12.5, -0, 22.5, 7.4], ["L", 30.1, -2.5], ["Q", 23.7, -7.2, 16, -9.9], ["Q", 8.2, -12.5, 0, -12.5], ["Z"]]], "w": 89.8, "h": 75 }, "battery": { "p": [[["M", 19.5, -33.4], ["L", 12.5, -33.4], ["L", 12.5, -41.6], ["L", -12.5, -41.6], ["L", -12.5, -33.4], ["L", -19.5, -33.4], ["Q", -21.6, -33.4, -23.3, -31.8], ["Q", -25, -30.1, -25, -27.7], ["L", -25, 36.1], ["Q", -25, 38.4, -23.4, 40], ["Q", -21.7, 41.6, -19.5, 41.6], ["L", 19.5, 41.6], ["Q", 21.6, 41.6, 23.3, 40.1], ["Q", 25, 38.5, 25, 36.1], ["L", 25, -27.7], ["Q", 25, -30, 23.3, -31.7], ["Q", 21.6, -33.4, 19.5, -33.4], ["Z"]]], "w": 50, "h": 83.2 }, "night": { "p": [[["M", 25.6, -30.9], ["L", 15.1, -22.7], ["L", 18.8, -10], ["L", 7.8, -17.6], ["L", -3.1, -10], ["L", 0.6, -22.7], ["L", -9.9, -30.9], ["L", 3.4, -31.3], ["L", 7.8, -43.8], ["L", 12.3, -31.3], ["Z"]], [["M", 40.1, -2], ["L", 33.2, 3.1], ["L", 35.8, 11.5], ["L", 28.7, 6.6], ["L", 21.5, 11.5], ["L", 24.1, 3.1], ["L", 17.2, -2], ["L", 25.8, -2.2], ["L", 28.7, -10.4], ["L", 31.5, -2.2], ["Z"]], [["M", 30.7, 18.5], ["Q", 32.3, 18.3, 33.9, 19.6], ["Q", 35.6, 21, 36.1, 22.9], ["Q", 36.6, 24.8, 35.6, 26.3], ["Q", 33.5, 29.4, 31.1, 31.6], ["Q", 23.1, 39.6, 12.3, 42.4], ["Q", 1.6, 45.3, -9.2, 42.4], ["Q", -19.9, 39.6, -27.9, 31.6], ["Q", -35.9, 23.6, -38.7, 12.8], ["Q", -41.4, 2.1, -38.7, -8.7], ["Q", -35.9, -19.4, -27.9, -27.4], ["Q", -25.4, -29.9, -22.6, -31.9], ["Q", -21, -32.9, -19.1, -32.3], ["Q", -17.2, -31.7, -15.9, -30.2], ["Q", -14.6, -28.6, -14.8, -26.8], ["Q", -15.6, -17.8, -12.6, -9], ["Q", -9.5, -0.2, -2.8, 6.5], ["Q", 3.9, 13.2, 12.7, 16.3], ["Q", 21.5, 19.5, 30.7, 18.5], ["Z"]], [["M", 23.9, 26.9], ["Q", 14.9, 26.5, 6.4, 22.8], ["Q", -2.1, 19.1, -8.8, 12.4], ["Q", -15.4, 5.8, -19.1, -2.6], ["Q", -22.8, -11, -23.2, -20], ["Q", -29.1, -13.6, -31, -5.3], ["Q", -32.8, 3.1, -30.5, 11.3], ["Q", -28.1, 19.5, -22, 25.6], ["Q", -15.8, 31.8, -7.6, 34.1], ["Q", 0.6, 36.5, 9, 34.6], ["Q", 17.5, 32.8, 23.9, 26.9], ["Z"]]], "w": 80.1, "h": 87.7 }, "plus": { "p": [[["M", 29.1, 4.1], ["L", 4.1, 4.1], ["L", 4.1, 29.1], ["L", -4.1, 29.1], ["L", -4.1, 4.1], ["L", -29.1, 4.1], ["L", -29.1, -4.1], ["L", -4.1, -4.1], ["L", -4.1, -29.1], ["L", 4.1, -29.1], ["L", 4.1, -4.1], ["L", 29.1, -4.1], ["Z"]]], "w": 58.2, "h": 58.2 }, "heart": { "p": [[["M", 0, 38.2], ["L", -6.1, 32.7], ["Q", -19.6, 20.6, -24.8, 15.1], ["Q", -33.2, 6.5, -37.1, -0.1], ["Q", -41.6, -7.7, -41.6, -15.3], ["Q", -41.6, -21.5, -38.6, -26.8], ["Q", -35.5, -32.1, -30.2, -35.1], ["Q", -25, -38.2, -18.8, -38.2], ["Q", -13.3, -38.2, -8.4, -35.9], ["Q", -3.5, -33.5, 0, -29.6], ["Q", 3.5, -33.5, 8.5, -35.9], ["Q", 13.4, -38.2, 18.8, -38.2], ["Q", 25, -38.2, 30.2, -35.1], ["Q", 35.5, -32.1, 38.6, -26.9], ["Q", 41.6, -21.6, 41.6, -15.3], ["Q", 41.6, -7.7, 37.1, -0.1], ["Q", 33.2, 6.5, 24.8, 15.1], ["Q", 19.5, 20.6, 6.1, 32.7], ["Z"]]], "w": 83.2, "h": 76.4 }, "volHigh": { "p": [[["M", 8.4, -36.5], ["L", 8.4, -27.9], ["Q", 17.4, -25.2, 23.2, -17.5], ["Q", 29.1, -9.8, 29.1, -0], ["Q", 29.1, 9.8, 23.2, 17.5], ["Q", 17.4, 25.2, 8.4, 27.9], ["L", 8.4, 36.5], ["Q", 16.6, 34.5, 23.2, 29.2], ["Q", 29.9, 24, 33.7, 16.4], ["Q", 37.5, 8.8, 37.5, -0], ["Q", 37.5, -8.8, 33.7, -16.4], ["Q", 29.9, -24, 23.2, -29.2], ["Q", 16.6, -34.5, 8.4, -36.5], ["Z"]], [["M", 18.8, -0], ["Q", 18.8, -5.5, 16, -10], ["Q", 13.1, -14.5, 8.4, -16.8], ["L", 8.4, 16.6], ["Q", 13.1, 14.5, 16, 10], ["Q", 18.8, 5.5, 18.8, -0], ["Z"]], [["M", -37.5, -12.5], ["L", -37.5, 12.5], ["L", -20.9, 12.5], ["L", 0, 33.4], ["L", 0, -33.4], ["L", -20.9, -12.5], ["Z"]]], "w": 75, "h": 73 }, "volMed": { "p": [[["M", -28.1, -12.5], ["L", -28.1, 12.5], ["L", -11.5, 12.5], ["L", 9.4, 33.4], ["L", 9.4, -33.4], ["L", -11.5, -12.5], ["Z"]], [["M", 28.1, -0], ["Q", 28.1, -5.5, 25.3, -10], ["Q", 22.5, -14.5, 17.6, -16.8], ["L", 17.6, 16.6], ["Q", 22.5, 14.5, 25.3, 10], ["Q", 28.1, 5.5, 28.1, -0], ["Z"]]], "w": 56.2, "h": 66.8 }, "volLow": { "p": [[["M", -18.8, -12.5], ["L", -18.8, 12.5], ["L", -2, 12.5], ["L", 18.8, 33.4], ["L", 18.8, -33.4], ["L", -2, -12.5], ["Z"]]], "w": 37.6, "h": 66.8 }, "volOff": { "p": [[["M", 0, -33.4], ["L", -8.8, -24.6], ["L", 0, -15.8], ["Z"]], [["M", -32.2, -37.5], ["L", -37.5, -32.2], ["L", -17.8, -12.5], ["L", -37.5, -12.5], ["L", -37.5, 12.5], ["L", -20.9, 12.5], ["L", 0, 33.4], ["L", 0, 5.3], ["L", 17.8, 23], ["Q", 13.1, 26.5, 8.4, 27.9], ["L", 8.4, 36.5], ["Q", 16.8, 34.5, 23.6, 28.9], ["L", 32.2, 37.5], ["L", 37.5, 32.2], ["L", 0, -5.3], ["Z"]], [["M", 29.1, -0], ["Q", 29.1, 5.7, 27, 10.9], ["L", 33.2, 17.4], ["Q", 37.5, 9.2, 37.5, 0.2], ["Q", 37.5, -8.8, 33.7, -16.4], ["Q", 29.9, -24, 23.2, -29.3], ["Q", 16.6, -34.6, 8.4, -36.5], ["L", 8.4, -27.9], ["Q", 17.4, -25.2, 23.2, -17.5], ["Q", 29.1, -9.8, 29.1, -0], ["Z"]], [["M", 18.8, -0], ["Q", 18.8, -5.5, 16, -10], ["Q", 13.1, -14.5, 8.4, -16.8], ["L", 8.4, -7.6], ["L", 18.6, 2.5], ["Q", 18.8, 1.8, 18.8, -0], ["Z"]]], "w": 75, "h": 75 }, "sun": { "p": [[["M", -35.2, 29.3], ["L", -29.3, 35.2], ["L", -21.9, 27.6], ["L", -27.7, 21.7], ["Z"]], [["M", -4.1, 45.6], ["Q", 0, 45.6, 4.1, 45.6], ["Q", 4.1, 45.7, 4.1, 33.3], ["L", -4.1, 33.3], ["Z"]], [["M", 0, -25.1], ["Q", -6.8, -25.1, -12.6, -21.7], ["Q", -18.4, -18.3, -21.7, -12.5], ["Q", -25, -6.8, -25, -0], ["Q", -25, 6.7, -21.7, 12.5], ["Q", -18.4, 18.2, -12.6, 21.6], ["Q", -6.8, 24.9, 0, 24.9], ["Q", 6.8, 24.9, 12.6, 21.6], ["Q", 18.4, 18.2, 21.7, 12.5], ["Q", 25, 6.7, 25, -0], ["Q", 25, -6.8, 21.7, -12.5], ["Q", 18.4, -18.3, 12.6, -21.7], ["Q", 6.8, -25.1, 0, -25.1], ["Z"]], [["M", 33.4, 4.1], ["L", 45.9, 4.1], ["L", 45.9, -4.3], ["L", 33.4, -4.3], ["Z"]], [["M", 21.9, 27.6], ["L", 29.3, 35.2], ["L", 35.2, 29.3], ["L", 27.7, 21.7], ["Z"]], [["M", 35.2, -29.4], ["L", 29.3, -35.3], ["L", 21.9, -27.9], ["L", 27.7, -21.8], ["Z"]], [["M", 4.1, -45.7], ["L", -4.1, -45.7], ["L", -4.1, -33.4], ["L", 4.1, -33.4], ["Z"]], [["M", -33.4, -4.3], ["L", -45.9, -4.3], ["L", -45.9, 4.1], ["L", -33.4, 4.1], ["Z"]], [["M", -21.9, -27.9], ["L", -29.3, -35.3], ["L", -35.2, -29.4], ["L", -27.7, -21.8], ["Z"]]], "w": 91.8, "h": 91.3 }, "pause": { "p": [[["M", 8.4, 29.1], ["L", 25, 29.1], ["L", 25, -29.1], ["L", 8.4, -29.1], ["Z"]], [["M", -25, 29.1], ["L", -8.4, 29.1], ["L", -8.4, -29.1], ["L", -25, -29.1], ["Z"]]], "w": 50, "h": 58.2 }, "play": { "p": [[["M", -22.8, -29.1], ["L", -22.8, 29.1], ["L", 22.8, -0], ["Z"]]], "w": 45.6, "h": 58.2 }, "bt": { "p": [[["M", 14.6, 18], ["L", 6.8, 25.8], ["L", 6.8, 10], ["Z"]], [["M", 6.8, -25.8], ["L", 14.6, -18], ["L", 6.8, -10.2], ["Z"]], [["M", 26.4, -18], ["L", 2.6, -41.6], ["L", -1.4, -41.6], ["L", -1.4, -10.2], ["L", -20.6, -29.1], ["L", -26.4, -23.2], ["L", -3.2, -0], ["L", -26.4, 23.2], ["L", -20.6, 29.1], ["L", -1.4, 10], ["L", -1.4, 41.6], ["L", 2.6, 41.6], ["L", 26.4, 18], ["L", 8.6, -0], ["Z"]]], "w": 52.8, "h": 83.2 }, "btOff": { "p": [[["M", 4.1, -25.8], ["L", 11.9, -18], ["L", 5.3, -11.1], ["L", 11.1, -5.3], ["L", 23.8, -18], ["L", 0, -41.6], ["L", -4.1, -41.6], ["L", -4.1, -20.7], ["L", 4.1, -12.3], ["Z"]], [["M", -27.5, -33.4], ["L", -33.4, -27.5], ["L", -5.9, -0], ["L", -29.1, 23.2], ["L", -23.2, 29.1], ["L", -4.1, 10], ["L", -4.1, 41.6], ["L", 0, 41.6], ["L", 18, 23.8], ["L", 27.5, 33.4], ["L", 33.4, 27.5], ["Z"]], [["M", 4.1, 25.8], ["L", 4.1, 10], ["L", 11.9, 18], ["Z"]]], "w": 66.8, "h": 83.2 }, "wifiOff": { "p": [[["M", -39.9, -37.5], ["L", -45.4, -32.2], ["L", -39.1, -26.2], ["Q", -41.8, -24.4, -44.4, -22.5], ["L", -37, -12.5], ["Q", -33.9, -14.8, -30.2, -17], ["L", -20.8, -7.6], ["Q", -25.7, -5.5, -29.6, -2.5], ["L", -22, 7.4], ["Q", -17.1, 3.9, -11.2, 2], ["L", -0.5, 12.5], ["Q", -8.3, 12.9, -14.5, 17.6], ["L", 0.5, 37.5], ["L", 10.7, 23.8], ["L", 24.3, 37.5], ["L", 29.6, 32.2], ["Z"]], [["M", 0.5, -37.5], ["Q", -12.6, -37.5, -24.9, -33], ["L", -14.9, -23], ["Q", -7.3, -25, 0.5, -25], ["Q", 10.9, -25, 20.5, -21.8], ["Q", 30, -18.6, 38, -12.5], ["L", 45.4, -22.5], ["Q", 35.8, -29.7, 24.4, -33.6], ["Q", 13, -37.5, 0.5, -37.5], ["Z"]], [["M", 0.5, -12.5], ["Q", -2.6, -12.5, -4.2, -12.3], ["L", 9.1, 1], ["Q", 16.7, 2.8, 23, 7.4], ["L", 30.6, -2.5], ["Q", 24.2, -7.2, 16.6, -9.9], ["Q", 8.9, -12.5, 0.5, -12.5], ["Z"]]], "w": 90.8, "h": 75 }, "plane": { "p": [[["M", 33.8, -33.8], ["Q", 35.6, -31.8, 35.6, -29.3], ["Q", 35.6, -26.8, 33.8, -24.8], ["L", 17.6, -8.6], ["L", 26.4, 29.8], ["L", 20.6, 35.6], ["Q", 20.5, 35.6, 4.2, 4.6], ["L", -12, 21], ["L", -10.6, 31.2], ["L", -14.9, 35.6], ["L", -22.2, 22.4], ["L", -35.6, 14.8], ["L", -31.1, 10.4], ["Q", -31.2, 10.4, -20.8, 12], ["L", -4.5, -4], ["L", -35.6, -20.4], ["L", -29.7, -26.4], ["L", 8.6, -17.6], ["L", 24.9, -33.8], ["Q", 26.7, -35.6, 29.3, -35.6], ["Q", 32, -35.6, 33.8, -33.8], ["Z"]]], "w": 71.1, "h": 71.2 }, "check": { "p": [[["M", 36.5, -22], ["L", -13.6, 28], ["L", -36.5, 5.2], ["L", -30.6, -0.8], ["L", -13.6, 16.2], ["L", 30.6, -28], ["Z"]]], "w": 72.9, "h": 56 }, "nightlight": { "p": [[["M", 0, -41.6], ["Q", -8, -41.6, -14.7, -37.7], ["Q", -21.3, -33.8, -25.2, -27.2], ["Q", -29.1, -20.5, -29.1, -12.5], ["Q", -29.1, -5.3, -25.8, 1.1], ["Q", -22.5, 7.4, -16.6, 11.3], ["L", -16.6, 20.9], ["Q", -16.6, 22.7, -15.5, 23.9], ["Q", -14.3, 25, -12.5, 25], ["L", 12.5, 25], ["Q", 14.3, 25, 15.5, 23.9], ["Q", 16.6, 22.7, 16.6, 20.9], ["L", 16.6, 11.3], ["Q", 22.5, 7.4, 25.8, 1.1], ["Q", 29.1, -5.3, 29.1, -12.5], ["Q", 29.1, -20.5, 25.2, -27.2], ["Q", 21.3, -33.8, 14.7, -37.7], ["Q", 8, -41.6, 0, -41.6], ["Z"]], [["M", -12.5, 37.5], ["Q", -12.5, 39.3, -11.4, 40.5], ["Q", -10.2, 41.6, -8.4, 41.6], ["L", 8.4, 41.6], ["Q", 10.2, 41.6, 11.4, 40.5], ["Q", 12.5, 39.3, 12.5, 37.5], ["L", 12.5, 33.4], ["L", -12.5, 33.4], ["Z"]]], "w": 58.2, "h": 83.2 }, "minusC": { "p": [[["M", 20.9, 4.1], ["L", -20.9, 4.1], ["L", -20.9, -4.1], ["L", 20.9, -4.1], ["Z"]], [["M", 0, -41.6], ["Q", -8.2, -41.6, -15.9, -38.5], ["Q", -23.6, -35.4, -29.5, -29.5], ["Q", -35.4, -23.6, -38.5, -15.9], ["Q", -41.6, -8.2, -41.6, -0], ["Q", -41.6, 8.2, -38.5, 15.9], ["Q", -35.4, 23.6, -29.5, 29.5], ["Q", -23.6, 35.4, -15.9, 38.5], ["Q", -8.2, 41.6, 0, 41.6], ["Q", 8.2, 41.6, 15.9, 38.5], ["Q", 23.6, 35.4, 29.5, 29.5], ["Q", 35.4, 23.6, 38.5, 15.9], ["Q", 41.6, 8.2, 41.6, -0], ["Q", 41.6, -8.2, 38.5, -15.9], ["Q", 35.4, -23.6, 29.5, -29.5], ["Q", 23.6, -35.4, 15.9, -38.5], ["Q", 8.2, -41.6, 0, -41.6], ["Z"]]], "w": 83.2, "h": 83.2 }, "b10": { "p": [[["M", 16.6, 25], ["L", -16.6, 25], ["L", -16.6, -25], ["L", 16.6, -25], ["Z"]], [["M", 19.5, -33.4], ["L", 12.5, -33.4], ["L", 12.5, -41.6], ["L", -12.5, -41.6], ["L", -12.5, -33.4], ["L", -19.5, -33.4], ["Q", -21.6, -33.4, -23.3, -31.8], ["Q", -25, -30.1, -25, -27.7], ["L", -25, 36.1], ["Q", -25, 38.4, -23.4, 40], ["Q", -21.7, 41.6, -19.5, 41.6], ["L", 19.5, 41.6], ["Q", 21.6, 41.6, 23.3, 40.1], ["Q", 25, 38.5, 25, 36.1], ["L", 25, -27.7], ["Q", 25, -30, 23.3, -31.7], ["Q", 21.6, -33.4, 19.5, -33.4], ["Z"]]], "w": 50, "h": 83.2 }, "b20": { "p": [[["M", 16.6, 20.9], ["L", -16.6, 20.9], ["L", -16.6, -25], ["L", 16.6, -25], ["Z"]], [["M", 19.5, -33.4], ["L", 12.5, -33.4], ["L", 12.5, -41.6], ["L", -12.5, -41.6], ["L", -12.5, -33.4], ["L", -19.5, -33.4], ["Q", -21.6, -33.4, -23.3, -31.8], ["Q", -25, -30.1, -25, -27.7], ["L", -25, 36.1], ["Q", -25, 38.4, -23.4, 40], ["Q", -21.7, 41.6, -19.5, 41.6], ["L", 19.5, 41.6], ["Q", 21.6, 41.6, 23.3, 40.1], ["Q", 25, 38.5, 25, 36.1], ["L", 25, -27.7], ["Q", 25, -30, 23.3, -31.7], ["Q", 21.6, -33.4, 19.5, -33.4], ["Z"]]], "w": 50, "h": 83.2 }, "b30": { "p": [[["M", 16.6, 12.5], ["L", -16.6, 12.5], ["L", -16.6, -25], ["L", 16.6, -25], ["Z"]], [["M", 19.5, -33.4], ["L", 12.5, -33.4], ["L", 12.5, -41.6], ["L", -12.5, -41.6], ["L", -12.5, -33.4], ["L", -19.5, -33.4], ["Q", -21.6, -33.4, -23.3, -31.8], ["Q", -25, -30.1, -25, -27.7], ["L", -25, 36.1], ["Q", -25, 38.4, -23.4, 40], ["Q", -21.7, 41.6, -19.5, 41.6], ["L", 19.5, 41.6], ["Q", 21.6, 41.6, 23.3, 40.1], ["Q", 25, 38.5, 25, 36.1], ["L", 25, -27.7], ["Q", 25, -30, 23.3, -31.7], ["Q", 21.6, -33.4, 19.5, -33.4], ["Z"]]], "w": 50, "h": 83.2 }, "b40": { "p": [[["M", 16.6, 8.4], ["L", -16.6, 8.4], ["L", -16.6, -25], ["L", 16.6, -25], ["Z"]], [["M", 19.5, -33.4], ["L", 12.5, -33.4], ["L", 12.5, -41.6], ["L", -12.5, -41.6], ["L", -12.5, -33.4], ["L", -19.5, -33.4], ["Q", -21.6, -33.4, -23.3, -31.8], ["Q", -25, -30.1, -25, -27.7], ["L", -25, 36.1], ["Q", -25, 38.4, -23.4, 40], ["Q", -21.7, 41.6, -19.5, 41.6], ["L", 19.5, 41.6], ["Q", 21.6, 41.6, 23.3, 40.1], ["Q", 25, 38.5, 25, 36.1], ["L", 25, -27.7], ["Q", 25, -30, 23.3, -31.7], ["Q", 21.6, -33.4, 19.5, -33.4], ["Z"]]], "w": 50, "h": 83.2 }, "b50": { "p": [[["M", 16.6, 4.1], ["L", -16.6, 4.1], ["L", -16.6, -25], ["L", 16.6, -25], ["Z"]], [["M", 19.5, -33.4], ["L", 12.5, -33.4], ["L", 12.5, -41.6], ["L", -12.5, -41.6], ["L", -12.5, -33.4], ["L", -19.5, -33.4], ["Q", -21.6, -33.4, -23.3, -31.8], ["Q", -25, -30.1, -25, -27.7], ["L", -25, 36.1], ["Q", -25, 38.4, -23.4, 40], ["Q", -21.7, 41.6, -19.5, 41.6], ["L", 19.5, 41.6], ["Q", 21.6, 41.6, 23.3, 40.1], ["Q", 25, 38.5, 25, 36.1], ["L", 25, -27.7], ["Q", 25, -30, 23.3, -31.7], ["Q", 21.6, -33.4, 19.5, -33.4], ["Z"]]], "w": 50, "h": 83.2 }, "b60": { "p": [[["M", 16.6, -0], ["L", -16.6, -0], ["L", -16.6, -25], ["L", 16.6, -25], ["Z"]], [["M", 19.5, -33.4], ["L", 12.5, -33.4], ["L", 12.5, -41.6], ["L", -12.5, -41.6], ["L", -12.5, -33.4], ["L", -19.5, -33.4], ["Q", -21.6, -33.4, -23.3, -31.8], ["Q", -25, -30.1, -25, -27.7], ["L", -25, 36.1], ["Q", -25, 38.4, -23.4, 40], ["Q", -21.7, 41.6, -19.5, 41.6], ["L", 19.5, 41.6], ["Q", 21.6, 41.6, 23.3, 40.1], ["Q", 25, 38.5, 25, 36.1], ["L", 25, -27.7], ["Q", 25, -30, 23.3, -31.7], ["Q", 21.6, -33.4, 19.5, -33.4], ["Z"]]], "w": 50, "h": 83.2 }, "b70": { "p": [[["M", 16.6, -8.4], ["L", -16.6, -8.4], ["L", -16.6, -25], ["L", 16.6, -25], ["Z"]], [["M", 19.5, -33.4], ["L", 12.5, -33.4], ["L", 12.5, -41.6], ["L", -12.5, -41.6], ["L", -12.5, -33.4], ["L", -19.5, -33.4], ["Q", -21.6, -33.4, -23.3, -31.8], ["Q", -25, -30.1, -25, -27.7], ["L", -25, 36.1], ["Q", -25, 38.4, -23.4, 40], ["Q", -21.7, 41.6, -19.5, 41.6], ["L", 19.5, 41.6], ["Q", 21.6, 41.6, 23.3, 40.1], ["Q", 25, 38.5, 25, 36.1], ["L", 25, -27.7], ["Q", 25, -30, 23.3, -31.7], ["Q", 21.6, -33.4, 19.5, -33.4], ["Z"]]], "w": 50, "h": 83.2 }, "b80": { "p": [[["M", 16.6, -12.5], ["L", -16.6, -12.5], ["L", -16.6, -25], ["L", 16.6, -25], ["Z"]], [["M", 19.5, -33.4], ["L", 12.5, -33.4], ["L", 12.5, -41.6], ["L", -12.5, -41.6], ["L", -12.5, -33.4], ["L", -19.5, -33.4], ["Q", -21.6, -33.4, -23.3, -31.8], ["Q", -25, -30.1, -25, -27.7], ["L", -25, 36.1], ["Q", -25, 38.4, -23.4, 40], ["Q", -21.7, 41.6, -19.5, 41.6], ["L", 19.5, 41.6], ["Q", 21.6, 41.6, 23.3, 40.1], ["Q", 25, 38.5, 25, 36.1], ["L", 25, -27.7], ["Q", 25, -30, 23.3, -31.7], ["Q", 21.6, -33.4, 19.5, -33.4], ["Z"]]], "w": 50, "h": 83.2 }, "b90": { "p": [[["M", 16.6, -16.6], ["L", -16.6, -16.6], ["L", -16.6, -25], ["L", 16.6, -25], ["Z"]], [["M", 19.5, -33.4], ["L", 12.5, -33.4], ["L", 12.5, -41.6], ["L", -12.5, -41.6], ["L", -12.5, -33.4], ["L", -19.5, -33.4], ["Q", -21.6, -33.4, -23.3, -31.8], ["Q", -25, -30.1, -25, -27.7], ["L", -25, 36.1], ["Q", -25, 38.4, -23.4, 40], ["Q", -21.7, 41.6, -19.5, 41.6], ["L", 19.5, 41.6], ["Q", 21.6, 41.6, 23.3, 40.1], ["Q", 25, 38.5, 25, 36.1], ["L", 25, -27.7], ["Q", 25, -30, 23.3, -31.7], ["Q", 21.6, -33.4, 19.5, -33.4], ["Z"]]], "w": 50, "h": 83.2 }, "bOut": { "p": [[["M", 16.6, 33.4], ["L", -16.6, 33.4], ["L", -16.6, -25], ["L", 16.6, -25], ["Z"]], [["M", 19.5, -33.4], ["L", 12.5, -33.4], ["L", 12.5, -41.6], ["L", -12.5, -41.6], ["L", -12.5, -33.4], ["L", -19.5, -33.4], ["Q", -21.6, -33.4, -23.3, -31.8], ["Q", -25, -30.1, -25, -27.7], ["L", -25, 36.1], ["Q", -25, 38.4, -23.4, 40], ["Q", -21.7, 41.6, -19.5, 41.6], ["L", 19.5, 41.6], ["Q", 21.6, 41.6, 23.3, 40.1], ["Q", 25, 38.5, 25, 36.1], ["L", 25, -27.7], ["Q", 25, -30, 23.3, -31.7], ["Q", 21.6, -33.4, 19.5, -33.4], ["Z"]]], "w": 50, "h": 83.2 } };
const icon = (name, x, y, size, o = {}) => {
  var _a, _b;
  const ic = ICONS[name];
  if (!ic) return "";
  const u = size / 100, sx = (_a = o.sx) != null ? _a : 1, sy = (_b = o.sy) != null ? _b : 1, kx = Math.tan(o.kx || 0), rot = o.rot || 0, ax = o.ax || 0, ay = o.ay || 0;
  const c = Math.cos(rot), s = Math.sin(rot), ox = x + (o.dx || 0) + ax, oy = y + (o.dy || 0) + ay;
  const tf = (px, py) => {
    let X = px * u - ax, Y = py * u - ay;
    X *= sx;
    Y *= sy;
    X += kx * Y;
    return f1(ox + X * c - Y * s) + " " + f1(oy + X * s + Y * c);
  };
  let out = "";
  ic.p.forEach((part, pi) => {
    const off = o.part ? o.part(pi) : 0;
    for (const op of part) {
      out += op[0];
      for (let i = 1; i < op.length; i += 2) out += tf(op[i], op[i + 1] + off) + " ";
    }
  });
  return out;
};
const iconH = (name, size) => ICONS[name].h * size / 100;
const BAND = "#2a2930", SCH = "#36343c", PRIM = "#d0bcff", ONP = "#381e72", SEC = "#4a4458", TER = "#efb8c8", ONT = "#492532", TERC = "#633b48", ONTC = "#ffd8e4";
const ONS = "#e6e0e9", ONSV = "#cac4d0", ONSECC = "#e8def8", ONPC = "#eaddff";
const NAVY = [62, 142, 222, 302];
const NAV_ICONS = ["home", "magnify", "music", "cog"];
const NAV_LBL = ["Start", "Suche", "Musik", "Mehr"];
const LX = 640.36, LY = 779.64, RX = 1919.64, RY = 779.64;
const TILE_W = 344 / 3;
const CLK_CX = [1227, 1252, 1272.5, 1293, 1322];
const BRI_STOPS = [532, 555.6, 579.2, 602.8, 626.4, 650];
const SPARKS = [[-14, -9], [13, -12], [15, 7]];
const TRACKS = [
  // track 1 = PLACEHOLDER.media (identical to the island and the media window)
  { t: "Midnight City", a: "M83", sh: "cookie9", cov: "#efb8c8", covOn: "#492532", p: "#d0bcff", pOn: "#381e72" },
  { t: "Fine Night", a: "Matugen", sh: "cookie4", cov: "#ffb4ab", covOn: "#690005", p: "#a8c7ff", pOn: "#00315f" },
  { t: "Tonal Spot", a: "Seed", sh: "blume8", cov: "#a0cfd2", covOn: "#00373a", p: "#9fd49a", pOn: "#00390f" },
  { t: "Vibrant", a: "Hue Shift", sh: "cookie12", cov: "#ffb4ab", covOn: "#690005", p: "#a8c7ff", pOn: "#00315f" },
  { t: "Fruit Salad", a: "Expressive", sh: "pent", cov: "#c6c0ff", covOn: "#2e2a74", p: "#ffb874", pOn: "#4b2800" },
  { t: "Rainbow", a: "Content", sh: "cookie4", cov: "#f2d36e", covOn: "#3c2f00", p: "#e9b6f2", pOn: "#47204f" }
];
const BOX = {
  nav: [566, 40, 662, 345],
  vol: [588, 496, 640, 704],
  bri: [1920, 496, 1972, 704],
  cover: [758, 776, 818, 836],
  wave: [820, 808, 1020, 832],
  play: [1034, 780, 1086, 832],
  clock: [1130, 770, 1430, 842],
  tiles: [1454, 770, 1814, 842],
  bell: [1914, 40, 1978, 100],
  wlan: [1914, 122, 1978, 182],
  akku: [1914, 202, 1978, 262],
  ruhe: [1914, 282, 1978, 342]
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
const FX_BG = `const vec3 B0=vec3(0.1294,0.1216,0.1490); const vec3 PC=vec3(0.3098,0.2157,0.5451); const vec3 SC=vec3(0.2902,0.2667,0.3451); const vec3 TC=vec3(0.3882,0.2314,0.2824); const vec3 HI=vec3(0.2118,0.2039,0.2314); const vec3 HH=vec3(0.1686,0.1608,0.1882); const vec3 PR=vec3(0.8157,0.7373,1.0000); const vec3 TE=vec3(0.9373,0.7216,0.7843);
vec3 tn(vec3 c){return mix(B0,c,SZS);}
vec2 dreh(vec2 p,float a){float c=cos(a);float s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
void FL(inout vec3 c,vec3 col,float d){c=mix(c,col,AA(d));}
float pol(vec2 p,float r,float n,float a){return length(p)-r*(1.0+a*cos(n*atan(p.y,p.x)));}
float kap(vec2 p,vec2 h){return length(vec2(max(abs(p.x)-(h.x-h.y),0.0),p.y))-h.y;}
vec3 pat(float k,vec2 l,vec2 s,float t,vec2 m){
  vec3 c=B0; float mn=min(s.x,s.y); float r=mn*0.36; vec2 q=l-s*0.5-clamp((m-s*0.5)*0.03,-9.0,9.0)*uZ.z;
  if(k<0.5){ // CPU: cookie with 12 points, turns with the load
    FL(c,tn(PC),pol(dreh(q,uPh[0]*0.25),r,12.0,0.07)); FL(c,tn(HI),length(q)-r*0.42);
  }
  else if(k<1.5){ // RAM: four stacked pills, fill up from the bottom
    for(int i=0;i<4;i++){ float fi=float(i); vec2 p=q-vec2(0.0,(fi-1.5)*r*0.54); vec2 hb=vec2(r*1.05,r*0.21); float d=kap(p,hb); FL(c,tn(HI),d);
      float fu=clamp(uD[1]*4.0-(3.0-fi),0.0,1.0); FL(c,tn(PC),max(d,p.x-(-hb.x+2.0*hb.x*fu))); }
  }
  else if(k<2.5){ // Temperature: sun, the points breathe
    FL(c,tn(TC),pol(dreh(q,uPh[2]*0.08),r*0.92,10.0,0.07+0.05*sin(uPh[2]*0.6))); FL(c,tn(mix(TC,TE,0.22)),length(q)-r*0.46);
  }
  else if(k<3.5){ // GPU: soft pentagon, tilts slowly
    vec2 p=dreh(q,-1.5708+0.4*sin(uPh[3]*0.35)); FL(c,tn(SC),pol(p,r,5.0,0.07)); FL(c,tn(HI),pol(p,r*0.5,5.0,0.07));
  }
  else if(k<4.5){ // Fan: cloverleaf as a pinwheel, turns with the speed
    FL(c,tn(PC),pol(dreh(q,uPh[4]*0.6),r*0.9,4.0,0.2)); FL(c,tn(HI),length(q)-r*0.2);
  }
  else if(k<5.5){ // Netzwerk: zwei Ovale wandern gegeneinander
    float o=r*0.36*sin(uPh[5]*0.4); vec2 ra=vec2(r*0.55,r*0.82); float da=(length((q-vec2(-r*0.2,o))/ra)-1.0)*ra.x; float db=(length((q-vec2(r*0.2,-o))/ra)-1.0)*ra.x;
    FL(c,tn(PC),da); FL(c,tn(TC),db); FL(c,tn(HI),max(da,db));
  }
  else if(k<6.5){ // Storage: cookie with 4 points, turns very slowly
    FL(c,tn(SC),pol(dreh(q,uPh[6]*0.04),r,4.0,0.09)); FL(c,tn(HI),length(q)-r*0.3);
  }
  else if(k<7.5){ // Processes: star with many points
    FL(c,tn(PC),pol(dreh(q,uPh[7]*0.1),r*0.95,16.0,0.09+0.02*sin(uPh[7]*0.5))); FL(c,tn(HI),length(q)-r*0.38);
  }
  else if(k<8.5){ // Performance: flower, grows with the watts
    float rf=mn*(0.24+0.14*uD[8]); FL(c,tn(TC),pol(dreh(q,uPh[8]*0.12),rf,8.0,0.14)); FL(c,tn(PC),length(q)-rf*0.3);
  }
  else if(k<9.5){ // System: cookie with 9 points, almost still
    FL(c,tn(SC),pol(dreh(q,uPh[9]*0.03),r,9.0,0.06)); FL(c,tn(HH),length(q)-r*0.62);
  }
  else if(k<10.5){ // Notes: square <-> squircle, deforms very slowly
    float n=3.0+1.6*sin(uPh[10]*0.2); FL(c,tn(HH),pow(pow(abs(q.x),n)+pow(abs(q.y),n),1.0/n)-r*0.95);
  }
  else if(k<11.5){ // Energie: Halbmond wandert
    vec2 p=q-vec2(r*0.5*sin(uPh[11]*0.25),-r*0.15*cos(uPh[11]*0.25)); FL(c,tn(PC),max(length(p)-r*0.8,-(length(p-vec2(r*0.38,-r*0.18))-r*0.68)));
  }
  else if(k<12.5){ // Switches: pill, the knob glides
    FL(c,tn(HI),kap(q,vec2(r*1.0,r*0.42))); FL(c,tn(mix(PC,PR,0.3)),length(q-vec2(r*0.58*sin(uPh[12]*0.5),0.0))-r*0.32);
  }
  else { // Updates: a drop sinks and comes back
    vec2 p=q-vec2(0.0,r*0.3*sin(uPh[13]*0.4)); float w=r*0.6*clamp((p.y+r*0.9)/(r*1.05),0.0,1.0);
    FL(c,tn(TC),min(length(p-vec2(0.0,r*0.25))-r*0.6,max(abs(p.x)-w,max(-(p.y+r*0.9),p.y-r*0.25))));
  }
  return c;
}
bool dash(vec2 p,float t,inout vec3 c){
  float k=-1.0; vec2 o=vec2(0.0); vec2 sz=vec2(1.0);
  if(p.x>1500.0&&p.x<1876.0&&p.y>124.0&&p.y<398.0){ k=0.0; o=vec2(1500.0,124.0); sz=vec2(376.0,274.0); }
  if(p.x>684.0&&p.x<1060.0&&p.y>124.0&&p.y<234.0){ k=1.0; o=vec2(684.0,124.0); sz=vec2(376.0,110.0); }
  if(p.x>684.0&&p.x<856.0&&p.y>288.0&&p.y<398.0){ k=2.0; o=vec2(684.0,288.0); sz=vec2(172.0,110.0); }
  if(p.x>888.0&&p.x<1060.0&&p.y>288.0&&p.y<398.0){ k=3.0; o=vec2(888.0,288.0); sz=vec2(172.0,110.0); }
  if(p.x>1092.0&&p.x<1468.0&&p.y>452.0&&p.y<562.0){ k=4.0; o=vec2(1092.0,452.0); sz=vec2(376.0,110.0); }
  if(p.x>1092.0&&p.x<1468.0&&p.y>124.0&&p.y<234.0){ k=5.0; o=vec2(1092.0,124.0); sz=vec2(376.0,110.0); }
  if(p.x>1092.0&&p.x<1264.0&&p.y>288.0&&p.y<398.0){ k=6.0; o=vec2(1092.0,288.0); sz=vec2(172.0,110.0); }
  if(p.x>888.0&&p.x<1060.0&&p.y>452.0&&p.y<726.0){ k=7.0; o=vec2(888.0,452.0); sz=vec2(172.0,274.0); }
  if(p.x>1296.0&&p.x<1468.0&&p.y>288.0&&p.y<398.0){ k=8.0; o=vec2(1296.0,288.0); sz=vec2(172.0,110.0); }
  if(p.x>684.0&&p.x<856.0&&p.y>452.0&&p.y<726.0){ k=9.0; o=vec2(684.0,452.0); sz=vec2(172.0,274.0); }
  if(p.x>1092.0&&p.x<1468.0&&p.y>616.0&&p.y<726.0){ k=10.0; o=vec2(1092.0,616.0); sz=vec2(376.0,110.0); }
  if(p.x>1500.0&&p.x<1876.0&&p.y>452.0&&p.y<562.0){ k=11.0; o=vec2(1500.0,452.0); sz=vec2(376.0,110.0); }
  if(p.x>1500.0&&p.x<1672.0&&p.y>616.0&&p.y<726.0){ k=12.0; o=vec2(1500.0,616.0); sz=vec2(172.0,110.0); }
  if(p.x>1704.0&&p.x<1876.0&&p.y>616.0&&p.y<726.0){ k=13.0; o=vec2(1704.0,616.0); sz=vec2(172.0,110.0); }
  if(k<-0.5) return false;
  SZS=0.55; c=pat(k,p-o,sz,t,uZ.xy-o); return true;
}
void main(){
  vec2 p=P(); vec3 c=C(12.0,10.0,15.0); float t=uT;
  if(uK>0.5){
    if(uWk>-0.5&&gl_FragCoord.x>-1.0){ vec2 q=P(); if(q.x>40.0&&q.x<468.0&&q.y>204.0&&q.y<956.0){ SZS=0.9; gl_FragColor=vec4(pat(uWk,q-vec2(40.0,204.0),vec2(428.0,752.0),uT,uZw),1.0); return; } }
    if(uM.w<0.5){ vec3 dc=vec3(0.0); if(dash(P(),uT,dc)){ gl_FragColor=vec4(dc,1.0); return; } }
    vec2 q=p+vec2(t*7.0,-t*4.0); vec2 ce=floor(q/118.0); vec2 l=q-ce*118.0-59.0;
    if(H(ce+0.7)>0.3){
      l-=vec2(H(ce+1.3)-0.5,H(ce+2.1)-0.5)*40.0;
      float R=14.0+16.0*H(ce+3.7); float n=4.0+floor(H(ce+5.1)*6.0);
      float a=atan(l.y,l.x)+t*(H(ce+6.3)-0.5)*0.8;
      float d=length(l)-R*(1.0+0.12*cos(n*a));
      float hc=H(ce+8.9);
      vec3 sc= hc<0.4?C(27.0,24.0,34.0):(hc<0.75?C(32.0,27.0,44.0):(hc<0.92?C(24.0,22.0,30.0):C(38.0,26.0,36.0)));
      c=mix(c,sc,E(d));
    }
  }
  gl_FragColor=vec4(c,1.0);
}`;
const FX_FX = `void main(){
  vec2 p=P(); vec4 o=vec4(0.0); float k=uK; float t=uT;
  auf(o,C(30.0,24.0,46.0),0.08*k);
  float f=FEIN(6.0); vec2 q=p-6.0*floor(p/6.0)-3.0; float hd=step(length(q),0.9);
  auf(o,C(230.0,224.0,240.0),mix(0.07,hd,f)*0.025*k);
  if(uM.z>0.5){
    float f1=fract(t*0.6); float f2=fract(t*0.6+0.5); float r1=f1*170.0; float r2=f2*170.0; float dm=length(p-uM.xy);
    if(abs(dm-r1)<1.6*(1.0-f1)) auf(o,C(208.0,188.0,255.0),0.35*k);
    if(abs(dm-r2)<1.6*(1.0-f2)) auf(o,C(239.0,184.0,201.0),0.3*k);
  }
  gl_FragColor=o;
}`;
const FX_BASE = FXGL.hex("#0f0d13");
const DSK = { "seg": "smooth", "ring": "smooth", "shape": "round", "deco": "none", "name": "matugen", "fanBl": 5, "edge": [568, 1992], "ws": 1, "lw": { "cpu": 21.9, "ram": 21.9, "temp": 73, "gpu": 21.9, "fan": 43.8, "net": 58.4, "disk": 58.4, "proc": 58.4, "power": 58.4, "sys": 43.8, "note": 51.1, "energy": 51.1, "sw": 58.4, "upd": 51.1 }, "cw": 7.3, "c": { "acc": "#d0bcff", "acc2": "#efb8c8", "warn": "#f2b8b5", "hi": "#e6e0e9", "tx": "#cac4d0", "dim": "#b4afbd", "off": "#36343b", "mid": "#4a4458", "line": "#2b2930", "line2": "#49454f", "sel": "#4a4458", "btn": "rgba(33, 31, 38, 0.6)", "edge": "#2b2930", "htx": "#e8def8", "hon": "#381e72", "hbar": "#4a4458", "sc": "#625b71" }, "f": { "lab": "600 11px Google Sans Flex, sans-serif", "hf": "600 11px Google Sans Flex, sans-serif", "txt": "500 11px Google Sans Flex, sans-serif", "n14": "600 14px Google Sans Flex, sans-serif", "n22": "600 22px Google Sans Flex, sans-serif" }, "ohneLauf": {}, "wv": { "cpu": 15, "ram": 14, "temp": 27, "gpu": 32, "fan": 22, "net": 26, "disk": 24, "proc": 35, "power": 19, "sys": 15, "note": 10, "energy": 26, "sw": 10, "upd": 16 } };
const DW_RECT = { "cpu": [1490, 92, 396, 316], "ram": [674, 92, 396, 152], "temp": [674, 256, 192, 152], "gpu": [878, 256, 192, 152], "fan": [1082, 420, 396, 152], "net": [1082, 92, 396, 152], "disk": [1082, 256, 192, 152], "proc": [878, 420, 192, 316], "power": [1286, 256, 192, 152], "sys": [674, 420, 192, 316], "note": [1082, 584, 396, 152], "energy": [1490, 420, 396, 152], "sw": [1490, 584, 192, 152], "upd": [1694, 584, 192, 152], "kal": [86, 92, 192, 152], "weck": [290, 92, 192, 152], "timer": [86, 256, 192, 152], "welt": [290, 256, 192, 152], "todo": [86, 420, 192, 152], "clip": [290, 420, 192, 152], "shot": [86, 584, 192, 152], "farbe": [290, 584, 192, 152], "wlan": [2078, 92, 192, 152], "bt": [2282, 92, 192, 152], "ping": [2078, 256, 192, 152], "dl": [2282, 256, 192, 152], "akku": [2078, 420, 192, 152], "lw": [2282, 420, 192, 152], "dienst": [2078, 584, 192, 152], "mel": [2282, 584, 192, 152] };
const DW_LED = {};
const DW_BOX = {};
const DW_ORDER = ["cpu", "ram", "temp", "gpu", "fan", "net", "disk", "proc", "power", "sys", "note", "energy", "sw", "upd", "kal", "weck", "timer", "welt", "todo", "clip", "shot", "farbe", "wlan", "bt", "ping", "dl", "akku", "lw", "dienst", "mel"];
const DW_NAME = { "cpu": "CPU", "ram": "RAM", "temp": "Temperatur", "gpu": "GPU", "fan": "L\xFCfter", "net": "Netzwerk", "disk": "Speicher", "proc": "Prozesse", "power": "Performance", "sys": "System", "note": "Notizen", "energy": "Energie", "sw": "Schalter", "upd": "Updates", "kal": "Kalender", "weck": "Wecker", "timer": "Timer", "welt": "Weltuhr", "todo": "Aufgaben", "clip": "Ablage", "shot": "Aufnahme", "farbe": "Color", "wlan": "WLAN", "bt": "Bluetooth", "ping": "Ping", "dl": "Downloads", "akku": "Akku", "lw": "Laufwerke", "dienst": "Dienste", "mel": "Mitteilungen" };
const DW_SUB = { cpu: "Processor with 16 threads", ram: "Arbeitsspeicher", temp: "Alle Sensoren", gpu: "Grafikkarte", fan: "K\xFChlung", net: "wlan0 is connected", disk: "Drives, input and output", proc: "Laufende Prozesse", power: "Leistungsaufnahme", sys: "Systeminformationen", note: "Drei Notizen", energy: "Herunterfahren, Neustart, Sperren", sw: "Switches and sliders", upd: "pacman and AUR", kal: "Month and events", weck: "Alarm times and snooze", timer: "Focus and breaks", welt: "Uhrzeit in anderen St\xE4dten", todo: "List for today", clip: "Clipboard history", shot: "Screenshot and video", farbe: "Palette color picker", wlan: "Networks and VPN", bt: "Devices and search", ping: "Latency to three targets", dl: "Laufende \xDCbertragungen", akku: "Charge and power profile", lw: "Partitions and removable media", dienst: "systemd and journal", mel: "Benachrichtigungen" };
const DN = (i, t) => Math.sin(t * 0.7 + i * 1.3) * 0.5 + Math.sin(t * 1.9 + i * 2.7) * 0.3 + Math.sin(t * 0.23 + i) * 0.2;
const dcl = (v, a, b) => Math.max(a, Math.min(b, v));
let DRV = 1;
const DW_PH = [0.34, 0.7];
const IQ_HW = 740, IQ_H = 950;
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
const fanP = (cx, cy, rh, rr2, n, rot) => {
  let s = "";
  const sw = 0.95, wr = Math.PI * 2 / n * 0.42, wt = Math.PI * 2 / n * 0.52;
  for (let i = 0; i < n; i++) {
    const a = rot + i * Math.PI * 2 / n, rm = (rh + rr2) / 2;
    s += "M" + PT(cx, cy, rh, a) + "Q" + PT(cx, cy, rm, a + sw * 0.45) + " " + PT(cx, cy, rr2, a + sw) + "A" + q1(rr2) + " " + q1(rr2) + " 0 0 1 " + PT(cx, cy, rr2, a + sw + wt) + "Q" + PT(cx, cy, rm, a + sw * 0.45 + wr * 1.1) + " " + PT(cx, cy, rh, a + wr) + "Z";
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
const TB = { act: "#4a4458", actfg: "#e8def8", actbd: "#4a4458", bg: "#2a2930", fg: "#cac4d0", bd: "#2a2930" };
const TVC = { "tog": ["#cac4d0", "#e8def8"], "tbg": ["transparent", "#4a4458"], "q": { "fg": ["#e6e0e9", "#e8def8"], "bg": ["transparent", "#4a4458"], "sub": ["#b4afbd", "#e8def8"], "mk": ["", "\u25B6", "\u275A\u275A"] }, "qn": 8, "bins": 30, "viz": [{ "kind": "lines", "x": 736, "y": 482, "w": 452, "h": 140, "n": 21, "center": true, "min": 12 }], "wave": { "x": 48, "y": 412, "w": 604, "amp": 4, "len": 26, "gap": 10 }, "tc": [[3, "#a8c7ff"], [6, "#a0cfd2"], [9, "#9fd49a"], [99, "#ffb874"]], "sub": { "n": 8, "step": 3, "suf": ":00", "fg": ["#cac4d0", "#e6e0e9", "#eaddff"], "bg": ["#2b2930", "#36343b", "#4f378b"] }, "days": { "fg": ["#e6e0e9", "#eaddff"], "bg": ["#2b2930", "#4f378b"], "sub": ["#d0bcff", "#eaddff"], "bd": ["#36343b", "#625b71"] }, "au": { "cava": { "x": 540, "y": 62, "w": 644, "h": 134, "n": 46, "gap": 5, "kind": "bars" }, "grad": ["tvaMatb", "tvaMatm"], "chip": { "fg": ["#cac4d0", "#e8def8"], "bg": ["transparent", "#4a4458"], "bd": ["transparent", "#e8def8"] }, "row": { "fg": ["#e6e0e9", "#e8def8"], "bg": ["transparent", "#4a4458"], "bd": ["#36343b", "#d0bcff"], "sub": ["#cac4d0", "#381e72"], "dot": "#e8def8" }, "pre": { "fg": ["#cac4d0", "#e8def8"], "bg": ["transparent", "#4a4458"], "bd": ["#49454f", "#4a4458"], "sub": ["#b4afbd", "#e8def8"], "cc": ["transparent", "#e8def8"], "mw": 96, "mh": 20 }, "eq": { "x": 540, "y": 440, "w": 288, "h": 112 }, "meter": { "n": 24, "c": ["#36343b", "#d0bcff", "#d0bcff", "#f2b8b5"] }, "sw": { "bg": ["#36343b", "#d0bcff"], "on": "24px", "off": "2px", "knob": ["#cac4d0", "#381e72"] }, "talk": ["#2b2930", "#d0bcff", "#cac4d0", "#381e72"], "warn": "#f2b8b5", "tx": "#381e72", "dim": "#cac4d0", "hi": "#381e72", "acc": "#d0bcff", "track": "#4a4458", "fill": "#d0bcff" }, "ga": { "ft": { "x": 736, "y": 236, "w": 452, "h": 130, "bars": 40 }, "row": { "fg": ["#e6e0e9", "#eaddff"], "bg": ["#2b2930", "#4f378b"], "bd": ["#4a4458", "#eaddff"], "sub": ["#e8def8", "#4f378b"], "dot": "#d0bcff" }, "pad": { "fill": "#d0bcff", "low": "#f2b8b5", "ch": "#9fd49a", "off": "#4a4458", "fg": ["#b4afbd", "#e6e0e9"] }, "sw": { "bg": ["#36343b", "#d0bcff"], "on": "24px", "off": "4px", "knob": ["#cac4d0", "#381e72"] }, "chip": { "fg": ["#cac4d0", "#e8def8"], "bg": ["transparent", "#4a4458"], "bd": ["#49454f", "#4a4458"] }, "acc": "#d0bcff", "dim": "#cac4d0", "spike": "#efb8c8", "bar": "#d0bcff", "gc": ["clip-path: polygon(50.0% 0.0%, 54.3% 1.4%, 58.0% 4.7%, 61.2% 8.3%, 64.4% 10.5%, 68.2% 10.9%, 73.0% 10.2%, 78.0% 10.0%, 82.1% 11.7%, 84.5% 15.5%, 85.2% 20.4%, 85.4% 25.2%, 86.4% 29.0%, 89.1% 31.8%, 93.2% 34.3%, 97.2% 37.4%, 99.2% 41.3%, 98.6% 45.7%, 96.0% 50.0%, 93.0% 53.8%, 91.4% 57.3%, 91.7% 61.2%, 93.2% 65.7%, 94.3% 70.6%, 93.3% 75.0%, 90.0% 78.0%, 85.2% 79.6%, 80.5% 80.5%, 77.0% 82.2%, 74.8% 85.4%, 73.0% 89.8%, 70.6% 94.3%, 67.1% 97.0%, 62.6% 97.2%, 58.0% 95.3%, 53.8% 93.0%, 50.0% 92.0%, 46.2% 93.0%, 42.0% 95.3%, 37.4% 97.2%, 32.9% 97.0%, 29.4% 94.3%, 27.0% 89.8%, 25.2% 85.4%, 23.0% 82.2%, 19.5% 80.5%, 14.8% 79.6%, 10.0% 78.0%, 6.7% 75.0%, 5.7% 70.6%, 6.8% 65.7%, 8.3% 61.2%, 8.6% 57.3%, 7.0% 53.8%, 4.0% 50.0%, 1.4% 45.7%, 0.8% 41.3%, 2.8% 37.4%, 6.8% 34.3%, 10.9% 31.8%, 13.6% 29.0%, 14.6% 25.2%, 14.8% 20.4%, 15.5% 15.5%, 17.9% 11.7%, 22.0% 10.0%, 27.0% 10.2%, 31.8% 10.9%, 35.6% 10.5%, 38.8% 8.3%, 42.0% 4.7%, 45.7% 1.4%); background: #efb8c8", "clip-path: polygon(50.0% 0.0%, 54.3% 0.8%, 58.3% 3.1%, 61.6% 6.5%, 64.3% 10.8%, 66.2% 15.3%, 67.5% 19.7%, 68.5% 23.5%, 69.7% 26.6%, 71.2% 28.8%, 73.4% 30.3%, 76.5% 31.5%, 80.3% 32.5%, 84.7% 33.8%, 89.2% 35.7%, 93.5% 38.4%, 96.9% 41.7%, 99.2% 45.7%, 100.0% 50.0%, 99.2% 54.3%, 96.9% 58.3%, 93.5% 61.6%, 89.2% 64.3%, 84.7% 66.2%, 80.3% 67.5%, 76.5% 68.5%, 73.4% 69.7%, 71.2% 71.2%, 69.7% 73.4%, 68.5% 76.5%, 67.5% 80.3%, 66.2% 84.7%, 64.3% 89.2%, 61.6% 93.5%, 58.3% 96.9%, 54.3% 99.2%, 50.0% 100.0%, 45.7% 99.2%, 41.7% 96.9%, 38.4% 93.5%, 35.7% 89.2%, 33.8% 84.7%, 32.5% 80.3%, 31.5% 76.5%, 30.3% 73.4%, 28.8% 71.2%, 26.6% 69.7%, 23.5% 68.5%, 19.7% 67.5%, 15.3% 66.2%, 10.8% 64.3%, 6.5% 61.6%, 3.1% 58.3%, 0.8% 54.3%, 0.0% 50.0%, 0.8% 45.7%, 3.1% 41.7%, 6.5% 38.4%, 10.8% 35.7%, 15.3% 33.8%, 19.7% 32.5%, 23.5% 31.5%, 26.6% 30.3%, 28.8% 28.8%, 30.3% 26.6%, 31.5% 23.5%, 32.5% 19.7%, 33.8% 15.3%, 35.7% 10.8%, 38.4% 6.5%, 41.7% 3.1%, 45.7% 0.8%); background: #9fd49a", "clip-path: polygon(50.0% 0.0%, 53.2% 1.0%, 56.1% 3.4%, 58.8% 6.0%, 61.4% 7.5%, 64.4% 7.5%, 68.0% 6.6%, 71.7% 5.9%, 75.0% 6.7%, 77.3% 9.2%, 78.6% 12.7%, 79.6% 16.3%, 81.1% 18.9%, 83.7% 20.4%, 87.3% 21.4%, 90.8% 22.7%, 93.3% 25.0%, 94.1% 28.3%, 93.4% 32.0%, 92.5% 35.6%, 92.5% 38.6%, 94.0% 41.2%, 96.6% 43.9%, 99.0% 46.8%, 100.0% 50.0%, 99.0% 53.2%, 96.6% 56.1%, 94.0% 58.8%, 92.5% 61.4%, 92.5% 64.4%, 93.4% 68.0%, 94.1% 71.7%, 93.3% 75.0%, 90.8% 77.3%, 87.3% 78.6%, 83.7% 79.6%, 81.1% 81.1%, 79.6% 83.7%, 78.6% 87.3%, 77.3% 90.8%, 75.0% 93.3%, 71.7% 94.1%, 68.0% 93.4%, 64.4% 92.5%, 61.4% 92.5%, 58.8% 94.0%, 56.1% 96.6%, 53.2% 99.0%, 50.0% 100.0%, 46.8% 99.0%, 43.9% 96.6%, 41.2% 94.0%, 38.6% 92.5%, 35.6% 92.5%, 32.0% 93.4%, 28.3% 94.1%, 25.0% 93.3%, 22.7% 90.8%, 21.4% 87.3%, 20.4% 83.7%, 18.9% 81.1%, 16.3% 79.6%, 12.7% 78.6%, 9.2% 77.3%, 6.7% 75.0%, 5.9% 71.7%, 6.6% 68.0%, 7.5% 64.4%, 7.5% 61.4%, 6.0% 58.8%, 3.4% 56.1%, 1.0% 53.2%, 0.0% 50.0%, 1.0% 46.8%, 3.4% 43.9%, 6.0% 41.2%, 7.5% 38.6%, 7.5% 35.6%, 6.6% 32.0%, 5.9% 28.3%, 6.7% 25.0%, 9.2% 22.7%, 12.7% 21.4%, 16.3% 20.4%, 18.9% 18.9%, 20.4% 16.3%, 21.4% 12.7%, 22.7% 9.2%, 25.0% 6.7%, 28.3% 5.9%, 32.0% 6.6%, 35.6% 7.5%, 38.6% 7.5%, 41.2% 6.0%, 43.9% 3.4%, 46.8% 1.0%); background: #f2d36e", "clip-path: polygon(50.0% 0.0%, 53.8% 1.5%, 57.1% 5.4%, 59.5% 10.3%, 61.5% 14.5%, 63.8% 16.7%, 67.0% 16.7%, 71.3% 15.2%, 76.5% 13.5%, 81.6% 13.0%, 85.4% 14.6%, 87.0% 18.4%, 86.5% 23.5%, 84.8% 28.7%, 83.3% 33.0%, 83.3% 36.2%, 85.5% 38.5%, 89.7% 40.5%, 94.6% 42.9%, 98.5% 46.2%, 100.0% 50.0%, 98.5% 53.8%, 94.6% 57.1%, 89.7% 59.5%, 85.5% 61.5%, 83.3% 63.8%, 83.3% 67.0%, 84.8% 71.3%, 86.5% 76.5%, 87.0% 81.6%, 85.4% 85.4%, 81.6% 87.0%, 76.5% 86.5%, 71.3% 84.8%, 67.0% 83.3%, 63.8% 83.3%, 61.5% 85.5%, 59.5% 89.7%, 57.1% 94.6%, 53.8% 98.5%, 50.0% 100.0%, 46.2% 98.5%, 42.9% 94.6%, 40.5% 89.7%, 38.5% 85.5%, 36.2% 83.3%, 33.0% 83.3%, 28.7% 84.8%, 23.5% 86.5%, 18.4% 87.0%, 14.6% 85.4%, 13.0% 81.6%, 13.5% 76.5%, 15.2% 71.3%, 16.7% 67.0%, 16.7% 63.8%, 14.5% 61.5%, 10.3% 59.5%, 5.4% 57.1%, 1.5% 53.8%, 0.0% 50.0%, 1.5% 46.2%, 5.4% 42.9%, 10.3% 40.5%, 14.5% 38.5%, 16.7% 36.2%, 16.7% 33.0%, 15.2% 28.7%, 13.5% 23.5%, 13.0% 18.4%, 14.6% 14.6%, 18.4% 13.0%, 23.5% 13.5%, 28.7% 15.2%, 33.0% 16.7%, 36.2% 16.7%, 38.5% 14.5%, 40.5% 10.3%, 42.9% 5.4%, 46.2% 1.5%); background: #ffb874", "clip-path: polygon(50.0% 0.0%, 56.4% 1.6%, 61.9% 5.6%, 66.5% 10.1%, 71.0% 13.6%, 76.3% 15.7%, 82.5% 17.5%, 88.7% 20.3%, 93.3% 25.0%, 95.1% 31.3%, 94.4% 38.1%, 92.8% 44.4%, 92.0% 50.0%, 92.8% 55.6%, 94.4% 61.9%, 95.1% 68.7%, 93.3% 75.0%, 88.7% 79.7%, 82.5% 82.5%, 76.3% 84.3%, 71.0% 86.4%, 66.5% 89.9%, 61.9% 94.4%, 56.4% 98.4%, 50.0% 100.0%, 43.6% 98.4%, 38.1% 94.4%, 33.5% 89.9%, 29.0% 86.4%, 23.7% 84.3%, 17.5% 82.5%, 11.3% 79.7%, 6.7% 75.0%, 4.9% 68.7%, 5.6% 61.9%, 7.2% 55.6%, 8.0% 50.0%, 7.2% 44.4%, 5.6% 38.1%, 4.9% 31.3%, 6.7% 25.0%, 11.3% 20.3%, 17.5% 17.5%, 23.7% 15.7%, 29.0% 13.6%, 33.5% 10.1%, 38.1% 5.6%, 43.6% 1.6%); background: #a8c7ff", "clip-path: polygon(50.0% 0.0%, 55.2% 0.7%, 60.1% 2.6%, 64.5% 5.3%, 68.5% 8.4%, 72.2% 11.5%, 75.9% 14.4%, 79.7% 17.0%, 83.8% 19.6%, 88.0% 22.4%, 92.0% 25.7%, 95.3% 29.8%, 97.6% 34.5%, 98.5% 39.7%, 98.2% 44.9%, 97.0% 50.0%, 95.3% 54.8%, 93.4% 59.2%, 91.8% 63.6%, 90.6% 68.1%, 89.4% 72.7%, 88.0% 77.6%, 86.0% 82.5%, 83.2% 86.9%, 79.4% 90.5%, 74.8% 93.0%, 69.7% 94.3%, 64.5% 94.7%, 59.5% 94.5%, 54.6% 94.2%, 50.0% 94.0%, 45.4% 94.2%, 40.5% 94.5%, 35.5% 94.7%, 30.3% 94.3%, 25.2% 93.0%, 20.6% 90.5%, 16.8% 86.9%, 14.0% 82.5%, 12.0% 77.6%, 10.6% 72.8%, 9.4% 68.1%, 8.2% 63.6%, 6.6% 59.2%, 4.7% 54.8%, 3.0% 50.0%, 1.8% 44.9%, 1.5% 39.7%, 2.4% 34.5%, 4.7% 29.8%, 8.0% 25.7%, 12.0% 22.4%, 16.2% 19.6%, 20.3% 17.0%, 24.1% 14.4%, 27.8% 11.5%, 31.5% 8.4%, 35.5% 5.3%, 39.9% 2.6%, 44.8% 0.7%); background: #d0bcff"] } };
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
    this.vx = 0;
    this.lmx = -9999;
    this.nav = { sel: 0, top: S(46), bot: S(78), anim: -1, at: 9, cog: 0, cogS: S(0) };
    this.clover = { split: false, s: S(0), bul: S(0), ang: 0 };
    this.vol = { g: S(590), w: S(52), muted: false, tg: 590, keep: 590 };
    this.bri = { g: S(590), tg: 590, nl: false, wipe: -1 };
    this.ldL = { p: S(0), pt: 0, rot: S(0), rt: 0, run: -1, next: 0 };
    this.ldR = { prog: S(0), dl: -1, pop: S(1), chk: -1 };
    this.trk = 0;
    this.from = 0;
    this.morph = S(1);
    this.colT = 9;
    this.lettT = 9;
    this.beatP = S(0);
    this.prog = 0.722;
    this.ph = 0;
    this.amp = S(3);
    this.playing = true;
    this.playT = 9;
    this.pw = S(48);
    this.pr = S(16);
    this.clk = Array.from({ length: 5 }, () => ({ cur: "", prev: "", t: 9, w: S(600) }));
    this.sw = false;
    this.swStart = 0;
    this.tiles = { w: [S(TILE_W), S(TILE_W), S(TILE_W)], on: [true, true, false], at: [9, 9, 9] };
    this.bell = { th: S(0), pw: S(56), n: 0, pop: S(0) };
    this.wr = { spread: S(0), off: false, t: 9 };
    this.akku = { hov: false, ct: 0, save: false, jt: 9 };
    this.ruhe = { prox: S(0), dnd: false, t: 9 };
    this.heart = { m: S(0), liked: false, ph: 0, prox: S(0) };
    this.raf = 0;
    this.prev = 0;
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
    const blink = on || (t * (0.55 + 0.07 * (i % 5)) + i * 0.37) % 1 < 0.5;
    return blink ? [p, ""] : ["", p];
  }
  // ---- Island <-> Dashboard ------------------------------------------------------------
  // One spring (x: 0 = island, 1 = dashboard) drives everything: shape, content, tiles. It can be interrupted
  // at any time and keeps its velocity. Quickshell: SpringAnimation on a progress property.
  iqInit() {
    const S2 = (x) => ({ x, v: 0 });
    this.iq = { x: 1, v: 0, tg: 1, last: 0, w0: 300, h0: 38, r0: 19, tp: 1, a: S2(1), b: S2(1), j: S2(0), jd: true, t: {} };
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
      const hw = Math.max(24, q.w0 / 2 + (IQ_HW - q.w0 / 2) * a), hh = Math.max(14, Math.min(1080, q.h0 + (IQ_H - q.h0) * b)), rr2 = Math.max(0, q.r0 + (44 - q.r0) * dcl(Math.min(a, b), 0, 1)), ins = (1280 - hw).toFixed(1);
      const bo = 1 - sm((xc - 0.3) / 0.5), op = sm((xc - 0.06) / 0.4), io = 1 - sm(xc / 0.2);
      const rim = dcl((Math.abs(q.a.v) + Math.abs(q.b.v)) * 0.17, 0, 1) * (1 - io);
      const box = "position: absolute; left: " + ins + "px; width: " + (2 * hw).toFixed(1) + "px; border-radius: 0 0 " + rr2.toFixed(1) + "px " + rr2.toFixed(1) + "px; pointer-events: none; ";
      o.iqBody = box + "top: 0; height: " + hh.toFixed(1) + "px; background: #000000; opacity: " + bo.toFixed(3);
      o.iqRim = rim < 4e-3 ? "display: none" : box + "top: -2px; height: " + (hh + 2).toFixed(1) + "px; box-sizing: border-box; border: 2px solid " + DSK.c.acc + "; border-top: 0; opacity: " + rim.toFixed(3);
      o.iqClip = FULL + "; clip-path: inset(0px " + ins + "px " + (1080 - hh).toFixed(1) + "px " + ins + "px round 0px 0px " + rr2.toFixed(1) + "px " + rr2.toFixed(1) + "px)" + (q.tg ? "" : "; pointer-events: none");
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
    let F = "", Fa = "", R = "", Pl = "", Pl2 = "";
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
      R += "M" + q1(x) + " " + y0 + "V" + y1;
    };
    let A = "", B = "", C = "", Dd = "", E = "", G = "", Ln = "", Nn = "";
    const WC = 215;
    if (WG_SET.has(k)) {
      const q = this.wgWin(k, D, t);
      q.sec.forEach((v) => sec(...v));
      q.rows.forEach((r2) => L.push(dRow(...r2)));
      A += q.A;
      B += q.B;
      C += q.C;
      Dd += q.D;
      E += q.E;
      G += q.G;
      Ln += q.L;
      Nn += q.N;
      R += q.R;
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
          C += bb[0];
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
          else C += p;
        } else if (i < nu + nc) B += p;
        else A += p;
      }
      dLeg(L, ["BELEGT", "CACHE", "FREI"], WC, 400, (j, p) => {
        if (j === 0) C += p;
        else if (j === 1) B += p;
        else A += p;
      });
      sec(10, 148, 410, 276, "BELEGUNG");
      sec(10, 432, 410, 50, "");
      sec(10, 492, 410, 272, "PROZESSE");
      dPair(L, 20, 440, 390, "SWAP", D.swap.toFixed(2).replace(".", ",") + " / " + PLACEHOLDER.ram.swapTotalGB + " GB");
      const sw = dSegs(20.75, 462, 8.25, 12, 9.75, 40, Math.max(1, Math.round(D.swap / 8 * 40)));
      C += sw[0];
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
        else if (i < 24) C += s2;
        else if (i < 32) Dd += s2;
        else E += s2;
      });
      sec(10, 152, 410, 196, "CPU PAKET");
      sec(10, 362, 410, 376, "SENSOREN");
      for (let j = 0; j < 60; j++) {
        const a2 = Math.PI + j * Math.PI / 59, q = 100 - 4 * Math.max(0, Math.cos((j + t * 4) / 6 * 2 * Math.PI));
        R += "M" + PT(WC, 322, q, a2) + "L" + PT(WC, 322, 104, a2);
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
          else if (j < 18) C += p;
          else if (j < 24) Dd += p;
          else E += p;
        }
      });
    } else if (k === "gpu") {
      o.wBig = Math.round(D.gpu * 100) + "%";
      o.wSub = Math.round(D.gclk) + " MHz \xB7 " + Math.round(D.tgpu) + " \xB0C \xB7 " + Math.round(D.pw[1]) + " W";
      [[D.gpu, "LAST"], [D.vram / 12, "VRAM"], [D.pw[1] / 220, "LEISTUNG"]].forEach((g, j) => {
        const cx = [85, 215, 345][j], segs = dRing(cx, 236, 44, 56, -Math.PI / 2, 1.5 * Math.PI, 36, 0.05), lit = Math.round(dcl(g[0], 0, 1) * 36 * DRV);
        R += tickRing(cx, 236, 61, 64, 36, t * 0.4 * (j === 1 ? -1 : 1), 0);
        segs.forEach((s2, i) => {
          if (i >= lit) A += s2;
          else if (j === 0) Dd += s2;
          else if (j === 1) C += s2;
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
      C = dBars(21, 279, 4, 5, dHist(dDown, t, 78, 0.2).map((v) => v / 36), 116);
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
        else C += s2[0];
        A += s2[1];
      });
      sec(10, 148, 410, 196, "LAUFWERKE");
      sec(10, 356, 410, 250, "EIN/AUSGABE");
      sec(10, 618, 410, 126, "ZUSTAND");
      G = "M20 482.5H410";
      scan(21, 409, 392, 572, 40);
      C += dBars(21, 481, 4, 5, dHist(dRd, t, 78, 0.2).map((v) => v / 80), 84);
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
        else if (i < n0) C += s2;
        else if (i < n0 + n1) Dd += s2;
        else B += s2;
      });
      sec(10, 166, 410, 280, "VERTEILUNG");
      sec(10, 458, 410, 130, "VERLAUF");
      sec(10, 600, 410, 154, "KWH JE TAG");
      R += tickRing(WC, 294, 108, 112, 72, t * 0.1, 6);
      L.push(dRow(WC - 80, 280, 160, Math.round(tot) + " W", "center", DSK.c.hi, DSK.f.n22));
      L.push(dRow(WC - 80, 306, 160, "GESAMT", "center", DSK.c.dim));
      dLeg(L, ["CPU", "GPU", "REST"], WC, 420, (j, p) => {
        if (j === 0) C += p;
        else if (j === 1) Dd += p;
        else B += p;
      });
      C += dBars(21, 578, 4, 5, dHist((tt) => (35 + 90 * dCpu(tt) + 25 + 180 * dGpuAt(tt) + 38) / 340, t, 78, 0.2), 98);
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
      R += tickRing(WC, 230, 68, 73, 48, t * 0.2, 4) + tickRing(WC, 230, 78, 80, 96, -t * 0.08, 0);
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
    Object.assign(o, { wA: A, wB: B, wC: C, wD: Dd, wE: E, wGrid: G, wL: Ln, wN: Nn, wList: L, wF: F, wFa: Fa, wR: R, wPl: Pl, wPl2: Pl2, wTop: 16 + ((DSK.wv || {})[k] || 0) });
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
    const T = this.tv = { p: [1, 0, 0, 0, 0], last: 0, play: true, i: 0, pos: 37, t0: __performance.now(), shuf: false, rep: false, like: { 0: true }, vol: 0.7, sp: [], pk: [], d: 0, h: null, wa: 1 };
    const now = () => __performance.now();
    this.tvPosNow = () => T.play ? T.pos + (now() - T.t0) / 1e3 : T.pos;
    this.tvGo = (i, p) => {
      T.i = (i % TV_TRACKS.length + TV_TRACKS.length) % TV_TRACKS.length;
      T.pos = p || 0;
      T.t0 = now();
    };
    this.tvPlayH = (e) => {
      stop(e);
      T.pos = this.tvPosNow();
      T.t0 = now();
      T.play = !T.play;
    };
    this.tvNextH = (e) => {
      stop(e);
      this.tvGo(T.shuf ? T.i + 3 : T.i + 1);
    };
    this.tvPrevH = (e) => {
      stop(e);
      if (this.tvPosNow() > 3) this.tvGo(T.i);
      else this.tvGo(T.i - 1);
    };
    this.tvShufH = (e) => {
      stop(e);
      T.shuf = !T.shuf;
    };
    this.tvRepH = (e) => {
      stop(e);
      T.rep = !T.rep;
    };
    this.tvLikeH = (e) => {
      stop(e);
      T.like[T.i] = !T.like[T.i];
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
      T.pos = f * TV_TRACKS[T.i][4];
      T.t0 = now();
    };
    this.tvVolH = (e) => {
      stop(e);
      const f = frac(e);
      if (f == null) return;
      T.vol = Math.round(f * 20) / 20;
    };
    this.tvQH = TV_TRACKS.map((_, i) => (e) => {
      stop(e);
      this.tvGo(i);
      T.play = true;
    });
    this.tvDayH = [0, 1, 2, 3, 4, 5, 6].map((d) => (e) => {
      stop(e);
      T.d = d;
      T.h = null;
    });
    this.tvHourH = Array.from({ length: 24 }, (_, h) => (e) => {
      stop(e);
      T.h = T.h === h ? null : h;
    });
    this.tvSubH = (d, h) => (e) => {
      stop(e);
      T.d = tvCl(d, 0, 6);
      T.h = h;
    };
    this.tvNowH = (e) => {
      stop(e);
      T.d = 0;
      T.h = null;
    };
    const A = T.au = { dev: 0, mute: false, master: 0.72, vol: TV_APPS.map((a) => a[2]), am: TV_APPS.map(() => false), gain: 0.62, ns: true, ptt: false, talk: false, mm: false, pre: 0, cm: 0, cv: [], cp: [], ml: 0, al: TV_APPS.map(() => 0), msg: "", msgT: 0 };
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
    const G = T.ga = {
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
    const T = this.tv, C = TVC, ms = __performance.now(), dt = tvCl((ms - (T.last || ms)) / 1e3, 0, 0.1), tt = ms / 1e3;
    T.last = ms;
    const tab = this.tbTab || 0, tp = this.iq ? this.iq.tp : 1, o = {};
    for (let k = 1; k <= 4; k++) {
      const want = tab === k && tp < 0.55 && T.p.every((v, j) => j === 0 || j === k || v < 0.35) ? 1 : 0;
      T.p[k] += (want - T.p[k]) * (1 - Math.exp(-dt * (want ? 8 : 14)));
      if (Math.abs(want - T.p[k]) < 3e-3) T.p[k] = want;
    }
    const vis = (k) => {
      const p = T.p[k], e = p * p * (3 - 2 * p);
      return "position: absolute; left: 674px; top: 92px; width: 1212px; height: 644px; transform-origin: 606px 322px; opacity: " + e.toFixed(3) + "; transform: translateY(" + ((1 - e) * 16).toFixed(2) + "px) scale(" + (0.982 + 0.018 * e).toFixed(4) + ")" + (e < 0.6 ? "; pointer-events: none" : "");
    };
    o.tvM = T.p[1] > 2e-3 || tab === 1;
    o.tvW = T.p[2] > 2e-3 || tab === 2;
    o.tvA = T.p[3] > 2e-3 || tab === 3;
    o.tvG = T.p[4] > 2e-3 || tab === 4;
    o.tvMs = vis(1);
    o.tvWs = vis(2);
    o.tvAs = vis(3);
    o.tvGs = vis(4);
    o.nxDim = (0.3 * (1 - tp) * (1 - Math.max(T.p[1], T.p[2], T.p[3], T.p[4]))).toFixed(3);
    let pos = this.tvPosNow();
    if (pos >= TV_TRACKS[T.i][4]) {
      if (T.rep) this.tvGo(T.i);
      else this.tvGo(T.shuf ? T.i + 3 : T.i + 1);
      pos = 0;
    }
    if (T.ga) this.tvGameTick(T, dt);
    if (!o.tvM && !o.tvW && !o.tvA && !o.tvG) return o;
    const tr = TV_TRACKS[T.i], dur = tr[4], f = pos / dur, NT = TV_TRACKS.length;
    Object.assign(o, {
      tvTitle: tr[0],
      tvArtist: tr[1],
      tvAlbum: tr[2],
      tvYear: String(tr[3]),
      tvPos: tvMs(pos),
      tvDur: tvMs(dur),
      tvRest: "\u2212" + tvMs(dur - pos),
      tvPct: (f * 100).toFixed(2) + "%",
      tvNr: String(T.i + 1).padStart(2, "0"),
      tvAnz: String(NT).padStart(2, "0"),
      tvPlay: T.play,
      tvPlayIc: T.play ? TV_P.pause : TV_P.play,
      tvPlayL: T.play ? "Pause" : "Abspielen",
      tvPlayS: T.play ? "Spielt" : "Pausiert",
      tvPlayH: this.tvPlayH,
      tvNextH: this.tvNextH,
      tvPrevH: this.tvPrevH,
      tvShufH: this.tvShufH,
      tvRepH: this.tvRepH,
      tvLikeH: this.tvLikeH,
      tvSeekH: this.tvSeekH,
      tvVolH: this.tvVolH,
      tvNowH: this.tvNowH,
      tvShufC: C.tog[T.shuf ? 1 : 0],
      tvRepC: C.tog[T.rep ? 1 : 0],
      tvLikeC: C.tog[T.like[T.i] ? 1 : 0],
      tvShufP: T.shuf ? "true" : "false",
      tvRepP: T.rep ? "true" : "false",
      tvLikeP: T.like[T.i] ? "true" : "false",
      tvLikeF: T.like[T.i] ? C.tog[1] : "none",
      tvVol: Math.round(T.vol * 100) + " %",
      tvVolPct: Math.round(T.vol * 100) + "%",
      tvNext: TV_TRACKS[(T.i + 1) % NT][0] + " \u2013 " + TV_TRACKS[(T.i + 1) % NT][1],
      tvSpin: T.play ? "running" : "paused"
    });
    if (C.tbg) {
      o.tvShufB = C.tbg[T.shuf ? 1 : 0];
      o.tvRepB = C.tbg[T.rep ? 1 : 0];
      o.tvLikeB = C.tbg[T.like[T.i] ? 1 : 0];
    }
    const Q = C.q || { fg: ["", ""], bg: ["", ""], sub: ["", ""], mk: ["", "", ""] }, q = [];
    for (let k = 0; k < Math.min(C.qn || NT, NT); k++) {
      const i = C.qrot ? (T.i + k) % NT : k, t = TV_TRACKS[i], on = i === T.i;
      q.push({ n: String(i + 1).padStart(2, "0"), t: t[0], a: t[1], al: t[2], d: tvMs(t[4]), lead: on ? Q.mk[T.play ? 1 : 2] : String(i + 1).padStart(2, "0"), on, eq: on && T.play ? "inline-flex" : "none", ld: on ? T.play ? "" : Q.mk[2] : String(i + 1).padStart(2, "0"), fg: Q.fg[on ? 1 : 0], bg: Q.bg[on ? 1 : 0], sub: Q.sub[on ? 1 : 0], mk: on ? Q.mk[T.play ? 1 : 2] : Q.mk[0], pick: this.tvQH[i], cur: on ? "true" : "false" });
    }
    o.tvQ = q;
    const NB = C.bins || 48;
    if (T.sp.length !== NB) {
      T.sp = new Array(NB).fill(0);
      T.pk = new Array(NB).fill(0);
    }
    const beat = Math.exp(-(tt * 105 / 60 % 1) * 5);
    for (let i = 0; i < NB; i++) {
      const u = i / (NB - 1), env = 0.92 - 0.5 * u;
      const tg = T.play ? tvCl(env * (0.3 + 0.7 * Math.abs(Math.sin(tt * 2.3 + i * 0.83) * Math.sin(tt * 1.37 + i * i * 0.041))) + beat * 0.38 * (1 - u) * (1 - u), 0, 1) * (0.55 + 0.45 * T.vol) : 0;
      T.sp[i] += (tg - T.sp[i]) * (tg > T.sp[i] ? 0.55 : 0.14);
      T.pk[i] = Math.max(T.pk[i] - dt * 0.55, T.sp[i]);
    }
    T.wa += ((T.play ? 1 : 0) - T.wa) * (1 - Math.exp(-dt * 6));
    (C.viz || []).forEach((v, k) => {
      const S2 = (i) => T.sp[Math.min(NB - 1, Math.floor(i * NB / v.n))], Pk = (i) => T.pk[Math.min(NB - 1, Math.floor(i * NB / v.n))];
      let a = "", b = "", c = "";
      if (v.kind === "bars" || v.kind === "mirror") {
        const bw = (v.w - (v.n - 1) * v.gap) / v.n;
        for (let i = 0; i < v.n; i++) {
          const x = v.x + i * (bw + v.gap), hh = Math.max(v.min || 2, S2(i) * v.h);
          if (v.kind === "bars") {
            a += tvR(x, v.y + v.h - hh, bw, hh);
            if (v.peak) b += tvR(x, v.y + v.h - Math.max(hh, Pk(i) * v.h) - v.peak - 3, bw, v.peak);
          } else a += tvR(x, v.y + (v.h - hh) / 2, bw, hh);
        }
      } else if (v.kind === "steps" || v.kind === "dots") {
        const cw = (v.w - (v.n - 1) * v.gap) / v.n, ch = (v.h - (v.rows - 1) * v.gap) / v.rows, d = v.kind === "dots";
        for (let i = 0; i < v.n; i++) {
          const lit = Math.round(S2(i) * v.rows), pk = Math.min(v.rows - 1, Math.round(Pk(i) * v.rows)), x = v.x + i * (cw + v.gap);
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
          const x = v.x + (i + 0.5) * v.w / v.n, hh = Math.max(v.min || 2, S2(i) * v.h), y1 = v.center ? v.y + (v.h - hh) / 2 : v.y + v.h - hh;
          G[i % (v.groups || 3)] += "M" + tvF(x) + " " + tvF(y1) + "V" + tvF(y1 + hh);
        }
        a = G[0];
        b = G[1];
        c = G[2];
      } else if (v.kind === "ring") {
        for (let i = 0; i < v.n; i++) {
          const g = i / v.n * 2 * Math.PI - Math.PI / 2, r1 = v.r + Math.max(v.min || 2, S2(i) * v.len), cs = Math.cos(g), sn = Math.sin(g);
          a += "M" + tvF(v.cx + v.r * cs) + " " + tvF(v.cy + v.r * sn) + "L" + tvF(v.cx + r1 * cs) + " " + tvF(v.cy + r1 * sn);
        }
      } else if (v.kind === "wave") {
        for (let L = 0; L < (v.lines || 1); L++) {
          const P = [];
          for (let i = 0; i <= v.n; i++) {
            const u = i / v.n, e = Math.sin(Math.PI * u), amp = (0.15 + S2(i % v.n)) * v.h / 2 * T.wa;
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
            const L = S2(i) * v.rows * 8, q8 = Math.round(tvCl(L - (v.rows - 1 - r) * 8, 0, 8));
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
    if (C.ring) {
      const L = 2 * Math.PI * C.ring.r;
      o.tvRing = tvF(L * f) + " " + tvF(L);
      o.tvRingRot = "rotate(" + tvF(f * 360) + "deg)";
    }
    if (C.wave) {
      const W = C.wave, xe = W.x + W.w * f;
      let p = "M" + W.x + " " + W.y;
      for (let x = W.x + 2; x <= xe; x += 2) p += "L" + tvF(x) + " " + tvF(W.y + W.amp * T.wa * Math.sin((x - W.x) / W.len * 2 * Math.PI - tt * 5));
      o.tvWave = p;
      o.tvWaveRest = xe + W.gap < W.x + W.w ? "M" + tvF(xe + W.gap) + " " + W.y + "H" + (W.x + W.w) : "";
      o.tvWaveX = tvF(xe);
    }
    if (C.ascii) {
      const A = C.ascii, k = Math.round(f * A.n);
      o.tvBar = A.l + A.ch[0].repeat(Math.max(0, k - 1)) + (k > 0 ? A.ch[1] : "") + A.ch[2].repeat(A.n - k) + A.r;
      const kv = Math.round(T.vol * A.v);
      o.tvVolBar = A.ch[0].repeat(kv) + A.ch[2].repeat(A.v - kv);
    }
    if (C.segs) {
      const S2 = C.segs, k = Math.round(f * S2.n);
      o.tvSegs = Array.from({ length: S2.n }, (_, i) => ({ c: i < k ? S2.c[1] : S2.c[0] }));
      const kv = Math.round(T.vol * S2.v);
      o.tvVSegs = Array.from({ length: S2.v }, (_, i) => ({ c: i < kv ? S2.c[1] : S2.c[0] }));
    }
    const D0 = /* @__PURE__ */ new Date(), dd = T.d, Dd = new Date(D0.getTime() + dd * 864e5), day = TV_WX.tage[dd], nowM = D0.getHours() * 60 + D0.getMinutes();
    const hSel = T.h != null ? T.h : dd === 0 ? D0.getHours() : 14, H = tvHour(dd, hSel);
    Object.assign(o, {
      tvOrt: TV_WX.ort,
      tvDatum: TV_TAG[Dd.getDay()] + ", " + Dd.getDate() + ". " + TV_MON[Dd.getMonth()],
      tvDatK: Dd.getDate() + "." + (Dd.getMonth() + 1) + ".",
      tvTagK: dd === 0 ? "Heute" : dd === 1 ? "Morgen" : TV_TAG[Dd.getDay()],
      tvSel: T.h != null ? tvHm(T.h * 60) + " Uhr" : dd === 0 ? "Jetzt" : "Tags\xFCber",
      tvSelOn: T.h != null || dd !== 0,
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
    if (C.moon) o.tvMondP = tvMoon(C.moon.r, ph);
    const sf = (nowM - day[10]) / (day[11] - day[10]), up = sf >= 0 && sf <= 1;
    if (C.sun) {
      const S2 = C.sun, u = tvCl(sf, 0, 1), sp = (v) => [S2.x + S2.w * v, S2.y + S2.h - S2.h * Math.sin(Math.PI * v)];
      const p = sp(u);
      o.tvSunX = tvF(p[0]);
      o.tvSunY = tvF(p[1]);
      o.tvSunO = up ? "1" : "0.35";
      o.tvSunT = "translate(" + tvF(p[0]) + "px, " + tvF(p[1]) + "px)";
      const P = [];
      for (let i = 0; i <= 32; i++) P.push(sp(u * i / 32));
      o.tvSunArc = "M" + P.map((q2) => tvF(q2[0]) + " " + tvF(q2[1])).join("L");
    }
    const HC = C.hours || {}, all = [];
    for (let h = 0; h < 24; h++) all.push(tvHour(dd, h));
    const tmin = Math.min.apply(null, all.map((x) => x.t)), tmax = Math.max.apply(null, all.map((x) => x.t));
    const tc = (t) => {
      const L = C.tc || [[99, ""]];
      for (let i = 0; i < L.length; i++) if (t < L[i][0]) return L[i][1];
      return L[L.length - 1][1];
    };
    const hrs = all.map((x, h) => {
      const on = T.h === h, nw = dd === 0 && h === D0.getHours(), st = on ? 2 : nw ? 1 : 0, tn = (x.t - tmin) / Math.max(1, tmax - tmin);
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
      const sh = T.h != null ? T.h : dd === 0 ? D0.getHours() : null;
      o.tvHCur = sh == null ? "display: none" : "left: " + tvF(HC.x + sh * HC.w / 23) + "px";
      o.tvHCx = sh == null ? "-99" : tvF(HC.x + sh * HC.w / 23);
      o.tvHCy = sh == null ? "-99" : tvF(HC.y + HC.h - (all[sh].t - tmin) / Math.max(1, tmax - tmin) * HC.h);
    }
    if (HC.mode === "orbit") {
      o.tvNowRot = "rotate(" + tvF((dd === 0 ? D0.getHours() + D0.getMinutes() / 60 : T.h != null ? T.h : 14) / 24 * 360 + 90) + "deg)";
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
          const g = h / 24 * 2 * Math.PI + Math.PI / 2, rr2 = HC.rt + (x.t - tmin) / Math.max(1, tmax - tmin) * HC.tl;
          return [HC.cx + rr2 * Math.cos(g), HC.cy + rr2 * Math.sin(g)];
        });
        o.tvHPath = tvSmooth(P, true);
      }
    }
    if (C.sub) {
      const st = dd === 0 ? D0.getHours() : 6, SB = C.sub;
      o.tvSub = Array.from({ length: SB.n }, (_, k) => {
        const ab = st + k * SB.step, d2 = dd + Math.floor(ab / 24), h2 = ab % 24, x = tvHour(d2, h2), on = T.h === h2 && d2 === dd, nw = dd === 0 && k === 0;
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
    const lows = TV_WX.tage.map((x) => x[2]), highs = TV_WX.tage.map((x) => x[1]), mn = Math.min.apply(null, lows), mx = Math.max.apply(null, highs), DC = C.days || {};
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
    if (C.art) {
      o.tvArt = C.art[H.c] || C.art.wolken;
      o.tvArtC = (C.artc || {})[H.c] || "";
    }
    if (o.tvA && C.au) this.tvAudio(o, T, C.au, tt, dt);
    if (o.tvG && C.ga) this.tvGaming(o, T, C.ga, tt, dt);
    if (this.tvExtra) this.tvExtra(o, T, H, day, dd);
    return o;
  }
  tvAudio(o, T, U, tt, dt) {
    const A = T.au, n = U.cava.n, pre = TV_PRE[A.pre][2], sp = TV_APPS[0];
    const out = A.mute ? 0 : A.master, music = T.play && !A.am[0] ? A.vol[0] * out : 0;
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
      const R = V.rows, ch = (V.h - (R - 1) * V.gap) / R;
      for (let i = 0; i < n; i++) {
        const x = V.x + i * (bw + V.gap), lit2 = Math.round(A.cv[i] * R), pk = Math.min(R - 1, Math.round(A.cp[i] * R));
        for (let r = 0; r < R; r++) {
          const y = V.y + V.h - (r + 1) * ch - r * V.gap, q = V.kind === "dots" ? "M" + tvF(x + bw / 2) + " " + tvF(y + ch / 2) + "h0" : tvR(x, y, bw, ch);
          const on = A.cm === 1 ? Math.abs(r + 0.5 - R / 2) < A.cv[i] * R / 2 : r < lit2;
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
      const BL = " \u2581\u2582\u2583\u2584\u2585\u2586\u2587\u2588", rows = [], R = V.rows;
      for (let r = 0; r < R; r++) {
        let s = "";
        for (let i = 0; i < n; i++) {
          const L = A.cv[i] * R * 8;
          if (A.cm === 1) {
            const half = A.cv[i] * R / 2, d = Math.abs(r + 0.5 - R / 2);
            s += d < half ? "\u2588" : " ";
          } else if (A.cm === 2) {
            const top = R - 1 - Math.min(R - 1, Math.floor(A.cv[i] * R));
            s += r === top ? "\u2022" : r > top ? "\xB7" : " ";
          } else s += BL[Math.round(tvCl(L - (R - 1 - r) * 8, 0, 8))];
        }
        const ci = A.cm === 1 ? Math.round((1 - Math.abs(r + 0.5 - R / 2) / (R / 2)) * (V.cols.length - 1)) : Math.min(V.cols.length - 1, Math.floor(r * V.cols.length / R));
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
    const M = U.meter, NS = M.n || 24, lit = Math.round(A.ml * NS);
    o.tvMicSegs = Array.from({ length: NS }, (_, i) => ({ c: i < lit ? i >= NS * 0.85 ? M.c[3] : i >= NS * 0.65 ? M.c[2] : M.c[1] : M.c[0], tf: "rotate(" + tvF(-135 + i * 270 / (NS - 1)) + "deg)" }));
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
    const idle = A.mute ? 1 : !T.play ? 2 : 0;
    Object.assign(o, { tvAuIdle: idle ? "flex" : "none", tvAuIdleT: ["", "Output is muted", "Wiedergabe pausiert"][idle], tvAuIdleB: ["", "Ton einschalten", "Weiter abspielen"][idle], tvAuIdleH: idle === 1 ? this.tvMuteH : this.tvPlayH });
    o.tvAuMsg = A.msg && __performance.now() - A.msgT < 2200 ? A.msg : "";
    o.tvAuMsgO = o.tvAuMsg ? "1" : "0";
  }
  tvGameTick(T, dt) {
    const G = T.ga, t = __performance.now() / 1e3;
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
  tvGaming(o, T, U, tt, dt) {
    const G = T.ga, run = G.run, gw = G.gw, e = gw * gw * (3 - 2 * gw), de = (d) => d === 0 ? "Heute" : d === 1 ? "Gestern" : "vor " + d + " Tagen";
    const maxPt = Math.max(...TV_GAMES.map((g2) => g2[3])), R = U.row;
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
        fg: R.fg[k],
        bg: R.bg[k],
        bd: R.bd[k],
        su: R.sub[k],
        dot: r ? R.dot : s ? R.sub[1] : "transparent",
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
  tvExtra(o, T, H, day, dd) {
    o.tvPlayR = T.play ? "28px" : "44px";
    o.tvSunShape = H.c === "sonne" || H.c === "heiter" || H.c === "klar" ? 1 : 0;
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
    const R = (x, y, wd, t, a, col, f, h) => L.tx.push({ x: q1(x), y: q1(y), w: q1(wd), h: h || 14, t, a: a || "left", c: col || c.tx, f: f || F.txt });
    const H = this.wgH;
    if (k === "kal") {
      const cal = this.wgCal();
      R(14, 36, 112, WG_MON[cal.m] + " " + cal.y, "left", c.hi, F.lab);
      this.wgB(L, 130, 34, 22, 17, "\u2039", H.mon[0], "Previous month");
      this.wgB(L, 156, 34, 22, 17, "\u203A", H.mon[1], "Next month");
      ["M", "D", "M", "D", "F", "S", "S"].forEach((d, i) => R(14 + i * 23.4, 55, 23.4, d, "center", c.dim, F.lab));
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
      R(14, 38, 164, nx.t, "left", c.hi, F.n22, 26);
      R(14, 66, 164, nx.s, "left", c.dim);
      [0, 1].forEach((i) => {
        const y = 88 + i * 26, on = w.al[i];
        R(14, y + 3, 64, WG_ALARM[i][0], "left", on ? c.tx : c.dim, F.n14, 16);
        R(80, y + 4, 48, WG_ALARM[i][1], "left", c.dim);
        this.wgB(L, 132, y, 46, 22, on ? "AN" : "AUS", H.al[i], "Wecker " + WG_ALARM[i][0], on);
      });
    } else if (k === "timer") {
      const tm = w.tm, fr = tm.left / tm.len, r = ringP(52, 88, 30, 38, -Math.PI / 2, Math.PI * 1.5, fr, 36);
      if (tm.ph) L.D += r[0];
      else L.C += r[0];
      L.A += r[1];
      R(22, 81, 60, wgMS(tm.left), "center", c.hi, F.n14, 16);
      R(100, 38, 78, tm.ph ? "PAUSE" : "FOKUS", "left", tm.ph ? c.acc2 : c.acc, F.lab);
      R(100, 54, 78, "Runde " + tm.n + " / 4", "left", c.dim);
      this.wgB(L, 100, 78, 78, 24, tm.run ? "PAUSE" : "START", H.tmGo, tm.run ? "Timer anhalten" : "Timer starten", tm.run);
      this.wgB(L, 100, 108, 78, 24, "RESET", H.tmReset, "Reset timer");
    } else if (k === "welt") {
      [1, 2, 4].forEach((ci, j) => {
        const y = 36 + j * 35, q = this.wgCity(ci), s = w.city === ci;
        this.wgRow(L, 14, y, 164, 32, H.city[ci], "Weltuhr " + WG_CITY[ci][0], s);
        R(22, y + 3, 90, WG_CITY[ci][0], "left", c.tx, F.lab);
        R(22, y + 16, 90, (q.off >= 0 ? "+" : "") + q.off + " h \xB7 " + (q.day ? "Tag" : "Nacht"), "left", c.dim);
        R(100, y + 8, 70, q.t, "right", c.hi, F.n14, 16);
        if (q.day) L.C += dCirc(172, y + 6, 2.5);
        else L.D += dCirc(172, y + 6, 2.5);
      });
    } else if (k === "todo") {
      const done = w.todo.filter((v) => v).length;
      R(14, 36, 100, "Heute", "left", c.dim, F.lab);
      R(116, 36, 62, done + " / " + w.todo.length, "right", c.acc, F.lab);
      const ids = [0, 1, 2, 3, 4, 5].filter((i) => !(w.hide && w.todo[i])).slice(0, 4);
      ids.forEach((i, j) => {
        const y = 54 + j * 21, on = w.todo[i];
        this.wgRow(L, 14, y, 164, 19, H.todo[i], "Aufgabe " + WG_TODO[i], on);
        L.G += dr(20.5, y + 5.5, 8, 8);
        if (on) L.C += dr(22.5, y + 7.5, 4, 4);
        R(36, y + 3, 138, WG_TODO[i], "left", on ? c.dim : c.tx);
      });
      if (!ids.length) R(14, 60, 164, "Alles erledigt", "left", c.acc);
    } else if (k === "clip") {
      R(14, 36, 90, "Verlauf", "left", c.dim, F.lab);
      R(104, 36, 74, w.leer ? "leer" : WG_CLIP.length + " Eintr\xE4ge", "right", c.dim, F.lab);
      if (w.leer) R(14, 70, 164, "Nichts kopiert", "left", c.dim);
      else [0, 1, 2].forEach((i) => {
        const y = 54 + i * 29, ok = w.clip === i && w.t - w.clipT < 1.5;
        this.wgRow(L, 14, y, 164, 26, H.clip[i], "Kopieren: " + WG_CLIP[i][1], w.clip === i);
        R(20, y + 6, 36, WG_CLIP[i][0], "left", c.acc2, F.lab);
        R(58, y + 6, 114, ok ? "kopiert \u2713" : WG_CLIP[i][1], "left", ok ? c.acc : c.tx);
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
      R(14, 106, 164, this.wgColTxt(h, w.fmt), "left", c.hi, F.n14, 16);
      R(14, 125, 164, "RGB " + wgRgb(h).join(" "), "left", c.dim);
    } else if (k === "wlan") {
      const n = WG_NET[w.net], con = w.t - w.netT < 1.2, b = wgBarsOn(con ? 0 : n[2], 150, 36, 28, 16);
      L.C += b[0];
      L.A += b[1];
      R(14, 36, 130, n[0], "left", c.hi, F.lab);
      R(14, 53, 164, con ? "verbinde \u2026" : n[1] + " \xB7 " + (w.vpn[0] || w.vpn[1] ? "VPN active" : n[3]), "left", con ? c.acc : c.dim);
      L.B += dBars(14, 98, 3, 5, dHist((tt) => 0.35 + 0.3 * DN(220, tt) + 0.2 * DN(221, tt * 3), w.t, 33, 0.25), 26);
      this.wgB(L, 14, 108, 80, 26, "VPN", H.vpn[0], "VPN " + WG_VPN[0][0], w.vpn[0]);
      this.wgB(L, 98, 108, 80, 26, "WECHSELN", H.netNext, "Next network");
    } else if (k === "bt") {
      [0, 1, 2].forEach((i) => {
        const y = 36 + i * 35, on = w.bt[i], bb = barH(14, y + 19, 76, 6, 10, on ? WG_BT[i][1] / 100 : 0);
        R(14, y + 2, 112, WG_BT[i][0], "left", on ? c.tx : c.dim, F.lab);
        L.C += bb[0];
        L.A += bb[1];
        R(92, y + 15, 36, on ? WG_BT[i][1] + "%" : "\u2013", "right", c.dim);
        this.wgB(L, 132, y + 4, 46, 24, on ? "AN" : "AUS", H.bt[i], "Bluetooth " + WG_BT[i][0], on);
      });
    } else if (k === "ping") {
      const p = WG_PING[w.pSel], h = w.ph[w.pSel], cur = h[h.length - 1], mx = Math.max(...h) * 1.15, avg = h.reduce((a, b) => a + b, 0) / h.length;
      R(14, 36, 100, p[0], "left", c.dim, F.lab);
      R(14, 52, 100, Math.round(cur) + " ms", "left", c.hi, F.n22, 26);
      R(100, 58, 78, "\xD8 " + Math.round(avg) + " ms", "right", c.dim);
      this.wgB(L, 118, 34, 60, 19, "ZIEL \u203A", H.pNext, "Next target");
      L.G += "M14 136.5H178M14 104.5H178";
      L.Ln += wgLine(h.slice(-40), 14, 84, 164, 52, mx);
    } else if (k === "dl") {
      const ids = [0, 1, 2, 3].filter((i) => !w.dlx[i]).slice(0, 2);
      ids.forEach((i, j) => {
        const y = 36 + j * 51, pz = w.dl[i], bb = barH(14, y + 18, 112, 7, 16, w.dlp[i]);
        R(14, y, 164, WG_DL[i][0], "left", c.tx, F.lab);
        if (pz) L.B += bb[0];
        else L.C += bb[0];
        L.A += bb[1];
        R(14, y + 29, 116, (pz ? "pausiert" : PHF(WG_DL[i][1] * (0.9 + 0.2 * DN(240 + i, w.t)), 1) + " MB/s") + " \xB7 " + Math.round(w.dlp[i] * 100) + "%", "left", c.dim);
        this.wgB(L, 132, y + 14, 46, 24, pz ? "LOS" : "PAUSE", H.dl[i], (pz ? "Fortsetzen: " : "Anhalten: ") + WG_DL[i][0], pz);
      });
      if (!ids.length) R(14, 60, 164, "Keine Downloads", "left", c.dim);
    } else if (k === "akku") {
      const a = this.wgAkku(), bb = barH(126, 41, 44, 16, 6, a.lvl / 100);
      L.G += dr(122.5, 37.5, 50, 23) + dr(172.5, 44.5, 4, 9);
      a.lvl < 20 ? L.E += bb[0] : L.C += bb[0];
      L.A += bb[1];
      R(14, 38, 104, Math.round(a.lvl) + " %", "left", c.hi, F.n22, 26);
      R(14, 66, 164, "noch " + Math.floor(a.left / 60) + " h " + Math.round(a.left % 60) + " min", "left", c.dim);
      WG_PROF.forEach((p, i) => this.wgB(L, 14 + i * 56, 88, 52, 24, p[0], H.prof[i], "Energieprofil " + p[1], w.prof === i));
      R(14, 122, 164, PHF(9.8 * a.rate, 1) + " W \xB7 " + WG_PROF[w.prof][1], "left", c.dim);
    } else if (k === "lw") {
      [0, 1, 2].forEach((i) => {
        const y = 36 + i * 35, m = w.mnt[i], d = WG_LW[i], bb = barH(14, y + 18, 164, 6, 24, m ? d[2] : 0);
        if (i > 0) this.wgRow(L, 12, y - 2, 168, 32, H.mnt[i], (m ? "Aush\xE4ngen: " : "Einh\xE4ngen: ") + d[0], m);
        R(14, y + 1, 84, d[0], "left", m ? c.tx : c.dim, F.lab);
        R(96, y + 1, 82, m ? Math.round(d[2] * 100) + " % \xB7 " + (d[3] >= 1e3 ? d[3] / 1e3 + " TB" : d[3] + " GB") : "ausgeh\xE4ngt", "right", c.dim);
        m && d[2] > 0.85 ? L.E += bb[0] : L.C += bb[0];
        L.A += bb[1];
      });
    } else if (k === "dienst") {
      [0, 1, 2, 3].forEach((i) => {
        const y = 36 + i * 26, on = w.svc[i];
        if (on) L.C += dCirc(19, y + 11, 3.5);
        else L.E += dCirc(19, y + 11, 3.5);
        R(28, y + 4, 100, WG_SVC[i][0], "left", on ? c.tx : c.dim, F.lab);
        this.wgB(L, 132, y, 46, 22, on ? "AN" : "AUS", H.svc[i], "Dienst " + WG_SVC[i][0], on);
      });
    } else if (k === "mel") {
      const ids = [0, 1, 2, 3, 4, 5].filter((i) => w.mel[i]);
      R(14, 36, 100, ids.length + " neu", "left", c.dim, F.lab);
      this.wgB(L, 118, 33, 60, 19, "RUHE", H.dnd, "Nicht st\xF6ren", w.dnd);
      ids.slice(0, 3).forEach((i, j) => {
        const y = 57 + j * 28;
        R(14, y, 140, WG_MEL[i][0], "left", w.dnd ? c.dim : c.acc, F.lab);
        R(14, y + 13, 140, WG_MEL[i][1], "left", c.tx);
        this.wgB(L, 156, y + 3, 22, 22, "\xD7", H.mel[i], "Mitteilung schlie\xDFen: " + WG_MEL[i][0]);
      });
      if (!ids.length) R(14, 70, 164, "Alles gelesen", "left", c.acc);
    }
  }
  // Window (body 430×800): sections, rows and surfaces in the theme's style, plus buttons (wgWT/wgWA)
  wgWin(k, D, t) {
    const w = this.wg, c = DSK.c, F = DSK.f, H = this.wgH, W = { o: {}, sec: [], rows: [], A: "", B: "", C: "", D: "", E: "", G: "", L: "", N: "", R: "" };
    const L = { bt: [], ba: [], win: true }, R = (x, y, wd, tx, a, col, f) => W.rows.push([x, y, wd, tx, a || "left", col || c.tx, f]);
    const P = (x, y, wd, a, b, col) => {
      R(x, y, wd, a, "left", c.dim, F.lab);
      R(x, y, wd, b, "right", col || c.tx);
    };
    const S2 = (x, y, wd, h, l) => W.sec.push([x, y, wd, h, l]), o = W.o;
    if (k === "kal") {
      const cal = this.wgCal(), sd = new Date(cal.y, cal.m, w.sel), ev = this.wgEv(cal.y, cal.m, w.sel);
      o.wgBig = WG_WD[sd.getDay()] + " " + w.sel + ". " + WG_MON[cal.m];
      o.wgSub = (ev.length ? ev.length + (ev.length > 1 ? " Termine" : " Termin") : "Keine Termine") + " \xB7 KW " + wgKW(sd);
      S2(10, 160, 410, 330, WG_MON[cal.m].toUpperCase() + " " + cal.y);
      ["MO", "DI", "MI", "DO", "FR", "SA", "SO"].forEach((d, i) => R(22 + i * 56, 178, 54, d, "center", c.dim, F.lab));
      cal.cells.forEach((q, i) => {
        const x = 22 + i % 7 * 56, y = 198 + Math.floor(i / 7) * 46, td = q.cur && q.d === cal.today, se = q.cur && q.d === w.sel;
        this.wgB(L, x, y, 52, 40, String(q.d), H.day[i], q.d + ". " + (q.cur ? WG_MON[cal.m] : "other month"), void 0, { bg: td ? c.sel : "transparent", bd: se ? c.acc : td ? c.line2 : "transparent", fg: td || se ? c.hi : q.cur ? c.tx : c.dim });
        if (q.cur && this.wgEv(cal.y, cal.m, q.d).length) W.C += dCirc(x + 26, y + 33, 2);
      });
      this.wgB(L, 10, 506, 130, 34, "\u2039 MONAT", H.mon[0], "Previous month");
      this.wgB(L, 150, 506, 130, 34, "HEUTE", H.heute, "Go to today");
      this.wgB(L, 290, 506, 130, 34, "MONAT \u203A", H.mon[1], "Next month");
      S2(10, 566, 410, 210, "TERMINE");
      if (!ev.length) R(24, 590, 380, "No events on this day", "left", c.dim);
      ev.forEach((e, i) => {
        R(24, 590 + i * 40, 80, e[0], "left", c.acc, F.n14);
        R(110, 590 + i * 40, 296, e[1], "left", c.tx);
        W.G += "M24 " + (614.5 + i * 40) + "H406";
      });
    } else if (k === "weck") {
      const nx = this.wgNext();
      o.wgBig = nx.t;
      o.wgSub = nx.s;
      S2(10, 160, 410, 270, "WECKZEITEN");
      WG_ALARM.forEach((a, i) => {
        const y = 180 + i * 60, on = w.al[i];
        R(24, y + 6, 100, a[0], "left", on ? c.hi : c.dim, F.n14);
        R(24, y + 26, 200, a[1] + (i === nx.i ? " \xB7 als N\xE4chstes" : ""), "left", i === nx.i ? c.acc : c.dim);
        this.wgB(L, 320, y + 6, 90, 34, on ? "AN" : "AUS", H.al[i], "Wecker " + a[0], on);
        if (i < 3) W.G += "M24 " + (y + 54.5) + "H406";
      });
      S2(10, 452, 410, 120, "SCHLUMMERN");
      ["5 MIN", "9 MIN", "15 MIN"].forEach((l, i) => this.wgB(L, 22 + i * 132, 478, 122, 36, l, H.snz[i], "Schlummern " + l, w.snz === i));
      R(24, 530, 380, "Sound: sunrise \xB7 gets louder over 60 s", "left", c.dim);
      S2(10, 594, 410, 182, "WOCHE");
      ["MO", "DI", "MI", "DO", "FR", "SA", "SO"].forEach((d, i) => {
        const wd = (i + 1) % 7, n = WG_ALARM.filter((a, j) => w.al[j] && a[2].includes(wd)).length;
        R(24 + i * 55, 744, 50, d, "center", c.dim, F.lab);
        W.A += dr(34 + i * 55, 624, 30, 110);
        if (n) W.C += dr(34 + i * 55, 734 - 50 * n, 30, 50 * n);
      });
    } else if (k === "timer") {
      const tm = w.tm, r = ringP(215, 320, 104, 124, -Math.PI / 2, Math.PI * 1.5, tm.left / tm.len, 90);
      o.wgBig = wgMS(tm.left);
      o.wgSub = (tm.ph ? "PAUSE" : "FOKUS") + " \xB7 Runde " + tm.n + " von 4";
      S2(10, 160, 410, 330, "PHASE");
      if (tm.ph) W.D += r[0];
      else W.C += r[0];
      W.A += r[1];
      R(115, 300, 200, tm.ph ? "Pause" : "Fokus", "center", tm.ph ? c.acc2 : c.acc, F.n14);
      R(115, 324, 200, WG_PRE[tm.pre][0] + " / " + WG_PRE[tm.pre][1] + " min", "center", c.dim);
      this.wgB(L, 10, 506, 200, 36, tm.run ? "PAUSE" : "START", H.tmGo, tm.run ? "Timer anhalten" : "Timer starten", tm.run);
      this.wgB(L, 220, 506, 200, 36, "ZUR\xDCCKSETZEN", H.tmReset, "Reset timer");
      S2(10, 566, 410, 90, "VORLAGEN");
      WG_PRE.forEach((p, i) => this.wgB(L, 22 + i * 132, 590, 122, 36, p[0] + " / " + p[1], H.tmPre[i], "Vorlage " + p[0] + " Minuten Fokus, " + p[1] + " Minuten Pause", tm.pre === i));
      S2(10, 676, 410, 100, "HEUTE");
      W.B += dBars(24, 762, 10, 14, Array.from({ length: 27 }, (_, i) => dH(i * 13 + 5) > 0.45 ? 0.3 + 0.7 * dH(i * 7 + 1) : 0.04), 60);
    } else if (k === "welt") {
      const q = this.wgCity(w.city);
      o.wgBig = q.t;
      o.wgSub = WG_CITY[w.city][0] + " \xB7 " + (q.off >= 0 ? "+" : "") + q.off + " h \xB7 " + (q.day ? "Tag" : "Nacht");
      S2(10, 160, 410, 470, "ST\xC4DTE");
      WG_CITY.forEach((cy, i) => {
        const y = 176 + i * 74, z = this.wgCity(i);
        this.wgRow(L, 16, y, 398, 66, H.city[i], "Weltuhr " + cy[0], w.city === i);
        R(28, y + 8, 200, cy[0], "left", c.tx, F.lab);
        R(28, y + 26, 200, (z.off >= 0 ? "+" : "") + z.off + " h \xB7 " + (z.day ? "Tag" : "Nacht"), "left", c.dim);
        R(240, y + 12, 160, z.t, "right", c.hi, F.n14);
        for (let hh = 0; hh < 24; hh++) {
          const p = dr(28 + hh * 15.5, y + 48, 13.5, 6);
          if (hh >= 7 && hh < 19) W.B += p;
          else W.A += p;
        }
        W.N += "M" + q1(28 + (z.h + (/* @__PURE__ */ new Date()).getUTCMinutes() / 60) * 15.5) + " " + (y + 44) + "v14";
      });
      S2(10, 650, 410, 126, "ZU BERLIN");
      [1, 2, 4].forEach((i, j) => P(24, 670 + j * 30, 382, WG_CITY[i][0], (WG_CITY[i][1] - 1 >= 0 ? "+" : "") + (WG_CITY[i][1] - 1) + " h"));
    } else if (k === "todo") {
      const done = w.todo.filter((v) => v).length, bb = barH(24, 190, 382, 10, 30, done / w.todo.length);
      o.wgBig = done + " / " + w.todo.length;
      o.wgSub = "done today";
      S2(10, 160, 410, 60, "FORTSCHRITT");
      W.C += bb[0];
      W.A += bb[1];
      S2(10, 240, 410, 400, "AUFGABEN");
      [0, 1, 2, 3, 4, 5].filter((i) => !(w.hide && w.todo[i])).forEach((i, j) => {
        const y = 258 + j * 62, on = w.todo[i];
        this.wgRow(L, 16, y, 398, 54, H.todo[i], "Aufgabe " + WG_TODO[i], on);
        W.G += dr(28.5, y + 18.5, 16, 16);
        if (on) {
          W.C += dr(32.5, y + 22.5, 8, 8);
          W.G += "M60 " + (y + 27.5) + "H" + q1(64 + dTw(WG_TODO[i], F.txt));
        }
        R(60, y + 20, 340, WG_TODO[i], "left", on ? c.dim : c.tx);
      });
      this.wgB(L, 10, 660, 200, 36, w.hide ? "ALLE ZEIGEN" : "ERLEDIGTE AUSBLENDEN", H.hide, w.hide ? "Alle Aufgaben zeigen" : "Erledigte ausblenden", w.hide);
      this.wgB(L, 220, 660, 200, 36, w.todo.every((v) => v) ? "ALLE OFFEN" : "ALLE ABHAKEN", H.todoAll, "Alle Aufgaben umschalten");
    } else if (k === "clip") {
      const sel = w.clip >= 0 ? WG_CLIP[w.clip] : null, ok = sel && w.t - w.clipT < 1.5;
      o.wgBig = w.leer ? "LEER" : ok ? "KOPIERT" : WG_CLIP.length + " EINTR\xC4GE";
      o.wgSub = "Text, links and images";
      S2(10, 160, 410, 476, "VERLAUF");
      if (w.leer) R(24, 186, 380, "The history is empty", "left", c.dim);
      else WG_CLIP.forEach((q, i) => {
        const y = 176 + i * 56;
        this.wgRow(L, 16, y, 398, 50, H.clip[i], "Kopieren: " + q[1], w.clip === i);
        R(28, y + 18, 60, q[0], "left", c.acc2, F.lab);
        R(90, y + 18, 310, w.clip === i && ok ? "kopiert \u2713" : q[1], "left", w.clip === i && ok ? c.acc : c.tx);
      });
      S2(10, 656, 410, 70, "AUSGEW\xC4HLT");
      R(24, 682, 380, sel && !w.leer ? sel[1] : "Click an entry to copy it", "left", sel && !w.leer ? c.hi : c.dim);
      this.wgB(L, 115, 740, 200, 36, w.leer ? "WIEDERHERSTELLEN" : "VERLAUF LEEREN", H.leer, w.leer ? "Verlauf wiederherstellen" : "Verlauf leeren");
    } else if (k === "shot") {
      const wait = w.shot >= 0 && w.shotT > w.t;
      o.wgBig = w.rec ? "\u25CF " + wgMS(w.t - w.recT) : wait ? "IN " + Math.ceil(w.shotT - w.t) + " S" : w.shot >= 0 && w.t - w.shotT < 2 ? "GESPEICHERT" : "BEREIT";
      o.wgSub = w.rec ? "Video l\xE4uft \xB7 ~/Videos" : "Saves to ~/Bilder";
      S2(10, 160, 410, 220, "AUFNEHMEN");
      WG_SHOT.forEach((s, i) => {
        const x = 22 + i % 2 * 196, y = 180 + Math.floor(i / 2) * 96;
        if (i < 3) this.wgB(L, x, y, 186, 84, s[0], H.shot[i], "Aufnahme " + s[1]);
        else this.wgB(L, x, y, 186, 84, w.rec ? "\u25CF STOPP" : "VIDEO", H.rec, w.rec ? "Videoaufnahme beenden" : "Videoaufnahme starten", w.rec, w.rec ? { fg: c.hi, bd: c.warn } : {});
      });
      S2(10, 400, 410, 90, "VERZ\xD6GERUNG");
      ["SOFORT", "3 S", "10 S"].forEach((l, i) => this.wgB(L, 22 + i * 132, 424, 122, 36, l, H.delay[i], "Verz\xF6gerung " + l, w.delay === i));
      S2(10, 510, 410, 266, "ZULETZT");
      WG_FILES.forEach((f, i) => {
        P(24, 534 + i * 46, 382, f[0], f[1], c.dim);
        if (i < 4) W.G += "M24 " + (562.5 + i * 46) + "H406";
      });
    } else if (k === "farbe") {
      const cols = this.wgCols(), h = cols[w.col] || cols[0], s = wgHsl(h);
      o.wgBig = this.wgColTxt(h, w.fmt);
      o.wgSub = "RGB " + wgRgb(h).join(" ") + " \xB7 HSL " + s.join(" ");
      S2(10, 160, 410, 330, "PALETTE");
      cols.forEach((col, i) => this.wgB(L, 22 + i % 5 * 79, 180 + Math.floor(i / 5) * 74, 70, 64, "", H.col[i], "Color " + col.toUpperCase(), w.col === i, { bg: col, bd: w.col === i ? c.hi : c.line2 }));
      S2(10, 510, 410, 90, "FORMAT");
      ["HEX", "RGB", "HSL"].forEach((l, i) => this.wgB(L, 22 + i * 132, 534, 122, 36, l, H.fmt[i], "Format " + l, w.fmt === i));
      S2(10, 620, 410, 156, "ZULETZT");
      w.hist.forEach((ci, i) => {
        const col = cols[ci];
        if (!col) return;
        this.wgB(L, 22 + i * 79, 644, 70, 64, "", H.col[ci], "Color " + col.toUpperCase(), void 0, { bg: col, bd: c.line2 });
        R(22 + i * 79, 716, 70, col.toUpperCase(), "center", c.dim, F.lab);
      });
    } else if (k === "wlan") {
      const n = WG_NET[w.net], con = w.t - w.netT < 1.2;
      o.wgBig = n[0];
      o.wgSub = con ? "verbinde \u2026" : n[1] + " \xB7 866 Mbit/s \xB7 \u2212" + (40 + (5 - n[2]) * 9) + " dBm";
      S2(10, 160, 410, 330, "NETZE");
      WG_NET.forEach((q, i) => {
        const y = 176 + i * 62, b = wgBarsOn(q[2], 366, y + 14, 34, 24);
        this.wgRow(L, 16, y, 398, 56, H.net[i], "Connect to " + q[0], w.net === i);
        R(28, y + 12, 300, q[0] + (w.net === i ? con ? " \xB7 verbinde \u2026" : " \xB7 verbunden" : ""), "left", w.net === i ? c.hi : c.tx, F.lab);
        R(28, y + 32, 300, q[1] + " \xB7 " + q[3], "left", c.dim);
        W.C += b[0];
        W.A += b[1];
      });
      S2(10, 510, 410, 130, "VPN");
      WG_VPN.forEach((v, i) => {
        R(24, 534 + i * 46, 260, v[1], "left", c.tx);
        this.wgB(L, 320, 528 + i * 46, 90, 30, w.vpn[i] ? "AN" : "AUS", H.vpn[i], "VPN " + v[0], w.vpn[i]);
      });
      S2(10, 660, 410, 116, "VERKEHR");
      W.C += dBars(24, 760, 4, 7, dHist((tt) => 0.4 + 0.3 * DN(220, tt) + 0.2 * DN(221, tt * 3), t, 55, 0.2), 70);
    } else if (k === "bt") {
      const scan = w.t - w.scan < 4, on = w.bt.filter((v) => v).length;
      o.wgBig = on + " VERBUNDEN";
      o.wgSub = scan ? "Suche l\xE4uft \u2026" : "Bluetooth on \xB7 visible as arch";
      S2(10, 160, 410, 340, "GER\xC4TE");
      WG_BT.forEach((d, i) => {
        const y = 176 + i * 64, s = w.bt[i], bb = barH(24, y + 36, 200, 8, 20, s ? d[1] / 100 : 0);
        R(24, y + 10, 220, d[0], "left", s ? c.tx : c.dim, F.lab);
        R(230, y + 33, 70, s && d[1] ? d[1] + " %" : s ? "no battery" : "getrennt", "right", c.dim);
        W.C += bb[0];
        W.A += bb[1];
        this.wgB(L, 320, y + 14, 90, 34, s ? "TRENNEN" : "VERBINDEN", H.bt[i], (s ? "Trennen: " : "Verbinden: ") + d[0], s);
      });
      this.wgB(L, 10, 516, 410, 36, scan ? "SUCHE \u2026" : "GER\xC4TE SUCHEN", H.scan, "Nach Ger\xE4ten suchen", scan);
      S2(10, 574, 410, 202, "IN DER N\xC4HE");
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
      } else R(220, 660, 186, "Start a search to find devices", "left", c.dim);
    } else if (k === "ping") {
      const h0 = w.ph[w.pSel];
      o.wgBig = Math.round(h0[h0.length - 1]) + " ms";
      o.wgSub = WG_PING[w.pSel][0] + " \xB7 Jitter \xB1 " + Math.round((Math.max(...h0) - Math.min(...h0)) / 2) + " ms \xB7 0 % Verlust";
      WG_PING.forEach((p, i) => {
        const y = 160 + i * 190, h = w.ph[i], mx = Math.max(...h) * 1.2;
        S2(10, y, 410, 172, p[0].toUpperCase() + (w.pSel === i ? " \xB7 AUSGEW\xC4HLT" : ""));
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
      S2(10, 160, 410, 470, "\xDCBERTRAGUNGEN");
      WG_DL.forEach((d, i) => {
        const y = 176 + i * 112, x = w.dlx[i], pz = w.dl[i], bb = barH(24, y + 34, 382, 10, 30, x ? 0 : w.dlp[i]);
        R(24, y + 10, 382, d[0], "left", x ? c.dim : c.tx, F.lab);
        pz ? W.B += bb[0] : W.C += bb[0];
        W.A += bb[1];
        R(24, y + 56, 200, x ? "abgebrochen" : pz ? "pausiert \xB7 " + Math.round(w.dlp[i] * 100) + " %" : PHF(d[1], 1) + " MB/s \xB7 " + Math.round(w.dlp[i] * 100) + " %", "left", c.dim);
        if (!x) this.wgB(L, 216, y + 52, 92, 32, pz ? "WEITER" : "PAUSE", H.dl[i], (pz ? "Fortsetzen: " : "Anhalten: ") + d[0], pz);
        this.wgB(L, 318, y + 52, 92, 32, x ? "NEU" : "STOPP", H.dlx[i], (x ? "Neu starten: " : "Abbrechen: ") + d[0]);
      });
      S2(10, 650, 410, 126, "VERLAUF");
      W.C += dBars(24, 762, 4, 7, dHist((tt) => 0.45 + 0.35 * DN(250, tt), t, 55, 0.2), 90);
    } else if (k === "akku") {
      const a = this.wgAkku();
      o.wgBig = Math.round(a.lvl) + " %";
      o.wgSub = "noch " + Math.floor(a.left / 60) + " h " + Math.round(a.left % 60) + " min \xB7 entl\xE4dt";
      S2(10, 160, 410, 200, "LADUNG \xB7 24 H");
      W.C += dBars(24, 340, 10, 16, Array.from({ length: 24 }, (_, i) => dcl(0.35 + 0.6 * (0.5 + 0.5 * Math.sin(i * 0.4 + 1)), 0.1, 1)), 150);
      S2(10, 380, 410, 100, "PROFIL");
      WG_PROF.forEach((p, i) => this.wgB(L, 22 + i * 132, 406, 122, 40, p[1].toUpperCase(), H.prof[i], "Energieprofil " + p[1], w.prof === i));
      S2(10, 500, 410, 276, "DETAILS");
      P(24, 524, 382, "LEISTUNG", PHF(9.8 * a.rate, 1) + " W");
      P(24, 558, 382, "ZYKLEN", "214");
      P(24, 592, 382, "KAPAZIT\xC4T", "92 % von 57 Wh");
      P(24, 626, 382, "TEMPERATUR", "34 \xB0C");
      R(24, 674, 240, "Only charge to 80 %", "left", c.tx);
      this.wgB(L, 320, 666, 90, 32, w.chg ? "AN" : "AUS", H.chg, "Only charge to 80 percent", w.chg);
    } else if (k === "lw") {
      const d1 = WG_LW[1];
      o.wgBig = "/home " + Math.round(d1[2] * 100) + " %";
      o.wgSub = PHF(d1[2] * d1[3] / 1e3, 2) + " TB von " + d1[3] / 1e3 + " TB belegt";
      S2(10, 160, 410, 460, "LAUFWERKE");
      WG_LW.forEach((d, i) => {
        const y = 176 + i * 110, m = w.mnt[i], bb = barH(24, y + 36, 382, 10, 30, m ? d[2] : 0), sz = (v) => v >= 1e3 ? PHF(v / 1e3, 2) + " TB" : Math.round(v) + " GB";
        R(24, y + 10, 200, d[0], "left", m ? c.tx : c.dim, F.lab);
        R(220, y + 10, 186, d[1], "right", c.dim);
        m && d[2] > 0.85 ? W.E += bb[0] : W.C += bb[0];
        W.A += bb[1];
        R(24, y + 58, 200, m ? sz(d[2] * d[3]) + " von " + sz(d[3]) : "ausgeh\xE4ngt", "left", c.dim);
        if (i > 0) this.wgB(L, 300, y + 54, 106, 32, m ? "AUSH\xC4NGEN" : "EINH\xC4NGEN", H.mnt[i], (m ? "Aush\xE4ngen: " : "Einh\xE4ngen: ") + d[0], m);
      });
      S2(10, 640, 410, 136, "LESEN / SCHREIBEN");
      W.C += dBars(24, 700, 4, 7, dHist((tt) => 0.4 + 0.4 * DN(260, tt), t, 55, 0.2), 50);
      W.D += dBars(24, 706, 4, 7, dHist((tt) => 0.3 + 0.3 * DN(261, tt), t, 55, 0.2), 50, true);
    } else if (k === "dienst") {
      const on = w.svc.filter((v) => v).length;
      o.wgBig = on + " / " + w.svc.length + " AKTIV";
      o.wgSub = "systemd \xB7 user and system";
      S2(10, 160, 410, 370, "DIENSTE");
      WG_SVC.forEach((s, i) => {
        const y = 176 + i * 58, a = w.svc[i];
        if (a) W.C += dCirc(30, y + 22, 5);
        else W.E += dCirc(30, y + 22, 5);
        R(46, y + 8, 240, s[0], "left", a ? c.tx : c.dim, F.lab);
        R(46, y + 26, 240, s[1] + " \xB7 " + (a ? "l\xE4uft" : "gestoppt"), "left", c.dim);
        this.wgB(L, 320, y + 8, 90, 32, a ? "STOPP" : "START", H.svc[i], (a ? "Stoppen: " : "Starten: ") + s[0], a);
      });
      S2(10, 550, 410, 226, "JOURNAL");
      const off = Math.floor(w.t / 2.2), n0 = /* @__PURE__ */ new Date();
      for (let j = 0; j < 7; j++) {
        const li = WG_LOG[(off + j) % WG_LOG.length], ts = new Date(n0 - (6 - j) * 23e3);
        R(24, 574 + j * 28, 382, wgHM(ts.getHours(), ts.getMinutes()) + "  " + li, "left", j === 6 ? c.hi : c.tx);
      }
    } else if (k === "mel") {
      const ids = [0, 1, 2, 3, 4, 5].filter((i) => w.mel[i]);
      o.wgBig = ids.length + (ids.length === 1 ? " MITTEILUNG" : " MITTEILUNGEN");
      o.wgSub = w.dnd ? "Do not disturb is on" : "Neueste zuerst";
      S2(10, 160, 410, 470, "MITTEILUNGEN");
      if (!ids.length) R(24, 186, 380, "Alles gelesen", "left", c.acc);
      ids.forEach((i, j) => {
        const y = 176 + j * 74, m = WG_MEL[i];
        R(24, y + 8, 200, m[0], "left", w.dnd ? c.dim : c.acc, F.lab);
        R(220, y + 8, 120, m[2], "right", c.dim);
        R(24, y + 30, 316, m[1], "left", c.tx);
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
    this.mx = x;
    this.my = y;
    this.on = true;
  }
  leave() {
    this.on = false;
    this.vx = 0;
  }
  hov(k) {
    return this.on && inBox(BOX[k], this.mx, this.my);
  }
  tileX() {
    const w = this.tiles.w.map((s) => s.x), x = [1454];
    x.push(x[0] + w[0] + 8);
    x.push(x[1] + w[1] + 8);
    return [x, w];
  }
  tileAt(px) {
    const [x, w] = this.tileX();
    for (let i = 0; i < 3; i++) if (px >= x[i] - 4 && px <= x[i] + w[i] + 4) return i;
    return -1;
  }
  nextTrack(d = 1) {
    this.from = this.trk;
    this.trk = (this.trk + d + TRACKS.length) % TRACKS.length;
    this.morph.x = 0;
    this.morph.v = 0;
    this.colT = 0;
    this.lettT = 0;
  }
  click(e) {
    if (this.iq.tg !== 1 || this.iq.x < 0.985) return;
    if ((this.tbTab || 0) === 0) {
      const q0 = this.local(e);
      if (q0[0] > 660 && q0[0] < 1900 && q0[1] > 84 && q0[1] < 760) return;
    }
    const [x, y] = this.local(e), H = (k) => inBox(BOX[k], x, y);
    if (H("nav")) {
      const i = clamp(Math.round((y - 62) / 80), 0, 3), n = this.nav;
      n.sel = i;
      n.anim = i;
      n.at = 0;
      if (i === 3) n.cog += 45;
    } else if (Math.hypot(x - 614, y - 420) < 46) this.clover.split = !this.clover.split;
    else if (H("vol")) {
      const v = this.vol;
      v.muted = !v.muted;
      if (v.muted) {
        v.keep = v.tg;
        v.tg = 650;
      } else v.tg = v.keep;
    } else if (H("bri")) {
      this.bri.nl = !this.bri.nl;
      this.bri.wipe = 0;
    } else if (Math.hypot(x - LX, y - LY) < 34) {
      const l = this.ldL;
      if (l.run < 0) {
        l.run = 0;
        l.next = 0;
      }
    } else if (Math.hypot(x - RX, y - RY) < 34) {
      if (this.ldR.dl < 0) this.ldR.dl = 0;
    } else if (H("cover")) this.nextTrack();
    else if (H("wave")) {
      this.prog = clamp((x - 826) / 180, 0, 1);
      this.amp.v += 70;
    } else if (H("play")) {
      this.playing = !this.playing;
      this.playT = 0;
      this.pw.v += 260;
    } else if (H("clock")) {
      this.sw = !this.sw;
      this.swStart = this.t;
    } else if (H("tiles")) {
      const i = this.tileAt(x);
      if (i >= 0) {
        this.tiles.on[i] = !this.tiles.on[i];
        this.tiles.at[i] = 0;
      }
    } else if (H("bell")) {
      const b = this.bell;
      b.n++;
      b.pop.x = 0.01;
      b.pop.v = 0;
      b.pw.v += 320;
      b.th.v += 7;
    } else if (H("wlan")) {
      this.wr.off = !this.wr.off;
      this.wr.t = 0;
    } else if (H("akku")) {
      this.akku.save = !this.akku.save;
      this.akku.jt = 0;
    } else if (H("ruhe")) {
      this.ruhe.dnd = !this.ruhe.dnd;
      this.ruhe.t = 0;
    } else if (Math.hypot(x - 1946, y - 420) < 46) this.heart.liked = !this.heart.liked;
  }
  timeText() {
    if (this.sw) {
      const s = Math.floor(this.t - this.swStart);
      return String(Math.floor(s / 60) % 100).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    }
    const d = /* @__PURE__ */ new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  tick(now) {
    const dt = Math.min(0.033, Math.max(1e-3, (now - this.prev) / 1e3));
    this.prev = now;
    this.t += dt;
    const t = this.t, mx = this.mx, my = this.my, on = this.on;
    this.vx = on && this.lmx > -9e3 ? (mx - this.lmx) / dt : 0;
    this.lmx = on ? mx : -9999;
    const n = this.nav;
    n.at += dt;
    let tTop = NAVY[n.sel] - 16, tBot = NAVY[n.sel] + 16;
    if (this.hov("nav")) {
      const h = clamp(Math.round((my - 62) / 80), 0, 3);
      if (h > n.sel) tBot += 20;
      if (h < n.sel) tTop -= 20;
    }
    const down = tBot > n.bot.x + 0.5, up = tTop < n.top.x - 0.5;
    const kb = down ? 420 : up ? 150 : 300, kt = up ? 420 : down ? 150 : 300;
    spring(n.bot, tBot, kb, 1.6 * Math.sqrt(kb), dt);
    spring(n.top, tTop, kt, 1.6 * Math.sqrt(kt), dt);
    spring(n.cogS, n.cog, 160, 11, dt);
    const c = this.clover, dc = Math.hypot(mx - 614, my - 420);
    spring(c.bul, on && dc < 85 ? clamp(1 - (dc - 25) / 60, 0, 1) : 0, 120, 14, dt);
    c.ang = Math.atan2(my - 420, mx - 614);
    spring(c.s, c.split ? 1 : 0, 170, 13, dt);
    const v = this.vol;
    if (!v.muted && this.hov("vol")) v.tg = clamp(my, 532, 650);
    if (v.muted) spring(v.g, v.tg, 520, 11, dt);
    else spring(v.g, v.tg, 260, 26, dt);
    spring(v.w, this.hov("vol") ? 44 : 52, 300, 24, dt);
    const b = this.bri;
    if (this.hov("bri")) {
      let best = BRI_STOPS[0];
      for (const s of BRI_STOPS) if (Math.abs(s - my) < Math.abs(best - my)) best = s;
      b.tg = best;
    }
    spring(b.g, b.tg, 900, 40, dt);
    if (b.wipe >= 0) {
      b.wipe += dt;
      if (b.wipe > 0.5) b.wipe = -1;
    }
    const l = this.ldL, dl = Math.hypot(mx - LX, my - LY);
    if (l.run >= 0) {
      l.run += dt;
      while (l.run < 4.2 && l.run >= l.next * 0.6) {
        l.pt += 1;
        l.rt += 2.44;
        l.next++;
      }
      if (l.run >= 4.2) {
        l.run = -1;
        l.pt = Math.ceil(l.pt / 7) * 7;
        l.rt = Math.ceil(l.rt / (TAU / 10)) * (TAU / 10);
      }
    } else if (on && dl < 62) {
      const fr = ((Math.atan2(my - LY, mx - LX) + Math.PI / 2) / TAU % 1 + 1) % 1 * 7;
      l.pt = fr + 7 * Math.round((l.p.x - fr) / 7);
    } else l.pt = 7 * Math.round(l.p.x / 7);
    spring(l.p, l.pt, 150, 15, dt);
    spring(l.rot, l.rt, 120, 13, dt);
    const r = this.ldR, dr2 = Math.hypot(mx - RX, my - RY);
    if (r.dl >= 0) {
      r.dl += dt;
      r.prog.x = easeInOut(r.dl / 2.2);
      r.prog.v = 0;
      if (r.dl > 2.2) {
        r.dl = -1;
        r.chk = 0;
        r.pop.v += 9;
        r.prog.x = 0;
      }
    } else if (on && dr2 < 40) {
      const fr = ((Math.atan2(my - RY, mx - RX) + Math.PI / 2) / TAU % 1 + 1) % 1;
      if (Math.abs(fr - r.prog.x) > 0.5) {
        r.prog.x = fr;
        r.prog.v = 0;
      } else spring(r.prog, fr, 200, 26, dt);
    }
    if (r.chk >= 0) {
      r.chk += dt;
      if (r.chk > 1.6) r.chk = -1;
    }
    spring(r.pop, 1, 260, 10, dt);
    this.colT += dt;
    this.lettT += dt;
    spring(this.morph, 1, 140, 12, dt);
    spring(this.beatP, this.hov("cover") ? 1 : 0, 60, 12, dt);
    if (this.playing) {
      this.ph += dt * TAU * 1.1;
      this.prog += dt / 150;
      if (this.prog >= 1) {
        this.prog = 0;
        this.nextTrack();
      }
    }
    spring(this.amp, this.playing ? 3 : 0, 80, 7, dt);
    this.playT += dt;
    const dp = Math.hypot(mx - 1060, my - 806);
    spring(this.pr, 16 + 8 * (on ? clamp(1 - (dp - 24) / 40, 0, 1) : 0), 220, 22, dt);
    spring(this.pw, 48, 380, 14, dt);
    const txt = this.timeText(), hc = this.hov("clock");
    this.clk.forEach((s, i) => {
      const ch = txt[i];
      if (s.cur !== ch) {
        s.prev = s.cur;
        s.cur = ch;
        s.t = s.prev === "" ? 9 : 0;
      }
      s.t += dt;
      spring(s.w, hc ? 480 + 420 * Math.exp(-Math.pow((mx - CLK_CX[i]) / 34, 2)) : 600, 200, 26, dt);
    });
    const T = this.tiles, th = this.hov("tiles") ? this.tileAt(mx) : -1;
    T.w.forEach((s, i) => spring(s, th < 0 ? TILE_W : i === th ? TILE_W + 30 : TILE_W - 15, 320, 24, dt));
    T.at = T.at.map((a2) => a2 + dt);
    const be = this.bell, force = this.hov("bell") ? clamp(this.vx, -2500, 2500) * 0.1 : 0;
    be.th.v += (-60 * be.th.x - 2.6 * be.th.v + force) * dt;
    be.th.x = clamp(be.th.x + be.th.v * dt, -0.7, 0.7);
    spring(be.pop, be.n > 0 ? 1 : 0, 320, 13, dt);
    spring(be.pw, 56, 300, 12, dt);
    const w = this.wr;
    w.t += dt;
    spring(w.spread, this.hov("wlan") ? 1 : 0, 140, 16, dt);
    const a = this.akku, ha = this.hov("akku");
    if (ha && !a.hov) a.ct = 0;
    a.hov = ha;
    a.ct += dt;
    a.jt += dt;
    const ru = this.ruhe;
    ru.t += dt;
    spring(ru.prox, on ? clamp(1 - (Math.hypot(mx - 1946, my - 302) - 12) / 40, 0, 1) : 0, 100, 14, dt);
    const he = this.heart;
    spring(he.prox, on ? clamp(1 - (Math.hypot(mx - 1946, my - 420) - 30) / 55, 0, 1) : 0, 90, 14, dt);
    he.ph += dt * (1.1 + 1.5 * he.prox.x);
    spring(he.m, he.liked ? 1 : 0, 170, 12, dt);
    this.setState({ v: this.state.v + 1 });
    this.raf = __requestAnimationFrame(this.tick);
  }
  renderVals() {
    var _a;
    const t = this.t, mx = this.mx, my = this.my;
    const n = this.nav, nh = n.bot.x - n.top.x;
    const navPill = rr(586, n.top.x, 56, nh, Math.min(16, nh / 2));
    const navIco = NAV_ICONS.map((nm, i) => {
      const o = {}, a3 = n.at, hh = iconH(nm, 22) / 2;
      if (i === n.anim) {
        if (i === 0) {
          const k = Math.exp(-5 * a3) * Math.cos(13 * a3);
          o.sy = 1 - 0.32 * k;
          o.sx = 1 + 0.18 * k;
          o.ay = hh;
        }
        if (i === 1 && a3 < 1.3) {
          const f = 1 - a3 / 1.3, w2 = TAU * 1.6 * a3;
          o.dx = 3.5 * Math.sin(w2) * f;
          o.dy = -3.5 * (1 - Math.cos(w2)) * f;
        }
        if (i === 2) {
          o.kx = 0.35 * Math.exp(-4 * a3) * Math.sin(17 * a3);
          o.ay = hh;
        }
      }
      if (i === 3) o.rot = n.cogS.x * Math.PI / 180;
      return icon(nm, 614, NAVY[i], 22, o);
    });
    const navCol = (i) => i === n.sel ? ONSECC : ONSV, navLbl = (i) => i === n.sel ? ONS : ONSV;
    const c = this.clover, cs = c.s.x;
    let clover;
    if (cs < 0.02) clover = polar(614, 420, 40, (tt) => SH.klee4(tt - Math.PI / 4) * (1 + 0.13 * c.bul.x * Math.pow(Math.max(0, Math.cos(tt - c.ang)), 3)), 160);
    else {
      clover = "";
      for (let k = 0; k < 4; k++) {
        const an = Math.PI / 4 + k * Math.PI / 2, d = 20 + 10 * cs;
        clover += dot(614 + Math.cos(an) * d, 420 + Math.sin(an) * d, 20 - 5 * cs);
      }
    }
    const plusIco = icon("plus", 614, 420, 30, { rot: cs * Math.PI / 4 });
    const slider = (xm, G) => {
      G = clamp(G, 524, 664);
      return { inact: rr4(xm - 20, 500, 40, G - 8 - 500, 20, 20, 4, 4), act: rr4(xm - 20, G + 8, 40, 700 - G - 8, 4, 4, 20, 20), stop: G - 8 > 522 ? dot(xm, 514, 2.5) : "", G };
    };
    const v = this.vol, VS = slider(614, v.g.x), lvl = (650 - v.g.x) / 118;
    const volName = v.muted || lvl < 0.02 ? "volOff" : lvl < 0.25 ? "volLow" : lvl < 0.5 ? "volMed" : "volHigh";
    const volHandle = rr(614 - v.w.x / 2, VS.G - 2.5, v.w.x, 5, 2.5);
    const b = this.bri, BS = slider(1946, b.g.x), hb = this.on && inBox(BOX.bri, mx, my);
    const wipeE = b.wipe >= 0 ? easeInOut(b.wipe / 0.5) : 1, yw = 700 - wipeE * (700 - BS.G - 8);
    const newCol = b.nl ? TER : PRIM, oldCol = b.nl ? PRIM : TER, baseCol = b.wipe >= 0 ? oldCol : newCol;
    const iconNew = yw < 688, briIcoName = (iconNew ? b.nl : !b.nl) ? "nightlight" : "sun", briIcoCol = (iconNew ? b.nl : !b.nl) ? ONT : ONP;
    let briDotsA = "", briDotsB = "";
    if (hb) BRI_STOPS.forEach((y) => {
      if (y < BS.G - 11) briDotsA += dot(1946, y, 2);
      else if (y > BS.G + 11) briDotsB += dot(1946, y, 2);
    });
    const l = this.ldL, i0 = Math.floor(l.p.x), fr = l.p.x - i0, kA = (i0 % 7 + 7) % 7, kB = (kA + 1) % 7, rotL = Math.PI / 10 + l.rot.x;
    const loaderL = polar(LX, LY, 20, (tt) => {
      const u = tt - rotL;
      return mix(SH[SEQ[kA]](u) * SEQ_K[kA], SH[SEQ[kB]](u) * SEQ_K[kB], fr);
    });
    const r = this.ldR, ringOn = this.on && Math.hypot(mx - RX, my - RY) < 40 || r.dl >= 0;
    let ringWave = "", ringTrack = "";
    if (ringOn) {
      const p = clamp(r.prog.x, 0, 1), a02 = -Math.PI / 2, a12 = a02 + TAU * p, N = Math.max(2, Math.ceil(p * 120));
      if (p > 4e-3) for (let i = 0; i <= N; i++) {
        const a3 = mix(a02, a12, i / N), rad = 26 + 1.5 * Math.sin(12 * (a3 - a02) - t * 5);
        ringWave += (i ? "L" : "M") + f1(RX + Math.cos(a3) * rad) + " " + f1(RY + Math.sin(a3) * rad);
      }
      const g0 = a12 + (p > 4e-3 ? 0.3 : 0), g1 = a02 + TAU - 0.3;
      if (g1 - g0 > 0.05) {
        const M = Math.ceil((g1 - g0) * 20);
        for (let i = 0; i <= M; i++) {
          const a3 = mix(g0, g1, i / M);
          ringTrack += (i ? "L" : "M") + f1(RX + Math.cos(a3) * 26) + " " + f1(RY + Math.sin(a3) * 26);
        }
      }
    }
    const loaderR = polar(RX, RY, 20 * r.pop.x, (tt) => SH.burst(tt - Math.PI / 10));
    const chkIco = r.chk >= 0 ? icon("check", RX, RY, 18, { sx: backOut(r.chk / 0.3), sy: backOut(r.chk / 0.3) }) : "";
    const TA = TRACKS[this.from], TB2 = TRACKS[this.trk], ck = clamp(this.colT / 0.35, 0, 1), m = this.morph.x;
    const coverCol = mixCol(TA.cov, TB2.cov, ck), coverOn = mixCol(TA.covOn, TB2.covOn, ck), prim = mixCol(TA.p, TB2.p, ck), primOn = mixCol(TA.pOn, TB2.pOn, ck);
    const beat = this.playing ? Math.pow(Math.max(0, Math.sin(TAU * 2 * t)), 8) * this.beatP.x : 0;
    const cover = polar(788, 806, 25 * (1 + 0.05 * beat), (u) => mix(SH[TA.sh](u), SH[TB2.sh](u), m) + 0.08 * beat * Math.cos(9 * u));
    const coverIco = icon("music", 788, 806, 22 * (1 + 0.05 * beat));
    const letters = (s, delay) => s.split("").map((ch, i) => ({ ch: ch === " " ? "\xA0" : ch, y: f1(14 * (1 - backOut((this.lettT - delay - 0.03 * i) / 0.32))) }));
    const xe = 826 + clamp(this.prog, 0, 1) * 180, A = this.amp.x;
    let wave = "";
    if (xe - 826 > 0.5) {
      for (let x = 826; ; x += 1.5) {
        const xx = Math.min(x, xe);
        wave += (x === 826 ? "M" : "L") + f1(xx) + " " + f1(820 + A * Math.sin(TAU * (xx - 826) / 18 - this.ph));
        if (xx >= xe) break;
      }
    }
    const track = 1014 - (xe + 8) > 3.4 ? rr(xe + 8, 818.3, 1014 - xe - 8, 3.4, 1.7) : "";
    const thumb = this.on && inBox(BOX.wave, mx, my) ? rr(clamp(mx, 826, 1006) - 1.5, 811, 3, 18, 1.5) : "";
    const ph = 48 - (this.pw.x - 48) * 0.5;
    const playBtn = rr(1060 - this.pw.x / 2, 806 - ph / 2, this.pw.x, ph, Math.min(this.pr.x, ph / 2, this.pw.x / 2));
    const curName = this.playing ? "pause" : "play", oldName = this.playing ? "play" : "pause";
    const pk = this.playT < 0.1 ? 1 - this.playT / 0.1 : backOut((this.playT - 0.1) / 0.28);
    const playIco = icon(this.playT < 0.1 ? oldName : curName, 1060, 806, 24, { sx: pk, sy: pk });
    const clk = this.clk.map((s, i) => {
      const k = s.t >= 0.4 ? 1 : backOut(s.t / 0.4);
      return { ch: s.cur, pv: s.t >= 0.4 ? "" : s.prev, y1: f1((1 - k) * 56), y0: f1(-k * 56), w: Math.round(s.w.x), col: i < 2 ? ONPC : PRIM };
    });
    const T = this.tiles, [tx, tw] = this.tileX(), tCol = (i) => T.on[i] ? PRIM : SCH, tInk = (i) => T.on[i] ? ONP : ONSV;
    const tiles = [rr4(tx[0], 770, tw[0], 72, 36, 10, 10, 36), rr4(tx[1], 770, tw[1], 72, 10, 10, 10, 10), rr4(tx[2], 770, tw[2], 72, 10, 36, 36, 10)];
    const tcx = (i) => tx[i] + tw[i] / 2;
    const a0 = T.at[0], wipeOn = a0 < 0.35, yl = wipeOn ? 808 - 24 * easeInOut(a0 / 0.35) : 770;
    const t0old = wipeOn ? icon(T.on[0] ? "wifiOff" : "wifi", tcx(0), 796, 22) : "";
    const t0new = icon(T.on[0] ? "wifi" : "wifiOff", tcx(0), 796, 22);
    const a1 = T.at[1], t1Ico = icon(T.on[1] ? "bt" : "btOff", tcx(1), 796, 22, { dx: a1 < 0.8 ? 7 * Math.exp(-7 * a1) * Math.sin(TAU * 6 * a1) : 0 });
    const a2 = T.at[2], flip = a2 < 0.45, half = a2 < 0.225;
    const t2Name = (flip && half ? !T.on[2] : T.on[2]) ? "minusC" : "night";
    const t2Ico = icon(t2Name, tcx(2), 796, 22, { sx: flip ? Math.max(0.02, Math.abs(Math.cos(Math.PI * a2 / 0.45))) : 1 });
    const be = this.bell, bpw = be.pw.x;
    const bellPill = rr(1946 - bpw / 2, 46, bpw, 32, 16);
    const bellIco = icon("bell", 1946, 62, 22, { rot: be.th.x, ay: -iconH("bell", 22) / 2 });
    const badge = be.n > 0 ? dot(1966, 50, 8 * Math.max(0, be.pop.x)) : "";
    const w = this.wr, ft = clamp(w.t / 0.5, 0, 1), fe = easeInOut(ft), flying = w.t < 0.5;
    let wifiDx, planeDx;
    if (!flying) {
      wifiDx = w.off ? 99 : 0;
      planeDx = w.off ? 0 : 99;
    } else if (w.off) {
      wifiDx = 44 * fe;
      planeDx = -44 * (1 - fe);
    } else {
      planeDx = 44 * fe;
      wifiDx = -44 * (1 - fe);
    }
    const sp = w.spread.x, order = [0, 2, 1];
    const wifiR = wifiDx > 90 ? "" : icon("wifi", 1946, 142, 22, { dx: wifiDx, part: (pi) => -sp * order[pi] * (1.3 + 0.8 * Math.sin(9 * t - 1.3 * order[pi])) / 0.22 });
    const planeR = planeDx > 90 ? "" : icon("plane", 1946, 142, 22, { dx: planeDx });
    const wLbl = (flying && w.t < 0.25 ? !w.off : w.off) ? "Offline" : "WLAN";
    const a = this.akku, pct = Math.round(84 * easeOut(a.ct / 0.7));
    const lvlName = pct < 15 ? "b10" : pct < 25 ? "b20" : pct < 35 ? "b30" : pct < 45 ? "b40" : pct < 55 ? "b50" : pct < 65 ? "b60" : pct < 75 ? "b70" : pct < 85 ? "b80" : "b90";
    const aName = a.hov ? lvlName : "battery", jt = a.jt, hA = iconH("battery", 22) / 2;
    const sq1 = bump(jt, 0, 0.12), air = bump(jt, 0.1, 0.36), sq2 = bump(jt, 0.44, 0.14);
    const akkuIco = icon(aName, 1946, 222, 22, { ay: hA, dy: -10 * air, sy: 1 - 0.24 * sq1 - 0.2 * sq2 + 0.12 * air, sx: 1 + 0.18 * sq1 + 0.15 * sq2 - 0.08 * air });
    const akkuCol = a.save ? TER : ONSV;
    const ru = this.ruhe, rt = ru.t, sinking = rt < 0.6;
    let ruheIco;
    if (!sinking) ruheIco = icon(ru.dnd ? "minusC" : "night", 1946, 302, 22);
    else if (rt < 0.3) ruheIco = icon(ru.dnd ? "night" : "minusC", 1946, 302, 22, { dy: 26 * easeIn(rt / 0.3) });
    else ruheIco = icon(ru.dnd ? "minusC" : "night", 1946, 302, 22, { dy: 26 * (1 - backOut((rt - 0.3) / 0.3)) });
    const ruheOn = sinking && rt < 0.3 ? !ru.dnd : ru.dnd, ruheCol = ruheOn ? TER : ONSV;
    let spark = "";
    SPARKS.forEach(([ox, oy], i) => {
      const s = 4.4 * ru.prox.x * Math.pow(Math.max(0, Math.sin(5.5 * t + 2.1 * i)), 2), x = 1946 + ox, y = 302 + oy, q = s * 0.28;
      if (s > 0.3) spark += "M" + f1(x) + " " + f1(y - s) + "L" + f1(x + q) + " " + f1(y - q) + "L" + f1(x + s) + " " + f1(y) + "L" + f1(x + q) + " " + f1(y + q) + "L" + f1(x) + " " + f1(y + s) + "L" + f1(x - q) + " " + f1(y + q) + "L" + f1(x - s) + " " + f1(y) + "L" + f1(x - q) + " " + f1(y - q) + "Z";
    });
    const he = this.heart, hm = he.m.x, fp = he.ph % 1, hb2 = bump(fp, 0, 0.13) + 0.55 * bump(fp, 0.2, 0.13), beatH = 0.22 * he.prox.x * hb2;
    const hcookie = polar(1946, 420, 40 * (1 + beatH * 0.35 * clamp(hm, 0, 1)), (tt) => Math.max(0.2, mix(SH.cookie9(tt + Math.PI / 2), heartFn(tt) * 1.1, hm)), 180);
    const hs = Math.max(0, 1 - hm * 1.15) * (1 + beatH);
    const heartIco = hs > 0.02 ? icon("heart", 1946, 420, 28, { sx: hs, sy: hs }) : "";
    return __spreadProps(__spreadValues(__spreadValues(__spreadValues(__spreadValues({
      insel: (_a = this.props.insel) != null ? _a : true,
      fxBgRef: this.fxBgRef,
      fxFxRef: this.fxFxRef
    }, this.tbVals()), this.dashVals()), this.tvVals()), this.wgVals()), {
      move: this.move,
      leave: this.leave,
      click: this.click,
      navPill,
      n0: navIco[0],
      n1: navIco[1],
      n2: navIco[2],
      n3: navIco[3],
      n0c: navCol(0),
      n1c: navCol(1),
      n2c: navCol(2),
      n3c: navCol(3),
      l0c: navLbl(0),
      l1c: navLbl(1),
      l2c: navLbl(2),
      l3c: navLbl(3),
      clover,
      plusIco,
      volInact: VS.inact,
      volAct: VS.act,
      volStop: VS.stop,
      volHandle,
      volIco: icon(volName, 614, 680, 20),
      briInact: BS.inact,
      briAct: BS.act,
      briStop: BS.stop,
      briBase: baseCol,
      briNew: newCol,
      briWipe: b.wipe >= 0 ? rr(1926, yw, 40, 700 - yw, 0) : "",
      briDotsA,
      briDotsB,
      briHandle: rr(1920, BS.G - 2.5, 52, 5, 2.5),
      briHCol: b.wipe >= 0 ? oldCol : newCol,
      briIco: icon(briIcoName, 1946, 680, 20),
      briIcoCol,
      loaderL,
      loaderR,
      ringWave,
      ringTrack,
      chkIco,
      cover,
      coverCol,
      coverIco,
      coverOn,
      wave,
      track,
      thumb,
      prim,
      primOn,
      playBtn,
      playIco,
      tl: letters(TB2.t, 0),
      ar: letters(TB2.a, 0.12),
      clk,
      tile0: tiles[0],
      tile1: tiles[1],
      tile2: tiles[2],
      t0c: tCol(0),
      t1c: tCol(1),
      t2c: tCol(2),
      i0c: tInk(0),
      i1c: tInk(1),
      i2c: tInk(2),
      t0old,
      t0new,
      t1Ico,
      t2Ico,
      cwx: f1(tx[0]),
      cww: f1(tw[0]),
      ylA: f1(yl - 770),
      ylB: f1(yl),
      ylH: f1(842 - yl),
      tl0x: f1(tx[0]),
      tl0w: f1(tw[0]),
      tl1x: f1(tx[1]),
      tl1w: f1(tw[1]),
      tl2x: f1(tx[2]),
      tl2w: f1(tw[2]),
      bellPill,
      bellIco,
      badge,
      badgeN: be.n > 9 ? "9+" : String(be.n),
      badgeS: f1(Math.max(0, be.pop.x)),
      wifiR,
      planeR,
      wLbl,
      akkuIco,
      akkuCol,
      akkuLbl: a.hov ? pct + "%" : "Akku",
      ruheIco,
      ruheCol,
      ruheLbl: ruheOn ? "Stumm" : "Ruhe",
      spark,
      hcookie,
      heartIco
    });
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
