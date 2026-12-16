pragma Singleton
import QtQuick
import Quickshell
import Quickshell.Io

// Scroll speed for all lists (Settings > Font & motion >
// Scroll speed, motion.scroll). Reads settings.json by itself so it also applies in
// own processes like Dateien (there as a symlink, without Settings).
Singleton {
    id: root
    property real faktor: 1.6
    FileView {
        path: (Quickshell.env("XDG_STATE_HOME") || Quickshell.env("HOME") + "/.local/state") + "/quickshell/settings.json"
        watchChanges: true
        printErrors: false
        onFileChanged: reload()
        onLoaded: {
            try {
                const v = JSON.parse(text())["motion.scroll"];
                root.faktor = typeof v === "number" ? v : 1.6;
            } catch (e) {}
        }
    }
}
