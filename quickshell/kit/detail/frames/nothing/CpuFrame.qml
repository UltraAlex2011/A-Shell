// Nothing · CPU: Glyph light strips. Above and below the view lies a row of short light capsules each. When opening
// a chaser light runs once from the tile outwards, then the top row shows the total load (that many capsules
// light up), the bottom one the busiest thread. Lit capsules breathe very slightly instead of blinking.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 18
    readonly property real cap: 26
    readonly property real gap: 8
    Tween { id: chaseTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 360 * pace, 0, Motion.soft); chaseTw.to(1, 760 * pace, 80 * pace, Motion.linear); }
    function leave() { bodyTw.to(0, 160 * pace, 80 * pace, Motion.soft); chaseTw.to(0, 240 * pace, 0, Motion.linear); goneAfter(300); }
    // matter-of-fact: parts fade in briskly, without travel
    function part(i) { const v = stagger(bodyTw.value, i, 1.8, 0.2); return [Math.min(1, v * 1.6), 0, 0, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.line
    }
    readonly property int n: Math.floor((aw - 2 * r) / (cap + gap))
    readonly property real x0: ax + (aw - n * (cap + gap) + gap) / 2
    // capsule i of the row: chaser light (distance to the tile) or measurement
    readonly property real tile: (ox - x0) / (cap + gap)
    Tween { id: loadTw; follow: Math.max(0, Math.min(1, g.live.load || 0)); ms: 400; curve: Motion.soft }
    readonly property real hot: (live.cores || []).reduce((a, v) => Math.max(a, v), 0)
    Tween { id: hotTw; follow: Math.max(0, Math.min(1, g.hot)); ms: 400; curve: Motion.soft }
    property real t: 0
    FrameAnimation { running: !g.calm && chaseTw.value > 0.99; onTriggered: g.t += frameTime }

    Repeater {
        model: g.n * 2
        Rectangle {
            required property int index
            readonly property bool upper: index < g.n
            readonly property int k: index % g.n
            // chaser light: bright where the wave is right now
            readonly property real wave: Math.max(0, 1 - Math.abs(Math.abs(k - g.tile) - chaseTw.value * g.n) / 3)
            readonly property bool on: k < Math.round((upper ? loadTw.value : hotTw.value) * g.n)
            // once the wave has passed the capsule, it shows the measurement
            readonly property real passed: Math.max(0, Math.min(1, (chaseTw.value * g.n - Math.abs(k - g.tile)) / 2))
            x: g.x0 + k * (g.cap + g.gap); y: upper ? g.ay - 16 : g.ay + g.ah + 10
            width: g.cap; height: 6; radius: 3; antialiasing: true
            color: g.acc
            opacity: Math.max(wave, 0.12 * Math.min(1, chaseTw.value * 4) + (on ? 0.74 + 0.14 * Math.sin(g.t * 1.6 + k * 0.2) : 0) * passed)
        }
    }
}
