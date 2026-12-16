// Nothing · Processes: a ticker above the top edge. A narrow display field opens up from the tile,
// then the names of the processes computing the most right now run through from right to left. The rows of the
// Tabelle folgen in derselben Richtung.
import QtQuick
import qs.motion
import qs.island as Isl
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 18
    Tween { id: stripTw; value: 0 }
    Tween { id: rowsTw; value: 0 }
    Component.onCompleted: { stripTw.to(1, 520 * pace, 0, Motion.soft); rowsTw.to(1, 800 * pace, 180 * pace, Motion.soft); }
    function leave() { rowsTw.to(0, 160 * pace, 0, Motion.soft); stripTw.to(0, 220 * pace, 60 * pace, Motion.soft); goneAfter(300); }
    function part(i) {
        const v = i < 100 ? stagger(rowsTw.value, i, 1.6, 0.2) : stagger(rowsTw.value, i - 100, 2.2, 0.04);
        return [Math.min(1, v * 1.5), (1 - v) * 14, 0, 1];
    }
    visible: stripTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: Math.min(1, stripTw.value * 1.5)
        border.width: 1; border.color: g.line
    }

    readonly property string names: (live.top || []).map(s => s.toUpperCase()).join("   /   ")
    property real scroll: 0
    FrameAnimation { running: !g.calm && stripTw.value > 0.99; onTriggered: g.scroll += frameTime * 46 }

    Rectangle {
        id: strip
        readonly property real full: g.aw - 48
        readonly property real cx: Math.max(g.ax + 24 + full / 2 * stripTw.value, Math.min(g.ax + 24 + full - full / 2 * stripTw.value, g.ox))
        x: cx - full / 2 * stripTw.value; y: g.ay - 40
        width: full * stripTw.value; height: 26; radius: sq ? 0 : 13
        antialiasing: true
        color: g.bg; border.width: 1; border.color: g.line
        opacity: Math.min(1, stripTw.value * 3)
        clip: true
        Row {
            id: ticker
            readonly property real loop: first.implicitWidth + 60
            x: 16 - (g.scroll % Math.max(1, loop))
            anchors.verticalCenter: parent.verticalCenter
            spacing: 60
            opacity: Math.max(0, (stripTw.value - 0.6) / 0.4)
            Isl.Txt { id: first; fam: g.fam; px: 12; color: g.tx; text: g.names }
            Isl.Txt { fam: g.fam; px: 12; color: g.tx; text: g.names }
        }
        // fade out softly at both ends of the field
        Rectangle {
            width: 36; height: parent.height - 2; y: 1; x: 1
            gradient: Gradient { orientation: Gradient.Horizontal; GradientStop { position: 0; color: g.bg } GradientStop { position: 1; color: g.alpha(g.bg, 0) } }
        }
        Rectangle {
            width: 36; height: parent.height - 2; y: 1; x: parent.width - 37
            gradient: Gradient { orientation: Gradient.Horizontal; GradientStop { position: 0; color: g.alpha(g.bg, 0) } GradientStop { position: 1; color: g.bg } }
        }
    }
}
