// Outer widget of the dashboard (wings left and right): surface in the theme's card color, own
// frame per widget and an own background animation per widget AND theme - every theme has its 16
// (shaders/widget/<theme>.glsl, built by shaders/widget/bauen.py). Colors only from the theme palette.
import QtQuick
import qs.theme
import "../island/IslandThemes.js" as IT

Item {
    id: wc
    property string themeId
    // files (shaders) come from the base theme (Clean uses Matugen's)
    readonly property string assetId: Theme.bases[themeId] || themeId
    property var pal: ({})               // colors of the theme (skins/themes.json: c)
    property real clock: 0
    property bool hovered: false
    property string widget: ""           // key of the widget: chooses animation and frame
    readonly property var widgets: ["kal", "weck", "timer", "welt", "todo", "clip", "shot", "farbe", "wlan", "bt", "ping", "dl", "akku", "lw", "dienst", "mel"]
    property real hov: hovered ? 1 : 0
    Behavior on hov { NumberAnimation { duration: 200 } }

    ShaderEffect {
        anchors.fill: parent
        property vector2d uSize: Qt.vector2d(width, height)
        property real uT: wc.clock
        property real uWidget: Math.max(0, wc.widgets.indexOf(wc.widget))
        property real uHov: wc.hov
        property real uFx: Fx.k
        property real uSq: (IT.T[wc.themeId] || {}).sq ? 1 : 0
        property color uBase: wc.pal.card || wc.pal.bg || "#111111"
        property color uLine: wc.pal.line || "#444444"
        property color uAcc: wc.pal.acc || "#ffffff"
        property color uAcc2: wc.pal.acc2 || wc.pal.acc || "#ffffff"
        property color uHi: wc.pal.hi || "#ffffff"
        property color uWarn: wc.pal.warn || wc.pal.acc || "#ffffff"
        fragmentShader: Qt.resolvedUrl("shaders/widget-" + (Theme.ids.indexOf(wc.assetId) >= 0 ? wc.assetId : "tokyonight") + ".frag.qsb")
    }
}
