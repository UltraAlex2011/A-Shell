// Gruvbox · Temperature: a glass thermometer at the left edge and a measuring ruler at the top edge. The ruler slides
// in from the left, the content follows it; the column rises from the bulb to the hottest sensor
// (scale 20 to 100 °C, from 80 °C in the warning color).
import QtQuick
import qs.motion
import qs.island as Isl
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 10
    Tween { id: slideTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { slideTw.to(1, 560 * pace, 0, Motion.snap); bodyTw.to(1, 480 * pace, 220 * pace, Motion.soft); }
    function leave() { bodyTw.to(0, 160 * pace, 0, Motion.soft); slideTw.to(0, 260 * pace, 80 * pace, Motion.soft); goneAfter(360); }
    // the parts follow the ruler from the left, each a bit later
    function part(i) { const v = stagger(bodyTw.value, i, 1.8, 0.3); return [v, -(1 - v) * 36, 0, 1]; }
    readonly property real slide: slideTw.value
    readonly property real body: bodyTw.value
    visible: slide > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; border.width: 1.5; border.color: g.line
        opacity: Math.min(1, g.body * 1.5)
    }

    // ruler: millimeter divisions, longer every 50 px, slides in from the left over the top edge
    Item {
        x: g.ax; y: g.ay - 20; width: g.aw; height: 20
        clip: true
        Canvas {
            x: -(1 - g.slide) * g.aw
            width: g.aw; height: 20
            antialiasing: true
            onWidthChanged: requestPaint()
            onPaint: {
                const c = getContext("2d"), w = width;
                c.reset();
                c.fillStyle = g.card; c.strokeStyle = g.line; c.lineWidth = 1;
                c.beginPath(); c.roundedRect(0.5, 0.5, w - 1, 19, 3, 3); c.fill(); c.stroke();
                c.strokeStyle = g.dim;
                for (let x = 10; x < w - 4; x += 10) {
                    const l = x % 100 === 0 ? 11 : x % 50 === 0 ? 8 : 4;
                    c.beginPath(); c.moveTo(x + 0.5, 19); c.lineTo(x + 0.5, 19 - l); c.stroke();
                }
            }
        }
    }

    // thermometer: glass tube with a scale, bulb at the bottom, column = hottest sensor
    Item {
        id: th
        x: g.ax - 30; y: g.ay - 4; width: 22; height: g.ah + 30
        opacity: Math.min(1, g.slide * 2)
        readonly property real tube: height - 30
        function at(t) { return tube - 8 - Math.max(0, Math.min(1, (t - 20) / 80)) * (tube - 16); }   // y for t °C
        Tween { id: lvl; follow: (g.live.temp || 20) * g.body + 20 * (1 - g.body); ms: 700; curve: Motion.soft }
        readonly property color fluid: lvl.value >= 80 ? g.warn : g.acc
        // Glas
        Rectangle { x: 5; width: 12; height: th.tube + 6; radius: g.sq ? 0 : 6; antialiasing: true
                    color: g.alpha(g.line, 0.35); border.width: 1.5; border.color: g.line }
        Rectangle { x: 1; y: th.tube - 4; width: 20; height: 20; radius: g.sq ? 0 : 10; antialiasing: true
                    color: g.alpha(g.line, 0.35); border.width: 1.5; border.color: g.line }
        // Fluessigkeit
        Rectangle { x: 9; width: 4; y: th.at(lvl.value); height: th.tube + 4 - y; radius: g.sq ? 0 : 2; color: th.fluid }
        Rectangle { x: 5; y: th.tube; width: 12; height: 12; radius: g.sq ? 0 : 6; antialiasing: true; color: th.fluid }
        // scale every 10 °C, labeled at 20, 60, 100
        Repeater {
            model: 9
            Item {
                required property int index
                y: th.at(20 + index * 10)
                Rectangle { x: 19; width: index % 4 ? 4 : 7; height: 1; color: g.dim }
            }
        }
        Repeater {
            model: [20, 60, 100]
            Isl.Txt {
                required property int modelData
                x: 29; y: th.at(modelData) - height / 2
                fam: g.fam; wt: Math.max(500, g.fw); px: 10; color: g.dim; text: modelData + "°"
            }
        }
    }
}
