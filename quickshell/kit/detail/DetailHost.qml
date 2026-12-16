// Detail views of the dashboard: a tile opens (Enter or click) into a big view with many
// more values. If there is room below the tiles, it pops up freely there (overlay = false): dashboard and wings
// stay visible and usable, a click on another tile switches the view. Otherwise it lies above the
// darkened dashboard. It is only loaded while it is open (closed it costs nothing).
// SUPER+W closes it like a window: open is reported to Hyprland as ASHELL_DETAIL (hypr/hyprland.lua).
//
// A view consists of two parts:
//   content/<Name>Content.qml          values, layout, keys (key(ev): true = consumed) - the same for all themes
//   frames/<theme>/<Name>Frame.qml     frame, graphics and motion - each theme its own world (contract: FrameBase.qml)
// The content lies in the frame's slot; with part(i) the frame decides how every part arrives, and plays the exit.
// If a theme lacks a frame, the host takes the Tokyo Night frame.
import QtQuick
import Quickshell
import qs.motion
import qs.settings

Item {
    id: host
    property var pal: ({})
    property string fam: ""
    property int fw: 500
    property bool sq: false
    property real clock: 0
    property rect area: Qt.rect(0, 0, 100, 100)
    property bool overlay: true              // false: freely below the tiles, without darkening
    property string key: ""
    property bool leaving: false
    readonly property bool open: key !== ""
    // Hyprland: SUPER+W first closes an open view (without hyprctl the key stays with the window)
    onOpenChanged: Quickshell.execDetached(["sh", "-c", "command -v hyprctl >/dev/null && hyprctl eval 'ASHELL_DETAIL = "
                                            + open + "' >/dev/null 2>&1; true"])
    property var next: null                  // [tile, origin]: open after the exit of the current view
    // settings (settings.json, entries prefs.detail.* in settings/schema.js)
    readonly property var prefs: Settings.stores.prefs.obj
    function pref(k, d) { const v = prefs["detail." + k]; return v === undefined ? d : v; }
    readonly property bool clickOpens: pref("click", true)
    readonly property real speed: Math.max(0.25, pref("speed", 1))
    readonly property bool calm: pref("calm", false)
    readonly property real tick: Math.max(0.25, pref("tick", 1))

    property string theme: "tokyonight"
    // tile -> view (more follow in the next waves)
    readonly property var views: ({ cpu: "Cpu", ram: "Ram", gpu: "Gpu", temp: "Temp", net: "Net", disk: "Disk", proc: "Proc" })
    // themes with their own set of frames
    readonly property var worlds: ["tokyonight", "gruvbox", "nord", "minecraft", "catppuccin", "gothic", "nothing", "matugen", "clean"]
    function has(k) { return !!views[k]; }
    property Item content: null

    function show(k, origin) {
        if (!has(k)) return false;
        // open: the same tile closes, another one switches after the exit
        if (open) {
            if (k === key && !leaving) { hide(); return true; }
            next = [k, origin];
            hide();
            return true;
        }
        leaving = false;
        key = k;
        const world = worlds.indexOf(theme) >= 0 ? theme : "tokyonight";
        view.pending = { name: views[k], origin: origin };
        view.setSource(Qt.resolvedUrl("frames/" + world + "/" + views[k] + "Frame.qml"),
                       { origin: origin, area: host.area, pal: host.pal, fam: host.fam, fw: host.fw, sq: host.sq,
                         speed: host.speed, calm: host.calm, tick: host.tick });
        // without motion the host carries the fade in and out, the view is ready immediately
        fade.jump(calm ? 0 : 1);
        if (calm) fade.to(1, 200, 0, Motion.soft);
        dim.to(1, 260 / speed, 0, Motion.soft);
        return true;
    }
    // closing is faster than opening; the view plays its own exit
    function hide() {
        if (!open || leaving) return;
        leaving = true;
        dim.to(0, 220 / speed, 60 / speed, Motion.soft);
        if (calm || !(view.item && view.item.leave)) { fade.to(0, 160, 0, Motion.soft); calmBye.start(); }
        else view.item.leave();
    }
    // tear down the content first, the frame after it: the content is not part of the frame component, its context would
    // otherwise still be active while the frame is torn down and evaluate bindings without a parent
    function done() {
        if (content) content.destroy();
        content = null; key = ""; leaving = false;
        const n = next; next = null;
        if (n) Qt.callLater(() => host.show(n[0], n[1]));
        else Qt.callLater(() => { if (!host.open) view.source = ""; });
    }
    // dashboard closes: everything gone, nothing to catch up
    function reset() { next = null; done(); }
    function key_(ev) {
        if (!open) return false;
        // first the view (it can use Esc e.g. to clear its filter), then close
        if (content && content.key && content.key(ev)) return true;
        if (ev.key === Qt.Key_Escape || ev.key === Qt.Key_Backspace) { hide(); return true; }
        return true;                       // when open the view swallows all keys (the dashboard behind stays calm)
    }

    Tween { id: dim; value: 0 }
    Tween { id: fade; value: 1 }
    Timer { id: calmBye; interval: 170; onTriggered: host.done() }
    // darkening of the dashboard; a click beside it closes (only if the view lies above the dashboard)
    Rectangle {
        anchors.fill: parent
        visible: host.overlay && dim.value > 0.002
        color: host.pal.bg || "#000000"
        opacity: host.pref("dim", 0.86) * dim.value
        MouseArea { anchors.fill: parent; enabled: host.open; onClicked: host.hide() }
    }
    // popped up freely: clicks on the surface stay with the view (otherwise the click-beside would close the dashboard)
    MouseArea {
        x: host.area.x; y: host.area.y; width: host.area.width; height: host.area.height
        enabled: !host.overlay && host.open
        acceptedButtons: Qt.AllButtons
    }
    Loader {
        id: view
        anchors.fill: parent
        opacity: fade.value
        property var pending: null
        // frame stands: put the content into its slot, measurements back to the frame
        onLoaded: {
            const fr = item, p = pending;
            fr.clock = Qt.binding(() => host.clock);
            const comp = Qt.createComponent(Qt.resolvedUrl("content/" + p.name + "Content.qml"));
            if (comp.status !== Component.Ready) { console.warn("Detailansicht:", comp.errorString()); return; }
            const c = comp.createObject(fr.slot, { origin: p.origin, area: host.area, pal: host.pal, fam: host.fam, fw: host.fw,
                                                   sq: host.sq, tick: host.tick, stage: fr });
            c.x = Qt.binding(() => -fr.slot.x);
            c.y = Qt.binding(() => -fr.slot.y);
            c.clock = Qt.binding(() => host.clock);
            fr.live = Qt.binding(() => c.live);
            host.content = c;
        }
    }
    Connections {
        target: view.item
        ignoreUnknownSignals: true
        function onGone() { host.done(); }
    }
}
