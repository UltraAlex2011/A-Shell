// Matugen · GPU: container transform from Material 3. The tile itself grows into the view: position, size and
// corner radius glide together from the tile to the surface, the color passes from the tile surface into the background
// . The content only fades in when the shape has almost settled, and scales slightly along (fade-through).
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 28
    Tween { id: growTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { growTw.to(1, 560 * pace, 0, Motion.big); bodyTw.to(1, 380 * pace, 300 * pace, Motion.soft); }
    function leave() { bodyTw.to(0, 120 * pace, 0, Motion.soft); growTw.to(0, 320 * pace, 80 * pace, Motion.soft); goneAfter(420); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.4, 0.12); return [v, 0, 0, 0.92 + 0.08 * v]; }
    visible: growTw.value > 0.003

    readonly property real p: growTw.value
    function mix(a, b) { return a + (b - a) * p; }
    Rectangle {
        x: g.mix(g.origin.x, g.ax); y: g.mix(g.origin.y, g.ay)
        width: g.mix(g.origin.width, g.aw); height: g.mix(g.origin.height, g.ah)
        radius: g.mix(sq ? 0 : 20, g.r); antialiasing: true
        color: Qt.tint(g.bg, g.alpha(g.card, 1 - g.p))
        opacity: Math.min(1, g.p * 4)
    }
    // light fringe: during the travel the surface carries a delicate edge in the accent that disappears on arrival
    Rectangle {
        x: g.mix(g.origin.x, g.ax); y: g.mix(g.origin.y, g.ay)
        width: g.mix(g.origin.width, g.aw); height: g.mix(g.origin.height, g.ah)
        radius: g.mix(sq ? 0 : 20, g.r); antialiasing: true
        color: "transparent"; border.width: 1.5
        border.color: g.alpha(g.acc, 0.6 * Math.sin(Math.PI * Math.min(1, g.p)))
    }
}
