// Text as in the design CSS: tabular figures everywhere (* { tabular-nums }).
// Do not set variableAxes: changing axes per size make FreeType in
// Qt 6.11 crash (reproduced in the test stand); all fonts are static.
import QtQuick
import qs.theme

Text {
    property string fam: Theme.ui
    property real px: 11
    property int wt: 400
    property real ls: 0

    font.family: fam
    font.pixelSize: px
    font.weight: wt
    font.letterSpacing: ls
    font.features: { "tnum": 1 }
    renderType: Text.NativeRendering
}
