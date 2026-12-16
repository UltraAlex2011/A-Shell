// Gothic · GPU: a band of stained glass above the top edge. Irregular pieces of glass in lead cames, red, silver and
// deep red; when opening light falls through from the left, piece by piece lights up. How bright the glass stays afterwards
// is decided by the utilization: the card is the light behind the window.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 4
    Tween { id: lightTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 600 * pace, 0, Motion.soft); lightTw.to(1, 1000 * pace, 120 * pace, Motion.soft); }
    function leave() { lightTw.to(0, 220 * pace, 0, Motion.soft); bodyTw.to(0, 240 * pace, 80 * pace, Motion.soft); goneAfter(340); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.4, 0.16); return [v * v, 0, 0, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.5)
    }

    // glass pieces: shifted grid, 2 rows, each piece a quadrilateral with fixed corners
    readonly property real band: 38
    readonly property var cells: {
        const cols = Math.ceil(aw / 46), out = [], pts = [];
        for (let j = 0; j <= 2; j++) {
            const row = [];
            for (let i = 0; i <= cols; i++) {
                const edge = i === 0 || i === cols || j === 0 || j === 2;
                const jx = edge && (i === 0 || i === cols) ? 0 : (noise(i * 7 + j * 3) - 0.5) * 22;
                const jy = edge && (j === 0 || j === 2) ? 0 : (noise(i * 5 + j * 11) - 0.5) * 10;
                row.push([Math.min(aw, i * aw / cols + jx), j * band / 2 + jy]);
            }
            pts.push(row);
        }
        for (let j = 0; j < 2; j++)
            for (let i = 0; i < cols; i++)
                out.push({ q: [pts[j][i], pts[j][i + 1], pts[j + 1][i + 1], pts[j + 1][i]], tone: Math.floor(noise(i * 13 + j * 29) * 4), x: (i + 0.5) / cols });
        return out;
    }
    Tween { id: lit; follow: 0.35 + 0.65 * Math.max(0, Math.min(1, g.live.util || 0)); ms: 1200; curve: Motion.soft }
    Canvas {
        id: glass
        x: g.ax; y: g.ay - g.band - 2; width: g.aw; height: g.band + 2
        antialiasing: true
        readonly property real p: lightTw.value
        readonly property real k: lit.value
        onPChanged: requestPaint()
        onKChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), tones = [g.acc2, Qt.darker(g.acc2, 1.9), g.acc, g.acc2];
            c.reset();
            for (const cell of g.cells) {
                const on = Math.max(0, Math.min(1, p * 1.5 - cell.x * 0.5));
                if (on <= 0) continue;
                const q = cell.q;
                c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) c.lineTo(q[i][0], q[i][1]); c.closePath();
                c.fillStyle = g.alpha(tones[cell.tone], (cell.tone === 2 ? 0.22 : 0.38) * on * k);
                c.fill();
                c.strokeStyle = g.alpha(g.line, 0.8 * on); c.lineWidth = 2; c.lineJoin = "round"; c.stroke();
            }
        }
    }
}
