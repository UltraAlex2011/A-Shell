// Evaluate the design's CSS animations natively: easing (cubic-bezier, steps), transform lists,
// keyframes, timing (duration, delay, iteration, direction). Pure computation, no Qt easing
// (Easing.BezierSpline corrupts memory in Qt 6.11, see motion/Motion.qml).
.pragma library

var _cache = {};

function bezier(x1, y1, x2, y2) {
    function bx(t) { return ((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t * t + 3 * x1 * t; }
    function by(t) { return ((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t * t + 3 * y1 * t; }
    function dx(t) { return 3 * (1 - 3 * x2 + 3 * x1) * t * t + 2 * (3 * x2 - 6 * x1) * t + 3 * x1; }
    return function (p) {
        if (p <= 0) return 0;
        if (p >= 1) return 1;
        var t = p;
        for (var i = 0; i < 6; i++) {
            var e = bx(t) - p, d = dx(t);
            if (Math.abs(e) < 1e-5) return by(t);
            if (Math.abs(d) < 1e-6) break;
            t -= e / d;
        }
        var lo = 0, hi = 1;
        t = p;
        for (var j = 0; j < 30; j++) {
            var v = bx(t);
            if (Math.abs(v - p) < 1e-5) break;
            if (v < p) lo = t; else hi = t;
            t = (lo + hi) / 2;
        }
        return by(t);
    };
}

function easing(s) {
    if (!s || s === "linear") return null;
    if (_cache[s]) return _cache[s];
    var f = null, m;
    var named = { "ease": [0.25, 0.1, 0.25, 1], "ease-in": [0.42, 0, 1, 1], "ease-out": [0, 0, 0.58, 1], "ease-in-out": [0.42, 0, 0.58, 1] };
    if (named[s]) f = bezier.apply(null, named[s]);
    else if ((m = s.match(/^cubic-bezier\(([^)]*)\)$/))) f = bezier.apply(null, m[1].split(",").map(Number));
    else if ((m = s.match(/^steps\((\d+)(?:,\s*([\w-]+))?\)$/)) || s === "step-end" || s === "step-start") {
        var n = m ? +m[1] : 1, pos = m ? (m[2] || "end") : (s === "step-start" ? "start" : "end");
        f = function (p) {
            if (pos === "start" || pos === "jump-start") return Math.min(1, Math.ceil(p * n) / n);
            if (pos === "jump-both") return Math.min(1, (Math.floor(p * n) + 1) / (n + 1));
            if (pos === "jump-none") return n > 1 ? Math.min(1, Math.floor(p * n) / (n - 1)) : 1;
            return p >= 1 ? 1 : Math.floor(p * n) / n;
        };
    }
    _cache[s] = f;
    return f;
}

function _len(v, ref) {
    v = String(v).trim();
    if (v.endsWith("%")) return parseFloat(v) / 100 * ref;
    return parseFloat(v) || 0;
}
function _ang(v) {
    v = String(v).trim();
    var n = parseFloat(v) || 0;
    if (v.endsWith("turn")) return n * 360;
    if (v.endsWith("rad")) return n * 180 / Math.PI;
    return n;
}

// transform list -> {tx, ty, r, sx, sy} (only 2D functions, as used in the design)
function transform(s, w, h) {
    var o = { tx: 0, ty: 0, r: 0, sx: 1, sy: 1 };
    if (!s || s === "none") return o;
    var re = /(\w+)\(([^)]*)\)/g, m;
    while ((m = re.exec(s))) {
        var a = m[2].split(/,\s*|\s+/).filter(function (x) { return x.length; });
        switch (m[1]) {
        case "translate": o.tx += _len(a[0], w); o.ty += a.length > 1 ? _len(a[1], h) : 0; break;
        case "translateX": o.tx += _len(a[0], w); break;
        case "translateY": o.ty += _len(a[0], h); break;
        case "translate3d": o.tx += _len(a[0], w); o.ty += _len(a[1], h); break;
        case "rotate": case "rotateZ": o.r += _ang(a[0]); break;
        case "scale": o.sx *= +a[0]; o.sy *= a.length > 1 ? +a[1] : +a[0]; break;
        case "scaleX": o.sx *= +a[0]; break;
        case "scaleY": o.sy *= +a[0]; break;
        case "matrix": o.tx += +a[4]; o.ty += +a[5]; o.sx *= Math.hypot(+a[0], +a[1]); o.sy *= Math.hypot(+a[2], +a[3]); o.r += Math.atan2(+a[1], +a[0]) * 180 / Math.PI; break;
        }
    }
    return o;
}

// Keyframes vorbereiten: [{o: offset, e: easingFn, v: {opacity, tf, sdo}}]
function prepare(kf, w, h) {
    return kf.map(function (k) {
        var v = {};
        if (k.opacity !== undefined) v.opacity = +k.opacity;
        if (k.transform !== undefined) v.tf = transform(k.transform, w, h);
        if (k.strokeDashoffset !== undefined) v.sdo = parseFloat(k.strokeDashoffset) || 0;
        return { o: k.offset, e: easing(k.easing), v: v };
    });
}

function _mix(a, b, f) { return a + (b - a) * f; }

// values of the keyframes at progress p (0..1); if a property is missing, the base value applies
function sample(kfs, p, base) {
    var out = {};
    ["opacity", "tf", "sdo"].forEach(function (key) {
        var frames = kfs.filter(function (k) { return k.v[key] !== undefined; });
        if (!frames.length) return;
        var b = base[key];
        if (frames[0].o > 0) frames = [{ o: 0, e: frames[0].e, v: {} }].concat(frames);
        if (frames[frames.length - 1].o < 1) frames = frames.concat([{ o: 1, e: null, v: {} }]);
        var i = 0;
        while (i < frames.length - 2 && p > frames[i + 1].o) i++;
        var A = frames[i], B = frames[i + 1];
        var va = A.v[key] !== undefined ? A.v[key] : b, vb = B.v[key] !== undefined ? B.v[key] : b;
        var span = B.o - A.o, f = span > 0 ? (p - A.o) / span : 1;
        f = Math.max(0, Math.min(1, f));
        if (A.e) f = A.e(f);
        if (key === "tf") out.tf = { tx: _mix(va.tx, vb.tx, f), ty: _mix(va.ty, vb.ty, f), r: _mix(va.r, vb.r, f), sx: _mix(va.sx, vb.sx, f), sy: _mix(va.sy, vb.sy, f) };
        else out[key] = _mix(va, vb, f);
    });
    return out;
}

// progress of an animation at time t (ms) by CSS rules; null = not active right now
function progress(t, a) {
    var dur = a.dur || 1, local = t - (a.delay || 0);
    var iter = a.iter === null || a.iter === undefined || a.iter === "Infinity" ? Infinity : +a.iter;
    if (local < 0) return (a.fill === "backwards" || a.fill === "both") ? _dir(0, 0, a) : null;
    var n = local / dur;
    if (n >= iter) {
        if (!(a.fill === "forwards" || a.fill === "both")) return null;
        var last = iter - 1, frac = iter % 1 || 1;
        return _dir(frac, Math.floor(iter - 1e-9), a);
    }
    var k = Math.floor(n);
    return _dir(n - k, k, a);
}
function _dir(p, k, a) {
    var d = a.dir || "normal";
    if (d === "reverse") return 1 - p;
    if (d === "alternate") return k % 2 ? 1 - p : p;
    if (d === "alternate-reverse") return k % 2 ? p : 1 - p;
    return p;
}
