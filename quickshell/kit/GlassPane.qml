// Glass surface (shaders/lens/*): lies exactly on its shape (anchors.fill). Material, tint, refraction, frost,
// color fringe, shadow and pattern strength come from Look; glass kind and pattern from the theme. Evenly tinted,
// without gradients. What really lies behind is refracted: wallpaper and windows (kit/Backdrop).
// Reactions: pointer (magnifier), ripple(x, y) (refraction wave), press, tempo of the shape, open (refraction starts).
// Runs at the frame rate while visible; stops under fullscreen and with effects off.
import QtQuick
import qs.theme

Item {
    id: gp
    property Item backdrop: null                 // Backdrop in the same window
    property string themeId: Theme.current
    // files (skins, logic, shaders) come from the base theme (Clean uses Matugen's)
    readonly property string assetId: Theme.bases[themeId] || themeId
    property vector4d radii: Qt.vector4d(0, 0, 0, 0)   // top left, top right, bottom right, bottom left
    // shoulders of the docked island (width, height; 0 = none)
    property real earW: 0
    property real earH: 20
    readonly property bool openTop: radii.x < 0.5 && radii.y < 0.5 && !Look.floating
    property real pad: Math.max(Math.round(28 * Look.shadow), Math.ceil(earW) + 2)
    property real open: 1
    property bool covered: false
    property real pressed: 0
    property real tintScale: 1                   // < 1: clearer than the surface below (glass in glass)
    property real patternScale: 1                // large surfaces with a lot of text: calmer pattern
    property bool hairline: true                 // black: hairline as the edge (the island has none)
    property real frostScale: 1                  // large surfaces: frosted more so text in front stands calm
    readonly property var pal: Look.pal(themeId)

    function ripple(x, y) { rip.x0 = x; rip.y0 = y; rip.restart(); }
    // determine the position on the screen again (after an ancestor moved)
    function sync() {
        if (!backdrop) return;
        const q = gp.mapToItem(backdrop, -pad, -pad);
        fx.uPos = Qt.vector2d(q.x, q.y);
    }
    onXChanged: sync()
    onYChanged: sync()
    onBackdropChanged: sync()
    onWidthChanged: { sync(); kick(); }
    onHeightChanged: { sync(); kick(); }
    Component.onCompleted: sync()

    // tempo of the shape change: raise briefly, fades out with the clock
    property real vel: 0
    property real lastW: width
    property real lastH: height
    property double lastMs: 0
    function kick() {
        const now = Date.now(), dt = Math.max(4, now - lastMs);
        const v = (Math.abs(width - lastW) + Math.abs(height - lastH)) / dt;    // px pro ms
        lastW = width; lastH = height; lastMs = now;
        vel = Math.min(1, Math.max(vel, v / 3.5));
    }

    HoverHandler { id: hov }
    property real hoverK: hov.hovered ? 1 : 0
    Behavior on hoverK { NumberAnimation { duration: 260; easing.type: Easing.OutCubic } }

    // ---- Takt
    readonly property bool live: visible && opacity > 0 && !covered && Fx.on
    readonly property bool busy: rip.running || vel > 0.002 || hov.hovered
    property real clock: 0
    property double t0: Date.now()
    FrameAnimation {
        running: gp.live
        onTriggered: {
            gp.clock = (Date.now() - gp.t0) / 1000;
            if (gp.vel > 0) gp.vel = Math.max(0, gp.vel * 0.86 - 0.002);
            if (gp.backdrop && gp.busy) gp.sync();
        }
    }

    NumberAnimation { id: rip; target: fx; property: "rAge"; from: 0; to: 1.6; duration: 1600; property real x0: 0; property real y0: 0 }

    // theme and material changes glide instead of jumping
    property color cBase: pal.bg || "#07080f"
    property color cLine: pal.line || "#3c4658"
    property color cAcc: pal.acc || "#7dcfff"
    property color cAcc2: pal.acc2 || cAcc
    property color cHi: pal.hi || "#ffffff"
    Behavior on cBase { ColorAnimation { duration: 450 } }
    Behavior on cLine { ColorAnimation { duration: 450 } }
    Behavior on cAcc { ColorAnimation { duration: 450 } }
    Behavior on cAcc2 { ColorAnimation { duration: 450 } }
    Behavior on cHi { ColorAnimation { duration: 450 } }
    property real glassK: Look.glass && !!(backdrop && backdrop.ready) ? 1 : 0
    Behavior on glassK { NumberAnimation { duration: 450; easing.type: Easing.InOutSine } }

    ShaderEffectSource { id: blank; visible: false; sourceItem: Rectangle { width: 4; height: 4; color: "black" } }

    ShaderEffect {
        id: fx
        x: -gp.pad; y: -gp.pad
        width: gp.width + 2 * gp.pad; height: gp.height + 2 * gp.pad
        property real rAge: 2
        property var uSrc: gp.backdrop && gp.backdrop.texture ? gp.backdrop.texture : blank
        property vector2d uSize: Qt.vector2d(width, height)
        property real uPad: gp.pad
        property real uT: gp.clock
        property vector4d uRad: gp.radii
        property vector2d uScreen: gp.backdrop ? Qt.vector2d(gp.backdrop.width, gp.backdrop.height) : Qt.vector2d(1, 1)
        property vector2d uPos: Qt.vector2d(0, 0)
        property real uGlass: gp.glassK
        property real uTint: Look.tint * gp.tintScale
        property real uRefr: Look.refraction
        property real uFrost: Look.frost * gp.frostScale
        property real uDisp: Look.dispersion
        property real uShadow: Math.min(1.5, Look.shadow)
        property real uOpen: gp.open
        property vector4d uMouse: Qt.vector4d(hov.point.position.x + gp.pad, hov.point.position.y + gp.pad, gp.hoverK * Fx.k, gp.pressed)
        property vector4d uRipple: Qt.vector4d(rip.x0 + gp.pad, rip.y0 + gp.pad, rAge, rAge < 1.6 ? 1 : 0)
        property real uVel: gp.vel
        property real uFx: Fx.k
        property real uPat: Look.pattern * gp.patternScale
        property real uShine: Look.shine
        property real uLineK: gp.hairline ? 1 : 0
        property real uEarW: gp.earW
        property real uEarH: gp.earH
        property real uOpenTop: gp.openTop ? 1 : 0
        property color uBase: gp.cBase
        property color uLine: gp.cLine
        property color uAcc: gp.cAcc
        property color uAcc2: gp.cAcc2
        property color uHi: gp.cHi
        fragmentShader: Qt.resolvedUrl("shaders/lens-" + (Theme.ids.indexOf(gp.assetId) >= 0 ? gp.assetId : "tokyonight") + ".frag.qsb")
    }
}
