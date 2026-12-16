// Theme-Wechsler, Ansicht "Island": Seitenspalten um die echte Island. Links ihre Modi - Klick schaltet die
// Island in den Modus, der laufende ist markiert. Rechts ihre Bauteile: Raender (Farbe, Breite, Abstand),
// Visualizer-Farben, Uhr und Schrift; Klick auf eine Farbe kopiert sie.
import QtQuick
import "../../island/IslandThemes.js" as IT

Item {
    id: is
    required property var th
    property var ui: ({})
    property string uiFont: ""
    property var preview: null
    signal copy(string hex)
    readonly property var t: IT.T[th.id] || IT.T.tokyonight
    readonly property var bands: IT.BANDS[th.id] || []
    readonly property color acc: ui.acc || "#ffffff"

    component Cap: Text { color: is.ui.dim || "#aaa"; font.family: is.uiFont; font.pixelSize: 9; font.capitalization: Font.AllUppercase; font.letterSpacing: 1.2 }

    // ---- links: Modi
    Column {
        width: 220; spacing: 3
        Cap { text: "Modi · Klick schaltet" }
        Repeater {
            model: [["idle", "Pille", "Clock, workspaces, visualizer"], ["ws", "Workspaces", "Preview of all windows"], ["media", "Medien", "Titel, Cover, Fortschritt"],
                    ["volume", "Volume", "Slider with spring"], ["dash", "Dashboard", "Values at a glance"]]
            Item {
                id: mi
                required property var modelData
                readonly property bool on: is.preview && is.preview.mode === modelData[0]
                width: 220; height: 32
                Rectangle { anchors.fill: parent; radius: 8; color: Qt.rgba(is.acc.r, is.acc.g, is.acc.b, mi.on ? 0.16 : (mh.hovered ? 0.06 : 0))
                    border.width: mi.on ? 1 : 0; border.color: is.acc
                    Behavior on color { ColorAnimation { duration: 140 } } }
                Text { x: 10; y: 3; text: mi.modelData[1]; color: mi.on ? (is.ui.hi || "#fff") : (is.ui.tx || "#ddd"); font.family: is.uiFont; font.pixelSize: 11 }
                Text { x: 10; y: 17; text: mi.modelData[2]; color: is.ui.dim || "#aaa"; font.family: is.uiFont; font.pixelSize: 9 }
                HoverHandler { id: mh; cursorShape: Qt.PointingHandCursor }
                TapHandler { onTapped: if (is.preview) is.preview.pick(mi.modelData[0]) }
            }
        }
    }

    // ---- rechts: Bauteile
    Column {
        x: is.width - 220; width: 220; spacing: 4
        Cap { text: "Borders" }
        Repeater {
            model: is.bands
            Row {
                id: br
                required property var modelData
                spacing: 8
                Rectangle { width: 30; height: Math.max(3, br.modelData.sw || 6); radius: 1; color: br.modelData.c; anchors.verticalCenter: parent.verticalCenter
                    TapHandler { onTapped: is.copy(String(br.modelData.c)) } }
                Text { text: String(br.modelData.c).toUpperCase() + " · " + (br.modelData.sw ? br.modelData.sw + " px" : (br.modelData.tile ? br.modelData.tile : "Fläche")) + " · " + br.modelData.o + " px outside"
                    color: is.ui.tx || "#ddd"; font.family: is.uiFont; font.pixelSize: 9 }
            }
        }
        Text { visible: !is.bands.length; text: "Dotted border inside instead of borders"; color: is.ui.tx || "#ddd"; font.family: is.uiFont; font.pixelSize: 9 }
        Item { width: 1; height: 2 }
        Cap { text: "Visualizer" }
        Row {
            spacing: 4
            Repeater {
                model: is.t.viz || []
                Rectangle {
                    required property var modelData
                    required property int index
                    width: 10; height: 8 + (index % 3) * 5; radius: 2; color: modelData; anchors.bottom: parent.bottom
                    TapHandler { onTapped: is.copy(String(parent.modelData)) }
                }
            }
        }
        Item { width: 1; height: 2 }
        Cap { text: "Clock and font" }
        Row {
            spacing: 8
            Text { text: "21:47"; color: is.t.clk ? is.t.clk.color : "#fff"; font.family: is.t.font; font.weight: is.t.fw; font.pixelSize: 18; font.features: { "tnum": 1 } }
            Text { anchors.verticalCenter: parent.verticalCenter; text: is.t.font + " · " + (is.t.clk ? is.t.clk.size + " px" : ""); color: is.ui.tx || "#ddd"; font.family: is.uiFont; font.pixelSize: 9 }
        }
    }
}
