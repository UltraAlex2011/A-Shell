import QtQuick
import "format.js" as F

// Content of a folder as a list (columns) or grid (tiles).
// Die Auswahl gehoert hierher: Klick, Strg/Shift-Klick, Rahmen ziehen,
// arrow keys. Files can be dragged out and in.
Item {
    id: ansicht

    property var eintraege: []
    property string modus: "liste"          // liste | raster
    property string art: "ordner"           // ordner | suche | korb
    property string sortierung: "name"
    property bool absteigend: false
    property string ordner: ""
    property real zoom: 1

    signal aktivieren(var eintrag)
    signal kontext(real x, real y, bool aufEintrag)
    signal sortieren(string nach)
    signal abgelegt(var urls, string ziel, bool kopieren)

    // ---- Auswahl ------------------------------------------------------------
    property var gewaehlt: ({})
    property int rev: 0
    property int aktuell: -1
    property int anker: -1

    readonly property int anzahl: { rev; return Object.keys(gewaehlt).length; }

    function istGewaehlt(p) { rev; return gewaehlt[p] === true; }
    function ausgewaehlt() {
        rev;
        return eintraege.filter(e => gewaehlt[e.p] === true);
    }
    function setzen(liste) {
        const g = {};
        for (const e of liste) g[e.p] = true;
        gewaehlt = g;
        rev++;
    }
    function keine() { setzen([]); anker = -1; }
    function alle() { setzen(eintraege); }
    function umkehren() { setzen(eintraege.filter(e => !gewaehlt[e.p])); }
    function nurPfade(pfade) {
        const g = {};
        for (const p of pfade) g[p] = true;
        gewaehlt = g;
        rev++;
        const i = eintraege.findIndex(e => g[e.p]);
        if (i >= 0) { aktuell = i; anker = i; zeigen(i); }
    }

    function klick(i, mods) {
        const e = eintraege[i];
        if (!e) return;
        if (mods & Qt.ShiftModifier && anker >= 0) {
            const a = Math.min(anker, i), b = Math.max(anker, i);
            const g = (mods & Qt.ControlModifier) ? Object.assign({}, gewaehlt) : {};
            for (let k = a; k <= b; k++) g[eintraege[k].p] = true;
            gewaehlt = g;
            rev++;
        } else if (mods & Qt.ControlModifier) {
            const g = Object.assign({}, gewaehlt);
            if (g[e.p]) delete g[e.p]; else g[e.p] = true;
            gewaehlt = g;
            rev++;
            anker = i;
        } else {
            setzen([e]);
            anker = i;
        }
        aktuell = i;
    }

    // arrow keys: up/down in the list, four directions in the grid
    function bewegen(taste, mods) {
        if (!eintraege.length) return false;
        const spalten = modus === "raster" ? raster.spalten : 1;
        let i = aktuell < 0 ? -1 : aktuell;
        if (taste === Qt.Key_Down) i = i < 0 ? 0 : i + spalten;
        else if (taste === Qt.Key_Up) i = i < 0 ? 0 : i - spalten;
        else if (taste === Qt.Key_Right && modus === "raster") i += 1;
        else if (taste === Qt.Key_Left && modus === "raster") i -= 1;
        else if (taste === Qt.Key_Home) i = 0;
        else if (taste === Qt.Key_End) i = eintraege.length - 1;
        else if (taste === Qt.Key_PageDown) i += spalten * 10;
        else if (taste === Qt.Key_PageUp) i -= spalten * 10;
        else return false;
        i = Math.max(0, Math.min(eintraege.length - 1, i));
        if (mods & Qt.ShiftModifier) {
            if (anker < 0) anker = Math.max(0, aktuell);
            klick(i, Qt.ShiftModifier);
        } else if (mods & Qt.ControlModifier) {
            aktuell = i;
        } else {
            klick(i, 0);
        }
        zeigen(i);
        return true;
    }

    function zeigen(i) {
        if (modus === "raster") raster.positionViewAtIndex(i, GridView.Contain);
        else liste.positionViewAtIndex(i, ListView.Contain);
    }

    // typing jumps to the first matching name
    property string tippen: ""
    Timer { id: tippenAus; interval: 900; onTriggered: ansicht.tippen = "" }
    function springen(zeichen) {
        tippen += zeichen.toLowerCase();
        tippenAus.restart();
        const i = eintraege.findIndex(e => e.n.toLowerCase().startsWith(tippen));
        if (i >= 0) { klick(i, 0); zeigen(i); }
    }

    // keep the selection only for entries that still exist (later, not
    // in the middle of evaluating a binding that reads eintraege)
    onEintraegeChanged: Qt.callLater(bereinigen)
    function bereinigen() {
        const g = {};
        for (const e of eintraege) if (gewaehlt[e.p]) g[e.p] = true;
        gewaehlt = g;
        rev++;
        if (aktuell >= eintraege.length) aktuell = eintraege.length - 1;
    }
    onOrdnerChanged: { keine(); aktuell = -1; rahmenAktiv = false; liste.contentY = 0; raster.contentY = 0; }

    function urlVon(p) {
        return "file://" + p.split("/").map(encodeURIComponent).join("/");
    }
    function urlsFuer(e) {
        const liste = istGewaehlt(e.p) ? ausgewaehlt() : [e];
        return liste.map(x => urlVon(x.p)).join("\r\n") + "\r\n";
    }

    // ---- Rahmen ziehen -------------------------------------------------------
    property bool rahmenAktiv: false
    property point rahmenA: Qt.point(0, 0)
    property point rahmenB: Qt.point(0, 0)
    property var rahmenBasis: ({})
    property var rahmenFlick: null
    property var rahmenZelle: null
    property bool rahmenGezogen: false

    // p in content coordinates of the Flickable
    function rahmenStart(flick, zelle, p, mods) {
        rahmenFlick = flick;
        rahmenZelle = zelle;
        rahmenBasis = (mods & Qt.ControlModifier) ? Object.assign({}, gewaehlt) : {};
        rahmenA = p;
        rahmenB = p;
        rahmenGezogen = false;
        rahmenAktiv = true;
    }
    function rahmenZiehen(p) {
        if (!rahmenAktiv) return;
        if (!rahmenGezogen && Math.abs(p.x - rahmenA.x) + Math.abs(p.y - rahmenA.y) < 6) return;
        rahmenGezogen = true;
        rahmenB = p;
        rahmenAuswahl(rahmenFlick, rahmenZelle);
        // keep scrolling at the edge
        const f = rahmenFlick, py = p.y - f.contentY;
        if (py > f.height - 20) f.contentY = Math.max(0, Math.min(f.contentHeight - f.height, f.contentY + 12));
        else if (py < 20) f.contentY = Math.max(0, f.contentY - 12);
    }

    function rahmenAuswahl(flick, zelle) {
        const x1 = Math.min(rahmenA.x, rahmenB.x), x2 = Math.max(rahmenA.x, rahmenB.x);
        const y1 = Math.min(rahmenA.y, rahmenB.y), y2 = Math.max(rahmenA.y, rahmenB.y);
        const g = Object.assign({}, rahmenBasis);
        for (let i = 0; i < eintraege.length; i++) {
            const r = zelle(i);
            if (r.x < x2 && r.x + r.w > x1 && r.y < y2 && r.y + r.h > y1)
                g[eintraege[i].p] = true;
        }
        gewaehlt = g;
        rev++;
    }

    component Hintergrund: MouseArea {
        id: hg
        property var flick
        property var zelle
        // Explicitly into the contentItem: declared inline in the ListView/GridView
        // it otherwise lands directly on the Flickable, and with z -1
        // it then lies BELOW it - the Flickable got every press on
        // empty space first, there never was a rubber band. In the contentItem
        // it only lies below the rows, and the coordinates match
        // rahmenA/B (Inhaltskoordinaten).
        parent: flick.contentItem
        z: -1
        width: Math.max(flick.width, flick.contentWidth)
        height: Math.max(flick.height, flick.contentHeight)
        acceptedButtons: Qt.LeftButton | Qt.RightButton

        // Without this there is no rubber-band selection: the background lies
        // IN the ListView/GridView, and a Flickable steals the
        // mouse grab as soon as the gesture counts as a swipe. Dragging
        // then scrolled the list instead of drawing a rectangle.
        // (This used to be "interactive: !rahmenAktiv" on the views - that
        // came too late and, if rahmenAktiv got stuck, also turned off the
        // mouse wheel: the view could no longer be scrolled.)
        preventStealing: true

        onPressed: mouse => {
            ansicht.forceActiveFocus();
            if (mouse.button === Qt.RightButton) {
                ansicht.keine();
                const p = mapToItem(ansicht, mouse.x, mouse.y);
                ansicht.kontext(p.x, p.y, false);
                return;
            }
            if (!(mouse.modifiers & Qt.ControlModifier)) ansicht.keine();
            ansicht.rahmenStart(flick, zelle, Qt.point(mouse.x, mouse.y), mouse.modifiers);
        }
        onPositionChanged: mouse => ansicht.rahmenZiehen(Qt.point(mouse.x, mouse.y))
        onReleased: ansicht.rahmenAktiv = false
        onCanceled: ansicht.rahmenAktiv = false

        // above the rows, not below them like the background itself
        Rectangle {
            parent: hg.flick.contentItem
            z: 50
            visible: ansicht.rahmenAktiv && ansicht.rahmenGezogen && ansicht.rahmenFlick === hg.flick
            x: Math.min(ansicht.rahmenA.x, ansicht.rahmenB.x)
            y: Math.min(ansicht.rahmenA.y, ansicht.rahmenB.y)
            width: Math.abs(ansicht.rahmenB.x - ansicht.rahmenA.x)
            height: Math.abs(ansicht.rahmenB.y - ansicht.rahmenA.y)
            color: Qt.rgba(Stil.accent.r, Stil.accent.g, Stil.accent.b, 0.2)
            border.width: Math.max(1, Stil.lineWidth)
            border.color: Stil.accent
            radius: Stil.pixel ? 0 : 4
        }
    }

    // ---- Ein Eintrag: Maus, Ziehen, Ablegen ---------------------------------
    // Like in Dolphin: on icon and name ("griff") you drag the file,
    // next to it you draw a selection rectangle.
    component Bedienung: Item {
        id: bed
        property var eintrag
        property int index
        property rect griff: Qt.rect(0, 0, width, height)
        property var flick
        property var zelle
        anchors.fill: parent

        function aufGriff(x, y) {
            return x >= griff.x && x <= griff.x + griff.width && y >= griff.y && y <= griff.y + griff.height;
        }

        MouseArea {
            id: m
            anchors.fill: parent
            hoverEnabled: true
            acceptedButtons: Qt.LeftButton | Qt.RightButton | Qt.MiddleButton
            drag.target: rahmen ? null : ziehen
            drag.threshold: 8
            preventStealing: true
            property bool warSchonGewaehlt: false
            property bool rahmen: false
            onPressed: mouse => {
                ansicht.forceActiveFocus();
                warSchonGewaehlt = ansicht.istGewaehlt(bed.eintrag.p);
                rahmen = false;
                if (mouse.button === Qt.RightButton) {
                    if (!warSchonGewaehlt) ansicht.klick(bed.index, 0);
                    const p = mapToItem(ansicht, mouse.x, mouse.y);
                    ansicht.kontext(p.x, p.y, true);
                } else if (mouse.button === Qt.LeftButton && !bed.aufGriff(mouse.x, mouse.y) && !(mouse.modifiers & Qt.ShiftModifier)) {
                    rahmen = true;
                    ansicht.rahmenStart(bed.flick, bed.zelle, mapToItem(bed.flick.contentItem, mouse.x, mouse.y), mouse.modifiers);
                } else if (mouse.button === Qt.LeftButton) {
                    if (!warSchonGewaehlt || mouse.modifiers !== Qt.NoModifier)
                        ansicht.klick(bed.index, mouse.modifiers);
                }
            }
            onPositionChanged: mouse => {
                if (rahmen) ansicht.rahmenZiehen(mapToItem(bed.flick.contentItem, mouse.x, mouse.y));
            }
            onReleased: mouse => {
                if (!rahmen) return;
                // without dragging it was a normal click on the row
                if (!ansicht.rahmenGezogen) ansicht.klick(bed.index, mouse.modifiers);
                ansicht.rahmenAktiv = false;
            }
            onCanceled: if (rahmen) ansicht.rahmenAktiv = false
            onClicked: mouse => {
                if (rahmen) return;
                if (mouse.button === Qt.MiddleButton && bed.eintrag.d)
                    ansicht.aktivieren(Object.assign({ neuerTab: true }, bed.eintrag));
                else if (mouse.button === Qt.LeftButton && warSchonGewaehlt && mouse.modifiers === Qt.NoModifier)
                    ansicht.klick(bed.index, 0);
            }
            onDoubleClicked: mouse => {
                if (mouse.button === Qt.LeftButton) ansicht.aktivieren(bed.eintrag);
            }
        }

        Item {
            id: ziehen
            Drag.active: m.drag.active
            Drag.dragType: Drag.Automatic
            Drag.supportedActions: Qt.CopyAction | Qt.MoveAction | Qt.LinkAction
            Drag.proposedAction: Qt.MoveAction
            Drag.mimeData: m.drag.active ? { "text/uri-list": ansicht.urlsFuer(bed.eintrag) } : {}
        }

        DropArea {
            id: ablage
            anchors.fill: parent
            enabled: bed.eintrag.d && ansicht.art !== "korb"
            onDropped: drop => {
                if (!drop.hasUrls) return;
                // not onto itself
                if (drop.urls.some(u => ansicht.urlVon(bed.eintrag.p) === String(u))) return;
                ansicht.abgelegt(drop.urls, bed.eintrag.p, drop.proposedAction === Qt.CopyAction);
                drop.accept(drop.proposedAction);
            }
        }
        readonly property bool hover: m.containsMouse
        readonly property bool dropHier: ablage.containsDrag
    }

    // icon or picture preview
    component Bildchen: Item {
        id: bild
        property var eintrag
        property real groesse: 20
        width: groesse
        height: groesse
        Symbol {
            anchors.centerIn: parent
            visible: vorschau.status !== Image.Ready
            text: F.symbol(bild.eintrag)
            px: bild.groesse * 0.78
            color: bild.eintrag.d ? Stil.accent : Stil.muted
        }
        Image {
            id: vorschau
            anchors.fill: parent
            visible: status === Image.Ready
            source: F.istBild(bild.eintrag) && bild.eintrag.s < 60000000 ? ansicht.urlVon(bild.eintrag.p) : ""
            sourceSize.width: Math.ceil(bild.groesse * 2)
            sourceSize.height: Math.ceil(bild.groesse * 2)
            fillMode: Image.PreserveAspectFit
            asynchronous: true
            cache: false
            smooth: true
            mipmap: true
        }
        Symbol {
            visible: bild.eintrag.l
            anchors.right: parent.right
            anchors.bottom: parent.bottom
            anchors.margins: -3
            text: ""
            px: Math.max(9, bild.groesse * 0.3)
            color: bild.eintrag.k ? Stil.hot : Stil.ink
            style: Text.Outline
            styleColor: Stil.bg
        }
    }

    // ---- List ---------------------------------------------------------------
    readonly property int zeilenHoehe: Math.round(30 * zoom)
    readonly property real breiteGroesse: 90
    readonly property real breiteTyp: art === "ordner" ? 130 : 0
    readonly property real breiteDatum: 130
    readonly property real breiteOrt: art === "suche" ? Math.min(260, width * 0.28) : art === "korb" ? Math.min(300, width * 0.32) : 0

    component Kopfspalte: Rectangle {
        id: ks
        property string text: ""
        property string nach: ""
        property int ausrichtung: Text.AlignLeft
        height: 26
        color: km.containsMouse ? Stil.hover : "transparent"
        radius: Stil.pixel ? 0 : 4
        Schrift {
            anchors.fill: parent
            anchors.leftMargin: 6
            anchors.rightMargin: 6
            horizontalAlignment: ks.ausrichtung
            px: 11
            color: ansicht.sortierung === ks.nach ? Stil.accent : Stil.muted
            font.bold: ansicht.sortierung === ks.nach
            text: ks.text + (ansicht.sortierung === ks.nach ? (ansicht.absteigend ? "  ▾" : "  ▴") : "")
        }
        MouseArea {
            id: km
            anchors.fill: parent
            hoverEnabled: true
            enabled: ks.nach !== ""
            cursorShape: Qt.PointingHandCursor
            onClicked: ansicht.sortieren(ks.nach)
        }
    }

    Row {
        id: kopf
        visible: ansicht.modus === "liste"
        x: 8
        width: parent.width - 16
        height: 26
        Kopfspalte { width: kopf.width - ansicht.breiteOrt - ansicht.breiteGroesse - ansicht.breiteTyp - ansicht.breiteDatum; text: "Name"; nach: "name" }
        Kopfspalte { width: ansicht.breiteOrt; visible: width > 0; text: ansicht.art === "korb" ? "Ursprung" : "Ort" }
        Kopfspalte { width: ansicht.breiteGroesse; text: "Size"; nach: "groesse"; ausrichtung: Text.AlignRight }
        Kopfspalte { width: ansicht.breiteTyp; visible: width > 0; text: "Typ"; nach: "typ" }
        Kopfspalte { width: ansicht.breiteDatum; text: ansicht.art === "korb" ? "Deleted" : "Modified"; nach: "datum"; ausrichtung: Text.AlignRight }
    }
    Rectangle {
        visible: kopf.visible
        anchors.top: kopf.bottom
        x: 8
        width: parent.width - 16
        height: 1
        color: Stil.faint
    }

    ListView {
        id: liste
        visible: ansicht.modus === "liste"
        anchors.fill: parent
        anchors.topMargin: 28
        anchors.leftMargin: 8
        anchors.rightMargin: 8
        clip: true
        model: visible ? ansicht.eintraege : []
        boundsBehavior: Flickable.StopAtBounds
        reuseItems: true
        cacheBuffer: 400
        bottomMargin: 8
        RadScroll {}

        readonly property var zelle: i => ({ x: 0, y: i * ansicht.zeilenHoehe, w: liste.width, h: ansicht.zeilenHoehe })

        Hintergrund {
            flick: liste
            zelle: liste.zelle
        }

        delegate: Rectangle {
            id: zeile
            required property var modelData
            required property int index
            readonly property bool sel: ansicht.istGewaehlt(modelData.p)
            width: liste.width
            height: ansicht.zeilenHoehe
            radius: Stil.pixel ? 0 : Math.max(0, Stil.innerRadius - 4)
            color: bedienung.dropHier ? Stil.sel : sel ? Stil.sel : bedienung.hover ? Stil.hover : "transparent"
            border.width: (ansicht.aktuell === index && ansicht.activeFocus) || bedienung.dropHier ? 1 : 0
            border.color: Stil.selLine
            opacity: modelData.h ? 0.62 : 1

            Bildchen {
                x: 6
                anchors.verticalCenter: parent.verticalCenter
                eintrag: zeile.modelData
                groesse: Math.round(18 * ansicht.zoom)
            }
            Schrift {
                id: name
                x: 12 + Math.round(18 * ansicht.zoom)
                width: kopf.width - ansicht.breiteOrt - ansicht.breiteGroesse - ansicht.breiteTyp - ansicht.breiteDatum - x - 4
                height: parent.height
                text: zeile.modelData.n
                color: zeile.sel ? Stil.selText : Stil.ink
                font.bold: zeile.sel
                elide: Text.ElideMiddle
            }
            Schrift {
                x: kopf.width - ansicht.breiteOrt - ansicht.breiteGroesse - ansicht.breiteTyp - ansicht.breiteDatum + 6
                width: ansicht.breiteOrt - 12
                visible: width > 0
                height: parent.height
                color: Stil.muted
                px: 12
                elide: Text.ElideMiddle
                text: ansicht.art === "korb" ? (zeile.modelData.original || "") : (zeile.modelData.ort === "." ? "" : (zeile.modelData.ort || ""))
            }
            Schrift {
                x: kopf.width - ansicht.breiteGroesse - ansicht.breiteTyp - ansicht.breiteDatum
                width: ansicht.breiteGroesse - 6
                height: parent.height
                horizontalAlignment: Text.AlignRight
                color: Stil.muted
                px: 12
                font.family: Stil.pixel ? Stil.font : Stil.mono
                text: zeile.modelData.d ? "" : F.groesse(zeile.modelData.s)
            }
            Schrift {
                x: kopf.width - ansicht.breiteTyp - ansicht.breiteDatum + 6
                width: ansicht.breiteTyp - 12
                visible: width > 0
                height: parent.height
                color: Stil.muted
                px: 12
                text: F.typName(zeile.modelData.t, zeile.modelData.d, zeile.modelData.tr)
            }
            Schrift {
                x: kopf.width - ansicht.breiteDatum
                width: ansicht.breiteDatum - 6
                height: parent.height
                horizontalAlignment: Text.AlignRight
                color: Stil.muted
                px: 12
                text: ansicht.art === "korb" && zeile.modelData.geloescht
                    ? F.datum(new Date(zeile.modelData.geloescht).getTime() / 1000)
                    : F.datum(zeile.modelData.m)
            }
            Bedienung {
                id: bedienung
                eintrag: zeile.modelData
                index: zeile.index
                flick: liste
                zelle: liste.zelle
                griff: Qt.rect(0, 0, name.x + Math.min(name.width, name.contentWidth) + 8, zeile.height)
            }
        }
    }

    // ---- Raster --------------------------------------------------------------
    GridView {
        id: raster
        visible: ansicht.modus === "raster"
        anchors.fill: parent
        anchors.margins: 8
        clip: true
        model: visible ? ansicht.eintraege : []
        boundsBehavior: Flickable.StopAtBounds
        reuseItems: true
        cacheBuffer: 400
        RadScroll {}

        readonly property real grund: Math.round(108 * ansicht.zoom)
        readonly property int spalten: Math.max(1, Math.floor(width / grund))
        cellWidth: Math.floor(width / spalten)
        cellHeight: Math.round(grund * 1.12)

        readonly property var zelle: i => ({ x: (i % raster.spalten) * raster.cellWidth + 4, y: Math.floor(i / raster.spalten) * raster.cellHeight + 4,
                                             w: raster.cellWidth - 8, h: raster.cellHeight - 8 })

        Hintergrund {
            flick: raster
            zelle: raster.zelle
        }

        delegate: Item {
            id: kachel
            required property var modelData
            required property int index
            readonly property bool sel: ansicht.istGewaehlt(modelData.p)
            width: raster.cellWidth
            height: raster.cellHeight
            opacity: modelData.h ? 0.62 : 1

            Rectangle {
                anchors.fill: parent
                anchors.margins: 4
                radius: Stil.pixel ? 0 : Stil.innerRadius
                color: bedienung2.dropHier ? Stil.sel : kachel.sel ? Stil.sel : bedienung2.hover ? Stil.hover : "transparent"
                border.width: (ansicht.aktuell === kachel.index && ansicht.activeFocus) || bedienung2.dropHier ? 1 : 0
                border.color: Stil.selLine
            }
            Bildchen {
                anchors.horizontalCenter: parent.horizontalCenter
                y: 10
                eintrag: kachel.modelData
                groesse: Math.round(raster.grund * 0.5)
            }
            Text {
                id: kname
                x: 8
                y: Math.round(raster.grund * 0.5) + 16
                width: parent.width - 16
                height: parent.height - y - 6
                text: kachel.modelData.n
                color: kachel.sel ? Stil.selText : Stil.ink
                font.family: Stil.font
                font.pixelSize: Stil.fs(12)
                font.bold: kachel.sel
                horizontalAlignment: Text.AlignHCenter
                wrapMode: Text.WrapAnywhere
                maximumLineCount: 2
                elide: Text.ElideMiddle
            }
            Bedienung {
                id: bedienung2
                eintrag: kachel.modelData
                index: kachel.index
                flick: raster
                zelle: raster.zelle
                readonly property real gb: Math.max(raster.grund * 0.5, kname.paintedWidth) + 12
                griff: Qt.rect((kachel.width - gb) / 2, 4, gb, kname.y + kname.paintedHeight + 4)
            }
        }
    }

    // drop on the free background = into this folder
    DropArea {
        anchors.fill: parent
        z: -2
        enabled: ansicht.art === "ordner"
        onDropped: drop => {
            if (!drop.hasUrls) return;
            // dragged here from the same folder: nothing to do
            const hier = ansicht.urlVon(ansicht.ordner) + "/";
            if (drop.urls.every(u => String(u).startsWith(hier) && String(u).slice(hier.length).indexOf("/") < 0)) return;
            ansicht.abgelegt(drop.urls, ansicht.ordner, drop.proposedAction === Qt.CopyAction);
            drop.accept(drop.proposedAction);
        }
    }

    Schrift {
        anchors.centerIn: parent
        visible: ansicht.eintraege.length === 0
        text: ansicht.art === "korb" ? "The trash is empty"
            : ansicht.art === "suche" ? "Keine Treffer" : "This folder is empty"
        color: Stil.muted
        px: 14
    }
}
