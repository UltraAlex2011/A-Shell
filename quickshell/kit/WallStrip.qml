// Wallpaper switcher (SUPER+SHIFT+W): a bar the island turns into. Shows the pictures of the active theme
// (~/Pictures/wallpapers/<Theme>/) or all, above it switches: source, screen, random, slideshow and
// "changes with the theme". Only visible previews are loaded, decoded small.
// Arrows choose, Enter or click sets, Tab source, M screen, R random, D slideshow, T theme, Esc closes.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.theme
import "../island/IslandThemes.js" as IT
import "wallviews" as Wv

IslandPanel {
    id: ws
    ns: "a-shell-wallpaper"
    property var wallpaper: null
    property string monitor: ""                 // "" = all screens
    readonly property var themeBilder: wallpaper ? wallpaper.bilderVon(Theme.base) : []
    readonly property bool ohneOrdner: themeBilder.length === 0
    // only the pictures from the theme's folder (~/Pictures/wallpapers/<Theme>)
    readonly property var bilder: themeBilder
    readonly property string aktuell: wallpaper ? wallpaper.bildFuer(monitor) : ""
    readonly property var opt: wallpaper ? wallpaper.opt : ({ diashow: 0, mitTheme: true })
    readonly property var monitore: Quickshell.screens.map(s => s.name)
    readonly property var takte: [0, 5, 15, 30, 60]
    readonly property var me: IT.T[Theme.current] || IT.T.tokyonight
    readonly property var cfg: (JSON.parse(cfgFile.text()) || {}).cfg || {}
    readonly property string themeName: { const t = Pal.themeList(listFile.text()).find(x => x.id === Theme.current); return t ? t.name : Theme.current; }
    readonly property int tw: 208
    readonly property int th: 117
    property string hint: ""
    // detail area: selected picture, its effects (preview immediately, saved shortly after), view
    readonly property int dy: 268
    readonly property string selPfad: bilder[reihe.currentIndex] || aktuell
    property var fxEdit: ({})
    onSelPfadChanged: fxEdit = wallpaper ? wallpaper.fxFuer(selPfad) : ({})
    readonly property var views: ["Schreibtisch", "Sperre", "Anmeldung", "Terminal", "Launcher", "Island"]
    property int view: 0
    property bool compare: false
    function copy(hex) { Quickshell.clipboardText = hex.toUpperCase(); melden(hex.toUpperCase() + " kopiert"); flash(); }
    panelW: 6 * tw + 5 * 10 + 48
    lift: 26                       // the island dissolves: the header moves up
    panelH: dy + 34 + 250 + 14
    panelR: 30
    accent: cfg.acc || "#ffffff"
    selRect: reihe.highlightItem ? Qt.rect(reihe.x + reihe.highlightItem.x - reihe.contentX + 3, reihe.y + 6, tw, th) : Qt.rect(-999, -999, 0, 0)
    selRadius: 5

    FileView { id: listFile; path: Qt.resolvedUrl("skins/themes.json"); blockLoading: true }
    FileView { id: cfgFile; path: Qt.resolvedUrl("skins/wallpaper/" + Theme.base + ".json"); blockLoading: true }

    onOpened: { if (wallpaper) wallpaper.suchen(); zentrieren(); }
    onBilderChanged: zentrieren()
    function zentrieren() {
        reihe.currentIndex = Math.max(0, bilder.indexOf(aktuell));
        reihe.positionViewAtIndex(reihe.currentIndex, ListView.Center);
    }
    function name(p) { return (p || "").split("/").pop().replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "); }
    function apply(i) { const p = bilder[i]; if (!p || !wallpaper) return; flash(); wallpaper.setzen(p, monitor); }
    function melden(t) { hint = t; hintReset.restart(); }
    Timer { id: hintReset; interval: 1800; onTriggered: ws.hint = "" }

    function naechsterMonitor() {
        const l = [""].concat(monitore);
        monitor = l[(l.indexOf(monitor) + 1) % l.length];
        melden(monitor ? "Nur " + monitor : "Alle Bildschirme");
    }
    function zufall() { if (!wallpaper) return; flash(); wallpaper.zufall(bilder, monitor); melden("Random picture set"); }
    function diashow(min) {
        if (!wallpaper) return;
        wallpaper.optSetzen({ diashow: min });
        melden(min ? "Slideshow every " + min + " min" : "Slideshow off");
    }
    function naechsterTakt() { diashow(takte[(takte.indexOf(opt.diashow) + 1) % takte.length]); }
    function mitTheme() {
        if (!wallpaper) return;
        wallpaper.optSetzen({ mitTheme: !opt.mitTheme });
        melden(!opt.mitTheme ? "Wallpaper changes with the theme" : "Wallpaper stays on theme change");
    }

    onKeyPressed: (ev) => {
        const k = ev.key;
        if (k === Qt.Key_Left) reihe.decrementCurrentIndex();
        else if (k === Qt.Key_Right) reihe.incrementCurrentIndex();
        else if (k === Qt.Key_Return || k === Qt.Key_Enter || k === Qt.Key_Space) apply(reihe.currentIndex);
        else if (k === Qt.Key_M) naechsterMonitor();
        else if (k === Qt.Key_R) zufall();
        else if (k === Qt.Key_D) naechsterTakt();
        else if (k === Qt.Key_T) mitTheme();
        else if (k >= Qt.Key_1 && k <= Qt.Key_6) view = k - Qt.Key_1;
        else if (k === Qt.Key_V) compare = !compare;
        else return;
        ev.accepted = true;
    }

    component Cap: Rectangle {
        property alias text: t.text
        height: 16; width: t.implicitWidth + 8; radius: 3
        color: "transparent"; border.width: 1; border.color: ws.cfg.dim || "#888"
        Text { id: t; anchors.centerIn: parent; color: ws.cfg.tx || "#ddd"; font.family: ws.me.font; font.weight: ws.me.fw; font.pixelSize: 9 }
    }
    // switch pill: active in the accent color, hover brightens, press gives way briefly; optional keycap
    component Chip: Rectangle {
        id: chip
        property string text
        property string key: ""
        property bool active: false
        property bool usable: true
        signal clicked()
        height: 24; radius: 12
        width: row.implicitWidth + 20
        color: active ? Qt.rgba(acc.r, acc.g, acc.b, 0.16) : (ch.hovered ? Qt.rgba(acc.r, acc.g, acc.b, 0.07) : "transparent")
        Behavior on color { ColorAnimation { duration: 140 } }
        border.width: 1
        border.color: active ? acc : (ws.cfg.line || "#444")
        opacity: usable ? 1 : 0.45
        readonly property color acc: ws.cfg.acc || "#ffffff"
        scale: tap.pressed ? 0.95 : 1
        Behavior on scale { SpringAnimation { spring: 9; damping: 0.5; epsilon: 0.002 } }
        Row {
            id: row
            anchors.centerIn: parent; spacing: 6
            Text { anchors.verticalCenter: parent.verticalCenter; text: chip.text; color: chip.active ? (ws.cfg.hi || "#fff") : (ws.cfg.tx || "#ddd"); font.family: ws.me.font; font.weight: ws.me.fw; font.pixelSize: 11 }
            Cap { visible: chip.key !== ""; text: chip.key; anchors.verticalCenter: parent.verticalCenter }
        }
        HoverHandler { id: ch; cursorShape: Qt.PointingHandCursor }
        TapHandler { id: tap; enabled: chip.usable; onTapped: chip.clicked() }
    }
    component Sep: Rectangle { width: 1; height: 16; color: ws.cfg.line || "#444"; anchors.verticalCenter: parent.verticalCenter }

    // ---------------------------------------------------------------- Background: the selected picture as a soft mood
    WallImage {
        x: 0; y: 0; width: ws.panelW; height: ws.panelH
        opacity: 0.38 * ws.reveal
        visible: opacity > 0.01 && ws.selPfad !== ""
        source: ws.selPfad ? "file://" + ws.selPfad.split("/").map(encodeURIComponent).join("/") : ""
        fx: ({ blur: 1, dim: 0.55, sat: 1.25 })
        decodeWidth: 640
    }

    // ---------------------------------------------------------------- Kopf
    Text { x: 24; y: 48; text: "Wallpaper"; color: ws.cfg.hi || "#fff"; font.family: ws.me.font; font.weight: 700; font.pixelSize: 15 }
    Text {
        x: 130; y: 51; width: 700; elide: Text.ElideRight
        text: ws.hint || (ws.bilder.length ? ws.name(ws.bilder[reihe.currentIndex]) + " · " + (reihe.currentIndex + 1) + " / " + ws.bilder.length
                         : "No pictures in ~/Pictures/wallpapers")
        color: ws.hint ? (ws.cfg.acc || "#fff") : (ws.cfg.dim || "#aaa")
        font.family: ws.me.font; font.weight: ws.me.fw; font.pixelSize: 11
    }
    Row {
        anchors.right: parent.right; anchors.rightMargin: 24; y: 48; spacing: 6
        Cap { text: "← →"; anchors.verticalCenter: parent.verticalCenter } Text { text: "select"; color: ws.cfg.dim || "#aaa"; font.family: ws.me.font; font.pixelSize: 10; anchors.verticalCenter: parent.verticalCenter }
        Cap { text: "Enter"; anchors.verticalCenter: parent.verticalCenter } Text { text: "setzen"; color: ws.cfg.dim || "#aaa"; font.family: ws.me.font; font.pixelSize: 10; anchors.verticalCenter: parent.verticalCenter }
        Cap { text: "Esc"; anchors.verticalCenter: parent.verticalCenter }
    }

    // ---------------------------------------------------------------- Switches
    Row {
        x: 24; y: 74; spacing: 8
        opacity: ws.stag(0, 8)
        Chip {
            text: ws.ohneOrdner ? ws.themeName + ": no folder" : ws.themeName + " · " + ws.themeBilder.length
            active: !ws.ohneOrdner; usable: !ws.ohneOrdner
            HoverHandler { onHoveredChanged: if (hovered && ws.ohneOrdner) ws.melden("Own pictures for " + ws.themeName + " to ~/Pictures/wallpapers/" + Theme.base + "/ legen") }
        }
        Sep {}
        Chip { text: "Alle Bildschirme"; active: ws.monitor === ""; key: "M"; onClicked: { ws.monitor = ""; ws.melden("Alle Bildschirme"); } }
        Repeater {
            model: ws.monitore.length > 1 ? ws.monitore : []
            Chip { required property string modelData; text: modelData; active: ws.monitor === modelData; onClicked: { ws.monitor = modelData; ws.melden("Nur " + modelData); } }
        }
        Sep {}
        Chip { text: "Zufall"; key: "R"; onClicked: ws.zufall() }
        Chip { text: ws.opt.diashow ? "Diashow · " + ws.opt.diashow + " min" : "Slideshow off"; active: ws.opt.diashow > 0; key: "D"; onClicked: ws.naechsterTakt() }
        Chip { text: "Mit Theme wechseln"; active: ws.opt.mitTheme; key: "T"; onClicked: ws.mitTheme() }
    }

    // ---------------------------------------------------------------- Pictures
    ListView {
        id: reihe
        x: 24; y: 104                      // 3 px of air on top: raised cards stay whole
        width: parent.width - 48; height: ws.th + 36
        orientation: ListView.Horizontal
        spacing: 10
        clip: contentWidth > width
        model: ws.bilder
        highlightMoveDuration: 260
        highlightRangeMode: ListView.ApplyRange
        preferredHighlightBegin: width / 2 - ws.tw / 2
        preferredHighlightEnd: width / 2 + ws.tw / 2
        cacheBuffer: 0
        boundsBehavior: Flickable.StopAtBounds
        // fade out the edges softly (only if there are more pictures than fit)
        layer.enabled: contentWidth > width
        layer.effect: ShaderEffect {
            // grows with the hidden rest so nothing jumps when the end is reached
            property real uW: reihe.width
            property real uFL: Math.min(36, reihe.contentX - reihe.originX)
            property real uFR: Math.min(36, reihe.contentWidth + reihe.originX - reihe.contentX - reihe.width)
            fragmentShader: Qt.resolvedUrl("shaders/fade.frag.qsb")
        }
        highlight: Item { width: ws.tw + 6; height: ws.th + 9; z: 2
            Rectangle { y: 3; width: parent.width; height: ws.th + 6; radius: 7; color: "transparent"; border.width: 2; border.color: ws.cfg.acc || "#fff" } }
        delegate: TiltCard {
            id: d
            required property var modelData
            required property int index
            // the place in the visible row decides the staggering
            p: ws.stag(1 + Math.round((x - reihe.contentX) / (ws.tw + 10)), 8)
            width: ws.tw; height: ws.th + 36
            readonly property bool current: ws.aktuell === modelData
            Rectangle { x: 3; y: 6; width: ws.tw; height: ws.th; radius: 5; color: ws.cfg.pcard || "#222"; visible: thumb.status !== Image.Ready }
            RoundImage {
                id: thumb
                x: 3; y: 6; width: ws.tw; height: ws.th; radius: 5
                source: "file://" + d.modelData
                decodeWidth: 416          // decoded small: fast and frugal
            }
            TapHandler { onTapped: { reihe.currentIndex = d.index; ws.apply(d.index); } }
            Text {
                x: 3; y: ws.th + 13; width: ws.tw
                elide: Text.ElideRight
                text: (d.current ? "● " : "") + ws.name(d.modelData)
                color: d.current ? (ws.cfg.acc || "#fff") : (ws.cfg.tx || "#ddd")
                font.family: ws.me.font; font.weight: ws.me.fw; font.pixelSize: 11
            }
        }
    }

    // ---------------------------------------------------------------- Detail: Vorschau, Effekte, Infos
    Item {
        id: detail
        y: ws.dy; width: ws.panelW; height: 34 + 250
        readonly property real p: ws.stag(7, 8)
        opacity: p
        visible: opacity > 0.002
        transform: Translate { y: (1 - detail.p) * 12 }
        ViewTabs {
            x: 24; y: 0
            names: ws.views; current: ws.view
            cfg: ws.cfg; font: ws.me.font; weight: ws.me.fw
            onPicked: (i) => ws.view = i
        }
        Row {
            anchors.right: parent.right; anchors.rightMargin: 24; y: 5; spacing: 6
            Cap { text: "1–6"; anchors.verticalCenter: parent.verticalCenter } Text { text: "Ansicht"; color: ws.cfg.dim || "#aaa"; font.family: ws.me.font; font.pixelSize: 10; anchors.verticalCenter: parent.verticalCenter }
            Cap { text: "V"; anchors.verticalCenter: parent.verticalCenter } Text { text: "Vorher/Nachher"; color: ws.cfg.dim || "#aaa"; font.family: ws.me.font; font.pixelSize: 10; anchors.verticalCenter: parent.verticalCenter }
        }
        Wv.Palette { id: pal; x: 30; y: 40; source: ws.selPfad ? "file://" + ws.selPfad.split("/").map(encodeURIComponent).join("/") : "" }
        Wv.Preview {
            x: 24; y: 34; width: 444; height: 250
            pfad: ws.selPfad; fx: ws.fxEdit; view: ws.view; compare: ws.compare
            palette: pal.colors; ui: ws.cfg; uiFont: ws.me.font
            screenSize: {
                const n = ws.monitor || (Quickshell.screens[0] ? Quickshell.screens[0].name : "");
                const sc = Quickshell.screens.find(x => x.name === n) || Quickshell.screens[0];
                return sc ? Qt.size(sc.width, sc.height) : Qt.size(2560, 1440);
            }
        }
        Wv.FxPanel {
            x: 492; y: 34; width: 400; height: 250
            fx: ws.fxEdit; ui: ws.cfg; uiFont: ws.me.font
            compare: ws.compare
            onCompareChanged: ws.compare = compare
            onEdited: (f) => ws.fxEdit = f
            onCommit: (f) => { if (ws.wallpaper && ws.selPfad) ws.wallpaper.fxSetzen(ws.selPfad, f); }
            onReset: { ws.fxEdit = {}; if (ws.wallpaper && ws.selPfad) ws.wallpaper.fxZurueck(ws.selPfad); ws.melden("Effects reset"); }
        }
        Wv.InfoPanel {
            x: 916; y: 34; width: ws.panelW - 916 - 24; height: 250
            palette: pal.colors; light: pal.light; daytime: pal.daytime
            pfad: ws.selPfad; wallpaper: ws.wallpaper; monitor: ws.monitor
            ui: ws.cfg; uiFont: ws.me.font; active: ws.open
            onCopy: (hex) => ws.copy(hex)
            onPickMonitor: (n) => { ws.monitor = n; ws.melden(n ? "Nur " + n : "Alle Bildschirme"); }
            onPickHistory: (p) => { const i = ws.bilder.indexOf(p); if (i >= 0) reihe.currentIndex = i; if (ws.wallpaper) { ws.flash(); ws.wallpaper.setzen(p, ws.monitor); } }
        }
    }
}
