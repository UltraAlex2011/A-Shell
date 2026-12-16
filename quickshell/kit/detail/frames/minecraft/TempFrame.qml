// Minecraft · Temperature: a lava pool in obsidian below the view. The lava flows in from the tile's side
// and then rises to the height of the hottest sensor (20 to 100 °C); every second it surges anew.
import QtQuick
import qs.motion
import "../.."
import "blocks.js" as B

FrameBase {
    id: g
    readonly property int bs: 24
    readonly property int depth: 3                       // Becken: drei Bloecke tief
    Tween { id: flowTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { flowTw.to(1, 700 * pace, 0, Motion.soft); bodyTw.to(1, 420 * pace, 260 * pace, Motion.soft); }
    function leave() { bodyTw.to(0, 140 * pace, 0, Motion.soft); flowTw.to(0, 280 * pace, 40 * pace, Motion.soft); goneAfter(340); }
    function px4(v) { return Math.round(v / 4) * 4; }
    function part(i) { const v = stagger(bodyTw.value, i, 1.8, 0.24); return [v, 0, px4((1 - v) * 16), 1]; }
    visible: flowTw.value > 0.003

    Rectangle { x: g.ax; y: g.ay; width: g.aw; height: g.ah; color: g.bg; opacity: bodyTw.value }
    Tween { id: heat; follow: Math.max(0, Math.min(1, ((g.live.temp || 20) - 20) / 80)); ms: 900; curve: Motion.soft }
    property int bubble: 0
    Timer { interval: 1000; repeat: true; running: !g.calm; onTriggered: g.bubble++ }

    Canvas {
        id: pool
        readonly property int cols: Math.floor(g.aw / g.bs)
        x: g.ax + (g.aw - cols * g.bs) / 2; y: g.ay + g.ah + 4
        width: cols * g.bs; height: (g.depth + 1) * g.bs
        readonly property real reach: flowTw.value
        readonly property int level: Math.max(1, Math.round(heat.value * g.depth * 6))    // in pixels of 4 px
        onReachChanged: requestPaint()
        onLevelChanged: requestPaint()
        Connections { target: g; function onBubbleChanged() { pool.requestPaint(); } }
        onPaint: {
            const c = getContext("2d"), s = g.bs, w = width, H = g.depth * s;
            c.reset();
            const obs = [Qt.darker(g.card, 3.2), Qt.darker(g.card, 2.4), Qt.tint(Qt.darker(g.card, 2.4), g.alpha(g.acc, 0.12))];
            // muted: lava glows, but does not dazzle
            const lava = [Qt.darker(g.warn, 2.4), Qt.darker(g.warn, 1.8), Qt.darker(g.warn, 1.35), g.warn];
            // obsidian rim: floor and sides
            for (let i = 0; i < cols; i++) B.block(c, i * s, H, s, 700 + i, obs, [3, 3, 1]);
            for (let j = 0; j < g.depth; j++) { B.block(c, 0, j * s, s, 760 + j, obs, [3, 3, 1]); B.block(c, w - s, j * s, s, 790 + j, obs, [3, 3, 1]); }
            // lava: flows from the tile's side, height by temperature
            const inner = w - 2 * s, lw = Math.round(inner * reach / 4) * 4, lh = level * 4;
            const x0 = g.side < 0 ? s : w - s - lw;
            const tile = 24;
            c.save(); c.beginPath(); c.rect(x0, H - lh, lw, lh); c.clip();
            for (let x = 0; x < lw; x += tile)
                for (let y = 0; y < lh; y += tile)
                    B.block(c, x0 + x, H - lh + y, tile, (x * 7 + y * 13 + g.bubble * 31) % 997, lava, [3, 4, 2, 1]);
            c.restore();
            // Oberflaeche: hellere Pixelkante
            c.fillStyle = g.warn;
            for (let x = 0; x < lw; x += 4) if (((x / 4 + g.bubble) % 5) < 3) c.fillRect(x0 + x, H - lh, 4, 2);
        }
    }
}
