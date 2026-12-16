// Matugen · Network: when opening a Material ripple spreads from the tile across the whole surface
// and fades out. Below the bottom edge sits a connected button group of two segments, receive and send; the
// border between them glides to where the ratio of the two data rates lies.
import QtQuick
import qs.motion
import qs.island as Isl
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 28
    Tween { id: rippleTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Tween { id: groupTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 400 * pace, 0, Motion.soft); rippleTw.to(1, 900 * pace, 0, Motion.soft); groupTw.to(1, 520 * pace, 260 * pace, Motion.pop); }
    function leave() { groupTw.to(0, 180 * pace, 0, Motion.soft); bodyTw.to(0, 200 * pace, 60 * pace, Motion.soft); goneAfter(300); }
    // parts appear when the ripple reaches them: further ahead first
    function part(i) { const v = stagger(bodyTw.value, i, 1.4, 0.16); return [v, 0, 0, 0.98 + 0.02 * v]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
    }
    // segments: fully rounded outside, only slightly inside
    component Seg: Item {
        id: seg
        property bool lead
        property color fill
        property string label
        property color ink
        Rectangle { anchors.fill: parent; radius: sq ? 0 : 14; antialiasing: true; color: seg.fill }
        Rectangle {
            x: seg.lead ? parent.width - 14 : 0; width: 14; height: parent.height; color: seg.fill
            radius: sq ? 0 : 4; antialiasing: true
        }
        Isl.Txt { anchors.centerIn: parent; fam: g.fam; wt: 600; px: 11; color: seg.ink; text: seg.label }
    }

    // ripple: clipped to the round surface, so in the canvas
    Canvas {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        antialiasing: true
        readonly property real p: rippleTw.value
        visible: p > 0 && p < 1
        onPChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), w = width, h = height;
            const cx = Math.max(0, Math.min(w, g.ox - g.ax)), cy = Math.max(0, Math.min(h, g.oy - g.ay));
            const far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
            c.reset();
            c.beginPath(); c.roundedRect(0, 0, w, h, g.r, g.r); c.clip();
            const rr = far * Motion.at(Motion.big, p);
            const gr = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, rr));
            gr.addColorStop(0, g.alpha(g.acc, 0.10 * (1 - p)));
            gr.addColorStop(1, g.alpha(g.acc, 0.16 * (1 - p)));
            c.fillStyle = gr;
            c.beginPath(); c.arc(cx, cy, rr, 0, 2 * Math.PI); c.fill();
        }
    }

    // button group: share of receive by order of magnitude, so small rates stay visible
    readonly property real share: {
        const d = Math.log10(1 + (live.down || 0)), u = Math.log10(1 + (live.up || 0));
        return d + u > 0 ? Math.max(0.2, Math.min(0.8, d / (d + u))) : 0.5;
    }
    Tween { id: splitTw; follow: g.share; ms: 600; curve: Motion.soft }
    Item {
        id: group
        readonly property real full: 420
        x: g.ax + g.aw / 2 - full / 2; y: g.ay + g.ah + 14
        width: full; height: 28
        opacity: Math.min(1, groupTw.value * 2)
        transform: Scale { origin.x: group.full / 2; origin.y: 14; xScale: 0.7 + 0.3 * groupTw.value; yScale: xScale }
        readonly property real cut: (full - 4) * splitTw.value
        Seg { x: 0; width: group.cut; height: 28; lead: true; fill: g.acc; ink: g.bg; label: "Empfang" }
        Seg { x: group.cut + 4; width: group.full - group.cut - 4; height: 28; lead: false; fill: g.alpha(g.acc2, 0.35); ink: g.tx; label: "Senden" }
    }
}
