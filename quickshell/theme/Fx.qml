pragma Singleton
// Staerke aller Effekte und Daueranimationen der A-Shell (Lauflichter, Scan-Wische, Schimmer, Shader):
//   2 = voll, 1 = ruhig (langsamer, schwaecher), 0 = aus (nur Deckkraft-Uebergaenge). Im Theme Clean immer 0.
// Gespeichert in ~/.local/state/quickshell/fx.json ({ "level": 2 }); Aenderungen wirken sofort.
import Quickshell
import Quickshell.Io
import QtQuick

Singleton {
    id: fx
    readonly property int level: {
        let o = {};
        try { o = JSON.parse(store.text() || "{}") || {}; } catch (e) { o = {}; }
        const l = o.level === undefined ? 2 : o.level;
        // Clean hat keine Effekte und Daueranimationen
        return Theme.clean ? 0 : Math.max(0, Math.min(2, l));
    }
    // Faktor fuer Staerke und Tempo: 1 voll, 0.45 ruhig, 0 aus
    readonly property real k: level === 2 ? 1 : (level === 1 ? 0.45 : 0)
    readonly property bool on: level > 0
    function set(l) { store.setText(JSON.stringify({ level: Math.max(0, Math.min(2, l)) }) + "\n"); }

    FileView {
        id: store
        path: Quickshell.env("HOME") + "/.local/state/quickshell/fx.json"
        watchChanges: true
        onFileChanged: reload()
        printErrors: false
    }
}
