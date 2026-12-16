.pragma library
// Runtime helpers for generated design scenes (design/compiler/gen.py): evaluates the values of the
// design logic (CSS colors, style lines, font shorthand, transforms) and fires events.
.import "Css.js" as Css
.import "../theme/pal.js" as Pal

function s(x) { return x === undefined || x === null ? "" : String(x); }
function px(x) { const v = parseFloat(x); return isNaN(v) ? 0 : v; }
function at(list, i) { return list && list.length > i ? list[i] : null; }
function n(list) { return list && list.length ? list.length : 0; }

var _cc = {};
var _ccStamp = -1;
// CSS color -> QML color; "none"/empty -> transparent. In the Matugen theme converted to the wallpaper colors
// (theme/pal.js); Pal.on() registers the binding so it follows a new wallpaper.
function col(x, op) {
    const live = Pal.on();
    if (Pal.stamp() !== _ccStamp) { _cc = {}; _ccStamp = Pal.stamp(); }
    let c = _cc[x];
    if (c === undefined) {
        const t = s(x).trim();
        let m;
        if (!t || t === "none" || t === "transparent" || t.indexOf("url(") === 0) c = Qt.rgba(0, 0, 0, 0);
        else if ((m = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+))?\)$/.exec(t)))
            c = Qt.rgba(+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]);
        else if ((m = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+))?\)$/.exec(t)))
            c = Qt.rgba(+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]);   // Ergebnis von color-mix()
        else if ((m = /^rgba?\(([^)]*)\)$/.exec(t))) {
            const p = m[1].split(/[\s,\/]+/).filter(v => v.length).map(parseFloat);
            c = Qt.rgba(p[0] / 255, p[1] / 255, p[2] / 255, p.length > 3 ? p[3] : 1);
        } else if (/^#[0-9a-fA-F]{8}$/.test(t)) c = Qt.color("#" + t.slice(7, 9) + t.slice(1, 7));
        else if (/^#[0-9a-fA-F]{4}$/.test(t)) c = Qt.color("#" + t[4] + t[4] + t[1] + t[1] + t[2] + t[2] + t[3] + t[3]);
        else c = Qt.color(t);
        if (live && c.a > 0) { const v = Pal.rgb(c.r, c.g, c.b); if (v) c = Qt.rgba(v[0], v[1], v[2], c.a); }
        _cc[x] = c;
    }
    if (op === undefined || op >= 1) return c;
    return Qt.rgba(c.r, c.g, c.b, c.a * op);
}

var _sc = {};
// "a: b; c: d" -> {a: "b", c: "d"} (cached, the logic often returns the same line)
function css(x) {
    const t = s(x);
    let o = _sc[t];
    if (o) return o;
    o = {};
    t.split(";").forEach(function (d) {
        const i = d.indexOf(":");
        if (i > 0) o[d.slice(0, i).trim().toLowerCase()] = d.slice(i + 1).replace(/!important/, "").trim();
    });
    if (Object.keys(_sc).length > 4000) _sc = {};
    _sc[t] = o;
    return o;
}

// Fonts with a small x-height and hairlines look tiny and thin at the same pixel size (Cormorant:
// x-height 0.39 instead of ~0.5). A bit larger (x-height 0.43, the tile grid does not allow more) and
// one weight bolder. x-height from the OS/2 table of the files in schriften/.
const THIN = { "Cormorant Garamond": { x: 0.386, w: 100 } };
function sizeAdj(fam) { const f = THIN[fam]; return f ? 0.43 / f.x : 1; }
function weightAdj(fam, w) { const f = THIN[fam]; return f ? Math.min(700, w + f.w) : w; }

// CSS font shorthand "700 11px 'JetBrains Mono', monospace"
function font(x) {
    const m = /^\s*(?:(italic|normal)\s+)?(?:(\d{3}|bold|normal)\s+)?([\d.]+)px(?:\s*\/\s*[\d.]+px)?\s+(.+)$/.exec(s(x));
    if (!m) return { w: 400, size: 12, fam: "" };
    const w = m[2] === "bold" ? 700 : (m[2] && m[2] !== "normal" ? +m[2] : 400);
    return { w: w, size: +m[3], fam: m[4].split(",")[0].replace(/['"]/g, "").trim() };
}

// CSS-Transform + Ursprung -> QMatrix4x4 (2D-Teil)
function mat(t, origin, w, h) {
    const f = Css.transform(s(t), w, h);
    const o = s(origin || "50% 50%").split(/\s+/);
    const ox = o[0] && o[0].indexOf("%") > 0 ? parseFloat(o[0]) / 100 * w : px(o[0]);
    const oy = o[1] && o[1].indexOf("%") > 0 ? parseFloat(o[1]) / 100 * h : px(o[1] === undefined ? "50%" : o[1]);
    const m = Qt.matrix4x4();
    m.translate(Qt.vector3d(ox + f.tx, oy + f.ty, 0));
    if (f.r) m.rotate(f.r, Qt.vector3d(0, 0, 1));
    m.scale(f.sx, f.sy, 1);
    m.translate(Qt.vector3d(-ox, -oy, 0));
    return m;
}

// pass a click/pointer to a function of the logic (like a DOM event)
function fire(fn, ev) { if (typeof fn === "function") fn(ev); return ev && ev._stop; }
function event(x, y) {
    const e = { clientX: x, clientY: y, _stop: false, currentTarget: { getBoundingClientRect: function () { return { left: 0, top: 0, width: 2560, height: 1080 }; } } };
    e.stopPropagation = function () { e._stop = true; };
    e.preventDefault = function () {};
    return e;
}

// clip-path: inset(top right bottom left round r1 r2 r3 r4) -> rectangle + corner radii
function inset(x, w, h) {
    const m = /inset\(([^)]*)\)/.exec(s(x));
    if (!m) return { x: 0, y: 0, w: w, h: h, r: [0, 0, 0, 0] };
    const parts = m[1].split("round"), a = parts[0].trim().split(/\s+/).map(px);
    const t = a[0] || 0, r = a.length > 1 ? a[1] : t, b = a.length > 2 ? a[2] : t, l = a.length > 3 ? a[3] : r;
    let rr = parts[1] ? parts[1].trim().split(/\s+/).map(px) : [0];
    while (rr.length < 4) rr.push(rr[rr.length === 3 ? 1 : rr.length === 2 ? 0 : 0]);
    return { x: l, y: t, w: Math.max(0, w - l - r), h: Math.max(0, h - t - b), r: rr };
}
