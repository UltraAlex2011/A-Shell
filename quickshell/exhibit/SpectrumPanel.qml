// Field at the top center: spectrum like cava, 22 bars of stacked
// blocks. One block always stays so the row is visible as a base line
// even in silence. Shape and colors follow the theme's style
// (b.style), so there is a soft glow in the color of the peaks (cfg.glow).
import QtQuick
import QtQuick.Effects

Frame {
    id: panel
    title: "cava"
    info: b.fps + " fps"

    readonly property int blocks: 12
    readonly property real barW: Math.round(26 * b.u)
    readonly property real barLeft: pad + Math.round(14 * b.u)
    readonly property real step: (width - 2 * barLeft - barW) / (b.barCount - 1)
    readonly property real baseY: height - pad - Math.round(8 * b.u)
    readonly property real pitch: (baseY - pad - Math.round(8 * b.u)) / blocks
    readonly property real blockH: Math.max(2, Math.round(pitch - Math.max(2, 3 * b.u)))

    // Per style: color gradient from bottom to top (stops), rounding (round: share of the
    // block height), dots instead of blocks (dot), edge (edge), pixel edge with light (bevel),
    // own color for the top block (peak) and the color of the glow (glow)
    readonly property var look: {
        const c = k => b.tone(k, "#808080");
        const base = { stops: [b.faint, b.rampHi], round: 0.2, dot: false, edge: null, bevel: false, peak: null, glow: b.mood };
        const own = {
            tokyonight: { stops: [c("line"), c("acc"), c("acc2")], round: 0.12, glow: c("acc") },
            gruvbox: { stops: [c("acc2"), c("acc"), c("warn")], round: 0, glow: c("acc") },
            nord: { stops: [c("line"), c("acc2"), c("acc")], round: 0.35, peak: c("hi"), glow: c("acc") },
            minecraft: { stops: [c("card"), c("acc")], round: 0, bevel: true, peak: c("acc2"), glow: c("acc") },
            catppuccin: { stops: [c("acc"), c("acc2")], round: 0.5, glow: c("acc2") },
            gothic: { stops: [c("warn"), c("acc2")], round: 0, edge: c("line"), glow: c("acc2") },
            nothing: { stops: [c("dim"), c("hi")], dot: true, peak: c("warn"), glow: c("hi") },
            matugen: { stops: [b.faint, b.mood], round: 0.3 }
        }[b.style] || {};
        return Object.assign(base, own);
    }
    function ramp(f) {
        const s = look.stops, t = Math.max(0, Math.min(1, f)) * (s.length - 1);
        const i = Math.min(s.length - 2, Math.floor(t)), k = t - i, a = s[i], z = s[i + 1];
        return Qt.rgba(a.r + (z.r - a.r) * k, a.g + (z.g - a.g) * k, a.b + (z.b - a.b) * k, 1);
    }
    readonly property real bevelW: Math.max(1, Math.round(2 * b.u))

    Item {
        id: bars
        anchors.fill: parent
        layer.enabled: panel.b.cfg.glow > 0
        layer.effect: MultiEffect {
            shadowEnabled: true
            shadowColor: panel.look.glow
            shadowOpacity: Math.min(1, 0.85 * panel.b.cfg.glow)
            shadowBlur: 1
            blurMax: 32
            shadowScale: 1
            shadowHorizontalOffset: 0
            shadowVerticalOffset: 0
        }

        Repeater {
            model: panel.b.barCount
            Item {
                id: bar
                required property int index
                readonly property int lit: Math.max(1, Math.round((panel.b.bars[index] || 0) * panel.blocks))
                x: Math.round(panel.barLeft + index * panel.step)
                width: panel.barW
                height: panel.height

                Repeater {
                    model: panel.blocks
                    Rectangle {
                        id: block
                        required property int index
                        readonly property real size: panel.look.dot ? Math.min(bar.width, panel.blockH) : 0
                        visible: index < bar.lit
                        x: panel.look.dot ? Math.round((bar.width - size) / 2) : 0
                        width: panel.look.dot ? size : bar.width
                        height: panel.look.dot ? size : panel.blockH
                        radius: panel.look.dot ? size / 2 : panel.look.round > 0 ? Math.max(2, panel.blockH * panel.look.round) : 0
                        antialiasing: true
                        y: Math.round(panel.baseY - (index + 1) * panel.pitch + (panel.pitch - height))
                        color: panel.look.peak && bar.lit > 1 && index === bar.lit - 1
                               ? panel.look.peak : panel.ramp(index / (panel.blocks - 1))
                        border.width: panel.look.edge ? 1 : panel.look.bevel ? panel.bevelW : 0
                        border.color: panel.look.edge || Qt.darker(color, 1.9)

                        // Blockwelt: light on the top edge of the block
                        Rectangle {
                            visible: panel.look.bevel
                            x: panel.bevelW
                            y: panel.bevelW
                            width: parent.width - 2 * panel.bevelW
                            height: panel.bevelW
                            color: Qt.rgba(1, 1, 1, 0.4)
                        }
                    }
                }
            }
        }
    }
}
