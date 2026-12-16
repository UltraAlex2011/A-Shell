// Gruvbox · RAM: a workshop shelf. Two perforated posts grow up from the floor, then the top board and the bottom
// drop in with a short rebound; the parts of the content are put on the shelf one after another like crates.
// A fill-level tag hangs on the left post: that is how full the memory is.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 4
    readonly property real post: 12
    Tween { id: riseTw; value: 0 }
    Tween { id: boardsTw; value: 0 }
    Tween { id: stockTw; value: 0 }
    Component.onCompleted: {
        riseTw.to(1, 420 * pace, 0, Motion.soft);
        boardsTw.to(1, 520 * pace, 240 * pace, Motion.soft);
        stockTw.to(1, 760 * pace, 420 * pace, Motion.soft);
    }
    function leave() { stockTw.to(0, 160 * pace, 0, Motion.soft); boardsTw.to(0, 220 * pace, 60 * pace, Motion.soft); riseTw.to(0, 240 * pace, 160 * pace, Motion.soft); goneAfter(420); }
    // one crate after another: falls from a short height and springs back barely noticeably
    function part(i) {
        const v = stagger(stockTw.value, i, 2.0, 0.22);
        return [Math.min(1, v * 2.5), 0, -(1 - Motion.at(Motion.pop, v)) * 22, 1];
    }
    visible: riseTw.value > 0.003
    readonly property real stock: stockTw.value

    // Rueckwand
    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg
        opacity: Math.min(1, g.boards * 1.6)
        border.width: 1; border.color: g.alpha(g.line, 0.6)
    }
    readonly property real boards: boardsTw.value

    // posts with a row of holes, grow from the bottom
    Repeater {
        model: 2
        Canvas {
            required property int index
            readonly property real h: (g.ah + 40) * g.rise
            x: index === 0 ? g.ax - g.post - 6 : g.ax + g.aw + 6
            y: g.ay + g.ah + 22 - h
            width: g.post; height: Math.max(1, h)
            antialiasing: true
            onHeightChanged: requestPaint()
            onPaint: {
                const c = getContext("2d"), w = width, h = height, R = g.sq ? 0 : 3;
                c.reset();
                c.fillStyle = g.alpha(g.line, 0.95);
                c.beginPath(); c.roundedRect(0, 0, w, h, R, R); c.fill();
                c.fillStyle = g.bg;
                for (let y = 10; y < h - 8; y += 22) { c.beginPath(); c.roundedRect(w / 2 - 2, y, 4, 9, 2, 2); c.fill(); }
            }
        }
    }
    readonly property real rise: riseTw.value

    // top board and bottom: drop in, brackets below
    Repeater {
        model: [0, 1]
        Item {
            required property int modelData
            readonly property real p: Math.max(0, Math.min(1, g.boards * 1.4 - modelData * 0.3))
            readonly property real bounce: Motion.at(Motion.pop, p)
            x: g.ax - g.post - 12; width: g.aw + 2 * g.post + 24; height: 10
            y: (modelData === 0 ? g.ay - 14 : g.ay + g.ah + 4) - (1 - bounce) * 46
            opacity: Math.min(1, p * 3)
            Rectangle { anchors.fill: parent; radius: g.sq ? 0 : 3; antialiasing: true; color: g.card; border.width: 1; border.color: g.line }
            // brackets: small angles below the board at the posts
            Repeater {
                model: 2
                Canvas {
                    required property int index
                    x: index === 0 ? g.post + 4 : parent.width - g.post - 22; y: 10; width: 18; height: 18
                    antialiasing: true
                    Component.onCompleted: requestPaint()
                    onPaint: {
                        const c = getContext("2d"), l = index === 0;
                        c.reset(); c.fillStyle = g.alpha(g.line, 0.9);
                        c.beginPath();
                        if (l) { c.moveTo(0, 0); c.lineTo(18, 0); c.lineTo(0, 18); } else { c.moveTo(0, 0); c.lineTo(18, 0); c.lineTo(18, 18); }
                        c.closePath(); c.fill();
                    }
                }
            }
        }
    }

    // fill-level tag on the left post: a tag on a string, share used
    Item {
        x: g.ax - 6 - g.post / 2 - 1; y: g.ay - 4
        opacity: g.stock
        Rectangle { width: 2; height: 18; color: g.line }
        Rectangle {
            id: tag
            x: -16; y: 18; width: 34; height: 96; radius: g.sq ? 0 : 4; antialiasing: true
            color: g.card; border.width: 1; border.color: g.line
            Rectangle { x: 6; y: 6; width: 22; height: 84; radius: g.sq ? 0 : 2; color: g.alpha(g.line, 0.6) }
            Rectangle {
                x: 6; width: 22; radius: g.sq ? 0 : 2; color: g.acc
                height: 84 * fill.value; y: 90 - height
                Tween { id: fill; follow: Math.max(0, Math.min(1, g.live.used || 0)) * g.stock; ms: 520; curve: Motion.soft }
            }
        }
    }
}
