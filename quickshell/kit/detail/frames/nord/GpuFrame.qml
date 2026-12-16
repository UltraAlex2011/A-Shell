// Nord · GPU: northern lights. Curtains of light hang above the top edge, opening from left to right; their light
// trails off downwards and the content gently sinks into place with it. The curtains drift very slowly and
// glow brighter the more the card works. Drawn once, moving is only shifting.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 16
    Tween { id: veilTw; value: 0 }
    Tween { id: fallTw; value: 0 }
    Component.onCompleted: { veilTw.to(1, 900 * pace, 0, Motion.soft); fallTw.to(1, 640 * pace, 260 * pace, Motion.soft); }
    function leave() { fallTw.to(0, 160 * pace, 0, Motion.soft); veilTw.to(0, 300 * pace, 60 * pace, Motion.soft); goneAfter(380); }
    function part(i) { const v = stagger(fallTw.value, i, 1.6, 0.2); return [v, 0, -(1 - v) * 16, 1]; }
    readonly property real veil: veilTw.value
    visible: veil > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: Math.min(1, g.veil * 1.6)
        border.width: 1; border.color: g.alpha(g.line, 0.8)
    }

    // curtains: clipped to the view and the strip above it, drawn open from the left
    Item {
        x: g.ax; y: g.ay - 46; width: g.aw * g.veil; height: 46 + g.ah * 0.42
        clip: true
        Tween { id: glow; follow: 0.45 + 0.55 * Math.max(0, Math.min(1, g.live.util || 0)); ms: 900; curve: Motion.soft }
        Canvas {
            id: aurora
            width: g.aw * 1.5; height: parent.height
            x: -((g.drift * 18) % (g.aw * 0.5))
            opacity: glow.value
            antialiasing: true
            onWidthChanged: requestPaint()
            onHeightChanged: requestPaint()
            onPaint: {
                const c = getContext("2d"), w = width, h = height, P = g.aw * 0.5;
                c.reset();
                // bands: curved top edge, light trails off downwards; the pattern repeats every P pixels
                const bands = [[g.acc, 0.20, 26, 0], [g.acc2, 0.16, 40, 1.9], [g.hi, 0.07, 18, 3.3]];
                for (const [col, a, top, ph] of bands) {
                    for (let x = 0; x < w; x += 3) {
                        const k = (x % P) / P * Math.PI * 2;
                        const y0 = top + 14 * Math.sin(k + ph) + 8 * Math.sin(k * 2 + ph * 1.7);
                        const len = 40 + 70 * (0.5 + 0.5 * Math.sin(k * 3 + ph));
                        const gr = c.createLinearGradient(0, y0, 0, y0 + len);
                        gr.addColorStop(0, g.alpha(col, 0));
                        gr.addColorStop(0.15, g.alpha(col, a));
                        gr.addColorStop(1, g.alpha(col, 0));
                        c.fillStyle = gr;
                        c.fillRect(x, y0, 3.2, len);
                    }
                }
            }
        }
    }
    property real drift: 0
    FrameAnimation { running: !g.calm && g.veil > 0.99; onTriggered: g.drift += frameTime }
}
