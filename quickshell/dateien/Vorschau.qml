import QtQuick
import "format.js" as F

// Right column: what is currently selected. One entry -> big picture or
// icon, beginning of the text, key data; several -> count and total.
Item {
    id: vs

    property var eintrag: null
    property var auswahl: []
    property string text: ""            // beginning of the text (comes from the backend)
    property var ordnerInfo: null       // {bytes, dateien, ordner, fertig}

    readonly property bool mehrere: auswahl.length > 1
    readonly property real summe: auswahl.reduce((a, e) => a + (e.d ? 0 : e.s), 0)

    function url(p) { return "file://" + p.split("/").map(encodeURIComponent).join("/"); }

    component Angabe: Column {
        property string titel: ""
        property string wert: ""
        width: parent.width
        visible: wert !== ""
        spacing: 1
        Schrift { width: parent.width; text: parent.titel; px: 11; color: Stil.muted; height: 16 }
        Schrift { width: parent.width; text: parent.wert; px: 12; height: 18; elide: Text.ElideMiddle }
    }

    Flickable {
        anchors.fill: parent
        anchors.margins: 12
        contentHeight: spalte.implicitHeight
        clip: true
        boundsBehavior: Flickable.StopAtBounds
        RadScroll {}

        Column {
            id: spalte
            width: parent.width
            spacing: 12

            // picture / icon
            Rectangle {
                width: parent.width
                height: Math.min(width, 220)
                radius: Stil.pixel ? 0 : Stil.innerRadius
                color: Stil.trough
                visible: vs.eintrag !== null || vs.mehrere

                Image {
                    id: gross
                    anchors.fill: parent
                    anchors.margins: 6
                    visible: status === Image.Ready && !vs.mehrere
                    source: !vs.mehrere && vs.eintrag && F.istBild(vs.eintrag) ? vs.url(vs.eintrag.p) : ""
                    sourceSize.width: 480
                    sourceSize.height: 480
                    fillMode: Image.PreserveAspectFit
                    asynchronous: true
                    cache: false
                    mipmap: true
                }
                Symbol {
                    anchors.centerIn: parent
                    visible: !gross.visible
                    px: 64
                    text: vs.mehrere ? "" : vs.eintrag ? F.symbol(vs.eintrag) : ""
                    color: vs.mehrere || (vs.eintrag && vs.eintrag.d) ? Stil.accent : Stil.muted
                }
            }

            Text {
                width: parent.width
                text: vs.mehrere ? vs.auswahl.length + " items selected" : vs.eintrag ? vs.eintrag.n : ""
                color: Stil.ink
                font.family: Stil.font
                font.pixelSize: Stil.fs(15)
                font.bold: true
                wrapMode: Text.WrapAnywhere
                maximumLineCount: 3
                elide: Text.ElideRight
            }

            Column {
                width: parent.width
                spacing: 8
                visible: vs.mehrere
                Angabe {
                    titel: "Dateien"
                    readonly property int n: vs.auswahl.filter(e => !e.d).length
                    wert: n ? n + " · " + F.groesse(vs.summe) : ""
                }
                Angabe {
                    titel: "Folder"
                    readonly property int n: vs.auswahl.filter(e => e.d).length
                    wert: n ? String(n) : ""
                }
            }

            Column {
                width: parent.width
                spacing: 8
                visible: !vs.mehrere && vs.eintrag !== null
                Angabe { titel: "Typ"; wert: vs.eintrag ? F.typName(vs.eintrag.t, vs.eintrag.d, vs.eintrag.tr) : "" }
                Angabe {
                    titel: "Size"
                    wert: !vs.eintrag ? ""
                        : !vs.eintrag.d ? F.groesse(vs.eintrag.s)
                        : vs.ordnerInfo ? F.groesse(vs.ordnerInfo.bytes) + " · " + vs.ordnerInfo.dateien + " Dateien"
                                          + (vs.ordnerInfo.fertig ? "" : " …")
                        : "…"
                }
                Angabe { titel: "Modified"; wert: vs.eintrag ? F.datumLang(vs.eintrag.m) : "" }
                Angabe { titel: "Ursprung"; wert: vs.eintrag && vs.eintrag.original ? vs.eintrag.original : "" }
                Angabe { titel: "Ort"; wert: vs.eintrag && vs.eintrag.ort && vs.eintrag.ort !== "." ? vs.eintrag.ort : "" }
            }

            // Textanfang
            Rectangle {
                width: parent.width
                height: Math.min(textVorschau.implicitHeight + 16, 320)
                visible: !vs.mehrere && vs.text !== ""
                radius: Stil.pixel ? 0 : Stil.innerRadius
                color: Stil.trough
                clip: true
                Text {
                    id: textVorschau
                    x: 8; y: 8
                    width: parent.width - 16
                    text: vs.text
                    color: Stil.muted
                    font.family: Stil.mono
                    font.pixelSize: Stil.pixel ? 8 : 10
                    wrapMode: Text.WrapAnywhere
                    textFormat: Text.PlainText
                }
            }
        }
    }

    Schrift {
        anchors.centerIn: parent
        visible: vs.eintrag === null && !vs.mehrere
        text: "Nothing selected"
        color: Stil.muted
    }
}
