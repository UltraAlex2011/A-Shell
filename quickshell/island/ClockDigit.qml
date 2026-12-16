// A digit roller of the island clock (ci-dg + ci-strip in the design): the digits
// 0..count-1 stand below each other, the roller springs to the current digit.
// colon = fester Doppelpunkt (margin 0 1px im Design).
import QtQuick
import qs.motion

Item {
    id: dg
    property int count: 10
    property int value: 0
    property bool colon: false
    property string fam
    property int wt: 400
    property real px: 15
    property real ls: 0
    property color color

    TextMetrics {
        id: tm
        font.family: dg.fam
        font.pixelSize: dg.px
        font.weight: dg.wt
        font.letterSpacing: dg.ls
        font.features: { "tnum": 1 }
        text: dg.colon ? ":" : "0"
    }

    // advanceWidth already contains the letter spacing (like CSS: after every character)
    width: tm.advanceWidth + (colon ? 2 : 0)
    height: 20
    clip: true

    Column {
        x: dg.colon ? 1 : 0
        y: cd1.value
        Tween { id: cd1; follow: -dg.value * 20; ms: 640; curve: Motion.grow }
        Repeater {
            model: dg.colon ? 1 : dg.count
            Txt {
                required property int index
                width: dg.width - (dg.colon ? 2 : 0)
                height: 20
                horizontalAlignment: Text.AlignHCenter
                verticalAlignment: Text.AlignVCenter
                fam: dg.fam; wt: dg.wt; px: dg.px; ls: dg.ls
                color: dg.color
                text: dg.colon ? ":" : index
            }
        }
    }
}
