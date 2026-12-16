// Systemwerte fuer das Dashboard (nur aktiv, solange es offen ist). Liest /proc und /sys
// selbst; nvidia-smi, df, ps und pacman sind optional - fehlen sie, bleibt der Wert leer.
import QtQuick
import Quickshell
import Quickshell.Io

Item {
    id: st
    property bool active: false

    property real cpu: 0
    property var cores: []
    property real ghz: 0
    property real maxGhz: 0
    property string governor: ""
    property int threads: 0
    property string load1: ""
    property string load5: ""
    property int procs: 0
    property real cpuTemp: NaN
    property real ramUsed: 0
    property real ramTotal: 0
    property real cache: 0
    property real swapUsed: 0
    property var fans: [0, 0, 0]
    property real gpu: 0
    property real vram: 0
    property real gpuClk: 0
    property real gpuTemp: NaN
    property real gpuPower: 0
    property real cpuPower: 0
    property real down: 0
    property real up: 0
    property real rd: 0
    property real wr: 0
    property var diskPct: [0, 0]
    property var topProcs: []
    property string kernel: ""
    property string shellName: ""
    property int packages: 0
    property real uptime: 0

    property var _last: ({})
    function _num(v) { return isNaN(v) ? 0 : v; }

    Timer {
        interval: 1000
        running: st.active
        repeat: true
        triggeredOnStart: true
        onTriggered: {
            stat.reload(); mem.reload(); loadF.reload(); cpuinfo.reload(); net.reload(); disk.reload(); upF.reload(); rapl.reload();
            tempF.reload(); fan1.reload(); fan2.reload(); fan3.reload();
            if (!gpuP.running) gpuP.running = true;
            if (!psP.running) psP.running = true;
        }
    }
    Timer {
        interval: 30000
        running: st.active
        repeat: true
        triggeredOnStart: true
        onTriggered: { if (!dfP.running) dfP.running = true; if (!infoP.running) infoP.running = true; }
    }

    function rate(key, value) {
        const now = Date.now(), l = st._last[key];
        st._last[key] = { v: value, t: now };
        if (!l || now <= l.t) return 0;
        return (value - l.v) / ((now - l.t) / 1000);
    }

    FileView {
        id: stat
        path: "/proc/stat"
        onLoaded: {
            const lines = text().split("\n").filter(l => l.startsWith("cpu"));
            const cs = [];
            let total = 0;
            lines.forEach((l, i) => {
                const f = l.trim().split(/\s+/).slice(1).map(Number);
                const idle = f[3] + f[4], all = f.reduce((a, b) => a + b, 0);
                const p = st._last["c" + i];
                st._last["c" + i] = { idle, all };
                const u = p && all > p.all ? 1 - (idle - p.idle) / (all - p.all) : 0;
                if (i === 0) total = u; else cs.push(u);
            });
            st.cpu = total;
            st.cores = cs;
            st.threads = cs.length;
        }
    }
    FileView {
        id: cpuinfo
        path: "/proc/cpuinfo"
        onLoaded: {
            const m = text().match(/cpu MHz\s*:\s*([\d.]+)/g) || [];
            const v = m.map(x => parseFloat(x.split(":")[1]));
            st.ghz = v.length ? v.reduce((a, b) => a + b, 0) / v.length / 1000 : 0;
        }
    }
    FileView { id: maxF; path: "/sys/devices/system/cpu/cpu0/cpufreq/cpuinfo_max_freq"; onLoaded: st.maxGhz = parseInt(text()) / 1e6 }
    FileView { id: govF; path: "/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor"; onLoaded: st.governor = text().trim() }
    FileView {
        id: loadF
        path: "/proc/loadavg"
        onLoaded: { const f = text().split(" "); st.load1 = f[0]; st.load5 = f[1]; st.procs = parseInt(f[3].split("/")[1]) || 0; }
    }
    FileView {
        id: mem
        path: "/proc/meminfo"
        onLoaded: {
            const g = k => { const m = text().match(new RegExp("^" + k + ":\\s+(\\d+)", "m")); return m ? parseInt(m[1]) / 1048576 : 0; };
            st.ramTotal = g("MemTotal");
            st.ramUsed = st.ramTotal - g("MemAvailable");
            st.cache = g("Cached") + g("Buffers");
            st.swapUsed = g("SwapTotal") - g("SwapFree");
        }
    }
    FileView { id: upF; path: "/proc/uptime"; onLoaded: st.uptime = parseFloat(text()) }
    // Temperatur und Luefter: hwmon nach Namen gesucht (k10temp/coretemp, erster Luefter-Chip)
    property string tempPath: ""
    property string fanDir: ""
    Process {
        running: st.active && (!st.tempPath || !st.fanDir)
        command: ["sh", "-c", "for h in /sys/class/hwmon/hwmon*; do n=$(cat $h/name); case $n in k10temp|coretemp|zenpower) echo T $h/temp1_input;; esac; [ -e $h/fan1_input ] && echo F $h; done"]
        stdout: SplitParser {
            onRead: l => { const p = l.split(" "); if (p[0] === "T" && !st.tempPath) st.tempPath = p[1]; if (p[0] === "F" && !st.fanDir) st.fanDir = p[1]; }
        }
    }
    FileView { id: tempF; path: st.tempPath; onLoaded: st.cpuTemp = parseInt(text()) / 1000 }
    FileView { id: fan1; path: st.fanDir ? st.fanDir + "/fan1_input" : ""; onLoaded: { const f = st.fans.slice(); f[0] = parseInt(text()) || 0; st.fans = f; } }
    FileView { id: fan2; path: st.fanDir ? st.fanDir + "/fan2_input" : ""; onLoaded: { const f = st.fans.slice(); f[1] = parseInt(text()) || 0; st.fans = f; } }
    FileView { id: fan3; path: st.fanDir ? st.fanDir + "/fan3_input" : ""; onLoaded: { const f = st.fans.slice(); f[2] = parseInt(text()) || 0; st.fans = f; } }
    FileView { id: rapl; path: "/sys/class/powercap/intel-rapl:0/energy_uj"; onLoaded: { const r = st.rate("rapl", parseInt(text()) / 1e6); if (r > 0 && r < 1000) st.cpuPower = r; } }
    FileView {
        id: net
        path: "/proc/net/dev"
        onLoaded: {
            let rx = 0, tx = 0;
            text().split("\n").slice(2).forEach(l => {
                const m = l.trim().split(/[:\s]+/);
                if (m.length > 9 && m[0] !== "lo" && !m[0].startsWith("veth") && !m[0].startsWith("docker")) { rx += Number(m[1]); tx += Number(m[9]); }
            });
            st.down = Math.max(0, st.rate("rx", rx) / 1e6);
            st.up = Math.max(0, st.rate("tx", tx) / 1e6);
        }
    }
    FileView {
        id: disk
        path: "/proc/diskstats"
        onLoaded: {
            let r = 0, w = 0;
            text().split("\n").forEach(l => {
                const f = l.trim().split(/\s+/);
                if (f.length > 9 && /^(nvme\d+n\d+|sd[a-z]|vd[a-z])$/.test(f[2])) { r += Number(f[5]); w += Number(f[9]); }
            });
            st.rd = Math.max(0, st.rate("rd", r * 512) / 1e6);
            st.wr = Math.max(0, st.rate("wr", w * 512) / 1e6);
        }
    }
    Process {
        id: gpuP
        command: ["sh", "-c", "command -v nvidia-smi >/dev/null && nvidia-smi --query-gpu=utilization.gpu,memory.used,clocks.gr,temperature.gpu,power.draw --format=csv,noheader,nounits"]
        stdout: SplitParser {
            onRead: l => { const f = l.split(",").map(x => parseFloat(x)); st.gpu = st._num(f[0]) / 100; st.vram = st._num(f[1]) / 1024; st.gpuClk = st._num(f[2]); st.gpuTemp = f[3]; st.gpuPower = st._num(f[4]); }
        }
    }
    Process {
        id: psP
        property var rows: []
        command: ["sh", "-c", "ps -eo comm=,pcpu= --sort=-pcpu | head -n 8"]
        stdout: SplitParser { onRead: l => { const m = l.trim().match(/^(.*\S)\s+([\d.]+)$/); if (m) psP.rows.push([m[1], parseFloat(m[2]) / Math.max(1, st.threads)]); } }
        onRunningChanged: if (running) rows = []; else st.topProcs = rows.slice()
    }
    Process {
        id: dfP
        property var rows: []
        command: ["sh", "-c", "df -P / /home 2>/dev/null | tail -n 2 | awk '{print $5}'"]
        stdout: SplitParser { onRead: l => dfP.rows.push(parseInt(l) || 0) }
        onRunningChanged: if (running) rows = []; else st.diskPct = rows.slice()
    }
    Process {
        id: infoP
        command: ["sh", "-c", "uname -r; basename \"$SHELL\"; (\"$SHELL\" --version 2>/dev/null | head -n 1 | grep -oE '[0-9]+\\.[0-9]+' | head -n 1); (pacman -Qq 2>/dev/null | wc -l)"]
        property var rows: []
        stdout: SplitParser { onRead: l => infoP.rows.push(l.trim()) }
        onRunningChanged: if (running) rows = []; else if (rows.length >= 4) { st.kernel = rows[0].split("-")[0]; st.shellName = rows[1] + " " + rows[2]; st.packages = parseInt(rows[3]) || 0; }
    }
}
