import QtQuick

// Button on the glass: icon and/or text, hover veil, optionally active.
// "tip" appears in the status bar on hover.
Rectangle {
    id: k

    property string symbol: ""
    property string text: ""
    property string tip: ""
    property bool aktiv: false
    property bool primaer: false
    property bool gesperrt: false
    signal geklickt()

    implicitWidth: text ? reihe.implicitWidth + 20 : 30
    implicitHeight: 30
    radius: Stil.pixel ? 0 : Math.min(height / 2, Stil.innerRadius)
    opacity: gesperrt ? 0.35 : 1
    color: primaer ? (maus.containsMouse ? Qt.lighter(Stil.accent, 1.12) : Stil.accent)
         : aktiv ? Stil.sel
         : maus.containsMouse ? Stil.hover : "transparent"

    Row {
        id: reihe
        anchors.centerIn: parent
        spacing: 6
        Symbol {
            visible: k.symbol !== ""
            text: k.symbol
            px: 14
            color: k.primaer ? Stil.bg : k.aktiv ? Stil.accent : Stil.ink
        }
        Schrift {
            visible: k.text !== ""
            height: 30
            text: k.text
            color: k.primaer ? Stil.bg : Stil.ink
            font.bold: k.primaer
        }
    }

    MouseArea {
        id: maus
        anchors.fill: parent
        hoverEnabled: true
        enabled: !k.gesperrt
        cursorShape: Qt.PointingHandCursor
        onClicked: k.geklickt()
        onContainsMouseChanged: Stil.hinweis = containsMouse ? k.tip : ""
    }
}
