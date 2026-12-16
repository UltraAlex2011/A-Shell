// Minecraft · CPU: a ring of cobblestone around the view, placed block by block, starting at the tile. In the
// top right corner stands a furnace: its fire is the load, high and bright with a lot of work, a glimmer when idle.
// Motions run on the pixel grid (4 px), like everything in this world.
import QtQuick
import qs.motion
import "../.."
import "blocks.js" as B

FrameBase {
    id: g
    readonly property int bs: 24                     // Blockgroesse
    Tween { id: buildTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { buildTw.to(1, 760 * pace, 0, Motion.soft); bodyTw.to(1, 420 * pace, 360 * pace, Motion.soft); }
    function leave() { bodyTw.to(0, 140 * pace, 0, Motion.soft); buildTw.to(0, 300 * pace, 40 * pace, Motion.soft); goneAfter(360); }
    function px4(v) { return Math.round(v / 4) * 4; }
    function part(i) { const v = stagger(bodyTw.value, i, 1.8, 0.24); return [v, 0, px4(-(1 - v) * 16), 1]; }
    visible: buildTw.value > 0.003

    Rectangle { x: g.ax; y: g.ay; width: g.aw; height: g.ah; color: g.bg; opacity: bodyTw.value }

    // block positions around the view, sorted by distance to the tile
    readonly property var cells: {
        const out = [], s = bs, x0 = ax - s, y0 = ay - s, nx = Math.ceil(aw / s) + 2, ny = Math.ceil(ah / s) + 2;
        for (let i = 0; i < nx; i++) { out.push([x0 + i * s, y0]); out.push([x0 + i * s, y0 + (ny - 1) * s]); }
        for (let j = 1; j < ny - 1; j++) { out.push([x0, y0 + j * s]); out.push([x0 + (nx - 1) * s, y0 + j * s]); }
        out.forEach((c, k) => c.push(Math.hypot(c[0] + s / 2 - ox, c[1] + s / 2 - oy), k));
        out.sort((a, b) => a[2] - b[2]);
        return out;
    }
    Canvas {
        id: ring
        x: g.ax - g.bs; y: g.ay - g.bs; width: g.aw + 2 * g.bs + 24; height: g.ah + 2 * g.bs + 24
        property int drawn: 0
        readonly property int want: Math.round(buildTw.value * g.cells.length)
        onWantChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), s = g.bs, ox = g.ax - s, oy = g.ay - s;
            const tones = [Qt.darker(g.card, 1.5), Qt.darker(g.card, 1.15), g.card, Qt.lighter(g.card, 1.35), Qt.lighter(g.card, 1.7)];
            // only draw changes: place new blocks, delete removed ones
            for (let k = drawn; k < want; k++) { const b = g.cells[k]; B.block(c, b[0] - ox, b[1] - oy, s, b[3], tones, [2, 3, 4, 3, 1]); }
            for (let k = want; k < drawn; k++) { const b = g.cells[k]; c.clearRect(b[0] - ox, b[1] - oy, s, s); }
            drawn = want;
        }
    }

    // furnace at the corner: housing of smoother stone, fire opening, flames = load
    Canvas {
        id: furnace
        readonly property int s: 48
        x: g.ax + g.aw - s / 2 - 12; y: g.ay - g.bs - s / 2 + 12; width: s; height: s
        opacity: Math.max(0, buildTw.value * 3 - 2)
        readonly property int fire: Math.round(Math.max(0, Math.min(1, g.live.load || 0)) * 5)
        onFireChanged: requestPaint()
        Component.onCompleted: requestPaint()
        onPaint: {
            const c = getContext("2d"), p = s / 12;
            c.reset();
            B.block(c, 0, 0, s, 501, [Qt.darker(g.card, 1.3), g.card, Qt.lighter(g.card, 1.25)], [2, 5, 2]);
            // Oeffnung
            c.fillStyle = Qt.darker(g.bg, 1.4); c.fillRect(3 * p, 6 * p, 6 * p, 4 * p);
            // flames: columns of pixels, height by load, yellow at the bottom, accent on top
            for (let i = 0; i < 6; i++) {
                const h = Math.max(0.5, fire - (i % 2) * 0.8 - (i === 0 || i === 5 ? 1 : 0));
                for (let j = 0; j < Math.ceil(h); j++) {
                    c.fillStyle = j === 0 ? g.acc2 : g.warn;
                    if (j >= 3) c.fillStyle = Qt.lighter(g.warn, 1.2);
                    c.fillRect((3 + i) * p, (9 - j * 0.6) * p, p, 0.6 * p + 0.5);
                }
            }
            // flue on top
            c.fillStyle = Qt.darker(g.card, 1.8); c.fillRect(4 * p, p, 4 * p, 2 * p);
        }
    }
}
