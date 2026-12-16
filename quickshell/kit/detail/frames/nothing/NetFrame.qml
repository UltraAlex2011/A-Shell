// Nothing · Network: Morse code on the side edges. On the left “RECEIVE” runs downwards, on the right “SEND” upwards, as
// fast as the data flows; without traffic the signal fades out. When opening both lines write themselves from
// ihrem Anfang her.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 18
    Tween { id: lineTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 380 * pace, 0, Motion.soft); lineTw.to(1, 700 * pace, 120 * pace, Motion.soft); }
    function leave() { lineTw.to(0, 200 * pace, 0, Motion.soft); bodyTw.to(0, 180 * pace, 80 * pace, Motion.soft); goneAfter(300); }
    // parts come from the side of the line that is closer to them
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.18); return [Math.min(1, v * 1.5), (1 - v) * (i % 2 ? 8 : -8), 0, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.line
    }

    // Morse: Zeichen als Folge von Einheiten (1 = Punkt, 3 = Strich)
    readonly property var code: ({ E: [1], M: [3, 3], P: [1, 3, 3, 1], F: [1, 1, 3, 1], A: [1, 3], N: [3, 1], G: [3, 3, 1], S: [1, 1, 1], D: [3, 1, 1] })
    readonly property real unit: 6
    function pattern(word) {
        const out = []; let pos = 0;
        for (const ch of word) { for (const len of code[ch]) { out.push([pos, len]); pos += len + 1; } pos += 2; }
        return { marks: out, length: (pos + 4) * unit };
    }
    function rate(v) { return Math.min(1, Math.log10(1 + (v || 0) / 1000) / 4); }
    Tween { id: actIn; follow: g.rate(g.live.down) > 0.02 ? 1 : 0; ms: 700; curve: Motion.soft }
    Tween { id: actOut; follow: g.rate(g.live.up) > 0.02 ? 1 : 0; ms: 700; curve: Motion.soft }
    property real offIn: 0
    property real offOut: 0
    FrameAnimation {
        running: !g.calm && lineTw.value > 0.99
        onTriggered: { g.offIn += frameTime * (30 + 220 * g.rate(g.live.down)); g.offOut += frameTime * (30 + 220 * g.rate(g.live.up)); }
    }

    Repeater {
        model: 2
        Canvas {
            id: wire
            required property int index
            readonly property bool inbound: index === 0
            readonly property var pat: g.pattern(inbound ? "EMPFANG" : "SENDEN")
            readonly property real off: inbound ? g.offIn : g.offOut
            readonly property real act: inbound ? actIn.value : actOut.value
            readonly property real p: lineTw.value
            x: inbound ? g.ax - 18 : g.ax + g.aw + 12; y: g.ay + 28
            width: 6; height: g.ah - 56
            antialiasing: true
            onOffChanged: requestPaint()
            onActChanged: requestPaint()
            onPChanged: requestPaint()
            onPaint: {
                const c = getContext("2d"), h = height, shown = h * p, L = pat.length, u = g.unit;
                c.reset();
                // line: delicate line, grows from its start (left from the top, right from the bottom)
                c.fillStyle = g.alpha(g.line, 0.9);
                if (inbound) c.fillRect(2.5, 0, 1, shown); else c.fillRect(2.5, h - shown, 1, shown);
                if (act <= 0.01) return;
                c.fillStyle = g.alpha(inbound ? g.hi : g.acc, act);
                for (let base = -L; base < h + L; base += L)
                    for (const [pos, len] of pat.marks) {
                        let y = base + pos * u + (off % L);
                        if (!inbound) y = h - y - len * u;
                        if (y + len * u < 0 || y > h) continue;
                        if (inbound ? y > shown : y < h - shown) continue;
                        const y0 = Math.max(0, y), y1 = Math.min(h, y + len * u - 2);
                        c.beginPath(); c.roundedRect(0, y0, 6, y1 - y0, 3, 3); c.fill();
                    }
            }
        }
    }
}
