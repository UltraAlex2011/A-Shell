// Catppuccin · Storage: a cat walks once around the view. Its paw prints appear step by
// step from the tile, alternating left and right, and fade with age. When the drives work, it keeps
// walking: the more utilization, the faster; when idle it stays seated.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 26
    readonly property real stepLen: 34
    Tween { id: walkTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 480 * pace, 0, Motion.soft); walkTw.to(1, 1100 * pace, 80 * pace, Motion.soft); }
    function leave() { bodyTw.to(0, 200 * pace, 60 * pace, Motion.soft); fadeOut.to(0, 220 * pace, 0, Motion.soft); goneAfter(300); }
    Tween { id: fadeOut; value: 1 }
    function part(i) { const v = stagger(bodyTw.value, i, 1.7, 0.2); return [v, 0, (1 - v) * 8, 0.98 + 0.02 * v]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.9)
    }

    // path: rectangle 20 px outside the edge, path from the point nearest the tile
    readonly property real m: 20
    readonly property real perim: 2 * (aw + ah + 4 * m)
    readonly property real start: {
        const L = ax - m, T = ay - m, W = aw + 2 * m, H = ah + 2 * m;
        const cx = Math.max(L, Math.min(L + W, ox)), cy = Math.max(T, Math.min(T + H, oy));
        const dl = Math.abs(cx - L), dr = Math.abs(cx - L - W), dt = Math.abs(cy - T), db = Math.abs(cy - T - H), mn = Math.min(dl, dr, dt, db);
        if (mn === dt) return cx - L;
        if (mn === dr) return W + (cy - T);
        if (mn === db) return W + H + (L + W - cx);
        return 2 * W + H + (T + H - cy);
    }
    function at(s) {
        const L = ax - m, T = ay - m, W = aw + 2 * m, H = ah + 2 * m;
        s = ((s % perim) + perim) % perim;
        if (s < W) return [L + s, T, 0];
        s -= W; if (s < H) return [L + W, T + s, 90];
        s -= H; if (s < W) return [L + W - s, T + H, 180];
        s -= W; return [L, T + H - s, 270];
    }
    property real extra: 0
    FrameAnimation { running: !g.calm && walkTw.value > 0.99 && (g.live.busy || 0) > 0.02; onTriggered: g.extra += frameTime * 140 * Math.min(1, g.live.busy) }
    readonly property real walked: walkTw.value * perim + extra
    readonly property int steps: Math.floor(walked / stepLen)

    Canvas {
        x: g.ax - 60; y: g.ay - 60; width: g.aw + 120; height: g.ah + 120
        antialiasing: true
        opacity: fadeOut.value
        readonly property int n: g.steps
        onNChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), total = Math.floor(g.perim / g.stepLen);
            c.reset(); c.translate(60 - g.ax, 60 - g.ay);
            for (let k = Math.max(0, n - total); k < n; k++) {
                const [x, y, a] = g.at(g.start + k * g.stepLen), age = (n - 1 - k) / total;
                const side = k % 2 ? 1 : -1, rad = a * Math.PI / 180;
                // offset sideways, across the running direction
                const px = x - Math.sin(rad) * side * 7, py = y + Math.cos(rad) * side * 7;
                c.save(); c.translate(px, py); c.rotate(rad + Math.PI / 2);
                c.fillStyle = g.alpha(g.acc, 0.75 * (1 - age * 0.8));
                c.beginPath(); c.ellipse(-5, -1, 10, 8); c.fill();                       // Ballen
                for (const [tx, ty] of [[-6, -6], [-2, -9], [2, -9], [6, -6]]) {     // Zehen
                    c.beginPath(); c.arc(tx, ty, 1.9, 0, Math.PI * 2); c.fill();
                }
                c.restore();
            }
        }
    }
}
