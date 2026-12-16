// Dashboard made of own building blocks: the island surface (the same body with borders and decoration
// like the island) springs from the pill into the dashboard surface, the tiles spring out one by one
// follow in the island's direction (the design's spring model iqStep). Values are computed by a thread of its own.
// When closed nothing is loaded.
import Quickshell
import Quickshell.Wayland
import Quickshell.Io
import QtQuick
import qs.theme
import qs.motion
import qs.design
import "../design/Dc.js" as Dc
import qs.island as Isl
import "detail" as Detail
import "../island/IslandThemes.js" as IT

Scope {
    id: ds
    property string themeId: Theme.current
    // files (skins, logic, shaders) come from the base theme (Clean uses Matugen's)
    readonly property string assetId: Theme.bases[themeId] || themeId
    property var stats: null
    property var island: null            // the island that becomes the surface (shape at the start, hide)
    property var pill: ({ w: 300, h: 38, r: 19 })
    property bool open: false
    property bool shown: false

    function toggle() { open ? close() : show(); }
    // start with an open detail view (after the spring, so it grows out of the finished tile)
    property string wantDetail: ""
    function detail(k) { wantDetail = k; if (!open) show(); detailT.restart(); }
    function closeDetail() { return !!(open && stage.item && stage.item.closeDetail()); }
    Timer { id: detailT; interval: 900; onTriggered: if (stage.item && ds.wantDetail) { stage.item.openDetail(ds.wantDetail); ds.wantDetail = ""; } }
    // The surface is prepared once in the background and stays ready: opening is then only the spring
    property bool prepared: false
    Timer { interval: 4000; running: true; onTriggered: ds.prepared = true }
    function show() {
        if (island) pill = island.pill();
        prepared = true;
        open = true;
        if (stage.item) stage.item.restart();
        shown = true;
    }
    function close() {
        if (!open) return;
        open = false;
        if (stage.item) { stage.item.detailReset(); }
        if (stage.item) stage.item.closeNow(); else shown = false;
    }

    // Buttons: the design logic shows the state, scripts/system.sh executes. For power the first click arms
    // ("SICHER?"), only the second executes; switches follow the real state of the system.
    signal lockRequested()
    readonly property string sys: Quickshell.shellDir + "/scripts/system.sh"
    readonly property var energyVerbs: ["aus", "neustart", "sperren", "abmelden", "standby", "ruhe"]
    readonly property var switchVerbs: ["wlan", "bt", "still", "nacht"]
    function act(key) {
        const d = stage.item && stage.item.comp ? stage.item.comp.dw : null;
        if (!d) return;
        let m = /^dEnPick(\d)$/.exec(key);
        if (m) {
            const i = +m[1];
            if (!d.done || d.done.i !== i) return;
            d.done = null;                      // otherwise the design shows "ENTWURF"
            close();
            if (energyVerbs[i] === "sperren") lockRequested();
            else Quickshell.execDetached([sys, energyVerbs[i]]);
            return;
        }
        m = /^dSwPick(\d)$/.exec(key);
        if (m && switchVerbs[+m[1]]) {
            Quickshell.execDetached([sys, switchVerbs[+m[1]], d.sw[+m[1]] ? "an" : "aus"]);
            switchSync.restart();
        }
    }
    function readSwitches() { switchState.running = true; }
    onOpenChanged: if (open) readSwitches()
    Process {
        id: switchState
        command: ["sh", "-c", 'for x in wlan bt still nacht; do "$0" "$x" status; done', ds.sys]
        stdout: StdioCollector {
            onStreamFinished: {
                const d = stage.item && stage.item.comp ? stage.item.comp.dw : null;
                const v = text.trim().split("\n");
                if (d && d.sw && v.length === 4) for (let i = 0; i < 4; i++) d.sw[i] = v[i] === "1";
            }
        }
    }
    // fetch the real state shortly after switching (refused -> the switch jumps back)
    Timer { id: switchSync; interval: 1500; onTriggered: ds.readSwitches() }

    PanelWindow {
        id: win
        screen: {
            const s = Quickshell.screens;
            let m = s[0];
            for (const x of s) if (x.width * x.height > m.width * m.height) m = x;
            return m;
        }
        visible: ds.shown
        anchors { top: true; left: true; right: true; bottom: true }
        exclusionMode: ExclusionMode.Ignore     // lies exactly over the island (y = 0), not below its edge
        color: "transparent"
        WlrLayershell.layer: WlrLayer.Overlay
        WlrLayershell.namespace: "a-shell-dashboard"
        WlrLayershell.keyboardFocus: ds.open ? WlrKeyboardFocus.Exclusive : WlrKeyboardFocus.None

        // wallpaper for the surface's glass (the window covers the whole screen)
        Backdrop { id: wallTex; screenName: win.screen ? win.screen.name : ""; screenSize: Qt.size(win.width, win.height); active: ds.shown
                   roi: Qt.rect(0, 0, win.width, win.height) }

        Loader {
            id: stage
            active: ds.prepared
            asynchronous: true
            onLoaded: if (ds.open) item.restart()
            x: Math.round((parent.width - 2560) / 2)
            // floats like the island with a distance to the edge (Look.gap)
            y: Math.round(Look.gap)
            width: 2560; height: 1080
            focus: true
            sourceComponent: Item {
                id: sc
                focus: true
                // Keyboard: arrows choose a tile, Tab/Shift+Tab in order, Enter/Space opens its
                // detail view, Esc first closes the view, then the dashboard. The focus frame only appears
                // when the keyboard is used.
                Keys.onPressed: (ev) => { if (sc.navKey(ev)) ev.accepted = true; }
                property string kfocus: ""
                property bool kshow: false
                function tileCenter(k) { const r = skin.rect[k]; return [r[0] + r[2] / 2, r[1] + r[3] / 2]; }
                readonly property var readOrder: tiles.slice().sort((a, b) => { const ra = skin.rect[a], rb = skin.rect[b]; return ra[0] < 1280 === rb[0] < 1280 ? (Math.abs(ra[1] - rb[1]) > 40 ? ra[1] - rb[1] : ra[0] - rb[0]) : ra[0] - rb[0]; })
                function neighbour(from, dx, dy) {
                    const c = tileCenter(from);
                    let best = "", bs = 1e9;
                    for (const k of tiles) {
                        if (k === from) continue;
                        const d = tileCenter(k), vx = d[0] - c[0], vy = d[1] - c[1];
                        const along = vx * dx + vy * dy, across = Math.abs(vx * dy - vy * dx);
                        if (along <= 8) continue;
                        const score = along + 2.2 * across;
                        if (score < bs) { bs = score; best = k; }
                    }
                    return best;
                }
                function navKey(ev) {
                    if (detail.open) return detail.key_(ev);
                    const k = ev.key;
                    if (k === Qt.Key_Escape) { ds.close(); return true; }
                    const start = kfocus || (tiles.indexOf("cpu") >= 0 ? "cpu" : tiles[0]);
                    let to = "";
                    if (k === Qt.Key_Left) to = neighbour(start, -1, 0);
                    else if (k === Qt.Key_Right) to = neighbour(start, 1, 0);
                    else if (k === Qt.Key_Up) to = neighbour(start, 0, -1);
                    else if (k === Qt.Key_Down) to = neighbour(start, 0, 1);
                    else if (k === Qt.Key_Tab || k === Qt.Key_Backtab) {
                        const i = readOrder.indexOf(start), n = readOrder.length;
                        to = readOrder[(i + (k === Qt.Key_Tab ? 1 : n - 1)) % n];
                    } else if (k === Qt.Key_Return || k === Qt.Key_Enter || k === Qt.Key_Space) {
                        if (!kshow) { kshow = true; kfocus = start; return true; }
                        openDetail(start);
                        return true;
                    } else return false;
                    // the first press only shows where the focus is
                    if (!kshow) { kshow = true; kfocus = start; return true; }
                    if (to) kfocus = to;
                    return true;
                }
                function openDetail(k) {
                    kfocus = k;
                    const r = skin.rect[k];
                    if (!detail.show(k, Qt.rect(r[0], r[1], r[2], r[3]))) { noDetail.restart(); kshow = true; }
                }
                readonly property var skin: JSON.parse(skinFile.text())
                readonly property var tiles: skin.order.filter(k => !!skin.tiles[k])

                // ---------------------------------------------------------------- Federn
                // x = content, a = width (leads when opening), b = height; each tile its own spring
                property var q: ({ tg: 1, x: 0, v: 0, a: 0, av: 0, b: 0, bv: 0, t: {} })
                property bool settled: true
                // The first frames after opening draw shaders and tiles invisibly, so their
                // setup (pipelines, glyphs) falls into the start frames and not into the middle of the spring
                property int warm: 0
                function warmOp(o) { return warm > 0 ? Math.max(0.004, o) : o; }
                // from the start out of the island pill (the surface stays loaded)
                function detailReset() { detail.reset(); kshow = false; }
                // SUPER+W (via scripts/schliessen.sh): close the open view; false = none open
                function closeDetail() { if (!detail.open) return false; detail.hide(); return true; }
                function restart() {
                    const t = {};
                    for (const k of tiles) t[k] = { x: 0, v: 0 };
                    q = { tg: 1, x: 0, v: 0, a: 0, av: 0, b: 0, bv: 0, t: t };
                    layerOpen.restart();
                    warm = 3;
                    settled = false;
                    frame();                      // values once beforehand, nothing is computed during the spring
                }
                function closeNow() { const s = Object.assign({}, q); if (s.tg) { s.av += 0.5; s.bv += 0.28; } s.tg = 0; q = s; settled = false; }
                function step(dt) {
                    const s = q, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n, op = s.tg === 1;
                    const sp = (o, kx, kv, tg, k, c) => { o[kv] += (-k * (o[kx] - tg) - c * o[kv]) * h; o[kx] += o[kv] * h; };
                    for (let i = 0; i < n; i++) {
                        sp(s, "x", "v", s.tg, op ? 150 : 230, op ? 19.5 : 30);
                        sp(s, "a", "av", op ? 1 : (s.b < 0.5 ? 0 : 1), op ? 250 : 240, op ? 22.5 : 28.5);
                        sp(s, "b", "bv", op ? (s.a > 0.14 ? 1 : 0) : 0, op ? 165 : 310, op ? 19.5 : 35);
                        // Tiles come out of the island: in the island only when the growing surface has reached them,
                        // the wings and the decoration only when the surface has almost settled - staggered from the island outwards
                        const hwNow = sc.w0 / 2 + (sc.ins[2] / 2 - sc.w0 / 2) * s.a, hhNow = sc.h0 + (sc.ins[3] - sc.h0) * s.b;
                        for (const k of sc.tiles) {
                            const r = sc.skin.rect[k], o = s.t[k] || (s.t[k] = { x: 0, v: 0 });
                            const inner = r[0] >= sc.ins[0] - 2 && r[0] + r[2] <= sc.ins[0] + sc.ins[2] + 2;
                            const out = inner ? 0 : Math.min(1, (r[0] < sc.ins[0] ? sc.ins[0] - r[0] - r[2] : r[0] - sc.ins[0] - sc.ins[2]) / 640);
                            const reach = inner ? hhNow > r[1] + r[3] * 0.55 && hwNow > Math.abs(r[0] + r[2] / 2 - 1280) + r[2] * 0.25
                                                : s.b > 0.8 + 0.15 * out + 0.04 * (r[1] / 1080);
                            const tg = op && reach ? 1 : 0;
                            o.v += (-(tg ? 300 : 560) * (o.x - tg) - (tg ? 21 : 46) * o.v) * h; o.x += o.v * h;
                        }
                    }
                    const rest = (v, t) => Math.abs(v - t) < 0.0006;
                    let still = rest(s.x, s.tg) && rest(s.a, s.tg) && rest(s.b, s.tg) && Math.abs(s.v) < 0.004;
                    for (const k of sc.tiles) still = still && rest(s.t[k].x, s.tg) && Math.abs(s.t[k].v) < 0.006;
                    q = Object.assign({}, s);
                    if (still) {
                        settled = true;
                        if (!s.tg) { if (ds.island) ds.island.handedOff = false; ds.shown = false; }
                    }
                }
                FrameAnimation {
                    running: !sc.settled && ds.shown
                    onTriggered: {
                        if (ds.island && q.tg === 1 && !ds.island.handedOff) ds.island.handedOff = true;
                        sc.step(Math.min(0.05, frameTime) * Motion.slowmo);
                        if (sc.warm > 0) sc.warm--;
                    }
                }

                // ---------------------------------------------------------------- Values
                readonly property var keysOf: computeKeys()          // Kachel -> Lueckennamen (erste Stufe)
                readonly property var owners: {                      // slot -> tiles that show it
                    const ow = {};
                    for (const tk in keysOf) for (const k of keysOf[tk]) (ow[k] = ow[k] || []).push(tk);
                    return ow;
                }
                property var tileItems: ({})
                property var cache: ({})           // last state of all values (for tiles created late)
                function apply(d) {
                    for (const k in d) {
                        cache[k] = d[k];
                        const os = owners[k];
                        if (!os) continue;
                        for (const tk of os) { const it = tileItems[tk]; if (it) it.put(k, d[k]); }
                    }
                }
                function computeKeys() {
                    const ko = {};
                    const add = (set, k) => { if (k) set[k.split(".")[0]] = true; };
                    const specs = {};
                    for (const k of tiles) specs[k] = calmTile(k);
                    if (skin.frame) specs.frame = skin.frame;
                    for (const k in specs) {
                        const s = {}, t = specs[k];
                        const tpl = (str) => { const re = /\{\{\s*([\w.]+)\s*\}\}/g; let m; while (str && (m = re.exec(str))) add(s, m[1]); };
                        for (const p of t.paths) { add(s, p.dk); add(s, p.fillk); add(s, p.strokek); for (const c of (p.circ || [])) if (typeof c === "string") add(s, c); }
                        for (const x of t.texts) { add(s, x.key); add(s, x.colork); add(s, x.fk); tpl(x.tpl); }
                        for (const r of (t.rects || [])) { add(s, r.bgk); add(s, r.bck); add(s, r.xk); add(s, r.yk); add(s, r.wk); add(s, r.hk); }
                        for (const b of (t.buttons || [])) { add(s, b.click); add(s, b.pressedk); }
                        for (const l of t.lists) add(s, l.list);
                        for (const i of (t.inputs || [])) add(s, i.valuek);
                        ko[k] = Object.keys(s);
                    }
                    return ko;
                }
                // Nord: bright snow and smoke decoration at the top tile edge covers the white titles, the chimney sticks out
                // over the tile - hide both
                function calmTile(k) {
                    const t = skin.tiles[k];
                    if (ds.themeId === "tokyonight" && k === "cpu" && t) return tokyoCpu(t);
                    if (ds.themeId !== "nord" || !t) return t;
                    const light = ["rgb(236, 239, 244)", "rgb(216, 222, 233)"];
                    const top = (d) => { const n = (d.match(/-?\d+\.?\d*/g) || []).map(Number); let m = 1e9; for (let i = 1; i < n.length; i += 2) m = Math.min(m, n[i]); return m; };
                    return Object.assign({}, t, { paths: t.paths.map(p => p.d && ((light.indexOf(p.fill) >= 0 && top(p.d) + (p.y || 0) < 24) || top(p.d) + (p.y || 0) < 0) ? Object.assign({}, p, { hide: true }) : p) });
                }
                // Tokyo Night: the design's CPU tile only shows the radar graphic and no values - add title and values
                // in the font of the other Tokyo tiles
                function tokyoCpu(t) {
                    const stm = (sz) => ({ w: 400, size: sz, fam: "Chakra Petch" });       // Tokyo UI font (theme/schriften.json)
                    const T = (o) => Object.assign({ h: 13, align: "left", ls: 1.0, font: stm(11), color: "rgb(164, 188, 198)" }, o);
                    const W = t.rect ? t.rect[2] : 396;
                    const texts = [
                        T({ text: "cpu", x: 26, tx: 26, y: 5, w: 40, h: 15, ls: 0.0, font: stm(13), color: "rgb(159, 196, 206)", colork: "dwHc_cpu" }),
                        T({ key: "dCpuTxt", x: W / 2 - 90, w: 180, y: 112, h: 46, align: "center", ls: 0.0, font: { w: 700, size: 40.0, fam: "Orbitron" }, color: "rgb(230, 244, 255)" }),
                        T({ text: "LAST", x: W / 2 - 60, w: 120, y: 162, align: "center" }),
                        T({ text: "TAKT", x: 22, tx: 22, y: 54, w: 80 }), T({ key: "dCpuT", x: 22, tx: 22, y: 70, w: 110, color: "rgb(194, 202, 210)" }),
                        T({ text: "TEMP", x: 22, tx: 22, y: 98, w: 80 }), T({ key: "dCpuC", x: 22, tx: 22, y: 114, w: 110, color: "rgb(194, 202, 210)" }),
                        T({ text: "LAST 1M", x: W - 122, w: 100, y: 54, align: "right" }), T({ key: "dCpuL1", x: W - 122, w: 100, y: 70, align: "right", color: "rgb(194, 202, 210)" }),
                        T({ text: "LAST 5M", x: W - 122, w: 100, y: 98, align: "right" }), T({ key: "dCpuL5", x: W - 122, w: 100, y: 114, align: "right", color: "rgb(194, 202, 210)" })
                    ];
                    return Object.assign({}, t, { texts: (t.texts || []).concat(texts) });
                }
                // Tabs: in the design left and right of the island. The island dissolves when opening,
                // so the tabs move together into one row in the middle (no gap where the pill was).
                // tabMove(x) gives the offset for tab text at x, tabOrig(x) the place in the design for clicks.
                readonly property var tabs: {
                    const f = skin.frame;
                    if (!f) return [];
                    const l = f.texts.filter(t => t.y <= 48 && t.colork && t.colork.indexOf("tbFg") === 0).sort((a, b) => a.x - b.x);
                    const total = l.reduce((n, t) => n + t.w, 0);
                    let x = 1280 - total / 2;
                    return l.map(t => { const o = { from: t.x, to: x, w: t.w }; x += t.w; return o; });
                }
                function tabMove(x) { const t = tabs.find(o => Math.abs(o.from - x) < 0.5); return t ? t.to - t.from : 0; }
                function tabOrig(x) { const t = tabs.find(o => x >= o.to && x < o.to + o.w); return t ? x - t.to + t.from : x; }
                // calm header: of the design's shell only the tabs remain (texts on top, click areas);
                // decoration paths, tab boxes, lists and all texts below are hidden
                readonly property var calmFrame: {
                    const f = skin.frame;
                    if (!f) return { rect: [0, 0, 2560, 1080], paths: [], texts: [], lists: [] };
                    const hide = (x) => Object.assign({}, x, { hide: true });
                    return Object.assign({}, f, {
                        paths: f.paths.map(hide),
                        rects: (f.rects || []).map(hide),
                        // tab names in the theme's text color: their design color was meant for the (hidden) box
                        texts: f.texts.map(t => t.y > 48 ? hide(t) : (t.colork && t.colork.indexOf("tbFg") === 0
                            ? Object.assign({}, t, { colork: "", color: (IT.T[ds.themeId] || IT.T.tokyonight).tx,
                                                     x: t.x + sc.tabMove(t.x), tx: (t.tx !== undefined ? t.tx : t.x) + sc.tabMove(t.x) }) : t)),
                        lists: []
                    });
                }
                // the design's logic (only tile values: dashVals + wgVals, without canvas parts)
                property var lib: null
                // the theme's fan blades at rest (design logic fanP), then turn in the tile (Tile.FanSpin)
                readonly property var fanShape: lib && lib.fanP && lib.DSK ? (cx, cy, rh, rr) => lib.fanP(cx, cy, rh, rr, lib.DSK.fanBl, 0) : null
                property var comp: null
                readonly property bool darkTitles: ds.assetId === "minecraft"
                property double t0: Date.now()
                property var sent: ({})
                Loader { id: libL; source: "logic/" + ds.assetId + ".qml"; onLoaded: { sc.lib = item.lib; sc.comp = sc.lib.create({ insel: true }); if (ds.stats) sc.lib.feed(sc.comp, ds.stats); sc.frame(); ds.readSwitches(); } }
                function frame() {
                    if (!comp) return;
                    const now = Date.now() - t0;
                    const L = lib;
                    if (L.pump) L.pump(now); else L.setNow(now);
                    comp.tick(now);
                    // Ticks (20 Hz): two out of three for tiles (+ wing widgets at ~3 Hz), every third the frame decoration.
                    // So no tick blocks for long and the open dashboard stays frugal (measured 27.11.: 77 % -> see docs).
                    let o;
                    const n = nTick++;
                    if (n % 3 !== 2 || !skin.frame) {
                        const wg = (n % 6 === 0) && comp.wgVals ? comp.wgVals() : {};
                        o = Object.assign({}, comp.dashVals(), wg);
                    } else {
                        const keep = { d: comp.dashVals, w: comp.wgVals, t: comp.tvVals };
                        const none = () => ({});
                        comp.dashVals = none; if (keep.w) comp.wgVals = none; if (keep.t) comp.tvVals = none;
                        try { o = comp.renderVals(); } finally { comp.dashVals = keep.d; if (keep.w) comp.wgVals = keep.w; if (keep.t) comp.tvVals = keep.t; }
                    }
                    L.post(o);
                    const d = {};
                    for (const k in o) {
                        if (k.charCodeAt(0) === 105 && k.indexOf("iq") === 0) continue;
                        let v = o[k];
                        // Minecraft: titles are colored for the design's light-gray inventory bar, the calm
                        // tile is dark - lift them to the text color in the same neutral tone
                        if (darkTitles && k.charCodeAt(0) === 100 && k.indexOf("dwHc_") === 0) v = L.DSK.c.tx;
                        const key = v !== null && typeof v === "object" ? JSON.stringify(v) : v;
                        if (k in sent && sent[k] === key) continue;
                        sent[k] = key; d[k] = v;
                    }
                    apply(d);
                    if (lib.fxu) fx = lib.fxu(comp, now);
                }
                property int nTick: 0
                property var fx: null                 // uniforms of the design shaders (logic.fxu)
                // pointer: the plate tilts slightly with it (perspective 3200, ±1.4°/1.8° as in the design)
                property real gx: 0
                property real gy: 0
                Behavior on gx { SpringAnimation { spring: 2.2; damping: 0.5; epsilon: 0.001 } }
                Behavior on gy { SpringAnimation { spring: 2.2; damping: 0.5; epsilon: 0.001 } }
                HoverHandler {
                    onPointChanged: {
                        sc.gx = Math.max(-1, Math.min(1, point.position.x / 1280 - 1)); sc.gy = Math.max(-1, Math.min(1, point.position.y / 540 - 1));
                        if (sc.comp) sc.comp.move(Dc.event(point.position.y < 48 ? sc.tabOrig(point.position.x) : point.position.x, point.position.y));   // the logic reacts to the pointer (cassette, btop, ghost ...)
                    }
                    onHoveredChanged: if (!hovered) { sc.gx = 0; sc.gy = 0; if (sc.comp) sc.comp.leave(); }
                }
                readonly property var tilt: {
                    const m = Qt.matrix4x4();
                    m.translate(Qt.vector3d(1280, 420, 0));
                    const P = Qt.matrix4x4(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -1 / 3200, 1);
                    const r = Qt.matrix4x4();
                    r.rotate(-sc.gy * 1.4, Qt.vector3d(1, 0, 0));
                    r.rotate(sc.gx * 1.8, Qt.vector3d(0, 1, 0));
                    const t = m.times(P).times(r);
                    t.translate(Qt.vector3d(-1280, -420, 0));
                    return t;
                }
                Component.onCompleted: {
                }
                Connections {
                    target: ds
                    function onStatsChanged() { if (ds.stats && sc.comp) sc.lib.feed(sc.comp, ds.stats); }
                }
                Timer {
                    interval: 50; repeat: true; running: ds.open && sc.comp !== null && sc.settled
                    onTriggered: sc.frame()
                }

                // ---------------------------------------------------------------- Surface = island
                FileView { id: themesFile; path: Qt.resolvedUrl("skins/themes.json"); blockLoading: true }
                readonly property var palette: { try { const t = Pal.themeList(themesFile.text()).find(x => x.id === ds.themeId); return t ? t.c : {}; } catch (e) { return {}; } }
                FileView { id: skinFile; path: Qt.resolvedUrl("skins/" + ds.assetId + ".json"); blockLoading: true }
                function sm(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
                readonly property var ins: skin.insel
                readonly property real w0: ds.pill.w
                readonly property real h0: ds.pill.h
                readonly property real r0: ds.pill.r
                // handover: as soon as this shape stands, it is the island; back in the pill it gives it back
                Component.onDestruction: if (ds.island) ds.island.handedOff = false
                readonly property real hw: Math.max(24, w0 / 2 + (ins[2] / 2 - w0 / 2) * q.a)
                readonly property real hh: Math.max(14, h0 + (ins[3] - h0) * q.b)
                readonly property real rr: r0 + (ins[4] - r0) * Math.max(0, Math.min(1, Math.min(q.a, q.b)))

                Item {
                    id: body
                    x: 1280 - sc.hw
                    width: 2 * sc.hw
                    height: sc.hh
                    // surface like the island: one shape with ears, opaque on top, very slightly transparent at the bottom
                    Pane {
                        anchors.fill: parent
                        color: (IT.T[ds.themeId] || IT.T.tokyonight).bg
                        radius: sc.rr
                        ear: Look.floating ? 0 : IT.EAR_R
                    }
                }

                Item {
                    id: fxMask
                    width: 2560; height: 1080
                    Repeater {
                        model: sc.skin.fxRects || []
                        Rectangle { required property var modelData; x: modelData[0]; y: modelData[1]; width: modelData[2]; height: modelData[3]; radius: 3; color: "white"; antialiasing: true }
                    }
                }
                // mask rendered once (only changes with the theme)
                ShaderEffectSource { id: fxMaskTex; sourceItem: fxMask; hideSource: true; x: -8; y: -8; width: 1; height: 1 }
                DesignFx {
                    width: 2560; height: 1080
                    fragmentShader: Qt.resolvedUrl("../design/" + ds.assetId + "/dashboard/fxbg.frag.qsb")
                    mask: fxMaskTex
                    opacity: sc.warmOp(sc.sm((sc.q.b - 0.85) / 0.15) * sc.sm((sc.q.x - 0.4) / 0.5)) * (Fx.on ? 1 : 0)
                    visible: opacity > 0.002 && !!sc.fx && (sc.skin.fxRects || []).length > 0
                    uK: 1
                    uT: sc.fx ? sc.fx.t : 0
                    uM: sc.fx ? Qt.vector4d(sc.fx.m[0], sc.fx.m[1], sc.fx.m[2], sc.fx.m[3]) : Qt.vector4d(-9999, -9999, 0, 0)
                    uB: sc.fx ? Qt.vector3d(sc.fx.base[0], sc.fx.base[1], sc.fx.base[2]) : Qt.vector3d(0, 0, 0)
                    uWk: -1
                    uZ: sc.fx && sc.fx.su ? Qt.vector3d(sc.fx.su.z[0], sc.fx.su.z[1], sc.fx.su.z[2]) : Qt.vector3d(0, 0, 0)
                    uZw: Qt.vector2d(-9999, -9999)
                    vals: sc.fx ? sc.fx.su : null
                }
                // reading halo of the module layer: places with text (fixed texts, values, list columns) of the tiles in the
                // middle, in surface coordinates; the layer dims softly there so the text stays in front
                readonly property var readRects: {
                    const out = [], ins = skin.insel;
                    for (const k of tiles) {
                        const r = skin.rect[k];
                        if (!r || r[0] < ins[0] - 2 || r[0] + r[2] > ins[0] + ins[2] + 2) continue;
                        const t = calmTile(k);
                        if (!t) continue;
                        for (const x of t.texts || []) if (!x.hide) out.push([r[0] - ins[0] + x.x - 6, r[1] + x.y - 3, (x.w || 40) + 12, (x.h || 13) + 6]);
                        for (const l of t.lists || []) for (const x of (l.items && l.items.texts) || []) out.push([r[0] - ins[0] + x.x - 6, r[1] + 28, (x.w || 40) + 12, r[3] - 34]);
                    }
                    return out;
                }
                Item {
                    id: readMask
                    width: sc.ins[2]; height: sc.ins[3]
                    Repeater {
                        model: modLayer.want || gothLayer.want ? sc.readRects : []
                        Rectangle { required property var modelData; x: modelData[0]; y: modelData[1]; width: modelData[2]; height: modelData[3]; radius: 6; color: "white" }
                    }
                }
                // tiles in the middle (Gothic): the cathedral layer only glows in the joints, never through the pattern windows
                // of the tiles - the edges lie below the tile frames, half resolution is enough
                Item {
                    id: tileMask
                    width: sc.ins[2]; height: sc.ins[3]
                    Repeater {
                        model: gothLayer.want ? sc.tiles.map(k => sc.skin.rect[k]).filter(r => r && r[0] >= sc.ins[0] - 2 && r[0] + r[2] <= sc.ins[0] + sc.ins[2] + 2) : []
                        Rectangle { required property var modelData; x: modelData[0] - sc.ins[0]; y: modelData[1]; width: modelData[2]; height: modelData[3]; radius: 8; color: "white" }
                    }
                }
                ShaderEffectSource { id: tileTex; sourceItem: tileMask; hideSource: true; x: -8; y: -8; width: 1; height: 1; textureSize: Qt.size(Math.ceil(sc.ins[2] / 2), Math.ceil(sc.ins[3] / 2)); smooth: true }
                // quarter resolution: the mask is soft by itself (changes only with the theme)
                ShaderEffectSource { id: readTex; sourceItem: readMask; hideSource: true; x: -8; y: -8; width: 1; height: 1; textureSize: Qt.size(Math.ceil(sc.ins[2] / 4), Math.ceil(sc.ins[3] / 4)); smooth: true }
                // module layer (Tokyo Night): 48 different modules on the black of the middle and the design's pattern windows,
                // below the tiles; glows additively, covers nothing
                ShaderEffect {
                    id: modLayer
                    readonly property bool want: ds.themeId === "tokyonight" && Layer.on && Fx.on
                    readonly property var pal: sc.palette
                    x: sc.ins[0]; y: 0
                    width: sc.ins[2]; height: sc.ins[3]
                    opacity: want ? sc.warmOp(sc.sm((sc.q.b - 0.8) / 0.2) * sc.sm((sc.q.x - 0.3) / 0.5)) : 0
                    visible: opacity > 0.002
                    property vector2d uSize: Qt.vector2d(width, height)
                    property real uR: sc.ins[4]
                    property real uT: sc.animClock
                    property real uDay: 0
                    property real uK: Layer.strength * (0.55 + 0.45 * Fx.k)
                    property real uOpen: 0
                    property vector4d uData: {
                        const s = ds.stats || {};
                        const f = (v) => isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
                        return Qt.vector4d(f(s.cpu), f(s.ramTotal > 0 ? s.ramUsed / s.ramTotal : 0), f(s.gpu), f(s.cpuTemp / 100));
                    }
                    property color uA: pal.acc || "#7dcfff"
                    property color uB: pal.acc2 || "#bb9af7"
                    property color uC: pal.warn || "#ff007c"
                    property color uD: ((IT.BANDS[ds.themeId] || [])[0] || { c: pal.acc || "#7aa2f7" }).c
                    property color uE: pal.line || "#3c4658"
                    property var uRead: readTex
                    fragmentShader: Qt.resolvedUrl("shaders/layer-tokyonight.frag.qsb")
                    NumberAnimation { id: layerOpen; target: modLayer; property: "uOpen"; from: 0; to: 1; duration: 900; easing.type: Easing.OutCubic }
                    Timer {
                        interval: 1000; repeat: true; triggeredOnStart: true; running: modLayer.visible
                        onTriggered: { const d = new Date(); modLayer.uDay = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(); }
                    }
                }

                // ---------------------------------------------------------------- Gothic: Kathedrale
                // tiny wallpaper: the glass of the rose, gables and candlelight takes its real colors
                FileView { id: wallPath; path: Quickshell.env("HOME") + "/.local/state/quickshell/wallpaper"; watchChanges: true; onFileChanged: reload() }
                Image {
                    id: wallTiny
                    visible: false
                    readonly property bool want: ds.themeId === "gothic"
                    source: want && wallPath.text().trim() ? "file://" + wallPath.text().trim() : ""
                    sourceSize: Qt.size(256, 144)
                    asynchronous: true; mipmap: true; smooth: true
                }
                // rose window and light fall below the tiles (like Tokyo Night's module layer)
                ShaderEffect {
                    id: gothLayer
                    readonly property bool want: ds.themeId === "gothic" && Layer.on && Fx.on && wallTiny.status === Image.Ready
                    x: sc.ins[0]; y: 0
                    width: sc.ins[2]; height: sc.ins[3]
                    opacity: want ? sc.warmOp(sc.sm((sc.q.b - 0.8) / 0.2) * sc.sm((sc.q.x - 0.3) / 0.5)) : 0
                    visible: opacity > 0.002
                    property vector2d uSize: Qt.vector2d(width, height)
                    property real uR: sc.ins[4]
                    property real uT: sc.animClock
                    property real uK: Layer.strength * (0.55 + 0.45 * Fx.k)
                    property real uCpu: { const c = (ds.stats || {}).cpu; return isFinite(c) ? Math.max(0, Math.min(1, c)) : 0; }
                    property vector2d uMouse: sc.pointer.x > -9000 ? Qt.vector2d(sc.pointer.x - sc.ins[0], sc.pointer.y) : Qt.vector2d(-9999, -9999)
                    property color uStone: sc.palette.line || "#8a8f98"
                    property color uBlood: sc.palette.warn || "#9e1424"
                    property var uRead: readTex
                    property var uWall: wallTiny
                    property var uTiles: tileTex
                    fragmentShader: Qt.resolvedUrl("shaders/layer-gothic.frag.qsb")
                }

                // the design's frame only inside the surface: whatever the logic puts beside or below it
                // (old decoration) is cut off - the dashboard is the surface plus the wing widgets
                Item {
                    x: sc.ins[0]; y: 0; width: sc.ins[2]; height: sc.ins[1] + sc.ins[3]
                    clip: true
                    Tile {
                        id: frameTile
                        x: -sc.ins[0]
                        visible: !!sc.skin.frame && opacity > 0.002
                        spec: sc.calmFrame
                        keys: sc.keysOf.frame || []
                        opacity: sc.warmOp(sc.sm((sc.q.b - 0.72) / 0.28) * sc.sm((sc.q.x - 0.2) / 0.5))
                        Component.onCompleted: { sc.tileItems.frame = frameTile; for (const k of keys) if (k in sc.cache) frameTile.put(k, sc.cache[k]); }
                        // active tab: gliding accent line below the name (instead of boxes)
                        Rectangle {
                            readonly property var tabs: sc.tabs
                            readonly property int act: {
                                let best = -1, bi = 0;
                                for (let i = 0; i < tabs.length; i++) {
                                    const c = Qt.color(Dc.col(frameTile.g("tbBg" + i)) || "transparent");
                                    const v = c.a * (c.r + c.g + c.b);
                                    if (v > best) { best = v; bi = i; }
                                }
                                return bi;
                            }
                            readonly property var r: tabs[act] || null
                            visible: !!r
                            x: r ? r.to + 28 : 0
                            Behavior on x { SpringAnimation { spring: 6; damping: 0.5; epsilon: 0.2 } }
                            y: 38
                            width: r ? r.w - 56 : 0; height: 2; radius: 1
                            color: (IT.T[ds.themeId] || IT.T.tokyonight).solid
                        }
                    }
                }

                // The island becomes the dashboard: its content (workspaces, clock, visualizer) dissolves as soon as the
                // surface starts to grow, the tabs move into place. When closing it comes back
                // before the real island takes over.
                // time of the effects (chaser lights, decoration): runs at the values' rate (20 Hz), so the dashboard
                // does not additionally redraw every frame
                // timing of the tile backgrounds: smooth with every frame, also while the dashboard opens
                property real animClock: 0
                FrameAnimation { running: ds.shown && Fx.on; onTriggered: sc.animClock += frameTime * Motion.slowmo }
                Isl.IslandView {
                    id: mirror
                    chromeless: true           // without own borders: sits seamlessly in the black surface
                    ears: false
                    enabled: false
                    readonly property real islandIn: 1 - sc.sm(Math.max(sc.q.a, sc.q.b * 0.8) / 0.4)
                    visible: ds.shown && opacity > 0.002
                    opacity: islandIn
                    transformOrigin: Item.Top
                    scale: 0.94 + 0.06 * islandIn
                    width: 2560; height: 400
                    y: (1 - islandIn) * -6 - stage.y    // the island indents itself by Look.gap
                    themeId: ds.themeId
                    workspaces: ds.island ? ds.island.workspaces : []
                    active: ds.island && ds.island.mainView() ? ds.island.mainView().active : 1
                    media: ds.island ? ds.island.media : ({ title: "", artist: "", art: "", playing: false, progress: 0 })
                    volume: ds.island ? ds.island.volume : 0
                    notif: ds.island ? ds.island.lastNotif : ({ summary: "", body: "", image: "" })
                    stats: ds.island ? ds.island.statList : []
                }
                // a click beside the surface and tiles closes
                MouseArea {
                    anchors.fill: parent
                    z: -2
                    // a click on the frame decoration goes to the logic (cassette, clock, nvim ...), beside it closes
                    onClicked: (m) => {
                        const inside = m.x >= sc.ins[0] && m.x <= sc.ins[0] + sc.ins[2] && m.y <= sc.ins[1] + sc.ins[3];
                        const ox = m.y < 48 ? sc.tabOrig(m.x) : m.x;     // tabs: click at their place in the design
                        if (inside && sc.comp && sc.lib.hit && sc.lib.hit(ox, m.y)) sc.comp.click(Dc.event(ox, m.y)); else ds.close();
                    }
                }

                // ---------------------------------------------------------------- Kacheln
                Item {
                    id: plate
                    width: 2560; height: 1080
                    transform: Matrix4x4 { matrix: sc.tilt }
                // surface below every wing: opaque in the theme's base so nothing shines through
                // at the edges (over the bright exhibit wall, joints and text were unreadable otherwise).
                // Encloses all wing widgets of one side with a margin; radius concentric to the card.
                Repeater {
                    model: [-1, 1]
                    delegate: Pane {
                        required property int modelData
                        readonly property real pad: 10   // half the gap between the cards
                        readonly property bool sq: !!(IT.T[ds.themeId] || {}).sq
                        readonly property var box: {
                            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
                            for (const k of sc.tiles) {
                                const r = sc.skin.rect[k];
                                if (!r) continue;
                                const left = r[0] < sc.ins[0] - 2, right = r[0] + r[2] > sc.ins[0] + sc.ins[2] + 2;
                                if (!(modelData < 0 ? left : right)) continue;
                                x0 = Math.min(x0, r[0]); y0 = Math.min(y0, r[1]);
                                x1 = Math.max(x1, r[0] + r[2]); y1 = Math.max(y1, r[1] + r[3]);
                            }
                            return x1 > x0 ? [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad] : null;
                        }
                        visible: !!box && opacity > 0.002
                        x: box ? box[0] : 0; y: box ? box[1] : 0
                        width: box ? box[2] : 0; height: box ? box[3] : 0
                        color: (IT.T[ds.themeId] || IT.T.tokyonight).bg
                        radius: sq ? 0 : 12 + pad
                        ear: 0
                        fade: 0
                        opacity: sc.warmOp(sc.sm((sc.q.b - 0.85) / 0.15) * sc.sm((sc.q.x - 0.4) / 0.5))
                    }
                }
                Repeater {
                    id: rep
                    model: sc.tiles
                    delegate: Tile {
                        id: tl
                        required property string modelData
                        readonly property string key: modelData
                        spec: sc.calmTile(modelData)
                        keys: sc.keysOf[modelData] || []
                        fanShape: sc.fanShape
                        onButton: (k) => ds.act(k)
                        Component.onCompleted: { sc.tileItems[modelData] = tl; for (const k of keys) if (k in sc.cache) tl.put(k, sc.cache[k]); }
                        readonly property var r: sc.skin.rect[modelData]
                        readonly property real p: Math.max(0, Math.min(1.25, (sc.q.t[modelData] || { x: 0 }).x))
                        x: r[0] + (1280 - (r[0] + r[2] / 2)) * 0.15 * (1 - p)
                        y: r[1] - ((r[1] + r[3] / 2) * 0.15 + 8) * (1 - p)
                        // floats at three heights (2/8/16 px), 26 px when pointing: perspective 3200 around the plate center
                        required property int index
                        readonly property real zBase: (index + 1) % 3 === 0 ? 16 : ((index + 1) % 3 === 1 ? 2 : 8)
                        property real zz: hv.hovered ? 26 : zBase
                        Behavior on zz { SpringAnimation { spring: 5; damping: 0.42; epsilon: 0.05 } }
                        readonly property real ps: 3200 / (3200 - zz)
                        transform: Translate { x: (tl.r[0] + tl.r[2] / 2 - 1280) * (tl.ps - 1); y: (tl.r[1] + tl.r[3] / 2 - 420) * (tl.ps - 1) - (tl.zz - tl.zBase) * 0.12 }
                        scale: (0.84 + 0.16 * p) * ps
                        opacity: sc.warmOp(Math.max(0, Math.min(1, p * 1.7)) * sc.sm((sc.q.x - 0.06) / 0.4))
                        visible: opacity > 0.002
                        HoverHandler { id: hv }
                        // calm card behind the content (also for the wing widgets); pattern windows where the design shader draws
                        readonly property var fxr: (sc.skin.fxRects || []).find(f => f[0] >= r[0] - 1 && f[1] >= r[1] - 1 && f[0] + f[2] <= r[0] + r[2] + 1 && f[1] + f[3] <= r[1] + r[3] + 1)
                        // middle: calm island tile; outside (wing widgets): own frame and own animation
                        readonly property bool wing: r[0] < sc.ins[0] - 2 || r[0] + r[2] > sc.ins[0] + sc.ins[2] + 2
                        WidgetCard {
                            z: -1
                            visible: tl.wing
                            anchors.fill: parent
                            themeId: ds.themeId
                            pal: sc.palette
                            widget: tl.key
                            clock: sc.animClock
                            hovered: hv.hovered
                        }
                        IslandCard {
                            id: card
                            z: -1
                            visible: !tl.wing
                            anchors.fill: parent
                            themeId: ds.themeId
                            clock: sc.animClock
                            seed: (tl.index * 0.137) % 1
                            hovered: hv.hovered
                            // only Tokyo Night lets the module layer shine through the tiles; Gothic stays opaque
                            // (rose and light fall only in the joints - transparent tiles were unreadable)
                            see: modLayer.visible ? Layer.see : 0
                            hole: tl.fxr ? Qt.rect(tl.fxr[0] - tl.r[0], tl.fxr[1] - tl.r[1], tl.fxr[2], tl.fxr[3]) : Qt.rect(0, 0, 0, 0)
                        }
                        // click wave everywhere in the tile; passive, buttons in the tile still get the click
                        // a click on the tile (not on its buttons) opens the detail view; never closes the dashboard
                        MouseArea { anchors.fill: parent; acceptedButtons: Qt.LeftButton; z: -1; cursorShape: detail.clickOpens && detail.has(tl.key) ? Qt.PointingHandCursor : Qt.ArrowCursor
                                    onClicked: if (detail.clickOpens) { sc.kshow = false; sc.openDetail(tl.key); } }
                    }
                }
                }

                // Gothic: gables and pinnacles above the wings, candles below, frieze below the middle
                // pointer with smoothed velocity (the flames lean away from a passing stroke)
                property point pointer: Qt.point(-9999, -9999)
                property vector2d pointerVel: Qt.vector2d(0, 0)
                property double pointerAt: 0
                HoverHandler {
                    enabled: ds.themeId === "gothic"
                    onPointChanged: {
                        const now = Date.now(), dt = Math.max(0.008, (now - sc.pointerAt) / 1000), x = point.position.x, y = point.position.y;
                        if (sc.pointer.x > -9000 && dt < 0.2)
                            sc.pointerVel = Qt.vector2d(sc.pointerVel.x * 0.6 + 0.4 * (x - sc.pointer.x) / dt, sc.pointerVel.y * 0.6 + 0.4 * (y - sc.pointer.y) / dt);
                        sc.pointer = Qt.point(x, y);
                        sc.pointerAt = now;
                    }
                    onHoveredChanged: if (!hovered) sc.pointer = Qt.point(-9999, -9999)
                }
                // momentum fades out, even when the pointer stops
                FrameAnimation {
                    running: gothOrn.visible && (Math.abs(sc.pointerVel.x) > 1 || Math.abs(sc.pointerVel.y) > 1)
                    onTriggered: { const k = Math.exp(-frameTime * 6); sc.pointerVel = Qt.vector2d(sc.pointerVel.x * k, sc.pointerVel.y * k); }
                }
                ShaderEffect {
                    id: gothOrn
                    readonly property bool want: ds.themeId === "gothic" && wallTiny.status === Image.Ready
                    width: 2560; height: 1080
                    visible: want && (uWing > 0.002 || uMid > 0.002)
                    property vector2d uSize: Qt.vector2d(width, height)
                    property real uT: Fx.on ? sc.animClock : 0
                    property real uWing: want ? sc.warmOp(sc.sm((sc.q.b - 0.85) / 0.15) * sc.sm((sc.q.x - 0.4) / 0.5)) : 0
                    property real uMid: want ? sc.warmOp(sc.sm((sc.q.b - 0.72) / 0.28) * sc.sm((sc.q.x - 0.2) / 0.5)) : 0
                    property real uCpu: gothLayer.uCpu
                    property vector4d uMouse: Qt.vector4d(sc.pointer.x, sc.pointer.y, sc.pointerVel.x, sc.pointerVel.y)
                    property vector2d uPanel: Qt.vector2d(sc.ins[0], sc.ins[2])
                    property color uStone: sc.palette.line || "#8a8f98"
                    property color uDark: sc.palette.bg || "#0b0809"
                    property color uBlood: sc.palette.warn || "#9e1424"
                    property color uWax: sc.palette.tx || "#c9ced6"
                    property color uFlame: sc.palette.acc2 || "#f26a80"
                    property var uWall: wallTiny
                    fragmentShader: Qt.resolvedUrl("shaders/ornament-gothic.frag.qsb")
                }

                // keyboard focus frame: glides springily to the selected tile
                readonly property var focusRect: kfocus && skin.rect[kfocus] ? skin.rect[kfocus] : [0, 0, 0, 0]
                Tween { id: fx_; follow: sc.focusRect[0]; ms: 260; curve: Motion.snap }
                Tween { id: fy_; follow: sc.focusRect[1]; ms: 260; curve: Motion.snap }
                Tween { id: fw_; follow: sc.focusRect[2]; ms: 260; curve: Motion.snap }
                Tween { id: fh_; follow: sc.focusRect[3]; ms: 260; curve: Motion.snap }
                Tween { id: fshow; follow: sc.kshow && !detail.open && ds.open && sc.settled ? 1 : 0; ms: 200; curve: Motion.soft }
                Rectangle {
                    id: ring
                    property real shake: 1
                    readonly property bool sq: !!(IT.T[ds.themeId] || {}).sq
                    x: fx_.value - 5; y: fy_.value - 5; width: fw_.value + 10; height: fh_.value + 10
                    radius: sq ? 0 : 17
                    visible: fshow.value > 0.01
                    opacity: fshow.value
                    color: "transparent"
                    border.width: 2
                    border.color: sc.palette.acc || "#ffffff"
                    antialiasing: true
                    // tile without its own view: a short no-shake
                    transform: Translate { x: 7 * Math.sin(ring.shake * Math.PI * 5) * (1 - ring.shake) }
                    NumberAnimation { id: noDetail; target: ring; property: "shake"; from: 0; to: 1; duration: 360 }
                }

                // detail views (kit/detail): freely below the tiles, above them if there is too little room
                Detail.DetailHost {
                    id: detail
                    anchors.fill: parent
                    theme: ds.themeId
                    pal: sc.palette
                    fam: (IT.T[ds.themeId] || IT.T.tokyonight).font
                    fw: (IT.T[ds.themeId] || IT.T.tokyonight).fw || 500
                    sq: !!(IT.T[ds.themeId] || {}).sq
                    clock: sc.animClock
                    // tiles (middle and wings) together; below them down to the screen edge there is room for the view
                    readonly property rect tilesRect: {
                        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
                        for (const k of sc.tiles) { const r = sc.skin.rect[k]; x0 = Math.min(x0, r[0]); y0 = Math.min(y0, r[1]); x1 = Math.max(x1, r[0] + r[2]); y1 = Math.max(y1, r[1] + r[3]); }
                        return Qt.rect(x0, y0, x1 - x0, y1 - y0);
                    }
                    readonly property real gapY: 32
                    readonly property real freeTop: tilesRect.y + tilesRect.height + gapY
                    readonly property real freeBottom: win.height - stage.y - gapY
                    // pop up freely if there is enough room below (from 520 px); otherwise above the dashboard as before
                    overlay: freeBottom - freeTop < 520
                    area: overlay ? tilesRect : Qt.rect(tilesRect.x, freeTop, tilesRect.width, freeBottom - freeTop)
                }
            }
        }
    }
}
