// Gruvbox · Processes: a time card rack. The board folds down from the top, the time clock at the corner swings in and
// shows the real time; every table row is pushed into its slot from the right like a card.
// The slots on the left edge are the card holders.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 10
    Tween { id: boardTw; value: 0 }
    Tween { id: clockTw; value: 0 }
    Tween { id: cardsTw; value: 0 }
    Component.onCompleted: { boardTw.to(1, 460 * pace, 0, Motion.snap); clockTw.to(1, 620 * pace, 180 * pace, Motion.pop); cardsTw.to(1, 700 * pace, 300 * pace, Motion.soft); }
    function leave() { cardsTw.to(0, 160 * pace, 0, Motion.soft); clockTw.to(0, 200 * pace, 0, Motion.soft); boardTw.to(0, 240 * pace, 100 * pace, Motion.soft); goneAfter(380); }
    function part(i) {
        if (i < 100) { const v = stagger(cardsTw.value, i, 2.2, 0.2); return [v, 0, -(1 - v) * 8, 1]; }
        // rows: into the slot from the right, staggered
        const v = stagger(cardsTw.value, i - 100, 2.6, 0.05);
        return [Math.min(1, v * 3), (1 - Motion.at(Motion.snap, v)) * 140, 0, 1];
    }
    readonly property real board: boardTw.value

    // board: folds down from the top edge (height grows, slight tilt in perspective via the scale)
    Item {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        transformOrigin: Item.Top
        transform: Scale { origin.y: 0; yScale: Math.max(0.001, g.board) }
        opacity: Math.min(1, g.board * 2)
        Rectangle { anchors.fill: parent; radius: g.r; antialiasing: true; color: g.bg; border.width: 1.5; border.color: g.line }
        // card holders: short lips on the left edge at the rows' rhythm
        Repeater {
            model: Math.floor((g.ah - 120) / 27)
            Rectangle {
                required property int index
                x: 8; y: 118 + index * 27; width: 14; height: 3; radius: 1.5
                color: g.alpha(g.line, 0.9)
            }
        }
    }

    // time clock at the top left corner: dial with the real time
    Item {
        id: clk
        x: g.ax - 26; y: g.ay - 30; width: 56; height: 56
        scale: Math.max(0.001, clockTw.value); opacity: Math.min(1, clockTw.value * 2)
        rotation: (1 - clockTw.value) * -40
        property date now: new Date()
        Timer { interval: 1000; repeat: true; running: true; onTriggered: clk.now = new Date() }
        Rectangle { anchors.fill: parent; radius: width / 2; antialiasing: true; color: g.card; border.width: 3; border.color: g.line }
        Repeater {
            model: 12
            Rectangle {
                required property int index
                x: 27; y: 5; width: 2; height: index % 3 ? 3 : 6; color: g.dim
                transform: Rotation { origin.x: 1; origin.y: 23; angle: index * 30 }
            }
        }
        component Hand: Rectangle {
            id: hd
            property real turn: 0
            x: 28 - width / 2; width: 2; radius: 1; antialiasing: true
            y: 28 - height
            transform: Rotation { origin.x: hd.width / 2; origin.y: hd.height; angle: hd.turn }
        }
        Hand { height: 13; color: g.tx; turn: (clk.now.getHours() % 12 + clk.now.getMinutes() / 60) * 30 }
        Hand { height: 19; color: g.tx; turn: clk.now.getMinutes() * 6 }
        Hand { height: 20; width: 1; color: g.acc; turn: clk.now.getSeconds() * 6 }
        Rectangle { x: 25; y: 25; width: 6; height: 6; radius: 3; color: g.acc }
    }
}
