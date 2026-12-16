// Gruvbox · CPU: a punched tape. The tape unrolls from the tile to both sides and reveals the content.
// The data tracks run on top: every second a column is punched, four holes = total load in 16 steps, and the
// tape jerks on by one column (gliding, not jumping). At the bottom the feed holes the tape runs on.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 6
    readonly property real pitch: 12                 // distance of the columns
    Tween { id: feed; value: 0 }
    Tween { id: ink; value: 0 }
    Component.onCompleted: { feed.to(1, 640 * pace, 0, Motion.soft); ink.to(1, 520 * pace, 320 * pace, Motion.soft); }
    function leave() { ink.to(0, 140 * pace, 0, Motion.soft); feed.to(0, 300 * pace, 80 * pace, Motion.soft); goneAfter(400); }
    // printed as by a teleprinter: line by line, barely any travel
    function part(i) { const v = stagger(ink.value, i, 1.7, 0.22); return [v, 0, (1 - v) * 5, 1]; }

    function lerp(a, b, t) { return a + (b - a) * t; }
    // tape: full height first, then it unrolls sideways
    readonly property real hp: Math.min(1, feed.value * 2.2)
    readonly property real x0: lerp(origin.x, ax, feed.value)
    readonly property real x1: lerp(origin.x + origin.width, ax + aw, feed.value)
    readonly property real y0: lerp(origin.y, ay - 30, hp)
    readonly property real y1: lerp(origin.y + origin.height, ay + ah + 16, hp)
    visible: feed.value > 0.003
    slot.clip: true
    slot.x: x0; slot.y: y0; slot.width: x1 - x0; slot.height: y1 - y0

    // punched columns: total load per second, newest on the right
    property var cols: []
    property real lastLoad: -1
    Connections {
        target: g
        function onLiveChanged() {
            const v = g.live.load;
            if (v === undefined || v === g.lastLoad) return;
            g.lastLoad = v;
            const n = Math.ceil(g.aw / g.pitch) + 2;
            g.cols = g.cols.concat([Math.round(Math.max(0, Math.min(1, v)) * 15)]).slice(-n);
            shiftTw.jump(g.pitch); shiftTw.to(0, 360, 0, Motion.soft);
            tape.requestPaint();
        }
    }
    Tween { id: shiftTw; value: 0 }

    Rectangle {
        x: g.x0; y: g.y0; width: g.x1 - g.x0; height: g.y1 - g.y0
        radius: g.r; antialiasing: true
        color: g.bg
        border.width: 1.5; border.color: g.line
    }
    // tracks and feed holes, clipped to the tape surface
    Item {
        x: g.x0; y: g.y0; width: g.x1 - g.x0; height: g.y1 - g.y0
        clip: true
        Canvas {
            id: tape
            x: g.ax - g.x0 + g.shift; y: g.ay - 30 - g.y0
            width: g.aw; height: 30
            antialiasing: true
            onWidthChanged: requestPaint()
            onPaint: {
                const c = getContext("2d"), w = width, p = g.pitch;
                c.reset();
                // columns from right to left, bit 0 at the bottom
                const n = g.cols.length;
                for (let k = 0; k < n; k++) {
                    const x = w - 18 - (n - 1 - k) * p, v = g.cols[k];
                    if (x < 8) continue;
                    for (let b = 0; b < 4; b++) {
                        const y = 24 - b * 5 - (b >= 2 ? 3 : 0);          // the feed runs between bit 1 and 2
                        c.beginPath(); c.arc(x, y, (v >> b) & 1 ? 2.2 : 0.9, 0, Math.PI * 2);
                        c.fillStyle = (v >> b) & 1 ? g.acc : g.line; c.fill();
                    }
                }
                // Fuehrungsspur
                c.fillStyle = g.alpha(g.dim, 0.55);
                for (let x = 14; x < w - 8; x += p) { c.beginPath(); c.arc(x, 16.5, 1.1, 0, Math.PI * 2); c.fill(); }
            }
        }
        // feed holes of the bottom edge
        Canvas {
            x: g.ax - g.x0; y: g.ay + g.ah - g.y0
            width: g.aw; height: 16
            antialiasing: true
            onWidthChanged: requestPaint()
            onPaint: {
                const c = getContext("2d");
                c.reset();
                c.fillStyle = g.alpha(g.line, 0.9);
                for (let x = 14; x < width - 8; x += g.pitch * 2) { c.beginPath(); c.arc(x, 7, 2.4, 0, Math.PI * 2); c.fill(); }
            }
        }
    }
    readonly property real shift: shiftTw.value
}
