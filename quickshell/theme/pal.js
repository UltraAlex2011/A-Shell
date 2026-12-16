.pragma library
// Matugen-Theme: Farben aus dem Wallpaper. Das Design ist in der dunklen Material-Grundpalette
// (Saat #6750a4) gezeichnet; jede seiner Farben wird hier auf die echten Farben des Bildes
// umgerechnet. Gerechnet wird in OKLCh: Der Farbton kommt aus dem Bild, Helligkeit und
// Abstufung bleiben die des Designs (Kontrast und Ebenen stimmen weiter), die Buntheit folgt dem
// Bild. Aufgehellt wird nur, wenn sonst Schrift/Akzent auf dunklem Grund zu schwach waere, im selben Ton.
// Keine fremden Programme: die Bildfarben liefert der ColorQuantizer der Laufzeit (theme/Pal.qml).
// Zwei Regeln (mode): "matugen" verteilt die Bildfarben auf alle Rollen; "clean" macht Flaechen
// schwarz, Grau und Hauptakzent farblos (Weiss), die zweite Farbe ist die Hauptfarbe des Bildes.

// ---------------------------------------------------------------- OKLab
function lin(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
function gam(c) { return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }
function toLch(r, g, b) {
    r = lin(r); g = lin(g); b = lin(b);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    let h = Math.atan2(B, A) * 180 / Math.PI;
    if (h < 0) h += 360;
    return { L: L, C: Math.sqrt(A * A + B * B), h: h };
}
function lchToLinear(L, C, h) {
    const A = C * Math.cos(h * Math.PI / 180), B = C * Math.sin(h * Math.PI / 180);
    const l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3);
    const m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3);
    const s = Math.pow(L - 0.0894841775 * A - 1.2914855480 * B, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
            -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
}
// Ausserhalb von sRGB: Buntheit senken, bis die Farbe darstellbar ist (Ton und Helligkeit bleiben)
function fromLch(L, C, h) {
    L = Math.max(0, Math.min(1, L));
    let lo = 0, hi = C, v = lchToLinear(L, C, h);
    const ok = (x) => x[0] >= -1e-4 && x[0] <= 1.0001 && x[1] >= -1e-4 && x[1] <= 1.0001 && x[2] >= -1e-4 && x[2] <= 1.0001;
    if (!ok(v)) {
        for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (ok(lchToLinear(L, mid, h))) lo = mid; else hi = mid; }
        v = lchToLinear(L, lo, h);
    }
    return v.map(x => Math.max(0, Math.min(1, gam(Math.max(0, x)))));
}
function hex(c) { return "#" + c.map(x => ("0" + Math.round(x * 255).toString(16)).slice(-2)).join(""); }
function parseHex(s) { return [parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255]; }
function hueDist(a, b) { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }

// ---------------------------------------------------------------- Familien des Designs
// Ankerfarbe je Familie (dunkle Material-Grundpalette) und die Farben, die zu ihr gehoeren
const FAM = {
    p: { anchor: "#d0bcff", list: ["#d0bcff", "#381e72", "#4f378b", "#eaddff", "#21005d", "#6750a4", "#b69df8", "#9a82db"] },
    s: { anchor: "#ccc2dc", list: ["#ccc2dc", "#332d41", "#4a4458", "#e8def8", "#625b71", "#1d192b"] },
    t: { anchor: "#efb8c8", list: ["#efb8c8", "#492532", "#633b48", "#ffd8e4", "#7d5260", "#31111d"] },
    e: { anchor: "#f2b8b5", list: ["#f2b8b5", "#ffb4ab", "#690005", "#93000a", "#8c1d18", "#ffdad6", "#601410"] },
    blue: { anchor: "#a8c7ff", list: ["#a8c7ff", "#00315f"] },
    green: { anchor: "#9fd49a", list: ["#9fd49a"] },
    orange: { anchor: "#ffb874", list: ["#ffb874"] },
    yellow: { anchor: "#f2d36e", list: ["#f2d36e"] },
    cyan: { anchor: "#a0cfd2", list: ["#a0cfd2"] }
};
const NEUTRAL_C = 0.022;            // darunter gilt eine Design-Farbe als Grau (Flaechen, Schrift, Linien)
const anchors = [];
for (const k in FAM) {
    FAM[k].a = toLch.apply(null, parseHex(FAM[k].anchor));
    for (const c of FAM[k].list) { const x = toLch.apply(null, parseHex(c)); anchors.push({ f: k, L: x.L, C: x.C, h: x.h }); }
}
function family(x) {
    if (x.C < NEUTRAL_C) return "n";
    let best = "p", bd = 1e9;
    for (const a of anchors) {
        const d = Math.pow(hueDist(a.h, x.h) / 60, 2) + Math.pow((a.C - x.C) / 0.08, 2) + Math.pow((a.L - x.L) / 0.6, 2);
        if (d < bd) { bd = d; best = a.f; }
    }
    return best;
}

// ---------------------------------------------------------------- Bildfarben -> Rollen
// cols: Farben des ColorQuantizers ([r, g, b] 0..1). Der Quantizer teilt am Median, jede Farbe steht
// fuer gleich viele Pixel - wie oft ein Ton vorkommt, ist also seine Flaeche.
function roles(cols) {
    const px = cols.map(c => { const x = toLch(c[0], c[1], c[2]); x.rgb = c; return x; });
    if (!px.length) return null;
    // Tonfamilien: bunte Farben nach Farbton gruppieren
    const fams = [];
    for (const x of px.filter(x => x.C >= 0.035).sort((a, b) => b.C - a.C)) {
        let f = fams.find(f => hueDist(f.h, x.h) < 28);
        if (!f) { f = { h: x.h, n: 0, items: [] }; fams.push(f); }
        f.items.push(x); f.n++;
    }
    for (const f of fams) {
        // Vertreter: die echte, kraeftigste Farbe der Familie in lesbarer Helligkeit
        let best = null, bs = -1;
        for (const x of f.items) { const s = x.C * (1 - Math.abs(x.L - 0.72) * 0.9); if (s > bs) { bs = s; best = x; } }
        f.rep = best; f.h = best.h;
        f.score = Math.pow(f.n, 0.6) * best.C * (0.4 + Math.min(1, best.L / 0.6) * 0.6);
    }
    fams.sort((a, b) => b.score - a.score);
    // Grund: der Ton der groessten Flaeche (auch wenn sie fast grau ist)
    const groups = [];
    for (const x of px) {
        let g = groups.find(g => (x.C < 0.035) === g.gray && (g.gray || hueDist(g.h, x.h) < 28));
        if (!g) { g = { gray: x.C < 0.035, h: x.h, n: 0, items: [] }; groups.push(g); }
        g.items.push(x); g.n++;
    }
    groups.sort((a, b) => b.n - a.n);
    const bgG = groups[0];
    let sa = 0, sb = 0, sc = 0;
    for (const x of bgG.items) { sa += Math.cos(x.h * Math.PI / 180) * x.C; sb += Math.sin(x.h * Math.PI / 180) * x.C; sc += x.C; }
    let bgH = Math.atan2(sb, sa) * 180 / Math.PI; if (bgH < 0) bgH += 360;
    const bg = { h: bgH, C: sc / bgG.items.length };
    // echte Grundfarbe des Bildes: die bunteste Farbe der groessten Flaeche
    const bgc = bgG.items.reduce((a, x) => x.C > a.C ? x : a, bgG.items[0]);
    // Hauptfarbe (Clean): der bunte Ton mit der groessten Flaeche, als seine reinste (buntestes) echte Farbe.
    // Nicht die groesste Flaeche insgesamt (oft fast schwarz/grau, aufgehellt wirkt sie weiss) und nicht der
    // hellste Vertreter (bei Licht im Bild ein blasser Khaki- statt des Grastons).
    const mainF = fams.length ? fams.reduce((a, f) => f.n > a.n ? f : a) : null;
    const main = mainF ? mainF.items.reduce((a, x) => x.C > a.C ? x : a, mainF.items[0]) : bgc;

    const acc = fams[0] ? fams[0].rep : { L: 0.8, C: Math.max(0.01, bg.C), h: bg.h };
    const ter = (fams.find(f => hueDist(f.h, acc.h) >= 35) || {}).rep
             || (fams[1] && fams[1].rep) || { L: Math.min(0.9, acc.L + 0.06), C: acc.C * 0.75, h: acc.h };
    const nearest = (h, max) => { let b = null, bd = max === undefined ? 999 : max; for (const f of fams) { const d = hueDist(f.h, h); if (d < bd) { bd = d; b = f.rep; } } return b; };
    const out = { bg: bg, p: acc, t: ter, e: nearest(FAM.e.a.h, 45), x: {} };
    for (const k of ["blue", "green", "orange", "yellow", "cyan"]) out.x[k] = nearest(FAM[k].a.h) || acc;
    return { bg: out.bg, bgc: { L: bgc.L, C: bgc.C, h: bgc.h }, m: { L: main.L, C: main.C, h: main.h }, p: { L: out.p.L, C: out.p.C, h: out.p.h }, t: { L: out.t.L, C: out.t.C, h: out.t.h },
             e: out.e ? { L: out.e.L, C: out.e.C, h: out.e.h } : null,
             x: Object.keys(out.x).reduce((o, k) => (o[k] = { L: out.x[k].L, C: out.x[k].C, h: out.x[k].h }, o), {}) };
}

// ---------------------------------------------------------------- Umrechnen
var R = null;                // aktuelle Rollen (roles())
var _obj = null;             // theme/Pal.qml: rev/on lesen meldet Bindungen als abhaengig an
var _rev = -1;
var _cache = {};
function attach(o) { _obj = o; }
function set(r) { R = r; _cache = {}; }
function reset() { _cache = {}; }
// Regel des aktuellen Themes (Pal.mode)
function curMode() { return _obj && _obj.mode === "clean" ? "clean" : "matugen"; }
// Helligkeit: Anker des Designs -> Helligkeit der Bildfarbe, stueckweise linear (0 und 1 bleiben)
function mapL(L, La, Lt) { return L <= La ? L * Lt / Math.max(1e-4, La) : Lt + (L - La) * (1 - Lt) / Math.max(1e-4, 1 - La); }
// Clean: Grau ohne Farbstich, dunkle Flaechen ganz schwarz, Hauptakzent Weiss; die zweite Farbe
// (Sekundaer und alle weiteren Familien) ist die Hauptfarbe des Bildes, Warnungen bleiben Warnfarbe
function mapClean(x) {
    const f = family(x);
    // Grau und Hauptakzent (Primaer): farblos, dunkle Flaechen schwarz - der Akzent ist Weiss
    if (f === "n" || f === "p") return { L: x.L <= 0.3 ? 0 : x.L, C: 0, h: 0 };
    if (f === "e") return mapLch(x, "matugen");
    // alle uebrigen Familien (Sekundaer, Tertiaer, Zusatzfarben) sind die zweite Farbe: Hauptfarbe des
    // Bildes (ist das Bild grau, bleibt sie grau)
    const t = R.m || R.bgc || { L: 0.7, C: R.bg.C, h: R.bg.h };
    const a = (f === "s") ? FAM.s.a : FAM[f].a;
    const tL = Math.max(t.L, 0.62);
    let L;
    if (x.L >= a.L) L = mapL(x.L, a.L, tL);
    else L = x.L + (tL - a.L) * Math.max(0, Math.min(1, (x.L - 0.35) / (a.L - 0.35)));
    return { L: L, C: x.C * t.C / Math.max(1e-4, a.C), h: t.h };
}
function mapLch(x, mode) {
    if (!R) return null;
    if (mode === "clean") return mapClean(x);
    const f = family(x);
    if (f === "n") {
        // Grau des Designs: Helligkeit bleibt, Ton aus der grossen Flaeche des Bildes, nur ein Hauch Buntheit
        const k = Math.min(R.bg.C, 0.07) / 0.012;
        const cap = x.L > 0.6 ? 0.03 : 0.05;
        return { L: x.L, C: Math.min(cap, x.C * k), h: R.bg.h };
    }
    let t, a = FAM[f].a;
    if (f === "p" || f === "s") { t = R.p; a = FAM.p.a; }
    else if (f === "t") t = R.t;
    else if (f === "e") { if (!R.e) return null; t = R.e; }
    else t = R.x[f];
    // Der Anker wird genau die Bildfarbe; hellere Stufen liegen zwischen ihr und Weiss. Dunkle Stufen
    // (Container, Flaechen) behalten die Helligkeit des Designs, sonst verschwaenden sie im Grund.
    // Lesbarkeit auf dunklem Grund: die Anker (Akzent, Schrift) nicht unter 0.62, im selben Ton
    const tL = Math.max(t.L, 0.62);
    let L;
    if (x.L >= a.L) L = mapL(x.L, a.L, tL);
    else L = x.L + (tL - a.L) * Math.max(0, Math.min(1, (x.L - 0.35) / (a.L - 0.35)));
    return { L: L, C: x.C * t.C / Math.max(1e-4, a.C), h: t.h };
}
// r, g, b 0..1 -> [r, g, b] (oder null = unveraendert)
function rgb(r, g, b, mode) {
    const y = mapLch(toLch(r, g, b), mode || curMode());
    return y ? fromLch(y.L, y.C, y.h) : null;
}
// Rev lesen (Bindungen haengen sich an), Zwischenspeicher je Stand
function rev() {
    if (!_obj) return 0;
    const v = _obj.rev;
    if (v !== _rev) { _rev = v; _cache = {}; }
    return v;
}
// Matugen aktiv? Liest on und rev des Pal-Objekts (Bindungen haengen sich an beides)
function on() { if (!_obj) return false; rev(); return _obj.on && !!R; }
// Stand fuer fremde Zwischenspeicher (Dc.col): wechselt mit jedem neuen Wallpaper und jedem Theme-Wechsel
function stamp() { return _obj ? _rev * 4 + (_obj.on ? 1 : 0) + (_obj.mode === "clean" ? 2 : 0) : -1; }
// Farbtext ("#rrggbb", "#rrggbbaa", "rgb(...)") -> umgerechneter Farbtext
function str(s, mode) {
    if (typeof s !== "string") return s;
    mode = mode || curMode();
    const key = mode[0] + s;
    let c = _cache[key];
    if (c !== undefined) return c;
    let m;
    if ((m = /^#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/.exec(s))) {
        const v = rgb.apply(null, parseHex(s).concat([mode]));
        c = v ? hex(v) + (m[2] || "") : s;
    } else if ((m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,\/]\s*([\d.]+%?))?\s*\)$/.exec(s))) {
        const v = rgb(+m[1] / 255, +m[2] / 255, +m[3] / 255, mode);
        c = v ? "rgba(" + v.map(x => Math.round(x * 255)).join(", ") + ", " + (m[4] === undefined ? 1 : m[4]) + ")" : s;
    } else c = s;
    _cache[key] = c;
    return c;
}
// ganze Tabellen (IslandThemes) umrechnen: alle Farbtexte darin
function deep(o, mode) {
    if (typeof o === "string") return str(o, mode);
    if (Array.isArray(o)) return o.map(x => deep(x, mode));
    if (o && typeof o === "object") { const r = {}; for (const k in o) r[k] = deep(o[k], mode); return r; }
    return o;
}
// Eintrag einer Tabelle lebendig machen: Lesen liefert die umgerechnete Fassung des aktuellen Standes.
// mode fest ("clean") oder leer = Regel des aktuellen Themes
function live(table, key, mode) {
    const base = table[key];
    if (base === undefined) return;
    let memo = null, memoRev = -2;
    Object.defineProperty(table, key, { enumerable: true, configurable: true, get: function () {
        const v = rev();
        if (!R) return base;
        const m = mode || curMode(), st = v * 2 + (m === "clean" ? 1 : 0);
        if (memoRev !== st) { memo = deep(base, m); memoRev = st; }
        return memo;
    } });
}
// Theme-Liste (kit/skins/themes.json, Text): einmal gelesen, der Matugen-Eintrag umgerechnet
var _listText = null, _list = [];
function themeList(text) {
    if (text !== _listText) { try { _list = JSON.parse(text || "[]"); } catch (e) { _list = []; } _listText = text; }
    return _list.map(t => t.id === "matugen" || t.id === "clean" ? deep(t, t.id) : t);
}
