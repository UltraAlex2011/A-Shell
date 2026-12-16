// One bar of the island visualizer: pill with round heads, grows from the middle.
// Paused: the bar stands still and is squashed to 16 %.
import QtQuick
import qs.motion

Item {
    id: bar
    required property Item view
    required property int i
    required property color c
    readonly property var t: view.t
    readonly property real h: view.eqHeight(i, view.vizClock)

    width: t.vw
    height: 24
    Tween { id: vb1; follow: bar.view.playing ? 1 : 0.16; ms: 420; curve: Motion.soft }
    transform: Scale {
        origin.y: 12
        yScale: vb1.value
    }

    Rectangle {
        width: bar.width
        height: Math.max(bar.width, bar.h)
        anchors.verticalCenter: parent.verticalCenter
        radius: bar.width / 2
        antialiasing: true
        color: bar.c
    }
}
