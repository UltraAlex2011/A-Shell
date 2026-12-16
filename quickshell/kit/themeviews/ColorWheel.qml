// Theme-Wechsler, Ansicht "Farbrad & Kontrast": jede Farbe des Themes als Punkt auf einem Farbrad
// (Winkel = Farbton, Abstand = Saettigung, aus der Farbe selbst gerechnet). Die Punkte gleiten beim
// Wechsel des Themes federnd an ihre neue Stelle. Rechts die Kontrasttabelle des Designs mit AA/AAA.
import QtQuick
import qs.theme

Item {
    id: cw
    required property var th
    property bool active: false
    property var ui: ({})
    property string uiFont: ""
    property string hint: ""
    signal copy(string hex)

    readonly property real rad: height / 2 - 6
    // Farbrad: Farbtonring einmal gezeichnet (unabhaengig vom Theme)
    Canvas {
        id: ring
        width: cw.rad * 2 + 12; height: width
        onPaint: {
            const ctx = getContext("2d"), c = width / 2, r = cw.rad;
            ctx.reset();
            for (let a = 0; a < 360; a += 1) {
                ctx.beginPath();
                ctx.strokeStyle = Qt.hsla(a / 360, 0.65, 0.5, 0.55);
                ctx.lineWidth = 6;
                ctx.arc(c, c, r, (a - 90.6) * Math.PI / 180, (a - 89.2) * Math.PI / 180);
                ctx.stroke();
            }
            // Saettigungsringe
            ctx.strokeStyle = Qt.rgba(1, 1, 1, 0.08); ctx.lineWidth = 1;
            for (const f of [0.33, 0.66]) { ctx.beginPath(); ctx.arc(c, c, r * f, 0, 2 * Math.PI); ctx.stroke(); }
        }
        Component.onCompleted: requestPaint()
    }
    // feste Anzahl Punkte: beim Theme-Wechsel bleiben sie bestehen und gleiten zur neuen Lage
    Repeater {
        model: 24
        delegate: Item {
            id: dot
            required property int index
            readonly property var modelData: cw.th.wheel[index] || { n: "", hex: "#000000" }
            visible: index < cw.th.wheel.length
            readonly property color col: modelData.hex
            readonly property real hue: Math.max(0, col.hslHue)
            readonly property real sat: col.hsvSaturation
            readonly property real tx: ring.width / 2 + Math.sin(hue * 2 * Math.PI) * cw.rad * sat * 0.94
            readonly property real ty: ring.height / 2 - Math.cos(hue * 2 * Math.PI) * cw.rad * sat * 0.94
            x: tx - 8; y: ty - 8
            Behavior on x { SpringAnimation { spring: 3.5; damping: 0.32; epsilon: 0.1 } }
            Behavior on y { SpringAnimation { spring: 3.5; damping: 0.32; epsilon: 0.1 } }
            width: 16; height: 16
            Rectangle {
                anchors.centerIn: parent
                width: dh.hovered ? 16 : 11; height: width; radius: width / 2
                Behavior on width { SpringAnimation { spring: 8; damping: 0.45; epsilon: 0.05 } }
                color: dot.col; border.width: 1.5; border.color: Qt.rgba(1, 1, 1, 0.55)
                Behavior on color { ColorAnimation { duration: 400 } }
            }
            HoverHandler { id: dh; onHoveredChanged: cw.hint = hovered ? dot.modelData.n + " · " + dot.modelData.hex.toUpperCase() : "" }
            TapHandler { onTapped: cw.copy(dot.modelData.hex) }
        }
    }
    Text {
        x: 0; y: cw.height - 14
        text: cw.hint || "Hue and saturation · click copies"
        color: cw.ui.dim || "#aaa"; font.family: cw.uiFont; font.pixelSize: 10
    }

    // Kontrasttabelle: Rolle x Flaeche, Stufe als Plakette
    Item {
        x: ring.width + 40; y: 0
        width: cw.width - x; height: cw.height
        Row {
            x: 120; spacing: 0
            Repeater { model: ["Hintergrund", "Fläche", "Karte"]
                Text { required property string modelData; width: 150; text: modelData; color: cw.ui.dim || "#aaa"; font.family: cw.uiFont; font.pixelSize: 10; font.capitalization: Font.AllUppercase; font.letterSpacing: 1.2 } }
        }
        Column {
            y: 22; spacing: 5
            Repeater {
                model: cw.th.cm
                Row {
                    id: rowc
                    required property var modelData
                    required property int index
                    height: 24
                    opacity: 0
                    Component.onCompleted: fadeIn.start()
                    NumberAnimation on opacity { id: fadeIn; running: false; to: 1; duration: 260 }
                    Item {
                        width: 120; height: 24
                        Rectangle { width: 12; height: 12; radius: 3; anchors.verticalCenter: parent.verticalCenter
                            color: (cw.th.roles.find(r => r.n === rowc.modelData.n) || { hex: "#888" }).hex
                            Behavior on color { ColorAnimation { duration: 400 } } }
                        Text { x: 20; anchors.verticalCenter: parent.verticalCenter; text: rowc.modelData.n; color: cw.ui.tx || "#ddd"; font.family: cw.uiFont; font.pixelSize: 12 }
                    }
                    Repeater {
                        model: rowc.modelData.v
                        Item {
                            required property var modelData
                            width: 150; height: 24
                            Text { anchors.verticalCenter: parent.verticalCenter; text: modelData.r + " : 1"; color: cw.ui.hi || "#fff"; font.family: cw.uiFont; font.pixelSize: 12; font.features: { "tnum": 1 } }
                            Rectangle {
                                x: 74; anchors.verticalCenter: parent.verticalCenter
                                width: lv.implicitWidth + 12; height: 18; radius: 9
                                color: modelData.lv === "AAA" ? Qt.rgba(acc.r, acc.g, acc.b, 0.22) : "transparent"
                                border.width: 1; border.color: modelData.lv === "AAA" ? acc : (cw.ui.line || "#555")
                                readonly property color acc: cw.ui.acc || "#fff"
                                Text { id: lv; anchors.centerIn: parent; text: modelData.lv; color: cw.ui.tx || "#ddd"; font.family: cw.uiFont; font.pixelSize: 10; font.weight: 700 }
                            }
                        }
                    }
                }
            }
        }
    }
}
