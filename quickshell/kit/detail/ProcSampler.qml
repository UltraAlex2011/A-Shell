// Process table for detail views (scripts/prozesse.sh), only runs while the view is loaded.
// cpu = share of the whole CPU since the last sample (0..1), rss in bytes.
import Quickshell
import Quickshell.Io
import QtQuick

Item {
    id: ps
    visible: false
    property int interval: 1500
    property var rows: []
    property int cores: 1
    property int count: 0
    property int threads: 0
    property var _prev: ({})
    property real _prevTotal: 0

    Timer { interval: ps.interval; running: true; repeat: true; triggeredOnStart: true; onTriggered: if (!proc.running) proc.running = true }
    Process {
        id: proc
        command: [Quickshell.shellDir + "/scripts/prozesse.sh"]
        stdout: StdioCollector { onStreamFinished: ps.parse(text) }
    }
    function parse(t) {
        const lines = t.split("\n"), out = [], prev = _prev, next = {};
        let total = 0, th = 0;
        for (const l of lines) {
            const f = l.split("\t");
            if (f[0] === "T") { total = Number(f[1]); cores = Math.max(1, Number(f[2])); continue; }
            if (f.length < 8) continue;
            const pid = f[0], ticks = Number(f[3]);
            next[pid] = ticks;
            out.push({ pid: Number(pid), name: f[1], state: f[2], ticks: ticks, threads: Number(f[4]), rss: Number(f[5]) * 1024, start: Number(f[6]), ppid: Number(f[7]), cpu: 0 });
            th += Number(f[4]);
        }
        const dt = total - _prevTotal;
        if (_prevTotal > 0 && dt > 0) for (const r of out) { const p = prev[r.pid]; if (p !== undefined) r.cpu = Math.max(0, (r.ticks - p) / dt); }
        _prev = next; _prevTotal = total;
        threads = th; count = out.length;
        rows = out;
    }
}
