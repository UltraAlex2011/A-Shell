// Theme-Wechsler, Ansicht "Dashboard": Seitenspalten um das Mini-Dashboard. Links der Aufbau des Themes
// (Kacheln, Fluegel, Insel, Ecken, was sich bewegt), rechts die Legende aller Kacheln - Zeigen auf einen Namen laesst
// die Kachel im Mini-Dashboard aufleuchten (hl).
import QtQuick

Item {
    id: dl
    required property var th
    property var ui: ({})
    property string uiFont: ""
    property var keys: []
    property var skin: ({})
    property string hl: ""
    readonly property var names: ({ cpu: "Prozessor", ram: "Speicher", temp: "Temperatur", gpu: "Grafik", fan: "Lüfter", net: "Netzwerk",
        disk: "Laufwerk", proc: "Prozesse", power: "Performance", sys: "System", note: "Notizen", energy: "Energie", sw: "Schalter", upd: "Updates",
        kal: "Kalender", weck: "Wecker", timer: "Timer", welt: "Weltuhr", todo: "Aufgaben", clip: "Ablage", shot: "Aufnahme", farbe: "Color",
        wlan: "WLAN", bt: "Bluetooth", ping: "Ping", dl: "Downloads", akku: "Akku", lw: "Laufwerke", dienst: "Dienste", mel: "Mitteilungen" })
    readonly property var ins: skin.insel || [660, 0, 1240, 760, 44]
    readonly property var inner: keys.filter(k => { const r = skin.rect[k]; return r[0] >= ins[0] - 2 && r[0] + r[2] <= ins[0] + ins[2] + 2; })
    readonly property var wings: keys.filter(k => inner.indexOf(k) < 0)

    component Cap: Text { color: dl.ui.dim || "#aaa"; font.family: dl.uiFont; font.pixelSize: 9; font.capitalization: Font.AllUppercase; font.letterSpacing: 1.2 }
    component Kv: Row {
        property string k
        property string v
        spacing: 6
        Text { width: 70; text: parent.k; color: dl.ui.dim || "#aaa"; font.family: dl.uiFont; font.pixelSize: 10 }
        Text { width: 140; elide: Text.ElideRight; text: parent.v; color: dl.ui.tx || "#ddd"; font.family: dl.uiFont; font.pixelSize: 10; font.features: { "tnum": 1 } }
    }

    // ---- links: Aufbau
    Column {
        width: 220; spacing: 4
        Cap { text: "Aufbau" }
        Kv { k: "Kacheln"; v: dl.inner.length + " in the island" }
        Kv { k: "Wings"; v: dl.wings.length + " Widgets" }
        Kv { k: "Insel"; v: dl.ins[2] + " × " + dl.ins[3] + " px" }
        Kv { k: "Ecken"; v: dl.ins[4] + " px · Karten " + (dl.th.r || 0) + " px" }
        Kv { k: "Font"; v: dl.th.font.b }
        Item { width: 1; height: 4 }
        Cap { text: "What moves" }
        Repeater {
            model: ["Chaser lights on every edge", "Scan wipe on new values", "Click wave and pointer light", "Design patterns in the tiles", "own motif per wing widget"]
            Row {
                required property string modelData
                required property int index
                spacing: 8
                Rectangle { width: 5; height: 5; radius: 2.5; anchors.verticalCenter: parent.verticalCenter; color: index % 2 ? dl.th.c.acc2 : dl.th.c.acc }
                Text { text: modelData; color: dl.ui.tx || "#ddd"; font.family: dl.uiFont; font.pixelSize: 9 }
            }
        }
    }

    // ---- rechts: Legende, Zeigen hebt die Kachel hervor
    Item {
        x: dl.width - 220; width: 220; height: dl.height
        Cap { text: "Kacheln · zeigen hebt hervor" }
        Grid {
            y: 16; columns: 2; columnSpacing: 10; rowSpacing: 0
            Repeater {
                model: dl.keys
                Item {
                    id: li
                    required property string modelData
                    readonly property bool wing: dl.wings.indexOf(modelData) >= 0
                    width: 105; height: 12
                    Rectangle { width: 5; height: 5; radius: li.wing ? 0 : 2.5; anchors.verticalCenter: parent.verticalCenter
                        color: dl.hl === li.modelData ? dl.th.c.acc : (li.wing ? dl.th.c.acc2 : dl.th.c.line) }
                    Text { x: 10; anchors.verticalCenter: parent.verticalCenter; text: dl.names[li.modelData] || li.modelData
                        color: dl.hl === li.modelData ? (dl.ui.hi || "#fff") : (dl.ui.tx || "#ddd"); font.family: dl.uiFont; font.pixelSize: 9 }
                    HoverHandler { onHoveredChanged: dl.hl = hovered ? li.modelData : (dl.hl === li.modelData ? "" : dl.hl) }
                }
            }
        }
    }
}
