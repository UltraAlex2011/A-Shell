// Tokyo Night · Temperature: a basin whose level rises with a wavy surface; the walls grow along, the lid
// only closes at the very top. The wave only runs while the level moves.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: td
    // ---- Motion: level = level 0..1, calm = how calm the surface is
    Tween { id: level; value: 0 }
    Tween { id: body; value: 0 }
    Component.onCompleted: { level.to(1, 700 * pace, 0 * pace, Motion.soft); body.to(1, 380 * pace, 520 * pace, Motion.soft); }
    function leave() { body.to(0, 140 * pace, 0 * pace, Motion.soft); level.to(0, 300 * pace, 60 * pace, Motion.soft); goneAfter(380); }

    function part(i) { const v = body.value; return [v, 0, (1 - v) * 24, 1]; }

    // ================================================================ Becken
    Canvas {
        id: tank
        x: td.ax - 8; y: td.ay - 30; width: td.aw + 16; height: td.ah + 40
        antialiasing: true
        property real p: level.value
        property real ph: 0
        onPChanged: requestPaint()
        // the wave only runs while the level moves
        NumberAnimation on ph { from: 0; to: Math.PI * 2; duration: 900; loops: Animation.Infinite; running: level.moving }
        onPhChanged: if (level.moving) requestPaint()
        onPaint: {
            const c = getContext("2d"), w = td.aw, h = td.ah, r = td.sq ? 0 : 20, p = level.value;
            c.reset();
            c.translate(8, 30);
            const top = h - h * p;                                          // height of the level
            const amp = 9 * Math.sin(Math.PI * Math.min(1, p)) * (1 - p * 0.6);
            // fill up to the level, wavy surface
            c.save();
            c.beginPath();
            c.moveTo(0, h - r); c.arcTo(0, h, r, h, r); c.lineTo(w - r, h); c.arcTo(w, h, w, h - r, r);
            c.lineTo(w, top);
            for (let x = w; x >= 0; x -= 16) c.lineTo(x, top + amp * Math.sin(x / 90 + ph));
            c.closePath();
            c.fillStyle = td.bg; c.fill();
            c.restore();
            // walls and floor grow with the level; the lid only closes at the very top
            c.strokeStyle = td.line; c.lineWidth = 1.5;
            c.beginPath();
            c.moveTo(0, Math.max(r, top)); c.lineTo(0, h - r); c.arcTo(0, h, r, h, r); c.lineTo(w - r, h); c.arcTo(w, h, w, h - r, r); c.lineTo(w, Math.max(r, top));
            if (p > 0.995) { c.arcTo(w, 0, w - r, 0, r); c.lineTo(r, 0); c.arcTo(0, 0, 0, r, r); }
            c.stroke();
            // surface as an accent line, disappears when the basin is full
            if (p > 0.005 && p < 0.995) {
                c.strokeStyle = td.acc; c.lineWidth = 1.5; c.globalAlpha = 1 - p * p;
                c.beginPath();
                for (let x = 0; x <= w; x += 16) { const y = top + amp * Math.sin(x / 90 + ph); if (x === 0) c.moveTo(x, y); else c.lineTo(x, y); }
                c.stroke();
                c.globalAlpha = 1;
            }
            // scale on the left wall: a tick every 10 °C (scale 20..100 °C)
            c.strokeStyle = td.line; c.lineWidth = 1;
            for (let i = 0; i <= 8; i++) { const y = h - 20 - i * (h - 40) / 8; if (y < top) continue; c.beginPath(); c.moveTo(-8, y); c.lineTo(i % 5 ? -3 : 0, y); c.stroke(); }
        }
    }
}
