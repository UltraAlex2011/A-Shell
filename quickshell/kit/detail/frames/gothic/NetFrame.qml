// Gothic · Network: two bells above the top edge. When opening they swing and ring out; after that, from
// each bell sound runs along the edge in rings: on the left receive, on the right send. The more data flows, the
// denser the rings follow; without traffic the bells are silent. The rings stay in the strip around the edge.
import QtQuick
import QtQuick.Shapes
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 4
    Tween { id: hangTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 600 * pace, 0, Motion.soft); hangTw.to(1, 500 * pace, 100 * pace, Motion.soft); }
    function leave() { hangTw.to(0, 200 * pace, 0, Motion.soft); bodyTw.to(0, 240 * pace, 80 * pace, Motion.soft); goneAfter(340); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.4, 0.14); return [v * v, 0, 0, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.5)
    }

    property real t: 0
    FrameAnimation {
        running: !g.calm && hangTw.value > 0.5
        onTriggered: { g.t += frameTime; g.phIn += frameTime * g.rate(g.live.down); g.phOut += frameTime * g.rate(g.live.up); }
    }
    // rings per second: 0 in silence, up to 1.6 with a lot of traffic
    function rate(v) { return Math.min(1.6, Math.log10(1 + (v || 0) / 2000) * 0.8); }
    property real phIn: 0
    property real phOut: 0
    // if the rings stand (no traffic), they fade out softly instead of staying frozen
    Tween { id: actIn; follow: Math.min(1, g.rate(g.live.down) * 3); ms: 700; curve: Motion.soft }
    Tween { id: actOut; follow: Math.min(1, g.rate(g.live.up) * 3); ms: 700; curve: Motion.soft }

    // sound strip: rings are only visible here
    Item {
        x: g.ax - 40; y: g.ay - 70; width: g.aw + 80; height: 92
        clip: true
        opacity: hangTw.value
        Repeater {
            model: 8
            Rectangle {
                required property int index
                readonly property bool inbound: index < 4
                readonly property real ph: ((inbound ? g.phIn : g.phOut) + (index % 4) / 4) % 1
                readonly property real cx: (inbound ? 0.28 : 0.72) * g.aw + 40
                readonly property real rr: 20 + ph * 320
                x: cx - rr; y: 40 - rr; width: rr * 2; height: rr * 2; radius: rr
                color: "transparent"; antialiasing: true
                border.width: 1.4; border.color: g.alpha(inbound ? g.acc : g.acc2, 0.55 * (1 - ph) * Math.min(1, ph * 6) * (inbound ? actIn.value : actOut.value))
            }
        }
    }

    // bells: hang on a yoke, swing out when opening
    Repeater {
        model: 2
        Item {
            id: bell
            required property int index
            readonly property real swing: Math.exp(-g.t * 2.2) * Math.sin(g.t * 9 + index) * 22
            x: g.ax + (index ? 0.72 : 0.28) * g.aw - 18; y: g.ay - 64
            width: 36; height: 46
            opacity: hangTw.value
            transform: Rotation { origin.x: 18; origin.y: 2; angle: bell.swing }
            Rectangle { x: 16; width: 4; height: 6; color: g.line }
            Shape {
                anchors.fill: parent
                preferredRendererType: Shape.CurveRenderer
                ShapePath {
                    fillColor: index ? g.acc2 : g.acc; strokeColor: "transparent"
                    startX: 12; startY: 6
                    PathLine { x: 24; y: 6 }
                    PathCubic { x: 34; y: 36; control1X: 30; control1Y: 6; control2X: 28; control2Y: 30 }
                    PathLine { x: 36; y: 40 }
                    PathLine { x: 0; y: 40 }
                    PathLine { x: 2; y: 36 }
                    PathCubic { x: 12; y: 6; control1X: 8; control1Y: 30; control2X: 6; control2Y: 6 }
                }
            }
            // Kloeppel
            Rectangle { x: 15; y: 38; width: 6; height: 6; radius: 3; antialiasing: true; color: g.line }
        }
    }
}
