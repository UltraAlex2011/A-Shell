// Content of the GPU detail view: values and layout. Frame and motion come from the theme (frames/<theme>/GpuFrame.qml).
// Values: nvidia-smi (utilization, clocks, memory, power, PCIe, throttle reasons), nvidia-smi pmon (per process).
// Without the NVIDIA tool: amdgpu via sysfs, as far as available; otherwise a clear hint instead of an empty surface.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.motion
import qs.island as Isl
import ".."
import "../fmt.js" as F

Item {
    id: gd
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
    readonly property var live: ({ util: (gd.n("util") || 0) / 100, mem: (gd.n("memUsed") || 0) / Math.max(1, gd.n("memTotal") || 1), temp: gd.n("temp") || 0 })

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
    property var g: ({})
    property bool found: true
    property var hist: []                // [gpu, mem-controller, leistung/limit]
    property var apps: []
    readonly property var fields: ["name", "driver", "pstate", "util", "memutil", "enc", "dec", "memUsed", "memTotal", "memReserved", "clkGr", "clkMem",
                                   "clkSm", "clkVideo", "maxGr", "maxMem", "temp", "fan", "power", "powerLimit", "powerMax", "pcieGen", "pcieWidth",
                                   "pcieGenMax", "pcieWidthMax", "throttle", "vbios", "display"]
    function n(k) { const v = parseFloat(g[k]); return isFinite(v) ? v : NaN; }
    // Drosselgruende (nvidia clocks_throttle_reasons, Bitmaske) in Worten
    readonly property var reasons: {
        const m = parseInt(g.throttle || "0", 16) || 0, out = [];
        const names = [[0x1, "Leerlauf"], [0x2, "Taktvorgabe"], [0x4, "Leistungsgrenze"], [0x8, "Hardware bremst"], [0x10, "Sync-Boost"],
                       [0x20, "Heat (driver)"], [0x40, "Heat (hardware)"], [0x80, "Netzteil bremst"], [0x100, "Anzeigetakt"]];
        for (const x of names) if (m & x[0]) out.push(x[1]);
        return out.length ? out : ["nothing – full power available"];
    }
    readonly property bool throttled: ((parseInt(g.throttle || "0", 16) || 0) & ~0x1) !== 0

    Timer {
        interval: 1000 * tick; running: true; repeat: true; triggeredOnStart: true
        onTriggered: { if (!q.running) q.running = true; }
    }
    Timer { interval: 2500 * tick; running: gd.found; repeat: true; triggeredOnStart: true; onTriggered: if (!pm.running) pm.running = true }
    Process {
        id: q
        command: ["nvidia-smi", "--query-gpu=name,driver_version,pstate,utilization.gpu,utilization.memory,utilization.encoder,utilization.decoder,memory.used,memory.total,memory.reserved,clocks.gr,clocks.mem,clocks.sm,clocks.video,clocks.max.gr,clocks.max.mem,temperature.gpu,fan.speed,power.draw,power.limit,power.max_limit,pcie.link.gen.current,pcie.link.width.current,pcie.link.gen.max,pcie.link.width.max,clocks_throttle_reasons.active,vbios_version,display_active", "--format=csv,noheader,nounits"]
        stdout: StdioCollector {
            onStreamFinished: {
                const f = text.split("\n")[0].split(",").map(x => x.trim());
                if (f.length < gd.fields.length) return;
                const o = {};
                gd.fields.forEach((k, i) => o[k] = f[i]);
                gd.g = o;
                gd.found = true;
                gd.hist = F.push(gd.hist, [gd.n("util") / 100, gd.n("memutil") / 100, gd.n("power") / Math.max(1, gd.n("powerLimit"))], 120);
            }
        }
        onExited: (code) => { if (code !== 0) { gd.found = false; amd.reload(); } }
    }
    // fallback without nvidia-smi: utilization of the first card that reports it
    FileView { id: amd; path: "/sys/class/drm/card0/device/gpu_busy_percent"; printErrors: false
               onLoaded: { gd.g = { name: "Grafikkarte", util: text().trim() }; gd.hist = F.push(gd.hist, [gd.n("util") / 100, 0, 0], 120); } }
    Timer { interval: 1000 * tick; running: !gd.found; repeat: true; onTriggered: amd.reload() }
    // Je Prozess: Rechenanteil, Speicheranteil, belegter Grafikspeicher
    // nvidia-smi shortens program names; the real ones come from /proc
    ProcSampler { id: names; interval: 3000 * tick }
    readonly property var nameOf: { const m = {}; for (const r of names.rows) m[r.pid] = r.name; return m; }
    Process {
        id: pm
        command: ["nvidia-smi", "pmon", "-c", "1", "-s", "um"]
        property var rows: []
        stdout: SplitParser {
            onRead: l => {
                if (l.startsWith("#")) return;
                const f = l.trim().split(/\s+/);
                if (f.length < 11) return;
                const num = x => x === "-" ? 0 : Number(x);
                pm.rows.push({ pid: Number(f[1]), type: ({ C: "Rechnen", G: "Grafik", "C+G": "Beides" })[f[2]] || f[2], sm: num(f[3]), mem: num(f[4]),
                               enc: num(f[5]), dec: num(f[6]), fb: num(f[9]) * 1048576, name: f.slice(11).join(" ") || f[10] });
            }
        }
        onRunningChanged: if (running) rows = []; else gd.apps = rows.slice().sort((a, b) => b.fb - a.fb || b.sm - a.sm)
    }

    // ================================================================ Inhalt
    component T: Isl.Txt { fam: gd.fam; wt: Math.max(500, gd.fw); color: gd.tx; px: 14 }
    component Cap: Isl.Txt { fam: gd.fam; wt: 600; color: gd.dim; px: 11.5; ls: 1.2; font.capitalization: Font.AllUppercase }
    // ring display: track, value as an arc with round ends, number in the middle
    component Ring: Item {
        id: ring
        property real v: 0
        property string label
        property string sub
        property color col: gd.acc
        width: 150; height: 176
        Tween { id: rv; follow: Math.max(0, Math.min(1, isFinite(ring.v) ? ring.v : 0)); ms: 480; curve: Motion.soft }
        Canvas {
            width: 150; height: 150
            antialiasing: true
            property real p: rv.value
            onPChanged: requestPaint()
            onPaint: {
                const c = getContext("2d"), a0 = Math.PI * 0.75, span = Math.PI * 1.5;
                c.reset(); c.lineCap = "round"; c.lineWidth = 9;
                c.strokeStyle = Qt.rgba(gd.line.r, gd.line.g, gd.line.b, 0.6);
                c.beginPath(); c.arc(75, 75, 62, a0, a0 + span); c.stroke();
                if (p > 0.002) { c.strokeStyle = ring.col; c.beginPath(); c.arc(75, 75, 62, a0, a0 + span * p); c.stroke(); }
            }
        }
        T { anchors.horizontalCenter: parent.horizontalCenter; y: 50; px: 34; wt: Math.max(600, gd.fw); color: gd.hi; text: isFinite(ring.v) ? F.num(ring.v * 100) : "–" }
        T { anchors.horizontalCenter: parent.horizontalCenter; y: 92; px: 11; color: gd.dim; text: "%" }
        Cap { anchors.horizontalCenter: parent.horizontalCenter; y: 136; text: ring.label }
        T { anchors.horizontalCenter: parent.horizontalCenter; y: 156; px: 12; color: gd.tx; text: ring.sub }
    }

    Item {
        x: gd.ax + 40; y: gd.ay + 28; width: gd.aw - 80; height: gd.ah - 66

        // ---- Kopf
        Cap { opacity: gd.pt(0)[0]; scale: gd.pt(0)[3]; transform: Translate { x: gd.pt(0)[1]; y: gd.pt(0)[2] }
            text: "Grafikkarte" }
        T { opacity: gd.pt(0)[0]; scale: gd.pt(0)[3]; transform: Translate { x: gd.pt(0)[1]; y: gd.pt(0)[2] }
            y: 20; px: 24; wt: Math.max(600, gd.fw); color: gd.hi; text: gd.g.name || "Grafikkarte" }
        T { opacity: gd.pt(0)[0]; scale: gd.pt(0)[3]; transform: Translate { x: gd.pt(0)[1]; y: gd.pt(0)[2] }
            y: 52; px: 12.5; color: gd.dim
            text: gd.found ? ["Treiber " + (gd.g.driver || "–"), "BIOS " + (gd.g.vbios || "–"), "Energiestufe " + (gd.g.pstate || "–"), gd.g.display === "Enabled" ? "Bildschirm angeschlossen" : "no screen"].join("  ·  ")
                           : "nvidia-smi not found – only the values the kernel reports by itself are shown." }
        T { opacity: gd.pt(0)[0]; scale: gd.pt(0)[3]; transform: Translate { x: gd.pt(0)[1]; y: gd.pt(0)[2] }
            anchors.right: parent.right; y: -6; px: 64; wt: Math.max(600, gd.fw); color: gd.hi; text: isFinite(gd.n("temp")) ? F.num(gd.n("temp")) : "–" }
        T { opacity: gd.pt(0)[0]; scale: gd.pt(0)[3]; transform: Translate { x: gd.pt(0)[1]; y: gd.pt(0)[2] }
            anchors.right: parent.right; y: 62; px: 12; color: gd.dim; text: "°C Kern" + (isFinite(gd.n("fan")) ? "  ·  fan " + F.num(gd.n("fan")) + " %" : "") }

        // ---- Ringe
        Row {
            opacity: gd.pt(1)[0]; scale: gd.pt(1)[3]; transform: Translate { x: gd.pt(1)[1]; y: gd.pt(1)[2] }
            y: 100; spacing: 18
            Ring { v: gd.n("util") / 100; label: "Rechenwerk"; sub: isFinite(gd.n("clkGr")) ? F.num(gd.n("clkGr")) + " MHz" : "" }
            Ring { v: gd.n("memutil") / 100; label: "Speicherbus"; sub: isFinite(gd.n("clkMem")) ? F.num(gd.n("clkMem")) + " MHz" : ""; col: gd.acc2 }
            Ring { v: gd.n("enc") / 100; label: "Encoder"; sub: isFinite(gd.n("clkVideo")) ? F.num(gd.n("clkVideo")) + " MHz" : "" }
            Ring { v: gd.n("dec") / 100; label: "Decoder"; sub: "Video" }
            Ring { v: gd.n("power") / Math.max(1, gd.n("powerLimit")); label: "Performance"; sub: isFinite(gd.n("power")) ? F.num(gd.n("power"), 1) + " / " + F.num(gd.n("powerLimit")) + " W" : ""
                   col: v > 0.92 ? gd.warn : gd.acc }
        }

        // ---- Grafikspeicher als Zellen (je Zelle 256 MiB)
        Item {
            opacity: gd.pt(2)[0]; scale: gd.pt(2)[3]; transform: Translate { x: gd.pt(2)[1]; y: gd.pt(2)[2] }
            x: parent.width * 0.42; y: 100; width: parent.width * 0.27; height: 200
            readonly property int cells: Math.max(1, Math.round(gd.n("memTotal") / 256)) || 1
            readonly property int usedCells: Math.round(gd.n("memUsed") / 256) || 0
            readonly property int resCells: Math.round(gd.n("memReserved") / 256) || 0
            readonly property int cols: Math.ceil(Math.sqrt(cells * 3))
            Cap { text: "Grafikspeicher · je Feld 256 MiB" }
            Grid {
                id: vram
                y: 26; columns: parent.cols; spacing: 4
                Repeater {
                    model: parent.parent.cells
                    Rectangle {
                        required property int index
                        readonly property var host: parent.parent
                        width: Math.floor((vram.parent.width - (vram.columns - 1) * 4) / vram.columns); height: 16
                        radius: gd.sq ? 0 : 3; antialiasing: true
                        color: index < vram.parent.resCells ? gd.dim : (index < vram.parent.resCells + vram.parent.usedCells ? gd.acc : Qt.rgba(gd.line.r, gd.line.g, gd.line.b, 0.55))
                        opacity: index < vram.parent.resCells + vram.parent.usedCells ? 0.9 : 1
                    }
                }
            }
            T { y: 150; px: 16; color: gd.hi; text: isFinite(gd.n("memUsed")) ? F.bytes(gd.n("memUsed") * 1048576, 1) + " von " + F.bytes(gd.n("memTotal") * 1048576, 1) : "–" }
            T { y: 174; px: 12; color: gd.dim; text: isFinite(gd.n("memReserved")) ? "of which " + F.bytes(gd.n("memReserved") * 1048576, 0) + " reserved for the driver" : "" }
        }

        // ---- Kennzahlen
        Grid {
            opacity: gd.pt(3)[0]; scale: gd.pt(3)[3]; transform: Translate { x: gd.pt(3)[1]; y: gd.pt(3)[2] }
            x: parent.width * 0.72; y: 100; columns: 2; columnSpacing: 40; rowSpacing: 12
            component KV: Column { property string k; property string v; spacing: 2
                Cap { text: parent.k } T { px: 15.5; color: gd.hi; text: parent.v } }
            KV { k: "Clock core / max"; v: isFinite(gd.n("clkGr")) ? F.num(gd.n("clkGr")) + " / " + F.num(gd.n("maxGr")) + " MHz" : "–" }
            KV { k: "Clock memory / max"; v: isFinite(gd.n("clkMem")) ? F.num(gd.n("clkMem")) + " / " + F.num(gd.n("maxMem")) + " MHz" : "–" }
            KV { k: "Takt Shader"; v: isFinite(gd.n("clkSm")) ? F.num(gd.n("clkSm")) + " MHz" : "–" }
            KV { k: "Power limit"; v: isFinite(gd.n("powerMax")) ? F.num(gd.n("powerMax")) + " W" : "–" }
            KV { k: "PCIe now"; v: isFinite(gd.n("pcieGen")) ? "Gen " + gd.g.pcieGen + " ×" + gd.g.pcieWidth : "–" }
            KV { k: "PCIe possible"; v: isFinite(gd.n("pcieGenMax")) ? "Gen " + gd.g.pcieGenMax + " ×" + gd.g.pcieWidthMax : "–" }
        }
        Column {
            opacity: gd.pt(3)[0]; scale: gd.pt(3)[3]; transform: Translate { x: gd.pt(3)[1]; y: gd.pt(3)[2] }
            x: parent.width * 0.72; y: 262; spacing: 4
            Cap { text: "Was bremst" }
            T { px: 14; color: gd.throttled ? gd.warn : gd.hi; text: gd.reasons.join(", ") }
        }

        // ---- History: compute, memory bus, power
        Item {
            opacity: gd.pt(4)[0]; scale: gd.pt(4)[3]; transform: Translate { x: gd.pt(4)[1]; y: gd.pt(4)[2] }
            y: 320; width: parent.width * 0.5; height: parent.height - 320
            Cap { text: "Letzte " + F.span(120 * gd.tick) }
            Row {
                anchors.right: parent.right; spacing: 16
                Repeater {
                    model: [["Rechenwerk", gd.acc], ["Speicherbus", gd.acc2], ["Performance", gd.dim]]
                    Row { required property var modelData; spacing: 6
                        Rectangle { width: 14; height: 2; anchors.verticalCenter: parent.verticalCenter; color: modelData[1] }
                        T { px: 11.5; color: gd.dim; text: modelData[0] } }
                }
            }
            Canvas {
                y: 24; width: parent.width; height: parent.height - 24
                antialiasing: true
                property var h: gd.hist
                onHChanged: requestPaint()
                onPaint: {
                    const c = getContext("2d"), w = width, ht = height - 2, d = h;
                    c.reset();
                    c.strokeStyle = gd.line; c.lineWidth = 1;
                    c.beginPath(); c.moveTo(0, ht + 0.5); c.lineTo(w, ht + 0.5); c.stroke();
                    if (d.length < 2) return;
                    const step = w / 119, x0 = w - (d.length - 1) * step;
                    const lineOf = (k, col, width) => {
                        c.beginPath();
                        for (let i = 0; i < d.length; i++) { const v = isFinite(d[i][k]) ? d[i][k] : 0, x = x0 + i * step, y = ht - Math.min(1, v) * ht;
                            if (i === 0) c.moveTo(x, y); else { const pv = isFinite(d[i - 1][k]) ? d[i - 1][k] : 0; c.bezierCurveTo(x - step / 2, ht - Math.min(1, pv) * ht, x - step / 2, y, x, y); } }
                        c.strokeStyle = col; c.lineWidth = width; c.stroke();
                    };
                    lineOf(2, gd.dim, 1.2); lineOf(1, gd.acc2, 1.4); lineOf(0, gd.acc, 1.8);
                }
            }
        }

        // ---- Verbraucher je Prozess
        Item {
            opacity: gd.pt(5)[0]; scale: gd.pt(5)[3]; transform: Translate { x: gd.pt(5)[1]; y: gd.pt(5)[2] }
            x: parent.width * 0.54; y: 320; width: parent.width * 0.46; height: parent.height - 320
            Cap { text: "Who is using the card" }
            Row {
                y: 22; width: parent.width
                Repeater {
                    model: [["Programm", 0.46], ["Art", 0.14], ["Rechnen", 0.13], ["Speicherbus", 0.13], ["Grafikspeicher", 0.14]]
                    Cap { required property var modelData; width: modelData[1] * parent.width; text: modelData[0]; px: 10.5; color: Qt.rgba(gd.dim.r, gd.dim.g, gd.dim.b, 0.8) }
                }
            }
            Column {
                y: 44; width: parent.width; spacing: 3
                Repeater {
                    model: gd.apps.slice(0, Math.floor((parent.parent.height - 44) / 23))
                    Row {
                        required property var modelData
                        width: parent.width; height: 20
                        T { width: 0.46 * parent.width; px: 13; text: gd.nameOf[modelData.pid] || modelData.name; elide: Text.ElideRight }
                        T { width: 0.14 * parent.width; px: 13; color: gd.dim; text: modelData.type }
                        T { width: 0.13 * parent.width; px: 13; color: gd.hi; text: modelData.sm + " %" }
                        T { width: 0.13 * parent.width; px: 13; color: gd.hi; text: modelData.mem + " %" }
                        T { width: 0.14 * parent.width; px: 13; color: gd.hi; text: F.bytes(modelData.fb, 0) }
                    }
                }
                T { visible: !gd.apps.length; px: 13; color: gd.dim; text: gd.found ? "No program is using the card right now." : "Without nvidia-smi no list per program." }
            }
        }
    }
}
