// Clean · Network: registration marks as on a print sheet. Fine angles sit at all four corners and move into place
// from outside when opening. Between the top marks a dot moves to the right, as fast as the receive rate,
// between the bottom ones one to the left, as fast as the send rate; without traffic they fade out.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 14
    Tween { id: marksTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 420 * pace, 0, Motion.soft); marksTw.to(1, 560 * pace, 60 * pace, Motion.snap); }
    function leave() { marksTw.to(0, 200 * pace, 0, Motion.soft); bodyTw.to(0, 200 * pace, 60 * pace, Motion.soft); goneAfter(300); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.16); return [v, 0, 0, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.6)
    }

    readonly property real gap: 12
    readonly property real arm: 22
    Repeater {
        model: 4
        Item {
            id: mark
            required property int index
            readonly property int sx: index === 1 || index === 2 ? 1 : -1
            readonly property int sy: index >= 2 ? 1 : -1
            readonly property real off: g.gap + (1 - marksTw.value) * 24
            x: (sx > 0 ? g.ax + g.aw : g.ax) + sx * off
            y: (sy > 0 ? g.ay + g.ah : g.ay) + sy * off
            opacity: marksTw.value
            Rectangle { x: mark.sx > 0 ? -g.arm : 0; width: g.arm; height: 1; color: g.hi }
            Rectangle { y: mark.sy > 0 ? -g.arm : 0; width: 1; height: g.arm; color: g.hi }
        }
    }

    function rate(v) { return Math.min(1, Math.log10(1 + (v || 0) / 1000) / 4); }
    Tween { id: actIn; follow: g.rate(g.live.down) > 0.02 ? 1 : 0; ms: 700; curve: Motion.soft }
    Tween { id: actOut; follow: g.rate(g.live.up) > 0.02 ? 1 : 0; ms: 700; curve: Motion.soft }
    property real posIn: 0
    property real posOut: 0
    FrameAnimation {
        running: !g.calm && marksTw.value > 0.99
        onTriggered: { g.posIn = (g.posIn + frameTime * (0.04 + 0.5 * g.rate(g.live.down))) % 1; g.posOut = (g.posOut + frameTime * (0.04 + 0.5 * g.rate(g.live.up))) % 1; }
    }
    Repeater {
        model: 2
        Rectangle {
            required property int index
            readonly property bool inbound: index === 0
            readonly property real span: g.aw - 2 * g.arm
            readonly property real q: inbound ? g.posIn : 1 - g.posOut
            // fade in and out softly at the ends
            readonly property real edge: Math.min(1, Math.min(q, 1 - q) * 10)
            x: g.ax + g.arm + q * span - 2.5; y: (inbound ? g.ay - g.gap : g.ay + g.ah + g.gap) - 2
            width: 5; height: 5; radius: 2.5; antialiasing: true
            color: inbound ? g.hi : g.acc
            opacity: edge * (inbound ? actIn.value : actOut.value) * marksTw.value
        }
    }
}
