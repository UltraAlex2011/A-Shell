// Tile in the island dashboard (tiles in the design): name on top, value below.
import QtQuick
import qs.motion
import "IslandThemes.js" as IT

Item {
    id: tile
    required property Item view
    required property int i

    readonly property var t: view.t
    readonly property var d: view.stats[i] || ["", "", 0]
    readonly property bool hi: !!d[2]
    readonly property bool on: view.mode === "dash"
    readonly property int delayMs: 130 + ((i % 4) + Math.floor(i / 4) * 1.5) * 42

    Tween { id: tLift; value: -16 }
    Tween { id: tSc; value: 0.88 }
    Tween { id: tFade; value: 0 }
    readonly property real lift: tLift.value
    readonly property real sc: tSc.value
    readonly property real fade: tFade.value
    onOnChanged: {
        const d = on ? delayMs : 0;
        tLift.to(on ? 0 : -16, on ? 600 : 180, d, on ? Motion.pop : Motion.soft);
        tSc.to(on ? 1 : 0.88, on ? 600 : 180, d, on ? Motion.pop : Motion.soft);
        tFade.to(on ? 1 : 0, on ? 220 : 110, d, Motion.linear);
    }
    opacity: fade
    transform: [
        Scale { origin.x: tile.width / 2; origin.y: tile.height / 2; xScale: tile.sc; yScale: tile.sc },
        Translate { y: tile.lift }
    ]

    Rectangle {
        anchors.fill: parent
        radius: tile.t.sq ? 0 : 18
        // highlighted: layer slightly tinted in the accent instead of fully filled
        readonly property color acc: tile.t.solid
        color: tile.hi ? Qt.tint(tile.t.fl, Qt.rgba(acc.r, acc.g, acc.b, 0.2)) : tile.t.fl
        antialiasing: true
    }
    Txt {
        x: 16; y: 14
        width: parent.width - 32
        elide: Text.ElideRight
        px: 12; wt: 500
        color: tile.hi ? tile.t.solid : tile.t.tx2
        text: tile.d[0]
    }
    Txt {
        x: 16
        y: parent.height - 14 - height
        width: parent.width - 32
        elide: Text.ElideRight
        fam: tile.t.font; px: 24; ls: 0.5
        color: tile.t.tx
        text: tile.d[1]
    }
}
