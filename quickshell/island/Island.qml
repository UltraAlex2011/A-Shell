// The dynamic island at the top center of every screen. Connects the
// view (IslandView.qml) with real data: workspaces and windows from
// Hyprland, media from MPRIS, volume from Pipewire, system values from
// /proc and /sys.
import Quickshell
import Quickshell.Wayland
import Quickshell.Hyprland
import Quickshell.Services.Mpris
import Quickshell.Services.Pipewire
import Quickshell.Services.UPower
import QtQuick
import "../services/qtlist.js" as QL
import "../kit" as Kit
import qs.theme
import qs.services

Scope {
    id: island

    property var lastNotif: ({ summary: "", body: "", image: "" })
    property var views: []
    // a surface becomes the island (only on the main screen): hide the island, hand over the shape
    property bool handedOff: false
    function mainView() {
        let best = null;
        for (const v of views) if (v && (!best || v.width * v.height > best.width * best.height)) best = v;
        return best;
    }
    // current shape of the island pill on the main screen
    function pill() { const v = mainView(); return v ? { w: v.bw, h: v.bh, r: v.br } : { w: 300, h: 38, r: 19 }; }
    readonly property bool dashOpen: views.some(v => v && v.mode === "dash")

    function setMode(m) { for (const v of views) if (v) v.setMode(m); }
    function cycle() { for (const v of views) if (v) v.islandClick(); }
    // shortcuts: only the island on the screen with the focus
    function focusedView() {
        const name = Hyprland.focusedMonitor ? Hyprland.focusedMonitor.name : "";
        return views.find(v => v && v.monitorName === name) || views[0];
    }
    function toggle(m) { const v = focusedView(); if (v) v.toggle(m); }

    SystemStats { id: stats; active: island.dashOpen }

    // ---- Medien
    readonly property MprisPlayer player: {
        const ps = QL.toArray(Mpris.players.values);
        return ps.find(p => p.isPlaying) || ps[0] || null;
    }
    Timer {
        // MPRIS does not report the position by itself
        interval: 1000
        running: !!island.player && island.player.isPlaying && island.views.some(v => v && (v.mode === "media" || v.music))
        repeat: true
        onTriggered: island.player.positionChanged()
    }
    readonly property var media: ({
        title: player ? player.trackTitle : "",
        artist: player ? player.trackArtist : "",
        art: player ? player.trackArtUrl : "",
        playing: player ? player.isPlaying : false,
        identity: player ? (player.identity || player.desktopEntry || "") : "",
        progress: player && player.length > 0 ? player.position / player.length : 0,
        pos: player ? player.position : 0,
        len: player && player.length > 0 ? player.length : 0
    })

    // ---- Volume
    PwObjectTracker { objects: Pipewire.defaultAudioSink ? [Pipewire.defaultAudioSink] : [] }
    readonly property real volume: Pipewire.defaultAudioSink && Pipewire.defaultAudioSink.audio ? Pipewire.defaultAudioSink.audio.volume : 0

    // ---- Kacheln
    function uptimeText(s) {
        if (s < 3600) return Math.floor(s / 60) + " min";
        if (s < 172800) return Math.floor(s / 3600) + " h";
        return Math.floor(s / 86400) + " days";
    }
    readonly property var statList: {
        const bat = UPower.displayDevice;
        const hasBat = bat && bat.isLaptopBattery;
        return [
            ["CPU", Math.round(stats.cpu * 100) + "%", 1],
            ["RAM", stats.fmt1(stats.ramUsedGb) + " GB", 0],
            ["Temp", isNaN(stats.tempC) ? "-" : Math.round(stats.tempC) + " °C", 0],
            hasBat ? ["Akku", Math.round(bat.percentage * 100) + "%", 0] : ["Strom", "Netz", 0],
            [stats.netLabel, stats.netValue, 0],
            ["Uptime", uptimeText(stats.uptimeS), 0],
            ["Updates", stats.updates < 0 ? "-" : String(stats.updates), 0],
            ["Volume", Math.round(volume * 100) + "%", 0]
        ];
    }

    // ---- Workspaces and windows
    function prettyApp(cls) {
        if (!cls) return "";
        let s = String(cls).split(".").pop().replace(/[-_](oss|bin|desktop)$/i, "");
        return s.charAt(0).toUpperCase() + s.slice(1);
    }
    readonly property var workspaces: {
        const all = QL.toArray(Hyprland.workspaces.values), out = [];
        for (let n = 1; n <= 9; n++) {
            const ws = all.find(w => w.id === n);
            const wins = ws ? QL.toArray(ws.toplevels.values) : [];
            const m = ws && ws.monitor ? ws.monitor.lastIpcObject : null;
            const sc = m && m.scale ? m.scale : 1;
            const mx = m ? m.x : 0, my = m ? m.y : 0, mw = m ? m.width / sc : 1, mh = m ? m.height / sc : 1;
            let app = "", big = 0;
            const rects = [];
            for (const tl of wins) {
                const o = tl.lastIpcObject || {};
                if (!o.at || !o.size) continue;
                const a = o.size[0] * o.size[1];
                if (a > big) { big = a; app = prettyApp(o.class); }
                rects.push([(o.at[0] - mx) / mw, (o.at[1] - my) / mh, o.size[0] / mw, o.size[1] / mh]);
            }
            rects.sort((p, q) => (q[2] * q[3]) - (p[2] * p[3]));
            out.push({ n: n, occ: wins.length > 0, app: app, urgent: ws ? ws.urgent : false,
                win: rects.map(r => [Math.max(0, r[0]), Math.max(0, r[1]), Math.min(1, r[2]), Math.min(1, r[3])]) });
        }
        return out;
    }
    Timer { id: refreshT; interval: 80; onTriggered: { Hyprland.refreshToplevels(); Hyprland.refreshMonitors(); } }
    Connections {
        target: Hyprland
        function onRawEvent(ev) {
            const n = ev.name;
            if (["openwindow", "closewindow", "movewindow", "movewindowv2", "changefloatingmode", "fullscreen", "monitoradded", "monitorremoved"].indexOf(n) >= 0)
                refreshT.restart();
        }
    }
    Component.onCompleted: refreshT.start()

    Variants {
        // only on the main screen (the largest), not on secondary screens
        model: {
            const s = Quickshell.screens;
            let main = s[0];
            for (const x of s) if (x.width * x.height > main.width * main.height) main = x;
            return main ? [main] : [];
        }

        PanelWindow {
            id: win
            required property var modelData
            screen: modelData
            readonly property HyprlandMonitor monitor: Hyprland.monitorFor(modelData)
            // Real fullscreen (mode 2/3, not maximize) on the active workspace: the island takes itself
            // off the screen instead of relying on Hyprland's layer order.
            readonly property bool underFullscreen: {
                const ws = monitor ? monitor.activeWorkspace : null;
                if (!ws || !ws.hasFullscreen) return false;
                for (const t of QL.toArray(ws.toplevels.values)) {
                    const o = t.lastIpcObject;
                    if (o && o.fullscreen >= 2) return true;
                }
                return false;
            }
            visible: !underFullscreen || view.keyboard

            anchors.top: true
            implicitWidth: 1000
            implicitHeight: 400
            color: "transparent"
            // The island (38 px) lies above the window area; Hyprland
            // already keeps gaps_out = 20 free at the top, so only the rest - plus
            // the gap to the edge (Look.gap) and to the windows (Look.below).
            exclusiveZone: 18 + Math.round(Look.gap + Look.below)
            WlrLayershell.namespace: "a-shell-island"
            WlrLayershell.layer: WlrLayer.Top
            // keyboard only while the island is open via shortcut
            WlrLayershell.keyboardFocus: view.keyboard ? WlrKeyboardFocus.Exclusive : WlrKeyboardFocus.None
            mask: Region { item: hit }

            // wallpaper behind the island for its glass (the window sits at the top center)
            Kit.Backdrop {
                id: backdrop
                screenName: win.modelData.name
                screenSize: Qt.size(win.modelData.width, win.modelData.height)
                origin: Qt.point(Math.round((win.modelData.width - win.width) / 2), 0)
                roi: Qt.rect(origin.x + (win.width - view.bw) / 2, Look.gap, view.bw, view.bh)
            }

            IslandView {
                id: view
                anchors.fill: parent
                backdrop: backdrop
                themeId: Theme.current
                workspaces: island.workspaces
                active: win.monitor && win.monitor.activeWorkspace ? win.monitor.activeWorkspace.id : 1
                // under fullscreen (games) the island is covered: animations rest
                covered: win.underFullscreen
                media: island.media
                volume: island.volume
                notif: island.lastNotif
                stats: island.statList
                handedOff: island.handedOff && island.mainView() === view
                readonly property string monitorName: win.monitor ? win.monitor.name : ""
                onWorkspaceRequested: n => Hyprland.dispatch("workspace " + n)
                onPlayToggled: if (island.player) island.player.togglePlaying()
                onMediaStep: d => { if (island.player) { if (d < 0) island.player.previous(); else island.player.next(); } }
                onVolumeRequested: v => { const s = Pipewire.defaultAudioSink; if (s && s.audio) s.audio.volume = v; }
                onThemeRequested: id => Theme.set(id)
                Component.onCompleted: island.views = island.views.concat([view])
                Component.onDestruction: island.views = island.views.filter(v => v !== view)
            }
            Item {
                id: hit
                x: (win.width - view.bw) / 2
                y: Look.gap
                width: view.bw
                height: view.bh
            }
        }
    }
}
