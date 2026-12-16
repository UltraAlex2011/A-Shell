// Gothic · CPU: a blind arcade. Above the top edge stands a row of pointed arches, one per thread; they grow from the
// tile one after another up from their imposts. Every arch is filled with light as far as its thread
// works, like a window with candles burning behind it.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 4
    Tween { id: riseTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 600 * pace, 0, Motion.soft); riseTw.to(1, 820 * pace, 160 * pace, Motion.soft); }
    function leave() { riseTw.to(0, 220 * pace, 0, Motion.soft); bodyTw.to(0, 240 * pace, 80 * pace, Motion.soft); goneAfter(340); }
    // solemn: slowly out of the dark, without travel
    function part(i) { const v = stagger(bodyTw.value, i, 1.4, 0.16); return [v * v, 0, 0, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.5)
    }

    readonly property var cores: live.cores || []
    readonly property int n: Math.max(1, cores.length)
    Canvas {
        id: arcade
        readonly property real h: 44
        x: g.ax; y: g.ay - h; width: g.aw; height: h + 1
        antialiasing: true
        readonly property real p: riseTw.value
        onPChanged: requestPaint()
        Connections { target: g; function onCoresChanged() { arcade.requestPaint(); } }
        onPaint: {
            const c = getContext("2d"), n = g.n, w = width, H = h;
            c.reset();
            // arches spread over the middle width, with little columns between them
            const span = Math.min(110, (w - 40) / n), x0 = (w - span * n) / 2;
            const tileX = g.ox - g.ax;
            for (let i = 0; i < n; i++) {
                const bx = x0 + i * span, cx = bx + span / 2;
                const order = Math.abs(cx - tileX) / w;
                const f = Math.max(0, Math.min(1, p * 1.8 - order));
                if (f <= 0) continue;
                const a = bx + 6, b = bx + span - 6, top = H - (H - 4) * f, spring = H - (H - 4) * f * 0.45;
                // pointed arch: two circular arcs meeting at the top
                const arch = () => {
                    c.beginPath(); c.moveTo(a, H); c.lineTo(a, spring);
                    c.quadraticCurveTo(a, top + (spring - top) * 0.15, cx, top);
                    c.quadraticCurveTo(b, top + (spring - top) * 0.15, b, spring);
                    c.lineTo(b, H);
                };
                // light: from the bottom up to the thread's load
                const load = Math.max(0, Math.min(1, g.cores[i] || 0));
                arch(); c.save(); c.clip();
                const gr = c.createLinearGradient(0, H, 0, top);
                gr.addColorStop(0, g.alpha(g.acc2, 0.45)); gr.addColorStop(Math.max(0.01, load), g.alpha(g.acc2, 0.12)); gr.addColorStop(Math.min(1, load + 0.01), g.alpha(g.acc2, 0));
                c.fillStyle = gr; c.fillRect(a, top, b - a, H - top);
                c.restore();
                c.strokeStyle = g.alpha(g.acc, 0.7); c.lineWidth = 1.3; arch(); c.stroke();
                // Kaempferstein: kleiner Querbalken am Bogenansatz
                c.fillStyle = g.alpha(g.acc, 0.6); c.fillRect(a - 3, spring - 1, 6, 2); c.fillRect(b - 3, spring - 1, 6, 2);
            }
            // cornice: line below the arcade
            c.strokeStyle = g.alpha(g.acc, 0.5 * p); c.lineWidth = 1;
            c.beginPath(); c.moveTo(0, H + 0.5); c.lineTo(w, H + 0.5); c.stroke();
        }
    }
}
