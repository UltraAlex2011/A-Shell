// Gothic · Temperature: an iron brazier below the view. The coals ignite from the middle outwards;
// how strongly they glow shows the hottest sensor: at 30 °C only a dark red in the core, from 80 °C bright up to the
// edge. Every coal breathes slowly on its own (15 frames per second are enough for embers, that saves computing time).
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 4
    Tween { id: igniteTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 600 * pace, 0, Motion.soft); igniteTw.to(1, 1000 * pace, 200 * pace, Motion.soft); }
    function leave() { igniteTw.to(0, 220 * pace, 0, Motion.soft); bodyTw.to(0, 240 * pace, 80 * pace, Motion.soft); goneAfter(340); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.4, 0.16); return [v * v, 0, 0, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.5)
    }

    Tween { id: heat; follow: Math.max(0, Math.min(1, ((g.live.temp || 30) - 30) / 50)); ms: 1500; curve: Motion.soft }
    property real t: 0
    Timer { interval: 66; repeat: true; running: !g.calm && igniteTw.value > 0.99; onTriggered: { g.t += 0.066; coals.requestPaint(); } }
    Canvas {
        id: coals
        readonly property real bandH: 44
        x: g.ax + 30; y: g.ay + g.ah - 4; width: g.aw - 60; height: bandH
        antialiasing: true
        readonly property real p: igniteTw.value
        readonly property real k: heat.value
        onPChanged: requestPaint()
        onKChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), w = width, n = Math.floor(w / 26);
            c.reset();
            // Kohlen: liegende Ovale in zwei Lagen
            for (let layer = 0; layer < 2; layer++)
                for (let i = 0; i < n; i++) {
                    const x = (i + 0.5 + (layer ? 0.5 : 0)) * w / n, y = layer ? 16 : 24;
                    const d = Math.abs(x - w / 2) / (w / 2);
                    const on = Math.max(0, Math.min(1, p * 1.8 - d));
                    if (on <= 0) continue;
                    const rx = 13 + 4 * g.noise(i * 3 + layer), ry = 7 + 2 * g.noise(i * 5 + layer);
                    const breath = 0.75 + 0.25 * Math.sin(g.t * (0.8 + g.noise(i + layer * 50)) + i);
                    const glow = on * (0.25 + 0.75 * k) * breath;
                    const gr = c.createRadialGradient(x, y, 0, x, y, rx);
                    gr.addColorStop(0, g.alpha(g.acc2, 0.85 * glow));
                    gr.addColorStop(0.35 + 0.5 * (1 - k), g.alpha(Qt.darker(g.acc2, 2.2), 0.8 * on));
                    gr.addColorStop(1, g.alpha(g.card, on));
                    c.fillStyle = gr;
                    c.beginPath(); c.ellipse(x - rx, y - ry, rx * 2, ry * 2); c.fill();
                }
            // rim of the brazier: iron bowl with rivets
            c.fillStyle = g.alpha(g.line, 0.75 * p);
            c.beginPath(); c.moveTo(0, 26); c.quadraticCurveTo(w / 2, 52, w, 26); c.lineTo(w, 30); c.quadraticCurveTo(w / 2, 58, 0, 30); c.closePath(); c.fill();
            c.fillStyle = g.alpha(g.hi, 0.35 * p);
            for (let i = 1; i < 12; i++) { const x = i * w / 12, y = 28 + 13.5 * (1 - Math.pow((x - w / 2) / (w / 2), 2)); c.beginPath(); c.arc(x, y, 1.6, 0, Math.PI * 2); c.fill(); }
        }
    }
}
