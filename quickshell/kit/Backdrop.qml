// What lies behind a glass surface, as a texture for the glass (GlassPane): the wallpaper (the same picture with
// the same effects) and on top live the windows the glass surface (roi) covers - via window capture
// (Hyprland toplevel export), the shell itself is not included. It lies in the window so that its
// coordinates are screen coordinates (x/y = minus the window's position). Half resolution with mipmaps.
// A picture change crossfades softly. Only loaded while glass is chosen and something needs it.
import Quickshell
import Quickshell.Io
import Quickshell.Hyprland
import Quickshell.Wayland
import QtQuick
import qs.theme
import "../services/qtlist.js" as QL

Item {
    id: bd
    property string screenName: ""
    property size screenSize: Qt.size(2560, 1080)
    property point origin: Qt.point(0, 0)          // position of the window on the screen
    property bool active: true
    // screen area where glass lies: only windows touching it are captured
    property rect roi: Qt.rect(0, 0, 0, 0)
    readonly property var windows: {
        if (!active || !Look.glass || roi.width <= 0 || roi.height <= 0) return [];
        let mon = null;
        for (const m of QL.toArray(Hyprland.monitors.values)) if (m.name === screenName) mon = m;
        if (!mon || !mon.activeWorkspace) return [];
        const mo = mon.lastIpcObject || {}, mx = mo.x || 0, my = mo.y || 0, ws = mon.activeWorkspace.id;
        const out = [];
        for (const t of QL.toArray(Hyprland.toplevels.values)) {
            const o = t.lastIpcObject || {};
            if (!o.at || !o.size || o.hidden || o.mapped === false || !o.workspace || o.workspace.id !== ws || !t.wayland) continue;
            const r = Qt.rect(o.at[0] - mx, o.at[1] - my, o.size[0], o.size[1]);
            // 48 px margin: the rounded glass edge also shows what lies just beside the surface
            const m = 48;
            if (r.x >= roi.x + roi.width + m || r.x + r.width <= roi.x - m || r.y >= roi.y + roi.height + m || r.y + r.height <= roi.y - m) continue;
            out.push({ t: t, r: r, f: o.floating ? 1 : 0, h: o.focusHistoryID || 0 });
        }
        // tiled first, floating above, most recently used on top
        out.sort((a, b) => a.f - b.f || b.h - a.h);
        return out;
    }
    readonly property bool ready: active && Look.glass && loader.status === Loader.Ready && loader.item.shown
    readonly property var texture: ready ? loader.item.tex : null
    x: -origin.x; y: -origin.y
    width: screenSize.width; height: screenSize.height
    enabled: false

    readonly property string zustand: Quickshell.env("HOME") + "/.local/state/quickshell"
    readonly property var opt: { try { return JSON.parse(optFile.text() || "{}") || {}; } catch (e) { return {}; } }
    readonly property string bild: ((opt.monitore || {})[screenName]) || bildFile.text().trim()
    FileView { id: bildFile; path: bd.zustand + "/wallpaper"; watchChanges: true; onFileChanged: reload(); printErrors: false }
    FileView { id: optFile; path: bd.zustand + "/wallpaper-optionen.json"; watchChanges: true; onFileChanged: reload(); printErrors: false }
    function url(p) { return p ? "file://" + p.split("/").map(encodeURIComponent).join("/") : ""; }

    Loader {
        id: loader
        anchors.fill: parent
        active: bd.active && Look.glass
        sourceComponent: Item {
            id: stage
            readonly property alias tex: tex
            readonly property bool shown: a.status === Image.Ready || b.status === Image.Ready
            property Item front: a
            readonly property string want: bd.bild
            onWantChanged: swap()
            Component.onCompleted: { a.pfad = want; a.opacity = 1; }
            function swap() {
                const nx = front === a ? b : a;
                if (front.pfad === want) return;
                fade.stop();
                nx.z = 2; front.z = 1; nx.opacity = 0; nx.pfad = want;
                if (nx.status === Image.Ready) blend(nx);
            }
            function blend(nx) { if (nx.pfad === want && nx !== front) { fade.target = nx; fade.restart(); } }
            NumberAnimation {
                id: fade; property: "opacity"; from: 0; to: 1; duration: 700
                onFinished: { const old = stage.front; stage.front = fade.target; old.pfad = ""; }
            }
            Item {
                id: src
                anchors.fill: parent
                component Layer: WallImage {
                    id: layer
                    property string pfad: ""
                    anchors.fill: parent
                    source: bd.url(pfad)
                    fx: (bd.opt.fx || {})[pfad] || ({})
                    screenSize: bd.screenSize
                    decodeWidth: Math.round(bd.screenSize.width / 2)
                    opacity: 0
                    onStatusChanged: if (status === Image.Ready) stage.blend(layer)
                }
                Layer { id: a }
                Layer { id: b }
                // windows behind, live and at half resolution (the glass frosts anyway)
                Repeater {
                    model: bd.windows
                    ScreencopyView {
                        required property var modelData
                        z: 3
                        x: modelData.r.x; y: modelData.r.y
                        width: modelData.r.width; height: modelData.r.height
                        captureSource: modelData.t.wayland
                        live: true
                        constraintSize: Qt.size(Math.ceil(width / 2), Math.ceil(height / 2))
                    }
                }
            }
            ShaderEffectSource {
                id: tex
                visible: false
                sourceItem: src
                hideSource: true
                mipmap: true
                smooth: true
                textureSize: Qt.size(Math.round(bd.screenSize.width / 2), Math.round(bd.screenSize.height / 2))
            }
        }
    }
}
