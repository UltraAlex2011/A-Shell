// Field at the bottom left: system profile like fastfetch, keys on the left,
// values next to them. Fixed entries come once, uptime/memory per interval.
import QtQuick

Frame {
    id: panel
    title: "fastfetch"

    function uptime(s) {
        s = Math.floor(s || 0);
        const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
        const parts = [];
        if (d) parts.push(d + (d === 1 ? " Tag" : " days"));
        if (h) parts.push(h + (h === 1 ? " Stunde" : " Stunden"));
        parts.push(m + (m === 1 ? " Minute" : " Minuten"));
        return parts.join(", ");
    }

    // this many lines the field wants (entries + empty line + color row)
    readonly property int wantRows: entries.length + 2
    // the values start at the longest key + 2 so the column lines up
    readonly property real keyW: (entries.reduce((a, e) => Math.max(a, e[0].length), 0) + 2) * b.cw
    readonly property var entries: {
        const i = b.info, t = b.tick;
        const pct = (a, z) => z > 0 ? " (" + Math.round(100 * a / z) + " %)" : "";
        const mem = t ? t.mem : null;
        const disk = t && t.disks[0] ? t.disks[0] : null;
        // by importance; what fits into the field is shown (the color row last)
        const all = [
            ["os", i.os ? i.os + " " + i.arch : "…"],
            ["host", i.host || "…"],
            ["kern", i.kernel ? "Linux " + i.kernel : "…"],
            ["running", t ? uptime(t.uptime) : "…"],
            ["pakete", i.pkgs >= 0 && i.pkgs !== undefined ? i.pkgs + " (pacman)" : "-"],
            ["shell", i.shell || "…"],
            ["wm", "Hyprland (Wayland)"],
            ["bild", Screen.width + "×" + Screen.height + (b.refreshRate > 0 ? " @ " + Math.round(b.refreshRate) + " Hz" : "")],
            ["cpu", i.cpu ? i.cpu + " (" + i.threads + ") @ " + b.de(i.maxGhz, 2) + " GHz" : "…"],
            ["gpu", i.gpu || "…"],
            ["ram", mem ? b.bytes(mem.total - mem.avail) + " / " + b.bytes(mem.total) + pct(mem.total - mem.avail, mem.total) : "…"],
            ["swap", mem ? b.bytes(mem.swapTotal - mem.swapFree) + " / " + b.bytes(mem.swapTotal) + pct(mem.swapTotal - mem.swapFree, mem.swapTotal) : "…"],
            ["platte", disk ? b.bytes(disk.total - disk.free) + " / " + b.bytes(disk.total) + pct(disk.total - disk.free, disk.total) : "…"],
            ["temp", t && t.temp > 0 ? "CPU " + Math.round(t.temp) + " °C" + (t.watts >= 0 ? ", " + Math.round(t.watts) + " W" : "") : "-"],
            ["last", t ? t.load.map(v => b.de(v, 2)).join("  ") : "…"],
            ["tasks", t ? t.tasks + " Prozesse" : "…"],
            ["netz", t ? t.net.if + "  ▼ " + b.bytes(t.net.rx) + "/s  ▲ " + b.bytes(t.net.tx) + "/s" : "…"],
            ["ip", i.ip || "…"]
        ];
        return all;
    }
    readonly property var rows: {
        const all = entries;
        const fit = Math.max(1, Math.floor((height - 2 * pad) / b.lh + 0.01));
        const out = all.slice(0, fit >= all.length + 2 ? all.length : fit);
        if (fit >= all.length + 2) out.push(["", ""], ["", "colors"]);
        return out;
    }

    Column {
        x: panel.pad
        y: Math.max(panel.pad, Math.round((panel.height - panel.rows.length * panel.b.lh) / 2))
        width: panel.width - 2 * x
        Repeater {
            model: panel.rows
            Item {
                required property var modelData
                width: parent.width
                height: panel.b.lh
                Mono {
                    b: panel.b
                    bold: true
                    color: panel.b.ink
                    text: parent.modelData[0]
                }
                Mono {
                    b: panel.b
                    x: panel.keyW
                    width: parent.width - x
                    visible: parent.modelData[1] !== "colors"
                    text: parent.modelData[1]
                }
                // color row like in fastfetch, here in the gray tones of the exhibit wall
                Row {
                    visible: parent.modelData[1] === "colors"
                    x: panel.keyW
                    anchors.verticalCenter: parent.verticalCenter
                    Repeater {
                        model: 8
                        Rectangle {
                            required property int index
                            width: Math.floor((panel.width - 2 * panel.pad - panel.keyW) / 8)
                            height: Math.round(panel.b.lh * 0.7)
                            color: panel.b.shade(index / 7)
                        }
                    }
                }
            }
        }
    }
}
