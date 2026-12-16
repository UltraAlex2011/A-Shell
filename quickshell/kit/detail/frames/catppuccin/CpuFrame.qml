// Catppuccin · CPU: a ball of yarn. It rolls from the tile to the edge and once around the whole view; behind it
// stays a softly waved thread that becomes the frame, and the ball gets smaller on the way. At the end it rests in
// the corner it came from; the higher the load, the faster it spins there.
import QtQuick
import QtQuick.Shapes
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 28
    Tween { id: rollTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { rollTw.to(1, 1000 * pace, 0, Motion.soft); bodyTw.to(1, 520 * pace, 360 * pace, Motion.soft); }
    function leave() { bodyTw.to(0, 160 * pace, 0, Motion.soft); rollTw.to(0, 360 * pace, 40 * pace, Motion.soft); goneAfter(420); }
    // pop up softly
    function part(i) { const v = stagger(bodyTw.value, i, 1.7, 0.2); return [v, 0, (1 - v) * 8, 0.96 + 0.04 * Motion.at(Motion.pop, v)]; }
    readonly property real roll: rollTw.value
    visible: roll > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
    }

    // thread: waved line just outside the edge, starting at the point nearest the tile
    readonly property real m: 10
    readonly property var path: {
        const L = ax - m, T = ay - m, R = ax + aw + m, B = ay + ah + m, rr = r + m, pts = [];
        // circuit as a sequence of points (corners rounded), clockwise from the top left
        const corner = (cx, cy, a0) => { for (let k = 1; k <= 8; k++) { const a = (a0 + k * 90 / 8) * Math.PI / 180; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } };
        const line = (x0, y0, x1, y1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14)); for (let k = 1; k <= n; k++) pts.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]); };
        pts.push([L + rr, T]);
        line(L + rr, T, R - rr, T); corner(R - rr, T + rr, -90);
        line(R, T + rr, R, B - rr); corner(R - rr, B - rr, 0);
        line(R - rr, B, L + rr, B); corner(L + rr, B - rr, 90);
        line(L, B - rr, L, T + rr); corner(L + rr, T + rr, 180);
        // start at the point nearest the tile
        let best = 0, bd = 1e9;
        pts.forEach((p, i) => { const d = Math.hypot(p[0] - ox, p[1] - oy); if (d < bd) { bd = d; best = i; } });
        const ring = pts.slice(best).concat(pts.slice(0, best + 1));
        // waves across the running direction
        return ring.map((p, i) => {
            const q = ring[Math.min(ring.length - 1, i + 1)], o = ring[Math.max(0, i - 1)];
            const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
            const w = 2.2 * Math.sin(i * 0.9);
            return [p[0] - dy / l * w, p[1] + dx / l * w];
        });
    }
    readonly property int shownPts: Math.max(2, Math.round(roll * (path.length - 1)) + 1)
    Shape {
        anchors.fill: parent
        preferredRendererType: Shape.CurveRenderer
        ShapePath {
            strokeColor: g.acc2; strokeWidth: 2.4; fillColor: "transparent"
            capStyle: ShapePath.RoundCap; joinStyle: ShapePath.RoundJoin
            PathPolyline { path: g.path.slice(0, g.shownPts).map(p => Qt.point(p[0], p[1])) }
        }
    }
    // ball: rolls at the tip of the thread, gets smaller
    Item {
        readonly property var tip: g.path[Math.min(g.path.length - 1, g.shownPts - 1)]
        readonly property real size: 34 - 12 * g.roll
        x: tip[0] - size / 2; y: tip[1] - size / 2; width: size; height: size
        rotation: g.roll * 900 + g.spin
        Rectangle { anchors.fill: parent; radius: width / 2; antialiasing: true; color: g.acc2 }
        // Wicklungen
        Repeater {
            model: 3
            Rectangle {
                required property int index
                anchors.centerIn: parent
                width: parent.width * (0.9 - index * 0.22); height: parent.height * 0.34
                radius: height / 2; antialiasing: true; color: "transparent"
                border.width: 1.4; border.color: Qt.darker(g.acc2, 1.35)
                rotation: index * 60
            }
        }
    }
    property real spin: 0
    FrameAnimation { running: !g.calm && g.roll > 0.99; onTriggered: g.spin += frameTime * (10 + 120 * Math.max(0, Math.min(1, g.live.load || 0))) }
}
