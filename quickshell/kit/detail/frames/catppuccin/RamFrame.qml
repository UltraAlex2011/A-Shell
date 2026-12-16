// Catppuccin · RAM: a cushion. It plops from the tile onto its place, gets squashed briefly and springs back into
// shape; the edges are slightly bulged outwards, a decorative seam runs inside. The seam is sewn as far as the
// memory is used, the rest is only pre-drawn.
import QtQuick
import QtQuick.Shapes
import qs.motion
import "../.."

FrameBase {
    id: g
    Tween { id: dropTw; value: 0 }
    Tween { id: squishTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { dropTw.to(1, 420 * pace, 0, Motion.soft); squishTw.to(1, 640 * pace, 300 * pace, Motion.pop); bodyTw.to(1, 480 * pace, 420 * pace, Motion.soft); }
    function leave() { bodyTw.to(0, 140 * pace, 0, Motion.soft); dropTw.to(0, 260 * pace, 60 * pace, Motion.soft); goneAfter(340); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.7, 0.2); return [v, 0, 0, 0.94 + 0.06 * Motion.at(Motion.pop, v)]; }
    readonly property real drop: dropTw.value
    visible: drop > 0.003

    function lerp(a, b, t) { return a + (b - a) * t; }
    // from the tile rectangle to the view; flatter and wider briefly on landing
    readonly property real sq_: squishTw.value                 // 0 = squashed, 1 = in shape (with rebound)
    readonly property real flat: drop >= 1 ? (1 - sq_) * 0.05 : 0
    readonly property real cw: lerp(origin.width, aw, drop) * (1 + flat)
    readonly property real ch: lerp(origin.height, ah, drop) * (1 - flat)
    readonly property real cx: lerp(origin.x + origin.width / 2, ax + aw / 2, drop)
    readonly property real cy: lerp(origin.y + origin.height / 2, ay + ah / 2, drop) + (ah * flat / 2)

    Shape {
        id: pillow
        anchors.fill: parent
        preferredRendererType: Shape.CurveRenderer
        opacity: Math.min(1, g.drop * 2)
        readonly property real x0: g.cx - g.cw / 2
        readonly property real x1: g.cx + g.cw / 2
        readonly property real y0: g.cy - g.ch / 2
        readonly property real y1: g.cy + g.ch / 2
        readonly property real b: 14                               // bulge of the edges
        readonly property real k: 30                               // Eckrundung
        ShapePath {
            fillColor: g.bg; strokeColor: g.alpha(g.acc, 0.45); strokeWidth: 1.5
            startX: pillow.x0 + pillow.k; startY: pillow.y0
            PathQuad { x: pillow.x1 - pillow.k; y: pillow.y0; controlX: (pillow.x0 + pillow.x1) / 2; controlY: pillow.y0 - pillow.b }
            PathQuad { x: pillow.x1; y: pillow.y0 + pillow.k; controlX: pillow.x1; controlY: pillow.y0 }
            PathQuad { x: pillow.x1; y: pillow.y1 - pillow.k; controlX: pillow.x1 + pillow.b; controlY: (pillow.y0 + pillow.y1) / 2 }
            PathQuad { x: pillow.x1 - pillow.k; y: pillow.y1; controlX: pillow.x1; controlY: pillow.y1 }
            PathQuad { x: pillow.x0 + pillow.k; y: pillow.y1; controlX: (pillow.x0 + pillow.x1) / 2; controlY: pillow.y1 + pillow.b }
            PathQuad { x: pillow.x0; y: pillow.y1 - pillow.k; controlX: pillow.x0; controlY: pillow.y1 }
            PathQuad { x: pillow.x0; y: pillow.y0 + pillow.k; controlX: pillow.x0 - pillow.b; controlY: (pillow.y0 + pillow.y1) / 2 }
            PathQuad { x: pillow.x0 + pillow.k; y: pillow.y0; controlX: pillow.x0; controlY: pillow.y0 }
        }
        // seam: pre-drawn (pale) and sewn (accent), as far as used
        ShapePath {
            fillColor: "transparent"; strokeColor: g.alpha(g.acc, 0.18); strokeWidth: 1.6
            strokeStyle: ShapePath.DashLine; dashPattern: [3, 3]
            PathRectangle { x: pillow.x0 + 14; y: pillow.y0 + 12; width: Math.max(0, pillow.x1 - pillow.x0 - 28); height: Math.max(0, pillow.y1 - pillow.y0 - 24); radius: 18 }
        }
    }
    // sewn part: top edge from the left, as long as the used share
    Tween { id: sewn; follow: Math.max(0, Math.min(1, g.live.used || 0)) * g.bodyV; ms: 900; curve: Motion.soft }
    readonly property real bodyV: bodyTw.value
    Repeater {
        model: Math.floor((g.aw - 64) / 14)
        Rectangle {
            required property int index
            readonly property real f: index / Math.floor((g.aw - 64) / 14)
            visible: f < sewn.value
            x: g.ax + 32 + index * 14; y: g.ay + 11
            width: 7; height: 2.4; radius: 1.2; antialiasing: true
            color: g.acc2
        }
    }
}
