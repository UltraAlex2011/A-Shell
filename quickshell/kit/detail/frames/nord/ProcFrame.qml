// Nord · Processes: a fjord map. Contour lines like on a map lie at the left and right edge, they
// are traced from the inside out. The table rows settle one after another from above like snow.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 16
    Tween { id: mapTw; value: 0 }
    Tween { id: snowTw; value: 0 }
    Component.onCompleted: { mapTw.to(1, 900 * pace, 0, Motion.soft); snowTw.to(1, 800 * pace, 220 * pace, Motion.soft); }
    function leave() { snowTw.to(0, 160 * pace, 0, Motion.soft); mapTw.to(0, 260 * pace, 60 * pace, Motion.soft); goneAfter(340); }
    function part(i) {
        if (i < 100) { const v = stagger(snowTw.value, i, 2.0, 0.2); return [v, 0, -(1 - v) * 10, 1]; }
        const v = stagger(snowTw.value, i - 100, 2.2, 0.045);
        return [v, 0, -(1 - v) * 9, 1];
    }
    readonly property real map: mapTw.value
    visible: map > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: Math.min(1, g.map * 2)
        border.width: 1; border.color: g.alpha(g.line, 0.8)
    }

    // contour lines: closed, softly waved curves around a peak outside the edge
    Repeater {
        model: 2
        Canvas {
            id: topo
            required property int index
            readonly property bool east: index === 1
            x: east ? g.ax + g.aw - 70 : g.ax - 90; y: g.ay - 30; width: 160; height: g.ah + 60
            antialiasing: true
            readonly property real p: g.map
            onPChanged: requestPaint()
            onPaint: {
                const c = getContext("2d"), w = width, h = height;
                c.reset();
                // clipped to the view's surface and a strip outside
                const gx = east ? w + 10 : -10, gy = h * (0.35 + 0.3 * g.noise(index + 5));
                const n = 7;
                for (let k = 0; k < n; k++) {
                    const f = Math.max(0, Math.min(1, p * 1.6 - k * 0.09));
                    if (f <= 0) continue;
                    const R = 26 + k * 19, steps = 90;
                    c.strokeStyle = g.alpha(k % 3 === 2 ? g.acc : g.dim, k % 3 === 2 ? 0.5 : 0.3);
                    c.lineWidth = k % 3 === 2 ? 1.3 : 1;
                    c.beginPath();
                    for (let s = 0; s <= steps * f; s++) {
                        const a = s / steps * Math.PI * 2;
                        const wob = 1 + 0.16 * Math.sin(a * 3 + k * 0.7 + index) + 0.08 * Math.sin(a * 5 + k);
                        const x = gx + Math.cos(a) * R * wob * 0.8, y = gy + Math.sin(a) * R * wob * 2.1;
                        if (s === 0) c.moveTo(x, y); else c.lineTo(x, y);
                    }
                    c.stroke();
                }
            }
        }
    }
}
