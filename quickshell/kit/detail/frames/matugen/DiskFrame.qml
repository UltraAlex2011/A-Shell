// Matugen · Storage: four Material shapes (circle, square, pill, quatrefoil) roll from the tile when opening
// into the four corners of the view, each on its own path, and turn while rolling as much as the distance they
// cover. After that they turn as long as the drives are working.
import QtQuick
import QtQuick.Shapes
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 28
    Tween { id: rollTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 450 * pace, 0, Motion.soft); rollTw.to(1, 900 * pace, 60 * pace, Motion.big); }
    function leave() { rollTw.to(0, 300 * pace, 0, Motion.soft); bodyTw.to(0, 200 * pace, 120 * pace, Motion.soft); goneAfter(380); }
    // parts come from the middle outwards
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.2); return [v, 0, 0, 0.95 + 0.05 * Motion.at(Motion.big, v)]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
    }

    property real spin: 0
    FrameAnimation { running: !g.calm && rollTw.value > 0.99 && (g.live.busy || 0) > 0.01; onTriggered: g.spin += frameTime * 90 * Math.min(1, g.live.busy * 4) }
    readonly property real chip: 26
    readonly property var corners: [[ax - 22, ay - 22], [ax + aw + 22, ay - 22], [ax + aw + 22, ay + ah + 22], [ax - 22, ay + ah + 22]]
    // Vierpass: r(θ) = R·(1 + 0.18·cos 4θ)
    readonly property var clover: {
        const pts = [], R = chip / 2 / 1.18, n = 80;
        for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, rr = R * (1 + 0.18 * Math.cos(4 * a)); pts.push(Qt.point(chip / 2 + rr * Math.cos(a), chip / 2 + rr * Math.sin(a))); }
        return pts;
    }
    Repeater {
        model: 4
        Item {
            id: chipItem
            required property int index
            readonly property real v: g.stagger(rollTw.value, index, 1.5, 0.3)
            readonly property var dest: g.corners[index]
            readonly property real cx: g.ox + (dest[0] - g.ox) * v
            readonly property real cy: g.oy + (dest[1] - g.oy) * v
            readonly property real dist: Math.hypot(dest[0] - g.ox, dest[1] - g.oy)
            x: cx - g.chip / 2; y: cy - g.chip / 2; width: g.chip; height: g.chip
            opacity: Math.min(1, v * 4)
            // rollen: Drehwinkel = Weg / Radius
            rotation: (dist * v / (g.chip / 2)) * 180 / Math.PI * (index % 2 ? -1 : 1) + g.spin * (index % 2 ? -1 : 1)
            readonly property color tone: index % 2 ? g.acc2 : g.acc
            Rectangle {
                visible: chipItem.index !== 3
                anchors.centerIn: parent
                width: g.chip; height: chipItem.index === 2 ? g.chip * 0.56 : g.chip
                radius: chipItem.index === 0 ? g.chip / 2 : chipItem.index === 1 ? 7 : height / 2
                antialiasing: true; color: chipItem.tone
            }
            Shape {
                visible: chipItem.index === 3
                anchors.fill: parent
                preferredRendererType: Shape.CurveRenderer
                ShapePath { fillColor: chipItem.tone; strokeColor: "transparent"; PathPolyline { path: g.clover } }
            }
        }
    }
}
