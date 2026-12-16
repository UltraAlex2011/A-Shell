import QtQuick
import "format.js" as F

// Left column: places, bookmarks, drives, devices & network, trash.
// Files can be dragged onto every entry (copy/move).
Item {
    id: leiste

    property var orte: []
    property var lesezeichen: []
    property var laufwerke: []
    property var geraete: []
    property int korb: 0
    property string pfad: ""

    signal gehe(string ziel)
    signal einhaengen(var laufwerk)
    signal aushaengen(var laufwerk)
    signal lesezeichenMenue(string ziel, real x, real y)
    signal geraetGeklickt(var geraet)
    signal geraetAuswerfen(var geraet)
    signal geraetMenue(var geraet, real x, real y)
    signal verbinden()
    signal abgelegt(var urls, string ziel, bool kopieren)

    component Ueberschrift: Schrift {
        width: parent.width
        height: 26
        leftPadding: 10
        px: 11
        color: Stil.muted
        font.bold: true
        font.letterSpacing: Stil.pixel ? 0 : 0.8
        font.capitalization: Font.AllUppercase
    }

    component Eintrag: Rectangle {
        id: ein
        property string symbol: ""
        property string text: ""
        property string ziel: ""
        property string zusatz: ""
        property bool auswerfen: false
        signal geklickt()
        signal rechts(real x, real y)
        signal auswerfenGeklickt()

        readonly property bool hier: ziel !== "" && leiste.pfad === ziel
        width: parent.width
        height: 30
        radius: Stil.pixel ? 0 : Math.max(0, Stil.innerRadius - 2)
        color: hier ? Stil.sel : ablage.containsDrag ? Stil.sel : maus.containsMouse ? Stil.hover : "transparent"
        border.width: ablage.containsDrag ? 1 : 0
        border.color: Stil.selLine

        Symbol {
            x: 6
            anchors.verticalCenter: parent.verticalCenter
            text: ein.symbol
            px: 14
            color: ein.hier ? Stil.accent : Stil.muted
        }
        Schrift {
            x: 34
            width: parent.width - x - (zusatzText.visible ? zusatzText.width + 8 : 0) - (ein.auswerfen ? 30 : 8)
            height: parent.height
            text: ein.text
            color: ein.hier ? Stil.ink : Qt.darker(Stil.ink, 1.05)
            font.bold: ein.hier
        }
        Schrift {
            id: zusatzText
            visible: ein.zusatz !== ""
            anchors.right: parent.right
            anchors.rightMargin: ein.auswerfen ? 32 : 10
            height: parent.height
            text: ein.zusatz
            color: Stil.muted
            px: 11
        }
        MouseArea {
            id: maus
            anchors.fill: parent
            hoverEnabled: true
            acceptedButtons: Qt.LeftButton | Qt.RightButton
            cursorShape: Qt.PointingHandCursor
            onClicked: mouse => {
                if (mouse.button === Qt.RightButton) {
                    const p = mapToItem(leiste, mouse.x, mouse.y);
                    ein.rechts(p.x, p.y);
                } else {
                    ein.geklickt();
                }
            }
        }
        Knopf {
            visible: ein.auswerfen
            anchors.right: parent.right
            anchors.rightMargin: 2
            anchors.verticalCenter: parent.verticalCenter
            implicitWidth: 26
            implicitHeight: 26
            symbol: ""
            tip: "Unmount"
            onGeklickt: ein.auswerfenGeklickt()
        }
        DropArea {
            id: ablage
            anchors.fill: parent
            enabled: ein.ziel !== "" && ein.ziel !== "papierkorb://"
            onDropped: drop => {
                if (!drop.hasUrls) return;
                leiste.abgelegt(drop.urls, ein.ziel, drop.proposedAction === Qt.CopyAction);
                drop.accept(drop.proposedAction);
            }
        }
    }

    Flickable {
        anchors.fill: parent
        anchors.margins: 8
        contentHeight: spalte.implicitHeight
        clip: true
        boundsBehavior: Flickable.StopAtBounds
        RadScroll {}

        Column {
            id: spalte
            width: parent.width
            spacing: 1

            Ueberschrift { text: "Orte" }
            Repeater {
                model: leiste.orte
                delegate: Eintrag {
                    required property var modelData
                    symbol: F.ORTE[modelData.icon] || ""
                    text: modelData.name
                    ziel: modelData.pfad
                    onGeklickt: leiste.gehe(modelData.pfad)
                }
            }
            Eintrag {
                symbol: F.ORTE.korb
                text: "Papierkorb"
                ziel: "papierkorb://"
                zusatz: leiste.korb > 0 ? String(leiste.korb) : ""
                onGeklickt: leiste.gehe("papierkorb://")
            }

            Item { width: 1; height: 8; visible: leiste.lesezeichen.length > 0 }
            Ueberschrift { text: "Lesezeichen"; visible: leiste.lesezeichen.length > 0 }
            Repeater {
                model: leiste.lesezeichen
                delegate: Eintrag {
                    required property var modelData
                    symbol: F.ORTE.lesezeichen
                    text: modelData.split("/").pop() || "/"
                    ziel: modelData
                    onGeklickt: leiste.gehe(modelData)
                    onRechts: (x, y) => leiste.lesezeichenMenue(modelData, x, y)
                }
            }

            Item { width: 1; height: 8; visible: leiste.laufwerke.length > 0 }
            Ueberschrift { text: "Laufwerke"; visible: leiste.laufwerke.length > 0 }
            Repeater {
                model: leiste.laufwerke
                delegate: Eintrag {
                    required property var modelData
                    symbol: modelData.entfernbar ? F.ORTE.usb : F.ORTE.laufwerk
                    text: modelData.name
                    ziel: modelData.pfad
                    zusatz: modelData.groesse ? F.groesse(modelData.groesse) : ""
                    auswerfen: modelData.pfad !== "" && modelData.obj !== ""
                    opacity: modelData.pfad ? 1 : 0.7
                    onGeklickt: modelData.pfad ? leiste.gehe(modelData.pfad) : leiste.einhaengen(modelData)
                    onAuswerfenGeklickt: leiste.aushaengen(modelData)
                }
            }

            // phones, cameras (gvfs) and servers; unconnected ones pale,
            // a click mounts it
            Item { width: 1; height: 8 }
            Ueberschrift { text: "Devices & network" }
            Repeater {
                model: leiste.geraete
                delegate: Eintrag {
                    required property var modelData
                    symbol: ({ iphone: "\uf10b", handy: "\uf10b", kamera: "\uf030" })[modelData.art] || "\uf233"
                    text: modelData.name
                    ziel: modelData.pfad
                    auswerfen: modelData.pfad !== "" && modelData.uri !== ""
                    opacity: modelData.pfad ? 1 : 0.7
                    onGeklickt: leiste.geraetGeklickt(modelData)
                    onAuswerfenGeklickt: leiste.geraetAuswerfen(modelData)
                    onRechts: (x, y) => leiste.geraetMenue(modelData, x, y)
                }
            }
            Eintrag {
                symbol: "\uf1e6"
                text: "Mit Server verbinden …"
                onGeklickt: leiste.verbinden()
            }
        }
    }
}
