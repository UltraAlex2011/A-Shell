// Minecraft · Network: rails above and below the view. The tracks are laid from the tile in both directions,
// then two minecarts roll: on top with a green load to the right = receive, at the bottom with a yellow load to the left =
// send, the faster, the more data. Everything moves on the pixel grid.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    Tween { id: layTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { layTw.to(1, 640 * pace, 0, Motion.soft); bodyTw.to(1, 420 * pace, 280 * pace, Motion.soft); }
    function leave() { bodyTw.to(0, 140 * pace, 0, Motion.soft); layTw.to(0, 260 * pace, 60 * pace, Motion.soft); goneAfter(340); }
    function px4(v) { return Math.round(v / 4) * 4; }
    function part(i) { const v = stagger(bodyTw.value, i, 1.8, 0.16); return [v, px4((1 - v) * 16), 0, 1]; }
    visible: layTw.value > 0.003

    Rectangle { x: g.ax; y: g.ay; width: g.aw; height: g.ah; color: g.bg; opacity: bodyTw.value }

    // laid piece: from the tile center to the left and right
    readonly property real l0: px4(ox + (ax - ox) * layTw.value)
    readonly property real l1: px4(ox + (ax + aw - ox) * layTw.value)
    component Track: Item {
        id: tr
        x: g.l0; width: g.l1 - g.l0; height: 16
        clip: true
        // sleepers every 12 px, two rails
        Repeater {
            model: Math.ceil(g.aw / 12) + 1
            Rectangle {
                required property int index
                x: g.ax - g.l0 + index * 12; y: 2; width: 8; height: 12
                color: Qt.darker(g.card, 1.5)
            }
        }
        Rectangle { y: 3; width: parent.width; height: 2; color: Qt.lighter(g.card, 1.7) }
        Rectangle { y: 11; width: parent.width; height: 2; color: Qt.lighter(g.card, 1.7) }
    }
    Track { y: g.ay - 22 }
    Track { y: g.ay + g.ah + 6 }

    // Loren: Kasten, Ladung, zwei Raeder
    component Cart: Item {
        id: ct
        property color load: g.acc
        width: 32; height: 22
        Rectangle { y: 6; width: 32; height: 12; color: Qt.lighter(g.card, 1.4) }
        Rectangle { x: 4; y: 6; width: 24; height: 8; color: Qt.darker(g.card, 1.6) }
        Rectangle { x: 6; y: 2; width: 20; height: 6; color: ct.load }
        Rectangle { x: 10; y: 2; width: 4; height: 2; color: Qt.lighter(ct.load, 1.4) }
        Rectangle { x: 4; y: 16; width: 6; height: 6; color: Qt.darker(g.card, 2.2) }
        Rectangle { x: 22; y: 16; width: 6; height: 6; color: Qt.darker(g.card, 2.2) }
    }
    property real runIn: 0
    property real runOut: 0
    function speedOf(rate) { return 24 + 120 * Math.log10(1 + (rate || 0) / 4000); }
    FrameAnimation {
        running: !g.calm && layTw.value > 0.99
        onTriggered: { g.runIn += frameTime * g.speedOf(g.live.down); g.runOut += frameTime * g.speedOf(g.live.up); }
    }
    // path on the track; at the ends the minecart fades out and reappears at the other end
    function railX(run, off) { return px4((run + off) % (aw - 32)); }
    function railFade(x) { return Math.max(0, Math.min(1, x / 40, (aw - 32 - x) / 40)); }
    readonly property real cartIn: railX(runIn, aw * 0.3)
    readonly property real cartOut: railX(runOut, aw * 0.6)
    readonly property real carts: Math.max(0, layTw.value * 3 - 2)
    Cart { load: g.acc; x: g.ax + g.cartIn; y: g.ay - 36; opacity: g.carts * g.railFade(g.cartIn) }
    Cart { load: g.acc2; x: g.ax + g.aw - 32 - g.cartOut; y: g.ay + g.ah - 8; opacity: g.carts * g.railFade(g.cartOut) }
}
