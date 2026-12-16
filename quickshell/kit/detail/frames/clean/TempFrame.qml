// Clean · Temperature: a ruler at the right edge, 20 to 100 °C, a tick every 5 degrees, every 20 degrees a
// longer one with a number. The ticks appear from bottom to top, then a marker glides to the hottest spot.
import QtQuick
import qs.motion
import qs.island as Isl
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 14
    Tween { id: ticksTw; value: 0 }
    Tween { id: markTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 420 * pace, 0, Motion.soft); ticksTw.to(1, 600 * pace, 60 * pace, Motion.soft); markTw.to(1, 700 * pace, 420 * pace, Motion.snap); }
    function leave() { markTw.to(0, 160 * pace, 0, Motion.soft); ticksTw.to(0, 200 * pace, 40 * pace, Motion.soft); bodyTw.to(0, 200 * pace, 80 * pace, Motion.soft); goneAfter(300); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.16); return [v, (1 - v) * 6, 0, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.line
    }

    Item {
        id: ruler
        x: g.ax + g.aw + 10; y: g.ay + 24; width: 50; height: g.ah - 48
        function yOf(t) { return height * (1 - (t - 20) / 80); }
        Rectangle { width: 1; height: ruler.height * ticksTw.value; y: ruler.height - height; color: g.line }
        Repeater {
            model: 17
            Item {
                required property int index
                readonly property real t: 20 + index * 5
                readonly property bool major: index % 4 === 0
                y: ruler.yOf(t)
                opacity: g.stagger(ticksTw.value, index, 2.0, 0.06)
                Rectangle { width: major ? 9 : 5; height: 1; color: major ? g.hi : g.line }
                Isl.Txt { visible: major; x: 13; y: -implicitHeight / 2; fam: g.fam; px: 10; color: g.dim; text: String(t) }
            }
        }
        // marker: short stroke across the ruler, pointing inwards
        Tween { id: tTw; follow: Math.max(20, Math.min(100, g.live.temp || 20)); ms: 800; curve: Motion.soft }
        Rectangle {
            x: -8; height: 2; width: 18; radius: 1; antialiasing: true
            y: ruler.yOf(20 + (tTw.value - 20) * markTw.value) - 1
            color: g.acc; opacity: Math.min(1, markTw.value * 4)
        }
    }
}
