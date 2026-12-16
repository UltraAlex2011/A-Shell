// Minecraft · RAM: a chest. The lid first lies over the whole view and then flips open backwards (it becomes
// narrow in foreshortening and slides over the top edge); the content lies below it as in chest compartments.
// At the lock a bar of pixels shows how full the chest is.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    Tween { id: lidTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Tween { id: fadeTw; value: 0 }
    // the chest fades in, the lid pops open; when leaving it closes, then the chest fades out
    Component.onCompleted: { fadeTw.to(1, 140 * pace, 0, Motion.soft); lidTw.to(1, 620 * pace, 120 * pace, Motion.snap); bodyTw.to(1, 420 * pace, 400 * pace, Motion.soft); }
    function leave() { bodyTw.to(0, 120 * pace, 0, Motion.soft); lidTw.to(0, 240 * pace, 60 * pace, Motion.soft); fadeTw.to(0, 140 * pace, 280 * pace, Motion.soft); goneAfter(430); }
    function px4(v) { return Math.round(v / 4) * 4; }
    function part(i) { const v = stagger(bodyTw.value, i, 2.0, 0.2); return [v, 0, px4((1 - v) * 12), 1]; }
    readonly property real lid: lidTw.value
    opacity: fadeTw.value
    visible: opacity > 0.003

    // chest body: dark planks as the border, iron fittings at the corners
    Rectangle { x: g.ax - 8; y: g.ay - 8; width: g.aw + 16; height: g.ah + 16; color: g.alpha(Qt.darker(g.card, 1.6), 1) }
    Rectangle { x: g.ax; y: g.ay; width: g.aw; height: g.ah; color: g.bg }
    Repeater {
        model: 4
        Rectangle {
            required property int index
            x: (index % 2 ? g.ax + g.aw - 8 : g.ax - 8); y: (index < 2 ? g.ay - 8 : g.ay + g.ah - 8)
            width: 16; height: 16; color: Qt.lighter(g.card, 1.6)
            Rectangle { x: 4; y: 4; width: 8; height: 8; color: Qt.lighter(g.card, 1.15) }
        }
    }

    // lid: from full height to the narrow strip above the top edge
    Canvas {
        id: cover
        z: 2
        readonly property real hFull: g.ah + 16
        readonly property real hOpen: 40
        x: g.ax - 8; width: g.aw + 16
        height: Math.max(hOpen, hFull + (hOpen - hFull) * g.lid)
        y: g.ay - 8 - (g.lid * (hOpen + 4))
        onHeightChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), w = width, h = height;
            c.reset();
            // planks: horizontal boards, the height squashes along
            const rows = Math.max(1, Math.round(h / 24));
            for (let j = 0; j < rows; j++) {
                const y0 = Math.floor(j * h / rows), y1 = Math.floor((j + 1) * h / rows);
                c.fillStyle = j % 2 ? Qt.darker(g.card, 1.25) : Qt.darker(g.card, 1.05);
                c.fillRect(0, y0, w, y1 - y0);
                c.fillStyle = Qt.darker(g.card, 2.0); c.fillRect(0, y1 - 2, w, 2);
            }
            // Eisenkanten
            c.fillStyle = Qt.lighter(g.card, 1.6);
            c.fillRect(0, 0, w, 4); c.fillRect(0, h - 4, w, 4); c.fillRect(0, 0, 4, h); c.fillRect(w - 4, 0, 4, h);
            // lock in the middle of the bottom edge
            c.fillStyle = Qt.lighter(g.card, 1.9); c.fillRect(w / 2 - 12, h - 20, 24, 20);
            c.fillStyle = Qt.darker(g.card, 2.2); c.fillRect(w / 2 - 4, h - 14, 8, 8);
        }
    }
    // fill level at the lock: 10 pixels, as many light up as are used
    Row {
        z: 3
        x: g.ax + g.aw / 2 - 30 + 50; y: cover.y + cover.height - 16
        spacing: 2
        opacity: g.lid
        Repeater {
            model: 10
            Rectangle {
                required property int index
                width: 4; height: 8
                color: index < Math.round((g.live.used || 0) * 10) ? g.acc : Qt.darker(g.card, 1.8)
            }
        }
    }
}
