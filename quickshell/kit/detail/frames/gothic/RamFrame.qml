// Gothic · RAM: an organ case below the view. Five pipe fields, one per part of the memory (programs,
// shared, buffers, file cache, free); every field is staggered mirror-symmetrically like on a real organ, the
// middle pipe as tall as the share. When opening the pipes grow up from the middle outwards.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 4
    Tween { id: riseTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 600 * pace, 0, Motion.soft); riseTw.to(1, 900 * pace, 200 * pace, Motion.soft); }
    function leave() { riseTw.to(0, 240 * pace, 0, Motion.soft); bodyTw.to(0, 240 * pace, 100 * pace, Motion.soft); goneAfter(360); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.4, 0.18); return [v * v, 0, 0, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.5)
    }

    readonly property var shares: [live.apps || 0, live.shmem || 0, live.buffers || 0, live.cache || 0, live.free || 0]
    Canvas {
        id: organ
        readonly property real bandH: 78
        x: g.ax; y: g.ay + g.ah; width: g.aw; height: bandH
        antialiasing: true
        readonly property real p: riseTw.value
        onPChanged: requestPaint()
        Connections { target: g; function onSharesChanged() { organ.requestPaint(); } }
        onPaint: {
            const c = getContext("2d"), w = width, H = bandH;
            c.reset();
            const fields = 5, per = 9, pw = 9, gap = 4, fieldW = per * (pw + gap), spacing = (w - fields * fieldW) / (fields + 1);
            for (let f = 0; f < fields; f++) {
                const share = Math.max(0.04, Math.min(1, g.shares[f]));
                const fx = spacing + f * (fieldW + spacing);
                for (let k = 0; k < per; k++) {
                    const mid = (per - 1) / 2, d = Math.abs(k - mid) / mid;           // 0 middle, 1 edge
                    const order = d * 0.5 + Math.abs(f - 2) * 0.1;
                    const grow = Math.max(0, Math.min(1, p * 1.6 - order));
                    const ph = (10 + (H - 26) * share * (1 - 0.55 * d)) * grow;
                    if (ph <= 0.5) continue;
                    const x = fx + k * (pw + gap);
                    // the pipe stands on its foot: body open at the top, mouth at the bottom of the body, foot as a cone
                    const y0 = H - 10 - ph;
                    const gr = c.createLinearGradient(x, 0, x + pw, 0);
                    gr.addColorStop(0, g.alpha(g.acc, 0.35)); gr.addColorStop(0.45, g.alpha(g.hi, 0.4)); gr.addColorStop(1, g.alpha(g.acc, 0.25));
                    c.fillStyle = gr;
                    c.fillRect(x, y0, pw, ph);
                    c.fillStyle = g.bg; c.fillRect(x + 2, y0 + ph * 0.8, pw - 4, 2);
                    c.fillStyle = g.alpha(g.acc, 0.4);
                    c.beginPath(); c.moveTo(x, H - 10); c.lineTo(x + pw, H - 10); c.lineTo(x + pw / 2 + 1, H - 2); c.lineTo(x + pw / 2 - 1, H - 2); c.closePath(); c.fill();
                }
            }
            // pipe rack: rail on which all feet stand
            c.fillStyle = g.alpha(g.line, 0.6); c.fillRect(0, H - 2, w, 2);
        }
    }
}
