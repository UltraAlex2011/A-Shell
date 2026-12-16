// Catppuccin · Temperature: a cozy blanket with a hot-water bottle. The blanket's hem is knitted stitch by stitch along the
// bottom edge; then the hot-water bottle in its knitted cover slides under the bottom left corner. Its water
// shows the hottest sensor: height and color (second accent color, from 80 °C the warning color).
import QtQuick
import QtQuick.Shapes
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 26
    Tween { id: knitTw; value: 0 }
    Tween { id: bottleTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 480 * pace, 0, Motion.soft); knitTw.to(1, 820 * pace, 120 * pace, Motion.soft); bottleTw.to(1, 600 * pace, 520 * pace, Motion.pop); }
    function leave() { bottleTw.to(0, 200 * pace, 0, Motion.soft); knitTw.to(0, 240 * pace, 40 * pace, Motion.soft); bodyTw.to(0, 200 * pace, 120 * pace, Motion.soft); goneAfter(340); }
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.2); return [v, 0, (1 - v) * 10, 0.97 + 0.03 * v]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.9)
    }

    // hem: arc after arc below the bottom edge, knitted from left to right
    readonly property real arc: 14
    readonly property int stitches: Math.floor((aw - 2 * r) / (2 * arc))
    readonly property int knitted: Math.round(knitTw.value * stitches)
    Shape {
        anchors.fill: parent
        preferredRendererType: Shape.CurveRenderer
        ShapePath {
            fillColor: g.alpha(g.acc, 0.16); strokeColor: g.alpha(g.acc, 0.55); strokeWidth: 1.5
            PathPolyline {
                path: {
                    const pts = [], y = g.ay + g.ah, x0 = g.ax + g.r;
                    for (let k = 0; k < g.knitted; k++)
                        for (let s = 0; s <= 8; s++) {
                            const a = Math.PI * s / 8;
                            pts.push(Qt.point(x0 + k * 2 * g.arc + g.arc - Math.cos(a) * g.arc, y + Math.sin(a) * g.arc * 0.8));
                        }
                    return pts;
                }
            }
        }
    }

    // hot-water bottle in a knitted cover, lies at the bottom left corner
    Tween { id: warmth; follow: Math.max(0, Math.min(1, ((g.live.temp || 20) - 20) / 80)); ms: 900; curve: Motion.soft }
    Item {
        id: bottle
        width: 120; height: 64
        x: g.ax + 18 - (1 - bottleTw.value) * 180; y: g.ay + g.ah + 6
        opacity: Math.min(1, bottleTw.value * 2)
        rotation: -6
        // neck with a cap
        Rectangle { x: 104; y: 22; width: 16; height: 20; radius: 4; antialiasing: true; color: g.card }
        Rectangle { x: 114; y: 18; width: 10; height: 28; radius: 4; antialiasing: true; color: Qt.darker(g.acc, 1.4) }
        // Bezug
        Rectangle {
            id: cover
            width: 108; height: 64; radius: 26; antialiasing: true
            color: g.card; border.width: 1.5; border.color: g.alpha(g.acc, 0.6)
            clip: true
            // water: height by temperature, warm color from 80 °C
            Rectangle {
                width: parent.width; radius: 20
                height: 10 + 44 * warmth.value; y: parent.height - height
                color: g.alpha(warmth.value >= 0.75 ? g.warn : g.acc2, 0.55)
            }
            // stitches: small Vs in rows
            Canvas {
                anchors.fill: parent
                antialiasing: true
                Component.onCompleted: requestPaint()
                onPaint: {
                    const c = getContext("2d");
                    c.reset(); c.strokeStyle = g.alpha(g.hi, 0.22); c.lineWidth = 1.2; c.lineCap = "round";
                    for (let y = 10; y < height - 6; y += 9)
                        for (let x = 12 + (y % 18 ? 4 : 0); x < width - 10; x += 9) {
                            c.beginPath(); c.moveTo(x - 3, y - 3); c.lineTo(x, y + 2); c.lineTo(x + 3, y - 3); c.stroke();
                        }
                }
            }
        }
    }
}
