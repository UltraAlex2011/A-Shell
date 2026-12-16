// A panel the island turns into: the same body springs from the pill to the target size (width leads,
// height follows). While the shape grows, the island's content (workspaces, clock, visualizer) dissolves
// and the panel's content takes its place - all the way up, without a pill above it.
// Closing the other way round and faster; at the end the island stands exactly as before.
// Esc or a click beside it closes. Content: children of this building block.
import Quickshell
import Quickshell.Wayland
import QtQuick
import qs.theme
import qs.motion
import qs.island as Isl
import "../island/IslandThemes.js" as IT

Scope {
    id: ip
    property var island: null
    property string themeId: Theme.current
    // files (skins, logic, shaders) come from the base theme (Clean uses Matugen's)
    readonly property string assetId: Theme.bases[themeId] || themeId
    property string ns: "a-shell-panel"
    property real panelW: 1200
    property real panelH: 240
    property real panelR: 28
    // room at the top that the content (in its coordinates) leaves free: it moves up by that much
    property real lift: 0
    property bool open: false
    property bool shown: false
    property var pill: ({ w: 300, h: 38, r: 19 })
    // wallpaper of this panel: glass in the content (buttons as lenses) also refracts the same picture
    readonly property Item backdrop: backdropItem
    default property alias content: inner.data
    readonly property real reveal: sc.sm((sc.kx - 0.35) / 0.45)     // 0..1 Inhalt
    // light of the bar (shaders/panel.frag): accent, selection in content coordinates, pulse
    property color accent: "#ffffff"
    property color accent2: accent
    property rect selRect: Qt.rect(-999, -999, 0, 0)
    property real selRadius: 8
    // staggered fade-in: element i of n appears shortly after its predecessor
    function stag(i, n) { const d = 0.055, k = Math.max(0, Math.min(i, n - 1)); return sc.sm((reveal - k * d) / Math.max(0.2, 1 - (n - 1) * d)); }
    function flash() { lightFx.uFlash = 1; pulse.restart(); }
    signal keyPressed(var ev)
    signal opened()

    function toggle() { open ? close() : show(); }
    function show() {
        if (island) pill = island.pill();
        sc.kx = 0; sc.kv = 0; sc.ka = 0; sc.kav = 0; sc.kb = 0; sc.kbv = 0; sc.tg = 1; sc.settled = false;
        open = true; shown = true;
        sweep.restart();
        opened();
    }
    function close() {
        if (!open) return;
        open = false;
        if (sc.tg) { sc.kav += 0.5; sc.kbv += 0.28; }
        sc.tg = 0; sc.settled = false;
    }

    PanelWindow {
        id: win
        screen: {
            const s = Quickshell.screens;
            let m = s[0];
            for (const x of s) if (x.width * x.height > m.width * m.height) m = x;
            return m;
        }
        visible: ip.shown
        anchors { top: true; left: true; right: true; bottom: true }
        exclusionMode: ExclusionMode.Ignore
        color: "transparent"
        WlrLayershell.layer: WlrLayer.Overlay
        WlrLayershell.namespace: ip.ns
        WlrLayershell.keyboardFocus: ip.open ? WlrKeyboardFocus.Exclusive : WlrKeyboardFocus.None

        Item {
            id: sc
            anchors.fill: parent
            focus: true
            Keys.onPressed: (ev) => { if (ev.key === Qt.Key_Escape) { ip.close(); ev.accepted = true; } else ip.keyPressed(ev); }

            // springs as in the design (iqStep): x = content, a = width, b = height
            property real kx: 0
            property real kv: 0
            property real ka: 0
            property real kav: 0
            property real kb: 0
            property real kbv: 0
            property int tg: 1
            property bool settled: true
            function sm(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
            FrameAnimation {
                running: !sc.settled && ip.shown
                onTriggered: {
                    if (ip.island && sc.tg === 1 && !ip.island.handedOff) ip.island.handedOff = true;
                    const dt = Math.min(0.05, frameTime) * Motion.slowmo, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n, op = sc.tg === 1;
                    let x = sc.kx, v = sc.kv, a = sc.ka, av = sc.kav, b = sc.kb, bv = sc.kbv;
                    for (let i = 0; i < n; i++) {
                        v += (-(op ? 150 : 230) * (x - sc.tg) - (op ? 19.5 : 30) * v) * h; x += v * h;
                        const ta = op ? 1 : (b < 0.5 ? 0 : 1);
                        av += (-(op ? 250 : 240) * (a - ta) - (op ? 22.5 : 28.5) * av) * h; a += av * h;
                        const tb = op ? (a > 0.14 ? 1 : 0) : 0;
                        bv += (-(op ? 165 : 310) * (b - tb) - (op ? 19.5 : 35) * bv) * h; b += bv * h;
                    }
                    sc.kx = x; sc.kv = v; sc.ka = a; sc.kav = av; sc.kb = b; sc.kbv = bv;
                    const rest = (q, t) => Math.abs(q - t) < 0.0006;
                    if (rest(x, sc.tg) && rest(a, sc.tg) && rest(b, sc.tg) && Math.abs(v) < 0.004) {
                        sc.settled = true;
                        if (!sc.tg) { if (ip.island) ip.island.handedOff = false; ip.shown = false; }
                    }
                }
            }
            readonly property real hw: Math.max(24, ip.pill.w / 2 + (ip.panelW / 2 - ip.pill.w / 2) * ka)
            readonly property real hh: Math.max(14, ip.pill.h + (ip.panelH - ip.lift - ip.pill.h) * kb)
            // content of the island: gives way as soon as the shape starts growing, and comes back when closing
            readonly property real islandIn: 1 - sm(Math.max(ka, kb * 0.8) / 0.4)
            readonly property real rr: ip.pill.r + (ip.panelR - ip.pill.r) * Math.max(0, Math.min(1, Math.min(ka, kb)))

            MouseArea { anchors.fill: parent; onClicked: ip.close() }

            Backdrop { id: backdropItem; screenName: win.screen ? win.screen.name : ""; screenSize: Qt.size(sc.width, sc.height); active: ip.shown
                       roi: Qt.rect(sc.width / 2 - ip.panelW / 2, Look.gap, ip.panelW, ip.panelH) }

            Item {
                id: body
                x: sc.width / 2 - sc.hw
                y: Look.gap
                width: 2 * sc.hw
                height: sc.hh
                MouseArea { anchors.fill: parent }   // a click into the panel does not close
                // surface like the island: one shape with ears, opaque on top, very slightly transparent at the bottom
                Pane {
                    anchors.fill: parent
                    color: (IT.T[ip.themeId] || IT.T.tokyonight).bg
                    radius: sc.rr
                    ear: Look.floating ? 0 : IT.EAR_R
                }
            }

            // content and light lie in the growing shape: nothing sticks out past its edge
            Item {
                id: clipBox
                x: body.x; y: body.y; width: body.width; height: body.height
                clip: true
                // light below the content: shimmer when opening, glow around the selection, pulse
                ShaderEffect {
                    id: lightFx
                    x: inner.x; y: -ip.lift; width: ip.panelW; height: ip.panelH
                    opacity: ip.reveal
                    visible: opacity > 0.002
                    property vector2d uSize: Qt.vector2d(width, height)
                    property real uR: ip.panelR
                    property color uAcc: ip.accent
                    property vector4d uSel: Qt.vector4d(ip.selRect.x, ip.selRect.y, ip.selRect.width, ip.selRect.height)
                    property real uSelR: ip.selRadius
                    property real uSweep: 0
                    property real uFlash: 0
                    fragmentShader: Qt.resolvedUrl("shaders/panel.frag.qsb")
                    NumberAnimation { id: sweep; target: lightFx; property: "uSweep"; from: 0; to: 1; duration: 1100 }
                    NumberAnimation { id: pulse; target: lightFx; property: "uFlash"; from: 1; to: 0; duration: 520 }
                }

                Item {
                    id: inner
                    x: sc.width / 2 - ip.panelW / 2 - clipBox.x
                    y: -ip.lift
                    width: ip.panelW
                    height: ip.panelH
                    // with effects the content reveals itself in the theme's style (reveal.frag), otherwise it fades in
                    readonly property bool morph: Fx.on && ip.reveal > 0.001 && ip.reveal < 0.999
                    opacity: Fx.on ? 1 : ip.reveal
                    visible: ip.reveal > 0.002
                    transform: Translate { y: (1 - ip.reveal) * -10 }
                    layer.enabled: morph
                    layer.effect: ShaderEffect {
                        property vector2d uSize: Qt.vector2d(ip.panelW, ip.panelH)
                        property real uP: ip.reveal
                        property real uStyle: Math.max(0, Theme.ids.indexOf(ip.assetId))
                        property color uAcc: ip.accent
                        property color uAcc2: ip.accent2
                        fragmentShader: Qt.resolvedUrl("shaders/reveal.frag.qsb")
                    }
                }
            }

            // The island's content while the shape is still a pill: dissolves while growing (slightly smaller,
            // upwards) and appears again when closing before the real island takes over
            Isl.IslandView {
                chromeless: true               // without own borders: sits seamlessly in the surface
                ears: false
                enabled: false
                visible: ip.shown && opacity > 0.002
                opacity: sc.islandIn
                transformOrigin: Item.Top
                scale: 0.94 + 0.06 * sc.islandIn
                transform: Translate { y: (1 - sc.islandIn) * -6 }
                width: sc.width; height: 120
                themeId: ip.themeId
                workspaces: ip.island ? ip.island.workspaces : []
                active: ip.island && ip.island.mainView() ? ip.island.mainView().active : 1
                media: ip.island ? ip.island.media : ({ title: "", artist: "", art: "", playing: false, progress: 0 })
                volume: ip.island ? ip.island.volume : 0
                notif: ip.island ? ip.island.lastNotif : ({ summary: "", body: "", image: "" })
                stats: ip.island ? ip.island.statList : []
            }
        }
    }
}
