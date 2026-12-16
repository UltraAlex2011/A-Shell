// Theme-Wechsler, Ansicht "Bausteine": Schalter, Regler, Knoepfe, Pillen, Auswahl, Fortschritt und
// Eingabefeld in Farben, Schriften und Ecken des gewaehlten Themes - alles bedienbar, Farben gleiten
// beim Wechsel des Themes.
import QtQuick
import qs.theme

Item {
    id: wv
    required property var th
    property bool active: false
    readonly property var c: th.c
    readonly property real r: th.r
    readonly property string fb: th.font.b
    readonly property int fbw: th.font.bw
    readonly property string fh: th.font.h
    readonly property int fhw: th.font.hw

    component Cap: Text {
        color: wv.c.dim; font.family: wv.fb; font.weight: wv.fbw; font.pixelSize: 10
        font.capitalization: Font.AllUppercase; font.letterSpacing: 1.2
        Behavior on color { ColorAnimation { duration: 400 } }
    }
    component Card: Rectangle {
        radius: wv.r; color: wv.c.card; border.width: 1; border.color: wv.c.line
        Behavior on color { ColorAnimation { duration: 400 } }
        Behavior on border.color { ColorAnimation { duration: 400 } }
    }
    // Schalter: Knopf federt, Spur faerbt sich
    component Switch: Item {
        id: sw
        property bool on: false
        width: 40; height: 22
        Rectangle {
            anchors.fill: parent; radius: Math.min(wv.r * 2, height / 2)
            color: sw.on ? wv.c.acc : wv.c.bg; border.width: 1; border.color: sw.on ? wv.c.acc : wv.c.line
            Behavior on color { ColorAnimation { duration: 180 } }
        }
        Rectangle {
            width: 16; height: 16; radius: Math.min(wv.r * 2, 8); y: 3
            x: sw.on ? sw.width - width - 3 : 3
            Behavior on x { SpringAnimation { spring: 6; damping: 0.42; epsilon: 0.2 } }
            color: sw.on ? wv.c.bg : wv.c.dim
            Behavior on color { ColorAnimation { duration: 180 } }
        }
        TapHandler { onTapped: sw.on = !sw.on }
    }

    Row {
        anchors.fill: parent
        spacing: 14
        // ---- Schalter und Auswahl
        Card {
            width: 300; height: parent.height
            Cap { x: 14; y: 12; text: "Schalter" }
            Column {
                x: 14; y: 34; spacing: 10
                Repeater {
                    model: [["WLAN", true], ["Bluetooth", false], ["Do not disturb", true]]
                    Row {
                        required property var modelData
                        spacing: 12
                        Switch { on: modelData[1] }
                        Text { anchors.verticalCenter: parent.verticalCenter; text: modelData[0]; color: wv.c.tx; font.family: wv.fb; font.weight: wv.fbw; font.pixelSize: 13 }
                    }
                }
            }
            // Auswahlkaestchen
            Row {
                x: 14; y: 142; spacing: 16
                Repeater {
                    model: ["Ton", "Klicks"]
                    Row {
                        id: cb
                        required property string modelData
                        property bool on: modelData === "Ton"
                        spacing: 8
                        Rectangle {
                            width: 18; height: 18; radius: Math.min(wv.r, 5)
                            color: cb.on ? wv.c.acc : "transparent"; border.width: 1.5; border.color: cb.on ? wv.c.acc : wv.c.line
                            Behavior on color { ColorAnimation { duration: 160 } }
                            Text { anchors.centerIn: parent; text: "✓"; color: wv.c.bg; font.pixelSize: 12; opacity: cb.on ? 1 : 0; scale: cb.on ? 1 : 0.4
                                Behavior on opacity { NumberAnimation { duration: 140 } } Behavior on scale { SpringAnimation { spring: 8; damping: 0.4; epsilon: 0.01 } } }
                            TapHandler { onTapped: cb.on = !cb.on }
                        }
                        Text { anchors.verticalCenter: parent.verticalCenter; text: cb.modelData; color: wv.c.tx; font.family: wv.fb; font.weight: wv.fbw; font.pixelSize: 13 }
                    }
                }
            }
        }
        // ---- Regler, Fortschritt, Eingabe
        Card {
            width: 470; height: parent.height
            Cap { x: 14; y: 12; text: "Regler · Fortschritt · Eingabe" }
            // Regler: ziehen oder klicken, Knopf federt
            Item {
                id: sl
                x: 14; y: 44; width: parent.width - 90; height: 20
                property real v: 0.62
                Rectangle { y: 8; width: parent.width; height: 4; radius: 2; color: wv.c.line }
                Rectangle { y: 8; width: knob.x + knob.width / 2; height: 4; radius: 2; color: wv.c.acc }
                Rectangle {
                    id: knob
                    width: 18; height: 18; radius: Math.min(wv.r * 2, 9); y: 1
                    x: sl.v * (sl.width - width)
                    Behavior on x { enabled: !drag.active; SpringAnimation { spring: 7; damping: 0.5; epsilon: 0.2 } }
                    color: wv.c.hi; border.width: 2; border.color: wv.c.acc
                    scale: drag.active ? 1.15 : 1
                    Behavior on scale { SpringAnimation { spring: 8; damping: 0.45; epsilon: 0.005 } }
                }
                DragHandler {
                    id: drag; target: null
                    onCentroidChanged: if (active) sl.v = Math.max(0, Math.min(1, centroid.position.x / sl.width))
                }
                TapHandler { onTapped: (ev) => sl.v = Math.max(0, Math.min(1, ev.position.x / sl.width)) }
            }
            Text {
                x: parent.width - 66; y: 44; width: 52; horizontalAlignment: Text.AlignRight
                text: Math.round(sl.v * 100) + " %"; color: wv.c.hi
                font.family: wv.th.font.n; font.weight: wv.th.font.nw; font.pixelSize: 14; font.features: { "tnum": 1 }
            }
            // Fortschritt laeuft ehrlich gleichmaessig, springt bei Schritten
            Rectangle {
                x: 14; y: 84; width: parent.width - 28; height: 6; radius: Math.min(wv.r, 3); color: wv.c.line
                Rectangle {
                    id: prog
                    property real v: 0
                    width: parent.width * v; height: parent.height; radius: parent.radius
                    gradient: Gradient { orientation: Gradient.Horizontal
                        GradientStop { position: 0; color: wv.c.acc } GradientStop { position: 1; color: wv.c.acc2 } }
                    SequentialAnimation on v {
                        running: wv.active && Fx.on; loops: Animation.Infinite
                        NumberAnimation { from: 0; to: 1; duration: 2600 }
                        PauseAnimation { duration: 500 }
                    }
                }
            }
            // Eingabefeld mit Fokusring
            Rectangle {
                x: 14; y: 108; width: parent.width - 28; height: 34; radius: wv.r
                color: wv.c.bg; border.width: inp.activeFocus ? 2 : 1; border.color: inp.activeFocus ? wv.c.acc : wv.c.line
                Behavior on border.color { ColorAnimation { duration: 160 } }
                TextInput {
                    id: inp
                    x: 12; anchors.verticalCenter: parent.verticalCenter; width: parent.width - 24
                    color: wv.c.tx; selectionColor: wv.c.acc; selectedTextColor: wv.c.bg
                    font.family: wv.fb; font.weight: wv.fbw; font.pixelSize: 13
                    Text { visible: !inp.text; text: "Suchen …"; color: wv.c.dim; font: inp.font }
                }
            }
            // Warnung
            Row {
                x: 14; y: 154; spacing: 8
                Rectangle { width: 8; height: 8; radius: 4; color: wv.c.warn; anchors.verticalCenter: parent.verticalCenter
                    SequentialAnimation on opacity { running: wv.active && Fx.on; loops: Animation.Infinite
                        NumberAnimation { to: 0.35; duration: 900 } NumberAnimation { to: 1; duration: 900 } } }
                Text { text: "Battery at 15 % – connect the charger"; color: wv.c.warn; font.family: wv.fb; font.weight: wv.fbw; font.pixelSize: 12 }
            }
        }
        // ---- Knoepfe und Pillen
        Card {
            width: parent.width - 300 - 470 - 28; height: parent.height
            Cap { x: 14; y: 12; text: "Buttons · pills" }
            Row {
                x: 14; y: 36; spacing: 10
                Repeater {
                    model: [["Anwenden", true], ["Abbrechen", false]]
                    Rectangle {
                        id: bt
                        required property var modelData
                        width: lbl.implicitWidth + 28; height: 32; radius: wv.r
                        color: modelData[1] ? (bh.hovered ? Qt.lighter(wv.c.acc, 1.12) : wv.c.acc) : (bh.hovered ? Qt.rgba(1, 1, 1, 0.05) : "transparent")
                        border.width: modelData[1] ? 0 : 1; border.color: wv.c.line
                        Behavior on color { ColorAnimation { duration: 140 } }
                        scale: bp.pressed ? 0.95 : 1
                        Behavior on scale { SpringAnimation { spring: 9; damping: 0.5; epsilon: 0.002 } }
                        Text { id: lbl; anchors.centerIn: parent; text: bt.modelData[0]; color: bt.modelData[1] ? wv.c.bg : wv.c.tx; font.family: wv.fb; font.weight: Math.max(600, wv.fbw); font.pixelSize: 13 }
                        HoverHandler { id: bh }
                        TapHandler { id: bp }
                    }
                }
            }
            // Pillen: Auswahl gleitet mit Feder
            Item {
                id: pills
                x: 14; y: 86; width: row.width; height: 30
                property int sel: 0
                Rectangle {
                    readonly property Item it: row.children[pills.sel] || null
                    x: it ? it.x : 0; width: it ? it.width : 0; height: 30; radius: Math.min(wv.r * 3, 15)
                    color: wv.c.acc
                    Behavior on x { SpringAnimation { spring: 6; damping: 0.42; epsilon: 0.2 } }
                    Behavior on width { SpringAnimation { spring: 6; damping: 0.42; epsilon: 0.2 } }
                }
                Row {
                    id: row
                    spacing: 6
                    Repeater {
                        model: ["Alle", "Spiele", "Arbeit", "Musik"]
                        Item {
                            required property string modelData
                            required property int index
                            width: pt.implicitWidth + 24; height: 30
                            Text { id: pt; anchors.centerIn: parent; text: parent.modelData; color: pills.sel === parent.index ? wv.c.bg : wv.c.tx
                                font.family: wv.fb; font.weight: wv.fbw; font.pixelSize: 12
                                Behavior on color { ColorAnimation { duration: 160 } } }
                            TapHandler { onTapped: pills.sel = parent.index }
                        }
                    }
                }
            }
            Text {
                x: 14; y: 136; width: parent.width - 28; wrapMode: Text.WordWrap
                text: wv.th.name + " · " + wv.th.sub
                color: wv.c.hi; font.family: wv.fh; font.weight: wv.fhw; font.pixelSize: 15
            }
        }
    }
}
