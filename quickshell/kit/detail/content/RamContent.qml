// Content of the RAM detail view: values and layout. Frame and motion come from the theme (frames/<theme>/RamFrame.qml).
// Values: /proc/meminfo (everything), /proc/swaps, zram (mm_stat), processes by memory (scripts/prozesse.sh).
import Quickshell
import Quickshell.Io
import QtQuick
import qs.motion
import qs.island as Isl
import ".."
import "../fmt.js" as F

Item {
    id: rd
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
    readonly property var live: ({ used: rd.used / Math.max(1, rd.total), apps: rd.apps / Math.max(1, rd.total), cache: rd.cache / Math.max(1, rd.total),
                                   shmem: rd.shmem / Math.max(1, rd.total), buffers: rd.buffers / Math.max(1, rd.total), free: rd.g("MemFree") / Math.max(1, rd.total) })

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
    property var m: ({})                 // meminfo in Bytes
    property var hist: []                // [benutzt, cache] je Sekunde
    property var swaps: []
    property var zram: null
    function g(k) { return m[k] || 0; }
    readonly property real total: g("MemTotal")
    readonly property real used: total - g("MemAvailable")
    readonly property real apps: g("AnonPages")
    readonly property real shmem: g("Shmem")
    readonly property real cache: Math.max(0, g("Cached") - shmem)
    readonly property real buffers: g("Buffers")
    readonly property real kernel: g("Slab") + g("KernelStack") + g("PageTables")
    readonly property real free: g("MemFree")

    Timer { interval: 1000 * tick; running: true; repeat: true; triggeredOnStart: true; onTriggered: { meminfo.reload(); swapF.reload(); zramF.reload(); } }
    FileView {
        id: meminfo; path: "/proc/meminfo"
        onLoaded: {
            const o = {};
            for (const l of text().split("\n")) { const x = l.match(/^([\w()]+):\s+(\d+)(\s+kB)?/); if (x) o[x[1]] = Number(x[2]) * (x[3] ? 1024 : 1); }
            rd.m = o;
            rd.hist = F.push(rd.hist, [(o.MemTotal - o.MemAvailable) / o.MemTotal, (o.Cached + o.Buffers) / o.MemTotal], 180);
        }
    }
    FileView {
        id: swapF; path: "/proc/swaps"
        onLoaded: rd.swaps = text().split("\n").slice(1).filter(l => l.trim()).map(l => { const f = l.trim().split(/\s+/); return { name: f[0], type: f[1], size: Number(f[2]) * 1024, used: Number(f[3]) * 1024, prio: f[4] }; })
    }
    // zram: original and compressed size (mm_stat: orig compr mem_used ...)
    FileView { id: zramF; path: "/sys/block/zram0/mm_stat"; printErrors: false
               onLoaded: { const f = text().trim().split(/\s+/).map(Number); rd.zram = f.length > 2 ? { orig: f[0], compr: f[1], used: f[2] } : null; } }
    ProcSampler { id: procs; interval: 2000 * tick }
    readonly property var hogs: procs.rows.slice().sort((a, b) => b.rss - a.rss).slice(0, 12)

    // ================================================================ Inhalt
    component T: Isl.Txt { fam: rd.fam; wt: Math.max(500, rd.fw); color: rd.tx; px: 14 }
    component Cap: Isl.Txt { fam: rd.fam; wt: 600; color: rd.dim; px: 11.5; ls: 1.2; font.capitalization: Font.AllUppercase }

    Item {
        x: rd.ax + 36; y: rd.ay + 28; width: rd.aw - 72; height: rd.ah - 64

        // ---- Kopf
        Cap { opacity: rd.pt(0)[0]; scale: rd.pt(0)[3]; transform: Translate { x: rd.pt(0)[1]; y: rd.pt(0)[2] }
            text: "Arbeitsspeicher" }
        T { opacity: rd.pt(0)[0]; scale: rd.pt(0)[3]; transform: Translate { x: rd.pt(0)[1]; y: rd.pt(0)[2] }
            y: 20; px: 24; wt: Math.max(600, rd.fw); color: rd.hi; text: F.bytes(rd.used, 1) + " von " + F.bytes(rd.total, 1) + " belegt" }
        T { opacity: rd.pt(0)[0]; scale: rd.pt(0)[3]; transform: Translate { x: rd.pt(0)[1]; y: rd.pt(0)[2] }
            y: 52; px: 12.5; color: rd.dim; text: "Available " + F.bytes(rd.g("MemAvailable"), 1) + "  ·  completely free " + F.bytes(rd.free, 1) + "  ·  zugesagt " + F.bytes(rd.g("Committed_AS"), 1) + " von " + F.bytes(rd.g("CommitLimit"), 1) }
        T { opacity: rd.pt(0)[0]; scale: rd.pt(0)[3]; transform: Translate { x: rd.pt(0)[1]; y: rd.pt(0)[2] }
            anchors.right: parent.right; y: -6; px: 64; wt: Math.max(600, rd.fw); color: rd.used / Math.max(1, rd.total) > 0.9 ? rd.warn : rd.hi; text: F.num(rd.used / Math.max(1, rd.total) * 100) }
        T { opacity: rd.pt(0)[0]; scale: rd.pt(0)[3]; transform: Translate { x: rd.pt(0)[1]; y: rd.pt(0)[2] }
            anchors.right: parent.right; y: 62; px: 12; color: rd.dim; text: "% belegt" }

        // ---- Composition: one band across the whole width
        readonly property var parts: [["Programme", rd.apps, rd.acc], ["Geteilt", rd.shmem, rd.acc2], ["Kernel", rd.kernel, Qt.rgba(rd.hi.r, rd.hi.g, rd.hi.b, 0.55)],
                                      ["Puffer", rd.buffers, Qt.rgba(rd.acc.r, rd.acc.g, rd.acc.b, 0.45)], ["Dateicache", rd.cache, Qt.rgba(rd.acc.r, rd.acc.g, rd.acc.b, 0.22)],
                                      ["Frei", rd.free, "transparent"]]
        Item {
            opacity: rd.pt(1)[0]; scale: rd.pt(1)[3]; transform: Translate { x: rd.pt(1)[1]; y: rd.pt(1)[2] }
            id: band
            y: 98; width: parent.width; height: 34
            Row {
                anchors.fill: parent
                Repeater {
                    model: band.parent.parts
                    Item {
                        required property var modelData
                        required property int index
                        height: band.height; width: Math.max(0, modelData[1] / Math.max(1, rd.total)) * band.width
                        Rectangle { anchors.fill: parent; anchors.rightMargin: 2; color: modelData[2]; antialiasing: true }
                    }
                }
            }
            Rectangle { anchors.fill: parent; color: "transparent"; border.width: 1; border.color: rd.line }
        }
        Row {
            opacity: rd.pt(1)[0]; scale: rd.pt(1)[3]; transform: Translate { x: rd.pt(1)[1]; y: rd.pt(1)[2] }
            y: 144; spacing: 34
            Repeater {
                model: band.parent.parts
                Column {
                    required property var modelData
                    spacing: 2
                    Row { spacing: 7
                        Rectangle { width: 10; height: 10; anchors.verticalCenter: parent.verticalCenter; color: modelData[2]; border.width: 1; border.color: rd.line; antialiasing: true }
                        Cap { text: modelData[0] } }
                    T { px: 16; color: rd.hi; text: F.bytes(modelData[1], 1) }
                }
            }
        }

        // ---- History: used and cache as soft bands
        Item {
            opacity: rd.pt(2)[0]; scale: rd.pt(2)[3]; transform: Translate { x: rd.pt(2)[1]; y: rd.pt(2)[2] }
            y: 214; width: parent.width * 0.33; height: parent.height - 214
            Cap { text: "Used and cache · last " + F.span(180 * rd.tick) }
            Canvas {
                id: graph
                y: 24; width: parent.width; height: parent.height - 52
                antialiasing: true
                property var h: rd.hist
                onHChanged: requestPaint()
                onPaint: {
                    const c = getContext("2d"), w = width, ht = height, d = h;
                    c.reset();
                    if (d.length < 2) return;
                    const step = w / 179, x0 = w - (d.length - 1) * step;
                    const band = (k, col, a) => {
                        c.beginPath(); c.moveTo(x0, ht);
                        for (let i = 0; i < d.length; i++) {
                            const x = x0 + i * step, y = ht - d[i][k] * ht;
                            if (i === 0) c.lineTo(x, y); else { const px = x0 + (i - 1) * step, py = ht - d[i - 1][k] * ht; c.bezierCurveTo(px + step / 2, py, x - step / 2, y, x, y); }
                        }
                        c.lineTo(w, ht); c.closePath();
                        c.fillStyle = Qt.rgba(col.r, col.g, col.b, a); c.fill();
                    };
                    band(1, rd.acc2, 0.16); band(0, rd.acc, 0.38);
                    // upper limit: hairline at 100 %
                    c.strokeStyle = rd.line; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0.5); c.lineTo(w, 0.5); c.stroke();
                }
            }
            T { anchors.bottom: parent.bottom; px: 11; color: rd.dim; text: F.ago(180 * rd.tick) }
            T { anchors.bottom: parent.bottom; anchors.right: parent.right; px: 11; color: rd.dim; text: "now" }
        }

        // ---- Key figures of the kernel
        Grid {
            opacity: rd.pt(3)[0]; scale: rd.pt(3)[3]; transform: Translate { x: rd.pt(3)[1]; y: rd.pt(3)[2] }
            x: parent.width * 0.36; y: 214; columns: 3; columnSpacing: 36; rowSpacing: 12
            component KV: Column { property string k; property string v; spacing: 2
                Cap { text: parent.k } T { px: 15.5; color: rd.hi; text: parent.v } }
            KV { k: "Aktiv / Inaktiv"; v: F.bytes(rd.g("Active"), 1) + " / " + F.bytes(rd.g("Inactive"), 1) }
            KV { k: "Program data active"; v: F.bytes(rd.g("Active(anon)"), 1) }
            KV { k: "Files active"; v: F.bytes(rd.g("Active(file)"), 1) }
            KV { k: "Mapped files"; v: F.bytes(rd.g("Mapped"), 1) }
            KV { k: "Still to be written"; v: F.bytes(rd.g("Dirty"), 1) + " · " + F.bytes(rd.g("Writeback"), 1) }
            KV { k: "Kernel buffers reclaimable / fixed"; v: F.bytes(rd.g("SReclaimable"), 1) + " / " + F.bytes(rd.g("SUnreclaim"), 1) }
            KV { k: "Kernel-Stacks"; v: F.bytes(rd.g("KernelStack"), 1) }
            KV { k: "Seitentabellen"; v: F.bytes(rd.g("PageTables"), 1) }
            KV { k: "Kernel-Bereiche"; v: F.bytes(rd.g("VmallocUsed"), 1) }
            KV { k: "Auslagerung"; v: F.bytes(rd.g("SwapTotal") - rd.g("SwapFree"), 1) + " von " + F.bytes(rd.g("SwapTotal"), 1) }
            KV { k: "Swap im Cache"; v: F.bytes(rd.g("SwapCached"), 1) }
            KV { k: "Huge pages"; v: rd.g("HugePages_Total") ? rd.g("HugePages_Total") - rd.g("HugePages_Free") + " / " + rd.g("HugePages_Total") : "none" }
            KV { k: "zram"; v: rd.zram ? F.bytes(rd.zram.orig, 1) + " → " + F.bytes(rd.zram.compr, 1) : "–" }
            KV { k: "Zswap"; v: rd.m.Zswap !== undefined ? F.bytes(rd.g("Zswap"), 1) : "–" }
            KV { k: "Auslagerungsorte"; v: rd.swaps.length ? rd.swaps.map(s => s.name.replace("/dev/", "")).join(", ") : "none" }
        }

        // ---- Who uses it: blocks proportional to the memory
        Item {
            opacity: rd.pt(4)[0]; scale: rd.pt(4)[3]; transform: Translate { x: rd.pt(4)[1]; y: rd.pt(4)[2] }
            x: parent.width * 0.72; y: 214; width: parent.width * 0.28; height: parent.height - 214
            Cap { text: "Wer belegt" }
            Column {
                y: 24; width: parent.width; spacing: 4
                Repeater {
                    model: rd.hogs
                    Item {
                        required property var modelData
                        required property int index
                        width: parent.width; height: 26
                        Rectangle {
                            height: parent.height; radius: rd.sq ? 0 : 5; antialiasing: true
                            width: Math.max(4, modelData.rss / Math.max(1, rd.hogs.length ? rd.hogs[0].rss : 1) * parent.width)
                            color: Qt.rgba(rd.acc.r, rd.acc.g, rd.acc.b, 0.10 + 0.14 * (1 - index / 12))
                        }
                        T { x: 10; anchors.verticalCenter: parent.verticalCenter; px: 13; color: rd.tx; text: modelData.name; width: parent.width - 110; elide: Text.ElideRight }
                        T { anchors.right: parent.right; anchors.rightMargin: 8; anchors.verticalCenter: parent.verticalCenter; px: 13; color: rd.hi; text: F.bytes(modelData.rss, 1) }
                    }
                }
            }
        }
    }
}
