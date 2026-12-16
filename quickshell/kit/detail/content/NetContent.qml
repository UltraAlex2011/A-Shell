// Content of the network detail view: values and layout. Frame and motion come from the theme (frames/<theme>/NetFrame.qml).
// Values: /proc/net/dev per second; interfaces, addresses, route, DNS, connections from scripts/netz.sh.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.motion
import qs.island as Isl
import ".."
import "../fmt.js" as F

Item {
    id: nd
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
    readonly property var live: ({ down: nd.down, up: nd.up })   // measurements the frame may use for its motion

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
    property var ifs: []                 // interfaces from netz.sh, extended by counters
    property var addrs: ({})
    property string gateway: ""
    property string gwDev: ""
    property var dns: []
    property var conns: [0, 0, 0, 0, 0]
    property var counters: ({})          // name -> { rx, tx, rxp, txp, rxe, txe, rxd, txd }
    property real down: 0
    property real up: 0
    property var hist: []                // [runter, hoch] in B/s
    property var _last: null

    Timer { interval: 1000 * tick; running: true; repeat: true; triggeredOnStart: true; onTriggered: dev.reload() }
    Timer { interval: 4000 * tick; running: true; repeat: true; triggeredOnStart: true; onTriggered: if (!np.running) np.running = true }
    FileView {
        id: dev; path: "/proc/net/dev"
        onLoaded: {
            const now = Date.now(), c = {};
            let rx = 0, tx = 0;
            for (const l of text().split("\n").slice(2)) {
                const m = l.match(/^\s*([^:]+):\s*(.*)$/);
                if (!m || m[1] === "lo") continue;
                const f = m[2].trim().split(/\s+/).map(Number);
                c[m[1]] = { rx: f[0], rxp: f[1], rxe: f[2], rxd: f[3], tx: f[8], txp: f[9], txe: f[10], txd: f[11] };
                rx += f[0]; tx += f[8];
            }
            const L = nd._last;
            if (L && now > L.t) {
                const dt = (now - L.t) / 1000;
                nd.down = Math.max(0, (rx - L.rx) / dt); nd.up = Math.max(0, (tx - L.tx) / dt);
                nd.hist = F.push(nd.hist, [nd.down, nd.up], 180);
            }
            nd._last = { t: now, rx: rx, tx: tx };
            nd.counters = c;
        }
    }
    Process {
        id: np
        command: [Quickshell.shellDir + "/scripts/netz.sh"]
        stdout: StdioCollector {
            onStreamFinished: {
                const ifs = [], ad = {}, dns = [];
                for (const l of text.split("\n")) {
                    const f = l.split("\t");
                    if (f[0] === "i") ifs.push({ name: f[1], state: f[2], speed: Number(f[3]), mtu: f[4], mac: f[5], wifi: f[6] === "1" });
                    else if (f[0] === "a") (ad[f[1]] = ad[f[1]] || []).push({ fam: f[2], addr: f[3] });
                    else if (f[0] === "r") { nd.gateway = f[1]; nd.gwDev = f[2]; }
                    else if (f[0] === "d") dns.push(f[1]);
                    else if (f[0] === "c") nd.conns = f.slice(1).map(Number);
                }
                // connected ones first, the one with the default route at the very top
                ifs.sort((a, b) => (b.name === nd.gwDev) - (a.name === nd.gwDev) || (b.state === "up") - (a.state === "up") || a.name.localeCompare(b.name));
                nd.ifs = ifs; nd.addrs = ad; nd.dns = dns;
            }
        }
    }
    readonly property var main: ifs.length ? ifs[0] : null
    function v4(n) { const a = (addrs[n] || []).filter(x => x.fam === "4"); return a.length ? a[0].addr : ""; }

    // ================================================================ Inhalt
    component T: Isl.Txt { fam: nd.fam; wt: Math.max(500, nd.fw); color: nd.tx; px: 14 }
    component Cap: Isl.Txt { fam: nd.fam; wt: 600; color: nd.dim; px: 11.5; ls: 1.2; font.capitalization: Font.AllUppercase }
    // a part of the content; how it arrives is decided by the theme's frame
    component Arrive: Item {
        id: ar
        property real order: 0
        readonly property var s: nd.pt(order)
        opacity: s[0]; scale: s[3]
        transform: Translate { x: ar.s[1]; y: ar.s[2] }
    }

    Item {
        x: nd.ax + 40; y: nd.ay + 28; width: nd.aw - 80; height: nd.ah - 56

        Arrive {
            order: 0; width: parent.width; height: 80
            Cap { text: "Netzwerk" }
            T { y: 20; px: 24; wt: Math.max(600, nd.fw); color: nd.hi
                text: nd.main ? nd.main.name + (nd.main.state === "up" ? "  ·  verbunden" : "  ·  getrennt") + (nd.main.speed > 0 ? "  ·  " + F.num(nd.main.speed) + " Mbit/s" : "") : "Keine Netzwerkkarte gefunden" }
            T { y: 52; px: 12.5; color: nd.dim
                text: [nd.main && nd.v4(nd.main.name) ? "Adresse " + nd.v4(nd.main.name) : "", nd.gateway ? "Router " + nd.gateway : "no router", nd.dns.length ? "DNS " + nd.dns.join(", ") : ""].filter(x => x).join("  ·  ") }
            Row {
                anchors.right: parent.right; y: -6; spacing: 40
                Column {
                    T { anchors.right: parent.right; px: 48; wt: Math.max(600, nd.fw); color: nd.hi; text: F.rate(nd.down).split(" ")[0] }
                    T { anchors.right: parent.right; px: 12; color: nd.acc; text: "↓ " + F.rate(nd.down).split(" ")[1] + " empfangen" }
                }
                Column {
                    T { anchors.right: parent.right; px: 48; wt: Math.max(600, nd.fw); color: nd.hi; text: F.rate(nd.up).split(" ")[0] }
                    T { anchors.right: parent.right; px: 12; color: nd.acc2; text: "↑ " + F.rate(nd.up).split(" ")[1] + " gesendet" }
                }
            }
        }

        // ---- Mirrored history: receive on top, send below, own scale per direction
        Arrive {
            order: 1; y: 104; width: parent.width * 0.48; height: parent.height - 104
            Cap { text: "Letzte " + F.span(180 * nd.tick) }
            readonly property real maxDown: Math.max(1000, ...nd.hist.map(h => h[0]))
            readonly property real maxUp: Math.max(1000, ...nd.hist.map(h => h[1]))
            Canvas {
                id: mg
                y: 24; width: parent.width; height: parent.height - 60
                antialiasing: true
                property var h: nd.hist
                onHChanged: requestPaint()
                onPaint: {
                    const c = getContext("2d"), w = width, mid = Math.round(height * 0.6) + 0.5, d = h;
                    const top = mid - 6, bot = height - mid - 6, md = mg.parent.maxDown, mu = mg.parent.maxUp;
                    c.reset();
                    c.strokeStyle = nd.line; c.lineWidth = 1; c.beginPath(); c.moveTo(0, mid); c.lineTo(w, mid); c.stroke();
                    if (d.length < 2) return;
                    const step = w / 179, x0 = w - (d.length - 1) * step;
                    const area = (k, col, sign, scale, room) => {
                        c.beginPath(); c.moveTo(x0, mid);
                        d.forEach((v, i) => c.lineTo(x0 + i * step, mid - sign * v[k] / scale * room));
                        c.lineTo(x0 + (d.length - 1) * step, mid); c.closePath();
                        c.fillStyle = Qt.rgba(col.r, col.g, col.b, 0.22); c.fill();
                        c.beginPath();
                        d.forEach((v, i) => { const y = mid - sign * v[k] / scale * room; if (i === 0) c.moveTo(x0, y); else c.lineTo(x0 + i * step, y); });
                        c.strokeStyle = col; c.lineWidth = 1.5; c.stroke();
                    };
                    area(0, nd.acc, 1, md, top); area(1, nd.acc2, -1, mu, bot);
                }
            }
            T { y: 24; px: 10.5; color: nd.dim; text: "↓ Spitze " + F.rate(parent.maxDown) }
            T { y: 24 + mg.height - 14; px: 10.5; color: nd.dim; text: "↑ Spitze " + F.rate(parent.maxUp) }
            T { anchors.bottom: parent.bottom; px: 12; color: nd.dim
                text: { let rx = 0, tx = 0; for (const k in nd.counters) { rx += nd.counters[k].rx; tx += nd.counters[k].tx; }
                        return "Since start: " + F.bytes(rx, 1) + " empfangen  ·  " + F.bytes(tx, 1) + " gesendet"; } }
        }

        // ---- Schnittstellen
        Column {
            x: parent.width * 0.52; y: 104; width: parent.width * 0.28; spacing: 18
            Cap { text: "Schnittstellen" }
            Repeater {
                model: nd.ifs
                Arrive {
                    id: card
                    required property var modelData
                    required property int index
                    readonly property var cnt: nd.counters[modelData.name] || ({})
                    order: 2 + index
                    width: parent.width; height: col.height
                    Column {
                        id: col
                        width: parent.width; spacing: 3
                        Row {
                            spacing: 10
                            Rectangle { width: 9; height: 9; radius: nd.sq ? 0 : 4.5; anchors.verticalCenter: parent.verticalCenter; antialiasing: true
                                        color: card.modelData.state === "up" ? nd.acc : "transparent"; border.width: 1.5; border.color: card.modelData.state === "up" ? nd.acc : nd.dim }
                            T { px: 16; color: nd.hi; text: card.modelData.name }
                            T { px: 12.5; color: nd.dim; anchors.verticalCenter: parent.verticalCenter
                                text: (card.modelData.wifi ? "Funk" : "Kabel") + "  ·  " + (card.modelData.state === "up" ? (card.modelData.speed > 0 ? F.num(card.modelData.speed) + " Mbit/s" : "verbunden") : "getrennt") }
                        }
                        T { px: 12.5; color: nd.tx; text: (nd.addrs[card.modelData.name] || []).map(a => a.addr).join("   ") || "no address" }
                        T { px: 12; color: nd.dim; text: "MAC " + card.modelData.mac + "  ·  MTU " + card.modelData.mtu }
                        T { px: 12; color: nd.dim; visible: card.cnt.rx !== undefined
                            text: "↓ " + F.bytes(card.cnt.rx, 1) + " in " + F.num(card.cnt.rxp) + " Paketen  ·  ↑ " + F.bytes(card.cnt.tx, 1) + " in " + F.num(card.cnt.txp) }
                        T { px: 12; visible: card.cnt.rx !== undefined; color: (card.cnt.rxe + card.cnt.txe) > 0 ? nd.warn : nd.dim
                            text: "Error " + F.num(card.cnt.rxe + card.cnt.txe) + "  ·  verworfen " + F.num(card.cnt.rxd + card.cnt.txd) }
                    }
                }
            }
        }

        // ---- Verbindungen
        Arrive {
            order: 3; x: parent.width * 0.83; y: 104; width: parent.width * 0.17; height: 300
            Cap { text: "Verbindungen" }
            Column {
                y: 26; spacing: 16
                Repeater {
                    model: [["Aufgebaut", 0, "TCP, currently exchanging data"], ["Lauschend", 1, "services waiting for requests"], ["Ausklingend", 2, "being closed right now"], ["UDP", 4, "offene Datagramm-Sockets"]]
                    Column {
                        required property var modelData
                        spacing: 1
                        T { px: 28; wt: Math.max(600, nd.fw); color: nd.hi; text: F.num(nd.conns[modelData[1]] || 0) }
                        T { px: 12.5; color: nd.tx; text: modelData[0] }
                        T { px: 11; color: nd.dim; text: modelData[2] }
                    }
                }
            }
        }
    }
}
