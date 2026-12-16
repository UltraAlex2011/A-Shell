// Tokyo Night · RAM: a memory module of five banks that glide in one after another from the tile's side
// and pull away in the opposite direction when leaving; the content then lifts slightly.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: rd
    // ---- Motion: one spring per bank, content after it
    readonly property int banks: 5
    Tween { id: b0; value: 0 } Tween { id: b1; value: 0 } Tween { id: b2; value: 0 } Tween { id: b3; value: 0 } Tween { id: b4; value: 0 }
    readonly property var bankTw: [b0, b1, b2, b3, b4]
    Tween { id: body; value: 0 }
    property bool out: false
    Component.onCompleted: { for (let i = 0; i < banks; i++) bankTw[i].to(1, 520 * pace, i * 55 * pace, Motion.grow); body.to(1, 420 * pace, 330 * pace, Motion.soft); }
    function leave() {
        out = true;
        body.to(0, 160 * pace, 0 * pace, Motion.soft);
        for (let i = 0; i < banks; i++) bankTw[i].to(0, 240, (banks - 1 - i) * 30, Motion.soft);
        goneAfter(400);
    }

    function part(i) { const v = body.value; return [v, 0, (1 - v) * 18, 1]; }

    // ================================================================ Frame of banks
    readonly property real r: sq ? 0 : 18
    Repeater {
        model: rd.banks
        Item {
            required property int index
            readonly property real p: rd.bankTw[index].value
            readonly property real bh: rd.ah / rd.banks
            x: rd.ax + (1 - p) * rd.side * (rd.out ? -1 : 1) * (rd.aw * 0.18 + index * 24)
            y: rd.ay + index * bh
            width: rd.aw; height: bh + 1
            opacity: Math.min(1, p * 1.6)
            clip: true
            // every bank is a strip of the module: surface, side edges, rounded on top, notch and contacts at the bottom
            Canvas {
                y: -parent.index * parent.bh; width: rd.aw; height: rd.ah + 14
                antialiasing: true
                Component.onCompleted: requestPaint()
                onPaint: {
                    const c = getContext("2d"), w = width, h = rd.ah, r = rd.r, notch = Math.round(w * 0.42);
                    c.reset();
                    const shape = () => {
                        c.beginPath();
                        c.moveTo(0, h); c.lineTo(0, r); c.arcTo(0, 0, r, 0, r); c.lineTo(w - r, 0); c.arcTo(w, 0, w, r, r);
                        c.lineTo(w, h); c.lineTo(notch + 14, h); c.lineTo(notch + 14, h - 12); c.lineTo(notch - 14, h - 12); c.lineTo(notch - 14, h);
                        c.closePath();
                    };
                    shape(); c.fillStyle = rd.bg; c.fill();
                    c.strokeStyle = rd.line; c.lineWidth = 1.5; shape(); c.stroke();
                    // contact pads along the bottom edge (the notch stays free)
                    c.fillStyle = Qt.rgba(rd.acc.r, rd.acc.g, rd.acc.b, 0.28);
                    for (let x = 24; x < w - 30; x += 15) if (Math.abs(x + 4 - notch) > 26) c.fillRect(x, h - 16, 8, 10);
                }
            }
        }
    }
}
