// Nothing · RAM: a camera module above the top left corner. Three lens rings in one capsule: programs,
// file cache, free. When opening the capsule appears, then the rings draw their share clockwise; the
// content comes into focus like a picture while focusing.
import QtQuick
import QtQuick.Shapes
import qs.motion
import qs.island as Isl
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 18
    Tween { id: modTw; value: 0 }
    Tween { id: sweepTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 420 * pace, 0, Motion.soft); modTw.to(1, 320 * pace, 60 * pace, Motion.soft); sweepTw.to(1, 900 * pace, 280 * pace, Motion.soft); }
    function leave() { sweepTw.to(0, 200 * pace, 0, Motion.soft); modTw.to(0, 200 * pace, 80 * pace, Motion.soft); bodyTw.to(0, 180 * pace, 100 * pace, Motion.soft); goneAfter(320); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.2); return [Math.min(1, v * 1.4), 0, 0, 1.02 - 0.02 * v]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.line
    }

    readonly property real ring: 22
    readonly property var shares: [live.apps || 0, live.cache || 0, live.free || 0]
    readonly property var labels: ["PROG", "CACHE", "FREI"]
    Rectangle {
        id: module
        x: g.ax + 24; y: g.ay - 74
        width: 3 * g.ring * 2 + 2 * 10 + 20; height: g.ring * 2 + 16; radius: sq ? 0 : height / 2
        antialiasing: true
        color: g.bg; border.width: 1; border.color: g.line
        opacity: modTw.value
        scale: 0.94 + 0.06 * modTw.value

        Repeater {
            model: 3
            Item {
                id: lens
                required property int index
                x: 10 + index * (g.ring * 2 + 10); y: 8
                width: g.ring * 2; height: g.ring * 2
                Tween { id: shTw; follow: Math.max(0, Math.min(1, g.shares[lens.index])); ms: 700; curve: Motion.soft }
                Shape {
                    anchors.fill: parent
                    preferredRendererType: Shape.CurveRenderer
                    ShapePath {
                        strokeColor: g.alpha(g.line, 0.9); strokeWidth: 2; fillColor: "transparent"
                        PathAngleArc { centerX: g.ring; centerY: g.ring; radiusX: g.ring - 2; radiusY: g.ring - 2; startAngle: 0; sweepAngle: 360 }
                    }
                    ShapePath {
                        strokeColor: g.acc; strokeWidth: 3; fillColor: "transparent"; capStyle: ShapePath.RoundCap
                        PathAngleArc {
                            centerX: g.ring; centerY: g.ring; radiusX: g.ring - 2; radiusY: g.ring - 2
                            startAngle: -90; sweepAngle: 360 * shTw.value * g.stagger(sweepTw.value, lens.index, 1.5, 0.25)
                        }
                    }
                }
                Isl.Txt {
                    anchors.centerIn: parent
                    fam: g.fam; px: 9; color: g.dim
                    text: g.labels[lens.index]
                }
            }
        }
    }
}
