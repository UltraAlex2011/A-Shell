// Clean · Processes: column lines. Between the table's columns a hairline drops from the table header to the
// bottom, staggered from left to right, like a grid drawn before filling in. Then the
// rows come, one after another.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 14
    Tween { id: gridTw; value: 0 }
    Tween { id: rowsTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 380 * pace, 0, Motion.soft); gridTw.to(1, 640 * pace, 80 * pace, Motion.soft); rowsTw.to(1, 800 * pace, 360 * pace, Motion.soft); }
    function leave() { rowsTw.to(0, 160 * pace, 0, Motion.soft); gridTw.to(0, 200 * pace, 0, Motion.soft); bodyTw.to(0, 200 * pace, 80 * pace, Motion.soft); goneAfter(300); }
    function part(i) {
        const v = i < 100 ? stagger(bodyTw.value, i, 1.6, 0.16) : stagger(rowsTw.value, i - 100, 2.2, 0.04);
        return [v, 0, 0, 1];
    }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.line
    }

    // column borders from the table; 6 px before every column start is the air between two columns
    readonly property var table: live.table || null
    readonly property var edges: {
        if (!table) return [];
        const out = []; let x = table.x;
        for (let i = 0; i < table.cols.length - 1; i++) { x += table.cols[i] * table.w; out.push(x - 6); }
        return out;
    }
    Repeater {
        model: g.edges.length
        Rectangle {
            required property int index
            readonly property real v: g.stagger(gridTw.value, index, 2.0, 0.14)
            x: g.edges[index]; y: g.table.y; width: 1
            height: (g.table.h - 4) * v
            color: g.alpha(g.line, 0.8)
        }
    }
}
