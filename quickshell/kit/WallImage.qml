// A wallpaper with effects (shaders/wallfx.frag) - for the real wallpaper and the preview in the switcher.
// fx = { fit: 0 fill | 1 fit | 2 center | 3 stretch, dim, blur, sat, grain, vig } (values 0..1, sat 0..2).
// Decoded at the size of the surface (decodeWidth), only for "center" at the original.
import QtQuick

Item {
    id: wi
    property url source
    property var fx: ({})
    property real split: 0               // before/after dividing line (share), 0 = off
    property size screenSize: Qt.size(width, height)   // screen the surface shows
    property point parallax: Qt.point(0, 0)
    property int decodeWidth: width
    readonly property int status: img.status
    readonly property int fit: fx && fx.fit !== undefined ? fx.fit : 0

    Image {
        id: img
        visible: false
        source: wi.source
        asynchronous: true; cache: false; smooth: true; mipmap: true
        // "center" needs the original size, otherwise only as big as needed
        sourceSize: wi.fit === 2 ? Qt.size(0, 0) : Qt.size(Math.max(1, wi.decodeWidth), 0)
    }
    ShaderEffect {
        anchors.fill: parent
        visible: img.status === Image.Ready
        property var source: img
        property vector2d uSize: Qt.vector2d(width, height)
        property vector2d uTex: Qt.vector2d(Math.max(1, img.implicitWidth), Math.max(1, img.implicitHeight))
        property vector2d uOrig: uTex
        property vector2d uScr: Qt.vector2d(Math.max(1, wi.screenSize.width), Math.max(1, wi.screenSize.height))
        property real uFit: wi.fit
        property real uDim: wi.fx.dim || 0
        property real uBlur: wi.fx.blur || 0
        property real uSat: wi.fx.sat === undefined ? 1 : wi.fx.sat
        property real uGrain: wi.fx.grain || 0
        property real uVig: wi.fx.vig || 0
        property real uSplit: wi.split
        property vector2d uPar: Qt.vector2d(wi.parallax.x, wi.parallax.y)
        fragmentShader: Qt.resolvedUrl("shaders/wallfx.frag.qsb")
    }
}
