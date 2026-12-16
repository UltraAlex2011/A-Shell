import QtQuick

// input field in a well; Enter/Esc as signals
Rectangle {
    id: feld

    property alias text: eingabe.text
    property alias eingabe: eingabe
    property string platzhalter: ""
    property string symbol: ""
    signal bestaetigt()
    signal abgebrochen()
    signal getippt()
    signal fokusWeg()

    implicitHeight: 30
    radius: Stil.pixel ? 0 : Math.min(height / 2, Stil.innerRadius)
    color: Stil.trough
    border.width: eingabe.activeFocus ? 1 : 0
    border.color: Stil.selLine

    Symbol {
        id: sym
        visible: feld.symbol !== ""
        x: 6
        anchors.verticalCenter: parent.verticalCenter
        text: feld.symbol
        px: 13
        color: Stil.muted
    }

    TextInput {
        id: eingabe
        anchors.fill: parent
        anchors.leftMargin: sym.visible ? sym.width + 10 : 12
        anchors.rightMargin: 12
        verticalAlignment: TextInput.AlignVCenter
        clip: true
        color: Stil.ink
        selectionColor: Stil.accent
        selectedTextColor: Stil.bg
        font.family: Stil.font
        font.pixelSize: Stil.fs(13)
        Keys.onReturnPressed: feld.bestaetigt()
        Keys.onEnterPressed: feld.bestaetigt()
        Keys.onEscapePressed: feld.abgebrochen()
        onTextEdited: feld.getippt()
        onActiveFocusChanged: if (!activeFocus) feld.fokusWeg()

        Schrift {
            anchors.fill: parent
            visible: !eingabe.text && !eingabe.activeFocus
            text: feld.platzhalter
            color: Stil.muted
        }
    }
}
