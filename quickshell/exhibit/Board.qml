// The exhibit wall itself: wallpaper in grayscale, above it six fields in the
// measurements of the model (1894 x 1012 units, scaled to the free area).
// Holds the two helpers (exhibit/bin) and the history of the measurements.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.theme
import "../kit" as Kit

Item {
    id: board
    required property var cfg
    required property string stateDir
    required property string wallUrl
    property real reservedTop: 0
    property real refreshRate: 0
    property var wallFx: ({})
    // change motion, set by Exhibit.qml: offset and opacity of the fields,
    // opacity of the gray background
    property point shift: Qt.point(0, 0)
    property real fieldsOpacity: 1
    property real wallOpacity: 1

    // ---- Raster
    readonly property real gap: 20                    // like gaps_out of the windows
    readonly property real availW: width - 2 * gap
    readonly property real availH: height - reservedTop - 2 * gap
    readonly property real u: Math.max(0.4, Math.min(availW / 1894, availH / 1012))
    readonly property real space: Math.round(16 * u)  // gap between the fields
    readonly property real pad: Math.round(20 * u)    // inner padding, the same in all fields

    // line height in units of the model (cfg.textSize); the font size follows from it,
    // so box-drawing characters join seamlessly on top of each other
    FontLoader { id: monoRegular; source: Quickshell.shellDir + "/schriften/statisch/JetBrainsMono-400.ttf" }
    FontLoader { source: Quickshell.shellDir + "/schriften/statisch/JetBrainsMono-700.ttf" }
    readonly property string mono: monoRegular.status === FontLoader.Ready ? monoRegular.name : "monospace"
    FontMetrics { id: ref; font.family: board.mono; font.pixelSize: 100 }
    readonly property int fs: Math.max(8, Math.round(cfg.textSize * u / (ref.height / 100)))
    // cell width measured on real text (FontMetrics.advanceWidth returned half the width here)
    Text {
        id: probeText
        visible: false
        font.family: board.mono
        font.pixelSize: board.fs
        text: "0000000000"
    }
    readonly property real cw: probeText.implicitWidth / 10
    readonly property int lh: Math.round(ref.height / 100 * fs)

    // ---- Palette from the current theme (kit/skins/themes.json, from the wallpaper for Matugen/Clean)
    readonly property var pal: Look.pal(Theme.current)
    // style of frames and bars: the theme's, or fixed one from exhibit.json ("style")
    readonly property string style: Theme.ids.indexOf(cfg.style) >= 0 ? cfg.style : Theme.current
    function col(k, f) { return pal[k] || f; }
    function tone(k, f) { return Qt.darker(col(k, f), 1); }   // the same color as color, not as text
    readonly property color ink: col("hi", "#ececec")          // titles, important values
    readonly property color text: col("tx", "#c6c6c6")         // normaler Text
    readonly property color dim: col("dim", "#8e8e8e")         // Nebensaechliches
    readonly property color faint: col("line", "#5f5f5f")      // Rahmenlinien im Raster
    readonly property color ghost: Qt.tint(col("bg", "#000000"), Qt.rgba(faint.r, faint.g, faint.b, 0.45))  // leere Messfelder
    readonly property color inkText: col("bg", "#121212")      // text on a light background
    readonly property color base: col("bg", "#121212")
    readonly property color paneFill: Qt.rgba(base.r, base.g, base.b, cfg.opacity)
    // gradient for bars, meters and dot graphs: from the line color to the theme's second color
    readonly property color rampLo: faint
    readonly property color rampHi: col("acc2", "#ececec")
    function shade(f) {
        const t = Math.max(0, Math.min(1, f));
        return Qt.rgba(rampLo.r + (rampHi.r - rampLo.r) * t, rampLo.g + (rampHi.g - rampLo.g) * t,
                       rampLo.b + (rampHi.b - rampLo.b) * t, 1);
    }
    // mood color: the cover's color, otherwise (or with a gray exhibit wall) the second
    // theme color. Cover tones that are too dark are brightened in the same hue so they glow.
    property color coverTone: "transparent"     // setzt MediaPanel
    readonly property color mood: {
        if (cfg.gray || coverTone.a <= 0) return rampHi;
        const c = coverTone;
        return Qt.hsla(c.hslHue, Math.min(0.85, c.hslSaturation), Math.max(0.58, c.hslLightness), 1);
    }
    // light on the edges of the fields: white with a hint of mood
    readonly property color lightTone: Qt.tint("#ffffff", Qt.rgba(mood.r, mood.g, mood.b, 0.45))
    // shared time for everything drawn continuously (rain, light)
    property real time: 0
    FrameAnimation { running: board.visible; onTriggered: board.time += frameTime }
    function hex(f) {
        const c = shade(f), h = v => Math.round(255 * v).toString(16).padStart(2, "0");
        return "#" + h(c.r) + h(c.g) + h(c.b);
    }

    // ---- Zahlen im deutschen Format
    function de(n, d) { return Number(n).toFixed(d).replace(".", ","); }
    // "15,5 GiB"
    function bytes(b) {
        const units = ["B", "KiB", "MiB", "GiB", "TiB"];
        let i = 0;
        b = Math.max(0, Number(b) || 0);
        while (b >= 1024 && i < units.length - 1) { b /= 1024; i++; }
        return (i === 0 ? String(Math.round(b)) : de(b, b < 10 ? 2 : b < 100 ? 1 : 0)) + " " + units[i];
    }
    // short and at most 4 characters wide: "630G", "1.4G", "328K"
    function short(b) {
        const units = ["B", "K", "M", "G", "T"];
        let i = 0;
        b = Math.max(0, Number(b) || 0);
        while (b >= 1000 && i < units.length - 1) { b /= 1024; i++; }
        return (b < 10 && i > 0 ? de(b, 1) : String(Math.round(b))) + units[i];
    }
    function clock(s) {
        s = Math.floor(s);
        const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60;
        return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(x).padStart(2, "0");
    }

    // ---- Systemwerte (bin/sysprobe)
    property var info: ({})
    property var tick: null
    readonly property int histMax: 160
    property var hist: ({ cpu: [], cores: [], rx: [], tx: [], io0: [], io1: [] })

    function push(a, v) { const o = a.slice(Math.max(0, a.length - histMax + 1)); o.push(v); return o; }
    function take(line) {
        let o;
        try { o = JSON.parse(line); } catch (e) { return; }
        if (o.type === "info") { info = o; return; }
        if (o.type !== "tick") return;
        const h = hist;
        const cores = o.cores.map((v, i) => push(h.cores[i] || [], v / 100));
        hist = {
            cpu: push(h.cpu, o.cpu / 100),
            cores: cores,
            rx: push(h.rx, o.net.rx),
            tx: push(h.tx, o.net.tx),
            io0: push(h.io0, o.disks[0] ? o.disks[0].rd + o.disks[0].wr : 0),
            io1: push(h.io1, o.disks[1] ? o.disks[1].rd + o.disks[1].wr : 0)
        };
        tick = o;
    }

    Process {
        id: probe
        command: [Quickshell.shellDir + "/exhibit/bin/sysprobe", String(board.cfg.interval), "60"]
        running: true
        stdout: SplitParser { onRead: line => board.take(line) }
        stderr: StdioCollector { onStreamFinished: if (text) console.warn("sysprobe:", text) }
        // if the helper fails, restart it after a short pause (instead of standing still)
        onExited: code => { console.warn("sysprobe beendet, Code", code); probeRetry.restart(); }
    }
    Timer { id: probeRetry; interval: 3000; onTriggered: probe.running = true }
    // different interval: restart the helper with the new value
    readonly property int interval: cfg.interval
    onIntervalChanged: { probe.running = false; probe.running = true; }

    // ---- Spectrum (bin/spectrum), 22 bars as in the model
    readonly property int barCount: 22
    property var bars: []
    // bass level 0..1: rises immediately, falls slowly - drives the light mood
    property real energy: 0
    readonly property int fps: refreshRate > 0 ? Math.min(cfg.fps, Math.round(refreshRate)) : cfg.fps
    Process {
        id: spectrum
        command: [Quickshell.shellDir + "/exhibit/bin/spectrum", String(board.barCount), String(board.fps)]
        running: board.visible   // only while the exhibit wall is visible
        stdout: SplitParser {
            onRead: line => {
                const p = line.split(";");
                const out = new Array(board.barCount);
                for (let i = 0; i < board.barCount; i++) out[i] = (parseInt(p[i], 10) || 0) / 1000;
                board.bars = out;
                let e = 0;
                for (let i = 0; i < 6; i++) e += out[i];
                e /= 6;
                board.energy += (e - board.energy) * (e > board.energy ? 0.35 : 0.06);
            }
        }
        onExited: code => {
            if (!board.visible) return;   // absichtlich angehalten
            if (code !== 0) console.warn("spectrum beendet, Code", code);
            spectrumRetry.restart();
        }
    }
    Timer { id: spectrumRetry; interval: 3000; onTriggered: spectrum.running = board.visible }
    onFpsChanged: { spectrum.running = false; spectrum.running = board.visible; }

    // ---- Background: the same picture with the same fit as the wallpaper (kit/WallImage),
    // only desaturated and darkened; it stands still and crossfades on a change over the colorful
    readonly property var wallLook: {
        const f = wallFx || {};
        return Object.assign({}, f, {
            sat: cfg.gray ? 0 : (f.sat === undefined ? 1 : f.sat),
            dim: 1 - (1 - (f.dim || 0)) * (1 - cfg.dim)
        });
    }
    Item {
        anchors.fill: parent
        opacity: board.wallOpacity
        Kit.WallImage {
            anchors.fill: parent
            source: board.wallUrl
            fx: board.wallLook
            decodeWidth: width
        }
        // light mood: breathes with the bass, shines through between the fields
        ShaderEffect {
            anchors.fill: parent
            fragmentShader: Qt.resolvedUrl("shaders/ambient.frag.qsb")
            readonly property size uSize: Qt.size(width, height)
            readonly property color uColor: board.mood
            readonly property real uLevel: 0.07 + 0.28 * Math.min(1, board.energy * 1.4)
            readonly property real uTime: board.time
        }
    }

    // ---- Felder
    Item {
        id: area
        // glides like the windows on a workspace change (Exhibit.qml)
        transform: Translate { x: board.shift.x; y: board.shift.y }
        opacity: board.fieldsOpacity
        width: Math.round(1894 * board.u)
        height: Math.round(1012 * board.u)
        x: Math.round(board.gap + (board.availW - width) / 2)
        y: Math.round(board.reservedTop + board.gap + (board.availH - height) / 2)

        // left and right column equally wide
        readonly property real sideW: Math.round(458 * board.u)
        readonly property real midW: width - 2 * sideW - 2 * board.space
        readonly property real inner: 2 * board.pad
        // left: media (cover + three lines + bar), system profile as tall as its
        // lines, the rest for the sensors
        readonly property real mediaH: sideW + Math.round(30 * board.u) + 3 * board.lh
        readonly property real fetchH: Math.min(fetch.wantRows * board.lh + inner, height - mediaH - board.space)
        readonly property real sensorH: height - mediaH - fetchH - 2 * board.space
        // right: clock, calendar and weather as tall as their content, the rest for cmatrix
        readonly property real clockH: Math.round(142 * board.u) + board.lh + inner   // Ziffern, Sekundenleiste, Datum
        readonly property real calH: 7 * board.lh + inner
        readonly property real weatherH: 10 * board.lh + inner
        readonly property real matrixH: height - clockH - calH - weatherH - 3 * board.space
        readonly property real specH: Math.round(290 * board.u)
        readonly property real rightX: width - sideW
        readonly property real midX: sideW + board.space

        MediaPanel {
            b: board
            x: 0; y: 0
            width: area.sideW; height: area.mediaH
        }
        FetchPanel {
            id: fetch
            b: board
            x: 0; y: area.mediaH + board.space
            width: area.sideW; height: area.fetchH
        }
        SensorPanel {
            b: board
            visible: area.sensorH >= 3 * board.lh + area.inner
            x: 0; y: area.mediaH + area.fetchH + 2 * board.space
            width: area.sideW; height: area.sensorH
        }
        SpectrumPanel {
            b: board
            x: area.midX; y: 0
            width: area.midW; height: area.specH
        }
        TopPanel {
            b: board
            x: area.midX; y: area.specH + board.space
            width: area.midW; height: area.height - y
        }
        MatrixPanel {
            b: board
            visible: area.matrixH >= 3 * board.lh + area.inner
            x: area.rightX; y: 0
            width: area.sideW; height: area.matrixH
        }
        ClockPanel {
            b: board
            x: area.rightX; y: area.matrixH + board.space
            width: area.sideW; height: area.clockH
        }
        CalendarPanel {
            b: board
            x: area.rightX; y: area.matrixH + area.clockH + 2 * board.space
            width: area.sideW; height: area.calH
        }
        WeatherPanel {
            b: board
            x: area.rightX; y: area.height - area.weatherH
            width: area.sideW; height: area.weatherH
        }
    }
}
