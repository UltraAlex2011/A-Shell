// Gothic · Processes: a manuscript page. Above the top left corner stands a decorated initial “P” in its
// field; a vine with leaves grows from it down the left edge. The rows appear as if ink were soaking into the
// parchment: one after another, only with opacity, without travel.
import QtQuick
import qs.motion
import qs.island as Isl
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 4
    Tween { id: initTw; value: 0 }
    Tween { id: vineTw; value: 0 }
    Tween { id: inkTw; value: 0 }
    Component.onCompleted: { initTw.to(1, 600 * pace, 0, Motion.soft); vineTw.to(1, 1100 * pace, 300 * pace, Motion.soft); inkTw.to(1, 900 * pace, 260 * pace, Motion.soft); }
    function leave() { inkTw.to(0, 160 * pace, 0, Motion.soft); vineTw.to(0, 240 * pace, 0, Motion.soft); initTw.to(0, 240 * pace, 100 * pace, Motion.soft); goneAfter(360); }
    function part(i) {
        const v = i < 100 ? stagger(inkTw.value, i, 1.6, 0.2) : stagger(inkTw.value, i - 100, 2.0, 0.04);
        return [v * v, 0, 0, 1];
    }
    visible: initTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: initTw.value
        border.width: 1; border.color: g.alpha(g.line, 0.5)
    }

    // initial: field with a double frame, big P
    Item {
        id: initial
        x: g.ax - 4; y: g.ay - 64; width: 56; height: 56
        opacity: initTw.value
        scale: 0.9 + 0.1 * initTw.value
        Rectangle { anchors.fill: parent; color: Qt.tint(g.bg, g.alpha(g.acc2, 0.12)); border.width: 1.5; border.color: g.alpha(g.acc, 0.7) }
        Rectangle { anchors.fill: parent; anchors.margins: 4; color: "transparent"; border.width: 1; border.color: g.alpha(g.acc, 0.35) }
        Isl.Txt { anchors.centerIn: parent; anchors.verticalCenterOffset: 2; fam: g.fam; wt: 700; px: 44; color: g.acc2; text: "P" }
    }

    // vine: curved stem, leaves alternating left and right
    Canvas {
        x: g.ax - 34; y: g.ay - 8; width: 48; height: g.ah + 16
        antialiasing: true
        readonly property real p: vineTw.value
        onPChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), h = height * p, x0 = 30;
            c.reset();
            c.strokeStyle = g.alpha(g.acc, 0.6); c.lineWidth = 1.5; c.lineCap = "round";
            c.beginPath(); c.moveTo(x0, 0);
            for (let y = 4; y <= h; y += 4) c.lineTo(x0 + 7 * Math.sin(y / 38), y);
            c.stroke();
            // leaves: almond shape of two arcs, grow when the stem reaches them
            for (let y = 30, k = 0; y < h; y += 46, k++) {
                const side = k % 2 ? 1 : -1, grow = Math.min(1, (h - y) / 40);
                const bx = x0 + 7 * Math.sin(y / 38), L = 13 * grow;
                c.save(); c.translate(bx, y); c.rotate(side * 0.9 - 0.4);
                c.fillStyle = g.alpha(k % 3 === 0 ? g.acc2 : g.acc, 0.5);
                c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.5, -L * 0.45, L, 0); c.quadraticCurveTo(L * 0.5, L * 0.45, 0, 0); c.fill();
                c.restore();
            }
        }
    }
}
