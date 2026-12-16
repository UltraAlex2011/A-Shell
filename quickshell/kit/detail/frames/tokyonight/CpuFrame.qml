// Tokyo Night · CPU: chip package with chamfered corners. A trace runs from the tile in both
// directions around the border, contact pins appear where it passes; the columns glide in from the left.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: cd
    readonly property real cut: sq ? 0 : 22
    // ---- Motion: trace draws the frame, cols brings the columns
    Tween { id: trace; value: 0 }
    Tween { id: cols; value: 0 }
    Component.onCompleted: { trace.to(1, 520 * pace, 0 * pace, Motion.soft); cols.to(1, 560 * pace, 260 * pace, Motion.snap); }
    function leave() { cols.to(0, 200 * pace, 0 * pace, Motion.soft); trace.to(0, 260 * pace, 90 * pace, Motion.soft); goneAfter(360); }
    function colIn(i) { return Math.max(0, Math.min(1, cols.value * 1.6 - i * 0.22)); }

    function part(i) { const v = colIn(i); return [v, (1 - v) * (i < 1 ? -40 : -60), 0, 1]; }

    // ================================================================ Rahmen + Leiterbahn
    Canvas {
        id: frame
        x: cd.ax - 12; y: cd.ay - 12; width: cd.aw + 24; height: cd.ah + 24
        antialiasing: true
        property real p: trace.value
        onPChanged: requestPaint()
        onWidthChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), w = width - 24, h = height - 24, k = cd.cut;
            c.reset();
            c.translate(12, 12);
            // the surface appears with the trace
            const pts = [[k, 0], [w - k, 0], [w, k], [w, h - k], [w - k, h], [k, h], [0, h - k], [0, k]];
            c.globalAlpha = Math.min(1, p * 1.4);
            c.fillStyle = cd.bg;
            c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]); c.closePath(); c.fill();
            c.globalAlpha = 1;
            // trace: starts at the tile's position (nearest point of the top edge) and runs in both directions
            const ox = Math.max(k, Math.min(w - k, cd.origin.x + cd.origin.width / 2 - cd.ax));
            const loop = [[ox, 0]].concat([[w - k, 0], [w, k], [w, h - k], [w - k, h], [k, h], [0, h - k], [0, k], [k, 0], [ox, 0]]);
            let len = 0;
            for (let i = 1; i < loop.length; i++) len += Math.hypot(loop[i][0] - loop[i - 1][0], loop[i][1] - loop[i - 1][1]);
            const half = len / 2 * p;
            // a path up to length half along the points
            const walk = (pts) => {
                c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
                let left = half;
                for (let i = 1; i < pts.length && left > 0; i++) {
                    const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
                    const f = Math.min(1, left / d);
                    c.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
                    left -= d;
                }
                c.stroke();
            };
            c.strokeStyle = cd.acc; c.lineWidth = 1.5; c.lineJoin = "miter";
            walk(loop); walk(loop.slice().reverse());
            // contact pins, once the trace has passed them
            c.strokeStyle = cd.line; c.lineWidth = 2;
            const n = Math.floor((w - 2 * k - 80) / 26);
            for (let i = 0; i <= n; i++) {
                const x = k + 40 + i * 26, on = Math.min(1, Math.max(0, p * 1.3 - Math.abs(x - ox) / w));
                if (on <= 0) continue;
                c.globalAlpha = on;
                c.beginPath(); c.moveTo(x, -9); c.lineTo(x, -3); c.moveTo(x, h + 3); c.lineTo(x, h + 9); c.stroke();
            }
            c.globalAlpha = 1;
        }
    }
}
