// Search and categories of the launcher. Score per field: start > word start > contained > scattered
// letter sequence; fields weighted (name before generic name, keywords, description, id);
// frequently started apps get a bonus.
.pragma library
.import "../../services/qtlist.js" as QL

function feld(f, q) {
    if (!f) return 0;
    f = String(f).toLowerCase();
    if (f.startsWith(q)) return 100 - Math.min(20, f.length - q.length) * 0.5;
    const i = f.indexOf(q);
    if (i > 0 && /[\s\-_.]/.test(f[i - 1])) return 80;
    if (i >= 0) return 60 - Math.min(20, i);
    // scattered sequence: all characters in order, gaps cost
    let j = 0, gaps = 0, last = -1;
    for (let k = 0; k < f.length && j < q.length; k++) if (f[k] === q[j]) { if (last >= 0) gaps += k - last - 1; last = k; j++; }
    return j === q.length ? Math.max(5, 35 - gaps * 2) : 0;
}

function bewerten(app, q, zaehler) {
    const n = feld(app.name, q) * 3, g = feld(app.genericName, q) * 2;
    const kw = QL.toArray(app.keywords).reduce((m, k) => Math.max(m, feld(k, q)), 0) * 2;
    const c = feld(app.comment, q), id = feld(app.id, q);
    const s = Math.max(n, g, kw, c, id);
    return s > 0 ? s + Math.log((zaehler || 0) + 1) * 12 : 0;
}

// categories as in the design (name, line icon on a 24 grid), assignment from the freedesktop categories
const ICON = {
    "Alle": "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    "Frequent": "M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2",
    "Spiele": "M7 8h10a4.5 4.5 0 0 1 4.4 5.4l-.5 2.5a2.6 2.6 0 0 1-4.6 1L14.8 15H9.2l-1.5 1.9a2.6 2.6 0 0 1-4.6-1l-.5-2.5A4.5 4.5 0 0 1 7 8zM7 10.5v3M5.5 12h3M15.6 11h.01M17.6 13h.01",
    "Arbeit": "M4 8h16v11H4zM9 8V5.5h6V8M4 13h16",
    "Internet": "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9z",
    "Medien": "M4 5h16v14H4zM10 9l5 3l-5 3z",
    "Kreativ": "M19 4c-5 2-8.5 5.5-10.5 9.5l2 2C14.5 13.5 18 10 19 4zM8.5 13.5c-2.2.3-3.3 1.8-3.5 5.5c3.2 0 5.2-1.2 5.5-3.5",
    "Code": "M9 7l-5 5l5 5M15 7l5 5l-5 5M13.5 5l-3 14",
    "System": "M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1M15 5v4M9 10v4M17 15v4"
};
const ORDER = ["Alle", "Frequent", "Spiele", "Arbeit", "Internet", "Medien", "Kreativ", "Code", "System"];
function kategorie(app) {
    const c = QL.toArray(app.categories), has = (x) => c.indexOf(x) >= 0;
    if (has("Game")) return "Spiele";
    if (has("Development") || has("IDE")) return "Code";
    if (has("Graphics") || has("3DGraphics") || has("Photography")) return "Kreativ";
    if (has("AudioVideo") || has("Audio") || has("Video")) return "Medien";
    if (has("Network") || has("WebBrowser") || has("Email") || has("Chat")) return "Internet";
    if (has("Office") || has("TextEditor") || has("Utility")) return "Arbeit";
    return "System";
}
