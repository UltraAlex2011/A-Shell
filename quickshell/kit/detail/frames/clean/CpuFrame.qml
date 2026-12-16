// Clean · CPU: a hairline draws the edge. It starts at the spot nearest the tile, runs in both
// directions around the surface and closes on the opposite side. Then a short bright piece circles along the edge,
// as fast as the CPU computes.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 14
    Tween { id: drawTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 420 * pace, 0, Motion.soft); drawTw.to(1, 760 * pace, 0, Motion.soft); }
    function leave() { drawTw.to(0, 220 * pace, 0, Motion.soft); bodyTw.to(0, 200 * pace, 60 * pace, Motion.soft); goneAfter(300); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.16); return [v, 0, 0, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
    }

    // point on the round edge for path s (from the middle of the top edge, clockwise)
    readonly property real arc: Math.PI * r / 2
    readonly property real perim: 2 * (aw + ah - 4 * r) + 4 * arc
    function at(s) {
        s = ((s % perim) + perim) % perim;
        const w = aw - 2 * r, h = ah - 2 * r, L = ax, T = ay, R = ax + aw, B = ay + ah;
        if (s < w / 2) return [L + aw / 2 + s, T];
        s -= w / 2;
        if (s < arc) { const a = -Math.PI / 2 + s / r; return [R - r + r * Math.cos(a), T + r + r * Math.sin(a)]; }
        s -= arc; if (s < h) return [R, T + r + s];
        s -= h;
        if (s < arc) { const a = s / r; return [R - r + r * Math.cos(a), B - r + r * Math.sin(a)]; }
        s -= arc; if (s < w) return [R - r - s, B];
        s -= w;
        if (s < arc) { const a = Math.PI / 2 + s / r; return [L + r + r * Math.cos(a), B - r + r * Math.sin(a)]; }
        s -= arc; if (s < h) return [L, B - r - s];
        s -= h;
        if (s < arc) { const a = Math.PI + s / r; return [L + r + r * Math.cos(a), T + r + r * Math.sin(a)]; }
        s -= arc; return [L + r + s, T];
    }
    // start: path point nearest the tile (on the bottom or top edge)
    readonly property real start: {
        const onBottom = oy > ay + ah / 2, x = Math.max(ax + r, Math.min(ax + aw - r, ox));
        return onBottom ? (aw - 2 * r) / 2 + arc + (ah - 2 * r) + arc + (ax + aw - r - x) : (x - ax - aw / 2);
    }

    Canvas {
        x: g.ax - 2; y: g.ay - 2; width: g.aw + 4; height: g.ah + 4
        antialiasing: true
        readonly property real p: drawTw.value
        onPChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), half = g.perim / 2 * p;
            c.reset(); c.translate(2 - g.ax, 2 - g.ay);
            c.strokeStyle = g.line; c.lineWidth = 1;
            c.beginPath();
            const steps = Math.max(2, Math.ceil(half * 2 / 4));
            for (let k = 0; k <= steps; k++) {
                const q = g.at(g.start - half + k * (half * 2) / steps);
                if (k === 0) c.moveTo(q[0], q[1]); else c.lineTo(q[0], q[1]);
            }
            c.stroke();
        }
    }

    // light piece: ten short links follow the edge, paler towards the back
    Tween { id: loadTw; follow: Math.max(0, Math.min(1, g.live.load || 0)); ms: 600; curve: Motion.soft }
    property real run: 0
    FrameAnimation { running: !g.calm && drawTw.value > 0.99; onTriggered: g.run += frameTime * (40 + 520 * loadTw.value) }
    Repeater {
        model: 12
        Rectangle {
            required property int index
            readonly property var q: g.at(g.start + g.run - index * 5)
            x: q[0] - 1.5; y: q[1] - 1.5; width: 3; height: 3; radius: 1.5; antialiasing: true
            color: g.hi
            opacity: (1 - index / 12) * 0.9 * Math.max(0, (drawTw.value - 0.9) * 10)
        }
    }
}
