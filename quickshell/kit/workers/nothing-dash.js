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
const easeInOut = (u) => {
  u = clamp(u, 0, 1);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};
const rnd = (a, b) => a + Math.random() * (b - a);
const f1 = (v) => v.toFixed(1);
const dot = (x, y, r) => r <= 0.05 ? "" : "M" + f1(x - r) + " " + f1(y) + "a" + f1(r) + " " + f1(r) + " 0 1 0 " + f1(2 * r) + " 0a" + f1(r) + " " + f1(r) + " 0 1 0 " + f1(-2 * r) + " 0";
const rect = (x, y, w, h) => "M" + f1(x) + " " + f1(y) + "h" + f1(w) + "v" + f1(h) + "h" + f1(-w) + "z";
const rrect = (x, y, w, h, r) => "M" + f1(x + r) + " " + f1(y) + "h" + f1(w - 2 * r) + "a" + r + " " + r + " 0 0 1 " + r + " " + r + "v" + f1(h - 2 * r) + "a" + r + " " + r + " 0 0 1 " + -r + " " + r + "h" + f1(-(w - 2 * r)) + "a" + r + " " + r + " 0 0 1 " + -r + " " + -r + "v" + f1(-(h - 2 * r)) + "a" + r + " " + r + " 0 0 1 " + r + " " + -r + "z";
const arc = (cx, cy, r, a0, a1) => {
  const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
  return "M" + f1(x0) + " " + f1(y0) + "A" + r + " " + r + " 0 " + (a1 - a0 > Math.PI ? 1 : 0) + " 1 " + f1(x1) + " " + f1(y1);
};
const inBox = (b, x, y) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];
const FONT = {
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"]
};
const glyphDots = (ch, x0, y0, px, py) => {
  const out = [];
  (FONT[ch] || FONT[0]).forEach((row, r) => {
    for (let c = 0; c < 5; c++) if (row[c] === "1") out.push([x0 + c * px, y0 + r * py]);
  });
  return out;
};
const BOX = {
  weather: [535, 11, 648, 236],
  date: [535, 247, 648, 360],
  steps: [536, 370, 648, 482],
  battery: [535, 495, 648, 700],
  matrix: [1911, 11, 2024, 236],
  wifi: [1920, 256, 1964, 300],
  bt: [1972, 256, 2016, 300],
  moon: [1920, 308, 1964, 352],
  power: [1972, 308, 2016, 352],
  rclock: [1911, 370, 2024, 482],
  glyphRing: [1925, 505, 2010, 590],
  glyphBar: [1950, 582, 1985, 690],
  lensL: [577, 747, 673, 843],
  lensR: [1887, 747, 1983, 843],
  eq: [788, 792, 1e3, 848],
  prev: [838, 855, 862, 877],
  pause: [882, 854, 906, 878],
  next: [926, 855, 950, 877],
  bigclock: [1080, 771, 1480, 885],
  system: [1492, 771, 1841, 885]
};
const WEATHER = [
  { label: "SUNNY", t: 13, hl: "H 17  L 9", bars: [3, 4, 5, 4, 3] },
  { label: "CLOUDY", t: 11, hl: "H 14  L 8", bars: [4, 3, 3, 4, 2] },
  { label: "RAIN", t: 8, hl: "H 10  L 6", bars: [2, 2, 3, 2, 4] },
  { label: "SNOW", t: 1, hl: "H 3  L -2", bars: [1, 2, 1, 2, 1] }
];
const DAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
const TRACKS = ["MIDNIGHT CITY  -  M83", "FINE NIGHT  -  NOTHING", "GLYPH  -  CARL PEI", "PHONE (3)  -  NOTHING", "DOT MATRIX  -  NDOT", "TRANSPARENT  -  NOTHING"];
const BIGX = [1155, 1216, 1301, 1363], BIGP = 10.33, BIGY = 796, BIGPY = 10.4;
const CLOUD = [[-12, -2], [-6, -6], [0, -8], [6, -6], [12, -2], [-15, 4], [-9, 4], [-3, 4], [3, 4], [9, 4], [15, 4], [-9, -1], [-3, -2], [3, -2], [9, -1]];
const N_SHAPE = ["10001", "11001", "10101", "10011", "10001"];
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
const FX_BG = `const vec3 KD=vec3(0.149); const vec3 KM=vec3(0.26); const vec3 KG=vec3(0.42); const vec3 KW=vec3(0.949); const vec3 KR=vec3(0.843,0.098,0.129);
float DN(float i,float t){return sin(t*0.7+i*1.3)*0.5+sin(t*1.9+i*2.7)*0.3+sin(t*0.23+i)*0.2;}
void DOT(inout vec3 c,vec2 p,vec2 o,float r,vec3 col){c=mix(c,col,AA(length(p-o)-r));}
void RING(inout vec3 c,vec2 q,float rr,float n,float v,float r0,float r1,vec3 col){ float a=mod(atan(q.x,-q.y),6.28318); float i=mod(floor(a/6.28318*n+0.5),n); float an=i*6.28318/n; vec2 o=vec2(sin(an),-cos(an))*rr; DOT(c,q,o,r0,KD); DOT(c,q,o,r1*clamp(v*n-i,0.0,1.0),col); }
void BAR(inout vec3 c,vec2 l,float x0,float y,float g,float n,float v,float r0,float r1,vec3 col){ float i=clamp(floor((l.x-x0)/g+0.5),0.0,n-1.0); vec2 o=vec2(x0+i*g,y); DOT(c,l,o,r0,KD); DOT(c,l,o,r1*clamp(v*n-i,0.0,1.0),col); }
float kl(float x){return x<0.25?mix(0.25,0.30,x/0.25):(x<0.417?mix(0.30,0.45,(x-0.25)/0.167):(x<0.583?mix(0.45,0.62,(x-0.417)/0.166):(x<0.75?mix(0.62,0.8,(x-0.583)/0.167):(x<0.917?mix(0.8,1.0,(x-0.75)/0.167):1.0))));}
vec3 pat(float k,vec2 l,vec2 s,float t,vec2 m){
  vec3 c=vec3(0.0); if(s.y<700.0) return c; float td=uTd; l.y-=(k<0.5?-16.0:(k<1.5?-3.5:(k<2.5?27.0:(k<3.5?15.5:(k<4.5?13.0:(k<5.5?9.5:(k<6.5?15.5:(k<7.5?34.0:(k<8.5?9.5:(k<9.5?5.5:(k<10.5?-5.0:(k<11.5?25.5:(k<12.5?1.5:(k<13.5?25.5:(0.0)))))))))))))));
  if(k<0.5){ // CPU: 32-Punkte-Ring = Last, darunter 16 Kern-Saeulen
    vec2 q=l-vec2(214.0,232.0); if(length(q)>130.0&&length(q)<170.0) RING(c,q,150.0,32.0,uD[0],2.2,7.0,KW);
    if(l.y>455.0&&l.y<570.0){ for(int i=0;i<16;i++){ float x=49.0+22.0*float(i); if(abs(l.x-x)<11.0){ float j=clamp(floor((560.0-l.y)/13.0+0.5),0.0,7.0); vec2 o=vec2(x,560.0-j*13.0); DOT(c,l,o,1.6,KD); DOT(c,l,o,4.4*clamp(uX[i]*8.0-j,0.0,1.0),j>5.5?KR:KW); } } }
  }
  else if(k<1.5){ // RAM: dot block 14 x 18, fills up from the bottom; cache gray
    if(l.y>186.0&&l.y<590.0){ vec2 g=clamp(floor((l-vec2(71.0,201.0))/22.0+0.5),vec2(0.0),vec2(13.0,17.0)); vec2 o=vec2(71.0,201.0)+g*22.0; float idx=(17.0-g.y)*14.0+g.x;
      DOT(c,l,o,2.0,KD); DOT(c,l,o,7.0*clamp((uD[1]+uX[29])*252.0-idx,0.0,1.0),KG); DOT(c,l,o,7.0*clamp(uD[1]*252.0-idx,0.0,1.0),KW); }
  }
  else if(k<2.5){ // Temperature: dot bar 30 x 5 with a red zone, six sensor bars
    if(l.y>245.0&&l.y<315.0){ vec2 g=clamp(floor((l-vec2(32.75,255.0))/12.5+0.5),vec2(0.0),vec2(29.0,4.0)); vec2 o=vec2(32.75,255.0)+g*12.5; DOT(c,l,o,1.5,KD); DOT(c,l,o,4.6*clamp(uD[2]*30.0-g.x,0.0,1.0),g.x>23.5?KR:KW); }
    for(int i=0;i<6;i++){ float y=400.0+46.0*float(i); float v=i<4?clamp(uD[2]-0.03-0.02*float(i),0.0,1.0):(i==4?uX[27]:0.14); if(abs(l.y-y)<8.0) BAR(c,l,54.0,y,16.0,21.0,v,1.4,4.0,KW); }
  }
  else if(k<3.5){ // GPU: double ring - outside load, inside VRAM
    vec2 q=l-vec2(214.0,232.0); float r=length(q); if(r>133.0&&r<170.0) RING(c,q,150.0,40.0,uD[3],2.0,6.0,KW); else if(r>100.0&&r<=133.0) RING(c,q,116.0,28.0,uX[26],2.0,5.5,KG);
  }
  else if(k<4.5){ // Fan: three dot rotors, curve as a dot curve with a red operating point
    for(int i=0;i<3;i++){ vec2 q=l-vec2(84.0+130.0*float(i),290.0); float r=length(q); if(r<62.0){ float w=uPh[4]*(1.6+0.5*float(i)); float arm=floor(mod(atan(q.y,q.x)-w,6.28318)/2.0944+0.5); float an=arm*2.0944+w;
        vec2 e=vec2(cos(an),sin(an)); float j=clamp(floor(dot(q,e)/11.0+0.5),1.0,4.0); DOT(c,q,e*j*11.0,1.0+j*0.9,KW); DOT(c,q,vec2(0.0),5.0,KG); if(r>50.0) RING(c,q,56.0,24.0,0.0,1.2,0.0,KW); } }
    if(l.y>430.0&&l.y<575.0){ float i2=clamp(floor((l.x-50.0)/15.6+0.5),0.0,21.0); DOT(c,l,vec2(50.0+i2*15.6,560.0-110.0*kl(i2/21.0)),2.6,KG); float fo=clamp(uD[2]*70.0/60.0,0.0,1.0); DOT(c,l,vec2(50.0+fo*327.6,560.0-110.0*kl(fo)),6.0,KR); }
  }
  else if(k<5.5){ // Network: mirrored dot equalizer from the history (top receive, bottom send)
    float i=clamp(floor((l.x-32.0)/14.0+0.5),0.0,26.0); float x=32.0+i*14.0; float tt=td-(26.0-i)*0.2;
    if(l.y>262.0&&l.y<384.0){ float v=max(0.1,18.0+16.0*DN(60.0,tt))/36.0; float j=clamp(floor((372.0-l.y)/14.0+0.5),0.0,7.0); vec2 o=vec2(x,372.0-j*14.0); DOT(c,l,o,1.5,KD); DOT(c,l,o,5.0*clamp(v*8.0-j,0.0,1.0),KW); }
    else if(l.y>=384.0&&l.y<506.0){ float v=max(0.05,1.2+0.9*DN(61.0,tt))/2.4; float j=clamp(floor((l.y-396.0)/14.0+0.5),0.0,7.0); vec2 o=vec2(x,396.0+j*14.0); DOT(c,l,o,1.5,KD); DOT(c,l,o,5.0*clamp(v*8.0-j,0.0,1.0),KG); }
  }
  else if(k<6.5){ // Storage: three dot rings = usage, two dot curves for read and write
    for(int i=0;i<3;i++){ vec2 q=l-vec2(84.0+130.0*float(i),280.0); float r=length(q); if(r>38.0&&r<66.0) RING(c,q,52.0,20.0,uX[20+i],1.6,5.0,i==2?KR:KW); }
    float i2=clamp(floor((l.x-34.0)/10.0+0.5),0.0,36.0); float tt=td-(36.0-i2)*0.2; float x=34.0+i2*10.0;
    if(l.y>425.0&&l.y<480.0){ float v=max(0.0,40.0+38.0*DN(70.0,tt))/80.0; DOT(c,l,vec2(x,472.0-v*40.0),i2>35.5?4.0:2.8,i2>35.5?KR:KW); }
    if(l.y>515.0&&l.y<570.0){ float v=max(0.0,12.0+11.0*DN(71.0,tt))/80.0; DOT(c,l,vec2(x,562.0-v*40.0),i2>35.5?4.0:2.8,i2>35.5?KR:KG); }
  }
  else if(k<7.5){ // Prozesse: zehn Punktbalken
    for(int i=0;i<10;i++){ float y=218.0+46.0*float(i); if(abs(l.y-y)<8.0) BAR(c,l,40.0,y,12.0,30.0,uX[32+i],1.4,4.2,KW); }
  }
  else if(k<8.5){ // Performance: dot curve with a red head, split CPU/GPU/rest, weekly columns
    float i2=clamp(floor((l.x-34.0)/10.0+0.5),0.0,36.0); float tt=td-(36.0-i2)*0.2;
    if(l.y>205.0&&l.y<345.0){ float v=clamp(0.42+0.22*DN(40.0,tt*0.6)+0.10*DN(3.0,tt),0.0,1.0); DOT(c,l,vec2(34.0+i2*10.0,335.0-v*110.0),i2>35.5?5.0:3.0,i2>35.5?KR:KW); }
    if(abs(l.y-420.0)<8.0){ float i=clamp(floor((l.x-40.0)/12.0+0.5),0.0,29.0); vec2 o=vec2(40.0+i*12.0,420.0); float tot=uX[23]+uX[24]+uX[25]+0.001; DOT(c,l,o,4.2,KM); DOT(c,l,o,4.2*clamp((uX[23]+uX[24])/tot*30.0-i,0.0,1.0),KG); DOT(c,l,o,4.2*clamp(uX[23]/tot*30.0-i,0.0,1.0),KW); }
    if(l.y>530.0&&l.y<630.0){ for(int i=0;i<7;i++){ float x=70.0+48.0*float(i); if(abs(l.x-x)<8.0){ float v=i==0?0.59:(i==1?0.75:(i==2?0.5:(i==3?0.875:(i==4?0.69:(i==5?0.97:0.53))))); float j=clamp(floor((620.0-l.y)/14.0+0.5),0.0,5.0); vec2 o=vec2(x,620.0-j*14.0); DOT(c,l,o,1.5,KD); DOT(c,l,o,4.6*clamp(v*6.0-j,0.0,1.0),KW); } } }
  }
  else if(k<9.5){ // System: "A" as a dot matrix, a size wave runs through
    if(l.y>66.0&&l.y<316.0&&l.x>110.0&&l.x<318.0){ vec2 g=clamp(floor((l-vec2(126.0,81.0))/22.0+0.5),vec2(0.0),vec2(8.0,10.0)); vec2 o=vec2(126.0,81.0)+g*22.0;
      float rw=g.y<0.5?16.0:(g.y<2.5?40.0:(g.y<4.5?68.0:(g.y<5.5?130.0:(g.y<6.5?254.0:(g.y<7.5?130.0:257.0))))); float bit=mod(floor(rw/pow(2.0,8.0-g.x)+0.001),2.0);
      DOT(c,l,o,1.6,KD); if(bit>0.5) DOT(c,l,o,6.2+1.2*sin(uPh[9]*1.2-(g.x+g.y)*0.5),KW); }
  }
  else if(k<10.5){ // Notes: dotted lines, a light dot wanders
    float ln=floor((l.y-179.0)/22.0+0.5); float y=179.0+ln*22.0; if(ln>=0.0&&ln<25.5&&l.x>22.0&&l.x<406.0){ float i=floor((l.x-26.0)/9.0+0.5); DOT(c,l,vec2(26.0+i*9.0,y),1.0,KM);
      float fr=fract(uPh[10]*0.05+ln*0.37); if(mod(ln,5.0)<0.5) DOT(c,l,vec2(26.0+fr*378.0,y),2.6*sin(3.14159*fr),KW); }
  }
  else if(k<11.5){ // Power: dot ring around every key, an arc of light runs around (off = red)
    for(int i=0;i<6;i++){ vec2 o=vec2(117.0+194.0*mod(float(i),2.0),200.0+150.0*floor(float(i)*0.5)); vec2 q=l-o; float r=length(q); if(r>58.0&&r<74.0){ float a=mod(atan(q.x,-q.y),6.28318); float j=mod(floor(a/6.28318*30.0+0.5),30.0); float an=j*6.28318/30.0; vec2 d=vec2(sin(an),-cos(an))*66.0;
        float da=abs(mod(an-uPh[11]*(0.5+0.1*float(i))+3.14159,6.28318)-3.14159); DOT(c,q,d,1.5,KD); DOT(c,q,d,4.0*clamp(1.0-da/0.9,0.0,1.0),i==0?KR:KW); } }
  }
  else if(k<12.5){ // Switches: two dot sliders (brightness, volume)
    if(abs(l.y-478.0)<8.0) BAR(c,l,40.0,478.0,12.0,30.0,uX[30],1.5,4.4,KW); if(abs(l.y-578.0)<8.0) BAR(c,l,40.0,578.0,12.0,30.0,uX[31],1.5,4.4,KW);
  }
  else { // Updates: twelve dots in a ring (one per package), a light dot runs around
    vec2 q=l-vec2(214.0,180.0); float r=length(q); if(r>132.0&&r<168.0){ float a=mod(atan(q.x,-q.y),6.28318); float j=mod(floor(a/6.28318*12.0+0.5),12.0); float an=j*0.5236; vec2 d=vec2(sin(an),-cos(an))*150.0;
      float da=abs(mod(an-uPh[13]*0.5+3.14159,6.28318)-3.14159); DOT(c,q,d,6.0,KG); DOT(c,q,d,9.0*clamp(1.0-da/0.8,0.0,1.0),KW); }
  }
  return c;
}
bool dash(vec2 p,float t,inout vec3 c){
  float k=-1.0; vec2 o=vec2(0.0); vec2 sz=vec2(1.0);
  if(p.x>684.0&&p.x<1060.0&&p.y>124.0&&p.y<398.0){ k=0.0; o=vec2(684.0,124.0); sz=vec2(376.0,274.0); }
  if(p.x>1500.0&&p.x<1876.0&&p.y>288.0&&p.y<398.0){ k=1.0; o=vec2(1500.0,288.0); sz=vec2(376.0,110.0); }
  if(p.x>1092.0&&p.x<1264.0&&p.y>124.0&&p.y<234.0){ k=2.0; o=vec2(1092.0,124.0); sz=vec2(172.0,110.0); }
  if(p.x>1296.0&&p.x<1468.0&&p.y>124.0&&p.y<234.0){ k=3.0; o=vec2(1296.0,124.0); sz=vec2(172.0,110.0); }
  if(p.x>888.0&&p.x<1264.0&&p.y>452.0&&p.y<562.0){ k=4.0; o=vec2(888.0,452.0); sz=vec2(376.0,110.0); }
  if(p.x>1500.0&&p.x<1876.0&&p.y>124.0&&p.y<234.0){ k=5.0; o=vec2(1500.0,124.0); sz=vec2(376.0,110.0); }
  if(p.x>1296.0&&p.x<1468.0&&p.y>288.0&&p.y<398.0){ k=6.0; o=vec2(1296.0,288.0); sz=vec2(172.0,110.0); }
  if(p.x>684.0&&p.x<856.0&&p.y>452.0&&p.y<726.0){ k=7.0; o=vec2(684.0,452.0); sz=vec2(172.0,274.0); }
  if(p.x>1092.0&&p.x<1264.0&&p.y>288.0&&p.y<398.0){ k=8.0; o=vec2(1092.0,288.0); sz=vec2(172.0,110.0); }
  if(p.x>1296.0&&p.x<1468.0&&p.y>452.0&&p.y<726.0){ k=9.0; o=vec2(1296.0,452.0); sz=vec2(172.0,274.0); }
  if(p.x>888.0&&p.x<1264.0&&p.y>616.0&&p.y<726.0){ k=10.0; o=vec2(888.0,616.0); sz=vec2(376.0,110.0); }
  if(p.x>1500.0&&p.x<1876.0&&p.y>452.0&&p.y<562.0){ k=11.0; o=vec2(1500.0,452.0); sz=vec2(376.0,110.0); }
  if(p.x>1500.0&&p.x<1672.0&&p.y>616.0&&p.y<726.0){ k=12.0; o=vec2(1500.0,616.0); sz=vec2(172.0,110.0); }
  if(p.x>1704.0&&p.x<1876.0&&p.y>616.0&&p.y<726.0){ k=13.0; o=vec2(1704.0,616.0); sz=vec2(172.0,110.0); }
  if(k<-0.5) return false;
  SZS=1.0; c=pat(k,p-o,sz,t,uZ.xy-o); return true;
}
void main(){
  vec2 p=P(); vec3 c=vec3(0.0); float t=uT;
  if(uK>0.5){
    if(uWk>-0.5&&gl_FragCoord.x>-1.0){ vec2 q=P(); if(q.x>40.0&&q.x<468.0&&q.y>204.0&&q.y<956.0){ SZS=1.0; gl_FragColor=vec4(pat(uWk,q-vec2(40.0,204.0),vec2(428.0,752.0),uT,uZw),1.0); return; } }
    if(uM.w<0.5){ vec3 dc=vec3(0.0); if(dash(P(),uT,dc)){ gl_FragColor=vec4(dc,1.0); return; } }
    vec2 ce=floor(p/9.0); vec2 cf=p-ce*9.0-4.5;
    if(length(cf)<1.7){
      c=C(12.0,12.0,12.0);
      float dg=mod(ce.x+ce.y-t*12.0,46.0);
      float wv=abs(ce.y-(60.0+38.0*sin(ce.x*0.045-t*0.8)));
      if(dg<2.0 || mod(wv,24.0)<1.0) c=C(34.0,34.0,34.0);
      float hh=H(ce);
      if(hh>0.996 && fract(t*0.4+hh*7.0)<0.35) c=C(72.0,10.0,12.0);
    }
  }
  gl_FragColor=vec4(c,1.0);
}`;
const FX_FX = `void main(){
  vec2 p=P(); vec4 o=vec4(0.0); float k=uK; float t=uT;
  float f=FEIN(4.0); vec2 q=p-4.0*floor(p/4.0)-2.0; float m=step(1.45,length(q));
  auf(o,vec3(0.0),mix(0.55,m,f)*0.14*k);
  float s=floor(t*20.0); float gr=H(gl_FragCoord.xy+vec2(s*13.0,s*7.0));
  auf(o,gr>0.5?vec3(1.0):vec3(0.0),abs(gr-0.5)*0.05*k);
  float st=floor(t*6.0); float row=floor(p.y/4.0);
  if(H(vec2(row,st))>0.9975){ float x0=H(vec2(row,st+1.0))*2560.0; if(p.x>x0 && p.x<x0+120.0+H(vec2(row,st+2.0))*300.0 && length(q)<1.45) auf(o,C(215.0,25.0,33.0),0.35*k); }
  gl_FragColor=o;
}`;
const FX_BASE = FXGL.hex("#000000");
const DSK = { "seg": "dot", "ring": "dot", "shape": "round", "deco": "nothing", "name": "nothing", "fanBl": 3, "edge": [524, 2035], "ws": 1, "lw": { "cpu": 21.6, "ram": 21.6, "temp": 72, "gpu": 21.6, "fan": 43.2, "net": 57.6, "disk": 57.6, "proc": 57.6, "power": 57.6, "sys": 43.2, "note": 50.4, "energy": 50.4, "sw": 57.6, "upd": 50.4 }, "cw": 7.2, "c": { "acc": "#f2f2f2", "acc2": "#9a9a9a", "warn": "#d71921", "hi": "#ffffff", "tx": "#d0d0d0", "dim": "#8a8a8a", "off": "#2a2a2a", "mid": "#5a5a5a", "line": "#222222", "line2": "#2a2a2a", "sel": "#262626", "btn": "#141414", "edge": "#1c1c1c", "htx": "#bdbdbd", "hon": "#ffffff", "hbar": "#262626", "sc": "#3a3a3a" }, "f": { "lab": "700 11px 'Space Grotesk', monospace", "hf": "700 11px 'Space Grotesk', monospace", "txt": "400 11px 'Space Grotesk', monospace", "n14": "900 14px Doto, monospace", "n22": "900 22px Doto, monospace" }, "ohneLauf": {}, "wv": { "cpu": -16, "ram": -3.5, "temp": 27, "gpu": 15.5, "fan": 13, "net": 9.5, "disk": 15.5, "proc": 34, "power": 9.5, "sys": 5.5, "note": -5, "energy": 25.5, "sw": 1.5, "upd": 25.5 } };
const DW_RECT = { "cpu": [674, 92, 396, 316], "ram": [1490, 256, 396, 152], "temp": [1082, 92, 192, 152], "gpu": [1286, 92, 192, 152], "fan": [878, 420, 396, 152], "net": [1490, 92, 396, 152], "disk": [1286, 256, 192, 152], "proc": [674, 420, 192, 316], "power": [1082, 256, 192, 152], "sys": [1286, 420, 192, 316], "note": [878, 584, 396, 152], "energy": [1490, 420, 396, 152], "sw": [1490, 584, 192, 152], "upd": [1694, 584, 192, 152], "kal": [64, 92, 192, 152], "weck": [268, 92, 192, 152], "timer": [64, 256, 192, 152], "welt": [268, 256, 192, 152], "todo": [64, 420, 192, 152], "clip": [268, 420, 192, 152], "shot": [64, 584, 192, 152], "farbe": [268, 584, 192, 152], "wlan": [2100, 92, 192, 152], "bt": [2304, 92, 192, 152], "ping": [2100, 256, 192, 152], "dl": [2304, 256, 192, 152], "akku": [2100, 420, 192, 152], "lw": [2304, 420, 192, 152], "dienst": [2100, 584, 192, 152], "mel": [2304, 584, 192, 152] };
const DW_LED = { "cpu": "M368 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "ram": "M374 138a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "temp": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "gpu": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "fan": "M368 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "net": "M368 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "disk": "M170 138a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "proc": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "power": "M170 138a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "sys": "M170 302a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "note": "M368 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "energy": "M368 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "sw": "M170 138a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "upd": "M170 138a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "kal": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "weck": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "timer": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "welt": "M170 138a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "todo": "M170 138a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "clip": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "shot": "M170 138a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "farbe": "M170 138a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "wlan": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "bt": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "ping": "M170 138a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "dl": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "akku": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "lw": "M170 138a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "dienst": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "mel": "M164 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z" };
const DW_BOX = {};
const DW_ORDER = ["cpu", "ram", "temp", "gpu", "fan", "net", "disk", "proc", "power", "sys", "note", "energy", "sw", "upd", "kal", "weck", "timer", "welt", "todo", "clip", "shot", "farbe", "wlan", "bt", "ping", "dl", "akku", "lw", "dienst", "mel"];
const DW_NAME = { "cpu": "CPU", "ram": "RAM", "temp": "TEMPERATUR", "gpu": "GPU", "fan": "L\xDCFTER", "net": "NETZWERK", "disk": "SPEICHER", "proc": "PROZESSE", "power": "LEISTUNG", "sys": "SYSTEM", "note": "NOTIZEN", "energy": "ENERGIE", "sw": "SCHALTER", "upd": "UPDATES", "kal": "KALENDER", "weck": "WECKER", "timer": "TIMER", "welt": "WELTUHR", "todo": "AUFGABEN", "clip": "ABLAGE", "shot": "AUFNAHME", "farbe": "FARBE", "wlan": "WLAN", "bt": "BLUETOOTH", "ping": "PING", "dl": "DOWNLOADS", "akku": "AKKU", "lw": "LAUFWERKE", "dienst": "DIENSTE", "mel": "MITTEILUNGEN" };
const DW_SUB = { cpu: "PROZESSOR MIT 16 THREADS", ram: "ARBEITSSPEICHER", temp: "ALLE SENSOREN", gpu: "GRAFIKKARTE", fan: "K\xDCHLUNG", net: "WLAN0 IST VERBUNDEN", disk: "LAUFWERKE, EIN- UND AUSGABE", proc: "LAUFENDE PROZESSE", power: "LEISTUNGSAUFNAHME", sys: "SYSTEMINFORMATIONEN", note: "DREI NOTIZEN", energy: "HERUNTERFAHREN, NEUSTART, SPERREN", sw: "SCHALTER UND REGLER", upd: "PACMAN UND AUR", kal: "MONAT UND TERMINE", weck: "WECKZEITEN UND SCHLUMMERN", timer: "FOKUS UND PAUSEN", welt: "UHRZEIT IN ANDEREN ST\xC4DTEN", todo: "LISTE F\xDCR HEUTE", clip: "VERLAUF DER ZWISCHENABLAGE", shot: "BILDSCHIRMFOTO UND VIDEO", farbe: "FARBW\xC4HLER DER PALETTE", wlan: "NETZE UND VPN", bt: "GER\xC4TE UND SUCHE", ping: "LATENZ ZU DREI ZIELEN", dl: "LAUFENDE \xDCBERTRAGUNGEN", akku: "LADUNG UND ENERGIEPROFIL", lw: "PARTITIONEN UND WECHSELMEDIEN", dienst: "SYSTEMD UND JOURNAL", mel: "BENACHRICHTIGUNGEN" };
const DN = (i, t) => Math.sin(t * 0.7 + i * 1.3) * 0.5 + Math.sin(t * 1.9 + i * 2.7) * 0.3 + Math.sin(t * 0.23 + i) * 0.2;
const dcl = (v, a, b) => Math.max(a, Math.min(b, v));
let DRV = 1;
const DW_PH = [0.34, 0.7];
const IQ_HW = 784, IQ_H = 950;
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
const TB = { act: "#f2f2f2", actfg: "#000000", actbd: "#f2f2f2", bg: "#161616", fg: "#bdbdbd", bd: "#161616" };
const TVC = { "tog": ["#8a8a8a", "#ff5a4f"], "q": { "fg": ["#d0d0d0", "#000000"], "bg": ["transparent", "#ffffff"], "sub": ["#8a8a8a", "#d71921"], "mk": ["", "\u25CF", "\u275A\u275A"] }, "qn": 8, "bins": 56, "viz": [{ "kind": "dots", "x": 30, "y": 176, "w": 700, "h": 140, "n": 56, "rows": 10, "gap": 4, "peak": true, "off": true }], "ring": { "r": 118 }, "tc": [[99, "#ffffff"]], "hours": { "mode": "chart", "x": 24, "y": 80, "w": 602, "h": 200, "fg": ["#8a8a8a", "#ff5a4f", "#000000"], "bg": ["transparent", "transparent", "#ffffff"] }, "days": { "fg": ["#d0d0d0", "#000000"], "bg": ["#000000", "#ffffff"], "sub": ["#8a8a8a", "#5a5a5a"] }, "sun": { "x": 40, "y": 310, "w": 440, "h": 70 }, "au": { "cava": { "x": 432, "y": 50, "w": 752, "h": 140, "n": 56, "gap": 4, "kind": "dots", "rows": 12 }, "grad": ["tvaNothb", "tvaNothm"], "chip": { "fg": ["#d0d0d0", "#000000"], "bg": ["transparent", "#ffffff"], "bd": ["#5a5a5a", "#ffffff"] }, "row": { "fg": ["#d0d0d0", "#000000"], "bg": ["transparent", "#ffffff"], "bd": ["#5a5a5a", "#ffffff"], "sub": ["#8a8a8a", "#ffffff"], "dot": "#d71921" }, "pre": { "fg": ["#d0d0d0", "#000000"], "bg": ["transparent", "#ffffff"], "bd": ["#5a5a5a", "#ffffff"], "sub": ["#8a8a8a", "#5a5a5a"], "cc": ["#8a8a8a", "#d71921"], "mw": 96, "mh": 20 }, "eq": { "x": 852, "y": 380, "w": 324, "h": 64 }, "meter": { "n": 24, "c": ["#2a2a2a", "#f2f2f2", "#f2f2f2", "#d71921"] }, "sw": { "bg": ["transparent", "#ffffff"], "on": "24px", "off": "2px", "knob": ["#d0d0d0", "#000000"] }, "talk": ["#000000", "#d71921", "#d0d0d0", "#ffffff"], "warn": "#ff5a4f", "tx": "#d0d0d0", "dim": "#8a8a8a", "hi": "#ffffff", "acc": "#ffffff", "track": "#2a2a2a", "fill": "#ffffff" }, "ga": { "ft": { "x": 26, "y": 262, "w": 340, "h": 110, "bars": 34 }, "row": { "fg": ["#d0d0d0", "#ffffff"], "bg": ["transparent", "#ffffff"], "bd": ["#5a5a5a", "#ffffff"], "sub": ["#d0d0d0", "#000000"], "dot": "#d71921" }, "pad": { "fill": "#ffffff", "low": "#d71921", "ch": "#f2f2f2", "off": "#2a2a2a", "fg": ["#8a8a8a", "#ffffff"] }, "sw": { "bg": ["transparent", "#ffffff"], "on": "24px", "off": "2px", "knob": ["#d0d0d0", "#000000"] }, "chip": { "fg": ["#d0d0d0", "#000000"], "bg": ["transparent", "#ffffff"], "bd": ["#5a5a5a", "#ffffff"] }, "acc": "#ffffff", "dim": "#8a8a8a", "spike": "#d71921", "bar": "#ffffff" } };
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
    this.dist = 0;
    this.lt = 0;
    this.wState = 0;
    this.wT = 9;
    this.drops = [];
    this.dayOff = 0;
    this.dayShow = 0;
    this.cal = -1;
    this.dateDots = [];
    this.steps = 8420;
    this.goal = -1;
    this.level = 0.54;
    this.batDots = [];
    this.slosh = -1;
    this.cols = Array.from({ length: 9 }, () => ({ y: rnd(-6, 16), sp: rnd(4, 9), dir: 1, len: Math.floor(rnd(2, 5)) }));
    this.formN = -1;
    this.tg = { wifi: { on: true, t: 9 }, bt: { on: true, t: 9 }, moon: { on: false, t: 9 } };
    this.hold = 0;
    this.shut = -1;
    this.secA = 0;
    this.rewind = -1;
    this.glyphA = -0.6;
    this.ring = -1;
    this.barLevel = 6;
    this.barHop = 9;
    this.barFrom = 6;
    this.lLr1 = 31;
    this.lLr2 = 19;
    this.shutter = -1;
    this.lRo = [0, 0];
    this.flashT = -1;
    this.playing = true;
    this.eq = new Array(23).fill(2);
    this.playT = 9;
    this.track = 0;
    this.slide = null;
    this.big = null;
    this.morph = -1;
    this.samples = Array.from({ length: 33 }, (_, i) => 0.45 + 0.25 * Math.sin(i * 0.5) + rnd(-0.05, 0.05));
    this.sampleT = 0;
    this.stress = -1;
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
      const S = (i) => T.sp[Math.min(NB - 1, Math.floor(i * NB / v.n))], Pk = (i) => T.pk[Math.min(NB - 1, Math.floor(i * NB / v.n))];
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
            const u = i / v.n, e = Math.sin(Math.PI * u), amp = (0.15 + S(i % v.n)) * v.h / 2 * T.wa;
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
      const S = C.segs, k = Math.round(f * S.n);
      o.tvSegs = Array.from({ length: S.n }, (_, i) => ({ c: i < k ? S.c[1] : S.c[0] }));
      const kv = Math.round(T.vol * S.v);
      o.tvVSegs = Array.from({ length: S.v }, (_, i) => ({ c: i < kv ? S.c[1] : S.c[0] }));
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
      const S = C.sun, u = tvCl(sf, 0, 1), sp = (v) => [S.x + S.w * v, S.y + S.h - S.h * Math.sin(Math.PI * v)];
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
          const g = h / 24 * 2 * Math.PI + Math.PI / 2, rr = HC.rt + (x.t - tmin) / Math.max(1, tmax - tmin) * HC.tl;
          return [HC.cx + rr * Math.cos(g), HC.cy + rr * Math.sin(g)];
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
    o.tvVolN = String(Math.round(T.vol * 100)).padStart(2, "0");
    if (o.tvQ) o.tvQ.forEach((q) => {
      q.mu = q.on ? "#5a5a5a" : "#8a8a8a";
    });
    o.tvTempD = (Math.round(H.t) < 10 && Math.round(H.t) >= 0 ? "0" : "") + Math.round(H.t) + "\xB0";
    if (!o.tvHours) return;
    const X0 = 24, Y0 = 266, CW = 26.2, RW = 10, ROWS = 12;
    let on = "", off = "", rn = "";
    o.tvHours.forEach((h, i) => {
      const lit = Math.max(1, Math.round(2 + h.tn * (ROWS - 3))), x = X0 + i * 602 / 23, rr = Math.round(h.rn / 25);
      for (let r = 0; r < ROWS; r++) {
        const y = Y0 - r * 16, s = "M" + tvF(x) + " " + tvF(y) + "h0";
        if (r < lit) on += s;
        else off += s;
      }
      for (let r = 0; r < rr; r++) rn += "M" + tvF(x) + " " + tvF(Y0 + 30 + r * 10) + "h0";
    });
    o.tvHOn = on;
    o.tvHOff = off;
    o.tvHRn = rn;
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
    const S = (x, y, wd, h, l) => W.sec.push([x, y, wd, h, l]), o = W.o;
    if (k === "kal") {
      const cal = this.wgCal(), sd = new Date(cal.y, cal.m, w.sel), ev = this.wgEv(cal.y, cal.m, w.sel);
      o.wgBig = WG_WD[sd.getDay()] + " " + w.sel + ". " + WG_MON[cal.m];
      o.wgSub = (ev.length ? ev.length + (ev.length > 1 ? " Termine" : " Termin") : "Keine Termine") + " \xB7 KW " + wgKW(sd);
      S(10, 160, 410, 330, WG_MON[cal.m].toUpperCase() + " " + cal.y);
      ["MO", "DI", "MI", "DO", "FR", "SA", "SO"].forEach((d, i) => R(22 + i * 56, 178, 54, d, "center", c.dim, F.lab));
      cal.cells.forEach((q, i) => {
        const x = 22 + i % 7 * 56, y = 198 + Math.floor(i / 7) * 46, td = q.cur && q.d === cal.today, se = q.cur && q.d === w.sel;
        this.wgB(L, x, y, 52, 40, String(q.d), H.day[i], q.d + ". " + (q.cur ? WG_MON[cal.m] : "other month"), void 0, { bg: td ? c.sel : "transparent", bd: se ? c.acc : td ? c.line2 : "transparent", fg: td || se ? c.hi : q.cur ? c.tx : c.dim });
        if (q.cur && this.wgEv(cal.y, cal.m, q.d).length) W.C += dCirc(x + 26, y + 33, 2);
      });
      this.wgB(L, 10, 506, 130, 34, "\u2039 MONAT", H.mon[0], "Previous month");
      this.wgB(L, 150, 506, 130, 34, "HEUTE", H.heute, "Go to today");
      this.wgB(L, 290, 506, 130, 34, "MONAT \u203A", H.mon[1], "Next month");
      S(10, 566, 410, 210, "TERMINE");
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
      S(10, 160, 410, 270, "WECKZEITEN");
      WG_ALARM.forEach((a, i) => {
        const y = 180 + i * 60, on = w.al[i];
        R(24, y + 6, 100, a[0], "left", on ? c.hi : c.dim, F.n14);
        R(24, y + 26, 200, a[1] + (i === nx.i ? " \xB7 als N\xE4chstes" : ""), "left", i === nx.i ? c.acc : c.dim);
        this.wgB(L, 320, y + 6, 90, 34, on ? "AN" : "AUS", H.al[i], "Wecker " + a[0], on);
        if (i < 3) W.G += "M24 " + (y + 54.5) + "H406";
      });
      S(10, 452, 410, 120, "SCHLUMMERN");
      ["5 MIN", "9 MIN", "15 MIN"].forEach((l, i) => this.wgB(L, 22 + i * 132, 478, 122, 36, l, H.snz[i], "Schlummern " + l, w.snz === i));
      R(24, 530, 380, "Sound: sunrise \xB7 gets louder over 60 s", "left", c.dim);
      S(10, 594, 410, 182, "WOCHE");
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
      S(10, 160, 410, 330, "PHASE");
      if (tm.ph) W.D += r[0];
      else W.C += r[0];
      W.A += r[1];
      R(115, 300, 200, tm.ph ? "Pause" : "Fokus", "center", tm.ph ? c.acc2 : c.acc, F.n14);
      R(115, 324, 200, WG_PRE[tm.pre][0] + " / " + WG_PRE[tm.pre][1] + " min", "center", c.dim);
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
        R(60, y + 20, 340, WG_TODO[i], "left", on ? c.dim : c.tx);
      });
      this.wgB(L, 10, 660, 200, 36, w.hide ? "ALLE ZEIGEN" : "ERLEDIGTE AUSBLENDEN", H.hide, w.hide ? "Alle Aufgaben zeigen" : "Erledigte ausblenden", w.hide);
      this.wgB(L, 220, 660, 200, 36, w.todo.every((v) => v) ? "ALLE OFFEN" : "ALLE ABHAKEN", H.todoAll, "Alle Aufgaben umschalten");
    } else if (k === "clip") {
      const sel = w.clip >= 0 ? WG_CLIP[w.clip] : null, ok = sel && w.t - w.clipT < 1.5;
      o.wgBig = w.leer ? "LEER" : ok ? "KOPIERT" : WG_CLIP.length + " EINTR\xC4GE";
      o.wgSub = "Text, links and images";
      S(10, 160, 410, 476, "VERLAUF");
      if (w.leer) R(24, 186, 380, "The history is empty", "left", c.dim);
      else WG_CLIP.forEach((q, i) => {
        const y = 176 + i * 56;
        this.wgRow(L, 16, y, 398, 50, H.clip[i], "Kopieren: " + q[1], w.clip === i);
        R(28, y + 18, 60, q[0], "left", c.acc2, F.lab);
        R(90, y + 18, 310, w.clip === i && ok ? "kopiert \u2713" : q[1], "left", w.clip === i && ok ? c.acc : c.tx);
      });
      S(10, 656, 410, 70, "AUSGEW\xC4HLT");
      R(24, 682, 380, sel && !w.leer ? sel[1] : "Click an entry to copy it", "left", sel && !w.leer ? c.hi : c.dim);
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
        R(22 + i * 79, 716, 70, col.toUpperCase(), "center", c.dim, F.lab);
      });
    } else if (k === "wlan") {
      const n = WG_NET[w.net], con = w.t - w.netT < 1.2;
      o.wgBig = n[0];
      o.wgSub = con ? "verbinde \u2026" : n[1] + " \xB7 866 Mbit/s \xB7 \u2212" + (40 + (5 - n[2]) * 9) + " dBm";
      S(10, 160, 410, 330, "NETZE");
      WG_NET.forEach((q, i) => {
        const y = 176 + i * 62, b = wgBarsOn(q[2], 366, y + 14, 34, 24);
        this.wgRow(L, 16, y, 398, 56, H.net[i], "Connect to " + q[0], w.net === i);
        R(28, y + 12, 300, q[0] + (w.net === i ? con ? " \xB7 verbinde \u2026" : " \xB7 verbunden" : ""), "left", w.net === i ? c.hi : c.tx, F.lab);
        R(28, y + 32, 300, q[1] + " \xB7 " + q[3], "left", c.dim);
        W.C += b[0];
        W.A += b[1];
      });
      S(10, 510, 410, 130, "VPN");
      WG_VPN.forEach((v, i) => {
        R(24, 534 + i * 46, 260, v[1], "left", c.tx);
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
        R(24, y + 10, 220, d[0], "left", s ? c.tx : c.dim, F.lab);
        R(230, y + 33, 70, s && d[1] ? d[1] + " %" : s ? "no battery" : "getrennt", "right", c.dim);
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
      } else R(220, 660, 186, "Start a search to find devices", "left", c.dim);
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
        R(24, y + 10, 382, d[0], "left", x ? c.dim : c.tx, F.lab);
        pz ? W.B += bb[0] : W.C += bb[0];
        W.A += bb[1];
        R(24, y + 56, 200, x ? "abgebrochen" : pz ? "pausiert \xB7 " + Math.round(w.dlp[i] * 100) + " %" : PHF(d[1], 1) + " MB/s \xB7 " + Math.round(w.dlp[i] * 100) + " %", "left", c.dim);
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
      R(24, 674, 240, "Only charge to 80 %", "left", c.tx);
      this.wgB(L, 320, 666, 90, 32, w.chg ? "AN" : "AUS", H.chg, "Only charge to 80 percent", w.chg);
    } else if (k === "lw") {
      const d1 = WG_LW[1];
      o.wgBig = "/home " + Math.round(d1[2] * 100) + " %";
      o.wgSub = PHF(d1[2] * d1[3] / 1e3, 2) + " TB von " + d1[3] / 1e3 + " TB belegt";
      S(10, 160, 410, 460, "LAUFWERKE");
      WG_LW.forEach((d, i) => {
        const y = 176 + i * 110, m = w.mnt[i], bb = barH(24, y + 36, 382, 10, 30, m ? d[2] : 0), sz = (v) => v >= 1e3 ? PHF(v / 1e3, 2) + " TB" : Math.round(v) + " GB";
        R(24, y + 10, 200, d[0], "left", m ? c.tx : c.dim, F.lab);
        R(220, y + 10, 186, d[1], "right", c.dim);
        m && d[2] > 0.85 ? W.E += bb[0] : W.C += bb[0];
        W.A += bb[1];
        R(24, y + 58, 200, m ? sz(d[2] * d[3]) + " von " + sz(d[3]) : "ausgeh\xE4ngt", "left", c.dim);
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
        R(46, y + 8, 240, s[0], "left", a ? c.tx : c.dim, F.lab);
        R(46, y + 26, 240, s[1] + " \xB7 " + (a ? "l\xE4uft" : "gestoppt"), "left", c.dim);
        this.wgB(L, 320, y + 8, 90, 32, a ? "STOPP" : "START", H.svc[i], (a ? "Stoppen: " : "Starten: ") + s[0], a);
      });
      S(10, 550, 410, 226, "JOURNAL");
      const off = Math.floor(w.t / 2.2), n0 = /* @__PURE__ */ new Date();
      for (let j = 0; j < 7; j++) {
        const li = WG_LOG[(off + j) % WG_LOG.length], ts = new Date(n0 - (6 - j) * 23e3);
        R(24, 574 + j * 28, 382, wgHM(ts.getHours(), ts.getMinutes()) + "  " + li, "left", j === 6 ? c.hi : c.tx);
      }
    } else if (k === "mel") {
      const ids = [0, 1, 2, 3, 4, 5].filter((i) => w.mel[i]);
      o.wgBig = ids.length + (ids.length === 1 ? " MITTEILUNG" : " MITTEILUNGEN");
      o.wgSub = w.dnd ? "Do not disturb is on" : "Neueste zuerst";
      S(10, 160, 410, 470, "MITTEILUNGEN");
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
    if (this.on) this.dist += Math.hypot(x - this.mx, y - this.my);
    this.mx = x;
    this.my = y;
    this.on = true;
  }
  leave() {
    this.on = false;
  }
  hov(k) {
    return this.on && inBox(BOX[k], this.mx, this.my);
  }
  click(e) {
    if (this.iq.tg !== 1 || this.iq.x < 0.985) return;
    if ((this.tbTab || 0) === 0) {
      const q0 = this.local(e);
      if (q0[0] > 660 && q0[0] < 1900 && q0[1] > 84 && q0[1] < 760) return;
    }
    const [x, y] = this.local(e), H = (k) => inBox(BOX[k], x, y);
    if (H("weather")) {
      this.wState = (this.wState + 1) % 4;
      this.wT = 0;
    } else if (H("date")) {
      this.cal = 0;
    } else if (H("steps")) {
      this.goal = 0;
    } else if (H("battery")) {
      this.slosh = 0;
      this.batDots.forEach((d) => {
        d.vy = -rnd(90, 260);
      });
    } else if (H("matrix")) {
      this.formN = 0;
    } else if (H("wifi") || H("bt") || H("moon")) {
      const k = H("wifi") ? "wifi" : H("bt") ? "bt" : "moon";
      this.tg[k].on = !this.tg[k].on;
      this.tg[k].t = 0;
    } else if (H("power")) {
      this.shut = 0;
      this.hold = 0;
    } else if (H("rclock")) {
      this.rewind = 0;
    } else if (H("glyphRing")) {
      this.ring = 0;
    } else if (H("glyphBar")) {
      this.barFrom = this.barLevel;
      this.barLevel = clamp(Math.round((668 - y) / 14) + 1, 0, 6);
      this.barHop = 0;
    } else if (H("lensL")) {
      this.shutter = 0;
    } else if (H("lensR")) {
      this.flashT = 0;
    } else if (H("pause")) {
      this.playing = !this.playing;
      this.playT = 0;
    } else if (H("prev") || H("next")) {
      const d = H("next") ? 1 : -1;
      this.slide = { t: 0, dir: d, from: this.track };
      this.track = (this.track + d + TRACKS.length) % TRACKS.length;
    } else if (H("bigclock")) {
      this.morph = 0;
    } else if (H("system")) {
      this.stress = 0;
    }
  }
  tick(now) {
    const dt = Math.min(0.05, Math.max(1e-3, (now - this.prev) / 1e3));
    this.prev = now;
    this.t += dt;
    const t = this.t, mx = this.mx, my = this.my;
    this.wT += dt;
    if (this.wState >= 2) {
      if (Math.random() < dt * (this.wState === 2 ? 26 : 10)) this.drops.push({ x: rnd(570, 614), y: 86, vy: this.wState === 2 ? rnd(70, 95) : rnd(14, 22), ph: rnd(0, TAU) });
    }
    for (const d of this.drops) {
      d.y += d.vy * dt;
      if (this.wState === 3) d.x += Math.sin(t * 2 + d.ph) * 8 * dt;
    }
    this.drops = this.drops.filter((d) => d.y < 116 && this.wState >= 2);
    this.dayOff = this.hov("date") && this.cal < 0 ? Math.round((mx - 592) / 16) : 0;
    if (this.cal >= 0) {
      this.cal += dt;
      if (this.cal > 2.4) this.cal = -1;
    }
    const dk = 1 - Math.exp(-dt * 14), tg = this.dateTgt || [];
    if (!this.dateInit && tg.length) {
      this.dateInit = true;
      this.dateDots.forEach((d, i) => {
        if (tg[i]) {
          d.x = tg[i][0];
          d.y = tg[i][1];
          d.s = 1;
        }
      });
    }
    this.dateDots.forEach((d, i) => {
      const g = tg[i];
      if (g) {
        d.x += (g[0] - d.x) * dk;
        d.y += (g[1] - d.y) * dk;
        d.s += (1 - d.s) * dk;
        d.red = g[2];
      } else d.s += (0 - d.s) * dk;
    });
    this.steps = 8420 + this.dist / 9;
    if (this.goal >= 0) {
      this.goal += dt;
      if (this.goal > 1.5) this.goal = -1;
    }
    if (this.hov("battery")) this.level = Math.min(1, this.level + 0.025 * dt);
    if (this.slosh >= 0) {
      this.slosh += dt;
      if (this.slosh > 2.2) this.slosh = -1;
    }
    for (const d of this.batDots) {
      d.vy += 900 * dt;
      d.y += d.vy * dt;
      if (d.y > 0) {
        d.y = 0;
        d.vy = d.vy > 60 ? -d.vy * 0.35 : 0;
      }
    }
    const hm = this.hov("matrix"), hc = Math.round((mx - 1924) / 11);
    this.cols.forEach((c, i) => {
      const rev = hm && i === hc;
      c.y += c.sp * (rev ? -1.8 : 1) * dt;
      if (c.y - c.len > 17) {
        c.y = -rnd(1, 6);
        c.sp = rnd(4, 9);
      }
      if (c.y < -8) c.y = 17 + c.len;
    });
    if (this.formN >= 0) {
      this.formN += dt;
      if (this.formN > 2.2) this.formN = -1;
    }
    for (const k2 in this.tg) this.tg[k2].t += dt;
    if (this.hov("power") && this.shut < 0) {
      this.hold += dt;
      if (this.hold > 1.3) {
        this.shut = 0;
        this.hold = 0;
      }
    } else this.hold = Math.max(0, this.hold - dt * 3);
    if (this.shut >= 0) {
      this.shut += dt;
      if (this.shut > 2.2) this.shut = -1;
    }
    const sec = (/* @__PURE__ */ new Date()).getSeconds() + Date.now() % 1e3 / 1e3;
    let target = sec / 60 * TAU - Math.PI / 2;
    if (this.hov("rclock")) target = Math.atan2(my - 426, mx - 1967.5);
    if (this.rewind >= 0) {
      this.rewind += dt;
      this.secA = target - easeInOut(1 - this.rewind / 1.2) * TAU * 2;
      if (this.rewind > 1.2) this.rewind = -1;
    } else {
      const d = ((target - this.secA) % TAU + TAU * 1.5) % TAU - Math.PI;
      this.secA += d * (1 - Math.exp(-dt * (this.hov("rclock") ? 10 : 6)));
    }
    if (this.hov("glyphRing")) {
      const a = Math.atan2(my - 547.5, mx - 1967.5), d = ((a - this.glyphA) % TAU + TAU * 1.5) % TAU - Math.PI;
      this.glyphA += d * (1 - Math.exp(-dt * 9));
    }
    if (this.ring >= 0) {
      this.ring += dt;
      if (this.ring > 1.8) this.ring = -1;
    }
    this.barHop += dt;
    const dl = Math.hypot(mx - 625, my - 795), tr1 = this.on ? 22 + 16 * clamp(dl / 400, 0, 1) : 31, tr2 = this.on ? 12 + 12 * clamp(1 - dl / 400, 0, 1) : 19;
    this.lLr1 += (tr1 - this.lLr1) * (1 - Math.exp(-dt * 7));
    this.lLr2 += (tr2 - this.lLr2) * (1 - Math.exp(-dt * 7));
    if (this.shutter >= 0) {
      this.shutter += dt;
      if (this.shutter > 1) this.shutter = -1;
    }
    const ar = Math.atan2(my - 795, mx - 1935), drr = Math.hypot(mx - 1935, my - 795), k = this.on ? clamp(drr / 300, 0, 1) : 0;
    this.lRo[0] += (Math.cos(ar) * k - this.lRo[0]) * (1 - Math.exp(-dt * 8));
    this.lRo[1] += (Math.sin(ar) * k - this.lRo[1]) * (1 - Math.exp(-dt * 8));
    if (this.flashT >= 0) {
      this.flashT += dt;
      if (this.flashT > 0.5) this.flashT = -1;
    }
    this.playT += dt;
    const he = this.hov("eq");
    for (let i = 0; i < 23; i++) {
      let h = this.playing ? 2.2 + 1.6 * Math.sin(t * 5 + i * 0.9) + 1.3 * Math.sin(t * 8.3 + i * 2.1) + rnd(-0.4, 0.4) : 1;
      if (this.playing && he) h += 4 * Math.exp(-Math.pow((795 + 9 * i - mx) / 22, 2));
      h = clamp(h, 1, 6);
      this.eq[i] += (h - this.eq[i]) * (1 - Math.exp(-dt * 14));
    }
    if (this.slide) {
      this.slide.t += dt;
      if (this.slide.t > 0.5) this.slide = null;
    }
    const nowD = /* @__PURE__ */ new Date(), p2 = (n) => String(n).padStart(2, "0");
    const timeS = p2(nowD.getHours()) + p2(nowD.getMinutes()), dateS = p2(nowD.getDate()) + p2(nowD.getMonth() + 1);
    if (this.morph >= 0) {
      this.morph += dt;
      if (this.morph > 2.6) this.morph = -1;
    }
    const showS = this.morph >= 0 && this.morph < 1.9 ? dateS : timeS;
    const homes = [];
    for (let i = 0; i < 4; i++) homes.push(...glyphDots(showS[i], BIGX[i], BIGY, BIGP, BIGPY));
    if (!this.big) this.big = homes.map(([x, y]) => ({ x, y, vx: 0, vy: 0, hx: x, hy: y, s: 1 }));
    while (this.big.length < homes.length) {
      const [x, y] = homes[this.big.length];
      this.big.push({ x: 1280, y: 827, vx: 0, vy: 0, hx: x, hy: y, s: 0 });
    }
    this.big.forEach((d, i) => {
      if (i < homes.length) {
        d.hx = homes[i][0];
        d.hy = homes[i][1];
        d.ts = 1;
      } else {
        d.ts = 0;
      }
      let ax = (d.hx - d.x) * 90 - d.vx * 13, ay = (d.hy - d.y) * 90 - d.vy * 13;
      if (this.hov("bigclock")) {
        const dx = d.x - mx, dy = d.y - my, dd = Math.max(8, Math.hypot(dx, dy));
        if (dd < 70) {
          const f = 26e4 / (dd * dd);
          ax += dx / dd * f;
          ay += dy / dd * f;
        }
      }
      d.vx += ax * dt;
      d.vy += ay * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.s += (d.ts - d.s) * (1 - Math.exp(-dt * 10));
    });
    this.sampleT += dt * (this.stress >= 0 ? 6 : 1.2);
    while (this.sampleT > 1) {
      this.sampleT -= 1;
      this.samples.shift();
      this.samples.push(this.stress >= 0 ? rnd(0.75, 1) : clamp(this.samples[this.samples.length - 1] + rnd(-0.12, 0.12), 0.15, 0.8));
    }
    if (this.stress >= 0) {
      this.stress += dt;
      if (this.stress > 2.4) this.stress = -1;
    }
    this.setState({ v: this.state.v + 1 });
    this.raf = __requestAnimationFrame(this.tick);
  }
  renderVals() {
    var _a;
    const t = this.t, mx = this.mx, my = this.my;
    let dD = "", dG = "", dW = "", dR = "", scrub = "", off = "";
    const P = (c, x, y, r) => {
      const s2 = dot(x, y, r);
      if (c === "W") dW += s2;
      else if (c === "G") dG += s2;
      else if (c === "R") dR += s2;
      else dD += s2;
    };
    const w = WEATHER[this.wState], aM = Math.atan2(my - 74, mx - 592), hw = this.hov("weather");
    const cloudIn = this.wState === 0 ? 0 : easeOut(this.wT / 0.5), sunK = this.wState === 0 ? easeOut(this.wT / 0.5) : 1 - cloudIn * 0.6;
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * TAU - Math.PI / 2, reach = hw ? 9 * Math.max(0, Math.cos(a - aM)) : 0, r = 20 + 7 * sunK + reach;
      P("W", 592 + r * Math.cos(a), 74 + r * Math.sin(a), 2.6 * (0.4 + 0.6 * sunK));
    }
    for (const [dx, dy] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) P("W", 592 + dx * 6.25, 74 + dy * 6.25, 2.8);
    if (this.wState > 0) {
      const ox = 40 * (1 - cloudIn);
      for (const [cx, cy] of CLOUD) P(this.wState === 1 ? "G" : "W", 600 + cx + ox, 80 + cy, 3.1);
    }
    for (const d of this.drops) P(this.wState === 2 ? "W" : "G", d.x, d.y, this.wState === 2 ? 1.6 : 2);
    const hb = hw && my > 196 ? clamp(Math.round((mx - 560) / 16), 0, 4) : -1;
    w.bars.forEach((n, i) => {
      const x = 560 + 16 * i, nn = i === hb ? 5 : n;
      for (let r = 0; r < 5; r++) P(r < nn ? i === 2 || i === hb ? "W" : "G" : "D", x, 218 - r * 4.5, 1.6);
    });
    const wTemp = w.t + "\xB0", wLabel = w.label, wHL = hb >= 0 ? "DAY " + (hb + 1) + "  " + (w.t + w.bars[hb] - 3) + "\xB0" : w.hl;
    const today = /* @__PURE__ */ new Date(), shown = new Date(today.getTime() + this.dayOff * 864e5);
    const dStr = String(shown.getDate()).padStart(2, "0");
    const dHomes = glyphDots(dStr[0], 558.5, 283.75, 6.6, 6.67).concat(glyphDots(dStr[1], 598.5, 283.75, 6.6, 6.67));
    let calTargets = null;
    if (this.cal >= 0 && this.cal < 1.9) {
      const first = new Date(today.getFullYear(), today.getMonth(), 1).getDay(), days = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
      calTargets = [];
      for (let d = 1; d <= days; d++) {
        const i = first + d - 1;
        calTargets.push([549 + i % 7 * 14, 281 + Math.floor(i / 7) * 12, d === today.getDate()]);
      }
    }
    const tgt = calTargets || dHomes.map(([x, y]) => [x, y, false]);
    while (this.dateDots.length < Math.max(tgt.length, dHomes.length)) this.dateDots.push({ x: 592, y: 304, s: 0 });
    this.dateTgt = tgt;
    this.dateDots.forEach((d) => P(d.red ? "R" : "W", d.x, d.y, (calTargets ? 2.2 : 2.7) * d.s));
    const dWeek = calTargets ? today.toLocaleString("en", { month: "long" }).toUpperCase() : DAYS[shown.getDay()];
    const dMonth = calTargets ? String(today.getFullYear()) : shown.toLocaleString("en", { month: "long" }).toUpperCase();
    const prog = this.steps % 1e4 / 1e4, lit = Math.floor(prog * 32);
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * TAU - Math.PI / 2, x = 592 + 44 * Math.cos(a), y = 426.25 + 44 * Math.sin(a);
      if (this.goal >= 0) {
        const head = Math.floor(this.goal / 1.5 * 64) % 32, dd = (head - i + 32) % 32;
        P(dd < 4 ? "W" : "D", x, y, dd === 0 ? 4.2 : 3.4);
      } else P(i < lit ? "W" : "D", x, y, 3.4);
    }
    const steps = (this.steps / 1e3).toFixed(1).replace(".", ",");
    const rowsLit = Math.round(this.level * 13);
    if (this.batDots.length !== 52) this.batDots = Array.from({ length: 52 }, () => ({ y: 0, vy: 0 }));
    const pulse = this.hov("battery") ? Math.floor(t * 9) % (rowsLit + 3) : -1;
    for (let r = 0; r < 13; r++) for (let c = 0; c < 4; c++) {
      const d = this.batDots[r * 4 + c], x = 577 + 10 * c, y = 654 - 10 * r + d.y;
      if (r < rowsLit) P(r === pulse ? "R" : "W", x, y, 3.6);
      else P("D", x, 654 - 10 * r, 3.6);
    }
    const bat = Math.round(this.level * 100) + "%";
    for (let i = 0; i < 9; i++) for (let j = 0; j < 17; j++) {
      const x = 1924 + 11 * i, y = 29 + 11 * j;
      if (this.formN >= 0 && this.formN < 1.6) {
        const nr = Math.floor((j - 3) / 2), nc = Math.floor(i - 2);
        const inN = j >= 3 && j < 13 && i >= 2 && i < 7 && N_SHAPE[nr] && N_SHAPE[nr][nc] === "1";
        const reveal = (Math.abs(i - 4) + Math.abs(j - 8)) * 0.04;
        if (inN && this.formN > reveal) {
          P("W", x, y, 3.6);
          continue;
        }
      }
      const c = this.cols[i], d = (c.y - j) * c.dir;
      if (d >= 0 && d < 1 && !(this.formN >= 0 && this.formN < 1.6)) P("W", x, y, 3.8);
      else if (d >= 1 && d < c.len + 1 && !(this.formN >= 0 && this.formN < 1.6)) P("G", x, y, 2.8);
      else P("D", x, y, 1.1);
    }
    const tw = this.tg.wifi, tb = this.tg.bt, tm = this.tg.moon;
    const wifiBg = tw.on ? "#f2f2f2" : "#1e1e1e", wifiInk = tw.on ? "#111111" : "#8a8a8a";
    let wifiOn = "", wifiHot = "";
    const arcsShown = tw.on ? clamp(Math.floor(tw.t / 0.12) + 1, 0, 3) : 3;
    for (let i = 0; i < 3; i++) {
      if (i >= arcsShown) continue;
      const r = 4 + 4.2 * i, p = arc(1942, 284, r, -Math.PI * 0.78, -Math.PI * 0.22);
      if (this.hov("wifi") && tw.on && Math.floor(t * 5) % 3 === i) wifiHot += p;
      else wifiOn += p;
    }
    const wifiDot = dot(1942, 284, 1.9);
    const btBg = tb.on ? "#f2f2f2" : "#1e1e1e", btInk = tb.on ? "#111111" : "#8a8a8a";
    const btDash = tb.on ? f1(80 * (1 - easeOut(tb.t / 0.45))) : 0, btGhost = tb.on ? btBg : "#8a8a8a";
    let btOrbit = "";
    if (this.hov("bt")) for (let i = 0; i < 2; i++) {
      const a = t * 4 + i * Math.PI;
      btOrbit += dot(1994 + 15 * Math.cos(a), 278 + 15 * Math.sin(a), 1.6);
    }
    const moonBg = tm.on ? "#f2f2f2" : "#1e1e1e", moonInk = tm.on ? "#111111" : "#f2f2f2";
    const mp = bump(tm.t, 0.6), moonCy = 326;
    let moonZ = "";
    if (this.hov("moon")) for (let i = 0; i < 3; i++) {
      const u = (t * 0.9 + i / 3) % 1;
      moonZ += dot(1953 + u * 6, 322 - u * 14, 1.6 * (1 - u));
    }
    const powIcon = arc(1994, 331, 7.5, -Math.PI / 2 + 0.6, -Math.PI / 2 + TAU - 0.6) + "M1994 320.5 V329";
    const powRing = this.hold > 0 ? arc(1994, 330, 25, -Math.PI / 2, -Math.PI / 2 + Math.min(TAU - 1e-3, this.hold / 1.3 * TAU)) : "";
    const powR = this.shut >= 0 && this.shut < 0.25 ? f1(21.5 * (1 - this.shut / 0.25 * 0.7)) : 21.5;
    if (this.shut >= 0) {
      const u = this.shut;
      const order = [[541, 17, 101, 213], [541, 253, 101, 101], [540, 374, 104, 104], [541, 501, 101, 193], [726, 777, 336, 102], [1086, 777, 388, 102], [1498, 777, 337, 102], [1917, 501, 101, 192], [1915, 374, 105, 104], [1917, 17, 101, 213], [577, 747, 96, 96], [1887, 747, 96, 96]];
      order.forEach((b, i) => {
        const a = 0.15 + i * 0.03, back = 1.3 + i * 0.06;
        if (u > a && u < back) off += rect(b[0], b[1], b[2], b[3]);
      });
    }
    const now = /* @__PURE__ */ new Date(), p2 = (n) => String(n).padStart(2, "0");
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * TAU - Math.PI / 2;
      P(i % 5 === 0 ? "W" : "D", 1967.5 + 46 * Math.cos(a), 426 + 46 * Math.sin(a), i % 5 === 0 ? 2.5 : 1.2);
    }
    P("R", 1967.5 + 44 * Math.cos(this.secA), 426 + 44 * Math.sin(this.secA), 4.3);
    let cH = p2(now.getHours()), cM = p2(now.getMinutes());
    if (this.rewind >= 0) {
      const back = Math.floor((1 - this.rewind / 1.2) * 30);
      cM = p2((now.getMinutes() - back + 600) % 60);
    }
    let glyphArc = "";
    for (let s2 = 0; s2 < 7; s2++) {
      let lit2 = true;
      if (this.ring >= 0) {
        const pat = [0, 2, 4, 6, 1, 3, 5], step = Math.floor(this.ring / 0.12);
        lit2 = step % 7 === pat.indexOf(s2) || Math.floor(this.ring / 0.36) % 2 === 0 && s2 % 2 === 0;
      }
      if (!lit2) continue;
      const a0 = this.glyphA - 0.85 + s2 * 0.255, a1 = a0 + 0.2;
      glyphArc += arc(1967.5, 547.5, 29, a0, a1);
    }
    let glyphBarOn = "", glyphBarOff = "";
    const hbv = this.hov("glyphBar") ? clamp(Math.round((668 - my) / 14) + 1, 0, 6) : this.barLevel;
    for (let i = 0; i < 6; i++) {
      const y = 658 - 14 * i, p = rrect(1963.5, y, 8, 11, 4);
      if (i < hbv) glyphBarOn += p;
      else glyphBarOff += p;
    }
    const redY = 683 - 26 * bump(this.barHop, 0.4);
    P("R", 1967.5, redY, 4);
    let blades = "";
    if (this.shutter >= 0) {
      const u = this.shutter, close = u < 0.12 ? u / 0.12 : u < 0.2 ? 1 : u < 0.34 ? 1 - (u - 0.2) / 0.14 : 0;
      if (close > 0) for (let b = 0; b < 6; b++) {
        const a = b / 6 * TAU + close * 0.6, r0 = 33, ri = 33 * (1 - close);
        const p0 = [625 + r0 * Math.cos(a), 795 + r0 * Math.sin(a)], p1 = [625 + r0 * Math.cos(a + 1.15), 795 + r0 * Math.sin(a + 1.15)], p2b = [625 + ri * Math.cos(a + 0.9), 795 + ri * Math.sin(a + 0.9)];
        blades += "M" + f1(p0[0]) + " " + f1(p0[1]) + "L" + f1(p1[0]) + " " + f1(p1[1]) + "L" + f1(p2b[0]) + " " + f1(p2b[1]) + "Z";
      }
    }
    const recOn = this.shutter >= 0 && Math.floor(this.shutter / 0.15) % 2 === 0;
    let ticks = "";
    for (const [cx] of [[625], [1935]]) for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2;
      ticks += dot(cx + 46 * Math.cos(a), 795 + 46 * Math.sin(a), 2);
    }
    let flash = "";
    if (this.flashT >= 0) {
      const step = Math.floor(this.flashT / 0.07);
      if (step < 4) flash = "M" + (1935 - 36 - step * 7) + " 795a" + (36 + step * 7) + " " + (36 + step * 7) + " 0 1 0 " + 2 * (36 + step * 7) + " 0a" + (36 + step * 7) + " " + (36 + step * 7) + " 0 1 0 " + -2 * (36 + step * 7) + " 0";
    }
    for (let i = 0; i < 23; i++) {
      const h = Math.round(this.eq[i]);
      for (let r = 0; r < 6; r++) P(r < h ? "W" : "D", 795 + 9 * i, 841 - 8.8 * r, r < h ? 3.6 : 3.2);
    }
    const pu = this.playing ? 1 - easeOut(this.playT / 0.25) : easeOut(this.playT / 0.25);
    const mixQ = (A, B, u) => A.map((p, i) => [p[0] + (B[i][0] - p[0]) * u, p[1] + (B[i][1] - p[1]) * u]);
    const pzu = pu;
    const L = mixQ([[889, 861], [892, 861], [892, 871], [889, 871]], [[890, 859.5], [895.5, 862.7], [895.5, 869.3], [890, 872.5]], pzu);
    const Rr = mixQ([[896, 861], [899, 861], [899, 871], [896, 871]], [[895.5, 862.7], [901, 866], [901, 866], [895.5, 869.3]], pzu);
    const poly = (pts) => "M" + pts.map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z";
    const pIcon = poly(L) + poly(Rr);
    dR += dot(894, 866, 11);
    let titleX = 0, title = TRACKS[this.track];
    if (this.slide) {
      const u = easeInOut(this.slide.t / 0.5);
      titleX = f1(this.slide.dir * (1 - u) * 308);
    }
    for (const d of this.big || []) P("W", d.x, d.y, 3.6 * d.s);
    const colOn = Math.floor(t * 2) % 2 === 0 || this.morph >= 0 && this.morph < 1.9;
    if (this.morph >= 0 && this.morph < 1.9) P("R", 1280, 848, 3.8);
    else if (colOn) {
      P("R", 1280, 817, 3.8);
      P("R", 1280, 838, 3.8);
    }
    const s = now.getSeconds();
    for (let r = 0; r < 7; r++) {
      P(r < Math.floor(s / 10) + 1 ? "W" : "D", 1120, 858 - r * 10.4, r < Math.floor(s / 10) + 1 ? 2.6 : 1.3);
      P(r < Math.floor(s % 10 * 0.7) + 1 ? "W" : "D", 1440, 858 - r * 10.4, r < Math.floor(s % 10 * 0.7) + 1 ? 2.6 : 1.3);
    }
    const hs = this.hov("system") && my > 826;
    const si = hs ? clamp(Math.round((mx - 1516) / 9.1), 0, 32) : -1;
    this.samples.forEach((v, i) => {
      const x = 1516 + 9.1 * i - this.sampleT * 9.1, y = 862 - v * 30;
      if (x < 1512) return;
      P(i === si ? "R" : "W", x, y, i === si ? 4.2 : 3);
    });
    if (si >= 0) for (let k = 0; k < 9; k++) scrub += dot(1516 + 9.1 * si - this.sampleT * 9.1, 830 + k * 4.5, 1.1);
    for (let i = 0; i < 37; i++) P("D", 1512 + 9.1 * i, 872, 1.3);
    const lastV = this.samples[this.samples.length - 1];
    P("R", 1816, 862 - lastV * 30, this.stress >= 0 && Math.floor(t * 8) % 2 ? 0 : 4);
    const cur = si >= 0 ? this.samples[si] : lastV;
    const sCpu = Math.round(this.stress >= 0 ? 90 + cur * 9 : 26 + cur * 16) + "%", sTemp = Math.round(this.stress >= 0 ? 60 + cur * 22 : 52 + cur * 14) + "\xB0";
    const sRam = Math.round(36 + cur * 8) + "%", sBat = Math.round(this.level * 100) + "%";
    return __spreadProps(__spreadValues(__spreadValues(__spreadValues(__spreadValues({
      insel: (_a = this.props.insel) != null ? _a : true,
      fxBgRef: this.fxBgRef,
      fxFxRef: this.fxFxRef
    }, this.tbVals()), this.dashVals()), this.tvVals()), this.wgVals()), {
      move: this.move,
      leave: this.leave,
      click: this.click,
      dD,
      dG,
      dW,
      dR,
      scrub,
      off,
      wTemp,
      wLabel,
      wHL,
      dWeek,
      dMonth,
      steps,
      bat,
      wifiBg,
      wifiInk,
      wifiOn,
      wifiHot,
      wifiDot,
      btBg,
      btInk,
      btDash,
      btGhost,
      btOrbit,
      moonBg,
      moonInk,
      moonCx: f1(1946.5 + 13 * mp),
      moonCy,
      moonZ,
      powIcon,
      powRing,
      powR,
      cH,
      cM,
      glyphArc,
      glyphBarOn,
      glyphBarOff,
      lLr1: f1(this.lLr1),
      lLr2: f1(this.lLr2),
      blades,
      rec: recOn ? "REC" : "",
      recX: 650,
      lRx2: f1(1935 + this.lRo[0] * 5),
      lRy2: f1(795 + this.lRo[1] * 5),
      lRx3: f1(1935 + this.lRo[0] * 9),
      lRy3: f1(795 + this.lRo[1] * 9),
      flash,
      ticks,
      pauseIcon: pIcon,
      title,
      titleX,
      sCpu,
      sRam,
      sTemp,
      sBat,
      sCol: this.stress >= 0 ? "#d7191f" : "#e6e6e6"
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
