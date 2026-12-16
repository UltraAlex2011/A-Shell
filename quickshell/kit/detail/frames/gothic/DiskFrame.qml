// Gothic · Storage: a scroll. Both rods first lie on top of each other at the tile and then roll
// apart to the left and right; between them the parchment with the content becomes visible. When closing it rolls
// up again. The rolls get thinner the further they are unwound.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    Tween { id: unrollTw; value: 0 }
    Tween { id: inkTw; value: 0 }
    Component.onCompleted: { unrollTw.to(1, 900 * pace, 0, Motion.soft); inkTw.to(1, 600 * pace, 500 * pace, Motion.soft); }
    function leave() { inkTw.to(0, 160 * pace, 0, Motion.soft); unrollTw.to(0, 360 * pace, 60 * pace, Motion.soft); goneAfter(440); }
    // ink soaks in: only opacity, slowly
    function part(i) { const v = stagger(inkTw.value, i, 1.4, 0.18); return [v * v, 0, 0, 1]; }
    readonly property real u: unrollTw.value
    visible: u > 0.002

    function lerp(a, b, t) { return a + (b - a) * t; }
    readonly property real cx: Math.max(ax + 40, Math.min(ax + aw - 40, ox))
    readonly property real x0: lerp(cx, ax, u)
    readonly property real x1: lerp(cx, ax + aw, u)
    slot.clip: true
    slot.x: x0; slot.width: x1 - x0

    // Pergament
    Rectangle {
        x: g.x0; y: g.ay; width: g.x1 - g.x0; height: g.ah
        color: Qt.tint(g.bg, g.alpha(g.card, 0.9))
        border.width: 1; border.color: g.alpha(g.line, 0.35)
        // border lines like on a charter
        Rectangle { x: 10; y: 10; width: parent.width - 20; height: parent.height - 20; color: "transparent"; border.width: 1; border.color: g.alpha(g.acc, 0.18) }
    }
    // Rollen
    Repeater {
        model: 2
        Item {
            id: roll
            required property int index
            readonly property real d: 30 - 12 * g.u                     // diameter shrinks while unwinding
            x: (index === 0 ? g.x0 : g.x1) - d / 2; y: g.ay - 14
            width: d; height: g.ah + 28
            Rectangle {
                anchors.fill: parent; radius: width / 2; antialiasing: true
                gradient: Gradient {
                    orientation: Gradient.Horizontal
                    GradientStop { position: 0.0; color: Qt.darker(g.card, 1.4) }
                    GradientStop { position: 0.45; color: Qt.tint(g.card, g.alpha(g.acc, 0.25)) }
                    GradientStop { position: 1.0; color: Qt.darker(g.card, 1.6) }
                }
                border.width: 1; border.color: g.alpha(g.line, 0.6)
            }
            // knobs at the top and bottom
            Repeater {
                model: 2
                Rectangle {
                    required property int index
                    x: roll.width / 2 - 7; y: index ? roll.height - 2 : -12
                    width: 14; height: 14; radius: 7; antialiasing: true
                    color: g.alpha(g.acc, 0.75)
                }
            }
        }
    }
}
