// Draws the wallpaper on every screen and manages the pictures. State in ~/.local/state/quickshell:
//   wallpaper                  path of the picture for all screens (lock and switcher read it)
//   wallpaper-optionen.json    { monitore: {name: path}, diashow: minutes (0 = off), mitTheme, proTheme: {theme: path},
//                                fx: {path: {fit, dim, blur, sat, grain, vig}}, verlauf: [the last 8 paths] }
// Pictures are in ~/Pictures/wallpapers/<Theme>/. A change crossfades softly over the old picture.
import Quickshell
import Quickshell.Io
import Quickshell.Wayland
import QtQuick
import qs.theme
import "kit" as Kit

Scope {
    id: root

    readonly property string ordner: Quickshell.env("HOME") + "/Pictures/wallpapers"
    readonly property string zustand: Quickshell.env("HOME") + "/.local/state/quickshell"
    readonly property string bild: datei.text().trim()
    readonly property var opt: { const o = parseOpt(optDatei.text()); return o; }
    property var alle: []                                  // all pictures, sorted
    readonly property var proThemeListe: bilderVon(Theme.base)

    // the login screen follows the picture (login/sync; without a set-up theme nothing happens)
    onBildChanged: loginT.restart()
    Timer { id: loginT; interval: 2000; onTriggered: { loginSync.running = false; loginSync.running = true; } }
    Process {
        id: loginSync
        command: ["sh", "-c", 'exec "$(readlink -f "$0")/../login/sync"', Quickshell.shellDir]
    }

    function parseOpt(t) {
        let o = {};
        try { o = JSON.parse(t || "{}") || {}; } catch (e) { o = {}; }
        return { monitore: o.monitore || {}, diashow: o.diashow || 0, mitTheme: o.mitTheme !== false, proTheme: o.proTheme || {},
                 fx: o.fx || {}, verlauf: o.verlauf || [] };
    }
    function optSetzen(teil) { optDatei.setText(JSON.stringify(Object.assign({}, opt, teil), null, 1) + "\n"); }

    // pictures of a theme (folder ~/Pictures/wallpapers/<Theme>); [] if it has no folder
    function bilderVon(theme) { const p = ordner + "/" + theme + "/"; return alle.filter(b => b.startsWith(p)); }
    function bildFuer(monitor) { return opt.monitore[monitor] || bild; }
    // effects and fit per picture
    function fxFuer(pfad) { return opt.fx[pfad] || {}; }
    function fxSetzen(pfad, teil) {
        const f = Object.assign({}, opt.fx);
        f[pfad] = Object.assign({}, f[pfad] || {}, teil);
        optSetzen({ fx: f });
    }
    function fxZurueck(pfad) { const f = Object.assign({}, opt.fx); delete f[pfad]; optSetzen({ fx: f }); }

    // set path; monitor "" = all screens (own pictures of single monitors are dropped)
    function setzen(pfad, monitor) {
        if (!pfad) return;
        const pt = Object.assign({}, opt.proTheme);
        if (pfad.startsWith(ordner + "/" + Theme.base + "/")) pt[Theme.base] = pfad;
        const vl = [pfad].concat(opt.verlauf.filter(v => v !== pfad)).slice(0, 8);
        if (monitor) {
            const m = Object.assign({}, opt.monitore); m[monitor] = pfad;
            optSetzen({ monitore: m, proTheme: pt, verlauf: vl });
        } else {
            optSetzen({ monitore: {}, proTheme: pt, verlauf: vl });
            datei.setText(pfad + "\n");
        }
    }
    function zufall(liste, monitor) {
        const l = (liste || []).filter(b => b !== bildFuer(monitor || ""));
        if (l.length) setzen(l[Math.floor(Math.random() * l.length)], monitor);
    }
    function naechstes() {
        const l = proThemeListe;     // only the theme's folder
        if (!l.length) return;
        setzen(l[(l.indexOf(bild) + 1) % l.length], "");
    }
    function suchen() { suche.running = true; }

    function url(pfad) {
        return pfad ? "file://" + pfad.split("/").map(encodeURIComponent).join("/") : "";
    }

    FileView {
        id: datei
        path: root.zustand + "/wallpaper"
        watchChanges: true
        onFileChanged: reload()
    }
    FileView {
        id: optDatei
        path: root.zustand + "/wallpaper-optionen.json"
        watchChanges: true
        onFileChanged: reload()
        printErrors: false
    }
    Process {
        id: suche
        command: ["find", root.ordner, "-maxdepth", "2", "-type", "f", "(", "-iname", "*.jpg", "-o", "-iname", "*.jpeg", "-o", "-iname", "*.png", "-o", "-iname", "*.webp", ")"]
        stdout: StdioCollector { onStreamFinished: root.alle = text.split("\n").filter(z => z).sort() }
    }
    Component.onCompleted: suchen()

    // theme changes: its last chosen picture (or its first) comes along
    // (the picture of the theme being left is remembered first, even if it was set before this function)
    Connections {
        target: Theme
        function onSwitched(alt, neu) {
            if (!root.opt.mitTheme) return;
            // remembered per folder (Clean shares Matugen's, theme/Theme.qml bases)
            const a = Theme.bases[alt] || alt, n = Theme.bases[neu] || neu;
            const pt = Object.assign({}, root.opt.proTheme);
            if (root.bild.startsWith(root.ordner + "/" + a + "/")) pt[a] = root.bild;
            const p = pt[n] || root.bilderVon(n)[0];
            // one write: FileView only delivers the new text after reloading
            if (p) pt[n] = p;
            root.optSetzen({ proTheme: pt, monitore: p ? {} : root.opt.monitore });
            if (p && p !== root.bild) datei.setText(p + "\n");
        }
    }
    // slideshow: next picture of the theme at the set interval
    property double naechsterWechsel: 0                    // time of the next slideshow picture (ms), 0 = off
    Timer {
        id: show
        interval: Math.max(1, root.opt.diashow) * 60000
        running: root.opt.diashow > 0
        repeat: true
        onTriggered: { root.naechsterWechsel = Date.now() + interval; root.naechstes(); }
        onRunningChanged: root.naechsterWechsel = running ? Date.now() + interval : 0
        onIntervalChanged: if (running) { restart(); root.naechsterWechsel = Date.now() + interval; }
    }

    Variants {
        model: Quickshell.screens

        PanelWindow {
            id: win
            required property var modelData

            screen: modelData
            color: "black"
            anchors {
                top: true
                bottom: true
                left: true
                right: true
            }
            exclusionMode: ExclusionMode.Ignore
            WlrLayershell.layer: WlrLayer.Background
            WlrLayershell.namespace: "a-shell:wallpaper"

            // Two layers: the new picture loads at the back, fades in over the old one, then the old one is freed.
            // Every layer draws its picture with its effects and its fit (kit/WallImage.qml).
            Item {
                id: stage
                anchors.fill: parent
                readonly property string want: root.bildFuer(win.modelData.name)
                property Item front: a
                onWantChanged: wechseln()
                Component.onCompleted: { a.pfad = want; a.opacity = 1; }
                function wechseln() {
                    const nx = front === a ? b : a;
                    if (front.pfad === want) { nx.pfad = ""; fade.stop(); return; }
                    fade.stop();
                    nx.z = 2; front.z = 1; nx.opacity = 0;
                    nx.pfad = want;
                    if (nx.status === Image.Ready) blenden(nx);
                }
                function blenden(nx) {
                    if (nx.pfad !== want || nx === front) return;
                    fade.target = nx; fade.restart();
                }
                NumberAnimation {
                    id: fade
                    property: "opacity"; from: 0; to: 1; duration: 700
                    onFinished: { const old = stage.front; stage.front = fade.target; old.pfad = ""; }
                }
                component Layer: Kit.WallImage {
                    id: layer
                    property string pfad: ""
                    anchors.fill: parent
                    source: root.url(pfad)
                    fx: root.fxFuer(pfad)
                    screenSize: Qt.size(width, height)
                    decodeWidth: width
                    opacity: 0
                    onStatusChanged: if (status === Image.Ready) stage.blenden(layer)
                }
                Layer { id: a }
                Layer { id: b }
            }
        }
    }
}
