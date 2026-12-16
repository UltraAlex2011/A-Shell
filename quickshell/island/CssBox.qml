// Box as in the design CSS: surface (color or hard stops), radius,
// inner border (border), inner ring (inset box-shadow) and outer rings
// (box-shadow 0 0 0 Npx, inner first; the inside stays free).
import QtQuick

Item {
    id: box
    property color fill: "transparent"
    property var stops: null
    property real r: 0
    property real bw: 0
    property color bc: "transparent"
    property real inset: 0
    property color insetC: "transparent"
    property var rings: []
    property int colorMs: 0

    readonly property real rr: Math.min(r, width / 2, height / 2)

    Repeater {
        model: (box.rings || []).slice().reverse()
        Rectangle {
            required property var modelData
            readonly property real s: modelData[0]
            x: -s; y: -s
            width: box.width + 2 * s
            height: box.height + 2 * s
            radius: box.rr > 0 ? box.rr + s : 0
            color: "transparent"
            border.width: s
            border.color: modelData[1]
            antialiasing: true
        }
    }

    Rectangle {
        anchors.fill: parent
        radius: box.rr
        color: box.stops ? "transparent" : box.fill
        gradient: box.stops ? grad : null
        border.width: box.bw
        border.color: box.bc
        antialiasing: true
        Behavior on color { enabled: box.colorMs > 0; ColorAnimation { duration: box.colorMs } }
    }
    HardGradient { id: grad; spec: box.stops }

    Rectangle {
        visible: box.inset > 0
        x: box.bw; y: box.bw
        width: box.width - 2 * box.bw
        height: box.height - 2 * box.bw
        radius: Math.max(0, box.rr - box.bw)
        color: "transparent"
        border.width: box.inset
        border.color: box.insetC
        antialiasing: true
        Behavior on border.color { enabled: box.colorMs > 0; ColorAnimation { duration: box.colorMs } }
    }
}
