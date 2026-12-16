// Dynamic island + workspaces, 1:1 after Island.dc.html (design "A-Shell
// Dashboard Themes"). Only display and controls; the data (workspaces,
// media, volume, notification, values) come from outside (Island.qml).
import QtQuick
import QtQuick.Effects
import qs.motion
import qs.theme
import "IslandThemes.js" as IT
import "../kit" as Kit

Item {
    id: isv

    // ---- Data from outside
    property string themeId: "tokyonight"
    property string currentId: themeId      // selected theme (themeId can be its base)
    property var workspaces: []        // 9 x { n, occ, app, urgent, win: [[x, y, w, h], ...] }
    property int active: 1
    property var media: ({ title: "", artist: "", art: "", playing: false, progress: 0 })
    property real volume: 0
    property var notif: ({ summary: "", body: "", image: "" })
    property var stats: []             // [[name, value, highlighted], ...]
    property bool covered: false       // fullscreen window above: no continuous animations
    // A surface (dashboard, launcher ...) has taken over the island and become it:
    // hide immediately; fade in softly when handing back
    property bool handedOff: false
    // Without borders and decoration: the island as content of a larger surface (dashboard) that itself
    // carries the island's borders
    property bool chromeless: false
    // ears on/off: in the dashboard and bars the surface carries the ears, the island its borders
    property bool ears: true
    // wallpaper of this window for the glass (kit/Backdrop); without it the surface stays dark
    property Item backdrop: null
    opacity: handedOff ? 0 : 1
    Behavior on opacity { NumberAnimation { duration: isv.handedOff ? 0 : 140 } }
    // opened via shortcut: the island keeps the keyboard focus until it is closed
    property bool keyboard: false
    readonly property var themeIds: ["tokyonight", "gruvbox", "nord", "minecraft", "catppuccin", "gothic", "nothing", "matugen", "clean"]
    readonly property var themeNames: ["Tokyo Night", "Gruvbox", "Nord", "Blockwelt", "Catppuccin", "Gothic", "Nothing", "Matugen", "Clean"]
    property int themeSel: 0
    signal workspaceRequested(int n)
    signal playToggled()
    signal mediaStep(int d)                // -1 voriger, +1 naechster Titel
    signal volumeRequested(real v)         // 0..1
    signal themeRequested(string id)

    // ---- State (like state in the design)
    property string mode: "idle"
    property int cur: 1
    property int ring: 1
    property bool pinned: false
    property int bump: 0
    property date now: new Date()

    readonly property var t: IT.T[themeId] || IT.T.tokyonight
    // load the design's fonts (Theme loads them on first access)
    readonly property int fontCount: Theme.fontFiles.length
    readonly property var wsc: t.ws
    readonly property int hh: 38
    readonly property int cy: 19
    readonly property int dy: wsc.dy || 0
    readonly property int pad: 14         // P
    readonly property int gapG: 14        // G
    readonly property int card: 76
    readonly property int cgap: 10
    readonly property int cpad: 16
    readonly property var cycle: ["idle", "ws", "media", "volume", "notif", "dash"]
    readonly property var radByMode: ({ ws: 28, media: 32, volume: 26, notif: 30, dash: 36, themes: 32 })

    function wsAt(n) { return workspaces[n - 1] || { n: n, occ: false, app: "", urgent: false, win: [] }; }

    // visible workspaces: occupied + current (Blockwelt: all 9)
    readonly property var vis: {
        const out = [];
        for (let n = 1; n <= 9; n++) {
            const w = wsAt(n);
            if (wsc.all9 || w.occ || n === cur) out.push(n);
        }
        return out;
    }

    // ---- Workspace display: position and width per slot
    readonly property var lay: {
        let x = wsc.pre, ax = wsc.pre;
        const sl = [], cent = [];
        for (let n = 1; n <= 9; n++) {
            const on = vis.indexOf(n) >= 0, act = n === cur, wd = on ? (act ? wsc.aw : wsc.sw) : 0;
            sl.push({ on: on, act: act, x: x, wd: wd });
            if (act) ax = x;
            if (on) { cent.push([n, x + wd / 2]); x += wd + wsc.gap; }
        }
        return { sl: sl, ax: ax, cent: cent, wsW: Math.max(wsc.pre, x - wsc.gap) };
    }
    readonly property real wsW: lay.wsW
    readonly property real vizW: t.viz.length * t.vw + (t.viz.length - 1) * 3
    // When real music plays (not a browser video), the island gets wider symmetrically, the clock stays in the middle:
    //   left    cover, next to it title and artist; the workspaces move right up to the clock
    //   right   visualizer at the clock, behind it the progress with elapsed and remaining time
    // That way both halves are filled instead of one side standing empty against the other.
    readonly property bool music: !!media.playing && !!media.title && !/firefox|chrom|brave|zen|vivaldi|opera|edge|librewolf|floorp/i.test(media.identity || "")
    readonly property int coverSz: 28
    readonly property real coverW: music ? coverSz + 10 : 0
    readonly property real progMin: 120                           // kuerzester Fortschritt samt Zeiten
    readonly property real sMax: music ? Math.max(coverW + 140 + 16 + wsW, vizW + 14 + progMin) : Math.max(wsW, vizW)
    readonly property real nowW: music ? sMax - coverW - 16 - wsW : 0
    readonly property real progW: music ? sMax - vizW - 14 : 0
    // clock in the theme's display font (theme/schriften.json), width from the real font
    readonly property string clockFont: (Theme.fonts[themeId] || {}).zier || t.font
    FontMetrics { id: clkFm; font.family: isv.clockFont; font.pixelSize: isv.t.clk.size; font.weight: 600 }
    readonly property real clockW: Math.ceil(clkFm.advanceWidth("00:00")) + 10
    readonly property real w0: 2 * (pad + sMax + gapG) + clockW

    // ---- Size of the island
    readonly property var pn: ({ ws: [cpad * 2 + vis.length * card + (vis.length - 1) * cgap, 96], media: [520, 92], volume: [360, 56], notif: [440, 72], dash: [820, 300],
        themes: [cpad * 2 + themeIds.length * 96 + (themeIds.length - 1) * cgap, 112] })
    readonly property real tW: Math.max(w0, mode === "idle" ? 0 : pn[mode][0])
    readonly property real tH: hh + (mode === "idle" ? 0 : pn[mode][1])
    readonly property real tR: t.sq ? 2 : Math.min(mode === "idle" ? hh / 2 : radByMode[mode], tH - 20)

    // growing and shrinking spring differently (gro/shr in the design).
    // Tween instead of Behavior: the curve depends on the state (see Tween.qml).
    property real lastArea: -1
    Tween { id: twW }
    Tween { id: twH; value: 38 }
    Tween { id: twR; value: 18 }
    readonly property real bw: twW.value
    readonly property real bh: twH.value
    readonly property real br: twR.value
    function syncSize() {
        const a = tW * tH;
        if (lastArea < 0) { lastArea = a; twW.jump(tW); twH.jump(tH); twR.jump(tR); return; }
        if (a === lastArea && twW.target === tW && twH.target === tH && twR.target === tR) return;
        const shr = a !== lastArea ? a < lastArea : shrinkingNow;
        shrinkingNow = shr; lastArea = a;
        if (twW.target !== tW) twW.to(tW, shr ? 470 : 560, shr ? 46 : 0, shr ? Motion.soft : Motion.grow);
        if (twH.target !== tH) twH.to(tH, shr ? 390 : 660, shr ? 0 : 36, shr ? Motion.soft : Motion.grow);
        if (twR.target !== tR) twR.to(tR, shr ? 430 : 600, 0, shr ? Motion.soft : Motion.grow);
    }
    property bool shrinkingNow: false
    onTWChanged: syncSize()
    onTHChanged: syncSize()
    onTRChanged: syncSize()

    // ---- Marker: the front edge pulls fast, the back edge follows
    // (right: left TRAIL 560 ms soft, right SNAP; left the other way round)
    // lead/trail = duration of the front/back edge (design: 376 / 560 ms)
    function edges(twL, twRt, l, r, dir, lead, trail) {
        const a = lead || Motion.snapMs, b = trail || 560;
        twL.to(l, dir > 0 ? b : a, 0, dir > 0 ? Motion.soft : Motion.snap);
        twRt.to(r, dir > 0 ? a : b, 0, dir > 0 ? Motion.snap : Motion.soft);
    }
    // workspace change in the header: keep it short (wish 20.11.: "should not take long")
    readonly property int wsMs: 220
    property real lastAx: NaN
    Tween { id: twML }
    Tween { id: twMR }
    readonly property real markL: twML.value
    readonly property real markR: twMR.value
    readonly property real ax: lay.ax
    function syncMark() {
        const l = ax - wsc.mp, r = ax - wsc.mp + wsc.aw + 2 * wsc.mp;
        if (isNaN(lastAx)) { twML.jump(l); twMR.jump(r); }
        else if (l !== twML.target || r !== twMR.target) edges(twML, twMR, l, r, ax > lastAx ? 1 : (ax < lastAx ? -1 : 1), 180, 260);
        lastAx = ax;
    }
    onAxChanged: syncMark()

    // ---- Ring around the active card (same trailing)
    readonly property var cardX: {
        const o = {};
        let xx = cpad;
        for (let n = 1; n <= 9; n++) { const on = vis.indexOf(n) >= 0; o[n] = { x: xx, on: on }; if (on) xx += card + cgap; }
        return o;
    }
    // workspace 10 or special workspaces have no card (the island shows 1-9)
    readonly property real ringX: (cardX[ring] || cardX[cur] || cardX[1]).x
    property real lastRingX: NaN
    Tween { id: twRL }
    Tween { id: twRR }
    readonly property real ringL: twRL.value
    readonly property real ringR: twRR.value
    function syncRing() {
        const l = ringX - 4, r = ringX + card + 4;
        if (isNaN(lastRingX)) { twRL.jump(l); twRR.jump(r); }
        else if (l !== twRL.target || r !== twRR.target) edges(twRL, twRR, l, r, ringX > lastRingX ? 1 : (ringX < lastRingX ? -1 : 1));
        lastRingX = ringX;
    }
    onRingXChanged: syncRing()

    Component.onCompleted: {
        cur = active; ring = active;
        syncSize(); syncMark(); syncRing();
    }
    // after the change, when all derived sizes are set again
    onThemeIdChanged: Qt.callLater(() => { syncMark(); syncRing(); })

    // ---- Behavior (switchTo, armClose, step from the design)
    property real lastTouch: 0
    property bool dragging: false
    function touch() { lastTouch = Date.now(); }
    Timer { id: closeT; onTriggered: { if (isv.dragging) { closeT.interval = 700; closeT.restart(); return; } if (isv.mode === "ws" && !isv.pinned) isv.mode = "idle"; } }
    function armClose(ms) { closeT.interval = ms; closeT.restart(); }
    Timer { id: ringT; interval: 230; onTriggered: isv.ring = isv.cur }
    function switchTo(n, auto) {
        if (!auto) touch();
        const opening = mode !== "ws";
        if (n === cur && !opening) { armClose(1500); return; }
        ringT.stop();
        if (opening) { ring = cur; ringT.restart(); } else ring = n;
        cur = n; mode = "ws"; pinned = false;
        armClose(opening ? 1700 : 1500);
    }
    // workspace change from outside (shortcut): only the marker glides,
    // the island does not open for it (too sluggish on every change)
    onActiveChanged: {
        if (active === cur) return;
        if (mode === "ws") switchTo(active, true);
        else { cur = active; ring = active; }
    }
    function pick(n) {
        if (n !== cur) workspaceRequested(n);
        switchTo(n, false);
    }
    Timer { id: bumpT; interval: 170; onTriggered: isv.bump = 0 }
    function step(d) {
        const v = vis, i = v.indexOf(cur);
        let n = v[i + d];
        if (n === undefined) n = Math.max(1, Math.min(9, cur + d));
        if (n === cur) { touch(); bump = d; bumpT.restart(); return; }
        pick(n);
    }
    function pickAt(px) {
        let best = -1, bd = 1e9;
        for (const c of lay.cent) { const d = Math.abs(c[1] - px); if (d < bd) { bd = d; best = c[0]; } }
        if (best > 0 && best !== cur) pick(best);
    }
    function islandClick() {
        touch();
        const nx = cycle[(cycle.indexOf(mode) + 1) % cycle.length];
        closeT.stop();
        ring = cur; mode = nx; pinned = nx === "ws";
    }
    function close() { touch(); closeT.stop(); mode = "idle"; }
    function open(m) {
        touch(); closeT.stop();
        if (m === "themes") themeSel = Math.max(0, themeIds.indexOf(currentId));
        ring = cur; mode = m; pinned = true; keyboard = true;
        keys.forceActiveFocus();
    }
    function toggle(m) { if (mode === m) close(); else open(m); }
    onModeChanged: if (mode === "idle") keyboard = false
    readonly property var keyCycle: ["ws", "media", "volume", "notif", "dash", "themes"]
    function handleKey(e) {
        const k = e.key, shift = e.modifiers & Qt.ShiftModifier;
        if (k === Qt.Key_Escape) { close(); return true; }
        if (k === Qt.Key_Tab || k === Qt.Key_Backtab) {
            const i = keyCycle.indexOf(mode), d = (k === Qt.Key_Backtab || shift) ? -1 : 1;
            open(keyCycle[(i + d + keyCycle.length) % keyCycle.length]);
            return true;
        }
        if (k >= Qt.Key_1 && k <= Qt.Key_9 && (mode === "ws" || mode === "idle")) { pick(k - Qt.Key_0); if (mode === "idle") mode = "ws"; return true; }
        if (mode === "ws") {
            if (k === Qt.Key_Left) { step(-1); return true; }
            if (k === Qt.Key_Right) { step(1); return true; }
            if (k === Qt.Key_Return || k === Qt.Key_Enter) { close(); return true; }
        } else if (mode === "media") {
            if (k === Qt.Key_Space || k === Qt.Key_Return || k === Qt.Key_Enter) { playToggled(); return true; }
            if (k === Qt.Key_Left) { mediaStep(-1); return true; }
            if (k === Qt.Key_Right) { mediaStep(1); return true; }
        } else if (mode === "volume") {
            const d = (k === Qt.Key_Up || k === Qt.Key_Right) ? 0.05 : (k === Qt.Key_Down || k === Qt.Key_Left) ? -0.05 : 0;
            if (d) { volumeRequested(Math.max(0, Math.min(1, Math.round((volume + d) * 20) / 20))); return true; }
        } else if (mode === "themes") {
            if (k === Qt.Key_Left) { themeSel = (themeSel + themeIds.length - 1) % themeIds.length; return true; }
            if (k === Qt.Key_Right) { themeSel = (themeSel + 1) % themeIds.length; return true; }
            if (k === Qt.Key_Return || k === Qt.Key_Enter || k === Qt.Key_Space) { themeRequested(themeIds[themeSel]); return true; }
        }
        if (k === Qt.Key_Return || k === Qt.Key_Enter) { close(); return true; }
        return false;
    }
    Item {
        id: keys
        focus: true
        Keys.onPressed: e => { if (isv.handleKey(e)) e.accepted = true; }
    }
    function setMode(m) { touch(); closeT.stop(); mode = m; pinned = m === "ws"; }

    // clock: advance at the full minute
    Timer {
        interval: 60000 - (Date.now() % 60000) + 50
        running: true
        repeat: true
        onTriggered: { isv.now = new Date(); interval = 60000 - (Date.now() % 60000) + 50; }
    }

    // running animations (visualizer) share one clock;
    // it only runs while something moves.
    property real clock: 0
    property real vizClock: 0
    readonly property bool playing: !!media.playing
    FrameAnimation {
        running: isv.visible && !isv.covered && isv.playing
        onTriggered: {
            isv.clock += frameTime;
            if (isv.playing) isv.vizClock += frameTime;
        }
    }
    // CSS keyframes ci-eq: height per section with ease-in-out
    readonly property var eqT: [0, 0.22, 0.41, 0.63, 0.80, 1]
    readonly property var eqH: [4, 17, 8, 22, 11, 19]
    function easeIO(x) {
        // cubic-bezier(.42, 0, .58, 1): x -> y via Newton
        let u = x;
        for (let i = 0; i < 6; i++) {
            const bx = 3 * 0.42 * u * (1 - u) * (1 - u) + 3 * 0.58 * u * u * (1 - u) + u * u * u - x;
            const d = 3 * 0.42 * (1 - u) * (1 - 3 * u) + 3 * 0.58 * u * (2 - 3 * u) + 3 * u * u;
            if (Math.abs(d) < 1e-6) break;
            u -= bx / d;
        }
        u = Math.max(0, Math.min(1, u));
        return 3 * u * u * (1 - u) + u * u * u;
    }
    function eqHeight(i, time) {
        const dur = [0.92, 0.71, 1.08, 0.83, 0.97, 0.76, 1.02][i % 7] * t.vslow;
        const tt = time + i * 0.37, it = Math.floor(tt / dur);
        let p = tt / dur - it;
        if (it % 2) p = 1 - p;
        for (let k = 1; k < eqT.length; k++) {
            if (p <= eqT[k]) {
                const f = (p - eqT[k - 1]) / (eqT[k] - eqT[k - 1]);
                return eqH[k - 1] + (eqH[k] - eqH[k - 1]) * easeIO(f);
            }
        }
        return eqH[eqH.length - 1];
    }

    // ================================================================ Island
    Item {
        id: isl
        anchors.horizontalCenter: parent.horizontalCenter
        // distance to the top edge (Look.gap): the island floats, otherwise it sits at the edge as a notch
        y: Look.gap
        width: isv.bw
        height: isv.bh
        transformOrigin: Item.Top
        scale: iv1.value
        Tween { id: iv1; follow: press.pressed ? 0.984 : 1; ms: 360; curve: Motion.grow }

        TapHandler { id: press; gesturePolicy: TapHandler.WithinBounds }

        // ---- Surface: one shape of body and ears, opaque on top, very slightly transparent at the bottom.
        // In the dashboard and bars their surface carries the island.
        Kit.Pane {
            anchors.fill: parent
            visible: !isv.chromeless
            color: isv.t.bg
            radius: isv.br
            ear: isv.ears && !Look.floating ? IT.EAR_R : 0
        }

        Item {
            id: inner
            anchors.fill: parent
            readonly property bool masking: isv.bh > isv.hh + 0.5
            layer.enabled: masking
            layer.effect: MultiEffect {
                maskEnabled: true
                maskSource: maskShape
                maskThresholdMin: 0.5
                maskSpreadAtMin: 1.0
            }

            // ---- Kopfzeile
            Item {
                id: head
                anchors.horizontalCenter: parent.horizontalCenter
                width: iv2.value
                height: iv3.value
                Tween { id: iv2; follow: isv.w0 }
                Tween { id: iv3; follow: isv.hh }

                // ---- Workspaces
                Item {
                    id: wsBox
                    x: iv4.value
                    width: iv5.value
                    height: parent.height
                    Tween { id: iv4; follow: isv.music ? isv.pad + isv.sMax - isv.wsW : isv.pad + (isv.sMax - isv.wsW) / 2 }
                    Tween { id: iv5; follow: isv.wsW }

                    // Slots
                    Repeater {
                        model: 9
                        Slot {
                            required property int index
                            n: index + 1
                            view: isv
                            ws: isv.wsAt(index + 1)
                            l: isv.lay.sl[index]
                        }
                    }

                    // Markierung
                    CssBox {
                        readonly property var m: IT.MARK[isv.themeId] || {}
                        x: isv.markL
                        width: isv.markR - isv.markL
                        y: iv19.value
                        height: isv.wsc.mh
                        Tween { id: iv18; follow: isv.bump * 5; ms: 260; curve: Motion.grow }
                        Tween { id: iv19; follow: (isv.wsc.mk === "under" ? isv.cy + isv.wsc.ah / 2 + 3 : isv.cy + isv.dy) - isv.wsc.mh / 2 }
                        transform: Translate {
                            x: iv18.value
                        }

                        fill: m.fill || "transparent"
                        stops: m.stops || null
                        r: m.r || 0
                        bw: m.border ? m.border[0] : 0
                        bc: m.border ? m.border[1] : "transparent"
                        inset: m.inset ? m.inset[0] : 0
                        insetC: m.inset ? m.inset[1] : "transparent"
                        rings: m.rings || []
                    }

                    // Mausrad, Ziehen
                    MouseArea {
                        anchors.fill: parent
                        property real lastWheel: 0
                        onWheel: wheel => {
                            const now = Date.now();
                            if (now - lastWheel < 220) return;
                            lastWheel = now;
                            isv.step(wheel.angleDelta.y < 0 || wheel.angleDelta.x < 0 ? 1 : -1);
                        }
                        onPressed: mouse => { isv.dragging = true; isv.pickAt(mouse.x); }
                        onPositionChanged: mouse => { if (pressed) isv.pickAt(mouse.x); }
                        onReleased: { isv.dragging = false; isv.armClose(1500); }
                        onCanceled: { isv.dragging = false; isv.armClose(1500); }
                    }
                }

                // ---- Clock
                Item {
                    id: clk
                    x: iv22.value
                    width: isv.clockW
                    height: iv23.value
                    Tween { id: iv22; follow: (isv.w0 - isv.clockW) / 2 }
                    Tween { id: iv23; follow: isv.hh }

                    Row {
                        anchors.horizontalCenter: parent.horizontalCenter
                        y: iv24.value
                        height: 20
                        Tween { id: iv24; follow: isv.cy - 10 }
                        // Stunden-Zehner, -Einer, Doppelpunkt, Minuten-Zehner, -Einer
                        ClockDigit { count: 3; value: Math.floor(isv.now.getHours() / 10); fam: isv.clockFont; wt: 600; px: isv.t.clk.size; ls: isv.t.clk.ls; color: isv.t.clk.color }
                        ClockDigit { count: 10; value: isv.now.getHours() % 10; fam: isv.clockFont; wt: 600; px: isv.t.clk.size; ls: isv.t.clk.ls; color: isv.t.clk.color }
                        ClockDigit { colon: true; fam: isv.clockFont; wt: 600; px: isv.t.clk.size; ls: isv.t.clk.ls; color: isv.t.clk.color }
                        ClockDigit { count: 6; value: Math.floor(isv.now.getMinutes() / 10); fam: isv.clockFont; wt: 600; px: isv.t.clk.size; ls: isv.t.clk.ls; color: isv.t.clk.color }
                        ClockDigit { count: 10; value: isv.now.getMinutes() % 10; fam: isv.clockFont; wt: 600; px: isv.t.clk.size; ls: isv.t.clk.ls; color: isv.t.clk.color }
                    }
                    MouseArea { anchors.fill: parent; cursorShape: Qt.PointingHandCursor; onClicked: isv.islandClick() }
                }

                // ---- Visualizer
                Item {
                    id: viz
                    x: iv26.value
                    width: isv.vizW
                    height: iv27.value
                    Tween { id: iv26; follow: isv.music ? isv.w0 - isv.pad - isv.sMax : isv.w0 - isv.pad - isv.sMax + (isv.sMax - isv.vizW) / 2 }
                    Tween { id: iv27; follow: isv.hh }

                    Row {
                        anchors.horizontalCenter: parent.horizontalCenter
                        y: iv28.value
                        height: 24
                        spacing: 3
                        Tween { id: iv28; follow: isv.cy - 12 }
                        Repeater {
                            model: 7
                            VizBar {
                                required property int index
                                visible: index < isv.t.viz.length
                                view: isv
                                i: index
                                c: isv.t.viz[index] || "transparent"
                                anchors.verticalCenter: parent.verticalCenter
                            }
                        }
                    }
                    MouseArea {
                        anchors.fill: parent
                        cursorShape: Qt.PointingHandCursor
                        onClicked: { isv.touch(); closeT.stop(); isv.mode = isv.mode === "media" ? "idle" : "media"; }
                    }
                }

                // ---- Now playing, left: cover, next to it the title (scrolls when too long) and artist
                Item {
                    id: nowBox
                    x: isv.pad
                    width: isv.coverW + isv.nowW
                    height: isv.hh
                    opacity: nowF.value
                    visible: opacity > 0.01
                    Tween { id: nowF; follow: isv.music ? 1 : 0; ms: 320 }
                    transform: Translate { x: (1 - nowF.value) * -8 }

                    Item {
                        id: coverBox
                        y: isv.cy - height / 2
                        width: isv.coverSz; height: isv.coverSz
                        Rectangle {
                            id: miniBg
                            anchors.fill: parent
                            radius: isv.t.sq ? 0 : Math.round(parent.width * 0.26)
                            color: isv.t.fl2 || "#222222"
                            Txt { anchors.centerIn: parent; text: "♪"; px: 14; color: isv.t.solid || "#ffffff"; visible: miniArt.status !== Image.Ready }
                        }
                        Image {
                            id: miniArt
                            anchors.fill: parent
                            source: isv.media.art || ""
                            sourceSize: Qt.size(64, 64)
                            fillMode: Image.PreserveAspectCrop
                            visible: false
                            asynchronous: true
                        }
                        MultiEffect {
                            anchors.fill: parent
                            source: miniArt
                            visible: miniArt.status === Image.Ready
                            maskEnabled: true
                            maskSource: miniMask
                            maskThresholdMin: 0.5
                            maskSpreadAtMin: 1.0
                        }
                        Rectangle { id: miniMask; anchors.fill: parent; radius: miniBg.radius; visible: false; layer.enabled: true }
                    }

                    Item {
                        id: marq
                        x: isv.coverW; y: isv.cy - 15
                        width: isv.nowW; height: 17
                        clip: true
                        readonly property bool longText: tTitle.implicitWidth > width
                        // a long title fades out softly at the edges; on the left only while it is shifted
                        layer.enabled: longText
                        layer.effect: ShaderEffect {
                            property real uW: marq.width
                            property real uFL: Math.min(14, marq.off)
                            property real uFR: 18
                            property real uV: 0
                            fragmentShader: Qt.resolvedUrl("../kit/shaders/fade.frag.qsb")
                        }
                        Txt {
                            id: tTitle
                            y: 1
                            fam: isv.t.font; wt: 700; px: 13
                            color: isv.t.clk ? isv.t.clk.color : "#ffffff"
                            text: isv.media.title || ""
                            x: marq.longText ? -marq.off : 0
                        }
                        Txt {
                            visible: marq.longText
                            y: 1
                            fam: isv.t.font; wt: 700; px: 13
                            color: isv.t.clk ? isv.t.clk.color : "#ffffff"
                            text: isv.media.title || ""
                            x: tTitle.implicitWidth + 40 - marq.off
                        }
                        property real off: 0
                        SequentialAnimation on off {
                            running: marq.longText && nowBox.visible && !isv.covered
                            loops: Animation.Infinite
                            PauseAnimation { duration: 2200 }
                            NumberAnimation { from: 0; to: tTitle.implicitWidth + 40; duration: (tTitle.implicitWidth + 40) * 30 }
                        }
                    }
                    Txt {
                        x: isv.coverW; y: isv.cy + 3
                        width: isv.nowW; height: 13
                        fam: isv.t.font; wt: isv.t.fw; px: 11
                        color: isv.t.ndim
                        text: isv.media.artist || ""
                        elide: Text.ElideRight
                    }
                    MouseArea {
                        anchors.fill: parent
                        cursorShape: Qt.PointingHandCursor
                        onClicked: { isv.touch(); closeT.stop(); isv.mode = isv.mode === "media" ? "idle" : "media"; }
                    }
                }

                // ---- Now playing, right: progress with elapsed and remaining time.
                // MPRIS reports the position every second; in between the bar keeps running with the island's clock
                // so it glides instead of jumping.
                Item {
                    id: progBox
                    x: iv26.value + isv.vizW + 14
                    width: isv.progW
                    height: isv.hh
                    opacity: nowF.value
                    visible: opacity > 0.01
                    transform: Translate { x: (1 - nowF.value) * 8 }
                    readonly property real len: (isv.media.len || 0)
                    property real base: 0
                    property real baseClock: 0
                    readonly property real pos: isv.media.pos || 0
                    onPosChanged: { base = pos; baseClock = isv.vizClock; }
                    readonly property real now: len > 0 ? Math.max(0, Math.min(len, base + (isv.playing ? isv.vizClock - baseClock : 0))) : 0
                    function fmt(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

                    Txt {
                        id: tEl
                        y: isv.cy - 7; height: 14
                        verticalAlignment: Text.AlignVCenter
                        fam: isv.t.font; wt: isv.t.fw; px: 10
                        color: isv.t.ndim
                        text: progBox.len > 0 ? progBox.fmt(progBox.now) : "–"
                    }
                    Txt {
                        id: tRe
                        anchors.right: parent.right
                        y: isv.cy - 7; height: 14
                        verticalAlignment: Text.AlignVCenter
                        fam: isv.t.font; wt: isv.t.fw; px: 10
                        color: isv.t.ndim
                        text: progBox.len > 0 ? "-" + progBox.fmt(progBox.len - progBox.now) : ""
                    }
                    // rail with a fill in the gradient of the visualizer colors, round head at the end
                    Item {
                        id: rail
                        x: 34; width: parent.width - 34 - 38
                        y: isv.cy - 1.5; height: 3
                        readonly property real f: progBox.len > 0 ? progBox.now / progBox.len : 0
                        Rectangle { anchors.fill: parent; radius: isv.t.sq ? 0 : 1.5; color: isv.t.fl2 || "#333333"; antialiasing: true }
                        Rectangle {
                            width: Math.max(isv.t.sq ? 0 : 3, parent.width * rail.f); height: 3
                            radius: isv.t.sq ? 0 : 1.5; antialiasing: true
                            gradient: Gradient {
                                orientation: Gradient.Horizontal
                                GradientStop { position: 0; color: isv.t.viz[0] || isv.t.solid || "#ffffff" }
                                GradientStop { position: 1; color: isv.t.viz[isv.t.viz.length - 1] || isv.t.solid || "#ffffff" }
                            }
                        }
                        Rectangle {
                            readonly property real d: 7
                            x: parent.width * rail.f - d / 2; y: (parent.height - d) / 2
                            width: d; height: d; radius: isv.t.sq ? 0 : d / 2; antialiasing: true
                            color: isv.t.clk ? isv.t.clk.color : "#ffffff"
                        }
                    }
                    MouseArea {
                        anchors.fill: parent
                        cursorShape: Qt.PointingHandCursor
                        onClicked: { isv.touch(); closeT.stop(); isv.mode = isv.mode === "media" ? "idle" : "media"; }
                    }
                }
            }

            // ---- Panels below the header
            Item {
                id: area
                y: iv30.value
                width: parent.width
                height: Math.max(0, parent.height - y)
                Tween { id: iv30; follow: isv.hh }

                // theme choice (interim until the design's theme switcher):
                // per theme the island in miniature, name in the theme's font
                Panel {
                    view: isv; key: "themes"
                    Repeater {
                        model: isv.themeIds.length
                        Item {
                            id: chip
                            required property int index
                            readonly property string tid: isv.themeIds[index]
                            readonly property var tt: IT.T[tid]
                            readonly property bool sel: index === isv.themeSel
                            x: isv.cpad + index * (96 + isv.cgap)
                            y: 12
                            width: 96; height: 92
                            CssBox {
                                width: 96; height: 60
                                r: 14
                                fill: chip.tt.bg
                                rings: chip.sel ? chip.tt.ring : [[1, isv.t.fl2]]
                                Rectangle {
                                    anchors.horizontalCenter: parent.horizontalCenter
                                    width: 58; height: 18
                                    bottomLeftRadius: 9; bottomRightRadius: 9
                                    color: "#000000"
                                    Rectangle {
                                        anchors.centerIn: parent
                                        width: 30; height: 4; radius: 2
                                        color: chip.tt.solid
                                    }
                                }
                                Row {
                                    anchors.horizontalCenter: parent.horizontalCenter
                                    y: 32; spacing: 4
                                    Repeater {
                                        model: 5
                                        Rectangle {
                                            required property int index
                                            width: 8; height: 14; radius: chip.tt.sq ? 0 : 2
                                            color: chip.tt.viz[index % chip.tt.viz.length]
                                        }
                                    }
                                }
                                MouseArea {
                                    anchors.fill: parent
                                    cursorShape: Qt.PointingHandCursor
                                    onClicked: { isv.themeSel = chip.index; isv.themeRequested(chip.tid); }
                                }
                            }
                            Txt {
                                y: 70
                                width: 96
                                horizontalAlignment: Text.AlignHCenter
                                elide: Text.ElideRight
                                fam: chip.tt.font; wt: chip.tt.fw; px: 11
                                color: chip.sel ? isv.t.tx : isv.t.tx2
                                text: isv.themeNames[chip.index] + (chip.tid === isv.currentId ? " ·" : "")
                            }
                        }
                    }
                }

                Panel {
                    view: isv; key: "ws"
                    // ring around the active card
                    CssBox {
                        x: isv.ringL; y: 8
                        width: isv.ringR - isv.ringL; height: 56
                        r: isv.t.sq ? 0 : 15
                        rings: isv.t.ring
                    }
                    Repeater {
                        model: 9
                        WsCard {
                            required property int index
                            view: isv
                            n: index + 1
                        }
                    }
                }

                Panel {
                    view: isv; key: "media"
                    Row {
                        anchors.verticalCenter: parent.verticalCenter
                        x: 24; width: parent.width - 48
                        spacing: 16
                        Item {
                            width: 60; height: 60
                            anchors.verticalCenter: parent.verticalCenter
                            Rectangle {
                                id: cover
                                anchors.fill: parent
                                radius: 14
                                color: isv.t.fl2
                                Txt { anchors.centerIn: parent; text: "♪"; px: 22; color: isv.t.solid; visible: art.status !== Image.Ready }
                            }
                            Image {
                                id: art
                                anchors.fill: parent
                                source: isv.media.art || ""
                                sourceSize: Qt.size(120, 120)
                                fillMode: Image.PreserveAspectCrop
                                visible: false
                                asynchronous: true
                            }
                            MultiEffect {
                                anchors.fill: parent
                                source: art
                                visible: art.status === Image.Ready
                                maskEnabled: true
                                maskSource: coverMask
                                maskThresholdMin: 0.5
                                maskSpreadAtMin: 1.0
                            }
                            Rectangle { id: coverMask; anchors.fill: parent; radius: cover.radius; visible: false; layer.enabled: true }
                        }
                        Column {
                            width: parent.width - 60 - 34 - 32
                            anchors.verticalCenter: parent.verticalCenter
                            spacing: 4
                            Txt { width: parent.width; elide: Text.ElideRight; px: 15; wt: 600; color: isv.t.tx; text: isv.media.title || "It is quiet right now" }
                            Txt { width: parent.width; elide: Text.ElideRight; px: 13; color: isv.t.tx2; text: isv.media.artist || "" }
                            Item { width: 1; height: 4 }
                            Rectangle {
                                width: parent.width; height: 3
                                radius: isv.t.sq ? 0 : 2
                                color: isv.t.fl2
                                clip: true
                                Rectangle { height: parent.height; width: parent.width * Math.max(0, Math.min(1, isv.media.progress || 0)); color: isv.t.solid }
                            }
                        }
                        Rectangle {
                            width: 34; height: 34
                            anchors.verticalCenter: parent.verticalCenter
                            radius: isv.t.sq ? 0 : 17
                            color: isv.t.fl2
                            SvgPath {
                                x: 7; y: 7; width: 20; height: 20; vscale: 20 / 24
                                d: isv.playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M7 4.5v15l12-7.5z"
                                fill: isv.t.tx
                            }
                            MouseArea { anchors.fill: parent; cursorShape: Qt.PointingHandCursor; onClicked: { isv.touch(); isv.playToggled(); } }
                        }
                    }
                }

                Panel {
                    view: isv; key: "volume"
                    Row {
                        anchors.verticalCenter: parent.verticalCenter
                        x: 22; width: parent.width - 44
                        spacing: 14
                        Item {
                            width: 18; height: 18
                            anchors.verticalCenter: parent.verticalCenter
                            SvgPath { width: 18; height: 18; vscale: 18 / 24; d: "M4 9h4l5-4v14l-5-4H4z"; fill: isv.t.tx }
                            SvgPath { width: 18; height: 18; vscale: 18 / 24; d: "M16.5 8.5a5 5 0 0 1 0 7"; stroke: isv.t.tx; strokeWidth: 2; cap: "round" }
                        }
                        Rectangle {
                            width: parent.width - 18 - 26 - 28; height: 5
                            anchors.verticalCenter: parent.verticalCenter
                            radius: isv.t.sq ? 0 : 2
                            color: isv.t.fl2
                            clip: true
                            Rectangle { height: parent.height; width: parent.width * Math.max(0, Math.min(1, isv.volume)); color: isv.t.solid }
                        }
                        Txt {
                            width: 26
                            anchors.verticalCenter: parent.verticalCenter
                            horizontalAlignment: Text.AlignRight
                            px: 13; wt: 600; color: isv.t.tx
                            text: Math.round(isv.volume * 100)
                        }
                    }
                }

                Panel {
                    view: isv; key: "notif"
                    Row {
                        anchors.verticalCenter: parent.verticalCenter
                        x: 24; width: parent.width - 48
                        spacing: 14
                        Rectangle {
                            width: 38; height: 38
                            anchors.verticalCenter: parent.verticalCenter
                            radius: 19
                            color: isv.t.fl2
                            // Glocke
                            SvgPath { x: 9; y: 9; width: 20; height: 20; vscale: 20 / 24; fill: isv.t.solid
                                      d: "M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 18a2 2 0 0 0 4 0z" }
                        }
                        Column {
                            width: parent.width - 38 - 14
                            anchors.verticalCenter: parent.verticalCenter
                            spacing: 3
                            Txt { width: parent.width; elide: Text.ElideRight; px: 14; wt: 600; color: isv.t.tx; text: isv.notif.summary || "Keine Mitteilungen" }
                            Txt { width: parent.width; elide: Text.ElideRight; px: 13; color: isv.t.tx2; text: isv.notif.body || "" ; visible: text !== "" }
                        }
                    }
                }

                Panel {
                    view: isv; key: "dash"
                    Grid {
                        x: 22; y: 20
                        columns: 4
                        rowSpacing: 12; columnSpacing: 12
                        Repeater {
                            model: 8
                            StatTile {
                                required property int index
                                view: isv
                                i: index
                                width: (820 - 44 - 36) / 4
                                height: (300 - 42 - 12) / 2
                            }
                        }
                    }
                }
            }
        }

        Rectangle {
            id: maskShape
            anchors.fill: parent
            visible: false
            layer.enabled: true
            color: "#ffffff"
            topLeftRadius: Look.floating ? isv.br : 0
            topRightRadius: Look.floating ? isv.br : 0
            bottomLeftRadius: isv.br
            bottomRightRadius: isv.br
            antialiasing: true
        }
    }
}
