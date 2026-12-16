// Nord · RAM: a glacier in cross-section. The layers deposit below the view, one after another from the bottom:
// every layer is a part of the memory (programs, shared, buffers, file cache, free), as thick as its share.
// The layer borders are gently waved like pressed ice; the content slowly rises from the depth.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 18
    Tween { id: depositTw; value: 0 }
    Tween { id: surfaceTw; value: 0 }
    Component.onCompleted: { surfaceTw.to(1, 480 * pace, 0, Motion.soft); depositTw.to(1, 900 * pace, 160 * pace, Motion.soft); }
    function leave() { depositTw.to(0, 220 * pace, 0, Motion.soft); surfaceTw.to(0, 220 * pace, 120 * pace, Motion.soft); goneAfter(360); }
    function part(i) { const v = stagger(depositTw.value, i, 1.5, 0.16); return [v, 0, (1 - v) * 28, 1]; }
    readonly property real deposit: depositTw.value
    visible: surfaceTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: surfaceTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.8)
    }

    // shares for the layers (bottom first), glide with the measurements
    readonly property var shares: [g.live.apps || 0, g.live.shmem || 0, g.live.buffers || 0, g.live.cache || 0, g.live.free || 0]
    property var shown: [0, 0, 0, 0, 0]
    Tween { id: ease; value: 1; onValueChanged: strata.requestPaint() }
    property var from: [0, 0, 0, 0, 0]
    onSharesChanged: { from = shown; ease.jump(0); ease.to(1, 600, 0, Motion.soft); }
    Canvas {
        id: strata
        readonly property real band: 46                // full thickness of the glacier
        x: g.ax; y: g.ay + g.ah - 2; width: g.aw; height: band + 4
        antialiasing: true
        readonly property real p: g.deposit
        onPChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), w = width, R = g.r;
            c.reset();
            // shape: rounded at the bottom like the view, flush on top
            c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, band - R); c.arcTo(w, band, w - R, band, R); c.lineTo(R, band); c.arcTo(0, band, 0, band - R, R); c.closePath();
            c.clip();
            const cur = g.shares.map((v, i) => g.from[i] + (v - g.from[i]) * ease.value);
            g.shown = cur;
            // opaque tones (mixed over the background), so the layers cover each other cleanly
            const tones = [g.acc, g.acc2, g.dim, g.line, g.card].map((t, i) => Qt.tint(g.bg, g.alpha(t, i < 2 ? 0.55 : 0.85)));
            // top edges from bottom to top; painted from the top, every layer from the floor up to its edge
            const tops = [];
            let y = band;
            for (let i = 0; i < 5; i++) {
                const f = Math.max(0, Math.min(1, p * 5 - i * 0.8));          // layer i deposits when p reaches it
                y -= Math.max(i === 4 ? 6 : 2, band * cur[i]) * f;
                tops.push(f > 0 ? y : null);
            }
            for (let i = 4; i >= 0; i--) {
                if (tops[i] === null) continue;
                c.fillStyle = tones[i];
                c.beginPath(); c.moveTo(0, band);
                for (let x = 0; x <= w + 24; x += 24) c.lineTo(Math.min(x, w), tops[i] + 1.6 * Math.sin(x / 140 + i * 1.7));
                c.lineTo(w, band); c.closePath(); c.fill();
            }
        }
    }
}
