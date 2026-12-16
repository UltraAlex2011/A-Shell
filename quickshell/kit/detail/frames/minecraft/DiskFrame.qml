// Minecraft · Storage: a stone wall is mined. The view first lies behind stone blocks that, starting from the
// tile, get cracks and break, wave after wave, until the content is exposed; when closing the wall is
// placed again. Only the blocks whose state is changing right now are drawn.
import QtQuick
import qs.motion
import "../.."
import "blocks.js" as B

FrameBase {
    id: g
    readonly property int bs: 48
    Tween { id: mineTw; value: 0 }
    Tween { id: fadeTw; value: 0 }
    Component.onCompleted: { fadeTw.to(1, 120 * pace, 0, Motion.soft); mineTw.to(1, 900 * pace, 100 * pace, Motion.linear); }
    function leave() { mineTw.to(0, 380 * pace, 0, Motion.soft); fadeTw.to(0, 120 * pace, 360 * pace, Motion.soft); goneAfter(500); }
    // the content is already there, the wall reveals it
    function part(i) { return [1, 0, 0, 1]; }
    opacity: fadeTw.value
    visible: opacity > 0.003

    Rectangle { x: g.ax; y: g.ay; width: g.aw; height: g.ah; color: g.bg }
    Rectangle { x: g.ax - 4; y: g.ay - 4; width: g.aw + 8; height: 4; color: Qt.darker(g.card, 1.6) }
    Rectangle { x: g.ax - 4; y: g.ay + g.ah; width: g.aw + 8; height: 4; color: Qt.darker(g.card, 1.6) }
    Rectangle { x: g.ax - 4; y: g.ay; width: 4; height: g.ah; color: Qt.darker(g.card, 1.6) }
    Rectangle { x: g.ax + g.aw; y: g.ay; width: 4; height: g.ah; color: Qt.darker(g.card, 1.6) }

    readonly property int nx: Math.ceil(aw / bs)
    readonly property int ny: Math.ceil(ah / bs)
    // order: distance to the tile, 0..1
    readonly property var order: {
        const d = [];
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) d.push(Math.hypot(ax + (i + 0.5) * bs - ox, ay + (j + 0.5) * bs - oy));
        const m = Math.max(...d);
        return d.map(v => v / m);
    }
    Canvas {
        id: wall
        z: 2
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        property var shown: []                  // Zustand je Block: -1 weg, 0..9 Rissstufe
        readonly property real p: mineTw.value
        onPChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), s = g.bs, n = g.order.length;
            const stone = [Qt.darker(g.card, 1.35), g.card, Qt.lighter(g.card, 1.25), Qt.lighter(g.card, 1.5)];
            const crack = Qt.darker(g.card, 2.4);
            if (shown.length !== n) { shown = new Array(n).fill(-2); }
            for (let k = 0; k < n; k++) {
                // progress of the block: first cracks (0..1), then gone
                const f = p * 1.6 - g.order[k] * 0.6;
                const st = f >= 1 ? -1 : Math.max(0, Math.floor(f * 10));
                if (st === shown[k]) continue;
                shown[k] = st;
                const x = (k % g.nx) * s, y = Math.floor(k / g.nx) * s;
                c.clearRect(x, y, s, s);
                if (st < 0) continue;
                B.block(c, x, y, s, k * 3 + 11, stone, [2, 4, 2, 1]);
                B.cracks(c, x, y, s, k, st / 10, crack);
            }
        }
    }
}
