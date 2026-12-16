// Nord · Storage: ice floes. Four floes drift in at an angle from outside, turn in and dock at the
// corners; only then does the surface between them freeze over. When the drives work, they push the floes a bit
// apart, when idle they lie close.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 14
    Tween { id: driftTw; value: 0 }
    Tween { id: freezeTw; value: 0 }
    Component.onCompleted: { driftTw.to(1, 820 * pace, 0, Motion.big); freezeTw.to(1, 520 * pace, 520 * pace, Motion.soft); }
    function leave() { freezeTw.to(0, 160 * pace, 0, Motion.soft); driftTw.to(0, 280 * pace, 100 * pace, Motion.soft); goneAfter(400); }
    // the content freezes from the middle outwards: barely any travel, only clarity
    function part(i) { const v = stagger(freezeTw.value, i, 1.6, 0.18); return [v, 0, 0, 0.98 + 0.02 * v]; }
    readonly property real drift: driftTw.value
    visible: drift > 0.003
    Tween { id: press; follow: Math.max(0, Math.min(1, g.live.busy || 0)); ms: 700; curve: Motion.soft }

    // frozen surface
    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: freezeTw.value
        border.width: 1; border.color: g.alpha(g.acc, 0.3 * freezeTw.value)
    }

    Repeater {
        model: [[0, 0], [1, 0], [1, 1], [0, 1]]
        Item {
            id: floe
            required property var modelData
            required property int index
            readonly property int sx: modelData[0] ? 1 : -1
            readonly property int sy: modelData[1] ? 1 : -1
            readonly property real cx: modelData[0] ? g.ax + g.aw : g.ax
            readonly property real cy: modelData[1] ? g.ay + g.ah : g.ay
            readonly property real away: (1 - g.drift) * 220 + press.value * 6
            width: 220; height: 120
            // half outside the view so the content's corner stays free
            x: cx - width / 2 + sx * (20 + away); y: cy - height / 2 + sy * (26 + away * 0.55)
            rotation: (1 - g.drift) * sx * sy * 24
            opacity: Math.min(1, g.drift * 2.5)
            Canvas {
                anchors.fill: parent
                antialiasing: true
                Component.onCompleted: requestPaint()
                onPaint: {
                    const c = getContext("2d"), w = width, h = height, n = 11, k = floe.index * 17;
                    c.reset();
                    // outline: irregular polygon, notched at the view's corner (the corner stays free)
                    const pts = [];
                    for (let i = 0; i < n; i++) {
                        const a = i / n * Math.PI * 2, rr = 0.72 + 0.28 * g.noise(k + i);
                        pts.push([w / 2 + Math.cos(a) * w / 2 * rr, h / 2 + Math.sin(a) * h / 2 * rr]);
                    }
                    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
                    for (let i = 1; i <= n; i++) {
                        const p = pts[i % n], q = pts[(i - 1) % n];
                        c.quadraticCurveTo(q[0] + (p[0] - q[0]) * 0.5 + (g.noise(k + i + 50) - 0.5) * 8, q[1] + (p[1] - q[1]) * 0.5, p[0], p[1]);
                    }
                    c.closePath();
                    c.fillStyle = Qt.tint(g.bg, g.alpha(g.hi, 0.10)); c.fill();
                    c.strokeStyle = g.alpha(g.acc, 0.55); c.lineWidth = 1.2; c.stroke();
                    // Riss im Eis
                    c.strokeStyle = g.alpha(g.hi, 0.18); c.lineWidth = 1;
                    c.beginPath(); c.moveTo(w * (0.3 + 0.1 * g.noise(k + 3)), h * 0.25);
                    c.lineTo(w * 0.5, h * (0.45 + 0.1 * g.noise(k + 4))); c.lineTo(w * (0.62 + 0.1 * g.noise(k + 5)), h * 0.78); c.stroke();
                }
            }
        }
    }
}
