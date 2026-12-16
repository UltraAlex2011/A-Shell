// Theme switcher (SUPER+SHIFT+T): a bar the island turns into. On top eight cards with the colors of each
// theme, below it the selected theme in detail (data from the design, skins/themes.json via
// design/kit/themes.py): color roles with hex code (click copies), terminal preview in its colors
// and its font, profile and 20-color palette. Arrows/click choose, Enter or a second click
// applies, Esc closes.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.theme
import qs.motion
import "../island/IslandThemes.js" as IT
import "themeviews" as Tv

IslandPanel {
    id: ts
    ns: "a-shell-themes"
    readonly property var list: Pal.themeList(listFile.text())
    readonly property var me: IT.T[Theme.current] || IT.T.tokyonight
    readonly property var cfg: (JSON.parse(cfgFile.text()) || {}).cfg || {}
    readonly property int cw: 148
    readonly property int ch: 114
    readonly property int gap: 8
    readonly property int dy: 204              // start of the detail area
    property int sel: 0
    readonly property var views: ["Overview", "Dashboard", "Island", "Bausteine", "Farbrad", "Font"]
    property int view: 0
    // the detail shows "shown"; on a change the old content fades out, then the new one in
    property int shown: 0
    readonly property var th: list[shown] || list[0]
    property string hint: ""                   // hint in the header (pointing at a color, copied)
    panelW: list.length * cw + (list.length - 1) * gap + 48
    lift: 26                       // the island dissolves: the header moves up
    panelH: dy + 30 + 206 + 14
    panelR: 30
    accent: cfg.acc || "#ffffff"
    selRect: Qt.rect(ring.x + 4, 74, cw, 74)   // the glow follows the gliding selection frame
    selRadius: 6

    FileView { id: listFile; path: Qt.resolvedUrl("skins/themes.json"); blockLoading: true }
    FileView { id: cfgFile; path: Qt.resolvedUrl("skins/themes/" + Theme.base + ".json"); blockLoading: true }
    // clock and timing of the cards (mini clock, mini visualizer), only while the bar is open
    property date now: new Date()
    property real clk: 0
    Timer { interval: 15000; repeat: true; triggeredOnStart: true; running: ts.open; onTriggered: ts.now = new Date() }
    Timer { interval: 33; repeat: true; running: ts.open && Fx.on; onTriggered: ts.clk += 0.033 }
    FileView { id: hostFile; path: "/etc/hostname"; blockLoading: true }
    readonly property string user: Quickshell.env("USER") || "ich"
    readonly property string host: (hostFile.text() || "a-shell").trim()

    onOpened: { sel = Math.max(0, list.findIndex(t => t.id === Theme.current)); shown = sel; detail.opacity = 1; hint = ""; }
    onSelChanged: if (sel !== shown) swap.restart()
    SequentialAnimation {
        id: swap
        NumberAnimation { target: detail; property: "opacity"; to: 0; duration: 90 }
        ScriptAction { script: ts.shown = ts.sel }
        NumberAnimation { target: detail; property: "opacity"; to: 1; duration: 170 }
    }

    function apply(i) { const t = list[i]; if (!t) return; flash(); Theme.set(t.id); close(); }
    function pick(i) { if (i === sel) apply(i); else sel = i; }
    function copy(hex) {
        Quickshell.clipboardText = hex.toUpperCase();
        hint = hex.toUpperCase() + " kopiert";
        hintReset.restart();
        flash();
    }
    Timer { id: hintReset; interval: 1600; onTriggered: ts.hint = "" }
    onKeyPressed: (ev) => {
        if (ev.key === Qt.Key_Left) { sel = (sel + list.length - 1) % list.length; ev.accepted = true; }
        else if (ev.key === Qt.Key_Right || ev.key === Qt.Key_Tab) { sel = (sel + 1) % list.length; ev.accepted = true; }
        else if (ev.key === Qt.Key_Return || ev.key === Qt.Key_Enter || ev.key === Qt.Key_Space) { apply(sel); ev.accepted = true; }
        else if (ev.key >= Qt.Key_1 && ev.key <= Qt.Key_6) { view = ev.key - Qt.Key_1; ev.accepted = true; }
    }

    component Cap: Rectangle {
        property alias text: t.text
        height: 18; width: t.implicitWidth + 10; radius: 3
        color: "transparent"; border.width: 1; border.color: ts.cfg.dim || "#888"
        Text { id: t; anchors.centerIn: parent; color: ts.cfg.tx || "#ddd"; font.family: ts.me.font; font.weight: ts.me.fw; font.pixelSize: 10 }
    }
    component Label: Text {
        color: ts.cfg.dim || "#aaa"; font.family: ts.me.font; font.weight: ts.me.fw; font.pixelSize: 10
        font.letterSpacing: 1.5; font.capitalization: Font.AllUppercase
    }
    // page of a view in the detail area: fades in with a glide when it is selected
    component Page: Item {
        id: pg
        required property int idx
        y: 30; height: 206
        readonly property bool on: ts.view === idx
        property real f: on ? 1 : 0
        Behavior on f { NumberAnimation { duration: 220; easing.type: Easing.OutCubic } }
        opacity: detail.p * f
        visible: opacity > 0.002
        transform: Translate { x: (1 - pg.f) * 18 * (pg.on ? 1 : -1) }
    }
    component Hint: Text {
        color: ts.cfg.dim || "#aaa"; font.family: ts.me.font; font.pixelSize: 10; anchors.verticalCenter: parent.verticalCenter
    }

    // ---------------------------------------------------------------- Background: light glass in the colors of the selected theme
    ShaderEffect {
        x: 0; y: 0; width: ts.panelW; height: ts.panelH
        opacity: ts.reveal
        visible: Fx.on && opacity > 0.01
        property vector2d uSize: Qt.vector2d(width, height)
        property real uT: ts.clk
        property real uK: Fx.k
        property color uC0: ts.th ? ts.th.c.acc : "#fff"
        property color uC1: ts.th ? ts.th.c.acc2 : "#fff"
        property color uC2: ts.th ? ts.th.c.warn : "#fff"
        property color uC3: ts.th ? ts.th.c.hi : "#fff"
        property color uC4: ts.th ? ts.th.c.line : "#fff"
        Behavior on uC0 { ColorAnimation { duration: 500 } }
        Behavior on uC1 { ColorAnimation { duration: 500 } }
        Behavior on uC2 { ColorAnimation { duration: 500 } }
        Behavior on uC3 { ColorAnimation { duration: 500 } }
        Behavior on uC4 { ColorAnimation { duration: 500 } }
        fragmentShader: Qt.resolvedUrl("shaders/glass.frag.qsb")
    }

    // ---------------------------------------------------------------- Kopf
    Text {
        x: 24; y: 48
        text: "Themes"
        color: ts.cfg.hi || "#fff"; font.family: ts.me.font; font.weight: 700; font.pixelSize: 15
    }
    Text {
        x: 110; y: 51
        width: 560; elide: Text.ElideRight
        text: ts.hint || (ts.list[ts.sel] ? ts.list[ts.sel].name + " · " + ts.list[ts.sel].sub : "")
        color: ts.hint ? (ts.cfg.acc || "#fff") : (ts.cfg.dim || "#aaa")
        font.family: ts.me.font; font.weight: ts.me.fw; font.pixelSize: 11
    }
    Row {
        anchors.right: parent.right; anchors.rightMargin: 24; y: 48; spacing: 6
        Cap { text: "← →" } Hint { text: "select" }
        Cap { text: "Enter" } Hint { text: "anwenden" }
        Cap { text: "Klick" } Hint { text: "Hex kopieren" }
        Cap { text: "Esc" }
    }

    // ---------------------------------------------------------------- Karten
    // the selection frame glides springily to the selected card
    Rectangle {
        id: ring
        y: 74 - 4
        width: ts.cw + 8; height: ts.ch + 8; radius: 8
        color: "transparent"; border.width: 2; border.color: ts.cfg.acc || "#fff"
        opacity: ts.stag(ts.sel, ts.list.length)
        x: 24 - 4 + ts.sel * (ts.cw + ts.gap)
        Behavior on x { SpringAnimation { spring: 6; damping: 0.42; epsilon: 0.2 } }
    }

    Repeater {
        model: ts.list
        delegate: TiltCard {
            id: card
            required property var modelData
            required property int index
            readonly property var c: modelData.c
            readonly property bool active: modelData.id === Theme.current
            p: ts.stag(index, ts.list.length)
            x: 24 + index * (ts.cw + ts.gap); y: 74
            width: ts.cw; height: ts.ch
            TapHandler { onTapped: ts.pick(card.index) }
            // mini preview in the theme's colors: surface, card, lines, data series
            Rectangle {
                width: parent.width; height: 74; radius: 6; color: card.c.bg; border.width: 1; border.color: card.c.line
                Rectangle { x: 8; y: 8; width: 54; height: 58; radius: 3; color: card.c.card; border.width: 1; border.color: card.c.line
                    // mini visualizer: bars breathe, livelier when pointing
                    Repeater {
                        model: 3
                        Rectangle {
                            required property int index
                            readonly property real base: [14, 22, 28][index]
                            x: 6 + index * 13; width: 10; anchors.bottom: parent.bottom; anchors.bottomMargin: 6
                            height: base * (0.55 + (card.hovered ? 0.45 : 0.25) * (0.5 + 0.5 * Math.sin(ts.clk * (2.1 + index * 0.9) + card.index * 1.7)))
                            color: index === 2 ? card.c.acc2 : card.c.acc
                        }
                    }
                }
                Rectangle { x: 70; y: 8; width: parent.width - 78; height: 26; radius: 3; color: card.c.card; border.width: 1; border.color: card.c.line
                    Text { x: 6; anchors.verticalCenter: parent.verticalCenter; text: Qt.formatTime(ts.now, "hh:mm"); color: card.c.hi; font.pixelSize: 11; font.weight: card.modelData.font.nw; font.family: card.modelData.font.n; font.features: { "tnum": 1 } }
                }
                Item {
                    x: 1; y: 6; width: parent.width - 2; height: parent.height - 12
                    clip: true
                    Rectangle {
                        id: gloss
                        width: 46; height: parent.height * 2; y: -parent.height / 2
                        rotation: 18
                        x: -80
                        gradient: Gradient { orientation: Gradient.Horizontal
                            GradientStop { position: 0; color: "transparent" }
                            GradientStop { position: 0.5; color: Qt.rgba(1, 1, 1, 0.13) }
                            GradientStop { position: 1; color: "transparent" } }
                        NumberAnimation on x { id: glossRun; running: false; from: -80; to: ts.cw + 40; duration: 620; easing.type: Easing.OutCubic }
                    }
                    Connections { target: card; function onHoveredChanged() { if (card.hovered && Fx.on) glossRun.restart(); } }
                }
                Row { x: 70; y: 42; spacing: 4
                    Repeater { model: [card.c.acc, card.c.acc2, card.c.warn, card.c.tx, card.c.dim]
                        Rectangle { required property var modelData; width: 11; height: 11; radius: 2; color: modelData } }
                }
            }
            Text { y: 79; text: card.modelData.name; color: ts.cfg.hi || "#fff"; font.family: ts.me.font; font.weight: 700; font.pixelSize: 12 }
            Text { y: 95; width: parent.width; elide: Text.ElideRight; text: card.active ? "active" : card.modelData.sub
                color: card.active ? (ts.cfg.acc || "#fff") : (ts.cfg.dim || "#aaa"); font.family: ts.me.font; font.weight: ts.me.fw; font.pixelSize: 10 }
        }
    }

    // ---------------------------------------------------------------- Detail of the selected theme
    Item {
        id: detail
        x: 0; y: ts.dy
        width: ts.panelW; height: 236
        // appears after the cards
        readonly property real p: ts.stag(ts.list.length, ts.list.length + 1)
        transform: Translate { y: (1 - detail.p) * 10 }
        // views: tabs with keycaps, the selection glides; content crossfades with a glide
        ViewTabs {
            x: 24; y: 0
            opacity: detail.p
            names: ts.views; current: ts.view
            cfg: ts.cfg; font: ts.me.font; weight: ts.me.fw
            onPicked: (i) => ts.view = i
        }
        Page {
            idx: 0; x: 24; width: parent.width - 48
            Tv.Overview {
                anchors.fill: parent
                th: ts.th; ui: ts.cfg; uiFont: ts.me.font
                user: ts.user; host: ts.host; now: ts.now; clk: ts.clk
                onCopy: (hex) => ts.copy(hex)
                onHint: (t) => { if (!hintReset.running) ts.hint = t; }
            }
        }
        Page {
            idx: 1; x: 24; width: parent.width - 48
            Tv.DashPreview { id: dprev; x: 230; width: parent.width - 460; height: parent.height; th: ts.th; active: parent.visible && ts.open; hl: dleg.hl }
            Tv.DashLegend { id: dleg; anchors.fill: parent; th: ts.th; ui: ts.cfg; uiFont: ts.me.font; keys: dprev.keys; skin: dprev.sk }
        }
        Page {
            idx: 2; x: 24; width: parent.width - 48
            Tv.IslandPreview { id: iprev; x: 230; width: parent.width - 460; height: parent.height; th: ts.th; island: ts.island; active: parent.visible && ts.open; ui: ts.cfg; uiFont: ts.me.font }
            Tv.IslandSpec { anchors.fill: parent; th: ts.th; ui: ts.cfg; uiFont: ts.me.font; preview: iprev; onCopy: (hex) => ts.copy(hex) }
        }
        Page {
            idx: 3; x: 24; width: parent.width - 48
            Tv.Widgets { anchors.fill: parent; th: ts.th; active: parent.visible && ts.open }
        }
        Page {
            idx: 4; x: 24; width: parent.width - 48
            Tv.ColorWheel { anchors.fill: parent; th: ts.th; active: parent.visible && ts.open; ui: ts.cfg; uiFont: ts.me.font; onCopy: (hex) => ts.copy(hex) }
            Tv.ColorLadder { x: parent.width - 340; width: 340; height: parent.height; th: ts.th; ui: ts.cfg; uiFont: ts.me.font; onCopy: (hex) => ts.copy(hex) }
        }
        Page {
            idx: 5; x: 24; width: parent.width - 48
            Tv.FontSpecimen { anchors.fill: parent; th: ts.th; active: parent.visible && ts.open; ui: ts.cfg; uiFont: ts.me.font }
        }
    }
}
