// Field at the bottom left: all temperatures and fans like "sensors", in two
// columns. Names are made readable from the chips' identifiers; first
// kommt, was am meisten sagt (CPU, Platte, RAM, Luefter, Mainboard).
import QtQuick

Frame {
    id: panel
    title: "sensors"
    info: Math.min(items.length, 2 * perCol) + "/" + items.length

    readonly property var items: {
        const t = b.tick;
        if (!t || !t.sensors) return [];
        const out = [], seen = {};
        let ram = 0;
        for (const s of t.sensors) {
            let name = "", rank = 9;
            if (s.rpm !== undefined) { name = "Lüfter " + s.label; rank = 4; }
            else if (s.chip === "k10temp" || s.chip === "coretemp" || s.chip === "zenpower") {
                name = s.label === "Tctl" || s.label === "Package id 0" ? "CPU" : s.label.replace(/^Tccd/, "CPU-Chiplet ").replace(/^Core /, "Kern ");
                rank = name === "CPU" ? 0 : 1;
            } else if (s.chip === "nvme") { name = "NVMe" + (s.label && s.label !== "Composite" ? " " + s.label : ""); rank = 2; }
            else if (s.chip === "jc42") { name = "RAM " + (++ram); rank = 3; }
            else if (s.chip === "amdgpu") { name = "GPU " + s.label; rank = 1; }
            else {
                // mainboard chips: leave out duplicate identifiers and the CPU copy (TSI)
                if (/TSI|PECI/.test(s.label) || seen[s.chip + s.label]) continue;
                name = "Board " + s.label.replace(/^Thermistor\s*/, "T").replace(/\s*\(curr\)/, "");
                rank = 5;
            }
            seen[s.chip + s.label] = true;
            const fan = s.rpm !== undefined;
            out.push({
                name: name, rank: rank,
                value: fan ? s.rpm + " U/min" : Math.round(s.t) + " °C",
                // Fuellstand: 20..90 °C bzw. 0..2000 U/min
                f: fan ? s.rpm / 2000 : (s.t - 20) / 70,
                warm: !fan && s.t >= 80
            });
        }
        out.sort((a, c) => a.rank - c.rank);
        return out;
    }

    readonly property int perCol: Math.max(1, Math.floor((height - 2 * pad) / b.lh))
    readonly property real colGap: 3 * b.cw
    readonly property real colW: (width - 2 * pad - colGap) / 2
    readonly property int shown: Math.min(items.length, 2 * perCol)

    // two equally wide columns; name left, meter in the middle, value right-aligned
    Repeater {
        model: panel.items.slice(0, panel.shown)
        Item {
            id: row
            required property var modelData
            required property int index
            // columns equally full: with an odd number the left one gets one more
            readonly property int leftN: Math.ceil(panel.shown / 2)
            readonly property int col: index < leftN ? 0 : 1
            readonly property int line: col === 0 ? index : index - leftN
            x: panel.pad + col * (panel.colW + panel.colGap)
            y: Math.round((panel.height - leftN * panel.b.lh) / 2) + line * panel.b.lh
            width: panel.colW
            height: panel.b.lh
            readonly property real nameW: 14 * panel.b.cw
            readonly property real valueW: 9 * panel.b.cw
            readonly property int meterN: Math.max(3, Math.floor((width - nameW - valueW - panel.b.cw) / (panel.b.cw * 0.75)))

            Mono {
                b: panel.b
                width: row.nameW
                color: panel.b.text
                text: row.modelData.name
            }
            // fill level made of boxes like the meters in the btop field
            Row {
                x: row.nameW
                anchors.verticalCenter: parent.verticalCenter
                spacing: Math.max(1, Math.round(panel.b.cw * 0.2))
                Repeater {
                    model: row.meterN
                    Rectangle {
                        required property int index
                        readonly property bool on: index < Math.round(Math.max(0, Math.min(1, row.modelData.f)) * row.meterN)
                        width: Math.round(panel.b.cw * 0.55)
                        height: Math.round(panel.b.lh * 0.42)
                        radius: 1
                        antialiasing: true
                        color: on ? panel.b.shade(index / Math.max(1, row.meterN - 1)) : panel.b.ghost
                    }
                }
            }
            Mono {
                b: panel.b
                anchors.right: parent.right
                width: row.valueW
                horizontalAlignment: Text.AlignRight
                color: row.modelData.warm ? panel.b.ink : panel.b.text
                bold: row.modelData.warm
                text: row.modelData.value
            }
        }
    }
}
