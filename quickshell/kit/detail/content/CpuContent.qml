// Content of the CPU detail view: values and layout. Frame and motion come from the theme (frames/<theme>/CpuFrame.qml).
// Values: /proc/stat (per core, breakdown, context switches, interrupts, forks), /proc/cpuinfo, cpufreq, /proc/loadavg,
// hwmon (k10temp/coretemp/zenpower), Prozesse (scripts/prozesse.sh).
import Quickshell
import Quickshell.Io
import QtQuick
import qs.motion
import qs.island as Isl
import ".."
import "../fmt.js" as F

Item {
    id: cd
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
    readonly property var live: ({ load: cd.total, cores: cd.cores })   // measurements the frame may use for its motion

    readonly property color acc: pal.acc || "#7dcfff"
    readonly property color tx: pal.tx || "#c0caf5"
    readonly property color hi: pal.hi || "#ffffff"
    readonly property color dim: pal.dim || "#737aa2"
    readonly property color line: pal.line || "#2a2e42"
    readonly property color warn: pal.warn || "#f7768e"
    readonly property color bg: pal.bg || "#0b0c14"

    // ---- Values
    property var cores: []            // Last je Kern 0..1
    property var mhz: []
    property var split: ({ user: 0, nice: 0, system: 0, iowait: 0, irq: 0, steal: 0 })
    property real total: 0
    property var hist: []
    property var rates: ({ ctxt: 0, intr: 0, forks: 0 })
    property string model: ""
    property string cache: ""
    property int physCores: 0
    property var load: ["–", "–", "–"]
    property string running: "–"
    property real uptime: 0
    property var temps: []
    property var _last: ({})
    property string governor: ""
    property string epp: ""
    property string driver: ""
    property real fmin: 0
    // kernel terms in understandable words (unknown ones stay as the kernel calls them)
    readonly property var governors: ({ performance: "maximum performance", powersave: "sparsam", schedutil: "by load", ondemand: "on demand",
                                        conservative: "conservative", userspace: "von Hand" })
    readonly property var epps: ({ performance: "Performance", balance_performance: "prefer performance", default: "Standard",
                                   balance_power: "eher sparsam", power: "sparsam" })
    property real fmax: 0

    Timer {
        interval: 1000 * tick; running: true; repeat: true; triggeredOnStart: true
        onTriggered: { stat.reload(); info.reload(); loadF.reload(); upF.reload(); if (!tempP.running) tempP.running = true; }
    }
    FileView {
        id: stat; path: "/proc/stat"
        onLoaded: {
            const now = Date.now(), L = cd._last, cs = [];
            let ctxt = 0, intr = 0, forks = 0;
            for (const l of text().split("\n")) {
                const f = l.trim().split(/\s+/);
                if (f[0].startsWith("cpu")) {
                    const v = f.slice(1).map(Number), all = v.reduce((a, b) => a + b, 0), p = L[f[0]];
                    L[f[0]] = v.concat([all]);
                    if (!p || all <= p[10]) { if (f[0] !== "cpu") cs.push(0); continue; }
                    const d = all - p[10], g = i => (v[i] - p[i]) / d;
                    const used = 1 - g(3) - g(4);
                    if (f[0] === "cpu") {
                        cd.total = Math.max(0, used);
                        cd.split = { user: g(0), nice: g(1), system: g(2), iowait: g(4), irq: g(5) + g(6), steal: g(7) };
                    } else cs.push(Math.max(0, used));
                } else if (f[0] === "ctxt") ctxt = Number(f[1]);
                else if (f[0] === "intr") intr = Number(f[1]);
                else if (f[0] === "processes") forks = Number(f[1]);
            }
            const pr = L._r, dt = pr ? (now - pr.t) / 1000 : 0;
            if (pr && dt > 0) cd.rates = { ctxt: (ctxt - pr.ctxt) / dt, intr: (intr - pr.intr) / dt, forks: (forks - pr.forks) / dt };
            L._r = { t: now, ctxt: ctxt, intr: intr, forks: forks };
            cd.cores = cs;
            cd.hist = F.push(cd.hist, cd.total, 180);
        }
    }
    FileView {
        id: info; path: "/proc/cpuinfo"
        onLoaded: {
            const t = text();
            cd.mhz = (t.match(/^cpu MHz\s*:\s*[\d.]+/gm) || []).map(x => parseFloat(x.split(":")[1]));
            if (!cd.model) {
                const m = t.match(/^model name\s*:\s*(.+)$/m); cd.model = m ? m[1].replace(/\s+/g, " ").trim() : "";
                const c = t.match(/^cache size\s*:\s*(.+)$/m); cd.cache = c ? c[1].trim() : "";
                const k = t.match(/^cpu cores\s*:\s*(\d+)/m); cd.physCores = k ? Number(k[1]) : 0;
            }
        }
    }
    FileView { id: loadF; path: "/proc/loadavg"; onLoaded: { const f = text().trim().split(" "); cd.load = f.slice(0, 3); cd.running = f[3]; } }
    FileView { id: upF; path: "/proc/uptime"; onLoaded: cd.uptime = parseFloat(text()) }
    FileView { path: "/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor"; onLoaded: cd.governor = text().trim() }
    FileView { path: "/sys/devices/system/cpu/cpu0/cpufreq/energy_performance_preference"; printErrors: false; onLoaded: cd.epp = text().trim() }
    FileView { path: "/sys/devices/system/cpu/cpu0/cpufreq/scaling_driver"; printErrors: false; onLoaded: cd.driver = text().trim() }
    FileView { path: "/sys/devices/system/cpu/cpu0/cpufreq/cpuinfo_min_freq"; printErrors: false; onLoaded: cd.fmin = parseInt(text()) / 1e6 }
    FileView { path: "/sys/devices/system/cpu/cpu0/cpufreq/cpuinfo_max_freq"; printErrors: false; onLoaded: cd.fmax = parseInt(text()) / 1e6 }
    // all sensors of the CPU chip with their names (Tctl, Tccd1 ... or Package, Core n)
    Process {
        id: tempP
        command: ["sh", "-c", "for h in /sys/class/hwmon/hwmon*; do case $(cat $h/name 2>/dev/null) in k10temp|coretemp|zenpower) for t in $h/temp*_input; do l=${t%_input}_label; printf '%s\\t%s\\n' \"$(cat $l 2>/dev/null || basename ${t%_input})\" \"$(cat $t)\"; done;; esac; done"]
        property var rows: []
        stdout: SplitParser { onRead: l => { const f = l.split("\t"); if (f.length === 2) tempP.rows.push([f[0], Number(f[1]) / 1000]); } }
        onRunningChanged: if (running) rows = []; else cd.temps = rows.slice()
    }
    ProcSampler { id: procs; interval: 1500 * tick }
    readonly property var hogs: procs.rows.slice().sort((a, b) => b.cpu - a.cpu).slice(0, 9)

    // ---- Geometrie
    readonly property real ax: area.x
    readonly property real ay: area.y
    readonly property real aw: area.width
    readonly property real ah: area.height

    // ================================================================ Inhalt
    component T: Isl.Txt { fam: cd.fam; wt: Math.max(500, cd.fw); color: cd.tx; px: 14 }
    component Cap: Isl.Txt { fam: cd.fam; wt: 600; color: cd.dim; px: 11.5; ls: 1.2; font.capitalization: Font.AllUppercase }

    Item {
        x: cd.ax + 36; y: cd.ay + 30; width: cd.aw - 72; height: cd.ah - 60
        // ---- Kopf
        Item {
            width: parent.width; height: 70
            opacity: cd.pt(0)[0]; scale: cd.pt(0)[3]; transform: Translate { x: cd.pt(0)[1]; y: cd.pt(0)[2] }
            Cap { text: "Prozessor" }
            T { y: 20; px: 24; wt: Math.max(600, cd.fw); color: cd.hi; text: cd.model || "CPU"; width: parent.width - 260; elide: Text.ElideRight }
            T { y: 52; px: 12.5; color: cd.dim
                text: [cd.physCores ? cd.physCores + " Kerne" : "", cd.cores.length + " Threads", cd.cache ? "Cache " + cd.cache : "", cd.driver ? "Treiber " + cd.driver : "", "running since " + F.dur(cd.uptime)].filter(x => x).join("  ·  ") }
            T { anchors.right: parent.right; y: -6; px: 64; wt: Math.max(600, cd.fw); color: cd.total > 0.85 ? cd.warn : cd.hi; text: F.num(cd.total * 100) }
            T { anchors.right: parent.right; y: 62; px: 12; color: cd.dim; text: "% Gesamtlast" }
        }

        // ---- Column 1: cores
        Item {
            id: coreCol
            y: 100; width: parent.width * 0.30; height: parent.height - 100
            opacity: cd.pt(1)[0]; scale: cd.pt(1)[3]; transform: Translate { x: cd.pt(1)[1]; y: cd.pt(1)[2] }
            Cap { text: "Per thread · load and clock" }
            readonly property int n: Math.max(1, cd.cores.length)
            readonly property real bw: Math.min(44, (width - (n - 1) * 8) / n)
            Repeater {
                model: cd.cores.length
                Item {
                    required property int index
                    readonly property real u: cd.cores[index] || 0
                    x: index * (coreCol.bw + 8); y: 26; width: coreCol.bw; height: 250
                    // track and fill: foot opaque, head rounded
                    Rectangle { y: 0; width: parent.width; height: 200; radius: cd.sq ? 0 : 6; color: Qt.rgba(cd.line.r, cd.line.g, cd.line.b, 0.45); antialiasing: true }
                    Tween { id: uh; follow: parent.u; ms: 420; curve: Motion.soft }
                    Rectangle {
                        y: 200 - height; width: parent.width; height: Math.max(4, 200 * uh.value)
                        radius: cd.sq ? 0 : 6; antialiasing: true
                        color: uh.value > 0.85 ? cd.warn : cd.acc
                        opacity: 0.35 + 0.65 * uh.value
                    }
                    T { y: 208; width: parent.width; horizontalAlignment: Text.AlignHCenter; px: 12; color: cd.hi; text: F.num(uh.value * 100) }
                    T { y: 226; width: parent.width; horizontalAlignment: Text.AlignHCenter; px: 10.5; color: cd.dim; text: cd.mhz[index] ? F.num(cd.mhz[index] / 1000, 1) : "" }
                }
            }
            // breakdown of the total load
            Item {
                y: 300; width: parent.width; height: 120
                Cap { text: "Where the time goes" }
                readonly property var parts: [["Programme", cd.split.user + cd.split.nice, cd.acc], ["System", cd.split.system, cd.pal.acc2 || cd.hi],
                                              ["Waiting for I/O", cd.split.iowait, cd.dim], ["Interrupts", cd.split.irq, cd.warn], ["Gestohlen", cd.split.steal, cd.line]]
                Row {
                    y: 26; width: parent.width; height: 14
                    Repeater {
                        model: parent.parent.parts
                        Rectangle { required property var modelData; height: 14; width: Math.max(0, modelData[1]) * (parent ? parent.width : 0); color: modelData[2]; antialiasing: true }
                    }
                }
                Rectangle { y: 26; width: parent.width; height: 14; color: "transparent"; border.width: 1; border.color: cd.line; radius: cd.sq ? 0 : 3 }
                Flow {
                    y: 52; width: parent.width; spacing: 22
                    Repeater {
                        model: parent.parent.parts
                        Row {
                            required property var modelData
                            spacing: 8
                            Rectangle { width: 10; height: 10; radius: cd.sq ? 0 : 5; color: modelData[2]; anchors.verticalCenter: parent.verticalCenter; antialiasing: true }
                            T { px: 12.5; color: cd.dim; text: modelData[0] }
                            T { px: 12.5; color: cd.hi; text: F.pct(Math.max(0, modelData[1]), 1) }
                        }
                    }
                }
            }
        }

        // ---- Column 2: history of three minutes
        Item {
            x: parent.width * 0.33; y: 100; width: parent.width * 0.35; height: parent.height - 100
            opacity: cd.pt(2)[0]; scale: cd.pt(2)[3]; transform: Translate { x: cd.pt(2)[1]; y: cd.pt(2)[2] }
            Cap { text: "Gesamtlast · letzte " + F.span(180 * cd.tick) }
            Canvas {
                id: graph
                y: 26; width: parent.width; height: 250
                antialiasing: true
                property var h: cd.hist
                onHChanged: requestPaint()
                onPaint: {
                    const c = getContext("2d"), w = width, ht = height, d = h;
                    c.reset();
                    // grid: four levels, very quiet
                    c.strokeStyle = cd.line; c.lineWidth = 1; c.globalAlpha = 0.5;
                    for (let i = 1; i < 4; i++) { const y = Math.round(ht * i / 4) + 0.5; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
                    c.globalAlpha = 1;
                    if (d.length < 2) return;
                    const step = w / 179, x0 = w - (d.length - 1) * step;
                    // step line: every measurement one step (honest, nothing smoothed)
                    c.beginPath(); c.moveTo(x0, ht);
                    for (let i = 0; i < d.length; i++) { const y = ht - d[i] * ht; c.lineTo(x0 + i * step, y); if (i < d.length - 1) c.lineTo(x0 + (i + 1) * step, y); }
                    c.lineTo(w, ht); c.closePath();
                    const g = c.createLinearGradient(0, 0, 0, ht);
                    g.addColorStop(0, Qt.rgba(cd.acc.r, cd.acc.g, cd.acc.b, 0.32)); g.addColorStop(1, Qt.rgba(cd.acc.r, cd.acc.g, cd.acc.b, 0.02));
                    c.fillStyle = g; c.fill();
                    c.beginPath();
                    for (let i = 0; i < d.length; i++) { const y = ht - d[i] * ht; if (i === 0) c.moveTo(x0, y); else c.lineTo(x0 + i * step, y); if (i < d.length - 1) c.lineTo(x0 + (i + 1) * step, y); }
                    c.strokeStyle = cd.acc; c.lineWidth = 1.6; c.stroke();
                }
            }
            T { y: 282; px: 11; color: cd.dim; text: F.ago(180 * cd.tick) }
            T { y: 282; anchors.right: parent.right; px: 11; color: cd.dim; text: "now" }
            T { y: 282; anchors.horizontalCenter: parent.horizontalCenter; px: 11; color: cd.dim
                text: cd.hist.length ? "Spitze " + F.pct(Math.max.apply(null, cd.hist)) + "  ·  Mittel " + F.pct(cd.hist.reduce((a, b) => a + b, 0) / cd.hist.length) : "" }
            // key figures of the core
            Grid {
                id: kv
                y: 316; width: parent.width; columns: 4; columnSpacing: 24; rowSpacing: 14
                readonly property real cw: (width - 3 * columnSpacing) / 4
                component KV: Column { property string k; property string v; spacing: 3; width: kv.cw
                    Cap { text: parent.k; width: parent.width; elide: Text.ElideRight }
                    T { px: 17; color: cd.hi; text: parent.v; width: parent.width; elide: Text.ElideRight } }
                KV { k: "Last 1 / 5 / 15 Min."; v: cd.load.join(" / ").replace(/\./g, ",") }
                KV { k: "Laufend / Gesamt"; v: cd.running.replace("/", " / ") }
                KV { k: "Kontextwechsel/s"; v: F.num(cd.rates.ctxt) }
                KV { k: "Interrupts/s"; v: F.num(cd.rates.intr) }
                KV { k: "Neue Prozesse/s"; v: F.num(cd.rates.forks, 1) }
                KV { k: "Takt min – max"; v: cd.fmax ? F.num(cd.fmin, 2) + " – " + F.num(cd.fmax, 2) + " GHz" : "–" }
                KV { k: "Taktsteuerung"; v: cd.governors[cd.governor] || cd.governor || "–" }
                KV { k: "Ausrichtung"; v: cd.epps[cd.epp] || cd.epp || "–" }
            }
        }

        // ---- Column 3: temperatures and consumers
        Item {
            x: parent.width * 0.71; y: 100; width: parent.width * 0.29; height: parent.height - 100
            opacity: cd.pt(3)[0]; scale: cd.pt(3)[3]; transform: Translate { x: cd.pt(3)[1]; y: cd.pt(3)[2] }
            Cap { text: "Sensors" }
            Column {
                y: 24; width: parent.width; spacing: 6
                Repeater {
                    model: cd.temps
                    Item {
                        required property var modelData
                        width: parent ? parent.width : 0; height: 22
                        T { px: 13; color: cd.tx; text: modelData[0] }
                        T { anchors.right: parent.right; px: 13; color: modelData[1] >= 85 ? cd.warn : cd.hi; text: F.num(modelData[1], 1) + " °C" }
                    }
                }
                T { visible: !cd.temps.length; px: 12.5; color: cd.dim; text: "No sensors found" }
            }
            Cap { y: 150; text: "Who is computing right now" }
            Column {
                y: 174; width: parent.width; spacing: 5
                Repeater {
                    model: cd.hogs
                    Item {
                        required property var modelData
                        width: parent ? parent.width : 0; height: 24
                        Rectangle { y: 20; height: 2; radius: 1; width: Math.min(1, modelData.cpu * 4) * parent.width; color: cd.acc; opacity: 0.55; antialiasing: true }
                        T { px: 13; color: cd.tx; text: modelData.name; width: parent.width - 90; elide: Text.ElideRight }
                        T { anchors.right: parent.right; px: 13; color: cd.hi; text: F.pct(modelData.cpu, 1) }
                    }
                }
            }
        }
    }
}
