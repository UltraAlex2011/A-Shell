// Catppuccin · Processes: a note on the wall. It floats in slightly askew and straightens itself, then
// two striped pieces of tape are pressed onto the top corners. The rows appear as if added by hand:
// one after another, with a little spring.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 18
    Tween { id: noteTw; value: 0 }
    Tween { id: tapeTw; value: 0 }
    Tween { id: rowsTw; value: 0 }
    Component.onCompleted: { noteTw.to(1, 620 * pace, 0, Motion.snap); tapeTw.to(1, 420 * pace, 420 * pace, Motion.pop); rowsTw.to(1, 760 * pace, 300 * pace, Motion.soft); }
    function leave() { rowsTw.to(0, 140 * pace, 0, Motion.soft); tapeTw.to(0, 160 * pace, 0, Motion.soft); noteTw.to(0, 240 * pace, 100 * pace, Motion.soft); goneAfter(360); }
    function part(i) {
        if (i < 100) { const v = stagger(rowsTw.value, i, 2.0, 0.2); return [v, 0, (1 - v) * 6, 1]; }
        const v = stagger(rowsTw.value, i - 100, 2.4, 0.05);
        return [v, 0, 0, 0.9 + 0.1 * Motion.at(Motion.pop, v)];
    }
    readonly property real note: noteTw.value
    visible: note > 0.003

    // note: straightens when arriving; the content only comes once it lies flat
    Rectangle {
        id: paper
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: Qt.tint(g.bg, g.alpha(g.card, 0.35))
        border.width: 1; border.color: g.alpha(g.line, 0.9)
        opacity: Math.min(1, g.note * 2)
        rotation: (1 - g.note) * -2.5
        transform: Translate { y: (1 - g.note) * 30 }
        // lines of the notepad, very delicate
        Repeater {
            model: Math.floor((g.ah - 90) / 27)
            Rectangle {
                required property int index
                x: 24; width: paper.width - 48; height: 1
                y: 96 + index * 27
                color: g.alpha(g.line, 0.35)
            }
        }
    }

    // tape: striped, translucent, at the top corners
    Repeater {
        model: 2
        Item {
            id: tape
            required property int index
            z: 2
            readonly property real p: g.stagger(tapeTw.value, index, 1.6, 0.4)
            width: 130; height: 30
            x: index === 0 ? g.ax - 34 : g.ax + g.aw - 96; y: g.ay - 14
            rotation: index === 0 ? -28 : 28
            scale: 1 + (1 - Math.min(1, p)) * 0.25; opacity: Math.min(1, p * 2) * 0.85
            clip: true
            Rectangle { anchors.fill: parent; color: g.alpha(index === 0 ? g.acc2 : g.acc, 0.38) }
            Row {
                x: -10; spacing: 10
                Repeater { model: 16; Rectangle { width: 6; height: 40; y: -5; rotation: 30; color: g.alpha(g.hi, 0.18) } }
            }
        }
    }
}
