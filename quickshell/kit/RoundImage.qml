// Picture with round, smoothed corners (shaders/round.frag) instead of clip, which only cuts rectangles.
// Fills the area like PreserveAspectCrop; decoded only at the given width.
import QtQuick

Item {
    id: ri
    property alias source: img.source
    property alias decodeWidth: img.sourceSize.width
    property alias status: img.status
    property real radius: 6
    Image {
        id: img
        visible: false
        asynchronous: true; cache: true; smooth: true; mipmap: true
    }
    ShaderEffect {
        anchors.fill: parent
        visible: img.status === Image.Ready
        property var source: img
        property vector2d uSize: Qt.vector2d(width, height)
        property vector2d uTex: Qt.vector2d(Math.max(1, img.implicitWidth), Math.max(1, img.implicitHeight))
        property real uRad: ri.radius
        fragmentShader: Qt.resolvedUrl("shaders/round.frag.qsb")
    }
}
