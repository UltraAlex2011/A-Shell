// Catppuccin · Network: paper planes and clouds. Three clouds pop up above the top edge; a plane glides in gentle
// waves above them to the right (receive), a second one below the bottom edge to the left (send). Their tempo is the
// rate. At the end of the route they fade and reappear at the start, with a short trail behind them.
import QtQuick
import QtQuick.Shapes
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 26
    Tween { id: puffTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 480 * pace, 0, Motion.soft); puffTw.to(1, 720 * pace, 160 * pace, Motion.soft); }
    function leave() { puffTw.to(0, 200 * pace, 0, Motion.soft); bodyTw.to(0, 200 * pace, 100 * pace, Motion.soft); goneAfter(320); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.7, 0.16); return [v, (1 - v) * 10, (1 - v) * 6, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.9)
    }

    // clouds: three to four circles each, flat at the bottom, on the top edge
    Repeater {
        model: 3
        Item {
            id: cloud
            required property int index
            readonly property real p: g.stagger(puffTw.value, index, 1.8, 0.3)
            readonly property real w: 90 + 40 * g.noise(index + 3)
            x: g.ax + g.aw * (0.16 + index * 0.3) + 60 * g.noise(index); y: g.ay - 30
            width: w; height: 40
            scale: Math.max(0.001, Motion.at(Motion.pop, p)); opacity: Math.min(1, p * 2)
            transformOrigin: Item.Bottom
            Repeater {
                model: [[0.0, 0.55, 0.36], [0.22, 0.2, 0.5], [0.5, 0.35, 0.42], [0.7, 0.6, 0.3]]
                Rectangle {
                    required property var modelData
                    width: cloud.w * modelData[2]; height: width; radius: width / 2; antialiasing: true
                    x: cloud.w * modelData[0]; y: cloud.height * modelData[1] - height / 2 + 6
                    color: Qt.tint(g.bg, g.alpha(g.hi, 0.16))
                }
            }
            Rectangle { y: cloud.height - 10; width: cloud.w; height: 10; radius: 5; color: Qt.tint(g.bg, g.alpha(g.hi, 0.16)) }
        }
    }

    // plane: folded triangle with a center crease
    component Plane: Shape {
        id: pl
        property color tone: g.acc
        property bool back: false
        width: 26; height: 16
        preferredRendererType: Shape.CurveRenderer
        transform: Scale { origin.x: 13; xScale: pl.back ? -1 : 1 }
        ShapePath { fillColor: pl.tone; strokeColor: "transparent"; startX: 0; startY: 0; PathLine { x: 26; y: 8 } PathLine { x: 7; y: 9 } PathLine { x: 0; y: 0 } }
        ShapePath { fillColor: Qt.darker(pl.tone, 1.3); strokeColor: "transparent"; startX: 26; startY: 8; PathLine { x: 3; y: 16 } PathLine { x: 7; y: 9 } PathLine { x: 26; y: 8 } }
    }
    property real runIn: 0
    property real runOut: 0
    function speedOf(rate) { return 30 + 140 * Math.log10(1 + (rate || 0) / 4000); }
    FrameAnimation {
        running: !g.calm && puffTw.value > 0.99
        onTriggered: { g.runIn += frameTime * g.speedOf(g.live.down); g.runOut += frameTime * g.speedOf(g.live.up); }
    }
    function fade(x) { return Math.max(0, Math.min(1, x / 60, (aw - 26 - x) / 60)); }
    readonly property real fx: (runIn + aw * 0.1) % (aw - 26)
    readonly property real bx: (runOut + aw * 0.5) % (aw - 26)
    readonly property real flyIn: Math.max(0, puffTw.value * 2 - 1)
    // trail: short, fading strokes along the flight path
    Repeater {
        model: 10
        Rectangle {
            required property int index
            readonly property bool upper: index < 5
            readonly property real d: (index % 5 + 1) * 14
            readonly property real px: upper ? g.fx - d : g.bx - d
            visible: px > 0
            x: upper ? g.ax + px + 4 : g.ax + g.aw - px - 30
            y: upper ? g.ay - 52 + 7 * Math.sin(px / 60) + 8 : g.ay + g.ah + 14 + 5 * Math.sin(px / 70) + 8
            width: 6; height: 2; radius: 1
            color: g.alpha(upper ? g.acc : g.acc2, 0.5 * (1 - (index % 5) / 5))
            opacity: g.flyIn * g.fade(px)
        }
    }
    Plane { tone: g.acc; x: g.ax + g.fx; y: g.ay - 52 + 7 * Math.sin(g.fx / 60); rotation: 4 * Math.cos(g.fx / 60); opacity: g.flyIn * g.fade(g.fx) }
    Plane { tone: g.acc2; back: true; x: g.ax + g.aw - g.bx - 26; y: g.ay + g.ah + 14 + 5 * Math.sin(g.bx / 70); opacity: g.flyIn * g.fade(g.bx) }
}
