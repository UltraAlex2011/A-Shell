// Theme-Wechsler, Ansicht "Island": die echte Island des gewaehlten Themes (Raender, Verzierung, Uhr,
// Visualizer, Workspaces) mit den Daten der laufenden Island. Beim Zeigen spielt sie ihre Verwandlungen
// als Schleife (Workspaces, Medien, Lautstaerke, Dashboard, zurueck zur Pille).
import QtQuick
import qs.theme
import qs.island as Isl

Item {
    id: ipv
    required property var th
    property var island: null
    property bool active: false
    property var ui: ({})                // Farben/Schrift der Oberflaeche (Beschriftung)
    property string uiFont: ""
    clip: true

    readonly property var modes: ["ws", "media", "volume", "dash", "idle"]
    readonly property var names: ({ ws: "Workspaces", media: "Medien", volume: "Volume", dash: "Dashboard", idle: "Pille" })
    property int step: -1
    function pick(m) { const i = modes.indexOf(m); if (i >= 0) { step = i; view.mode = m; } }
    readonly property string mode: view.mode
    Timer {
        interval: 1700; repeat: true; triggeredOnStart: true
        running: ipv.active && hov.hovered
        onTriggered: { ipv.step = (ipv.step + 1) % ipv.modes.length; view.mode = ipv.modes[ipv.step]; }
        onRunningChanged: if (!running) { ipv.step = -1; view.mode = "idle"; }
    }
    HoverHandler { id: hov }

    Isl.IslandView {
        id: view
        enabled: false
        visible: ipv.active
        // groesser als im Alltag, damit die Details der Raender und Verzierung zu sehen sind
        width: parent.width / 1.6; height: 400
        x: (parent.width - width) / 2
        scale: 1.6; transformOrigin: Item.Top
        themeId: ipv.th.id
        workspaces: ipv.island ? ipv.island.workspaces : []
        active: ipv.island && ipv.island.mainView() ? ipv.island.mainView().active : 1
        media: ipv.island ? ipv.island.media : ({ title: "", artist: "", art: "", playing: false, progress: 0 })
        volume: ipv.island ? ipv.island.volume : 0
        notif: ipv.island ? ipv.island.lastNotif : ({ summary: "", body: "", image: "" })
        stats: ipv.island ? ipv.island.statList : []
    }
    // Bauplan unter der Island: Masslinien fuer Breite, Hoehe und Eckradius (echte Werte, folgen der Feder)
    Item {
        id: plan
        anchors.horizontalCenter: parent.horizontalCenter
        y: view.bh * 1.6 + 18
        width: view.bw * 1.6; height: 60
        visible: ipv.active
        opacity: 0.85
        readonly property color lc: ipv.ui.dim || "#888"
        Rectangle { y: 10; width: parent.width; height: 1; color: plan.lc }
        Rectangle { y: 5; width: 1; height: 11; color: plan.lc }
        Rectangle { x: parent.width - 1; y: 5; width: 1; height: 11; color: plan.lc }
        Text { anchors.horizontalCenter: parent.horizontalCenter; y: 14; text: Math.round(view.bw) + " px Breite"; color: ipv.ui.tx || "#ddd"; font.family: ipv.uiFont; font.pixelSize: 10; font.features: { "tnum": 1 } }
        Row {
            anchors.horizontalCenter: parent.horizontalCenter; y: 32; spacing: 18
            Text { text: Math.round(view.bh) + " px height"; color: ipv.ui.dim || "#aaa"; font.family: ipv.uiFont; font.pixelSize: 9; font.features: { "tnum": 1 } }
            Text { text: Math.round(view.br) + " px Radius"; color: ipv.ui.dim || "#aaa"; font.family: ipv.uiFont; font.pixelSize: 9; font.features: { "tnum": 1 } }
            Text { text: "Feder " + (ipv.step >= 0 ? "active" : "in Ruhe"); color: ipv.step >= 0 ? (ipv.ui.acc || "#fff") : (ipv.ui.dim || "#aaa"); font.family: ipv.uiFont; font.pixelSize: 9 }
        }
    }
    Text {
        anchors.left: parent.left; anchors.bottom: parent.bottom
        text: ipv.step >= 0 ? "Island · " + ipv.names[ipv.modes[ipv.step]] : "Point: the island plays its transformations"
        color: ipv.ui.dim || "#aaa"
        font.family: ipv.uiFont; font.pixelSize: 10
    }
}
