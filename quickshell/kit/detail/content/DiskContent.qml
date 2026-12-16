// Content of the storage detail view: values and layout. Frame and motion come from the theme (frames/<theme>/DiskFrame.qml).
// Values: /proc/diskstats per second (rate, operations, utilization, wait time), drives and mount points from
// scripts/laufwerke.sh.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.motion
import qs.island as Isl
import ".."
import "../fmt.js" as F

Item {
    id: kd
    property rect origin
    property rect area
    property var pal: ({})
    property string fam: ""
    property int fw: 500
    property bool sq: false
    property real clock: 0
    property real tick: 1
    property var stage: null                       // the theme's frame (frames/<theme>/), decides the choreography
    function pt(i) { return stage ? stage.part(i) : [1, 0, 0, 1]; }   // [Deckkraft, dx, dy, Massstab] eines Teils
    readonly property var live: ({ rd: kd.totalRd, wr: kd.totalWr, busy: Object.values(kd.rates).reduce((a, d) => Math.max(a, d.busy || 0), 0) })   // measurements the frame may use for its motion

    readonly property color acc: pal.acc || "#7dcfff"
    readonly property color acc2: pal.acc2 || "#bb9af7"
    readonly property color tx: pal.tx || "#c0caf5"
    readonly property color hi: pal.hi || "#ffffff"
    readonly property color dim: pal.dim || "#737aa2"
    readonly property color line: pal.line || "#2a2e42"
    readonly property color warn: pal.warn || "#f7768e"
    readonly property color bg: pal.bg || "#0b0c14"
    readonly property real ax: area.x
    readonly property real ay: area.y
    readonly property real aw: area.width
    readonly property real ah: area.height

    // ---- Values
    property var drives: []              // from laufwerke.sh, extended by rates
    property var mounts: []              // one row per partition, places merged
    property var rates: ({})             // name -> { rd, wr, rio, wio, busy, wait, hist: [[rd, wr]] }
    property var _last: ({})
    property real totalRd: 0
    property real totalWr: 0

    Timer { interval: 1000 * tick; running: true; repeat: true; triggeredOnStart: true; onTriggered: stats.reload() }
    Timer { interval: 5000 * tick; running: true; repeat: true; triggeredOnStart: true; onTriggered: if (!lp.running) lp.running = true }
    FileView {
        id: stats; path: "/proc/diskstats"
        onLoaded: {
            const now = Date.now(), L = kd._last, live = {}, names = kd.drives.map(d => d.name);
            let tr = 0, tw = 0;
            for (const l of text().split("\n")) {
                const f = l.trim().split(/\s+/);
                if (names.indexOf(f[2]) < 0) continue;
                const v = { t: now, r: +f[3], rs: +f[5], rms: +f[6], w: +f[7], ws: +f[9], wms: +f[10], tick: +f[12] }, p = L[f[2]];
                const old = kd.rates[f[2]] || { hist: [] };
                let s = { rd: 0, wr: 0, rio: 0, wio: 0, busy: 0, wait: 0 };
                if (p && now > p.t) {
                    const dt = (now - p.t) / 1000, ios = (v.r - p.r) + (v.w - p.w);
                    s = { rd: (v.rs - p.rs) * 512 / dt, wr: (v.ws - p.ws) * 512 / dt, rio: (v.r - p.r) / dt, wio: (v.w - p.w) / dt,
                          busy: Math.min(1, (v.tick - p.tick) / (now - p.t)), wait: ios > 0 ? ((v.rms - p.rms) + (v.wms - p.wms)) / ios : 0 };
                }
                s.hist = F.push(old.hist, [s.rd, s.wr], 120);
                live[f[2]] = s;
                L[f[2]] = v;
                tr += s.rd; tw += s.wr;
            }
            kd.rates = live; kd.totalRd = tr; kd.totalWr = tw;
        }
    }
    Process {
        id: lp
        command: [Quickshell.shellDir + "/scripts/laufwerke.sh"]
        stdout: StdioCollector {
            onStreamFinished: {
                const dr = [], by = {}, order = [];
                for (const l of text.split("\n")) {
                    const f = l.split("\t");
                    if (f[0] === "b") dr.push({ name: f[1], model: f[2] || f[1], size: Number(f[3]), rot: f[4] === "1", sched: f[5], removable: f[6] === "1", bus: f[7] });
                    else if (f[0] === "m") {
                        if (!by[f[1]]) { by[f[1]] = { part: f[1], disk: f[2], fs: f[3], size: Number(f[4]), used: Number(f[5]), free: Number(f[6]), places: [] }; order.push(f[1]); }
                        by[f[1]].places.push(f[7]);
                    }
                }
                kd.drives = dr;
                kd.mounts = order.map(k => by[k]);
            }
        }
    }
    // kind of drive in words; USB sticks often report as rotating, so the bus comes first
    function kind(d) { return d.bus === "nvme" ? "NVMe-SSD" : (d.bus === "usb" ? "USB-Laufwerk" : (d.rot ? "Festplatte" : "SSD")); }

    // ================================================================ Inhalt
    component T: Isl.Txt { fam: kd.fam; wt: Math.max(500, kd.fw); color: kd.tx; px: 14 }
    component Cap: Isl.Txt { fam: kd.fam; wt: 600; color: kd.dim; px: 11.5; ls: 1.2; font.capitalization: Font.AllUppercase }

    Item {
        x: kd.ax + 40; y: kd.ay + 28; width: kd.aw - 80; height: kd.ah - 56

        Cap { opacity: kd.pt(0)[0]; scale: kd.pt(0)[3]; transform: Translate { x: kd.pt(0)[1]; y: kd.pt(0)[2] }
            text: "Storage" }
        T { opacity: kd.pt(0)[0]; scale: kd.pt(0)[3]; transform: Translate { x: kd.pt(0)[1]; y: kd.pt(0)[2] }
            y: 20; px: 24; wt: Math.max(600, kd.fw); color: kd.hi
            text: kd.drives.length + (kd.drives.length === 1 ? " Laufwerk" : " Laufwerke") + "  ·  " + F.bytes(kd.drives.reduce((a, d) => a + d.size, 0), 1) + " insgesamt" }
        T { opacity: kd.pt(0)[0]; scale: kd.pt(0)[3]; transform: Translate { x: kd.pt(0)[1]; y: kd.pt(0)[2] }
            y: 52; px: 12.5; color: kd.dim; text: "Utilization = share of the time the drive is working  ·  wait time = average duration of an access" }
        Row { opacity: kd.pt(0)[0]; scale: kd.pt(0)[3]; transform: Translate { x: kd.pt(0)[1]; y: kd.pt(0)[2] }
            anchors.right: parent.right; y: -6; spacing: 40
            Column {
                T { anchors.right: parent.right; px: 48; wt: Math.max(600, kd.fw); color: kd.hi; text: F.rate(kd.totalRd).split(" ")[0] }
                T { anchors.right: parent.right; px: 12; color: kd.acc; text: F.rate(kd.totalRd).split(" ")[1] + " gelesen" }
            }
            Column {
                T { anchors.right: parent.right; px: 48; wt: Math.max(600, kd.fw); color: kd.hi; text: F.rate(kd.totalWr).split(" ")[0] }
                T { anchors.right: parent.right; px: 12; color: kd.acc2; text: F.rate(kd.totalWr).split(" ")[1] + " geschrieben" }
            }
        }

        // ---- Laufwerke nebeneinander
        Row {
            opacity: kd.pt(1)[0]; scale: kd.pt(1)[3]; transform: Translate { x: kd.pt(1)[1]; y: kd.pt(1)[2] }
            id: driveRow
            y: 104; width: parent.width; spacing: 40
            readonly property real cw: (width - (Math.max(1, kd.drives.length) - 1) * spacing) / Math.max(1, kd.drives.length)
            Repeater {
                model: kd.drives
                Item {
                    id: dv
                    required property var modelData
                    readonly property var s: kd.rates[modelData.name] || ({ rd: 0, wr: 0, rio: 0, wio: 0, busy: 0, wait: 0, hist: [] })
                    width: Math.min(driveRow.cw, 900); height: 236
                    T { px: 17; color: kd.hi; text: dv.modelData.model; width: parent.width - 120; elide: Text.ElideRight }
                    T { anchors.right: parent.right; px: 17; color: dv.s.busy > 0.85 ? kd.warn : kd.hi; text: F.pct(dv.s.busy) }
                    T { y: 24; px: 12; color: kd.dim; text: [dv.modelData.name, kd.kind(dv.modelData), F.bytes(dv.modelData.size, 0), dv.modelData.sched && dv.modelData.sched !== "none" ? "Planer " + dv.modelData.sched : "no scheduler", dv.modelData.removable ? "wechselbar" : ""].filter(x => x).join("  ·  ") }
                    T { anchors.right: parent.right; y: 24; px: 12; color: kd.dim; text: "ausgelastet" }
                    // utilization as a fine bar
                    Rectangle { y: 46; width: parent.width; height: 4; radius: kd.sq ? 0 : 2; color: Qt.rgba(kd.line.r, kd.line.g, kd.line.b, 0.6); antialiasing: true }
                    Tween { id: bz; follow: dv.s.busy; ms: 500; curve: Motion.soft }
                    Rectangle { y: 46; width: Math.max(4, parent.width * bz.value); height: 4; radius: kd.sq ? 0 : 2; color: bz.value > 0.85 ? kd.warn : kd.acc; antialiasing: true }
                    // read upwards, write downwards
                    Canvas {
                        id: sp
                        y: 62; width: parent.width; height: 110
                        antialiasing: true
                        property var h: dv.s.hist
                        onHChanged: requestPaint()
                        onPaint: {
                            const c = getContext("2d"), w = width, mid = Math.round(height / 2) + 0.5, d = h || [];
                            c.reset();
                            c.strokeStyle = kd.line; c.lineWidth = 1; c.beginPath(); c.moveTo(0, mid); c.lineTo(w, mid); c.stroke();
                            if (d.length < 2) return;
                            const m = Math.max(1e5, ...d.map(x => Math.max(x[0], x[1]))), step = w / 119, x0 = w - (d.length - 1) * step;
                            [[0, kd.acc, 1], [1, kd.acc2, -1]].forEach(o => {
                                c.beginPath(); c.moveTo(x0, mid);
                                d.forEach((v, i) => c.lineTo(x0 + i * step, mid - o[2] * v[o[0]] / m * (mid - 4)));
                                c.lineTo(x0 + (d.length - 1) * step, mid); c.closePath();
                                c.fillStyle = Qt.rgba(o[1].r, o[1].g, o[1].b, 0.5); c.fill();
                            });
                        }
                    }
                    Grid {
                        y: 184; columns: 4; columnSpacing: 30; rowSpacing: 2
                        component KV: Column { property string k; property string v; property color c: kd.hi; spacing: 1
                            Cap { text: parent.k; px: 10.5 } T { px: 14.5; color: parent.c; text: parent.v } }
                        KV { k: "Lesen"; v: F.rate(dv.s.rd); c: kd.acc }
                        KV { k: "Schreiben"; v: F.rate(dv.s.wr); c: kd.acc2 }
                        KV { k: "Zugriffe/s"; v: F.num(dv.s.rio + dv.s.wio) }
                        KV { k: "Wartezeit"; v: F.num(dv.s.wait, dv.s.wait < 10 ? 2 : 0) + " ms" }
                    }
                }
            }
        }

        // ---- Einhaengepunkte
        Item {
            opacity: kd.pt(2)[0]; scale: kd.pt(2)[3]; transform: Translate { x: kd.pt(2)[1]; y: kd.pt(2)[2] }
            y: 372; width: parent.width; height: parent.height - 372
            Cap { text: "Mounted" }
            Column {
                y: 26; width: parent.width; spacing: 12
                Repeater {
                    model: kd.mounts
                    Item {
                        id: mt
                        required property var modelData
                        readonly property real used: modelData.used / Math.max(1, modelData.used + modelData.free)
                        width: parent.width; height: 34
                        T { width: parent.width * 0.32; px: 14; color: kd.hi; text: mt.modelData.places.join("  ·  "); elide: Text.ElideRight }
                        T { x: parent.width * 0.32; width: parent.width * 0.14; px: 12.5; color: kd.dim; text: mt.modelData.part + " · " + mt.modelData.fs }
                        Rectangle { x: parent.width * 0.47; y: 6; width: parent.width * 0.33; height: 8; radius: kd.sq ? 0 : 4; color: Qt.rgba(kd.line.r, kd.line.g, kd.line.b, 0.6); antialiasing: true }
                        Rectangle { x: parent.width * 0.47; y: 6; width: Math.max(8, parent.width * 0.33 * mt.used); height: 8; radius: kd.sq ? 0 : 4; antialiasing: true
                                    color: mt.used > 0.9 ? kd.warn : kd.acc }
                        T { x: parent.width * 0.82; px: 13; color: kd.hi; text: F.bytes(mt.modelData.used, 1) + " von " + F.bytes(mt.modelData.size, 1) }
                        T { anchors.right: parent.right; px: 13; color: mt.used > 0.9 ? kd.warn : kd.tx; text: F.bytes(mt.modelData.free, 1) + " frei" }
                    }
                }
            }
        }
    }
}
