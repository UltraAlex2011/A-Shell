// Test file: island with the design's placeholder data, in size and
// background like the canvas (1600 x 440), for the picture comparison in the
// test stand. Not part of the shell.
//   qs ipc call vergleich theme nord | mode ws | hover true
import Quickshell
import Quickshell.Io
import Quickshell.Wayland
import QtQuick
import qs.island
import "island/IslandThemes.js" as IT

ShellRoot {
    PanelWindow {
        anchors.top: true
        anchors.left: true
        implicitWidth: 1600
        implicitHeight: 440
        exclusiveZone: 0
        color: (IT.T[view.themeId] || IT.T.tokyonight).bg
        WlrLayershell.layer: WlrLayer.Overlay

        IslandView {
            id: view
            anchors.fill: parent
            themeId: "tokyonight"
            active: 1
            workspaces: [
                { n: 1, occ: true, app: "Code", win: [[0, 0, 0.6, 1], [0.63, 0, 0.37, 0.47], [0.63, 0.53, 0.37, 0.47]] },
                { n: 2, occ: true, app: "Web", win: [[0, 0, 1, 1]] },
                { n: 3, occ: true, app: "Dateien", win: [[0, 0, 0.48, 1], [0.52, 0, 0.48, 1]] },
                { n: 4, occ: false, app: "", win: [] },
                { n: 5, occ: true, app: "Musik", win: [[0, 0, 1, 1]] },
                { n: 6, occ: true, app: "Chat", win: [[0, 0, 0.38, 1], [0.42, 0, 0.58, 1]] },
                { n: 7, occ: false, app: "", win: [] },
                { n: 8, occ: true, app: "Spiel", win: [[0, 0, 1, 1]], urgent: true },
                { n: 9, occ: false, app: "", win: [] }
            ]
            media: ({ title: "Midnight City", artist: "M83", art: "", playing: true, progress: 0.38 })
            volume: 0.62
            notif: ({ summary: "Lena", body: "Have you finished the new theme yet?", image: "" })
            onThemeRequested: id => view.themeId = id
            stats: [["CPU", "33%", 1], ["RAM", "12,9 GB", 0], ["Temp", "59 °C", 0], ["Akku", "86%", 0], ["WLAN", "5 GHz", 0], ["Uptime", "3 h", 0], ["Updates", "12", 0], ["Volume", "62%", 0]]
        }
    }

    IpcHandler {
        target: "vergleich"
        function theme(name: string): void { view.themeId = name; }
        function mode(m: string): void { view.setMode(m); }
        function hover(on: bool): void { view.hover = on; }
        function zeit(h: int, m: int): void { view.now = new Date(2026, 10, 20, h, m); }
        function toggle(m: string): void { view.toggle(m); }
        // simulate a key press (without real input): left right up down enter esc tab 1..9 space
        function taste(name: string): string {
            const k = ({ left: Qt.Key_Left, right: Qt.Key_Right, up: Qt.Key_Up, down: Qt.Key_Down, enter: Qt.Key_Return,
                esc: Qt.Key_Escape, tab: Qt.Key_Tab, space: Qt.Key_Space })[name] || (Qt.Key_0 + parseInt(name));
            view.handleKey({ key: k, modifiers: 0 });
            return view.mode + " ws=" + view.cur + " theme=" + view.themeSel;
        }
        function play(on: bool): void { view.media = Object.assign({}, view.media, { playing: on }); }
    }
}
