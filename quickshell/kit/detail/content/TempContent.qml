// Content of the temperature detail view: values and layout. Frame and motion come from the theme (frames/<theme>/TempFrame.qml).
// Values: all hwmon sensors and the NVIDIA card (scripts/fuehler.sh), per sensor the low and high since
// opening, per component the hottest value as a history.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.motion
import qs.island as Isl
import ".."
import "../fmt.js" as F

Item {
    id: td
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
    readonly property var live: ({ temp: td.hottest })   // measurements the frame may use for its motion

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
    // components with understandable names; unknown ones keep their kernel name
    readonly property var chipNames: ({ k10temp: "Prozessor", coretemp: "Prozessor", zenpower: "Prozessor", nvidia: "Grafikkarte", amdgpu: "Grafikkarte",
                                        nvme: "SSD", jc42: "Arbeitsspeicher", spd5118: "Arbeitsspeicher", acpitz: "Mainboard (ACPI)", iwlwifi_1: "WLAN",
                                        drivetemp: "Festplatte" })
    function chipName(c) { if (chipNames[c]) return chipNames[c]; if (/^nct|^it87|^asus|^gigabyte/.test(c)) return "Mainboard"; return c; }
    property var groups: []              // [{ name, sensors: [{ key, label, v, max, crit, lo, hi }] }]
    property var seen: ({})              // key -> [low, high] since opening
    property var hist: ({})              // group -> history of the hottest value
    property real hottest: 0

    Timer { interval: 1500 * tick; running: true; repeat: true; triggeredOnStart: true; onTriggered: if (!fp.running) fp.running = true }
    Process {
        id: fp
        command: [Quickshell.shellDir + "/scripts/fuehler.sh"]
        stdout: StdioCollector { onStreamFinished: td.parse(text) }
    }
    function parse(t) {
        const by = {}, order = [], seen = td.seen, cnt = {};
        let hot = 0;
        for (const l of t.split("\n")) {
            const f = l.split("\t");
            if (f[0] !== "t" || f.length < 7) continue;
            const v = Number(f[4]) / 1000;
            if (!isFinite(v) || v <= 0 || v > 150) continue;          // disconnected sensors report 0 or nonsense
            const g = chipName(f[1]);
            if (!by[g]) { by[g] = []; order.push(g); }
            cnt[f[1]] = (cnt[f[1]] || 0) + 1;
            const key = f[1] + "/" + f[2] + "/" + cnt[f[1]];
            const s = seen[key] || [v, v];
            seen[key] = [Math.min(s[0], v), Math.max(s[1], v)];
            const max = Number(f[5]) / 1000, crit = Number(f[6]) / 1000;
            by[g].push({ key: key, label: f[3] || (by[g].length + 1 + ". Sensor"), v: v, max: max > 0 ? max : 0, crit: crit > 0 ? crit : 0,
                         lo: seen[key][0], hi: seen[key][1] });
            hot = Math.max(hot, v);
        }
        td.seen = seen;
        const h = Object.assign({}, td.hist);
        td.groups = order.map(g => { h[g] = F.push(h[g], Math.max.apply(null, by[g].map(s => s.v)), 120); return { name: g, sensors: by[g] }; });
        td.hist = h;
        td.hottest = hot;
    }
    // color of a value: accent, warm from 70 % of the limit
    function tone(s) { const lim = s.crit || s.max || 95; return s.v >= lim * 0.85 ? warn : (s.v >= lim * 0.7 ? Qt.tint(acc, Qt.rgba(warn.r, warn.g, warn.b, 0.5)) : acc); }

    // ================================================================ Inhalt
    component T: Isl.Txt { fam: td.fam; wt: Math.max(500, td.fw); color: td.tx; px: 14 }
    component Cap: Isl.Txt { fam: td.fam; wt: 600; color: td.dim; px: 11.5; ls: 1.2; font.capitalization: Font.AllUppercase }

    Item {
        x: td.ax + 40; y: td.ay + 28; width: td.aw - 80; height: td.ah - 56

        Cap { opacity: td.pt(0)[0]; scale: td.pt(0)[3]; transform: Translate { x: td.pt(0)[1]; y: td.pt(0)[2] }
            text: "Temperaturen" }
        T { opacity: td.pt(0)[0]; scale: td.pt(0)[3]; transform: Translate { x: td.pt(0)[1]; y: td.pt(0)[2] }
            y: 20; px: 24; wt: Math.max(600, td.fw); color: td.hi
            text: td.groups.length ? td.groups.reduce((a, g) => a + g.sensors.length, 0) + " sensors in " + td.groups.length + " Bausteinen" : "Looking for sensors …" }
        T { opacity: td.pt(0)[0]; scale: td.pt(0)[3]; transform: Translate { x: td.pt(0)[1]; y: td.pt(0)[2] }
            y: 52; px: 12.5; color: td.dim; text: "Bars from 20 to 100 °C  ·  light area = low to high since opening  ·  line = limit of the component" }
        T { opacity: td.pt(0)[0]; scale: td.pt(0)[3]; transform: Translate { x: td.pt(0)[1]; y: td.pt(0)[2] }
            anchors.right: parent.right; y: -6; px: 64; wt: Math.max(600, td.fw); color: td.hottest >= 85 ? td.warn : td.hi; text: F.num(td.hottest) }
        T { opacity: td.pt(0)[0]; scale: td.pt(0)[3]; transform: Translate { x: td.pt(0)[1]; y: td.pt(0)[2] }
            anchors.right: parent.right; y: 62; px: 12; color: td.dim; text: "°C hottest" }

        // ---- Bausteine als Spalten
        Flow {
            opacity: td.pt(1)[0]; scale: td.pt(1)[3]; transform: Translate { x: td.pt(1)[1]; y: td.pt(1)[2] }
            id: chips
            y: 100; width: parent.width * 0.64; height: parent.height - 100
            spacing: 36
            Repeater {
                model: td.groups
                Column {
                    required property var modelData
                    width: (chips.width - 2 * 36) / 3
                    spacing: 9
                    Cap { text: modelData.name; color: td.hi }
                    Repeater {
                        model: modelData.sensors
                        Item {
                            required property var modelData
                            width: parent.width; height: 34
                            readonly property real span: width - 74
                            function at(v) { return Math.max(0, Math.min(1, (v - 20) / 80)) * span; }
                            T { px: 12.5; color: td.tx; text: modelData.label; width: parent.span; elide: Text.ElideRight }
                            T { anchors.right: parent.right; px: 15; color: td.tone(modelData); text: F.num(modelData.v, 1) + " °C" }
                            // track, low-high range, value, limit
                            Rectangle { y: 22; width: parent.span; height: 6; radius: td.sq ? 0 : 3; color: Qt.rgba(td.line.r, td.line.g, td.line.b, 0.6); antialiasing: true }
                            Rectangle { y: 22; x: parent.at(modelData.lo); width: Math.max(6, parent.at(modelData.hi) - parent.at(modelData.lo)); height: 6
                                        radius: td.sq ? 0 : 3; color: Qt.rgba(td.acc.r, td.acc.g, td.acc.b, 0.25); antialiasing: true }
                            Tween { id: vx; follow: parent.at(modelData.v); ms: 500; curve: Motion.soft }
                            Rectangle { y: 22; width: Math.max(6, vx.value); height: 6; radius: td.sq ? 0 : 3; color: td.tone(modelData); antialiasing: true }
                            Rectangle { visible: (modelData.crit || modelData.max) > 20 && (modelData.crit || modelData.max) <= 100; x: parent.at(modelData.crit || modelData.max) - 1; y: 18; width: 2; height: 14; color: td.warn; opacity: 0.7 }
                            T { x: parent.span + 8; y: 19; px: 10.5; color: td.dim; text: F.num(modelData.lo) + "–" + F.num(modelData.hi) }
                        }
                    }
                }
            }
        }

        // ---- Verlauf je Baustein
        Item {
            opacity: td.pt(2)[0]; scale: td.pt(2)[3]; transform: Translate { x: td.pt(2)[1]; y: td.pt(2)[2] }
            x: parent.width * 0.68; y: 100; width: parent.width * 0.32; height: parent.height - 100
            Cap { text: "Hottest value per component · " + F.span(180 * td.tick) }
            readonly property var cols: [td.acc, td.acc2, td.hi, td.dim, Qt.tint(td.acc, Qt.rgba(td.acc2.r, td.acc2.g, td.acc2.b, 0.5))]
            Canvas {
                id: hg
                y: 26; width: parent.width; height: parent.height - 70
                antialiasing: true
                property var h: td.hist
                onHChanged: requestPaint()
                onPaint: {
                    const c = getContext("2d"), w = width, ht = height, keys = td.groups.map(g => g.name);
                    c.reset();
                    // 20..100 °C, guide lines every 20 degrees
                    c.strokeStyle = td.line; c.lineWidth = 1;
                    for (let d = 40; d <= 80; d += 20) { const y = Math.round(ht - (d - 20) / 80 * ht) + 0.5; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
                    keys.forEach((k, i) => {
                        const d = h[k] || [];
                        if (d.length < 2) return;
                        const step = w / 119, x0 = w - (d.length - 1) * step;
                        c.beginPath();
                        d.forEach((v, j) => { const y = ht - Math.max(0, Math.min(1, (v - 20) / 80)) * ht; if (j === 0) c.moveTo(x0, y); else c.lineTo(x0 + j * step, y); });
                        c.strokeStyle = hg.parent.cols[i % 5]; c.lineWidth = 1.6; c.stroke();
                    });
                }
            }
            T { x: 0; y: 26 + hg.height * 0.25 - 17; px: 10.5; color: td.dim; text: "80°" }
            T { x: 0; y: 26 + hg.height * 0.75 - 17; px: 10.5; color: td.dim; text: "40°" }
            Flow {
                anchors.bottom: parent.bottom; width: parent.width; spacing: 18
                Repeater {
                    model: td.groups
                    Row { required property var modelData; required property int index; spacing: 6
                        Rectangle { width: 14; height: 2; anchors.verticalCenter: parent.verticalCenter; color: hg.parent.cols[index % 5] }
                        T { px: 12; color: td.dim; text: modelData.name } }
                }
            }
        }
    }
}
