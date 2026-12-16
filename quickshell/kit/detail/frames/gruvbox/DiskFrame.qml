// Gruvbox · Storage: a card file drawer. It is pulled out of the tile: first to full width, then downwards
// until the front with handle and label frame stands below the view. When closing it is pushed back.
// The guide rails at the sides show how far out it is; the label names the content.
import QtQuick
import qs.motion
import qs.island as Isl
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 8
    Tween { id: wideTw; value: 0 }
    Tween { id: pullTw; value: 0 }
    Tween { id: cardTw; value: 0 }
    Component.onCompleted: { wideTw.to(1, 300 * pace, 0, Motion.soft); pullTw.to(1, 560 * pace, 160 * pace, Motion.big); cardTw.to(1, 420 * pace, 460 * pace, Motion.soft); }
    function leave() { cardTw.to(0, 140 * pace, 0, Motion.soft); pullTw.to(0, 260 * pace, 40 * pace, Motion.soft); wideTw.to(0, 180 * pace, 260 * pace, Motion.soft); goneAfter(460); }
    // index cards stand up: tilt forward out of the depth (small scale, from above)
    function part(i) { const v = stagger(cardTw.value, i, 1.8, 0.3); return [v, 0, -(1 - v) * 10, 0.97 + 0.03 * v]; }

    function lerp(a, b, t) { return a + (b - a) * t; }
    readonly property real wide: wideTw.value
    readonly property real pull: Math.max(0, pullTw.value)
    readonly property real x0: lerp(origin.x, ax, wide)
    readonly property real x1: lerp(origin.x + origin.width, ax + aw, wide)
    readonly property real y0: lerp(origin.y, ay, wide)
    readonly property real y1: lerp(origin.y + origin.height, ay + ah, pull)   // front of the drawer
    visible: wide > 0.003
    slot.clip: true
    slot.x: x0; slot.y: y0; slot.width: x1 - x0; slot.height: Math.max(0, y1 - y0)

    // Kasten
    Rectangle {
        x: g.x0; y: g.y0; width: g.x1 - g.x0; height: g.y1 - g.y0
        radius: g.r; antialiasing: true
        color: g.bg; border.width: 1.5; border.color: g.line
    }
    // guide rails left and right with rollers
    Repeater {
        model: 2
        Item {
            required property int index
            x: index === 0 ? g.x0 - 10 : g.x1 + 4; y: g.y0 + 6
            width: 6; height: Math.max(0, g.y1 - g.y0 - 12)
            Rectangle { anchors.fill: parent; radius: 3; color: g.alpha(g.line, 0.8) }
            Repeater {
                model: 3
                Rectangle {
                    required property int index
                    x: -2; width: 10; height: 10; radius: 5; antialiasing: true
                    y: Math.max(0, parent.height - 12) * index / 2
                    color: g.card; border.width: 1.5; border.color: g.line
                }
            }
        }
    }
    // front: wide rail below the box, handle recess and label frame
    Item {
        x: g.x0 - 14; y: g.y1 - 4; width: g.x1 - g.x0 + 28; height: 30
        Rectangle { anchors.fill: parent; radius: g.sq ? 0 : 8; antialiasing: true; color: g.card; border.width: 1.5; border.color: g.line }
        // Griff
        Rectangle {
            anchors.centerIn: parent; width: Math.min(220, parent.width * 0.2); height: 10; radius: 5; antialiasing: true
            color: g.alpha(g.line, 0.9)
            Rectangle { anchors.centerIn: parent; width: parent.width - 24; height: 3; radius: 1.5; color: g.bg }
        }
        // label frame with text
        Rectangle {
            x: parent.width / 2 + Math.min(220, parent.width * 0.2) / 2 + 26; anchors.verticalCenter: parent.verticalCenter
            width: label.width + 22; height: 20; radius: g.sq ? 0 : 3
            color: g.bg; border.width: 1; border.color: g.dim
            opacity: Math.min(1, g.pull * 1.5)
            Isl.Txt { id: label; anchors.centerIn: parent; fam: g.fam; wt: Math.max(500, g.fw); px: 11; color: g.tx; text: "Storage" }
        }
    }
}
