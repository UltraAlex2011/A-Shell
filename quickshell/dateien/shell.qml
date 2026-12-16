import QtQuick
import Quickshell
import Quickshell.Io

// Dateien: the A-Shell's file manager, its own Quickshell instance.
// Start via scripts/dateien.sh [folder]; if one is already running, it gets
// another window via IPC (in the same process, so there is only one
// Qt runtime in RAM). Last window closed = process gone (no RAM when idle).
//
// Tiles like a normal window (no float rule in hyprland.lua, see
// the comment there). implicitWidth/Height only apply when floating (Super + V).
// The window is transparent, Hyprland blurs, rounds and frames it.
ShellRoot {
    id: wurzel

    // One entry with its own number per window. Variants compares the
    // entries by value, not by object: two windows with the same
    // start folder otherwise counted as a duplicate and never opened. For the same
    // reason modelData is a copy, so closing searches by the number.
    property int naechste: 1
    property var fenster: [{ nr: 0, start: "" }]

    function fensterAuf(ziel) {
        fenster = fenster.concat([{ nr: naechste++, start: ziel || Quickshell.env("HOME") }]);
    }
    function fensterZu(f) {
        const rest = fenster.filter(x => x.nr !== f.nr);
        if (!rest.length) Qt.quit();
        else fenster = rest;
    }

    IpcHandler {
        target: "dateien"
        function oeffnen(ziel: string): void {
            wurzel.fensterAuf(ziel);
        }
    }

    Variants {
        model: wurzel.fenster

        FloatingWindow {
            id: fen
            required property var modelData
            title: "Dateien"
            implicitWidth: 1180
            implicitHeight: 720
            minimumSize.width: 640
            minimumSize.height: 400
            color: "transparent"

            // Closing via Hyprland (SUPER+Q) only reports closed, not
            // visibleChanged; without closed the process stayed around without a window
            onClosed: wurzel.fensterZu(fen.modelData)
            onVisibleChanged: if (!visible) wurzel.fensterZu(fen.modelData)

            Dateien {
                anchors.fill: parent
                start: fen.modelData.start
                onSchliessenGewuenscht: wurzel.fensterZu(fen.modelData)
            }
        }
    }
}
