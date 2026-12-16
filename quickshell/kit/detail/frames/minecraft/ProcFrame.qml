// Minecraft · Processes: an inventory window with a raised pixel edge (bright top left, dark bottom right) and a
// crafting grid below the corner whose slots fill with the running processes (one slot per 40 processes).
// The window jumps open in three pixel steps, the rows drop into their places like items.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    Tween { id: popTw; value: 0 }
    Tween { id: dropTw; value: 0 }
    Component.onCompleted: { popTw.to(1, 300 * pace, 0, Motion.linear); dropTw.to(1, 720 * pace, 240 * pace, Motion.soft); }
    function leave() { dropTw.to(0, 140 * pace, 0, Motion.soft); popTw.to(0, 200 * pace, 100 * pace, Motion.linear); goneAfter(320); }
    function px4(v) { return Math.round(v / 4) * 4; }
    function part(i) {
        if (i < 100) { const v = stagger(dropTw.value, i, 2.0, 0.2); return [v, 0, px4(-(1 - v) * 12), 1]; }
        const v = stagger(dropTw.value, i - 100, 2.4, 0.05);
        return [Math.min(1, v * 2), 0, px4(-(1 - Motion.at(Motion.pop, v)) * 20), 1];
    }
    // three steps instead of stepless: 0.92 -> 0.97 -> 1 (like a window in the game)
    readonly property real step: popTw.value < 0.34 ? 0.92 : popTw.value < 0.67 ? 0.97 : 1
    visible: popTw.value > 0.003

    Item {
        x: g.ax - 8; y: g.ay - 8; width: g.aw + 16; height: g.ah + 16
        scale: g.step; opacity: Math.min(1, popTw.value * 3)
        Rectangle { anchors.fill: parent; color: g.card }
        Rectangle { x: 0; y: 0; width: parent.width - 4; height: 4; color: Qt.lighter(g.card, 1.8) }
        Rectangle { x: 0; y: 0; width: 4; height: parent.height - 4; color: Qt.lighter(g.card, 1.8) }
        Rectangle { x: 4; y: parent.height - 4; width: parent.width - 4; height: 4; color: Qt.darker(g.card, 2.0) }
        Rectangle { x: parent.width - 4; y: 4; width: 4; height: parent.height - 4; color: Qt.darker(g.card, 2.0) }
        Rectangle { x: 8; y: 8; width: parent.width - 16; height: parent.height - 16; color: g.bg }
    }

    // crafting grid below the bottom left corner: 3x3 slots, inset
    Grid {
        x: g.ax + 4; y: g.ay + g.ah + 14
        columns: 3; spacing: 2
        opacity: Math.max(0, popTw.value * 3 - 2)
        Repeater {
            model: 9
            Rectangle {
                required property int index
                width: 22; height: 22
                color: Qt.darker(g.card, 1.5)
                Rectangle { x: 0; y: 0; width: 22; height: 2; color: Qt.darker(g.card, 2.2) }
                Rectangle { x: 0; y: 0; width: 2; height: 22; color: Qt.darker(g.card, 2.2) }
                // used slot: small block in the accent color
                Rectangle {
                    visible: index < Math.min(9, Math.ceil((g.live.count || 0) / 40))
                    x: 6; y: 6; width: 12; height: 12
                    color: index % 2 ? g.acc2 : g.acc
                    Rectangle { x: 0; y: 0; width: 4; height: 4; color: Qt.lighter(parent.color, 1.3) }
                }
            }
        }
    }
}
