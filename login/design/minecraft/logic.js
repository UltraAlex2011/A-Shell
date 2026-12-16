.pragma library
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
const CFG = { "kind": "login", "TW": 2560, "TH": 1080, "R": 0, "radKind": "fixed", "DW": 0, "DH": 234, "DO": 24, "DT": 844, "acc": "#7ccf44", "con": "#16300c", "hi": "#ffffff", "tx": "#e0e0e0", "dim": "#d2d2d2", "warnTx": "#ff7a50", "fieldErr": "border-color: #ff7a50", "fieldLock": "opacity: .55", "pwOn": "background: #7b7b7b; box-shadow: inset 2px 2px 0 #ffffff, inset -2px -4px 0 #555555", "wp0": 0, "wp1": 4, "amb": false, "self": 3, "themeName": "Blockwelt", "pbg": "#c6c6c6", "pcard": "#101b17", "lock": { "nw": 520, "nh": 64, "ny": 660, "hint": 1e3, "ay": 300, "fw": 460, "fh": 56, "up": -20, "sc": 0.5 }, "login": { "side": 0.62, "dx": 250, "rowOn": "box-shadow: inset 0 0 0 2px #e0e0e0; background: rgba(0, 0, 0, .35)", "rowOff": "background: transparent", "optOn": "background: #386c28", "optOff": "background: transparent", "dotDone": "background: #7ccf44", "dotNow": "border: 2px solid #7ccf44", "dotOff": "border: 2px solid #555555", "uc": ["#e6c08c", "#8aaff2", "#9b7653"], "av": 148, "ay": 240 }, "w": { "iconOn": "background: #7b7b7b", "cardOn": "box-shadow: inset 0 0 0 3px #ffffff", "cardOff": "", "wpOn": "box-shadow: 0 0 0 3px #ffffff", "wpOff": "", "segOn": "border: 2px solid #000000; border-radius: 0; background: #386c28; box-shadow: inset 2px 2px 0 #5d9b3a, inset -2px -4px 0 #16300c; color: #ffffff; font: 15px Pixelify Sans, monospace; text-shadow: 2px 2px 0 #3f3f3f", "segOff": "border: 2px solid #000000; border-radius: 0; background: #6b6b6b; box-shadow: inset 2px 2px 0 #9a9a9a, inset -2px -4px 0 #555555; color: #ffffff; font: 15px Pixelify Sans, monospace; text-shadow: 2px 2px 0 #3f3f3f", "togOn": "background: var(--ac)", "togOff": "background: #3d3d3d", "knOn": "background: #ffffff", "knOff": "background: #c6c6c6", "togX": 26, "tileR": 0, "pvFs": 13, "ph": 236, "pk": 0.315 }, "mx": { "x0": 980.8, "y": 236, "cell": 34, "gap": 0, "cols": 3, "rows": 5, "dw": 102, "colW": 68, "sp": 34, "on": "background: #7cc04f; box-shadow: inset -6px -6px 0 #5a9637, inset 6px 6px 0 #9dc38b", "off": "background: transparent", "shape": "sq", "kind": "35", "H": 170, "font": { "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111", "4": "101101111001001", "5": "111100111001111", "6": "111100111101111", "7": "111001001001001", "8": "111101111101111", "9": "111101111001111" }, "colOn": "background: #ffd84a; box-shadow: inset -6px -6px 0 #cf9a32" }, "secStep": 10, "accw0": false, "calOn": "background: var(--ac); color: #000000; border-radius: 0", "calDim": "#d2d2d2", "gradOk": "color: var(--ac)", "gradNo": "color: #e0e0e0" };
const WP = [{ "n": "Oberwelt", "acc": "#7cc04f", "con": "#16300c", "ref": "wp-blockwelt-0", "pal": [["#6593ec", 6], ["#8aaff2", 6], ["#b0caf8", 6], ["#d7e4fc", 6], ["#ffd84a", 6], ["#fde37a", 6], ["#ffffff", 6], ["#7cc04f", 6], ["#866043", 6], ["#7b7b7b", 6], ["#5fe6d6", 6], ["#3f3f3f", 6], ["#e01818", 6], ["#fcdb4a", 6], ["#6b4a32", 6], ["#498d34", 6], ["#5d9b3a", 6], ["#aca6de", null], ["#cdd6f4", null], ["#e6dbfc", null]], "file": "oberwelt.png", "size": "6,8 MB", "mb": 6.8, "lum": 76, "temp": "k\xFChl", "match": 98, "hist": [0, 0, 0, 0, 0, 100, 25, 25] }, { "n": "H\xF6hle", "acc": "#5fe6d6", "con": "#172b37", "ref": "wp-blockwelt-1", "pal": [["#5f5f5f", 6], ["#555555", 6], ["#6b6b6b", 6], ["#5a5a5a", 6], ["#4a4a48", 6], ["#000000", 6], ["#e01818", 6], ["#5fe6d6", 6], ["#3f3f3f", 6], ["#2fcf5a", 6], ["#fcdb4a", 6], ["#ff7a10", 6], ["#ffb428", 6], ["#ffd36a", 6], ["#6b4a32", 6], ["#ffd84a", 6], ["#9a9a9a", null], ["#8b8b8b", null], ["#a3a396", null], ["#8a8f98", null]], "file": "hoehle.png", "size": "3,0 MB", "mb": 3, "lum": 29, "temp": "neutral", "match": 71, "hist": [25, 0, 100, 25, 0, 0, 0, 0] }, { "n": "Nether", "acc": "#ff7a50", "con": "#3a1e05", "ref": "wp-blockwelt-2", "pal": [["#5e2b25", 12], ["#8e2418", 12], ["#7b2e2a", 12], ["#000000", 12], ["#ff7a10", 12], ["#ffb428", 12], ["#ffd36a", 12], ["#ff7a50", 12], ["#9e7e66", null], ["#cd847f", null], ["#b69d8b", null], ["#5a5a5a", null], ["#ec8a56", null], ["#ffe08a", null], ["#fdeb9f", null], ["#f3a882", null], ["#422720", null], ["#3a1e05", null], ["#553821", null], ["#111111", null]], "file": "nether.png", "size": "7,3 MB", "mb": 7.3, "lum": 34, "temp": "warm", "match": 69, "hist": [33, 0, 100, 0, 67, 0, 0, 0] }, { "n": "Das Ende", "acc": "#b691f1", "con": "#35186f", "ref": "wp-blockwelt-3", "pal": [["#b691f1", 20], ["#242537", 10], ["#24271f", 10], ["#35186f", 10], ["#372c57", 10], ["#e6ddd7", 10], ["#d3cfc0", 10], ["#1c2a24", 10], ["#cdb6f7", 10], ["#aca6de", null], ["#6c7086", null], ["#75786f", null], ["#325fac", null], ["#625b71", null], ["#e8e8e8", null], ["#ece6d6", null], ["#727272", null], ["#e6dbfc", null], ["#4f337f", null], ["#11111b", null]], "file": "das-ende.png", "size": "6,2 MB", "mb": 6.2, "lum": 46, "temp": "k\xFChl", "match": 37, "hist": [0, 67, 67, 0, 0, 0, 100, 0] }, { "n": "Ozean", "acc": "#6593ec", "con": "#0e355f", "ref": "wp-blockwelt-4", "pal": [["#d7e4fc", 22], ["#8aaff2", 11], ["#b0caf8", 11], ["#ffd84a", 11], ["#6593ec", 11], ["#3f76e4", 11], ["#325fac", 11], ["#2a4fb8", 11], ["#eceff4", null], ["#cdd6f4", null], ["#e6dbfc", null], ["#ffe08a", null], ["#aca6de", null], ["#cdb6f7", null], ["#81a1c1", null], ["#cba6f7", null], ["#8a8f98", null], ["#20567b", null], ["#6c7086", null], ["#887e39", null]], "file": "ozean.png", "size": "2,4 MB", "mb": 2.4, "lum": 75, "temp": "k\xFChl", "match": 55, "hist": [0, 0, 0, 0, 33, 100, 33, 67] }, { "n": "Sternennacht", "acc": "#b8ceff", "con": "#1e3a58", "ref": "wp-blockwelt-5", "pal": [["#d7e4fc", 20], ["#0a0f0d", 10], ["#0e355f", 10], ["#134172", 10], ["#174978", 10], ["#d3cfc0", 10], ["#c9c2b0", 10], ["#16300c", 10], ["#294426", 10], ["#eceff4", null], ["#5f5f5f", null], ["#6c7086", null], ["#81a1c1", null], ["#8a8f98", null], ["#e6ddd7", null], ["#ece6d6", null], ["#75786f", null], ["#7d8a80", null], ["#8a8a8a", null], ["#1a1a1a", null]], "file": "sternennacht.png", "size": "4,0 MB", "mb": 4, "lum": 49, "temp": "k\xFChl", "match": 47, "hist": [50, 50, 100, 0, 0, 0, 50, 100] }];
const TH = [
  { "id": "tokyo", "name": "Tokyo Night" },
  { "id": "gruvbox", "name": "Gruvbox" },
  { "id": "nord", "name": "Nord" },
  { "id": "blockwelt", "name": "Blockwelt" },
  { "id": "catppuccin", "name": "Catppuccin" },
  { "id": "gothic", "name": "Gothic" },
  { "id": "nothing", "name": "Nothing" },
  { "id": "matugen", "name": "Matugen" }
];
const PLACEHOLDER = {
  user: "Alex",
  host: "a-shell",
  net: "Heimnetz-5G",
  bat: 76,
  os: "Arch Linux \xB7 Kernel 6.18 \xB7 a-shell 0.9",
  song: { t: "Midnight City", a: "M83", d: 243 },
  notes: [["Discord", "4 min ago"], ["Thunderbird", "12 min ago"], ["Steam", "40 min ago"]],
  users: [{ n: "Alex", ini: "A", role: "Administrator", pw: true, last: "Last seen today, 08:14" }, { n: "Gast", ini: "G", role: "Guest access without password", pw: false, last: "Cleared when logging out" }, { n: "Wartung", ini: "W", role: "Nur Konsole", pw: true, last: "Last seen 6 days ago" }],
  sess: ["Hyprland", "Hyprland (UWSM)", "Konsole (zsh)"],
  steps: ["Anmeldung pr\xFCfen", "Sitzung starten", "Shell laden"],
  kb: ["DE", "US"],
  mon: [["Alle Monitore", 2560, 1080], ["DP-1", 2560, 1080], ["HDMI-A-1", 1920, 1080]],
  ivl: [["30 s", 30], ["5 min", 300], ["15 min", 900], ["1 h", 3600]],
  fill: ["F\xFCllen", "Einpassen", "Mitte", "Strecken"]
};
const E_SNAP = "linear(0.000, 0.026, 0.086, 0.168, 0.267, 0.365, 0.462, 0.554, 0.642, 0.716, 0.781, 0.837, 0.885, 0.923, 0.952, 0.976, 0.994, 1.006, 1.015, 1.020, 1.023, 1.024, 1.024, 1.023, 1.021, 1.018, 1.016, 1.014, 1.011, 1.009, 1.007, 1.006, 1.004, 1.003, 1.002, 1.001, 1.001, 1.000, 1.000, 1.000)";
const E_GROW = "linear(0.000, 0.036, 0.121, 0.235, 0.362, 0.490, 0.611, 0.720, 0.813, 0.889, 0.951, 0.995, 1.027, 1.047, 1.058, 1.062, 1.061, 1.056, 1.050, 1.042, 1.034, 1.026, 1.019, 1.013, 1.008, 1.004, 1.001, 0.999, 0.997, 0.997, 0.996, 0.996, 0.996, 0.997, 0.997, 0.998, 0.998, 0.999, 0.999, 1.000)";
const E_SOFT = "linear(0.000, 0.023, 0.078, 0.152, 0.230, 0.314, 0.396, 0.474, 0.543, 0.607, 0.665, 0.714, 0.759, 0.797, 0.830, 0.857, 0.881, 0.902, 0.918, 0.933, 0.945, 0.955, 0.963, 0.970, 0.975, 0.980, 0.984, 0.987, 0.989, 0.991, 0.993, 0.994, 0.995, 0.996, 0.997, 0.998, 0.998, 0.999, 0.999, 1.000)";
const K = CFG.kind, PANEL = K === "themes" || K === "wall";
const FULL = "position: absolute; left: 0; top: 0; width: 2560px; height: 1080px";
const WD = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const MO = ["Januar", "Februar", "M\xE4rz", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const dcl = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (v) => {
  v = dcl(v, 0, 1);
  return v * v * (3 - 2 * v);
};
const p2 = (n) => String(n).padStart(2, "0");
const ROM = (n) => {
  const R = [[1e3, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let o = "";
  R.forEach((r) => {
    while (n >= r[0]) {
      o += r[1];
      n -= r[0];
    }
  });
  return o;
};
const mmss = (s) => Math.floor(s / 60) + ":" + p2(Math.floor(s % 60));
const stop = (e) => {
  if (e && e.stopPropagation) e.stopPropagation();
};
const hex = (h, a) => {
  const n = parseInt(h.slice(1), 16);
  return "rgba(" + (n >> 16) + ", " + (n >> 8 & 255) + ", " + (n & 255) + ", " + a.toFixed(3) + ")";
};
function fit(bw, bh, dw, dh, mode) {
  if (mode === 3) return "left: 0px; top: 0px; width: " + bw + "px; height: " + bh + "px";
  const k = bw / dw, s = mode === 0 ? Math.max(dw / 3840, dh / 2160) : mode === 1 ? Math.min(dw / 3840, dh / 2160) : 1, w = 3840 * s * k, h = 2160 * s * k;
  return "left: " + ((bw - w) / 2).toFixed(1) + "px; top: " + ((bh - h) / 2).toFixed(1) + "px; width: " + w.toFixed(1) + "px; height: " + h.toFixed(1) + "px";
}
const INIT = {
  lock: () => ({ ph: "idle", pw: "", show: false, err: "", eN: 0, tries: 0, until: 0, busy: false, ok: false, caps: false, kb: 0, play: true, pos: 84, notes: false, conf: null }),
  login: () => ({ u: 0, pw: "", show: false, err: "", eN: 0, tries: 0, until: 0, busy: false, step: -1, sess: 0, menu: null, caps: false, kb: 0, conf: null, hello: false }),
  themes: () => ({ view: 0, pend: -1, glas: 12, rad: 100, tempo: 100, font: 100, fx: true }),
  wall: () => ({ view: 0, wpm: [CFG.wp0, CFG.wp0, CFG.wp1], wprev: [-1, -1, -1], mon: 1, fill: 0, dim: 0, show: false, ivl: 0, left: 30, accw: !!CFG.accw0, fx: true })
};
class Component {
  constructor(props) {
    this.props = props || {};
    this.state = {};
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
    const S = (x) => ({ x, v: 0 });
    this.m = { x: 1, v: 0, tg: 1, last: 0, w0: 300, h0: 38, r0: 19, a: S(1), b: S(1), j: S(0), jd: true, f: S(0) };
    this.state = Object.assign({ v: 0, now: /* @__PURE__ */ new Date(), stage: 1, open: true, toast: "", toastOn: false }, INIT[K]());
    this.raf = 0;
    this.idleT = 0;
    this.tick = this.tick.bind(this);
    this.pwRef = (el) => {
      this.pwEl = el;
    };
    this.openH = (r) => this.open(r);
    this.closeH = (e) => {
      stop(e);
      this.close();
    };
    this.rootKey = (e) => this.key(e);
    this.rootClick = () => this.click();
    this.pwSet = (e) => {
      const s = this.state;
      if (s.busy || this.locked()) return;
      this.idleT = Date.now();
      this.pwBuf = e.target.value;
      this.setState({ pw: this.pwBuf, err: "" });
    };
    this.pwKey = (e) => {
      const caps = !!(e.getModifierState && e.getModifierState("CapsLock"));
      if (caps !== this.state.caps) this.setState({ caps });
      if (e.key === "Enter") {
        stop(e);
        e.preventDefault();
        this.submit();
      } else if (e.key === "Escape") {
        stop(e);
        e.preventDefault();
        this.esc();
      } else if (K === "login" && !this.state.pw && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        stop(e);
        e.preventDefault();
        this.pickUser(this.state.u + (e.key === "ArrowLeft" ? -1 : 1));
      } else if (K === "login" && /^F(2|3|10|11|12)$/.test(e.key)) {
        stop(e);
        this.keyLogin({ key: e.key, target: null, preventDefault: () => e.preventDefault() });
      }
    };
    this.showH = (e) => {
      stop(e);
      this.setState({ show: !this.state.show });
      this.focusPw();
    };
    this.goH = (e) => {
      stop(e);
      this.submit();
    };
    this.kbH = (e) => {
      stop(e);
      this.setState({ kb: (this.state.kb + 1) % PLACEHOLDER.kb.length });
      this.say("Tastaturbelegung: " + PLACEHOLDER.kb[(this.state.kb + 1) % PLACEHOLDER.kb.length]);
    };
    this.pw = ["sleep", "reboot", "off"].map((k) => (e) => {
      stop(e);
      this.setState({ conf: this.state.conf === k ? null : k });
    });
    this.confYes = (e) => {
      stop(e);
      const c = this.state.conf;
      this.setState({ conf: null });
      this.say({ sleep: "Bereitschaft (Vorschau)", reboot: "Neustart (Vorschau)", off: "Ausschalten (Vorschau)" }[c] || "");
    };
    this.confNo = (e) => {
      stop(e);
      this.setState({ conf: null });
    };
    this.ptrH = (e) => {
      const el = e && e.currentTarget;
      if (!el || !el.getBoundingClientRect || !el.offsetWidth) return;
      const r = el.getBoundingClientRect(), k = r.width / el.offsetWidth;
      const x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, t = +(el.getAttribute("data-tilt") || 0);
      el.style.setProperty("--sx", x.toFixed(0) + "px");
      el.style.setProperty("--sy", y.toFixed(0) + "px");
      el.style.setProperty("--px", (x / el.offsetWidth - 0.5).toFixed(3));
      el.style.setProperty("--py", (y / el.offsetHeight - 0.5).toFixed(3));
      if (t) {
        el.style.setProperty("--rx", ((0.5 - y / el.offsetHeight) * t).toFixed(2) + "deg");
        el.style.setProperty("--ry", ((x / el.offsetWidth - 0.5) * t).toFixed(2) + "deg");
      }
    };
    this.ptrOut = (e) => {
      const el = e && e.currentTarget;
      if (el && el.style) {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      }
    };
    if (K === "lock") this.initLock();
    if (K === "login") this.initLogin();
    if (K === "lock" || K === "login") this.initWings();
    if (PANEL) this.initPanel();
    if (K === "themes") this.initThemes();
    if (K === "wall") this.initWall();
  }
  componentDidMount() {
    this.clock = __setInterval(() => this.second(), 1e3);
    if (K === "login") this.focusPw();
  }
  componentWillUnmount() {
    __clearInterval(this.clock);
    [this.t1, this.t2, this.t3, this.t4, this.t5].forEach((t) => __clearTimeout(t));
    if (this.raf) __cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  second() {
    const s = this.state, o = { now: /* @__PURE__ */ new Date() };
    if (K === "lock" && s.play) o.pos = (s.pos + 1) % PLACEHOLDER.song.d;
    if (K === "lock" && s.open && s.ph === "auth" && !s.pw && !s.busy && Date.now() - this.idleT > 25e3) o.ph = "idle";
    if (K === "wall" && s.show) {
      if (s.left <= 1) {
        this.nextWp();
        o.left = PLACEHOLDER.ivl[s.ivl][1];
      } else o.left = s.left - 1;
    }
    this.setState(o);
  }
  say(t, ms) {
    __clearTimeout(this.t3);
    this.setState({ toast: t, toastOn: true });
    this.t3 = __setTimeout(() => this.setState({ toastOn: false }), ms || 2e3);
  }
  locked() {
    return this.state.until > Date.now();
  }
  focusPw() {
    const el = this.pwEl;
    if (el) __setTimeout(() => {
      try {
        el.focus({ preventScroll: true });
      } catch (x) {
      }
    }, 30);
  }
  kick() {
    if (!this.raf) {
      this.m.last = 0;
      this.raf = __requestAnimationFrame(this.tick);
    }
  }
  tempo() {
    return K === "themes" ? this.state.tempo / 100 : 1;
  }
  // Open: the shape grows from exactly the island's size (width leads, height follows)
  open(r) {
    const q = this.m;
    if (r && r.w) {
      q.w0 = r.w;
      q.h0 = r.h;
      q.r0 = r.r;
    }
    q.tg = 1;
    q.jd = false;
    q.f.x = q.f.v = 0;
    this.pwBuf = "";
    this.openT = Date.now();
    this.setState(Object.assign({ open: true, stage: 0 }, INIT[K](), PANEL ? this.keepP() : {}));
    this.kick();
    __clearTimeout(this.t1);
    this.t1 = __setTimeout(() => {
      this.setState({ stage: 1 });
      if (K === "login") this.focusPw();
    }, Math.round(170 / this.tempo()));
  }
  // options and wallpaper are kept when opening again
  keepP() {
    const o = Object.assign({}, this.state);
    ["v", "now", "stage", "open", "toast", "toastOn", "view", "pend"].forEach((k) => delete o[k]);
    return o;
  }
  // Close: content falls back, height pulls in before width, the island rebounds
  close() {
    const q = this.m, s = this.state;
    if (!s.open || q.tg === 0) return;
    if (PANEL && s.view) {
      this.setState({ view: 0 });
      this.kick();
      __clearTimeout(this.t2);
      this.t2 = __setTimeout(() => this.close(), Math.round(200 / this.tempo()));
      return;
    }
    q.a.v += 0.5;
    q.b.v += 0.28;
    q.tg = 0;
    q.h0 = 38;
    if (q.r0 > 4) q.r0 = 19;
    q.jd = false;
    this.setState({ stage: 0, menu: null, conf: null });
    this.kick();
  }
  tick() {
    this.raf = 0;
    const q = this.m, now = __performance.now(), dt = Math.min(0.05, Math.max(0, (now - (q.last || now)) / 1e3));
    q.last = now;
    const n = Math.max(1, Math.ceil(dt / 4e-3)), h = dt / n, op = q.tg === 1, T = this.tempo(), T2 = T * T;
    const sp = (s, tg, k, c) => {
      s.v += (-k * T2 * (s.x - tg) - c * T * s.v) * h;
      s.x += s.v * h;
    };
    const ft = op && this.state.view ? 1 : 0;
    for (let i = 0; i < n; i++) {
      sp(q, q.tg, op ? 150 : 230, op ? 19.5 : 30);
      sp(q.a, op ? 1 : q.b.x < 0.5 ? 0 : 1, op ? 250 : 240, op ? 22.5 : 28.5);
      sp(q.b, op ? q.a.x > 0.14 ? 1 : 0 : 0, op ? 165 : 310, op ? 19.5 : 35);
      sp(q.j, 0, 420, 15);
      if (!op && !q.jd && q.a.x < 0.06) {
        q.j.v += 9;
        q.jd = true;
      }
      sp(q.f, ft, ft ? 190 : 300, ft ? 21 : 34);
    }
    const rest = (s, tg) => Math.abs(s.x - tg) < 6e-4 && Math.abs(s.v) < 6e-3;
    const done = rest(q, q.tg) && rest(q.a, q.tg) && rest(q.b, q.tg) && rest(q.j, 0) && rest(q.f, ft);
    if (done) {
      q.x = q.tg;
      q.v = 0;
      q.a.x = q.b.x = q.tg;
      q.a.v = q.b.v = 0;
      q.j.x = q.j.v = 0;
      q.f.x = ft;
      q.f.v = 0;
    } else this.raf = __requestAnimationFrame(this.tick);
    if (done && q.tg === 0 && this.state.open) {
      this.setState({ open: false, v: this.state.v + 1 });
      this.closed();
    } else this.setState({ v: this.state.v + 1 });
  }
  closed() {
    if (K === "login") {
      this.setState({ hello: true });
      __clearTimeout(this.t4);
      this.t4 = __setTimeout(() => this.setState({ hello: false }), 2600);
    }
  }
  // panel radius fixed (the decoration at the edge only fits that); “corners” affects the preview's tiles
  R() {
    return CFG.R;
  }
  morph() {
    const q = this.m, xc = dcl(q.x, 0, 1), o = {}, moving = !!this.raf, TW = CFG.TW, TH0 = CFG.TH, RR = this.R();
    if (PANEL) {
      const f = q.f.x, DH = CFG.DH, fo = dcl(f, 0, 1.2);
      o.sDrawer = "position: absolute; left: " + (1280 - CFG.DW / 2) + "px; top: " + (CFG.DT != null ? CFG.DT : TH0 - CFG.DO) + "px; width: " + CFG.DW + "px; height: " + DH + "px; clip-path: inset(0px -60px " + ((1 - fo) * DH).toFixed(1) + "px -60px)" + (f < 2e-3 && !this.state.view ? "; visibility: hidden" : "") + (this.state.view ? "" : "; pointer-events: none");
      o.sDrawerIn = "position: absolute; inset: 0; transform: translateY(" + (-(1 - f) * DH * 0.55).toFixed(1) + "px); opacity: " + sm(f * 1.6).toFixed(3);
    }
    if (!moving && q.tg === 1) return Object.assign(o, { sBody: "display: none", sRim: "display: none", sClip: FULL, sWrap: FULL, sIsl: "display: none" });
    if (!moving && q.tg === 0) return Object.assign(o, { sBody: "display: none", sRim: "display: none", sClip: "display: none", sWrap: FULL, sIsl: "" });
    const a = q.a.x, b = q.b.x, jx = q.j.x;
    const hw = Math.max(24, q.w0 / 2 + (TW / 2 - q.w0 / 2) * a), hh = Math.max(14, Math.min(1080, q.h0 + (TH0 - q.h0) * b));
    const rr = Math.max(0, q.r0 + (RR - q.r0) * dcl(Math.min(a, b), 0, 1)), ins = (1280 - hw).toFixed(1);
    const bo = 1 - sm((xc - 0.3) / 0.5), op = sm((xc - 0.06) / 0.4), io = 1 - sm(xc / 0.2);
    const rim = dcl((Math.abs(q.a.v) + Math.abs(q.b.v)) * 0.17, 0, 1) * (1 - io);
    const box = "position: absolute; left: " + ins + "px; width: " + (2 * hw).toFixed(1) + "px; border-radius: 0 0 " + rr.toFixed(1) + "px " + rr.toFixed(1) + "px; pointer-events: none; ";
    o.sBody = box + "top: 0; height: " + hh.toFixed(1) + "px; background: #000000; opacity: " + bo.toFixed(3);
    o.sRim = rim < 4e-3 ? "display: none" : box + "top: -2px; height: " + (hh + 2).toFixed(1) + "px; box-sizing: border-box; border: 2px solid " + this.acc() + "; border-top: 0; opacity: " + rim.toFixed(3);
    o.sClip = FULL + "; clip-path: inset(0px " + ins + "px " + (1080 - hh).toFixed(1) + "px " + ins + "px round 0px 0px " + rr.toFixed(1) + "px " + rr.toFixed(1) + "px)" + (q.tg ? "" : "; pointer-events: none");
    o.sWrap = FULL + "; transform-origin: 1280px 0; transform: translateY(" + (-(1 - b) * 26).toFixed(2) + "px) scale(" + (0.91 + 0.045 * (a + b)).toFixed(4) + "); opacity: " + op.toFixed(3);
    o.sIsl = xc < 0.24 ? "opacity: " + io.toFixed(3) + (Math.abs(jx) > 8e-4 ? "; transform-origin: 800px 0; transform: scale(" + (1 + 0.22 * jx).toFixed(4) + ", " + (1 - 0.3 * jx).toFixed(4) + ")" : "") + (q.tg ? "; pointer-events: none" : "") : "display: none";
    return o;
  }
  // ---- Wings (lock, login): modules as in the dashboard – calendar, alarm, world clock, visualizer, accessibility
  initWings() {
    const A11Y = ["Bildschirmtastatur", "Hoher Kontrast", "Large text"];
    [0, 1, 2].forEach((i) => {
      this["a" + i + "H"] = (e) => {
        stop(e);
        const a = (this.state.a11y || [false, false, false]).slice();
        a[i] = !a[i];
        this.setState({ a11y: a });
        this.say(A11Y[i] + (a[i] ? " an" : " aus") + " (Vorschau)");
      };
    });
  }
  valsWings(o) {
    const s = this.state, d = s.now, C = CFG.w, a11y = s.a11y || [false, false, false];
    o.wg = {};
    for (let i = 0; i < 12; i++) o.wg["w" + i] = this.ent(1.4 + i % 6 * 0.55, true, -8);
    o.vizCls = "scviz" + (s.play === false ? " scvp" : "");
    const y = d.getFullYear(), m = d.getMonth(), off = (new Date(y, m, 1).getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate(), pd = new Date(y, m, 0).getDate();
    o.calT = MO[m] + " " + y;
    o.cal = Array.from({ length: 42 }, (_, i) => {
      const k = i - off + 1, inM = k >= 1 && k <= nd, t = inM ? k : k < 1 ? pd + k : k - nd;
      return { t, st: inM && k === d.getDate() ? CFG.calOn : "color: " + (inM ? CFG.tx : CFG.calDim) };
    });
    const nx = new Date(d);
    nx.setHours(7, 15, 0, 0);
    if (nx <= d) nx.setDate(nx.getDate() + 1);
    while (nx.getDay() === 0 || nx.getDay() === 6) nx.setDate(nx.getDate() + 1);
    const mins = Math.max(0, Math.round((nx - d) / 6e4));
    o.weckIn = "in " + (mins >= 1440 ? Math.floor(mins / 1440) + " d " : "") + Math.floor(mins % 1440 / 60) + " h " + mins % 60 + " min";
    const wz = (h) => {
      const t = new Date(d.getTime() + h * 36e5);
      return p2(t.getHours()) + ":" + p2(t.getMinutes());
    };
    o.wTok = wz(8);
    o.wNy = wz(-6);
    const tog = (v) => ({ p: v ? "true" : "false", tr: v ? C.togOn : C.togOff, kn: "transform: translateX(" + (v ? C.togX : 0) + "px); transition: transform 300ms " + E_GROW + (v ? "; " + C.knOn : "; " + C.knOff) });
    o.a0 = tog(a11y[0]);
    o.a1 = tog(a11y[1]);
    o.a2 = tog(a11y[2]);
  }
  // fade in after opening: staggered, direction = away from the island
  ent(i, on, dy, extra) {
    const T = this.tempo(), st = this.state.stage === 1 && on;
    const d = Math.round((60 + i * 55) / T);
    return "opacity: " + (st ? 1 : 0) + "; transform: " + (st ? "none" : "translateY(" + (dy == null ? -14 : dy) + "px) scale(.985)") + "; transition: transform " + Math.round(520 / T) + "ms " + E_GROW + " " + (st ? d : 0) + "ms, opacity " + Math.round(260 / T) + "ms linear " + (st ? d : 0) + "ms" + (st ? "" : "; pointer-events: none") + (extra ? "; " + extra : "");
  }
  acc() {
    if (K === "wall" && this.state.accw) return WP[this.state.wpm[1]].acc;
    return CFG.acc;
  }
  con() {
    if (K === "wall" && this.state.accw) return WP[this.state.wpm[1]].con;
    return CFG.con;
  }
  clk() {
    const d = this.state.now, H = d.getHours(), M = d.getMinutes();
    return {
      h: p2(H),
      m: p2(M),
      s: p2(d.getSeconds()),
      hm: p2(H) + ":" + p2(M),
      wd: WD[d.getDay()],
      wds: WD[d.getDay()].slice(0, 2) + ".",
      day: d.getDate(),
      mon: MO[d.getMonth()],
      long: WD[d.getDay()] + ", " + d.getDate() + ". " + MO[d.getMonth()],
      short: WD[d.getDay()].slice(0, 2) + "., " + d.getDate() + ". " + MO[d.getMonth()].slice(0, 3) + ".",
      num: p2(d.getDate()) + "." + p2(d.getMonth() + 1) + "." + d.getFullYear(),
      rom: ROM(d.getDate()) + " \xB7 " + ROM(d.getMonth() + 1) + " \xB7 " + ROM(d.getFullYear()),
      iso: d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()),
      hl: p2(H)[0],
      hr: p2(H)[1],
      ml: p2(M)[0],
      mr: p2(M)[1]
    };
  }
  // wallpaper layers for one surface (all six lie on top of each other, the active one crossfades)
  layers(cur, bw, bh, dw, dh, mode) {
    const box = fit(bw, bh, dw, dh, mode);
    return WP.map((w, i) => ({ ref: w.ref, n: w.n, st: "position: absolute; " + box + "; opacity: " + (i === cur ? 1 : 0) + "; transition: opacity 700ms linear" }));
  }
  // matrix clock: cells of the four digits + colon (blinks every second)
  mxCells(c) {
    const M = CFG.mx;
    if (!M) return [];
    const digs = [c.hl, c.hr, c.ml, c.mr], out = [], st = M.cell + M.gap;
    let x = M.x0;
    digs.forEach((d, k) => {
      const pat = M.font[d];
      for (let r = 0; r < M.rows; r++) for (let q = 0; q < M.cols; q++) out.push({ st: "left: " + (x + q * st).toFixed(1) + "px; top: " + (M.y + r * st) + "px; " + (pat[r * M.cols + q] === "1" ? M.on : M.off) });
      x += M.dw + M.sp;
      if (k === 1 && M.colW) {
        const on = this.state.now.getSeconds() % 2 === 0, cx = x + (M.colW - M.cell) / 2 - M.sp / 2;
        [M.rows === 5 ? 1 : 2, M.rows === 5 ? 3 : 4].forEach((r) => out.push({ st: "left: " + cx.toFixed(1) + "px; top: " + (M.y + r * st) + "px; " + (on ? M.colOn || M.on : M.off) }));
        x += M.colW;
      }
    });
    return out;
  }
  // ---- shared keyboard and clicks
  key(e) {
    const k = e.key, s = this.state;
    if (!s.open) {
      if (k === "Enter" || k === " ") {
        this.open();
        e.preventDefault();
      }
      return;
    }
    if (K === "lock") return this.keyLock(e);
    if (K === "login") return this.keyLogin(e);
    if (PANEL) return this.keyPanel(e);
  }
  click() {
    if (K === "lock") this.clickLock();
  }
  esc() {
    if (K === "lock") {
      if (this.state.pw) this.setState({ pw: this.pwBuf = "", err: "" });
      else this.setState({ ph: "idle", err: "" });
    } else if (K === "login") {
      if (this.state.menu) this.setState({ menu: null });
      else if (this.state.pw) this.setState({ pw: this.pwBuf = "", err: "" });
    }
  }
  // ---- Log in / unlock (placeholder: at least 4 characters are correct, shorter ones wrong)
  submit() {
    const s = this.state;
    if (s.busy || !s.open) return;
    if (this.locked()) {
      this.setState({ eN: s.eN + 1 });
      return;
    }
    const u = K === "login" ? PLACEHOLDER.users[s.u] : PLACEHOLDER.users[0];
    const pw = this.pwBuf || "";
    if (u.pw && !pw) {
      this.setState({ err: "Bitte Passwort eingeben", eN: s.eN + 1 });
      this.focusPw();
      return;
    }
    this.setState({ busy: true, err: "" });
    __clearTimeout(this.t2);
    this.t2 = __setTimeout(() => {
      const st = this.state;
      if (u.pw && pw.length < 4) {
        const tries = st.tries + 1;
        if (tries >= 3) this.setState({ busy: false, pw: this.pwBuf = "", tries: 0, until: Date.now() + 3e4, err: "", eN: st.eN + 1 });
        else this.setState({ busy: false, pw: this.pwBuf = "", tries, err: "Wrong password \xB7 attempts left: " + (3 - tries) + (3 - tries === 1 ? " Versuch" : " Versuche"), eN: st.eN + 1 });
        this.focusPw();
        return;
      }
      if (K === "lock") {
        this.setState({ busy: false, ok: true, pw: this.pwBuf = "" });
        __clearTimeout(this.t5);
        this.t5 = __setTimeout(() => this.close(), 420);
      } else this.loginSteps();
    }, 700);
  }
  // ===================================================================== Sperrbildschirm
  initLock() {
    this.togPlay = (e) => {
      stop(e);
      this.setState({ play: !this.state.play });
    };
    this.prev = (e) => {
      stop(e);
      this.setState({ pos: 0 });
    };
    this.next = (e) => {
      stop(e);
      this.setState({ pos: 0 });
      this.say("N\xE4chster Titel (Vorschau)");
    };
    this.notesH = (e) => {
      stop(e);
      this.setState({ notes: !this.state.notes });
    };
    this.wakeH = (e) => {
      stop(e);
      this.toAuth();
    };
    this.userH = (e) => {
      stop(e);
      this.say("Benutzer wechseln \u2192 Anmeldebildschirm");
    };
  }
  toAuth(ch) {
    const s = this.state;
    if (!s.open || s.ok) return;
    this.idleT = Date.now();
    if (ch) this.pwBuf = (this.pwBuf || "") + ch;
    this.setState({ ph: "auth", conf: null, pw: this.pwBuf || "" });
    this.focusPw();
  }
  // The click that opens the lock from the island does not wake the password field right away
  clickLock() {
    const s = this.state;
    if (Date.now() - (this.openT || 0) < 500) return;
    if (s.open && s.ph === "idle") this.toAuth();
    else if (s.open) this.focusPw();
  }
  keyLock(e) {
    const s = this.state, k = e.key;
    if (e.target && e.target.tagName === "INPUT") return;
    if (s.ph === "idle") {
      if (k === "Escape") {
        if (s.conf) this.setState({ conf: null });
        return;
      }
      if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && k !== " ") {
        this.toAuth(k);
        e.preventDefault();
      } else if (k === "Enter" || k === " ") {
        this.toAuth();
        e.preventDefault();
      }
      return;
    }
    if (k === "Escape") {
      this.esc();
      e.preventDefault();
    } else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      this.pwBuf = (this.pwBuf || "") + k;
      this.setState({ pw: this.pwBuf });
      this.focusPw();
      e.preventDefault();
    }
  }
  valsLock(o) {
    const s = this.state, self = this, idle = s.ph === "idle", st = s.stage === 1, T = this.tempo(), lk = this.locked(), song = PLACEHOLDER.song;
    const tr = "transition: transform 620ms " + E_GROW + ", opacity 300ms linear";
    o.clockBox = "transform-origin: 1280px 0; transform: " + (idle ? "none" : "translateY(" + CFG.lock.up + "px) scale(" + CFG.lock.sc + ")") + "; " + tr;
    const vis = (on) => "; visibility: " + (on ? "visible" : "hidden") + "; transition: transform 620ms " + E_GROW + ", opacity 300ms linear, visibility 0s linear " + (on ? "0ms" : "300ms");
    o.idleBox = "opacity: " + (idle && st ? 1 : 0) + "; transform: " + (idle ? "none" : "translateY(24px)") + vis(idle);
    o.authBox = "opacity: " + (!idle && st ? 1 : 0) + "; transform: " + (!idle ? "none" : "translateY(36px) scale(.96)") + "; transform-origin: 1280px 560px" + vis(!idle);
    o.pillTxt = s.ok ? "Entsperrt" : "Gesperrt";
    o.shackle = "transform-box: fill-box; transform-origin: 100% 100%; transform: " + (s.ok ? "translateY(-3px) rotate(28deg)" : "none") + "; transition: transform 380ms " + E_GROW;
    o.okSt = "opacity: " + (s.ok ? 1 : 0) + "; transition: opacity 200ms linear";
    o.e = { a: this.ent(0, true, -10), b: this.ent(1, true, -10), c: this.ent(3, true, 14), d: this.ent(4, true, 14), e: this.ent(5, true, 14), f: this.ent(2, true, -6) };
    o.notes = PLACEHOLDER.notes.map((n, i) => ({ app: n[0], t: n[1], cs: "", st: "transform: translateY(" + i * (CFG.lock.nh + 10) + "px)" }));
    o.notesN = PLACEHOLDER.notes.length + " Mitteilungen";
    o.notesL = s.notes ? "Weniger anzeigen" : "Alle anzeigen";
    o.notesP = s.notes ? "true" : "false";
    o.hint = "Click or press a key to unlock";
    o.pw = s.pw;
    o.pwType = s.show ? "text" : "password";
    o.showP = s.show ? "true" : "false";
    o.showL = s.show ? "Passwort verbergen" : "Passwort anzeigen";
    o.eyeIc = s.show ? "M3 12s3.5-6 9-6s9 6 9 6s-3.5 6-9 6s-9-6-9-6zM12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5z" : "M3 12s3.5-6 9-6s9 6 9 6s-3.5 6-9 6s-9-6-9-6zM12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5zM4 4l16 16";
    this.msg(o, lk);
    o.busySt = "opacity: " + (s.busy ? 1 : 0) + "; transition: opacity 160ms linear";
    o.goSt = "opacity: " + (s.busy ? 0 : 1) + "; transition: opacity 160ms linear";
    o.uc = (CFG.login.uc || [])[0] || "";
    o.user = PLACEHOLDER.user;
    o.uIni = "A";
    o.pwPh = "Passwort f\xFCr " + PLACEHOLDER.user;
    o.song = song.t;
    o.artist = song.a;
    o.playIc = s.play ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z";
    o.playL = s.play ? "Pause" : "Abspielen";
    o.posT = mmss(s.pos);
    o.durT = mmss(song.d);
    o.posW = "width: " + (s.pos / song.d * 100).toFixed(2) + "%";
    o.eqCls = s.play ? "sceq" : "sceq scpause";
    o.kb = PLACEHOLDER.kb[s.kb];
    o.net = PLACEHOLDER.net;
    o.bat = PLACEHOLDER.bat + " %";
    o.batW = "width: " + (PLACEHOLDER.bat * 0.16).toFixed(1) + "px";
    this.power(o);
    o.wakeSt = idle ? "" : "display: none";
  }
  power(o) {
    const s = this.state, L = { sleep: ["Bereitschaft", "In Bereitschaft gehen?"], reboot: ["Neustart", "Restart now?"], off: ["Ausschalten", "Jetzt ausschalten?"] };
    o.pwr = ["sleep", "reboot", "off"].map((k, i) => ({ l: L[k][0], on: this.pw[i], p: s.conf === k ? "true" : "false", st: s.conf === k ? CFG.pwOn : "", ic: { sleep: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z", reboot: "M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4", off: "M12 3.5v8M7 6.5a7.5 7.5 0 1 0 10 0" }[k] }));
    o.conf = s.conf ? L[s.conf][1] : "";
    o.confYesL = s.conf ? L[s.conf][0] : "";
    o.pw0 = this.pw[0];
    o.pw1 = this.pw[1];
    o.pw2 = this.pw[2];
    o.confSt = "opacity: " + (s.conf ? 1 : 0) + "; transform: " + (s.conf ? "none" : "translateY(8px)") + "; transition: transform 300ms " + E_GROW + ", opacity 160ms linear" + (s.conf ? "" : "; pointer-events: none");
  }
  // status line under the field: lock > error > caps lock > hint
  msg(o, lk) {
    const s = this.state;
    if (lk) {
      o.msg = "Zu viele Versuche \xB7 bitte " + Math.ceil((s.until - Date.now()) / 1e3) + " s warten";
      o.msgSt = "color: " + CFG.warnTx;
    } else if (s.err) {
      o.msg = s.err;
      o.msgSt = "color: " + CFG.warnTx;
    } else if (s.caps) {
      o.msg = "Caps Lock is on";
      o.msgSt = "color: " + CFG.hi;
    } else {
      o.msg = K === "lock" ? "Enter unlocks \xB7 Esc goes back" : "Enter logs in \xB7 arrow keys switch the user";
      o.msgSt = "color: " + CFG.dim;
    }
    o.shake = "scsh" + s.eN % 2 + (s.eN ? " scshon" : "");
    o.fieldSt = lk ? CFG.fieldLock : s.err ? CFG.fieldErr : "";
  }
  // ===================================================================== Anmeldebildschirm
  initLogin() {
    this.users = PLACEHOLDER.users.map((u, i) => (e) => {
      stop(e);
      this.pickUser(i);
    });
    this.uPrev = (e) => {
      stop(e);
      this.pickUser(this.state.u - 1);
    };
    this.uNext = (e) => {
      stop(e);
      this.pickUser(this.state.u + 1);
    };
    this.sessH = (e) => {
      stop(e);
      this.setState({ menu: this.state.menu === "sess" ? null : "sess" });
    };
    this.userMenuH = (e) => {
      stop(e);
      this.setState({ menu: this.state.menu === "user" ? null : "user" });
    };
    this.sessPick = PLACEHOLDER.sess.map((x, i) => (e) => {
      stop(e);
      this.setState({ sess: i, menu: null });
      this.focusPw();
    });
    this.userPick = PLACEHOLDER.users.map((x, i) => (e) => {
      stop(e);
      this.setState({ menu: null });
      this.pickUser(i);
    });
    this.guestH = (e) => {
      stop(e);
      this.submit();
    };
  }
  pickUser(i) {
    const n = PLACEHOLDER.users.length;
    i = (i + n) % n;
    if (this.state.busy) return;
    this.setState({ u: i, pw: this.pwBuf = "", err: "", menu: null, sess: i === 2 ? 2 : this.state.sess === 2 ? 0 : this.state.sess });
    this.focusPw();
  }
  loginSteps() {
    this.setState({ busy: true, step: 0 });
    const T = (ms) => Math.round(ms / this.tempo());
    __clearTimeout(this.t2);
    this.t2 = __setTimeout(() => this.setState({ step: 1 }), T(520));
    __clearTimeout(this.t4);
    this.t4 = __setTimeout(() => this.setState({ step: 2 }), T(1040));
    __clearTimeout(this.t5);
    this.t5 = __setTimeout(() => {
      this.setState({ step: 3, busy: false });
      this.close();
    }, T(1560));
  }
  keyLogin(e) {
    const s = this.state, k = e.key;
    if (e.target && e.target.tagName === "INPUT") return;
    if (k === "Escape") {
      this.esc();
      e.preventDefault();
      return;
    }
    if (k === "F2") {
      this.setState({ menu: s.menu === "sess" ? null : "sess" });
      e.preventDefault();
      return;
    }
    if (k === "F3") {
      this.setState({ menu: s.menu === "user" ? null : "user" });
      e.preventDefault();
      return;
    }
    if (k === "F10" || k === "F11" || k === "F12") {
      const c = { F10: "sleep", F11: "reboot", F12: "off" }[k];
      this.setState({ conf: s.conf === c ? null : c });
      e.preventDefault();
      return;
    }
    if (s.menu && (k === "ArrowDown" || k === "ArrowUp")) {
      const L = s.menu === "sess" ? PLACEHOLDER.sess : PLACEHOLDER.users, d = k === "ArrowDown" ? 1 : L.length - 1;
      if (s.menu === "sess") this.setState({ sess: (s.sess + d) % L.length });
      else this.pickUser(s.u + (d === 1 ? 1 : -1));
      this.setState({ menu: s.menu });
      e.preventDefault();
      return;
    }
    if (s.menu && k === "Enter") {
      this.setState({ menu: null });
      this.focusPw();
      e.preventDefault();
      return;
    }
    if (k === "ArrowLeft" || k === "ArrowRight") {
      this.pickUser(s.u + (k === "ArrowLeft" ? -1 : 1));
      e.preventDefault();
      return;
    }
    if (k === "Enter") {
      this.submit();
      e.preventDefault();
      return;
    }
    if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && PLACEHOLDER.users[s.u].pw) {
      this.pwBuf = (this.pwBuf || "") + k;
      this.setState({ pw: this.pwBuf });
      this.focusPw();
      e.preventDefault();
    }
  }
  valsLogin(o) {
    const s = this.state, U = PLACEHOLDER.users, n = U.length, u = U[s.u], lk = this.locked(), C = CFG.login;
    o.e = { a: this.ent(0, true, -10), b: this.ent(1, true, -12), c: this.ent(2, true, -12), d: this.ent(3, true, -12), e: this.ent(4, true, 12), f: this.ent(5, true, 12) };
    o.users = U.map((x, i) => {
      let d = i - s.u;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const on = d === 0, sc = on ? 1 : C.side, dx = d * C.dx;
      return {
        n: x.n,
        ini: x.ini,
        pick: this.users[i],
        p: on ? "true" : "false",
        l: x.n + (on ? " is selected" : " ausw\xE4hlen"),
        st: "transform: translateX(" + dx + "px) scale(" + sc + "); opacity: " + (on ? 1 : 0.55) + "; z-index: " + (on ? 2 : 1) + "; transition: transform 560ms " + E_GROW + ", opacity 260ms linear",
        nm: "opacity: " + (on ? 0 : 1) + "; transition: opacity 200ms linear",
        row: on ? C.rowOn : C.rowOff,
        rowTx: on ? CFG.hi : CFG.tx,
        mark: on ? "" : "display: none",
        role: x.role,
        last: x.last,
        uc: C.uc[i] || ""
      };
    });
    o.uc = C.uc[s.u] || "";
    o.uName = u.n;
    o.uRole = u.role;
    o.uLast = u.last;
    o.uIni = u.ini;
    o.uLow = u.n.toLowerCase();
    o.needPw = u.pw ? "" : "display: none";
    o.guest = u.pw ? "display: none" : "";
    o.guestL = "Als " + u.n + " anmelden";
    o.pw = s.pw;
    o.pwType = s.show ? "text" : "password";
    o.showP = s.show ? "true" : "false";
    o.showL = s.show ? "Passwort verbergen" : "Passwort anzeigen";
    o.eyeIc = s.show ? "M3 12s3.5-6 9-6s9 6 9 6s-3.5 6-9 6s-9-6-9-6zM12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5z" : "M3 12s3.5-6 9-6s9 6 9 6s-3.5 6-9 6s-9-6-9-6zM12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5zM4 4l16 16";
    o.pwPh = "Passwort f\xFCr " + u.n;
    this.msg(o, lk);
    o.busySt = "opacity: " + (s.busy && s.step < 0 ? 1 : 0) + "; transition: opacity 160ms linear";
    o.goSt = "opacity: " + (s.busy && s.step < 0 ? 0 : 1) + "; transition: opacity 160ms linear";
    o.sess = PLACEHOLDER.sess[s.sess];
    o.sessP = s.menu === "sess" ? "true" : "false";
    o.sessList = PLACEHOLDER.sess.map((x, i) => ({ t: x, pick: this.sessPick[i], on: i === s.sess ? "true" : "false", st: i === s.sess ? C.optOn : C.optOff, mk: i === s.sess ? "" : "opacity: 0" }));
    o.sessMenu = "opacity: " + (s.menu === "sess" ? 1 : 0) + "; transform: " + (s.menu === "sess" ? "none" : "translateY(-8px) scale(.98)") + "; transition: transform 320ms " + E_GROW + ", opacity 140ms linear" + (s.menu === "sess" ? "" : "; pointer-events: none; visibility: hidden");
    o.userP = s.menu === "user" ? "true" : "false";
    o.userList = U.map((x, i) => ({ t: x.n, r: x.role, pick: this.userPick[i], on: i === s.u ? "true" : "false", st: i === s.u ? C.optOn : C.optOff, mk: i === s.u ? "" : "opacity: 0" }));
    o.userMenu = "opacity: " + (s.menu === "user" ? 1 : 0) + "; transform: " + (s.menu === "user" ? "none" : "translateY(-8px) scale(.98)") + "; transition: transform 320ms " + E_GROW + ", opacity 140ms linear" + (s.menu === "user" ? "" : "; pointer-events: none; visibility: hidden");
    const prog = s.step >= 0;
    o.formSt = "opacity: " + (prog ? 0 : 1) + "; transform: " + (prog ? "translateY(-10px)" : "none") + "; transition: transform 380ms " + E_GROW + ", opacity 200ms linear" + (prog ? "; pointer-events: none" : "");
    o.progSt = "opacity: " + (prog ? 1 : 0) + "; transform: " + (prog ? "none" : "translateY(10px)") + "; transition: transform 380ms " + E_GROW + ", opacity 200ms linear" + (prog ? "" : "; pointer-events: none");
    o.steps = PLACEHOLDER.steps.map((t, i) => ({ t: i === 1 ? t + " \xB7 " + PLACEHOLDER.sess[s.sess] : t, st: "opacity: " + (s.step >= i ? 1 : 0.4) + "; transition: opacity 200ms linear", dot: s.step > i ? C.dotDone : s.step === i ? C.dotNow : C.dotOff, ck: s.step > i ? "" : "opacity: 0" }));
    o.progW = "transform-origin: 0 0; transform: scaleX(" + dcl((s.step + 1) / 3, 0, 1).toFixed(3) + "); transition: transform 480ms " + E_SOFT;
    o.helloSt = "opacity: " + (s.hello ? 1 : 0) + "; transform: " + (s.hello ? "none" : "translateY(-12px) scale(.94)") + "; transition: transform 520ms " + E_GROW + ", opacity 220ms linear";
    o.hello = "Willkommen, " + u.n;
    o.host = PLACEHOLDER.host;
    o.os = PLACEHOLDER.os;
    o.kb = PLACEHOLDER.kb[s.kb];
    o.net = PLACEHOLDER.net;
    o.bat = PLACEHOLDER.bat + " %";
    o.batW = "width: " + (PLACEHOLDER.bat * 0.16).toFixed(1) + "px";
    this.power(o);
  }
  // ===================================================================== Panels: theme switcher and wallpaper switcher
  initPanel() {
    this.optH = (e) => {
      stop(e);
      this.toggleView();
    };
    const num = (k, lo, hi) => (e) => {
      const v = dcl(Math.round(+e.target.value), lo, hi);
      this.setState({ [k]: v });
    };
    this.glasSet = num("glas", 0, 60);
    this.radSet = num("rad", 0, 100);
    this.tempoSet = num("tempo", 50, 200);
    this.fontSet = num("font", 90, 120);
    this.dimSet = num("dim", 0, 60);
    this.fxH = (e) => {
      stop(e);
      this.setState({ fx: !this.state.fx });
    };
  }
  toggleView() {
    if (!this.state.open || this.m.tg === 0) return;
    this.setState({ view: this.state.view ? 0 : 1 });
    this.kick();
  }
  keyPanel(e) {
    const s = this.state, k = e.key, tag = e.target && e.target.tagName;
    if ((k === "s" || k === "S") && !e.ctrlKey && !e.metaKey && !e.altKey && tag !== "INPUT") {
      this.toggleView();
      e.preventDefault();
      return;
    }
    if (k === "," && (e.ctrlKey || e.metaKey)) {
      this.toggleView();
      e.preventDefault();
      return;
    }
    if (k === "Escape") {
      if (s.view) this.toggleView();
      else if (K === "themes" && s.pend >= 0) this.setState({ pend: -1 });
      else this.close();
      e.preventDefault();
      return;
    }
    if (tag === "INPUT") return;
    if (K === "wall" && (k === "ArrowRight" || k === "ArrowLeft")) {
      const c = s.wpm[s.mon === 2 ? 2 : 1];
      this.setWp((c + (k === "ArrowRight" ? 1 : WP.length - 1)) % WP.length);
      e.preventDefault();
    }
    if (K === "themes" && (k === "ArrowDown" || k === "ArrowUp")) {
      const c = s.pend >= 0 ? s.pend : CFG.self, n = TH.length, t = (c + (k === "ArrowDown" ? 1 : n - 1)) % n;
      this.setState({ pend: t === CFG.self ? -1 : t });
      e.preventDefault();
    }
    if (K === "themes" && k === "Enter" && s.pend >= 0) {
      this.applyH(e);
    }
  }
  // values shared by both panels
  valsPanel(o) {
    const s = this.state, C = CFG.w;
    o.fxCls = s.fx ? "" : "scnofx";
    o.optP = s.view ? "true" : "false";
    o.optL = s.view ? "Optionen ausblenden (S)" : "Optionen einblenden (S)";
    o.optSt = s.view ? C.iconOn : "";
    o.optRot = "transform: rotate(" + (s.view ? 90 : 0) + "deg); transition: transform 420ms " + E_GROW;
    const al = 1 - (s.glas || 0) / 100;
    o.pBody = "background: " + hex(CFG.pbg, al) + "; transition: background-color 200ms linear";
    o.dBody = "background: " + CFG.pbg + "; box-shadow: inset 0 1px 0 " + CFG.dim;
    const tog = (v) => ({ p: v ? "true" : "false", tr: v ? C.togOn : C.togOff, kn: "transform: translateX(" + (v ? C.togX : 0) + "px); transition: transform 300ms " + E_GROW + (v ? "; " + C.knOn : "; " + C.knOff), t: v ? "An" : "Aus" });
    o.fx = tog(s.fx);
    return tog;
  }
  // ---------- Theme-Wechsler
  initThemes() {
    this.thPick = TH.map((t, i) => (e) => {
      stop(e);
      this.setState({ pend: i === CFG.self ? -1 : this.state.pend === i ? -1 : i });
    });
    this.applyH = (e) => {
      stop(e);
      const t = TH[this.state.pend];
      if (!t) return;
      this.say(t.name + " is being applied \xB7 the shell reloads", 2400);
      this.setState({ pend: -1 });
      __clearTimeout(this.t4);
      this.t4 = __setTimeout(() => this.close(), 300);
    };
    this.cancelH = (e) => {
      stop(e);
      this.setState({ pend: -1 });
    };
    this.resetH = (e) => {
      stop(e);
      this.setState({ glas: 12, rad: 100, tempo: 100, font: 100, fx: true });
      this.say("Options reset");
    };
    const curP = () => TH[this.state.pend >= 0 ? this.state.pend : CFG.self];
    const copy = (hx) => {
      try {
        if (navigator.clipboard) navigator.clipboard.writeText(hx).catch(() => {
        });
      } catch (x) {
      }
      this.say(hx + " kopiert");
    };
    this.cpRole = Array.from({ length: 10 }, (_, i) => (e) => {
      stop(e);
      copy(curP().roles[i][1].toUpperCase());
    });
    this.cpTerm = Array.from({ length: 8 }, (_, i) => (e) => {
      stop(e);
      copy(curP().termL[i][1].toUpperCase());
    });
    this.cpX = Array.from({ length: 20 }, (_, i) => (e) => {
      stop(e);
      copy((curP().x20[i] || "").toUpperCase());
    });
    this.cpTogH = (e) => {
      stop(e);
      this.setState({ cpTog: !this.state.cpTog });
    };
    this.cpValSet = (e) => {
      this.setState({ cpVal: +e.target.value });
    };
    this.cpChip = [0, 1, 2].map((i) => (e) => {
      stop(e);
      this.setState({ cpChip: i });
    });
    ["Prim\xE4r", "Zweitrang", "Warnung"].forEach((l, i) => {
      this["cpB" + i] = (e) => {
        stop(e);
        this.say("Button “" + l + "\u201C in " + curP().name);
      };
    });
  }
  valsThemes(o) {
    const s = this.state, C = CFG.w, self = CFG.self, si = s.pend >= 0 ? s.pend : self, P = TH[si], pend = s.pend >= 0;
    o.e = { a: this.ent(0, true, -10), b: this.ent(1, true, -10), c: this.ent(2, true, -10), d: this.ent(3, true, -10), e: this.ent(4, true, -10), f: this.ent(5, true, -10) };
    this.valsPanel(o);
    o.subT = pend ? "Vorschau: " + P.name + " \xB7 the active one stays " + TH[self].name : "Aktiv: " + P.name + " \xB7 " + P.sub;
    o.themes = TH.map((t, i) => {
      const me = i === self, on2 = i === s.pend || me && !pend;
      return {
        name: t.name,
        sub: me ? "Aktiv" : i === s.pend ? "Vorschau" : t.sub,
        pick: this.thPick[i],
        p: on2 ? "true" : "false",
        l: me ? t.name + " (active)" : t.name + " ansehen",
        bg: "background: " + t.bg,
        d: t.thumb,
        dh: t.thumbH,
        tst: "fill: " + t.card + "; stroke: " + t.line + "; stroke-width: 1px",
        hst: "fill: " + t.card + "; stroke: " + t.acc + "; stroke-width: 1.5px",
        ring: on2 ? C.cardOn : C.cardOff,
        subC: me || i === s.pend ? "color: " + CFG.hi : "color: " + CFG.dim,
        dots: [t.acc, t.acc2, t.warn, t.hi, t.line].map((c) => ({ st: "background: " + c })),
        c20: (t.c20 || []).map((c) => ({ st: "background: " + c }))
      };
    });
    const k = C.pk, al = 1 - s.glas / 100, rf = s.rad / 100, fs = s.font / 100, T = P.tile;
    o.pvBg = "background: radial-gradient(ellipse at 50% 18%, " + hex(P.acc, 0.14) + ", " + hex(P.bg, 0) + " 60%), " + P.bg + "; transition: background 300ms linear";
    o.pv = P.rects.map((r) => {
      const hero = r[0] === "cpu", x = r[1] * k, y = r[2] * k, w = r[3] * k, h = r[4] * k, rad = (T.r * rf).toFixed(1);
      const shape = T.shape === "cham" ? "clip-path: polygon(" + (5 * rf).toFixed(1) + "px 0, 100% 0, 100% calc(100% - " + (5 * rf).toFixed(1) + "px), calc(100% - " + (5 * rf).toFixed(1) + "px) 100%, 0 100%, 0 " + (5 * rf).toFixed(1) + "px)" : "border-radius: " + rad + "px";
      return {
        n: r[5],
        box: "left: " + x.toFixed(1) + "px; top: " + y.toFixed(1) + "px; width: " + w.toFixed(1) + "px; height: " + h.toFixed(1) + "px; background: " + hex(T.bg, al) + "; box-shadow: inset 0 0 0 " + T.lw + "px " + (hero ? P.acc : T.line) + "; " + shape + "; transition: background-color 200ms linear, border-radius 200ms linear",
        win: T.win ? "position: absolute; left: 3px; right: 3px; top: 16px; bottom: 3px; background: " + T.win : "display: none",
        tt: "position: absolute; left: 5px; right: 4px; top: 2px; height: 13px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font: " + T.tf + "; font-size: " + (11 * fs).toFixed(1) + "px; line-height: 13px; color: " + (hero && !T.win ? P.acc : T.tt) + (T.up ? "; text-transform: uppercase" : ""),
        bar: hero ? "display: none" : "position: absolute; left: 6px; bottom: 6px; height: 3px; width: " + Math.round(w * (0.25 + (r[1] * 7 + r[2] * 3) % 50 / 100)) + "px; background: " + (r[1] % 3 ? P.acc : P.acc2) + "; opacity: .8"
      };
    });
    const cpu = P.rects.find((r) => r[0] === "cpu") || [0, 1082, 256, 396, 316];
    o.pvGauge = "left: " + (cpu[1] * k + cpu[3] * k / 2 - 30).toFixed(1) + "px; top: " + (cpu[2] * k + 18 + (cpu[4] * k - 18) / 2 - 30).toFixed(1) + "px";
    o.pvRing = "fill: none; stroke: " + P.acc + "; stroke-width: 4px; stroke-linecap: " + (T.shape === "pixel" ? "butt" : "round") + "; stroke-dasharray: 64 200";
    o.pvRing0 = "fill: none; stroke: " + T.line + "; stroke-width: 4px";
    o.pvNum = "font-family: " + P.fN + "; font-weight: " + P.wN + "; font-size: " + (16 * fs).toFixed(1) + "px; color: " + P.hi;
    o.pvTabs = ["Dashboard", "Musik", "Wetter", "Audio", "Gaming"].map((t, i) => ({ t, st: "font-family: " + P.fB + "; font-size: " + (11 * fs).toFixed(1) + "px; color: " + (i === 0 ? P.bg : P.tx) + "; background: " + (i === 0 ? P.acc : "transparent") + "; border-radius: " + Math.min(6, T.r) + "px" }));
    o.pvName = P.name;
    o.pvNameSt = "font-family: " + P.fH + "; font-weight: " + P.wH + "; color: " + P.hi;
    const ty = (f, w, size, col, ex) => "font-family: " + f + "; font-weight: " + w + "; font-size: " + (size * fs).toFixed(1) + "px; color: " + col + (ex || "") + "; transition: font-size 200ms linear";
    o.ty = {
      box: "background: " + P.bg,
      h: ty(P.fH, P.wH, 30, P.hi, P.upH ? "; text-transform: uppercase; letter-spacing: 2px" : ""),
      b: ty(P.fB, P.wB, 15, P.tx),
      n: ty(P.fN, P.wN, 30, P.acc),
      l: ty(P.fB, P.wB, 12, P.dim, "; text-transform: uppercase; letter-spacing: 2px"),
      hL: P.fontL.h,
      bL: P.fontL.b,
      nL: P.fontL.n,
      mL: P.fontL.m,
      line: "background: " + P.line
    };
    const tc = (c) => "color: " + c;
    o.tm = {
      box: "background: " + P.term.bg + "; box-shadow: inset 0 0 0 1px " + T.line + "; font-family: " + P.fM + "; font-size: " + (13 * fs).toFixed(1) + "px",
      bar: "background: " + T.line,
      prompt: tc(P.term.prompt),
      path: tc(P.term.path),
      cmd: tc(P.term.cmd),
      exec: tc(P.term.exec),
      ok: tc(P.term.ok),
      err: tc(P.term.err),
      warn: tc(P.term.warn),
      com: tc(P.term.com),
      cur: "background: " + P.term.prompt
    };
    o.roles = P.roles.map((r, i) => ({ n: r[0], hex: r[1].toUpperCase(), use: r[2], sw: "background: " + r[1] + "; transition: background-color 400ms linear", cr: r[3], cp: this.cpRole[i] }));
    o.terms = P.termL.map((r, i) => ({ n: r[0], hex: r[1].toUpperCase(), use: r[2], sw: "background: " + r[1] + "; transition: background-color 400ms linear", cp: this.cpTerm[i] }));
    o.pw = {};
    for (let i = 0; i < 4; i++) {
      o.pw["l" + i] = this.ent(1 + i * 0.7, true, -12);
      o.pw["r" + i] = this.ent(1.3 + i * 0.7, true, -12);
    }
    o.info = P.info;
    o.st8 = P.stat;
    o.obV = "opacity: " + (pend ? 0.25 : 1) + "; transition: opacity 400ms linear";
    o.cm = P.cm.map((row) => ({ n: row[0], c: row[1].map((v) => ({ t: v[0], g: v[1], st: v[1] === "AA" || v[1] === "AAA" ? CFG.gradOk : CFG.gradNo })) }));
    o.wheel = P.wheel.map((w) => ({ n: w[0], hex: w[1].toUpperCase(), st: "left: " + w[2] + "px; top: " + w[3] + "px; background: " + w[1] + "; transition: left 800ms " + E_GROW + ", top 800ms " + E_GROW + ", background-color 300ms linear, transform 200ms ease-out" }));
    const rr = Math.round(Math.min(12, T.r) * rf), on = P.onAcc || P.bg, ow = P.onWarn || P.hi, F = "font-family: " + P.fB + "; transition: background-color 300ms linear, color 300ms linear";
    const cv = s.cpVal == null ? 64 : s.cpVal, ct = !!s.cpTog, cc = s.cpChip || 0;
    o.cpVal = cv;
    o.cpValT = cv + " %";
    o.cp = {
      box: "background: " + P.bg + "; border-radius: " + rr + "px; box-shadow: inset 0 0 0 1px " + P.line + "; transition: background-color 300ms linear",
      btn: (P.accFill ? "background: " + P.acc + "; color: " + on : "background: " + P.bg + "; color: " + P.hi + "; box-shadow: inset 0 0 0 2px " + P.acc) + "; border-radius: " + rr + "px; " + F,
      btn2: "background: transparent; color: " + P.hi + "; box-shadow: inset 0 0 0 1px " + P.line + "; border-radius: " + rr + "px; " + F,
      btnW: (P.warnFill ? "background: " + P.warn + "; color: " + ow : "background: " + P.bg + "; color: " + P.hi + "; box-shadow: inset 0 0 0 2px " + P.warn) + "; border-radius: " + rr + "px; " + F,
      txt: "color: " + P.tx + "; " + F,
      tog: "border-radius: " + (T.r ? 13 : 0) + "px; background: " + (ct ? P.acc : P.line) + "; transition: background-color 200ms linear",
      togP: ct ? "true" : "false",
      knob: "left: " + (ct ? 23 : 3) + "px; border-radius: " + (T.r ? 10 : 0) + "px; background: " + (ct ? on : P.hi) + "; transition: left 300ms " + E_GROW,
      track: "border-radius: " + (T.r ? 3 : 0) + "px; background: " + P.line,
      fill: "width: " + cv + "%; border-radius: " + (T.r ? 3 : 0) + "px; background: " + P.acc,
      field: "border-radius: " + rr + "px; background: " + P.card + "; box-shadow: inset 0 0 0 1px " + P.line + "; color: " + P.dim + "; " + F,
      caret: "background: " + P.acc,
      prog: "background: " + P.acc2,
      chips: ["Alle", "Spiele", "Arbeit"].map((t, i) => ({ t, p: i === cc ? "true" : "false", pick: this.cpChip[i], st: (i === cc ? "background: " + P.acc + "; color: " + on : "background: transparent; color: " + P.tx + "; box-shadow: inset 0 0 0 1px " + P.line) + "; border-radius: " + (T.r ? 14 : 0) + "px; " + F }))
    };
    o.motSt = "animation-duration: " + (2.4 * 100 / s.tempo).toFixed(2) + "s";
    o.motT = "island to panel \xB7 " + Math.round(520 * 100 / s.tempo) + " ms \xB7 Tempo " + s.tempo + " %";
    o.isl = { tx: "color: " + P.hi, eq: "background: " + P.acc, dot: "background: " + P.acc };
    o.palN = P.name + " \xB7 " + (P.roles.length + P.termL.length + (P.x20 || []).length) + " colors";
    o.x20 = (P.x20 || []).map((c, i) => ({ hex: c.toUpperCase(), sw: "background: " + c + "; transition: background-color 400ms linear", cp: this.cpX[i] }));
    const tm = P.term, af = !!P.accFill;
    o.vx = [
      "--pb: " + P.bg,
      "--pc: " + P.card,
      "--pl: " + T.line,
      "--pt: " + P.tx,
      "--ph: " + P.hi,
      "--pd: " + P.dim,
      "--pa: " + P.acc,
      "--pa2: " + P.acc2,
      "--pab: " + (af ? P.acc : "transparent"),
      "--paf: " + (af ? on : P.hi),
      "--tb: " + tm.bg,
      "--t1: " + tm.prompt,
      "--t2: " + tm.path,
      "--t3: " + tm.cmd,
      "--t4: " + tm.exec,
      "--t5: " + tm.ok,
      "--t6: " + tm.err,
      "--t7: " + tm.warn,
      "--t8: " + tm.com,
      "--fh: " + P.fH,
      "--fhw: " + P.wH,
      "--fb: " + P.fB,
      "--fbw: " + P.wB,
      "--fn: " + P.fN,
      "--fnw: " + P.wN,
      "--fm: " + P.fM,
      "--up: " + (P.upH ? "uppercase" : "none"),
      "--ls: " + (P.upH ? "1px" : "0"),
      "--pr: " + Math.round(Math.min(10, T.r) * rf) + "px",
      "--lw: " + T.lw + "px",
      "--fs: " + fs
    ].join("; ");
    o.applyBar = pend ? "" : "display: none";
    o.footNote = pend ? "display: none" : "";
    o.applyL = pend ? P.name + " anwenden" : "";
    o.footTxt = "Arrow keys choose \xB7 Enter applies \xB7 S options";
    const pct = (v) => v + " %";
    o.glas = s.glas;
    o.glasT = pct(s.glas);
    o.glasW = "width: " + (s.glas / 60 * 100).toFixed(1) + "%";
    o.rad = s.rad;
    o.radT = pct(s.rad);
    o.radW = "width: " + s.rad + "%";
    o.tempo = s.tempo;
    o.tempoT = pct(s.tempo);
    o.tempoW = "width: " + ((s.tempo - 50) / 150 * 100).toFixed(1) + "%";
    o.font = s.font;
    o.fontT = pct(s.font);
    o.fontW = "width: " + ((s.font - 90) / 30 * 100).toFixed(1) + "%";
  }
  // ---------- Wallpaper-Wechsler
  initWall() {
    this.wpPick = WP.map((w, i) => (e) => {
      stop(e);
      this.setWp(i);
    });
    this.accwH = (e) => {
      stop(e);
      this.setState({ accw: !this.state.accw });
    };
    this.showH2 = (e) => {
      stop(e);
      this.setState({ show: !this.state.show, left: PLACEHOLDER.ivl[this.state.ivl][1] });
    };
    this.fillPick = PLACEHOLDER.fill.map((x, i) => (e) => {
      stop(e);
      this.setState({ fill: i });
    });
    this.ivlPick = PLACEHOLDER.ivl.map((x, i) => (e) => {
      stop(e);
      this.setState({ ivl: i, left: x[1] });
    });
    this.monPick = PLACEHOLDER.mon.map((x, i) => (e) => {
      stop(e);
      this.setState({ mon: i });
    });
    this.monA = this.monPick[1];
    this.monB = this.monPick[2];
    this.resetH = (e) => {
      stop(e);
      this.setState({ fill: 0, dim: 0, show: false, accw: !!CFG.accw0, fx: true });
      this.say("Options reset");
    };
    this.cmpSet = (e) => {
      this.setState({ cmp: +e.target.value });
    };
    ["efB", "efV", "efS", "efK"].forEach((k) => {
      this[k + "Set"] = (e) => {
        const o = {};
        o[k] = +e.target.value;
        this.setState(o);
      };
    });
    this.efReset = (e) => {
      stop(e);
      this.setState({ efB: 0, efV: 0, efS: 50, efK: 0 });
      this.say("Effects reset");
    };
    this.cpPal = Array.from({ length: 20 }, (_, i) => (e) => {
      stop(e);
      const s = this.state, w = WP[s.wpm[s.mon === 2 ? 2 : 1]], c = (w.pal[i] || [""])[0].toUpperCase();
      try {
        if (navigator.clipboard) navigator.clipboard.writeText(c).catch(() => {
        });
      } catch (x) {
      }
      this.say(c + " kopiert");
    });
  }
  // monitor choice: “All” sets all, otherwise only the selected one
  setWp(i) {
    const s = this.state, m = s.mon, wpm = s.wpm.slice(), wprev = s.wprev.slice();
    const set = (k) => {
      if (wpm[k] !== i) {
        wprev[k] = wpm[k];
        wpm[k] = i;
      }
    };
    if (m === 0) {
      set(0);
      set(1);
      set(2);
    } else {
      set(m);
      if (m === 1) set(0);
    }
    const rec = [i].concat((s.recent || []).filter((x) => x !== i)).slice(0, 4);
    this.setState({ wpm, wprev, left: PLACEHOLDER.ivl[s.ivl][1], recent: rec, cmp: 0 });
  }
  nextWp() {
    const s = this.state, c = s.wpm[s.mon === 2 ? 2 : 1];
    this.setWp((c + 1) % WP.length);
  }
  valsWall(o) {
    const s = this.state, C = CFG.w, mi = s.mon === 2 ? 2 : 1, cur = s.wpm[mi], w = WP[cur], mon = PLACEHOLDER.mon[mi];
    o.e = { a: this.ent(0, true, -10), b: this.ent(1, true, -10), c: this.ent(2, true, -10), d: this.ent(3, true, -10), e: this.ent(4, true, -10), f: this.ent(5, true, -10) };
    const tog = this.valsPanel(o);
    o.subT = w.n + " \xB7 " + (s.mon === 0 ? "all monitors" : mon[0]);
    const PH = C.ph, PW = Math.round(PH * mon[1] / mon[2]);
    o.pvBox = "width: " + PW + "px; margin-left: " + -PW / 2 + "px; transition: width 420ms " + E_GROW + ", margin-left 420ms " + E_GROW;
    o.pvWp = this.layers(cur, PW, PH, mon[1], mon[2], s.fill);
    o.pvDim = "opacity: " + (s.dim / 100).toFixed(2) + "; transition: opacity 200ms linear";
    o.pvMon = mon[0] + " \xB7 " + mon[1] + " \xD7 " + mon[2];
    o.pvMonL = s.mon === 0 ? "Alle Monitore" : mon[0];
    o.inWp = w.n;
    o.inRes = "3840 \xD7 2160";
    o.inFill = PLACEHOLDER.fill[s.fill] + (s.dim ? " \xB7 " + s.dim + " % dunkler" : "");
    o.inAcc = this.acc().toUpperCase();
    o.inAccL = s.accw ? "Accent from the picture" : "Theme accent";
    o.accDot = "background: " + this.acc() + "; transition: background-color 300ms linear";
    o.wps = WP.map((x, i) => ({ ref: x.ref, n: x.n, hex: x.acc.toUpperCase(), size: x.size, pick: this.wpPick[i], p: i === cur ? "true" : "false", l: "Wallpaper " + x.n + (i === cur ? " (active)" : ""), ring: i === cur ? C.wpOn : C.wpOff, dot: "background: " + x.acc, mk: i === cur ? "" : "opacity: 0", nC: i === cur ? "color: " + CFG.hi : "color: " + CFG.tx }));
    o.wpPal = (w.pal || []).map((c) => ({ sw: "background: " + c[0], hex: c[0].toUpperCase(), p: c[1] + " %" }));
    o.inCon = this.con().toUpperCase();
    o.conDot = "background: " + this.con();
    o.mA = WP[s.wpm[1]].ref;
    o.mB = WP[s.wpm[2]].ref;
    o.mAn = WP[s.wpm[1]].n;
    o.mBn = WP[s.wpm[2]].n;
    o.mAst = s.mon === 2 ? C.wpOff : C.wpOn;
    o.mBst = s.mon === 1 ? C.wpOff : C.wpOn;
    o.mAp = s.mon === 2 ? "false" : "true";
    o.mBp = s.mon === 1 ? "false" : "true";
    const n = WP.length, now = s.now, cmp = s.cmp || 0, prv = s.wprev[mi] >= 0 ? s.wprev[mi] : (cur + 1) % n;
    o.wpI = { file: w.file, size: w.size, lum: w.lum, temp: w.temp, match: w.match };
    o.hist = w.hist.map((v) => ({ st: "height: " + Math.max(4, v) + "%; background: var(--ac); opacity: " + (0.45 + v / 200).toFixed(2) + "; transition: height 600ms " + E_GROW }));
    const slots = [["00\u201306", 3, 0, 6], ["06\u201312", 1, 6, 12], ["12\u201318", 0, 12, 18], ["18\u201324", 2, 18, 24]];
    o.sched = slots.map((x) => {
      const q = WP[x[1] % n];
      return { t: x[0], n: q.n, st: "left: " + (x[2] / 24 * 100).toFixed(2) + "%; width: " + ((x[3] - x[2]) / 24 * 100).toFixed(2) + "%; background: " + q.acc + "; opacity: .85", dot: "background: " + q.acc };
    });
    const mn = now.getHours() * 60 + now.getMinutes();
    o.nowX = "left: " + (mn / 1440 * 100).toFixed(2) + "%";
    o.nowT = p2(now.getHours()) + ":" + p2(now.getMinutes()) + " \xB7 " + WP[slots[Math.floor(now.getHours() / 6)][1] % n].n;
    o.cmp = cmp;
    o.cmpT = cmp + " % vorher";
    o.cmpRef = WP[prv].ref;
    o.cmpClip = "clip-path: inset(0 " + (100 - cmp) + "% 0 0)";
    o.cmpLine = "left: " + cmp + "%; opacity: " + (cmp > 0 && cmp < 100 ? 1 : 0);
    o.cmpLab = "opacity: " + (cmp > 0 ? 1 : 0) + "; transition: opacity 200ms linear";
    const eb = s.efB || 0, ev = s.efV || 0, es = s.efS == null ? 50 : s.efS, ek = s.efK || 0;
    o.pvFx = "filter: blur(" + (eb / 100 * 8).toFixed(1) + "px) saturate(" + (es / 50).toFixed(2) + ")";
    o.pvVig = "background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0) " + (70 - ev * 0.4).toFixed(0) + "%, rgba(0, 0, 0, " + (ev / 100 * 0.85).toFixed(2) + ") 100%), repeating-radial-gradient(circle at 37% 61%, rgba(255, 255, 255, " + (ek / 100 * 0.16).toFixed(3) + ") 0 1px, rgba(0, 0, 0, 0) 1px 3px)";
    const ef = (k, v, t) => {
      o[k] = v;
      o[k + "T"] = t;
      o[k + "W"] = "width: " + v + "%";
    };
    ef("efB", eb, (eb / 100 * 8).toFixed(1).replace(".", ",") + " px");
    ef("efV", ev, ev + " %");
    ef("efS", es, Math.round(es * 2) + " %");
    ef("efK", ek, ek + " %");
    o.wpPal = (w.pal || []).map((c, i) => {
      const real = c[1] != null;
      return {
        sw: "background: " + c[0] + "; transition: background-color 400ms linear",
        hex: c[0].toUpperCase(),
        p: real ? c[1] + " %" : "Ton",
        pl: real ? c[1] + " percent of the picture" : "abgeleiteter Ton",
        tt: real ? c[0].toUpperCase() + " \xB7 " + c[1] + " % of the picture \xB7 click copies" : c[0].toUpperCase() + " \xB7 tone derived from the palette \xB7 click copies",
        cp: this.cpPal[i],
        bar: real ? "flex: " + Math.max(1, c[1]) + "; background: " + c[0] + "; transition: flex-grow 600ms " + E_GROW : "display: none"
      };
    });
    const nReal = (w.pal || []).filter((c) => c[1] != null).length;
    o.palLeg = nReal + " colors in the picture (share) \xB7 " + ((w.pal || []).length - nReal) + " tones derived from the palette";
    const lum = (h) => {
      const v = [1, 3, 5].map((j) => parseInt(h.slice(j, j + 2), 16));
      return v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11;
    };
    const w16 = (w.pal || []).slice(0, 16).map((c) => c[0]).sort((a, b) => lum(a) - lum(b));
    const mxp = Math.max.apply(null, (w.pal || []).map((c) => c[1] || 0).concat([1]));
    o.spec = (w.pal || []).map((c, i) => ({ st: "height: " + (c[1] != null ? Math.max(14, Math.round(c[1] / mxp * 100)) : 10) + "%; background: " + c[0] + "; animation-delay: " + (-(i * 0.31) % 2).toFixed(2) + "s; transition: height 600ms " + E_GROW + ", background-color 400ms linear" }));
    o.wpRef = w.ref;
    o.wal16 = w16.map((c) => ({ st: "background: " + c + "; transition: background-color 400ms linear" }));
    o.wal10 = (w.pal || []).slice(0, 10).map((c) => ({ st: "background: " + c[0] + "; transition: background-color 400ms linear" }));
    const rec = s.recent || [cur, (cur + 2) % n, (cur + 4) % n, (cur + 1) % n], ago = ["just now", "2 h ago", "yesterday", "3 days ago"];
    o.recent = rec.slice(0, 4).map((i, k) => ({ ref: WP[i].ref, n: WP[i].n, t: ago[k], pick: this.wpPick[i] }));
    const tot = WP.reduce((a, x) => a + x.mb, 0);
    o.files = WP.map((x, i) => ({ f: x.file, sz: x.size, pick: this.wpPick[i], st: i === cur ? "background: color-mix(in srgb, var(--ac) 14%, transparent)" : "", bar: "flex: " + x.mb + "; background: " + x.acc }));
    o.wpTot = (Math.round(tot * 10) / 10).toFixed(1).replace(".", ",") + " MB";
    o.wpN6 = n + " Bilder";
    o.matchSt = "stroke-dasharray: " + (2 * Math.PI * 44 * w.match / 100).toFixed(1) + " 400";
    o.matchV = w.match >= 85 ? "Passt sehr gut" : w.match >= 65 ? "Passt gut" : "Sets a contrast";
    o.matchA = Math.round(w.match * 0.9 + 8) + " %";
    o.matchT = w.lum > 70 ? "with darkening" : "gut";
    const iv = PLACEHOLDER.ivl[s.ivl][1];
    o.diaSt = "stroke-dasharray: " + (2 * Math.PI * 42 * (s.show ? s.left / iv : 0)).toFixed(1) + " 300";
    o.diaT = s.show ? mmss(s.left) : "aus";
    o.nextRef = WP[(cur + 1) % n].ref;
    o.nextN = WP[(cur + 1) % n].n;
    o.diaB = s.show ? "Diashow anhalten" : "Diashow starten";
    o.ivlL = PLACEHOLDER.ivl[s.ivl][0];
    o.pw = {};
    for (let i = 0; i < 4; i++) {
      o.pw["l" + i] = this.ent(1 + i * 0.7, true, -12);
      o.pw["r" + i] = this.ent(1.3 + i * 0.7, true, -12);
    }
    o.wpN = WP.length + " Wallpaper \xB7 " + (s.mon === 0 ? "for all monitors" : "f\xFCr " + mon[0]);
    o.showT = s.show ? "Slideshow on \xB7 next in " + mmss(s.left) : "Slideshow off";
    o.leftW = "transform-origin: 0 0; transform: scaleX(" + (s.show ? s.left / PLACEHOLDER.ivl[s.ivl][1] : 0).toFixed(3) + "); transition: transform 1000ms linear";
    o.footTxt = "Arrow keys change the picture \xB7 S options";
    const pct = (v) => v + " %";
    o.dim = s.dim;
    o.dimT = pct(s.dim);
    o.dimW = "width: " + (s.dim / 60 * 100).toFixed(1) + "%";
    o.accw = tog(s.accw);
    o.show = tog(s.show);
    const seg = (L, c, picks) => L.map((x, i) => ({ t: Array.isArray(x) ? x[0] : x, pick: picks[i], p: i === c ? "true" : "false", st: i === c ? C.segOn : C.segOff }));
    o.fills = seg(PLACEHOLDER.fill, s.fill, this.fillPick);
    o.ivls = seg(PLACEHOLDER.ivl, s.ivl, this.ivlPick);
    o.mons = seg(PLACEHOLDER.mon.map((m) => m[0].replace(" Monitore", "")), s.mon, this.monPick);
    o.ivlSt = s.show ? "" : "opacity: .45; pointer-events: none";
    o.leftT = s.show ? "N\xE4chstes in " + mmss(s.left) : "Slideshow is off";
  }
  renderVals() {
    const s = this.state, o = Object.assign({}, this.morph());
    o.toast = { box: "position: absolute; left: 0; right: 0; bottom: 56px; display: flex; justify-content: center; pointer-events: none; transition: transform 420ms " + E_GROW + ", opacity 200ms linear; transform: translateY(" + (s.toastOn ? 0 : 18) + "px); opacity: " + (s.toastOn ? 1 : 0), txt: s.toast };
    o.c = this.clk();
    o.fxCls = "";
    o.mx = this.mxCells(o.c);
    o.secX = "transform: translateX(" + s.now.getSeconds() * (CFG.secStep || 10) + "px); transition: transform 300ms " + E_SOFT;
    o.secP = (s.now.getSeconds() / 60 * 100).toFixed(1);
    o.rootSt = "--ac: " + this.acc() + "; --con: " + this.con();
    const dw = K === "wall" ? s.wpm[1] : CFG.wp0, fill = K === "wall" ? s.fill : 0;
    o.desk = this.layers(dw, 2560, 1080, 2560, 1080, fill);
    o.deskDim = "opacity: " + (K === "wall" ? s.dim / 100 : 0).toFixed(2) + "; transition: opacity 200ms linear";
    o.deskAmb = CFG.amb ? "" : "display: none";
    if (K === "lock" || K === "login") this.valsWings(o);
    if (K === "lock") this.valsLock(o);
    if (K === "login") this.valsLogin(o);
    if (K === "themes") this.valsThemes(o);
    if (K === "wall") this.valsWall(o);
    o.closeL = { lock: "Sperrbildschirm schlie\xDFen (Vorschau)", login: "Anmeldung schlie\xDFen (Vorschau)", themes: "Collapse the theme switcher, back to the island", wall: "Collapse the wallpaper switcher, back to the island" }[K];
    if (this.raf) o.fxCls = ((o.fxCls || "") + " scmv").trim();
    Object.keys(this).forEach((k) => {
      const v = this[k];
      if (!(k in o) && (typeof v === "function" || Array.isArray(v) && typeof v[0] === "function")) o[k] = v;
    });
    return o;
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
function feed(comp, r) {
}
function post(o) {
  return o;
}
function hit(x, y) {
  const w = (CFG.TW || 2560) + 32, h = (CFG.TH || 1080) + 32;
  return x >= 1280 - w / 2 && x <= 1280 + w / 2 && y <= h;
}
function closedStart(comp) {
}
function openNow(comp) {
  comp.open(null);
}
function closeNow(comp) {
  comp.close();
}
function isClosed(comp) {
  const q = comp.m;
  return !!q && q.tg === 0 && q.x < 2e-3 && q.a.x < 0.01 && q.b.x < 0.01;
}
function isStill(comp) {
  const q = comp.m;
  return !!q && q.tg === 1 && Math.abs(q.x - 1) < 6e-4 && Math.abs(q.a.x - 1) < 6e-4 && Math.abs(q.b.x - 1) < 6e-4;
}
function keyEvent(k, shift) {
  const e = { key: k, shiftKey: !!shift, _stop: false, defaultPrevented: false };
  e.preventDefault = () => {
    e.defaultPrevented = true;
  };
  e.stopPropagation = () => {
    e._stop = true;
  };
  return e;
}
var __api = null, __wpOrig = null;
const __TH_ID = { tokyo: "tokyonight", blockwelt: "minecraft" };
function bind(comp, api) {
  __api = api;
  bindApps(comp, api);
  bindLock(comp, api);
  bindLogin(comp, api);
  if (typeof WP !== "undefined" && api.wallpapers && api.wallpapers.length) {
    const orig = __wpOrig || (__wpOrig = WP.slice());
    const list = api.wallpapers.map((p, i) => Object.assign({}, orig[i % orig.length], { n: p.split("/").pop().replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "), file: p.split("/").pop(), ref: "file://" + p, path: p }));
    WP.length = 0;
    list.forEach((w) => WP.push(w));
    if (comp.setWp && !comp.__wpReal) {
      const set = comp.setWp.bind(comp);
      comp.setWp = (i) => {
        set(i);
        const w = WP[i];
        if (w && __api) __api.setWallpaper(w.path);
      };
      if (typeof comp.initWall === "function") comp.initWall();
      comp.__wpReal = true;
    }
  }
  if (comp.applyH && typeof TH !== "undefined" && !comp.__thReal) {
    const ap = comp.applyH;
    comp.applyH = (e) => {
      const t = TH[comp.state.pend];
      ap(e);
      if (t && __api) __api.setTheme(__TH_ID[t.id] || t.id);
    };
    comp.__thReal = true;
  }
}
function wpSrc(ref) {
  ref = String(ref || "").replace(/^#/, "");
  return ref.indexOf("file://") === 0 ? ref : "";
}
var __appsOrig = null;
function bindApps(comp, api) {
  if (typeof APPS === "undefined" || !api.apps || !api.apps.length) return;
  const orig = __appsOrig || (__appsOrig = APPS.slice()), byId = {};
  orig.forEach((a) => {
    byId[a.id] = a;
    byId[a.name.toLowerCase()] = a;
  });
  const catIc = typeof CAT_IC !== "undefined" ? CAT_IC : {};
  const list = api.apps.map((x) => {
    const d = byId[x.id] || byId[x.name.toLowerCase()];
    const u = (api.usage || {})[x.id] || {};
    return {
      id: x.id,
      name: x.name,
      kind: x.comment || (d ? d.kind : ""),
      cat: x.cat,
      ic: d ? d.ic : catIc[x.cat] || orig[0] && orig[0].ic,
      last: u.last !== void 0 ? u.last : 99999,
      uses: u.uses || 0
    };
  });
  APPS.length = 0;
  list.forEach((a) => APPS.push(a));
  comp.use = {};
  APPS.forEach((a) => {
    comp.use[a.id] = { last: a.last, uses: a.uses };
  });
  if (!comp.__appReal) {
    const la = comp.launch.bind(comp);
    comp.launch = (a) => {
      la(a);
      if (__api && __api.launch) __api.launch(a.id);
    };
    comp.__appReal = true;
  }
}
function bindLock(comp, api) {
  if (!api.auth || comp.__lockReal || typeof comp.submit !== "function") return;
  const sub = comp.submit.bind(comp);
  comp.submit = () => {
    const s = comp.state, pw = comp.pwBuf || "";
    if (s.busy || !s.open || comp.locked && comp.locked() || !pw) return sub();
    comp.setState({ busy: true, err: "" });
    api.auth(pw, (ok) => {
      comp.setState({ busy: false });
      comp.pwBuf = ok ? "****" : "*";
      sub();
    });
  };
  comp.__lockReal = true;
}
function bindLogin(comp, api) {
  if (K !== "login" || comp.__loginReal) return;
  if (api.users && api.users.length) {
    PLACEHOLDER.users.length = 0;
    api.users.forEach((u) => {
      const n = u.real || u.n;
      PLACEHOLDER.users.push({ n, login: u.n, ini: n.charAt(0).toUpperCase(), role: u.role || "Benutzer", pw: true, last: u.last || "" });
    });
    PLACEHOLDER.user = PLACEHOLDER.users[0].n;
  }
  if (api.sess && api.sess.length) {
    PLACEHOLDER.sess.length = 0;
    api.sess.forEach((x) => PLACEHOLDER.sess.push(String(x).replace(/^.*\(uwsm-managed\)$/i, "UWSM")));
  }
  if (api.host) PLACEHOLDER.host = api.host;
  comp.initLogin();
  comp.setState({ u: Math.min(api.user || 0, PLACEHOLDER.users.length - 1), sess: Math.min(api.session || 0, PLACEHOLDER.sess.length - 1) });
  if (api.power && comp.confYes) {
    const yes = comp.confYes;
    comp.confYes = (e) => {
      const c = comp.state.conf;
      yes(e);
      if (c) api.power(c);
    };
  }
  comp.__loginReal = true;
}
function unlocked(comp) {
  return !!comp.state.ok && isClosed(comp);
}
function typeKey(comp, k) {
  const s = comp.state;
  if (s.ph === "idle") return false;
  if (k === "Backspace") {
    comp.pwBuf = (comp.pwBuf || "").slice(0, -1);
    comp.setState({ pw: comp.pwBuf });
    return true;
  }
  if (k === "Enter") {
    comp.submit();
    return true;
  }
  return false;
}
