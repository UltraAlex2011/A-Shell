// Clean · Storage: a box unfolds. First a fold line runs from the tile across the
// width, then the top and bottom halves fold open from it; while they fold they still lie in the
// shadow of the fold. The fold line fades once the surface is open.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 14
    Tween { id: creaseTw; value: 0 }
    Tween { id: foldTw; value: 0 }
    Component.onCompleted: { creaseTw.to(1, 380 * pace, 0, Motion.soft); foldTw.to(1, 560 * pace, 300 * pace, Motion.snap); }
    function leave() { foldTw.to(0, 260 * pace, 0, Motion.soft); creaseTw.to(0, 180 * pace, 220 * pace, Motion.soft); goneAfter(420); }
    function part(i) { return [Math.min(1, foldTw.value * 1.5), 0, 0, 1]; }
    visible: creaseTw.value > 0.003

    readonly property real cy: ay + ah / 2
    readonly property real cx: Math.max(ax, Math.min(ax + aw, ox))
    readonly property real f: foldTw.value
    readonly property real y0: cy - ah / 2 * f
    readonly property real y1: cy + ah / 2 * f
    slot.clip: true
    slot.y: y0; slot.height: y1 - y0

    Rectangle {
        x: g.ax; y: g.y0; width: g.aw; height: g.y1 - g.y0
        radius: Math.min(g.r, height / 2); antialiasing: true
        color: g.bg; border.width: 1; border.color: g.line
        visible: height > 1
        // shadow of the fold: darker towards the fold line, disappears while unfolding
        gradient: Gradient {
            GradientStop { position: 0.0; color: g.bg }
            GradientStop { position: 0.5; color: Qt.darker(g.bg, 1 + 0.6 * (1 - g.f)) }
            GradientStop { position: 1.0; color: g.bg }
        }
    }
    // Falzlinie
    Rectangle {
        readonly property real w: g.aw * creaseTw.value
        x: Math.max(g.ax, Math.min(g.ax + g.aw - w, g.cx - w / 2)); width: w
        y: g.cy; height: 1
        color: g.hi; opacity: 1 - g.f
    }
}
