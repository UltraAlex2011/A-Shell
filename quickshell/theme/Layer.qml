pragma Singleton
// Modul-Ebene der Dashboard-Mitte (Tokyo Night): an/aus, Staerke der Module, Durchsicht der Kacheln. Gespeichert in ~/.local/state/quickshell/layer.json,
// z. B. { "on": true, "strength": 0.6, "see": 0.8 }; Aenderungen wirken sofort.
import Quickshell
import Quickshell.Io
import QtQuick

Singleton {
    id: layer
    readonly property var cfg: {
        try { return JSON.parse(store.text() || "{}") || {}; } catch (e) { return {}; }
    }
    readonly property bool on: cfg.on !== false
    readonly property real strength: Math.max(0, Math.min(1.5, cfg.strength === undefined ? 0.6 : cfg.strength))
    readonly property real see: Math.max(0, Math.min(0.9, cfg.see === undefined ? 0.8 : cfg.see))

    FileView {
        id: store
        path: Quickshell.env("HOME") + "/.local/state/quickshell/layer.json"
        watchChanges: true
        onFileChanged: reload()
        printErrors: false
    }
}
