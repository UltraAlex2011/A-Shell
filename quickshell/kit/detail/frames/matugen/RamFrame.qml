// Matugen · RAM: a cookie badge above the top left corner. It comes as a circle and springs into the
// nine-arc shape from Material 3; it fills up from the bottom as far as the memory is used, and turns
// slowly while doing so. The used share stands in the middle.
import QtQuick
import QtQuick.Shapes
import qs.motion
import qs.island as Isl
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 28
    Tween { id: morphTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 450 * pace, 0, Motion.soft); morphTw.to(1, 700 * pace, 120 * pace, Motion.pop); }
    function leave() { morphTw.to(0, 200 * pace, 0, Motion.soft); bodyTw.to(0, 200 * pace, 80 * pace, Motion.soft); goneAfter(300); }
    // parts grow from the corner where the badge sits
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.2); const e = Motion.at(Motion.big, v); return [v, (1 - e) * -10, (1 - e) * -10, 0.97 + 0.03 * e]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
    }

    readonly property real size: 68
    // cookie edge: r(θ) = R·(1 + k·cos 9θ), k grows with the shape from 0 (circle) to 0.07
    function cookie(k) {
        const pts = [], R = size / 2 - 3, n = 120;
        for (let i = 0; i <= n; i++) {
            const a = i / n * 2 * Math.PI, rr = R * (1 + k * Math.cos(9 * a)) / (1 + k);
            pts.push(Qt.point(size / 2 + rr * Math.cos(a), size / 2 + rr * Math.sin(a)));
        }
        return pts;
    }
    readonly property var outline: cookie(0.07 * morphTw.value)
    Tween { id: usedTw; follow: Math.max(0, Math.min(1, g.live.used || 0)); ms: 700; curve: Motion.soft }
    property real spin: 0
    FrameAnimation { running: !g.calm && morphTw.value > 0.99; onTriggered: g.spin = (g.spin + frameTime * 8) % 360 }

    Item {
        id: badge
        x: g.ax + 20; y: g.ay - g.size - 12
        width: g.size; height: g.size
        readonly property string label: Math.round(usedTw.value * 100) + " %"
        opacity: Math.min(1, morphTw.value * 2)
        scale: 0.6 + 0.4 * morphTw.value
        Item {
            anchors.fill: parent
            rotation: g.spin
            Shape {
                anchors.fill: parent
                preferredRendererType: Shape.CurveRenderer
                ShapePath { fillColor: g.alpha(g.acc, 0.2); strokeColor: "transparent"; PathPolyline { path: g.outline } }
            }
        }
        Isl.Txt { anchors.centerIn: parent; fam: g.fam; wt: 600; px: 15; color: g.tx; text: badge.label }
        // fill from the bottom: the same cookie, clipped to the fill height (the clipping does not turn along)
        Item {
            y: badge.height * (1 - usedTw.value * morphTw.value); width: badge.width; height: badge.height - y
            clip: true
            Item {
                y: -parent.y; width: badge.width; height: badge.height
                Item {
                    anchors.fill: parent
                    rotation: g.spin
                    Shape {
                        anchors.fill: parent
                        preferredRendererType: Shape.CurveRenderer
                        ShapePath { fillColor: g.acc; strokeColor: "transparent"; PathPolyline { path: g.outline } }
                    }
                }
                // the same number in the surface color: stays readable on the fill
                Isl.Txt { anchors.centerIn: parent; fam: g.fam; wt: 600; px: 15; color: g.bg; text: badge.label }
            }
        }
    }
}
