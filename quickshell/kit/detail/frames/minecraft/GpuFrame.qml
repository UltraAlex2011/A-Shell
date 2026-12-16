// Minecraft · GPU: two rows of redstone lamps. On top as many light up as the card computes, at the bottom as many as its
// memory is used. When opening the rows slide in on the pixel grid, then the lamps switch on
// one after another; every change of the load switches single lamps.
import QtQuick
import qs.motion
import "../.."
import "blocks.js" as B

FrameBase {
    id: g
    readonly property int bs: 24
    Tween { id: slideTw; value: 0 }
    Tween { id: powerTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { slideTw.to(1, 420 * pace, 0, Motion.snap); bodyTw.to(1, 420 * pace, 220 * pace, Motion.soft); powerTw.to(1, 700 * pace, 380 * pace, Motion.soft); }
    function leave() { bodyTw.to(0, 140 * pace, 0, Motion.soft); powerTw.to(0, 160 * pace, 0, Motion.soft); slideTw.to(0, 240 * pace, 120 * pace, Motion.soft); goneAfter(380); }
    function px4(v) { return Math.round(v / 4) * 4; }
    function part(i) { const v = stagger(bodyTw.value, i, 1.8, 0.2); return [v, px4(-(1 - v) * 12), 0, 1]; }
    readonly property real slide: slideTw.value
    visible: slide > 0.003

    Rectangle { x: g.ax; y: g.ay; width: g.aw; height: g.ah; color: g.bg; opacity: bodyTw.value }
    readonly property int n: Math.floor(aw / bs)
    Tween { id: uTw; follow: Math.max(0, Math.min(1, g.live.util || 0)); ms: 500; curve: Motion.soft }
    Tween { id: mTw; follow: Math.max(0, Math.min(1, g.live.mem || 0)); ms: 500; curve: Motion.soft }

    Repeater {
        model: 2
        Canvas {
            id: row
            required property int index
            readonly property bool upper: index === 0
            readonly property int lit: Math.round(g.n * powerTw.value * (upper ? uTw.value : mTw.value))
            width: g.n * g.bs; height: g.bs
            x: g.ax + (g.aw - width) / 2 + g.px4((1 - g.slide) * (upper ? -1 : 1) * 160)
            y: upper ? g.ay - g.bs - 6 : g.ay + g.ah + 6
            opacity: Math.min(1, g.slide * 2)
            onLitChanged: requestPaint()
            Component.onCompleted: requestPaint()
            onPaint: {
                const c = getContext("2d"), s = g.bs;
                const off = [Qt.darker(g.card, 1.8), Qt.darker(g.card, 1.35), g.card];
                const on = [Qt.darker(g.acc2, 1.5), Qt.darker(g.acc2, 1.15), g.acc2, Qt.lighter(g.acc2, 1.25)];
                for (let i = 0; i < g.n; i++) {
                    const k = upper ? i : g.n - 1 - i;           // at the bottom the row fills from the right
                    const isOn = i < lit;
                    B.block(c, k * s, 0, s, k + (upper ? 0 : 400), isOn ? on : off, isOn ? [1, 2, 3, 2] : [2, 3, 2]);
                    // Lampenrahmen: dunkle Pixelkante
                    c.fillStyle = Qt.darker(g.card, 2.4);
                    c.fillRect(k * s, 0, s, 2); c.fillRect(k * s, s - 2, s, 2); c.fillRect(k * s, 0, 2, s); c.fillRect(k * s + s - 2, 0, 2, s);
                }
            }
        }
    }
}
