.pragma library
// Numbers for the detail views: English format, sensible rounding, the font does the tabular figures.

function num(v, d) {
    if (!isFinite(v)) return "–";
    return Number(v).toFixed(d === undefined ? 0 : d).replace(".", ",");
}
// byte amounts (input in bytes): steps of 1024 as usual in the system
function bytes(b, d) {
    if (!isFinite(b)) return "–";
    const u = ["B", "KiB", "MiB", "GiB", "TiB"];
    let i = 0;
    while (Math.abs(b) >= 1024 && i < u.length - 1) { b /= 1024; i++; }
    return num(b, d === undefined ? (i === 0 ? 0 : (Math.abs(b) < 10 ? 2 : (Math.abs(b) < 100 ? 1 : 0))) : d) + " " + u[i];
}
// data rates (bytes per second) in steps of 1000 as usual for network and storage
function rate(b) {
    if (!isFinite(b) || b < 0) b = 0;
    const u = ["B/s", "kB/s", "MB/s", "GB/s"];
    let i = 0;
    while (b >= 1000 && i < u.length - 1) { b /= 1000; i++; }
    return num(b, i === 0 ? 0 : (b < 10 ? 2 : (b < 100 ? 1 : 0))) + " " + u[i];
}
function pct(f, d) { return num(f * 100, d === undefined ? 0 : d) + " %"; }
// Dauer in Sekunden: "3 Tg. 4 Std." / "4 Std. 12 Min." / "12 Min."
function dur(s) {
    s = Math.max(0, Math.floor(s));
    const t = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    if (t) return t + " Tg. " + h + " Std.";
    if (h) return h + " Std. " + m + " Min.";
    if (m) return m + " Min. " + (s % 60) + " s";
    return (s % 60) + " s";
}
// time span of a history: "3 minutes" / "45 seconds"; short: "3 min ago" / "45 s ago"
function span(s) { return s < 120 ? Math.round(s) + " Sekunden" : num(s / 60, s % 60 ? 1 : 0) + " Minuten"; }
function ago(s) { return "vor " + (s < 120 ? Math.round(s) + " s" : num(s / 60, s % 60 ? 1 : 0) + " Min."); }
// ring buffer for histories: new list with v at the end, at most n long
function push(list, v, n) { const l = (list || []).slice(Math.max(0, (list || []).length - n + 1)); l.push(v); return l; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
