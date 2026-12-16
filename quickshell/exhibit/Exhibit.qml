// Exhibit wall: a workspace (default 2) as a fixed view after an
// i3 model - media, system profile, spectrum, btop, matrix rain with
// clock and weather, all with real values and drawn by itself.
//
// These are not windows, but a layer below the windows without input:
// nothing can be closed, moved or clicked. That no windows are created
// there either is handled by hypr/hyprland.lua (reads the same file).
//
// Settings in ~/.local/state/quickshell/exhibit.json, take effect immediately:
//   workspace  which workspace the exhibit wall is
//   city       place for the weather (empty = no fetching)
//   gray       wallpaper and cover in grayscale as in the model
//   dim        darkening of the wallpaper 0..0.8
//   opacity    opacity of the fields 0.3..1
//   interval   interval of the system values in ms (500..10000)
//   fps        frames per second of the spectrum (20..120)
//   textSize   line height of the font in units of the model (12..26; model 22)
//   motion     springs and gliding (false = values jump, only opacity)
//   style      frames and bars of a specific theme ("" = the current theme)
//   glow       strength of the glow on frames and bars 0..2 (0 = off)
import Quickshell
import Quickshell.Io
import Quickshell.Wayland
import Quickshell.Hyprland
import QtQuick
import qs.motion

Scope {
    id: root
    required property var wallpaper

    readonly property string stateDir: Quickshell.env("HOME") + "/.local/state/quickshell"
    readonly property var defaults: ({ workspace: 2, city: "", gray: true, dim: 0.12, opacity: 0.95, interval: 2000, fps: 60, textSize: 15, motion: true, style: "", glow: 1 })
    property var cfg: defaults

    function num(v, lo, hi, d) {
        const n = Number(v);
        return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d;
    }
    function parse(text) {
        let o = {};
        try { o = JSON.parse(text) || {}; } catch (e) { console.warn("exhibit.json unlesbar, nehme Vorgaben:", e); return defaults; }
        const d = defaults;
        return {
            workspace: Math.round(num(o.workspace, 1, 99, d.workspace)),
            city: typeof o.city === "string" ? o.city.trim() : d.city,
            gray: typeof o.gray === "boolean" ? o.gray : d.gray,
            dim: num(o.dim, 0, 0.8, d.dim),
            opacity: num(o.opacity, 0.3, 1, d.opacity),
            interval: Math.round(num(o.interval, 500, 10000, d.interval)),
            fps: Math.round(num(o.fps, 20, 120, d.fps)),
            textSize: num(o.textSize, 12, 26, d.textSize),
            motion: typeof o.motion === "boolean" ? o.motion : d.motion,
            style: typeof o.style === "string" ? o.style.trim() : d.style,
            glow: num(o.glow, 0, 2, d.glow)
        };
    }

    FileView {
        path: root.stateDir + "/exhibit.json"
        watchChanges: true
        onFileChanged: reload()
        onLoaded: root.cfg = root.parse(text())
        // on first start write the defaults there so you find them
        onLoadFailed: err => { if (err === FileViewError.FileNotFound) setText(JSON.stringify(root.defaults, null, 2) + "\n"); }
    }

    // workspace change of the windows (hypr/motion.lua writes the theme's style and spring):
    // the fields glide the same way, the gray picture crossfades in place
    property var wsMotion: ({ style: "slide", stiffness: 420, damping: 28, mass: 1 })
    readonly property var wsSpring: Motion.springSamples(wsMotion.stiffness, wsMotion.damping, wsMotion.mass)
    // "slide", "slidevert", "slidefade 22%", "slidefadevert 14%", "fade" -> Achse, Weg, Ausblenden
    readonly property var wsStyle: {
        const st = String(wsMotion.style || "").trim(), m = st.match(/(\d+(?:\.\d+)?)%/);
        const pct = m ? Math.max(0, Math.min(100, Number(m[1]))) / 100 : 1;
        if (st.startsWith("slidefade")) return { vert: st.startsWith("slidefadevert"), dist: pct, fade: true };
        if (st.startsWith("slide")) return { vert: st.startsWith("slidevert"), dist: 1, fade: false };
        return { vert: false, dist: 0, fade: true };
    }
    FileView {
        path: root.stateDir + "/ws-motion.json"
        watchChanges: true
        onFileChanged: reload()
        onLoaded: {
            try {
                const o = JSON.parse(text());
                if (Number(o.stiffness) > 0 && Number(o.damping) > 0) root.wsMotion = o;
            } catch (e) { console.warn("ws-motion.json unlesbar, nehme Vorgaben:", e); }
        }
    }

    Variants {
        model: Quickshell.screens

        PanelWindow {
            id: win
            required property var modelData
            readonly property var hmon: Hyprland.monitorFor(modelData)
            readonly property int wsId: hmon && hmon.activeWorkspace ? hmon.activeWorkspace.id : -1
            readonly property bool wanted: wsId === root.cfg.workspace
            property int lastWs: -1

            // away: 0 = in place, +-1 = fully out (direction like Hyprland: a higher
            // workspace comes from the right or below)
            Tween { id: away }
            onWsIdChanged: {
                const from = lastWs, to = wsId, ws = root.cfg.workspace;
                lastWs = wsId;
                if ((from === ws) === (to === ws)) return;
                if (from < 1 || to < 1) { away.jump(to === ws ? 0 : 1); return; }
                const sign = to > from ? 1 : -1;
                if (!root.cfg.motion) {
                    away.to(to === ws ? 0 : 1, to === ws ? 220 : 160, 0, Motion.soft);
                    return;
                }
                if (to === ws) away.jump(sign);
                away.to(to === ws ? 0 : -sign, root.wsSpring.ms, 0, root.wsSpring.pts);
            }
            // different workspace in exhibit.json: switch without motion
            readonly property int exhibitWs: root.cfg.workspace
            onExhibitWsChanged: away.jump(wanted ? 0 : 1)
            Component.onCompleted: { lastWs = wsId; away.jump(wanted ? 0 : 1); Hyprland.refreshMonitors(); }

            readonly property real shown: Math.max(0, 1 - Math.abs(away.value))
            readonly property bool moving: Math.abs(away.value - away.target) > 0.0001
            readonly property var st: root.wsStyle
            readonly property point shift: !root.cfg.motion || st.dist <= 0 ? Qt.point(0, 0)
                : st.vert ? Qt.point(0, Math.round(away.value * st.dist * height))
                          : Qt.point(Math.round(away.value * st.dist * width), 0)

            screen: modelData
            // The window stays open (creating it anew costs almost a second on a change);
            // hidden it is empty and transparent, the content stands still
            readonly property bool live: wanted || moving
            color: "transparent"
            anchors {
                top: true
                bottom: true
                left: true
                right: true
            }
            exclusionMode: ExclusionMode.Ignore
            WlrLayershell.layer: WlrLayer.Bottom
            WlrLayershell.namespace: "a-shell:exhibit"
            WlrLayershell.keyboardFocus: WlrKeyboardFocus.None
            mask: Region {}

            // Built only while it is visible (directly, not asynchronously: Qt's background build
            // crashed while finishing the bindings). Building takes ~80 ms; the spring
            // runs by the clock, so the fields still stay in step with the windows.
            Loader {
                anchors.fill: parent
                active: win.live
                sourceComponent: Board {
                    cfg: root.cfg
                    stateDir: root.stateDir
                    wallUrl: root.wallpaper.url(root.wallpaper.bildFuer(win.modelData.name))
                    wallFx: root.wallpaper.fxFuer(root.wallpaper.bildFuer(win.modelData.name))
                    shift: win.shift
                    fieldsOpacity: !root.cfg.motion || win.st.fade ? win.shown : 1
                    wallOpacity: win.shown
                    // at the top the island keeps room free (reserved), plus the window gap
                    reservedTop: {
                        const r = win.hmon && win.hmon.lastIpcObject ? win.hmon.lastIpcObject.reserved : null;
                        return r && r.length > 1 ? r[1] : 0;
                    }
                    refreshRate: win.hmon && win.hmon.lastIpcObject ? Number(win.hmon.lastIpcObject.refreshRate) || 0 : 0
                }
            }
        }
    }
}
