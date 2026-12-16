// Nothing · GPU: flash strip and recording dot below the bottom edge. When opening the strip flashes brightly once
// and then sinks to the card's utilization: the more it computes, the brighter it glows. When the card computes,
// a red recording dot with “REC” breathes beside it; when idle only its outline remains.
import QtQuick
import qs.motion
import qs.island as Isl
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 18
    Tween { id: flashTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 300 * pace, 0, Motion.soft); flashTw.to(1, 700 * pace, 60 * pace, Motion.linear); }
    function leave() { flashTw.to(0, 200 * pace, 0, Motion.soft); bodyTw.to(0, 180 * pace, 60 * pace, Motion.soft); goneAfter(280); }
    // flash: the parts are there with the flash, without travel
    function part(i) { const v = stagger(bodyTw.value, i, 1.2, 0.1); return [Math.min(1, v * 2), 0, 0, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.line
    }

    Tween { id: utilTw; follow: Math.max(0, Math.min(1, g.live.util || 0)); ms: 500; curve: Motion.soft }
    readonly property real p: flashTw.value
    // short flash at the start, then the measurement
    readonly property real flash: p < 0.15 ? p / 0.15 : Math.max(0, 1 - (p - 0.15) / 0.5)
    readonly property real level: Math.max(flash, (0.15 + 0.85 * utilTw.value) * Math.min(1, p * 3))
    property real t: 0
    FrameAnimation { running: !g.calm && g.p > 0.99 && utilTw.value > 0.05; onTriggered: g.t += frameTime }

    Item {
        x: g.ax + g.aw / 2 - 130; y: g.ay + g.ah + 14
        width: 260; height: 12
        opacity: Math.min(1, g.p * 4)
        Rectangle {
            x: 70; y: 2; width: 190; height: 8; radius: sq ? 0 : 4; antialiasing: true
            color: g.alpha(g.hi, 0.12)
        }
        Rectangle {
            x: 70; y: 2; width: 190; height: 8; radius: sq ? 0 : 4; antialiasing: true
            color: g.hi; opacity: g.level
        }
        // recording dot: red and breathing when the card works
        Rectangle {
            x: 0; y: 1; width: 10; height: 10; radius: 5; antialiasing: true
            color: g.alpha(g.warn, utilTw.value > 0.05 ? 0.7 + 0.3 * Math.sin(g.t * 2.2) : 0)
            border.width: 1.5; border.color: g.warn
        }
        Isl.Txt { x: 18; anchors.verticalCenter: parent.verticalCenter; fam: g.fam; px: 11; color: g.dim; text: "REC" }
    }
}
