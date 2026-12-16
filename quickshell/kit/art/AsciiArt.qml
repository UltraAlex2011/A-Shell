// ASCII art of the theme, calm: picture from art/art.py (lines as StyledText with gradient colors),
// fitted into maxW x maxH. A soft reading halo in the background color keeps the fine
// strokes readable on any background. Used by the boot image (boot-render.qml).
import QtQuick
import QtQuick.Effects

Item {
    id: a
    property var art: null               // Inhalt von art.json (art.py json)
    property real maxW: 800
    property real maxH: 400
    property real maxPx: 30              // never larger, even if there is room
    property real lineFactor: 1.18       // line height as in the terminal
    property string family: "JetBrains Mono"
    property real halo: 0.85             // opacity of the reading halo, 0 = off
    property int weight: Font.Bold       // thin strokes get lost on wallpapers

    FontMetrics { id: fm; font.family: a.family; font.weight: a.weight; font.pixelSize: 100 }
    readonly property real cw: fm.advanceWidth("M") / 100
    readonly property real px: !art ? 0 : Math.min(maxPx, maxW / (art.w * cw), maxH / (art.h * lineFactor))
    readonly property real lh: Math.round(px * lineFactor)
    implicitWidth: art ? Math.ceil(txt.implicitWidth) : 0
    implicitHeight: art ? art.h * lh : 0

    Text {
        id: txt
        textFormat: Text.StyledText
        text: a.art ? a.art.styled.join("<br>") : ""
        font.family: a.family
        font.pixelSize: Math.max(1, a.px)
        font.weight: a.weight
        font.features: { "liga": 0, "calt": 0, "dlig": 0 }   // no ligatures: |= stays |=
        lineHeightMode: Text.FixedHeight
        lineHeight: a.lh
        layer.enabled: a.halo > 0 && !!a.art
        layer.effect: MultiEffect {
            shadowEnabled: true
            shadowColor: a.art ? a.art.bg : "black"
            shadowOpacity: a.halo
            shadowBlur: 1.0
            blurMax: 24
            shadowHorizontalOffset: 0
            shadowVerticalOffset: 0
        }
    }
}
