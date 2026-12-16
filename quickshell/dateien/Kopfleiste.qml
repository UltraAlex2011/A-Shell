import QtQuick
import "format.js" as F

// Top bar: history, path (breadcrumbs or input), search, view.
Item {
    id: kl

    property string pfad: ""
    property string home: ""
    property var tresor: null       // open vault that pfad is in
    property bool zurueckGeht: false
    property bool vorGeht: false
    property string modus: "liste"
    property bool versteckt: false
    property bool vorschau: true
    property alias suchtext: suche.text

    signal zurueck()
    signal vor()
    signal hoch()
    signal gehe(string ziel)
    signal suchen(string text)
    signal modusWahl(string m)
    signal versteckteUmschalten()
    signal vorschauUmschalten()
    signal menue(real x, real y)
    signal abgelegt(var urls, string ziel, bool kopieren)

    implicitHeight: 46

    function pfadBearbeiten() {
        eingabe.text = pfad === "papierkorb://" ? "" : pfad;
        eingabe.visible = true;
        eingabe.eingabe.forceActiveFocus();
        eingabe.eingabe.selectAll();
    }
    function sucheFokus() {
        suche.eingabe.forceActiveFocus();
        suche.eingabe.selectAll();
    }

    // breadcrumbs: ~ for the home directory, otherwise from /
    // An open vault lives in RAM, but it is shown at its place on
    // the disk: the crumbs from the vault onwards lead back into the RAM content.
    readonly property var krumen: {
        if (pfad === "papierkorb://") return [{ name: "Papierkorb", ziel: "papierkorb://", symbol: F.ORTE.korb }];
        const k = [];
        let basis = "";
        const t = tresor;
        const echt = t ? t.quelle + pfad.slice(t.inhalt.length) : pfad;
        let rest = echt;
        if (echt === home || echt.startsWith(home + "/")) {
            k.push({ name: "", ziel: home, symbol: F.ORTE.home });
            basis = home;
            rest = echt.slice(home.length);
        } else {
            k.push({ name: "", ziel: "/", symbol: F.ORTE.wurzel });
        }
        for (const teil of rest.split("/").filter(x => x)) {
            basis += "/" + teil;
            const imTresor = t && (basis === t.quelle || basis.startsWith(t.quelle + "/"));
            k.push({ name: teil, ziel: imTresor ? t.inhalt + basis.slice(t.quelle.length) : basis,
                     symbol: t && basis === t.quelle ? "\uf09c" : "" });
        }
        return k;
    }

    Row {
        id: links
        x: 10
        anchors.verticalCenter: parent.verticalCenter
        spacing: 2
        Knopf { symbol: ""; tip: "Back (Alt+←)"; gesperrt: !kl.zurueckGeht; onGeklickt: kl.zurueck() }
        Knopf { symbol: ""; tip: "Vor (Alt+→)"; gesperrt: !kl.vorGeht; onGeklickt: kl.vor() }
        Knopf { symbol: ""; tip: "Parent folder (Alt+↑)"; gesperrt: kl.pfad === "/" || kl.pfad === "papierkorb://"; onGeklickt: kl.hoch() }
    }

    // Pfad
    Rectangle {
        id: pfadFeld
        anchors.left: links.right
        anchors.leftMargin: 8
        anchors.right: suche.left
        anchors.rightMargin: 8
        anchors.verticalCenter: parent.verticalCenter
        height: 32
        radius: Stil.pixel ? 0 : Math.min(height / 2, Stil.innerRadius)
        color: Stil.trough
        clip: true

        MouseArea {
            anchors.fill: parent
            cursorShape: Qt.IBeamCursor
            onClicked: kl.pfadBearbeiten()
        }

        ListView {
            id: krumenListe
            visible: !eingabe.visible
            anchors.fill: parent
            anchors.leftMargin: 4
            anchors.rightMargin: 4
            orientation: ListView.Horizontal
            RadScroll {}
            interactive: contentWidth > width
            model: kl.krumen
            spacing: 0
            onCountChanged: positionViewAtEnd()
            onWidthChanged: positionViewAtEnd()
            delegate: Row {
                id: krume
                required property var modelData
                required property int index
                height: krumenListe.height
                Schrift {
                    visible: krume.index > 0
                    height: parent.height
                    text: "›"
                    color: Stil.muted
                    px: 14
                    leftPadding: 2
                    rightPadding: 2
                }
                Rectangle {
                    id: flaeche
                    height: 26
                    anchors.verticalCenter: parent.verticalCenter
                    width: inhalt.implicitWidth + 14
                    radius: Stil.pixel ? 0 : Math.max(0, Stil.innerRadius - 4)
                    readonly property bool letzte: krume.index === kl.krumen.length - 1
                    color: ablage.containsDrag ? Stil.sel : km.containsMouse ? Stil.hover : "transparent"
                    Row {
                        id: inhalt
                        anchors.centerIn: parent
                        spacing: 4
                        Symbol {
                            visible: krume.modelData.symbol !== ""
                            text: krume.modelData.symbol
                            px: 13
                            color: Stil.accent
                            anchors.verticalCenter: parent.verticalCenter
                        }
                        Schrift {
                            visible: krume.modelData.name !== ""
                            height: 26
                            text: krume.modelData.name
                            font.bold: flaeche.letzte
                            color: flaeche.letzte ? Stil.ink : Stil.muted
                        }
                    }
                    MouseArea {
                        id: km
                        anchors.fill: parent
                        hoverEnabled: true
                        cursorShape: Qt.PointingHandCursor
                        onClicked: kl.gehe(krume.modelData.ziel)
                    }
                    DropArea {
                        id: ablage
                        anchors.fill: parent
                        enabled: krume.modelData.ziel !== "papierkorb://"
                        onDropped: drop => {
                            if (!drop.hasUrls) return;
                            kl.abgelegt(drop.urls, krume.modelData.ziel, drop.proposedAction === Qt.CopyAction);
                            drop.accept(drop.proposedAction);
                        }
                    }
                }
            }
        }

        Feld {
            id: eingabe
            visible: false
            anchors.fill: parent
            color: "transparent"
            symbol: ""
            onFokusWeg: visible = false
            onBestaetigt: {
                let z = text.trim().replace(/^~/, kl.home).replace(/^file:\/\//, "");
                if (z.length > 1) z = z.replace(/\/+$/, "");
                visible = false;
                if (z) kl.gehe(z);
            }
            onAbgebrochen: visible = false
        }
    }

    Feld {
        id: suche
        anchors.right: rechts.left
        anchors.rightMargin: 8
        anchors.verticalCenter: parent.verticalCenter
        width: Math.min(260, kl.width * 0.22)
        height: 32
        symbol: ""
        platzhalter: "Suchen (Strg+F)"
        onGetippt: kl.suchen(text)
        onBestaetigt: kl.suchen(text)
        onAbgebrochen: { text = ""; kl.suchen(""); }
    }

    Row {
        id: rechts
        anchors.right: parent.right
        anchors.rightMargin: 10
        anchors.verticalCenter: parent.verticalCenter
        spacing: 2
        Knopf { symbol: ""; tip: "List (Ctrl+1)"; aktiv: kl.modus === "liste"; onGeklickt: kl.modusWahl("liste") }
        Knopf { symbol: ""; tip: "Raster (Strg+2)"; aktiv: kl.modus === "raster"; onGeklickt: kl.modusWahl("raster") }
        Knopf { symbol: kl.versteckt ? "" : ""; tip: "Hidden files (Ctrl+H)"; aktiv: kl.versteckt; onGeklickt: kl.versteckteUmschalten() }
        Knopf { symbol: ""; tip: "Vorschau (F9)"; aktiv: kl.vorschau; onGeklickt: kl.vorschauUmschalten() }
        Knopf {
            id: menueKnopf
            symbol: ""
            tip: "Mehr"
            onGeklickt: {
                const p = mapToItem(kl, 0, height + 4);
                kl.menue(p.x - 220, p.y);
            }
        }
    }
}
