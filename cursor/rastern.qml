// Rasterizes the design's cursor SVGs to PNG with Qt's own SVG renderer (from the
// frozen runtime). Called by bauen.py, not part of the shell.
// ASH_JOBS = JSON list [[svg, png, size], ...]
import Quickshell
import QtQuick

ShellRoot {
    id: root
    readonly property var jobs: JSON.parse(Quickshell.env("ASH_JOBS") || "[]")
    property int i: 0

    FloatingWindow {
        implicitWidth: 64
        implicitHeight: 64
        color: "transparent"

        Image {
            id: img
            readonly property var job: root.jobs[root.i] || null
            width: job ? job[2] : 1
            height: job ? job[2] : 1
            sourceSize: Qt.size(width, height)
            source: job ? "file://" + job[0] : ""
            smooth: true
            asynchronous: false
            // after each change wait briefly until the picture is drawn
            // (the same file at a different size does not change the status)
            onJobChanged: tick.restart()
            onStatusChanged: if (status === Image.Ready) tick.restart()
            Timer { id: tick; interval: 60; onTriggered: if (img.status === Image.Ready) img.save() }
            function save() {
                const j = job;
                img.grabToImage(r => {
                    r.saveToFile(j[1]);
                    if (root.i + 1 >= root.jobs.length) { console.log("FERTIG", root.jobs.length); Qt.quit(); }
                    else root.i++;
                }, Qt.size(j[2], j[2]));
            }
        }
    }
}
