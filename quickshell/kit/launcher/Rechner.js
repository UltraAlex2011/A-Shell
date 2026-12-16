// Calculator and converter of the launcher (own parser, no third-party programs).
// rechnen("2 + 3 × 4") -> { wert, text } | null;  umrechnen("10 km in mi") -> { wert, text } | null
.pragma library

const FN = { sqrt: Math.sqrt, wurzel: Math.sqrt, sin: x => Math.sin(x), cos: x => Math.cos(x), tan: x => Math.tan(x),
             ln: Math.log, log: Math.log10, abs: Math.abs, round: Math.round, runden: Math.round, floor: Math.floor, ceil: Math.ceil };
const KONST = { pi: Math.PI, "π": Math.PI, e: Math.E };

// Zahl deutsch formatieren: Dezimalkomma, Tausenderpunkte, hoechstens 10 signifikante Stellen
function zahl(v, stellen) {
    if (!isFinite(v)) return "∞";
    let s = Math.abs(v) >= 1e15 || (Math.abs(v) < 1e-6 && v !== 0) ? v.toExponential(6) : String(+v.toPrecision(stellen || 10));
    if (s.indexOf("e") >= 0) return s.replace(".", ",");
    const [g, n] = s.split(".");
    const gg = g.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return n ? gg + "," + n : gg;
}

function tokens(src) {
    const t = [], s = src.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\s+/g, " ");
    let i = 0;
    while (i < s.length) {
        const c = s[i];
        if (c === " ") { i++; continue; }
        const num = /^(\d+(?:[.,]\d+)?|[.,]\d+)/.exec(s.slice(i));
        if (num) { t.push({ k: "n", v: parseFloat(num[1].replace(",", ".")) }); i += num[1].length; continue; }
        const id = /^([a-zA-Zäöüπ]+)/.exec(s.slice(i));
        if (id) { t.push({ k: "id", v: id[1].toLowerCase() }); i += id[1].length; continue; }
        if ("+-*/^%()".indexOf(c) >= 0) { t.push({ k: c }); i++; continue; }
        return null;
    }
    return t;
}

// Rekursiver Abstieg: ausdruck = term {(+|-) term}; term = potenz {(*|/) potenz}; potenz = einheit [^ potenz]
function parse(t) {
    let p = 0, pct = false;                // pct: a bare percent at the end ("100 - 15 %" = 85)
    const peek = () => t[p], eat = (k) => (t[p] && t[p].k === k) ? t[p++] : null;
    function ausdruck() {
        let v = term();
        for (;;) {
            const plus = eat("+"), minus = plus ? null : eat("-");
            if (!plus && !minus) return v;
            pct = false;
            const r = term();
            const d = pct ? v * r : r;     // percent refers to the value before it
            v = plus ? v + d : v - d;
        }
    }
    function term() {
        let v = potenz();
        for (;;) {
            if (eat("*")) v *= potenz();
            else if (eat("/")) v /= potenz();
            else if (peek() && (peek().k === "n" || peek().k === "(" || peek().k === "id") && !(peek().k === "id" && peek().v === "von")) v *= potenz();   // 2pi, 3(4)
            else return v;
        }
    }
    function potenz() {
        const b = einheit();
        return eat("^") ? Math.pow(b, potenz()) : b;
    }
    function einheit() {
        if (eat("-")) return -einheit();
        if (eat("+")) return einheit();
        let v;
        const tk = peek();
        if (!tk) throw "Ende";
        if (eat("(")) { v = ausdruck(); if (!eat(")")) throw "Klammer"; }
        else if (tk.k === "n") { p++; v = tk.v; }
        else if (tk.k === "id") {
            p++;
            if (KONST[tk.v] !== undefined) v = KONST[tk.v];
            else if (FN[tk.v]) { const a = einheit(); v = FN[tk.v](a); }
            else throw "Wort";
        } else throw "Zeichen";
        // percent: "15 % of 80" or "15 %" (= 0.15)
        if (eat("%")) {
            if (peek() && peek().k === "id" && peek().v === "von") { p++; return v / 100 * einheit(); }
            pct = true;
            return v / 100;
        }
        return v;
    }
    const v = ausdruck();
    if (p !== t.length) throw "Rest";
    return v;
}

function rechnen(src) {
    const s = (src || "").trim();
    if (!/[\d)]/.test(s) || !/[+\-*/^%×÷−()]|sqrt|wurzel|sin|cos|tan|ln|log|pi|π/.test(s)) return null;
    const t = tokens(s);
    if (!t || !t.length) return null;
    try { const v = parse(t); return isFinite(v) || v === Infinity ? { wert: v, text: zahl(v) } : null; }
    catch (e) { return null; }
}

// units: factor to the base unit per group; temperature separately
const U = {
    mm: ["l", 0.001], cm: ["l", 0.01], m: ["l", 1], km: ["l", 1000], in: ["l", 0.0254], zoll: ["l", 0.0254], ft: ["l", 0.3048], fuss: ["l", 0.3048],
    yd: ["l", 0.9144], mi: ["l", 1609.344], meile: ["l", 1609.344], meilen: ["l", 1609.344],
    mg: ["g", 0.001], g: ["g", 1], kg: ["g", 1000], t: ["g", 1e6], lb: ["g", 453.59237], pfund: ["g", 500], oz: ["g", 28.349523],
    ml: ["v", 0.001], l: ["v", 1], liter: ["v", 1], gal: ["v", 3.785411784], cup: ["v", 0.2365882365],
    b: ["d", 1], kb: ["d", 1e3], mb: ["d", 1e6], gb: ["d", 1e9], tb: ["d", 1e12], kib: ["d", 1024], mib: ["d", 1048576], gib: ["d", 1073741824], tib: ["d", 1099511627776],
    s: ["z", 1], sek: ["z", 1], min: ["z", 60], h: ["z", 3600], std: ["z", 3600], tag: ["z", 86400], tage: ["z", 86400], woche: ["z", 604800], wochen: ["z", 604800],
    "km/h": ["sp", 1 / 3.6], "m/s": ["sp", 1], mph: ["sp", 0.44704], kn: ["sp", 0.514444],
    c: ["T", 0], "°c": ["T", 0], f: ["T", 1], "°f": ["T", 1], k: ["T", 2]
};
function zuC(v, u) { return u === 0 ? v : u === 1 ? (v - 32) * 5 / 9 : v - 273.15; }
function vonC(v, u) { return u === 0 ? v : u === 1 ? v * 9 / 5 + 32 : v + 273.15; }

function umrechnen(src) {
    const m = /^\s*(-?\d+(?:[.,]\d+)?)\s*([a-zA-Z°/äöü]+)\s+(?:in|nach|zu|to|als)\s+([a-zA-Z°/äöü]+)\s*$/.exec(src || "");
    if (!m) return null;
    const v = parseFloat(m[1].replace(",", ".")), a = U[m[2].toLowerCase()], b = U[m[3].toLowerCase()];
    if (!a || !b || a[0] !== b[0]) return null;
    const r = a[0] === "T" ? vonC(zuC(v, a[1]), b[1]) : v * a[1] / b[1];
    return { wert: r, text: zahl(r, 6) + " " + m[3] };
}
