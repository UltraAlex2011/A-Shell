// Text in the exhibit wall's terminal font, one grid row high.
import QtQuick

Text {
    required property Item b
    property bool bold: false
    height: b.lh
    verticalAlignment: Text.AlignVCenter
    font.family: b.mono
    font.pixelSize: b.fs
    font.weight: bold ? Font.Bold : Font.Normal
    color: b.text
    textFormat: Text.PlainText
    renderType: Text.NativeRendering
    elide: Text.ElideRight
}
