// Nord · Network: a constellation around the view. The stars rise one after another, starting at the tile, then
// fine lines draw from star to star. Two lights travel on the lines: one clockwise for receive,
// one the other way for send, the faster, the more data.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 16
    Tween { id: riseTw; value: 0 }
    Tween { id: linkTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { riseTw.to(1, 640 * pace, 0, Motion.soft); linkTw.to(1, 700 * pace, 280 * pace, Motion.soft); bodyTw.to(1, 520 * pace, 300 * pace, Motion.soft); }
    function leave() { bodyTw.to(0, 150 * pace, 0, Motion.soft); linkTw.to(0, 200 * pace, 0, Motion.soft); riseTw.to(0, 240 * pace, 100 * pace, Motion.soft); goneAfter(360); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.8, 0.14); return [v, 0, 0, 1]; }
    visible: riseTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.6)
    }

    // stars: around the view, just outside the edge, clockwise from the top left
    readonly property var stars: {
        const out = [], m = 16, step = 150;
        const L = ax - m, T = ay - m, R = ax + aw + m, B = ay + ah + m;
        const sides = [[L, T, R, T], [R, T, R, B], [R, B, L, B], [L, B, L, T]];
        let k = 0;
        for (const s of sides) {
            const len = Math.hypot(s[2] - s[0], s[3] - s[1]), n = Math.max(1, Math.round(len / step));
            for (let i = 0; i < n; i++) {
                const f = (i + 0.2 + 0.6 * noise(k * 3)) / n, j = (noise(k * 5 + 1) - 0.5) * 18;
                const nx = s[3] === s[1] ? 0 : (s[0] === L ? -1 : 1), ny = s[3] === s[1] ? (s[1] === T ? -1 : 1) : 0;
                out.push({ x: s[0] + (s[2] - s[0]) * f + nx * j, y: s[1] + (s[3] - s[1]) * f + ny * j, big: noise(k * 11) > 0.78 });
                k++;
            }
        }
        // order of rising: distance to the tile
        out.forEach(s => s.d = Math.hypot(s.x - ox, s.y - oy));
        const dmax = Math.max(...out.map(s => s.d));
        out.forEach(s => s.d /= dmax);
        return out;
    }
    // path length along the star chain (closed)
    readonly property var cum: { const c = [0]; for (let i = 1; i <= stars.length; i++) { const a = stars[i - 1], b = stars[i % stars.length]; c.push(c[i - 1] + Math.hypot(b.x - a.x, b.y - a.y)); } return c; }
    function along(s) {
        const L = cum[cum.length - 1]; s = ((s % L) + L) % L;
        let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
        const a = stars[i - 1], b = stars[i % stars.length], f = (s - cum[i - 1]) / Math.max(1, cum[i] - cum[i - 1]);
        return [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f];
    }

    Canvas {
        x: g.ax - 50; y: g.ay - 50; width: g.aw + 100; height: g.ah + 100
        antialiasing: true
        readonly property real p: riseTw.value + linkTw.value
        onPChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), S = g.stars, n = S.length;
            c.reset();
            c.translate(50 - g.ax, 50 - g.ay);
            // lines: each appears when both stars stand, and draws from the earlier to the later one
            c.strokeStyle = g.alpha(g.acc, 0.32); c.lineWidth = 1;
            for (let i = 0; i < n; i++) {
                const a = S[i], b = S[(i + 1) % n], f = Math.max(0, Math.min(1, linkTw.value * 1.6 - Math.max(a.d, b.d) * 0.6));
                if (f <= 0) continue;
                const [p0, p1] = a.d <= b.d ? [a, b] : [b, a];
                c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p0.x + (p1.x - p0.x) * f, p0.y + (p1.y - p0.y) * f); c.stroke();
            }
            // stars: four-pointed, the big ones with a halo
            for (const s of S) {
                const f = Math.max(0, Math.min(1, riseTw.value * 1.7 - s.d * 0.7));
                if (f <= 0) continue;
                const R = (s.big ? 7 : 4) * f;
                if (s.big) {
                    const h = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, R * 2.4);
                    h.addColorStop(0, g.alpha(g.acc, 0.35)); h.addColorStop(1, g.alpha(g.acc, 0));
                    c.fillStyle = h; c.beginPath(); c.arc(s.x, s.y, R * 2.4, 0, Math.PI * 2); c.fill();
                }
                c.fillStyle = g.alpha(g.hi, 0.9 * f);
                c.beginPath();
                c.moveTo(s.x, s.y - R); c.quadraticCurveTo(s.x, s.y, s.x + R, s.y); c.quadraticCurveTo(s.x, s.y, s.x, s.y + R);
                c.quadraticCurveTo(s.x, s.y, s.x - R, s.y); c.quadraticCurveTo(s.x, s.y, s.x, s.y - R);
                c.fill();
            }
        }
    }

    // traveling lights with a short trail
    property real runIn: 0
    property real runOut: 0
    function speedOf(rate) { return 24 + 110 * Math.log10(1 + (rate || 0) / 4000); }
    FrameAnimation {
        running: !g.calm && linkTw.value > 0.99
        onTriggered: { g.runIn += frameTime * g.speedOf(g.live.down); g.runOut += frameTime * g.speedOf(g.live.up); }
    }
    Repeater {
        model: 8
        Rectangle {
            required property int index
            readonly property bool inbound: index < 4
            readonly property int tail: index % 4                      // 0 = Kopf
            readonly property var p: g.along(inbound ? g.runIn - tail * 7 : g.cum[g.cum.length - 1] / 2 - g.runOut + tail * 7)
            width: 6 - tail * 1.2; height: width; radius: width / 2; antialiasing: true
            x: p[0] - width / 2; y: p[1] - height / 2
            color: inbound ? g.hi : g.acc2
            opacity: Math.max(0, linkTw.value * 2 - 1) * (1 - tail * 0.28)
        }
    }
}
