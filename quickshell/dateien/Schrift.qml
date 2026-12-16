import QtQuick

// text in the theme's UI font
Text {
    property real px: 13
    color: Stil.ink
    font.family: Stil.font
    font.pixelSize: Stil.fs(px)
    elide: Text.ElideRight
    verticalAlignment: Text.AlignVCenter
}
