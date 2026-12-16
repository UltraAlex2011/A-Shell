// Fenster-Effekte: Hyprland meldet Oeffnen, Schliessen und Fokuswechsel; diese Ebene zeichnet dazu
// einen kurzen Effekt im Stil des Themes um das Fenster (winfx.frag); der Fokuswechsel hat keinen eigenen
// Effekt (inaktive Fenster dimmen nur weich ab, hypr/motion.lua). Ohne laufenden Effekt ist die
// Ebene unsichtbar und kostet nichts; Klicks gehen immer durch. Vollbild (Spiele) bleibt unberuehrt.
// Schalter: ~/.local/state/quickshell/winfx.json {"open": true, "close": true},
// alles aus mit Fx-Stufe 0.
import Quickshell
import Quickshell.Io
import Quickshell.Wayland
import Quickshell.Hyprland
import QtQuick
import "../services/qtlist.js" as QL
import qs.theme
import qs.motion

Scope {
    id: fx

    // Farben je Theme: vier Akzente fuer Verlaeufe/Streifen und eine Signalfarbe
    readonly property var colors: ({
        tokyonight: ["#7dcfff", "#bb9af7", "#7aa2f7", "#ff007c", "#ff007c"],
        gruvbox:    ["#fe8019", "#fabd2f", "#b8bb26", "#83a598", "#fb4934"],
        nord:       ["#88c0d0", "#a3be8c", "#81a1c1", "#b48ead", "#bf616a"],
        minecraft:  ["#6abe30", "#5d9b3a", "#7b7b7b", "#fcdb4a", "#ff5555"],
        catppuccin: ["#f5c2e7", "#fab387", "#a6e3a1", "#89b4fa", "#f38ba8"],
        gothic:     ["#c9ced6", "#8a8f98", "#24262a", "#9e1424", "#d7263d"],
        nothing:    ["#ffffff", "#9a9a9a", "#262626", "#ffffff", "#d71921"],
        matugen:    ["#d0bcff", "#efb8c8", "#ccc2dc", "#4f378b", "#f2b8b5"]
    })
    // Dauer je Anlass (Oeffnen, Schliessen) in ms; Schliessen immer schneller als Oeffnen
    readonly property var durations: ({
        tokyonight: [620, 380], gruvbox: [680, 460], nord: [760, 480], minecraft: [600, 520],
        catppuccin: [700, 420], gothic: [900, 560], nothing: [820, 440], matugen: [640, 400]
    })

    property var opt: {
        let o = {};
        try { o = JSON.parse(store.text() || "{}") || {}; } catch (e) { o = {}; }
        return { open: o.open !== false, close: o.close !== false };
    }
    FileView {
        id: store
        path: Quickshell.env("HOME") + "/.local/state/quickshell/winfx.json"
        watchChanges: true
        onFileChanged: reload()
        printErrors: false
    }

    // --- Geometrie der Fenster (fuer Schliessen: letzter bekannter Stand) ---
    property var cache: ({})
    function norm(a) { return String(a || "").replace(/^0x/, "").toLowerCase(); }
    function monitorById(id) {
        for (const m of QL.toArray(Hyprland.monitors.values)) {
            const o = m.lastIpcObject || {};
            if (o.id === id) return { name: m.name, x: o.x !== undefined ? o.x : m.x, y: o.y !== undefined ? o.y : m.y };
        }
        return null;
    }
    function snapshot() {
        const c = {}, fsWs = {};
        for (const tl of QL.toArray(Hyprland.toplevels.values)) {
            const o = tl.lastIpcObject || {};
            if (o.fullscreen > 0 && o.workspace) fsWs[o.workspace.id] = true;
        }
        for (const tl of QL.toArray(Hyprland.toplevels.values)) {
            const o = tl.lastIpcObject || {};
            if (!o.at || !o.size || o.size[0] < 20 || o.size[1] < 20) continue;
            const m = monitorById(o.monitor);
            if (!m) continue;
            const ws = o.workspace ? o.workspace.id : 0;
            c[norm(o.address || tl.address)] = { x: o.at[0] - m.x, y: o.at[1] - m.y, w: o.size[0], h: o.size[1], mon: m.name,
                skip: o.fullscreen > 0 || !!fsWs[ws] || ws < 0 || !o.mapped || !!o.hidden };
        }
        cache = c;
    }

    // --- Effekte ---
    ListModel { id: effects }
    property int serial: 0
    property var busy: ({})            // Adresse -> Zeitpunkt des letzten Effekts (Fokus nicht doppelt)
    // g = Fenster (x, y, w, h, mon); kind 0 Oeffnen, 1 Schliessen
    function play(kind, g, addr) {
        if (!Fx.on || !g || g.skip) return;
        if (kind === 0 && !opt.open || kind === 1 && !opt.close) return;
        if (addr) busy[addr] = Date.now();
        const th = Theme.base, d = (durations[th] || durations.tokyonight)[kind];
        const M = 48;
        effects.append({ uid: ++serial, kind: kind, style: Math.max(0, Theme.ids.indexOf(th)), theme: th,
            bx: g.x - M, by: g.y - M, bw: g.w + 2 * M, bh: g.h + 2 * M,
            mon: g.mon, dur: Math.round(d / Motion.slowmo), seed: Math.random() * 10,
            still: g.still === undefined ? -1 : g.still, done: false });
    }
    function finish(uid) {
        for (let i = 0; i < effects.count; i++) if (effects.get(i).uid === uid) { effects.remove(i); return; }
    }

    // Oeffnen: die Geometrie kommt kurz nach dem Ereignis; bis zu ~250 ms nachfragen
    property var pendingOpen: []
    Timer {
        id: openPoll
        interval: 25; repeat: true
        property int tries: 0
        onTriggered: {
            fx.snapshot();
            const left = [];
            for (const a of fx.pendingOpen) {
                if (fx.cache[a]) fx.play(0, fx.cache[a], a);
                else left.push(a);
            }
            fx.pendingOpen = left;
            if (!left.length || ++tries > 10) { stop(); fx.pendingOpen = []; }
            else Hyprland.refreshToplevels();
        }
    }
    Timer { id: refreshLater; interval: 60; onTriggered: { Hyprland.refreshToplevels(); snapLater.restart(); } }
    Timer { id: snapLater; interval: 40; onTriggered: fx.snapshot() }
    Connections {
        target: Hyprland
        function onRawEvent(ev) {
            const n = ev.name;
            if (n === "openwindow") {
                const a = fx.norm(ev.data.split(",")[0]);
                fx.pendingOpen = fx.pendingOpen.concat([a]);
                Hyprland.refreshToplevels();
                openPoll.tries = 0; openPoll.restart();
            } else if (n === "closewindow") {
                const a = fx.norm(ev.data);
                fx.play(1, fx.cache[a], a);
                refreshLater.restart();
            } else if (["activewindowv2", "movewindowv2", "changefloatingmode", "fullscreen", "workspacev2", "resizewindow"].indexOf(n) >= 0) {
                refreshLater.restart();
            }
        }
    }
    Component.onCompleted: { Hyprland.refreshToplevels(); refreshLater.restart(); motion(); }

    // Fensterbewegung des Themes in Hyprland umschalten (hypr/motion.lua); ohne Hyprland/Funktion harmlos
    function motion() {
        motionProc.command = ["sh", "-c", "command -v hyprctl >/dev/null && hyprctl eval \"ashell_motion('" + Theme.base + "')\" >/dev/null 2>&1; true"];
        motionProc.running = false;
        motionProc.running = true;
    }
    Process { id: motionProc }
    Connections { target: Theme; function onSwitched(from, to) { fx.motion(); } }

    // Pruefen ohne echte Fenster: qs ipc call winfx play <0|1> x y w h stand (0..1, -1 = laufen)
    IpcHandler {
        target: "winfx"
        function play(kind: int, x: int, y: int, w: int, h: int, still: real): void {
            const s = Quickshell.screens[0];
            fx.play(kind, { x: x, y: y, w: w, h: h, mon: s ? s.name : "", skip: false, still: still }, "");
        }
        function clear(): void { effects.clear(); }
    }

    Variants {
        model: Quickshell.screens
        PanelWindow {
            id: win
            required property var modelData
            screen: modelData
            readonly property int mine: {
                let n = 0;
                for (let i = 0; i < effects.count; i++) if (effects.get(i).mon === modelData.name) n++;
                return n;
            }
            visible: mine > 0
            color: "transparent"
            anchors { top: true; bottom: true; left: true; right: true }
            exclusionMode: ExclusionMode.Ignore
            WlrLayershell.namespace: "a-shell-winfx"
            WlrLayershell.layer: WlrLayer.Overlay
            WlrLayershell.keyboardFocus: WlrKeyboardFocus.None
            mask: Region {}

            Repeater {
                model: effects
                delegate: ShaderEffect {
                    id: e
                    required property int uid
                    required property int kind
                    required property int style
                    required property string theme
                    required property real bx
                    required property real by
                    required property real bw
                    required property real bh
                    required property string mon
                    required property int dur
                    required property real seed
                    required property real still
                    required property bool done
                    readonly property var cs: theme === "matugen" ? Pal.deep(fx.colors.matugen) : (fx.colors[theme] || fx.colors.tokyonight)
                    visible: mon === win.modelData.name
                    x: bx; y: by; width: bw; height: bh
                    property vector2d uSize: Qt.vector2d(width, height)
                    property real uM: 48
                    property real uR: 10
                    property real uT: still >= 0 ? still : 0
                    property real uKind: kind
                    property real uStyle: style
                    property real uSeed: seed
                    property color uC0: cs[0]
                    property color uC1: cs[1]
                    property color uC2: cs[2]
                    property color uC3: cs[3]
                    property color uHot: cs[4]
                    opacity: Fx.level === 1 ? 0.7 : 1
                    blending: true
                    fragmentShader: Qt.resolvedUrl("winfx.frag.qsb")
                    onDoneChanged: if (done) fx.finish(uid)
                    NumberAnimation on uT { running: e.still < 0 && e.visible; from: 0; to: 1; duration: e.dur; onFinished: fx.finish(e.uid) }
                }
            }
        }
    }
}
