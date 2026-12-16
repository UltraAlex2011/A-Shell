import QtQuick

// A Nerd Font glyph, centered in a square field
Text {
    property real px: 15
    width: Math.round(px * 1.4)
    height: width
    color: Stil.ink
    font.family: Stil.glyphs
    font.pixelSize: px
    horizontalAlignment: Text.AlignHCenter
    verticalAlignment: Text.AlignVCenter
}
