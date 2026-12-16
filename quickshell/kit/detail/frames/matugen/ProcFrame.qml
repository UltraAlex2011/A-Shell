// Matugen · Processes: tonal surfaces as in Material 3. A higher tonal band for the title and column headers wipes in from
// the left over the top edge of the surface, below it a narrow bar in the second color family. The rows glide
// in from below with emphasized deceleration, one after another.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 28
    Tween { id: bandTw; value: 0 }
    Tween { id: rowsTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 400 * pace, 0, Motion.soft); bandTw.to(1, 620 * pace, 80 * pace, Motion.big); rowsTw.to(1, 820 * pace, 220 * pace, Motion.soft); }
    function leave() { rowsTw.to(0, 160 * pace, 0, Motion.soft); bandTw.to(0, 200 * pace, 0, Motion.soft); bodyTw.to(0, 200 * pace, 100 * pace, Motion.soft); goneAfter(320); }
    function part(i) {
        const v = i < 100 ? stagger(rowsTw.value, i, 1.6, 0.2) : stagger(rowsTw.value, i - 100, 2.2, 0.04);
        return [v, 0, (1 - Motion.at(Motion.big, v)) * 16, 1];
    }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
    }
    // tonal band: round on top like the surface, straight at the bottom
    Item {
        x: g.ax; y: g.ay; width: g.aw * bandTw.value; height: 100
        clip: true
        Rectangle {
            width: g.aw; height: 100 + g.r; radius: g.r; antialiasing: true
            color: Qt.tint(g.bg, g.alpha(g.acc, 0.08))
        }
        Rectangle { y: 100 - 3; width: g.aw; height: 3; color: g.alpha(g.acc2, 0.45) }
    }
}
