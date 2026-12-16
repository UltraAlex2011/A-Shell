// Field on the right: clock made of big blocks like tty-clock, below it a
// seconds bar and the date. When a digit changes, its blocks flip as a
// wave from the top left: new ones spring up from the center, old ones sink away softly.
// The colon breathes gently instead of blinking. With "motion": false without a spring.
import QtQuick
import qs.motion

Frame {
    id: panel
    title: "tty-clock"
    info: Qt.formatTime(now, "ss") + " s"

    property date now: new Date()
    readonly property int sec: now.getSeconds()
    Timer {
        interval: 1000 - new Date().getMilliseconds()   // snap to the full second
        running: true
        repeat: true
        onTriggered: { panel.now = new Date(); interval = 1000 - panel.now.getMilliseconds() + 5; }
    }

    // Ziffern 3 x 5 Bloecke
    readonly property var font: ({
        "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111",
        "4": "101101111001001", "5": "111100111001111", "6": "111100111101111", "7": "111001001001001",
        "8": "111101111101111", "9": "111101111001111"
    })
    readonly property string hm: Qt.formatTime(now, "HHmm")
    readonly property bool motion: b.cfg.motion
    readonly property real stripH: Math.max(3, Math.round(4 * b.u))
    readonly property real stripGap: Math.round(10 * b.u)
    // 4 digits of 3 blocks each, colon 1, 4 gaps in between = 17 grid units
    readonly property real block: Math.floor(Math.min((width - 2 * pad) / 17 / 1.1,
                                                      (height - 2 * pad - b.lh - 6 - stripH - 2 * stripGap) / 5 / 1.1))
    readonly property real pitch: block * 1.1
    readonly property real contentH: 5 * pitch + stripGap + stripH + stripGap + b.lh

    Row {
        id: digits
        anchors.horizontalCenter: parent.horizontalCenter
        y: Math.round((panel.height - panel.contentH) / 2)
        spacing: panel.pitch
        Repeater {
            model: 5
            Item {
                id: slot
                required property int index
                readonly property bool colon: index === 2
                readonly property string ch: colon ? "" : panel.hm[index < 2 ? index : index - 1]
                width: colon ? panel.pitch : 3 * panel.pitch
                height: 5 * panel.pitch
                Pulse { id: breath; running: slot.colon && panel.b.visible; ms: 1400; from: 0; to: 1 }
                Repeater {
                    model: slot.colon ? 2 : 15
                    Item {
                        id: cell
                        required property int index
                        readonly property int cx: slot.colon ? 0 : index % 3
                        readonly property int cy: slot.colon ? (index === 0 ? 1 : 3) : Math.floor(index / 3)
                        readonly property bool on: slot.colon || (panel.font[slot.ch] || "")[index] === "1"
                        x: cx * panel.pitch
                        y: cy * panel.pitch
                        width: panel.block
                        height: panel.block

                        Tween { id: lit }
                        Component.onCompleted: lit.jump(on ? 1 : 0)
                        // wave: top left first; on comes with a spring, off goes faster
                        onOnChanged: {
                            if (!panel.motion) { lit.jump(on ? 1 : 0); return; }
                            const d = (slot.index * 3 + cx + cy) * 22;
                            if (on) lit.to(1, 420, d, Motion.pop);
                            else lit.to(0, 240, d, Motion.soft);
                        }

                        // empty space stays as a hint
                        Rectangle {
                            anchors.fill: parent
                            radius: Math.max(1, Math.round(panel.block * 0.12))
                            antialiasing: true
                            color: panel.b.ghost
                            opacity: 0.3 * (1 - Math.min(1, lit.value))
                        }
                        Rectangle {
                            anchors.centerIn: parent
                            readonly property real s: Math.max(0, 0.35 + 0.65 * lit.value)
                            width: panel.block * s
                            height: panel.block * s
                            radius: Math.max(1, Math.round(panel.block * 0.12 * s))
                            antialiasing: true
                            opacity: Math.min(1, Math.max(0, lit.value))
                            // bright on top, a bit darker towards the bottom - light from above
                            color: slot.colon ? panel.b.shade(0.45 + 0.55 * breath.value)
                                              : panel.b.shade(1 - 0.45 * cell.cy / 4)
                        }
                    }
                }
            }
        }
    }

    // ---- Seconds bar: 60 ticks, the past ones light up, the current one brightest;
    // at the full minute the row goes out as a wave from the left
    Item {
        id: strip
        x: digits.x
        y: digits.y + digits.height + panel.stripGap
        width: digits.width
        height: panel.stripH
        readonly property real tick: width / 60
        Repeater {
            model: 60
            Rectangle {
                id: tick
                required property int index
                readonly property bool past: index <= panel.sec
                x: Math.round(index * strip.tick + strip.tick * 0.18)
                width: Math.max(1, Math.round(strip.tick * 0.64))
                height: strip.height
                radius: Math.min(width, height) / 2
                antialiasing: true
                Tween { id: glow }
                Component.onCompleted: glow.jump(past ? 1 : 0)
                onPastChanged: {
                    if (!panel.motion) { glow.jump(past ? 1 : 0); return; }
                    if (past) glow.to(1, 380, 0, Motion.soft);
                    else glow.to(0, 260, index * 6, Motion.soft);
                }
                readonly property bool current: index === panel.sec
                color: current ? panel.b.ink : Qt.tint(panel.b.ghost, Qt.rgba(panel.b.mood.r, panel.b.mood.g, panel.b.mood.b, glow.value * 0.85))
                opacity: 0.45 + 0.55 * glow.value
            }
        }
    }

    Mono {
        b: panel.b
        anchors.horizontalCenter: parent.horizontalCenter
        y: strip.y + strip.height + panel.stripGap
        color: panel.b.text
        text: panel.now.toLocaleDateString(Qt.locale("de_DE"), "dddd, d. MMMM yyyy")
    }
}
