// Surface of the island and the bars that grow out of it (shaders/pane.frag): one shape of body and
// two ears into the top screen edge, opaque on top, very slightly transparent towards the bottom (Look.fade).
// The ears lie outside the width of this item (left and right `ear` each).
import QtQuick
import qs.theme

Item {
    id: pane
    property color color: "#000000"
    property real radius: 18                       // untere Ecken
    property real topRadius: radius                // top corners, only floating
    property real ear: 22                          // 0 = without ears (floating)
    property real fade: Look.fade
    property real fadeFrom: 0.3
    property color edge: Qt.rgba(1, 1, 1, Look.edge)   // hairline along the contour (Look.edge)

    ShaderEffect {
        x: -pane.ear
        width: pane.width + 2 * pane.ear
        height: pane.height
        property vector2d uSize: Qt.vector2d(width, height)
        property real uE: pane.ear
        property real uR: Math.min(pane.radius, pane.height, pane.width / 2)
        property real uRT: Math.min(pane.topRadius, pane.height / 2, pane.width / 2)
        property color uColor: pane.color
        property real uFade: pane.fade
        property real uFadeFrom: pane.fadeFrom
        property color uEdge: pane.edge
        fragmentShader: Qt.resolvedUrl("shaders/pane.frag.qsb")
    }
}
