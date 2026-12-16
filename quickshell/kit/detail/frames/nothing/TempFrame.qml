// Nothing · Temperature: a segment scale as a half arc above the top right corner. When opening it does a
// self-test: all segments run up once and back down to the hottest spot. From 80 percent of the scale
// the segments light up red.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 18
    Tween { id: testTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 380 * pace, 0, Motion.soft); testTw.to(1, 1000 * pace, 100 * pace, Motion.linear); }
    function leave() { testTw.to(0, 220 * pace, 0, Motion.soft); bodyTw.to(0, 180 * pace, 80 * pace, Motion.soft); goneAfter(300); }
    // parts grow downwards from the scale
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.18); return [Math.min(1, v * 1.5), 0, (1 - v) * -6, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.line
    }

    Tween { id: heat; follow: Math.max(0, Math.min(1, ((g.live.temp || 30) - 20) / 80)); ms: 900; curve: Motion.soft }
    Canvas {
        id: dial
        readonly property real rad: 56
        readonly property int segs: 15
        x: g.ax + g.aw - 80 - rad - 6; y: g.ay - rad - 14; width: rad * 2 + 12; height: rad + 12
        antialiasing: true
        readonly property real p: testTw.value
        readonly property real k: heat.value
        onPChanged: requestPaint()
        onKChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), cx = width / 2, cy = height - 2, n = segs, step = Math.PI / n, gap = 0.035;
            const sweep = p < 0.5 ? p * 2 : 2 - p * 2;
            const lvl = Math.max(sweep, k * Math.min(1, p * 2)) * n;
            c.reset();
            c.lineWidth = 9; c.lineCap = "butt";
            for (let i = 0; i < n; i++) {
                const a0 = Math.PI + i * step + gap, a1 = Math.PI + (i + 1) * step - gap;
                const on = Math.max(0, Math.min(1, lvl - i));
                c.strokeStyle = g.alpha(g.line, 0.9);
                c.beginPath(); c.arc(cx, cy, rad, a0, a1); c.stroke();
                if (on <= 0) continue;
                c.strokeStyle = g.alpha(i >= n * 0.8 ? g.warn : g.hi, on);
                c.beginPath(); c.arc(cx, cy, rad, a0, a1); c.stroke();
            }
        }
    }
}
