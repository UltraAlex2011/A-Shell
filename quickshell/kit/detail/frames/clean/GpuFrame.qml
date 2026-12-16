// Clean · GPU: a curtain of two hairlines. They start on top of each other at the tile's height and move apart upwards
// and downwards; between them the view is revealed. When they reach the top and bottom edge, they become the edge.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 14
    Tween { id: openTw; value: 0 }
    Component.onCompleted: openTw.to(1, 640 * pace, 0, Motion.soft)
    function leave() { openTw.to(0, 300 * pace, 0, Motion.soft); goneAfter(320); }
    // the content stands still, the curtain reveals it
    function part(i) { return [Math.min(1, openTw.value * 2), 0, 0, 1]; }
    visible: openTw.value > 0.003

    readonly property real cy: Math.max(ay + 20, Math.min(ay + ah - 20, oy))
    readonly property real y0: cy + (ay - cy) * openTw.value
    readonly property real y1: cy + (ay + ah - cy) * openTw.value
    slot.clip: true
    slot.y: y0; slot.height: y1 - y0

    Rectangle {
        x: g.ax; y: g.y0; width: g.aw; height: g.y1 - g.y0
        radius: Math.min(g.r, height / 2); antialiasing: true
        color: g.bg
        border.width: 1; border.color: g.alpha(g.line, Math.max(0, openTw.value - 0.85) / 0.15)
    }
    // the two lines: run across the full width and turn into the edge at the end
    Repeater {
        model: 2
        Rectangle {
            required property int index
            x: g.ax + g.r; width: g.aw - 2 * g.r; height: 1
            y: index ? g.y1 - 1 : g.y0
            color: g.hi; opacity: 1 - Math.max(0, openTw.value - 0.85) / 0.15
        }
    }
}
