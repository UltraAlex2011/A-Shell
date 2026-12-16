import QtQuick
import Quickshell
import Quickshell.Io

// File selection dialog: the same file manager (Dateien.qml) with
// "wahl" mode and the selection bar at the bottom. It is started by
// scripts/dateiwahl.py, our own FileChooser portal - the request
// is JSON in WAHL_ANFRAGE, the answer goes into the file
// named there:
//
//   Auftrag  { art, titel, knopf, ordner, name, filter, antwort }
//   answer  { pfade: ["/home/…/bild.png"] }   empty = cancelled
//
// The answer goes through a file and not through stdout, because
// Quickshell logs there itself.
ShellRoot {
    id: root

    readonly property var anfrage: {
        try {
            return JSON.parse(Quickshell.env("WAHL_ANFRAGE") || "{}");
        } catch (e) {
            return {};
        }
    }

    // Answer only once: closing the window after a choice
    // must not set it back to "abgebrochen".
    property bool beantwortet: false

    property FileView datei: FileView { printErrors: false }

    // After writing, wait one round - Qt.quit() in the same go
    // might leave the file unwritten.
    property Timer schluss: Timer {
        interval: 60
        onTriggered: Qt.quit()
    }

    function fertig(pfade) {
        if (beantwortet)
            return;
        beantwortet = true;
        if (anfrage.antwort) {
            datei.path = anfrage.antwort;
            datei.setText(JSON.stringify({ pfade: pfade || [] }));
        }
        schluss.start();
    }

    // The window title depends on the kind, not on what the program wants:
    // that way the window rule in hyprland.lua applies reliably (floating,
    // centered), instead of "Choose picture", "Save As", "Open attachment" …
    readonly property string art: anfrage.art || "datei"
    readonly property string titel: art === "speichern" ? "Save as"
        : art === "ordner" ? "Choose folder"
        : "Choose file"

    FloatingWindow {
        title: root.titel
        implicitWidth: 1020
        implicitHeight: 640
        minimumSize.width: 640
        minimumSize.height: 420
        color: "transparent"

        onVisibleChanged: if (!visible) root.fertig(null)

        Dateien {
            anchors.fill: parent
            wahl: root.art
            wahlName: root.anfrage.name || ""
            wahlFilter: root.anfrage.filter || []
            onGewaehlt: pfade => root.fertig(pfade)
            onAbgebrochen: root.fertig(null)
            onSchliessenGewuenscht: root.fertig(null)
        }
    }
}
