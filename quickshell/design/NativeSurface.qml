// A canvas of the design (dashboard, themes, wallpaper, ...) as a native scene
// (design/compiler/build.py). The design opens itself out of the island (its own springs);
// outside the surface everything stays transparent; a click beside it or Esc closes. Keys go
// to the logic as in the browser. When closed nothing is loaded.
import Quickshell
import Quickshell.Wayland
import Quickshell.Io
import qs.theme
import QtQuick

Scope {
    id: nd
    required property string sceneId     // Theme: folder design/<sceneId>/<kind>
    required property string kind        // dashboard | themes | wallpaper | ...
    property string ns: "a-shell-" + kind
    property var wallpaper: null         // the shell's Wallpaper.qml (set, picture)
    property var bilder: []              // echte Wallpaper (~/Pictures/wallpapers)
    readonly property string bildOrdner: Quickshell.env("HOME") + "/Pictures/wallpapers"
    Process {
        id: suche
        command: ["find", nd.bildOrdner, "-maxdepth", "2", "-type", "f", "(", "-iname", "*.jpg", "-o", "-iname", "*.jpeg", "-o", "-iname", "*.png", "-o", "-iname", "*.webp", ")"]
        stdout: StdioCollector { onStreamFinished: { nd.bilder = text.split("\n").filter(z => z).sort(); nd.bindApi(); } }
    }
    property var stats: null
    property bool open: false
    property bool shown: false           // window there (also while closing)

    function toggle() { open ? close() : show(); }
    // give real themes/wallpapers to the logic (after loading and as soon as the picture list is there)
    function bindApi() {
        const h = host.item;
        if (!h || !h.comp || !h.logic.bind) return;
        h.logic.bind(h.comp, {
            wallpapers: bilder.filter(b => b.startsWith(bildOrdner + "/" + Theme.base + "/")),   // only the theme's folder
            current: wallpaper ? wallpaper.bild : "",
            setTheme: (id) => Theme.set(id),
            setWallpaper: (p) => { if (wallpaper) wallpaper.setzen(p); }
        });
    }
    // another theme while the surface is open: hand in its pictures
    Connections {
        target: Theme
        function onBaseChanged() { if (nd.open && nd.kind !== "dashboard") suche.running = true; }
    }
    function show() { if (kind !== "dashboard") suche.running = true; open = true; shown = true; }
    function close() {
        if (!open) return;
        open = false;
        const h = host.item;
        if (h && h.comp) h.logic.closeNow(h.comp); else shown = false;
    }

    PanelWindow {
        id: win
        screen: {
            const s = Quickshell.screens;
            let m = s[0];
            for (const x of s) if (x.width * x.height > m.width * m.height) m = x;
            return m;
        }
        visible: nd.shown
        anchors { top: true; left: true; right: true; bottom: true }
        exclusionMode: ExclusionMode.Ignore
        color: "transparent"
        WlrLayershell.layer: WlrLayer.Overlay
        WlrLayershell.namespace: nd.ns
        WlrLayershell.keyboardFocus: nd.open ? WlrKeyboardFocus.Exclusive : WlrKeyboardFocus.None

        Item {
            anchors.fill: parent
            focus: nd.open
            // keys to the logic (e.g. arrows, Enter in the switcher); Esc closes if the logic does not need it
            Keys.onPressed: (ev) => {
                const h = host.item;
                if (h && h.comp && h.comp.key && ev.key !== Qt.Key_Escape) {
                    const names = { [Qt.Key_Left]: "ArrowLeft", [Qt.Key_Right]: "ArrowRight", [Qt.Key_Up]: "ArrowUp", [Qt.Key_Down]: "ArrowDown",
                        [Qt.Key_Return]: "Enter", [Qt.Key_Enter]: "Enter", [Qt.Key_Tab]: "Tab", [Qt.Key_Backspace]: "Backspace", [Qt.Key_Space]: " ",
                        [Qt.Key_Home]: "Home", [Qt.Key_End]: "End", [Qt.Key_PageUp]: "PageUp", [Qt.Key_PageDown]: "PageDown" };
                    const k = names[ev.key] || ev.text;
                    if (k) { h.comp.key(h.logic.keyEvent(k, ev.modifiers & Qt.ShiftModifier)); ev.accepted = true; }
                }
            }
            Keys.onEscapePressed: nd.close()
            // a click beside dashboard and panels closes (like every popup)
            MouseArea {
                anchors.fill: parent
                onClicked: (m) => {
                    const x = m.x - host.x, y = m.y - host.y;
                    if (!host.item || !host.item.logic.hit(x, y)) nd.close();
                }
            }
            Loader {
                id: host
                x: Math.round((parent.width - 2560) / 2)
                width: 2560; height: 1080
                active: nd.shown
                source: nd.sceneId + "/" + nd.kind + "/Surface.qml"
                onLoaded: {
                    const h = item, L = h.logic;
                    h.props = { insel: true, hintergrund: true, shader: true, shaderStaerke: 100 };
                    h.stats = Qt.binding(() => nd.stats);
                    // every frame while the springs run, 30 Hz at rest as in the browser
                    h.fps = Qt.binding(() => h.comp && !L.isStill(h.comp) ? 120 : 30);
                    h.clickFilter = (x, y) => L.hit(x, y);
                    h.reset();
                    nd.bindApi();
                    L.openNow(h.comp);
                    h.frame.connect(() => { if (!nd.open && L.isClosed(h.comp)) nd.shown = false; });
                }
            }
        }
    }
}
