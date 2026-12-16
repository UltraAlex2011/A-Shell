// Catppuccin · GPU: a cup of tea placed on the top edge. When opening it is set down (short rebound),
// then steam rises: three soft wisps that curl and fade. The more the card works, the
// more it steams; when idle only a hint is visible.
import QtQuick
import QtQuick.Shapes
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 26
    Tween { id: setTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 520 * pace, 0, Motion.soft); setTw.to(1, 560 * pace, 200 * pace, Motion.pop); }
    function leave() { setTw.to(0, 200 * pace, 0, Motion.soft); bodyTw.to(0, 200 * pace, 80 * pace, Motion.soft); goneAfter(320); }
    // cozy: from a bit lower, slightly enlarged into rest
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.18); return [v, 0, (1 - v) * 14, 1.02 - 0.02 * v]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.9)
    }

    Tween { id: heat; follow: 0.25 + 0.75 * Math.max(0, Math.min(1, g.live.util || 0)); ms: 900; curve: Motion.soft }
    property real t: 0
    FrameAnimation { running: !g.calm && setTw.value > 0.9; onTriggered: g.t += frameTime * (0.4 + 0.8 * heat.value) }

    Item {
        id: cup
        x: g.ax + g.aw * 0.72; y: g.ay - 44
        width: 76; height: 54
        opacity: Math.min(1, setTw.value * 2)
        transform: Translate { y: (1 - setTw.value) * -24 }
        // Untertasse
        Rectangle { x: -6; y: 46; width: 88; height: 8; radius: 4; antialiasing: true; color: g.card }
        // cup: rounded at the bottom, handle on the right
        Shape {
            anchors.fill: parent
            preferredRendererType: Shape.CurveRenderer
            ShapePath {
                fillColor: g.acc; strokeColor: "transparent"
                startX: 6; startY: 10
                PathLine { x: 58; y: 10 }
                PathCubic { x: 32; y: 48; control1X: 58; control1Y: 36; control2X: 48; control2Y: 48 }
                PathCubic { x: 6; y: 10; control1X: 16; control1Y: 48; control2X: 6; control2Y: 36 }
            }
            ShapePath {
                fillColor: "transparent"; strokeColor: g.acc; strokeWidth: 5; capStyle: ShapePath.RoundCap
                startX: 56; startY: 18
                PathCubic { x: 52; y: 36; control1X: 74; control1Y: 16; control2X: 72; control2Y: 36 }
            }
            // tea: dark surface on top
            ShapePath {
                fillColor: Qt.darker(g.acc, 1.9); strokeColor: "transparent"
                PathAngleArc { centerX: 32; centerY: 11; radiusX: 24; radiusY: 4; startAngle: 0; sweepAngle: 360 }
            }
        }
    }
    // steam: three wisps, each an S curve that rises, sways and fades
    Repeater {
        model: 3
        Shape {
            id: steam
            required property int index
            readonly property real ph: (g.t * 0.5 + index / 3) % 1           // Lebenslauf 0..1
            x: cup.x + 18 + index * 14; y: cup.y - 14 - ph * 24
            width: 20; height: 40
            preferredRendererType: Shape.CurveRenderer
            opacity: Math.sin(Math.PI * ph) * heat.value * Math.max(0, setTw.value * 2 - 1) * 0.8
            readonly property real sway: 6 * Math.sin(g.t * 2 + index * 2)
            ShapePath {
                fillColor: "transparent"; strokeColor: g.hi; strokeWidth: 2.6; capStyle: ShapePath.RoundCap
                startX: 10; startY: 38
                PathCubic { x: 10 + steam.sway * 0.4; y: 4; control1X: 22 + steam.sway; control1Y: 36; control2X: -2 - steam.sway; control2Y: 20 }
            }
        }
    }
}
