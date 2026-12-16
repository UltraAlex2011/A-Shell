// Nothing · Storage: a turntable below the bottom right corner. When opening the tracks open up from the inside
// outwards, then the tonearm swings in from its rest. Reading circles on the outer track, writing on the
// inner one, the faster, the more data flows; the arm stands inside when the drives are busy,
// and outside when idle.
import QtQuick
import QtQuick.Shapes
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 18
    Tween { id: trackTw; value: 0 }
    Tween { id: armTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 380 * pace, 0, Motion.soft); trackTw.to(1, 700 * pace, 80 * pace, Motion.soft); armTw.to(1, 600 * pace, 600 * pace, Motion.snap); }
    function leave() { armTw.to(0, 200 * pace, 0, Motion.soft); trackTw.to(0, 220 * pace, 80 * pace, Motion.soft); bodyTw.to(0, 180 * pace, 100 * pace, Motion.soft); goneAfter(320); }
    // parts turn in slightly as on the platter
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.18); return [Math.min(1, v * 1.5), (1 - v) * 10, (1 - v) * 4, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.line
    }

    function rate(v) { return Math.min(1, Math.log10(1 + (v || 0) / 4096) / 4); }
    property real spinRd: 0
    property real spinWr: 0
    FrameAnimation {
        running: !g.calm && armTw.value > 0.99
        onTriggered: { g.spinRd += frameTime * 360 * g.rate(g.live.rd); g.spinWr += frameTime * 360 * g.rate(g.live.wr); }
    }
    Tween { id: busyTw; follow: Math.max(0, Math.min(1, g.live.busy || 0)); ms: 600; curve: Motion.soft }

    Item {
        id: deck
        readonly property real cx: 60
        readonly property real cy: 46
        x: g.ax + g.aw - 150; y: g.ay + g.ah + 6
        width: 130; height: 96
        // Spuren
        Repeater {
            model: [14, 22, 30, 38]
            Rectangle {
                required property real modelData
                required property int index
                readonly property real v: g.stagger(trackTw.value, index, 1.5, 0.3)
                readonly property real rr: modelData * (0.6 + 0.4 * v)
                x: deck.cx - rr; y: deck.cy - rr; width: rr * 2; height: rr * 2; radius: rr
                antialiasing: true; color: "transparent"
                border.width: 1; border.color: g.alpha(g.line, 0.9 * v)
            }
        }
        Rectangle { x: deck.cx - 3; y: deck.cy - 3; width: 6; height: 6; radius: 3; antialiasing: true; color: g.alpha(g.dim, trackTw.value) }
        // read (outside) and write (inside): circling arc pieces
        Shape {
            anchors.fill: parent
            preferredRendererType: Shape.CurveRenderer
            opacity: armTw.value
            ShapePath {
                strokeColor: g.hi; strokeWidth: 3; fillColor: "transparent"; capStyle: ShapePath.RoundCap
                PathAngleArc { centerX: deck.cx; centerY: deck.cy; radiusX: 38; radiusY: 38; startAngle: g.spinRd % 360; sweepAngle: 10 + 50 * g.rate(g.live.rd) }
            }
            ShapePath {
                strokeColor: g.warn; strokeWidth: 3; fillColor: "transparent"; capStyle: ShapePath.RoundCap
                PathAngleArc { centerX: deck.cx; centerY: deck.cy; radiusX: 22; radiusY: 22; startAngle: g.spinWr % 360; sweepAngle: 10 + 50 * g.rate(g.live.wr) }
            }
        }
        // tonearm: pivot at the top right, at rest beside the platter
        Item {
            x: deck.cx + 52; y: deck.cy - 36
            Rectangle { x: -4; y: -4; width: 8; height: 8; radius: 4; antialiasing: true; color: g.alpha(g.dim, trackTw.value) }
            Rectangle {
                x: -1; width: 2; height: 50; antialiasing: true
                color: g.hi; opacity: trackTw.value
                transformOrigin: Item.Top
                rotation: -12 + (24 + 30 * busyTw.value + 12) * armTw.value
                Rectangle { x: -2; y: 46; width: 6; height: 6; radius: 1; antialiasing: true; color: g.hi }
            }
        }
    }
}
