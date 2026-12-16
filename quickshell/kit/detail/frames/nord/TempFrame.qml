// Nord · Temperature: icicles at the bottom edge. When opening they grow one after another from the tile's side; their
// length shows how cold it is: the hotter the hottest sensor, the further they thaw (at 90 °C only
// stubs remain). Below every icicle hangs a drop that gets heavier with the heat.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 16
    Tween { id: formTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { formTw.to(1, 820 * pace, 0, Motion.soft); bodyTw.to(1, 520 * pace, 200 * pace, Motion.soft); }
    function leave() { bodyTw.to(0, 150 * pace, 0, Motion.soft); formTw.to(0, 260 * pace, 60 * pace, Motion.soft); goneAfter(340); }
    // the content glides down into place like meltwater
    function part(i) { const v = stagger(bodyTw.value, i, 1.7, 0.25); return [v, 0, -(1 - v) * 12, 1]; }
    readonly property real form: formTw.value
    visible: form > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: Math.min(1, g.form * 2)
        border.width: 1; border.color: g.alpha(g.line, 0.8)
    }
    Tween { id: cold; follow: 1 - Math.max(0, Math.min(1, ((g.live.temp || 30) - 30) / 60)); ms: 1200; curve: Motion.soft }
    Canvas {
        id: ice
        x: g.ax + 8; y: g.ay + g.ah - 9; width: g.aw - 16; height: 96
        antialiasing: true
        readonly property real p: g.form
        readonly property real k: cold.value
        onPChanged: requestPaint()
        onKChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), w = width, n = Math.floor(w / 34);
            c.reset();
            // growth starts on the tile's side
            const startLeft = g.side < 0;
            // ice edge on top: a narrow, slightly wavy hem
            c.fillStyle = g.alpha(g.hi, 0.22);
            c.beginPath(); c.moveTo(0, 6);
            for (let x = 0; x <= w; x += 12) c.lineTo(x, 9 + 1.5 * Math.sin(x / 31));
            c.lineTo(w, 6); c.closePath(); c.fill();
            for (let i = 0; i < n; i++) {
                const x = (i + 0.5) * w / n + (g.noise(i) - 0.5) * 12;
                const order = startLeft ? i / n : 1 - i / n;
                const f = Math.max(0, Math.min(1, p * 1.8 - order * 0.8));
                if (f <= 0) continue;
                const full = 18 + 60 * g.noise(i + 40) * (i % 3 === 1 ? 1 : 0.55);
                const len = (6 + (full - 6) * k) * f;
                const half = 3 + 4 * g.noise(i + 90);
                // icicle: wide at the top, narrow towards the tip, tip slightly rounded
                const gr = c.createLinearGradient(0, 8, 0, 8 + len);
                gr.addColorStop(0, g.alpha(g.hi, 0.55));
                gr.addColorStop(1, g.alpha(g.acc, 0.25));
                c.fillStyle = gr;
                c.beginPath();
                c.moveTo(x - half, 8);
                c.quadraticCurveTo(x - half * 0.4, 8 + len * 0.6, x - 0.8, 8 + len);
                c.quadraticCurveTo(x, 8 + len + 1.6, x + 0.8, 8 + len);
                c.quadraticCurveTo(x + half * 0.4, 8 + len * 0.6, x + half, 8);
                c.closePath(); c.fill();
                // drop: grows with the heat
                const d = (1 - k) * 2.4 * f;
                if (d > 0.4) { c.fillStyle = g.alpha(g.acc, 0.7); c.beginPath(); c.arc(x, 8 + len + 3 + d, d, 0, Math.PI * 2); c.fill(); }
            }
        }
    }
}
