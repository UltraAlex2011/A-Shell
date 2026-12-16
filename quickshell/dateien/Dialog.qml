import QtQuick

// Centered window above a darkened glass. The content comes as children,
// buttons as "knoepfe" ([{text, primaer, aktion}]). Esc closes.
Item {
    id: dlg

    property string titel: ""
    property string symbol: ""
    property int breite: 440
    property var knoepfe: []
    default property alias inhalt: platz.data
    signal geschlossen()

    anchors.fill: parent
    visible: false
    z: 90

    function zeigen() {
        visible = true;
        forceActiveFocus();
    }
    function schliessen() {
        visible = false;
        geschlossen();
    }

    Keys.onEscapePressed: schliessen()

    Rectangle {
        anchors.fill: parent
        color: Qt.rgba(0, 0, 0, 0.35)
        radius: Stil.pixel ? 0 : Stil.radius
        MouseArea {
            anchors.fill: parent
            acceptedButtons: Qt.AllButtons
            onPressed: dlg.schliessen()
            onWheel: wheel => wheel.accepted = true
        }
    }

    Rectangle {
        id: panel
        anchors.centerIn: parent
        width: dlg.breite
        height: kopf.height + platz.childrenRect.height + fuss.height + 44
        radius: Stil.pixel ? 0 : Stil.radius
        color: Stil.solid
        border.width: Stil.lineWidth
        border.color: Stil.line
        MouseArea { anchors.fill: parent; acceptedButtons: Qt.AllButtons }

        Row {
            id: kopf
            x: 18; y: 14
            height: 28
            spacing: 8
            Symbol { text: dlg.symbol; color: Stil.accent; px: 15; anchors.verticalCenter: parent.verticalCenter }
            Schrift { text: dlg.titel; px: 15; font.bold: true; height: 28 }
        }

        Item {
            id: platz
            x: 18
            y: kopf.y + kopf.height + 10
            width: parent.width - 36
            height: childrenRect.height
        }

        Row {
            id: fuss
            anchors.right: parent.right
            anchors.rightMargin: 14
            anchors.bottom: parent.bottom
            anchors.bottomMargin: 12
            height: 30
            spacing: 8
            Repeater {
                model: dlg.knoepfe
                delegate: Knopf {
                    required property var modelData
                    text: modelData.text
                    primaer: modelData.primaer === true
                    onGeklickt: modelData.aktion()
                }
            }
        }
    }
}
