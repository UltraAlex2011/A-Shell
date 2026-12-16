// Tokyo Night · Storage: four corner brackets fly from the tile to the corners of the view, then the
// edges grow from the brackets to the middle; the content zooms in barely noticeably.
import QtQuick
import QtQuick.Shapes
import qs.motion
import "../.."

FrameBase {
    id: kd
    // ---- Motion: fly = brackets from the tile to the corners, edge = edges grow, body = content
    Tween { id: fly; value: 0 }
    Tween { id: edge; value: 0 }
    Tween { id: body; value: 0 }
    Component.onCompleted: { fly.to(1, 560 * pace, 0 * pace, Motion.grow); edge.to(1, 380 * pace, 380 * pace, Motion.soft); body.to(1, 420 * pace, 440 * pace, Motion.soft); }
    function leave() { body.to(0, 150 * pace, 0 * pace, Motion.soft); edge.to(0, 180 * pace, 40 * pace, Motion.soft); fly.to(0, 260 * pace, 160 * pace, Motion.soft); goneAfter(440); }
    function lerp(a, b, t) { return a + (b - a) * t; }
    // current frame edges between tile and view
    readonly property real fx0: lerp(origin.x, ax, fly.value)
    readonly property real fy0: lerp(origin.y, ay, fly.value)
    readonly property real fx1: lerp(origin.x + origin.width, ax + aw, fly.value)
    readonly property real fy1: lerp(origin.y + origin.height, ay + ah, fly.value)
    readonly property real arm: 46 * (0.6 + 0.4 * fly.value)                       // leg length of the brackets
    readonly property real ex: Math.max(0, fx1 - fx0 - 2 * arm) / 2 * edge.value     // grown edge per side
    readonly property real ey: Math.max(0, fy1 - fy0 - 2 * arm) / 2 * edge.value

    function part(i) { const v = body.value; return [v, 0, 0, 0.985 + 0.015 * v]; }

    // ================================================================ Rahmen: vier Winkel + Kanten
    Shape {
        anchors.fill: parent
        preferredRendererType: Shape.CurveRenderer
        // the surface appears with the edges
        ShapePath {
            strokeWidth: -1
            fillColor: Qt.rgba(kd.bg.r, kd.bg.g, kd.bg.b, edge.value)
            PathRectangle { x: kd.fx0; y: kd.fy0; width: kd.fx1 - kd.fx0; height: kd.fy1 - kd.fy0; radius: kd.sq ? 0 : 6 }
        }
        // edges: grow from both brackets to the middle (two pieces per side)
        Seg { startX: kd.fx0 + kd.arm; startY: kd.fy0; x2: startX + kd.ex; y2: startY }
        Seg { startX: kd.fx1 - kd.arm; startY: kd.fy0; x2: startX - kd.ex; y2: startY }
        Seg { startX: kd.fx0 + kd.arm; startY: kd.fy1; x2: startX + kd.ex; y2: startY }
        Seg { startX: kd.fx1 - kd.arm; startY: kd.fy1; x2: startX - kd.ex; y2: startY }
        Seg { startX: kd.fx0; startY: kd.fy0 + kd.arm; x2: startX; y2: startY + kd.ey }
        Seg { startX: kd.fx0; startY: kd.fy1 - kd.arm; x2: startX; y2: startY - kd.ey }
        Seg { startX: kd.fx1; startY: kd.fy0 + kd.arm; x2: startX; y2: startY + kd.ey }
        Seg { startX: kd.fx1; startY: kd.fy1 - kd.arm; x2: startX; y2: startY - kd.ey }
        // Winkel in Akzentfarbe, dicker
        Corner { cx: kd.fx0; cy: kd.fy0; dx: 1; dy: 1 }
        Corner { cx: kd.fx1; cy: kd.fy0; dx: -1; dy: 1 }
        Corner { cx: kd.fx1; cy: kd.fy1; dx: -1; dy: -1 }
        Corner { cx: kd.fx0; cy: kd.fy1; dx: 1; dy: -1 }
    }
    component Seg: ShapePath {
        id: sg
        property real x2
        property real y2
        strokeColor: kd.line; strokeWidth: 1.5; fillColor: "transparent"
        PathLine { x: sg.x2; y: sg.y2 }
    }
    component Corner: ShapePath {
        id: cn
        property real cx
        property real cy
        property int dx
        property int dy
        strokeColor: kd.acc; strokeWidth: 3; fillColor: "transparent"
        capStyle: ShapePath.RoundCap; joinStyle: ShapePath.RoundJoin
        startX: cx; startY: cy + dy * kd.arm
        PathLine { x: cn.cx; y: cn.cy }
        PathLine { x: cn.cx + cn.dx * kd.arm; y: cn.cy }
    }
}
