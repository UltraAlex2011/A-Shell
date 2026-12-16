// Card of a tile (dashboard, launcher, lock, previews): calm, slightly raised surface with a
// hairline and light from above; when pointing the line brightens in the accent. Inside a dark, slow
// background motion per theme (shaders/tile.frag), above which text always stays easy to read.
import QtQuick
import qs.theme
import "../island/IslandThemes.js" as IT

Item {
    id: card
    property string themeId
    // files (shaders) come from the base theme (Clean uses Matugen's)
    readonly property string assetId: Theme.bases[themeId] || themeId
    property real clock: 0               // laufende Zeit (s)
    property real seed: 0                // different per tile: another position/phase of the motion
    property bool hovered: false
    property rect hole: Qt.rect(0, 0, 0, 0)       // window for the pattern of the design shader (tile coordinates)
    property real sf: 1                  // Massstab (Vorschauen im Kleinen)
    property real see: 0                 // see-through of the surface (the module layer below shines through)

    readonly property var t: IT.T[themeId] || IT.T.tokyonight
    property real hov: hovered ? 1 : 0
    Behavior on hov { NumberAnimation { duration: 200 } }

    ShaderEffect {
        anchors.fill: parent
        property vector2d uSize: Qt.vector2d(width, height)
        property real uR: (card.t.sq ? 2 : 14) * card.sf
        property real uT: card.clock
        property real uSeed: card.seed
        property real uHov: card.hov
        property real uStyle: Math.max(0, Theme.ids.indexOf(card.assetId))
        property real uFx: Fx.k
        property real uSee: card.see
        property vector4d uHole: card.hole.width > 0 ? Qt.vector4d(card.hole.x, card.hole.y, card.hole.width, card.hole.height) : Qt.vector4d(0, 0, 0, 0)
        property color uBase: card.t.fl || "#111111"
        property color uLine: card.t.fl2 || "#333333"
        property color uAcc: card.t.solid || "#ffffff"
        property color uAcc2: ((IT.FILL[card.themeId] || [])[1] || [card.t.urgent || "#ffffff"])[0]
        fragmentShader: Qt.resolvedUrl("shaders/tile.frag.qsb")
    }
}
