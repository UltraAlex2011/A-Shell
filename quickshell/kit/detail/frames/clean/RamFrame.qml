// Clean · RAM: a base line below the view, divided like a ruler. Short ticks separate the shares
// of the memory (programs, shared, buffers, file cache, free), the name stands below where there is room. The line
// draws itself from the left when opening; when the usage changes, the ticks glide.
import QtQuick
import qs.motion
import qs.island as Isl
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 14
    Tween { id: lineTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 420 * pace, 0, Motion.soft); lineTw.to(1, 700 * pace, 100 * pace, Motion.soft); }
    function leave() { lineTw.to(0, 200 * pace, 0, Motion.soft); bodyTw.to(0, 200 * pace, 60 * pace, Motion.soft); goneAfter(300); }
    // parts settle onto their base line: a short way down
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.16); return [v, 0, (1 - v) * -6, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
        border.width: 1; border.color: g.line
    }

    readonly property var names: ["Programme", "Gemeinsam", "Puffer", "Dateicache", "Frei"]
    readonly property var shares: [live.apps || 0, live.shmem || 0, live.buffers || 0, live.cache || 0, live.free || 0]
    Item {
        id: rule
        x: g.ax + g.r; y: g.ay + g.ah + 16
        width: g.aw - 2 * g.r; height: 30
        Rectangle { width: rule.width * lineTw.value; height: 1; color: g.line }
        Repeater {
            model: 5
            Item {
                id: seg
                required property int index
                readonly property real from: g.shares.slice(0, index).reduce((a, b) => a + b, 0)
                Tween { id: fromTw; follow: seg.from; ms: 700; curve: Motion.soft }
                Tween { id: wTw; follow: g.shares[seg.index]; ms: 700; curve: Motion.soft }
                x: fromTw.value * rule.width; width: wTw.value * rule.width; height: rule.height
                // visible as soon as the line has reached the tick
                opacity: Math.max(0, Math.min(1, (lineTw.value * rule.width - x) / 40))
                Rectangle { x: 0; y: -4; width: 1; height: 9; color: index === 0 ? g.line : g.hi }
                Isl.Txt {
                    x: 6; y: 8; visible: seg.width > implicitWidth + 16
                    fam: g.fam; px: 10; color: g.dim; text: g.names[seg.index]
                }
            }
        }
        Rectangle { x: rule.width - 1; y: -4; width: 1; height: 9; color: g.line; opacity: lineTw.value > 0.98 ? 1 : 0 }
    }
}
