// Systemwerte fuer die Island-Kacheln, direkt aus /proc und /sys gelesen
// (keine Fremdprogramme). Liest nur, solange active = true ist.
import Quickshell
import Quickshell.Io
import QtQuick

Item {
    id: stats
    property bool active: false
    property int interval: 2000

    property real cpu: 0            // 0..1
    property real ramUsedGb: 0
    property real tempC: NaN
    property real uptimeS: 0
    property int updates: -1        // -1 = unbekannt
    property string netLabel: "Netz"
    property string netValue: "-"

    property var _cpuLast: null

    function fmt1(v) { return v.toFixed(1).replace(".", ","); }

    Timer {
        interval: stats.interval
        running: stats.active
        repeat: true
        triggeredOnStart: true
        onTriggered: {
            procStat.reload(); memInfo.reload(); uptime.reload();
            if (tempFile.path) tempFile.reload();
            netScan.running = true;
        }
    }

    FileView {
        id: procStat
        path: "/proc/stat"
        blockLoading: true
        onLoaded: {
            const f = text().split("\n")[0].trim().split(/\s+/).slice(1).map(Number);
            const idle = f[3] + (f[4] || 0), total = f.reduce((a, b) => a + b, 0);
            if (stats._cpuLast) {
                const dt = total - stats._cpuLast[1], di = idle - stats._cpuLast[0];
                if (dt > 0) stats.cpu = Math.max(0, Math.min(1, 1 - di / dt));
            }
            stats._cpuLast = [idle, total];
        }
    }
    FileView {
        id: memInfo
        path: "/proc/meminfo"
        blockLoading: true
        onLoaded: {
            const m = {};
            for (const l of text().split("\n")) { const p = l.split(/:\s+/); if (p.length > 1) m[p[0]] = parseInt(p[1]); }
            if (m.MemTotal && m.MemAvailable) stats.ramUsedGb = (m.MemTotal - m.MemAvailable) / 1048576;
        }
    }
    FileView {
        id: uptime
        path: "/proc/uptime"
        blockLoading: true
        onLoaded: stats.uptimeS = parseFloat(text())
    }

    // CPU-Temperatur: k10temp (AMD) oder coretemp (Intel), einmal gesucht
    FileView { id: tempFile; blockLoading: true; printErrors: false; onLoaded: stats.tempC = parseInt(text()) / 1000 }
    Process {
        running: true
        command: ["sh", "-c", "for h in /sys/class/hwmon/hwmon*; do n=$(cat $h/name 2>/dev/null); case $n in k10temp|coretemp|zenpower|cpu_thermal) echo $h/temp1_input; exit;; esac; done"]
        stdout: StdioCollector { onStreamFinished: { const p = text.trim(); if (p) tempFile.path = p; } }
    }

    // Netz: WLAN mit Frequenz, sonst LAN mit Geschwindigkeit
    Process {
        id: netScan
        command: ["sh", "-c", "for d in /sys/class/net/*; do n=${d##*/}; [ $n = lo ] && continue; [ \"$(cat $d/operstate 2>/dev/null)\" = up ] || continue; if [ -d $d/wireless ]; then echo wlan; else echo \"lan $(cat $d/speed 2>/dev/null)\"; fi; exit; done; echo aus"]
        stdout: StdioCollector {
            onStreamFinished: {
                const p = text.trim().split(" ");
                if (p[0] === "wlan") { stats.netLabel = "WLAN"; stats.netValue = "an"; }
                else if (p[0] === "lan") { stats.netLabel = "LAN"; const s = parseInt(p[1]); stats.netValue = s >= 1000 ? (s / 1000).toString().replace(".", ",") + " Gbit/s" : (s > 0 ? s + " Mbit/s" : "an"); }
                else { stats.netLabel = "Netz"; stats.netValue = "aus"; }
            }
        }
    }

    // Updates: zaehlt Pakete, die neuer in der lokalen Paketliste stehen
    // (pacman -Qu, ohne Netz). Gibt es pacman nicht, bleibt der Wert leer.
    Timer { interval: 1800000; running: true; repeat: true; triggeredOnStart: true; onTriggered: updScan.running = true }
    Process {
        id: updScan
        command: ["sh", "-c", "command -v pacman >/dev/null || exit 3; pacman -Qu 2>/dev/null | wc -l"]
        stdout: StdioCollector { onStreamFinished: { const v = parseInt(text.trim()); if (!isNaN(v)) stats.updates = v; } }
    }
}
