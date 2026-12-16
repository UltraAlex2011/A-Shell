// Screen surface of the design (theme switcher, wallpaper switcher ...) made of own building blocks.
// The island becomes the surface: the same body springs from the pill into the panel,
// then the content fades in; closing the other way round. Without the design's mock desktop.
// Values and controls are computed by the design's logic, with real themes, wallpapers and programs.
import Quickshell
import Quickshell.Io
import Quickshell.Wayland
import QtQuick
import qs.theme
import qs.island as Isl
import "../island/IslandThemes.js" as IT
import "../design/Dc.js" as Dc

Scope {
    id: ss
    required property string kind        // themes | wallpaper
    property string themeId: Theme.current
    // files (skins, logic, shaders) come from the base theme (Clean uses Matugen's)
    readonly property string assetId: Theme.bases[themeId] || themeId
    property var island: null
    property var wallpaper: null
    property var pill: ({ w: 300, h: 38, r: 19 })
    property bool open: false
    property bool shown: false
    property var bilder: []
    readonly property string bildOrdner: Quickshell.env("HOME") + "/Pictures/wallpapers"

    function toggle() { open ? close() : show(); }
    function show() { if (island) pill = island.pill(); if (kind === "wallpaper") suche.running = true; open = true; shown = true; }
    function close() { if (!open) return; open = false; if (stage.item) stage.item.closeNow(); else shown = false; }

    Process {
        id: suche
        command: ["find", ss.bildOrdner, "-maxdepth", "2", "-type", "f", "(", "-iname", "*.jpg", "-o", "-iname", "*.jpeg", "-o", "-iname", "*.png", "-o", "-iname", "*.webp", ")"]
        stdout: StdioCollector { onStreamFinished: { ss.bilder = text.split("\n").filter(z => z).sort(); if (stage.item) stage.item.bindApi(); } }
    }

    PanelWindow {
        id: win
        screen: {
            const s = Quickshell.screens;
            let m = s[0];
            for (const x of s) if (x.width * x.height > m.width * m.height) m = x;
            return m;
        }
        visible: ss.shown
        anchors { top: true; left: true; right: true; bottom: true }
        exclusionMode: ExclusionMode.Ignore
        color: "transparent"
        WlrLayershell.layer: WlrLayer.Overlay
        WlrLayershell.namespace: "a-shell-" + ss.kind
        WlrLayershell.keyboardFocus: ss.open ? WlrKeyboardFocus.Exclusive : WlrKeyboardFocus.None

        Loader {
            id: stage
            active: ss.shown
            x: Math.round((parent.width - 2560) / 2)
            width: 2560; height: 1080
            focus: true
            sourceComponent: Item {
                id: sc
                focus: true
                readonly property var skin: JSON.parse(skinFile.text())
                FileView { id: skinFile; path: Qt.resolvedUrl("skins/" + ss.kind + "/" + ss.assetId + ".json"); blockLoading: true }

                // ------------------------------------------------ Keys to the logic as in the browser
                Keys.onPressed: (ev) => {
                    if (ev.key === Qt.Key_Escape) { ss.close(); ev.accepted = true; return; }
                    if (!comp || !comp.key) return;
                    const names = { [Qt.Key_Left]: "ArrowLeft", [Qt.Key_Right]: "ArrowRight", [Qt.Key_Up]: "ArrowUp", [Qt.Key_Down]: "ArrowDown",
                        [Qt.Key_Return]: "Enter", [Qt.Key_Enter]: "Enter", [Qt.Key_Tab]: "Tab", [Qt.Key_Backspace]: "Backspace", [Qt.Key_Space]: " " };
                    const k = names[ev.key] || ev.text;
                    if (k) { comp.key(lib.keyEvent(k, ev.modifiers & Qt.ShiftModifier)); ev.accepted = true; }
                }

                // ------------------------------------------------ Feder (Island -> Panel)
                property var q: ({ tg: 1, x: 0, v: 0, a: 0, av: 0, b: 0, bv: 0 })
                property bool settled: false
                function closeNow() { const s = Object.assign({}, q); if (s.tg) { s.av += 0.5; s.bv += 0.28; } s.tg = 0; q = s; settled = false; }
                function step(dt) {
                    const s = Object.assign({}, q), n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n, op = s.tg === 1;
                    const sp = (kx, kv, tg, k, c) => { s[kv] += (-k * (s[kx] - tg) - c * s[kv]) * h; s[kx] += s[kv] * h; };
                    for (let i = 0; i < n; i++) {
                        sp("x", "v", s.tg, op ? 150 : 230, op ? 19.5 : 30);
                        sp("a", "av", op ? 1 : (s.b < 0.5 ? 0 : 1), op ? 250 : 240, op ? 22.5 : 28.5);
                        sp("b", "bv", op ? (s.a > 0.14 ? 1 : 0) : 0, op ? 165 : 310, op ? 19.5 : 35);
                    }
                    const rest = (v, t) => Math.abs(v - t) < 0.0006;
                    q = s;
                    if (rest(s.x, s.tg) && rest(s.a, s.tg) && rest(s.b, s.tg) && Math.abs(s.v) < 0.004) {
                        settled = true;
                        if (!s.tg) { if (ss.island) ss.island.handedOff = false; ss.shown = false; }
                    }
                }
                FrameAnimation {
                    running: !sc.settled
                    onTriggered: {
                        if (ss.island && sc.q.tg === 1 && !ss.island.handedOff) ss.island.handedOff = true;
                        sc.step(Math.min(0.05, frameTime));
                    }
                }
                Component.onDestruction: if (ss.island) ss.island.handedOff = false
                function sm(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
                readonly property var pn: skin.panel
                readonly property real hw: Math.max(24, ss.pill.w / 2 + (pn[2] / 2 - ss.pill.w / 2) * q.a)
                readonly property real hh: Math.max(14, ss.pill.h + (pn[1] + pn[3] - ss.pill.h) * q.b)
                readonly property real rr: ss.pill.r + (pn[4] - ss.pill.r) * Math.max(0, Math.min(1, Math.min(q.a, q.b)))

                // ------------------------------------------------ The design's logic
                property var lib: null
                property var comp: null
                property double t0: Date.now()
                property var sent: ({})
                property var cache: ({})
                Loader {
                    source: "logic/" + ss.assetId + "-" + ss.kind + ".qml"
                    onLoaded: {
                        sc.lib = item.lib;
                        sc.comp = sc.lib.create({});
                        sc.bindApi();
                        sc.comp.open(null);
                        const m = sc.comp.m;   // the shell's own spring: the design's panel stands immediately
                        if (m) { m.x = 1; m.v = 0; m.a.x = 1; m.a.v = 0; m.b.x = 1; m.b.v = 0; }
                        sc.frame();
                    }
                }
                function bindApi() {
                    if (!comp || !lib.bind) return;
                    lib.bind(comp, {
                        wallpapers: ss.bilder,
                        current: ss.wallpaper ? ss.wallpaper.bild : "",
                        setTheme: (id) => Theme.set(id),
                        setWallpaper: (p) => { if (ss.wallpaper) ss.wallpaper.setzen(p); }
                    });
                }
                function frame() {
                    if (!comp) return;
                    const now = Date.now() - t0;
                    if (lib.pump) lib.pump(now); else lib.setNow(now);
                    comp.tick(now);
                    // the logic wants to close (e.g. after applying a theme)
                    if (comp.m && comp.m.tg === 0 && ss.open) { ss.close(); return; }
                    const o = comp.renderVals(), d = {};
                    for (const k in o) {
                        const v = o[k];
                        const key = v !== null && typeof v === "object" ? JSON.stringify(v) : v;
                        if (k in sent && sent[k] === key) continue;
                        sent[k] = key; d[k] = v;
                    }
                    for (const k in d) { cache[k] = d[k]; content.put(k, d[k]); }
                }
                Timer { interval: 40; repeat: true; running: ss.open && sc.comp !== null; onTriggered: sc.frame() }

                // ------------------------------------------------ Surface = island
                MouseArea { anchors.fill: parent; z: -2; onClicked: ss.close() }
                Item {
                    id: body
                    x: 1280 - sc.hw
                    width: 2 * sc.hw
                    height: sc.hh
                    MouseArea { anchors.fill: parent }       // a click on the surface does not close
                    // surface like the island: one shape with ears, opaque on top, very slightly transparent at the bottom
                    Pane {
                        anchors.fill: parent
                        color: (IT.T[ss.themeId] || IT.T.tokyonight).bg
                        radius: sc.rr
                        ear: Look.floating ? 0 : IT.EAR_R
                    }
                }

                // ------------------------------------------------ Inhalt
                Tile {
                    id: content
                    spec: sc.skin.frame
                    keys: {
                        const s = {};
                        const add = (k) => { if (k) s[k.split(".")[0]] = true; };
                        const tpl = (str) => { const re = /\{\{\s*([\w.]+)\s*\}\}/g; let m; while (str && (m = re.exec(str))) add(m[1]); };
                        const f = sc.skin.frame;
                        for (const p of f.paths) { add(p.dk); add(p.fillk); add(p.strokek); for (const c of (p.circ || [])) if (typeof c === "string") add(c); }
                        for (const x of f.texts) { add(x.key); add(x.colork); add(x.fk); tpl(x.tpl); }
                        for (const r of (f.rects || [])) { add(r.bgk); add(r.bck); add(r.xk); add(r.yk); add(r.wk); add(r.hk); }
                        for (const b of (f.buttons || [])) { add(b.click); add(b.pressedk); }
                        for (const i of (f.images || [])) add(i.refk);
                        for (const l of f.lists) add(l.list);
                        for (const i of (f.inputs || [])) add(i.valuek);
                        return Object.keys(s);
                    }
                    imgSrc: (r) => sc.lib && sc.lib.wpSrc ? sc.lib.wpSrc(r) : ""
                    opacity: sc.sm((sc.q.x - 0.35) / 0.45)
                    scale: 0.97 + 0.03 * sc.sm(sc.q.x)
                    transformOrigin: Item.Top
                    visible: opacity > 0.002
                    Component.onCompleted: { for (const k of keys) if (k in sc.cache) content.put(k, sc.cache[k]); }
                }
            }
        }
    }
}
