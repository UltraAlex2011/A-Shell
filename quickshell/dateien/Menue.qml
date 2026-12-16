import QtQuick

// Context menu as a layer above the whole window. Entries:
//   { text, symbol, taste, aktion: function, gesperrt }  or  { trenner: true }
// a click beside it or Esc closes; arrows + Enter operate it.
Item {
    id: menue

    property var eintraege: []
    property int markiert: -1
    readonly property bool offen: visible

    anchors.fill: parent
    visible: false
    z: 100

    function zeigen(x, y, liste) {
        eintraege = liste;
        markiert = -1;
        visible = true;
        // keep inside the window
        panel.x = Math.max(6, Math.min(x, width - panel.width - 6));
        panel.y = Math.max(6, Math.min(y, height - panel.height - 6));
        forceActiveFocus();
    }
    function schliessen() {
        visible = false;
    }
    function ausloesen(i) {
        const e = eintraege[i];
        if (!e || e.trenner || e.gesperrt)
            return;
        schliessen();
        e.aktion();
    }
    function schritt(d) {
        let i = markiert;
        for (let n = 0; n < eintraege.length; n++) {
            i = (i + d + eintraege.length) % eintraege.length;
            if (!eintraege[i].trenner && !eintraege[i].gesperrt) {
                markiert = i;
                return;
            }
        }
    }

    Keys.onPressed: event => {
        if (event.key === Qt.Key_Escape) schliessen();
        else if (event.key === Qt.Key_Down) schritt(1);
        else if (event.key === Qt.Key_Up) schritt(-1);
        else if (event.key === Qt.Key_Return || event.key === Qt.Key_Enter) ausloesen(markiert);
        event.accepted = true;
    }

    MouseArea {
        anchors.fill: parent
        acceptedButtons: Qt.AllButtons
        onPressed: menue.schliessen()
        onWheel: wheel => wheel.accepted = true
    }

    Rectangle {
        id: panel
        width: 250
        height: spalte.implicitHeight + 12
        radius: Stil.pixel ? 0 : Stil.innerRadius
        color: Stil.solid
        border.width: Stil.lineWidth
        border.color: Stil.line

        MouseArea { anchors.fill: parent; acceptedButtons: Qt.AllButtons }

        Column {
            id: spalte
            x: 6; y: 6
            width: parent.width - 12
            Repeater {
                model: menue.eintraege
                delegate: Item {
                    id: zeile
                    required property var modelData
                    required property int index
                    width: spalte.width
                    height: modelData.trenner ? 9 : 30

                    Rectangle {
                        visible: zeile.modelData.trenner === true
                        anchors.centerIn: parent
                        width: parent.width - 16
                        height: 1
                        color: Stil.faint
                    }
                    Rectangle {
                        visible: !zeile.modelData.trenner
                        anchors.fill: parent
                        radius: Stil.pixel ? 0 : Math.max(0, Stil.innerRadius - 4)
                        color: menue.markiert === zeile.index ? Stil.sel : "transparent"
                        opacity: zeile.modelData.gesperrt ? 0.4 : 1
                        Symbol {
                            x: 6
                            anchors.verticalCenter: parent.verticalCenter
                            text: zeile.modelData.symbol || ""
                            px: 13
                            color: Stil.accent
                        }
                        Schrift {
                            x: 34
                            width: parent.width - x - tasteText.width - 14
                            height: parent.height
                            text: zeile.modelData.text || ""
                        }
                        Schrift {
                            id: tasteText
                            anchors.right: parent.right
                            anchors.rightMargin: 8
                            height: parent.height
                            text: zeile.modelData.taste || ""
                            color: Stil.muted
                            px: 11
                        }
                        MouseArea {
                            anchors.fill: parent
                            hoverEnabled: true
                            cursorShape: Qt.PointingHandCursor
                            onEntered: menue.markiert = zeile.index
                            onClicked: menue.ausloesen(zeile.index)
                        }
                    }
                }
            }
        }
    }
}
