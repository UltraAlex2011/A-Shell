pragma Singleton
// Material und Lage aller Flaechen der A-Shell (Island, Panels, Dashboard, Power-Menue) - eine Stelle.
// Gespeichert in ~/.local/state/quickshell/look.json, jede Aenderung wirkt sofort:
//   gap         Abstand der Island zum oberen Bildschirmrand in px (0 = angedockt wie eine Notch, Standard)
//   below       Abstand der Fenster unter der Island in px
//   material    "glas" (bricht, was dahinter liegt: Wallpaper und Fenster) oder "schwarz"
//   tint        Abdunklung des Glases 0..1, gleichmaessig ueber die ganze Flaeche - Lesbarkeit vor Durchsicht
//   refraction  Staerke der Brechung am Rand 0..2
//   frost       Weichzeichnung des Glases 0..2
//   dispersion  Farbsaum der Brechung 0..2
//   shadow      Schatten unter schwebenden Flaechen 0..2 (Standard aus)
//   pattern     Staerke des Theme-Shaders im Glas 0..2
//   shine       Glanzlichter und Spiegelung (Fresnel) der Glaskante 0..2
//   fade        Durchsicht der deckenden Flaechen an ihrem unteren Rand 0..0.5 (oben bleiben sie deckend)
//   edge        Haarlinie um Island und Flaechen 0..1 (-1 = Vorgabe des Themes: Clean 0.4, sonst keine)
// Setzen: qs ipc call look set <schluessel> <wert>
import Quickshell
import Quickshell.Io
import QtQuick

Singleton {
    id: look
    readonly property var defaults: ({ gap: 0, below: 24, material: "schwarz", tint: 0.62, refraction: 1.3, frost: 0.35, dispersion: 1, shadow: 0, pattern: 0, shine: 1, fade: 0.1, edge: -1 })
    readonly property var opt: {
        let o = {};
        try { o = JSON.parse(store.text() || "{}") || {}; } catch (e) { o = {}; }
        return Object.assign({}, defaults, o);
    }
    readonly property real gap: Math.max(0, Math.min(40, Number(opt.gap) || 0))
    readonly property bool floating: gap > 0.5
    readonly property real below: Math.max(0, Math.min(60, Number(opt.below) || 0))
    readonly property bool glass: opt.material !== "schwarz"
    readonly property real tint: clamp(opt.tint, 0, 1)
    readonly property real refraction: clamp(opt.refraction, 0, 2)
    readonly property real frost: clamp(opt.frost, 0, 2)
    readonly property real dispersion: clamp(opt.dispersion, 0, 2)
    readonly property real shadow: clamp(opt.shadow, 0, 2)
    readonly property real pattern: clamp(opt.pattern, 0, 2)
    readonly property real shine: clamp(opt.shine, 0, 2)
    readonly property real fade: clamp(opt.fade, 0, 0.5)
    readonly property real edge: Number(opt.edge) < 0 ? (Theme.clean ? 0.4 : 0) : clamp(opt.edge, 0, 1)

    function clamp(v, a, b) { const n = Number(v); return isNaN(n) ? a : Math.max(a, Math.min(b, n)); }
    function set(key, value) {
        if (!(key in defaults)) return false;
        const o = Object.assign({}, opt);
        o[key] = key === "material" ? String(value) : Number(value);
        store.setText(JSON.stringify(o, null, 1) + "\n");
        return true;
    }

    // Farben der Themes (skins/themes.json: c = bg, card, line, tx, hi, dim, acc, acc2, warn)
    readonly property var palettes: {
        const m = {};
        for (const t of Pal.themeList(paletteFile.text())) m[t.id] = t.c;
        return m;
    }
    function pal(themeId) { return palettes[themeId] || palettes.tokyonight || ({}); }

    FileView {
        id: store
        path: Quickshell.env("HOME") + "/.local/state/quickshell/look.json"
        watchChanges: true
        onFileChanged: reload()
        printErrors: false
    }
    FileView { id: paletteFile; path: Qt.resolvedUrl("../kit/skins/themes.json"); blockLoading: true }
}
