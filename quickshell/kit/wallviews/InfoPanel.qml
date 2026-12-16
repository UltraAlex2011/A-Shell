// Wallpaper-Wechsler: Farben aus dem Bild (Klick kopiert), Helligkeit und Tageszeit, die Monitore in
// ihrer echten Anordnung mit ihren Bildern (Klick waehlt), der Verlauf der letzten Bilder und die
// Diashow als Ring mit Restzeit.
import QtQuick
import Quickshell
import ".."

Item {
    id: ip
    property var palette: []
    property real light: 0
    property string daytime: ""
    property string pfad: ""
    property var wallpaper: null
    property string monitor: ""
    property var ui: ({})
    property string uiFont: ""
    property bool active: false
    signal copy(string hex)
    signal pickMonitor(string name)
    signal pickHistory(string pfad)
    readonly property color acc: ui.acc || "#ffffff"
    function url(p) { return p ? "file://" + p.split("/").map(encodeURIComponent).join("/") : ""; }

    component Cap: Text {
        color: ip.ui.dim || "#aaa"; font.family: ip.uiFont; font.pixelSize: 10
        font.capitalization: Font.AllUppercase; font.letterSpacing: 1.2
    }

    // ---- Farben aus dem Bild
    Cap { text: "Colors from the picture" }
    Row {
        y: 18; spacing: 6
        Repeater {
            model: 6
            Item {
                id: sw
                required property int index
                readonly property var c: ip.palette[index] || null
                width: (ip.width - 30) / 6; height: 44
                opacity: c ? 1 : 0.25
                Rectangle {
                    width: parent.width; height: 26; radius: 5
                    color: sw.c ? sw.c.hex : (ip.ui.line || "#333")
                    Behavior on color { ColorAnimation { duration: 400 } }
                    border.width: 1; border.color: Qt.rgba(1, 1, 1, sh.hovered ? 0.6 : 0.12)
                    scale: sh.hovered ? 1.06 : 1
                    Behavior on scale { SpringAnimation { spring: 8; damping: 0.45; epsilon: 0.005 } }
                }
                Text { y: 30; width: parent.width; horizontalAlignment: Text.AlignHCenter
                    text: sw.c ? sw.c.hex.toUpperCase() : "–"; color: ip.ui.tx || "#ddd"; font.family: ip.uiFont; font.pixelSize: 9; font.features: { "tnum": 1 } }
                HoverHandler { id: sh; cursorShape: Qt.PointingHandCursor }
                TapHandler { onTapped: if (sw.c) ip.copy(sw.c.hex) }
            }
        }
    }
    // ---- Helligkeit, Tageszeit, Datei
    Row {
        y: 70; spacing: 8
        Text { text: "Brightness"; color: ip.ui.dim || "#aaa"; font.family: ip.uiFont; font.pixelSize: 11 }
        Rectangle {
            anchors.verticalCenter: parent.verticalCenter; width: 90; height: 5; radius: 2.5; color: ip.ui.line || "#444"
            Rectangle { width: parent.width * ip.light; height: parent.height; radius: parent.radius; color: ip.acc
                Behavior on width { SpringAnimation { spring: 4; damping: 0.5; epsilon: 0.2 } } }
        }
        Text { text: Math.round(ip.light * 100) + " % · " + ip.daytime; color: ip.ui.hi || "#fff"; font.family: ip.uiFont; font.pixelSize: 11; font.features: { "tnum": 1 } }
    }
    Text {
        y: 88; width: ip.width; elide: Text.ElideMiddle
        text: ip.pfad.replace(Quickshell.env("HOME"), "~")
        color: ip.ui.dim || "#aaa"; font.family: ip.uiFont; font.pixelSize: 10
    }

    // ---- Monitore in echter Anordnung
    Cap { y: 112; text: ip.monitor ? "Bildschirm · " + ip.monitor : "Screens · all" }
    Item {
        id: mons
        y: 130; width: ip.width - 80; height: 56
        readonly property var ss: Quickshell.screens
        readonly property var bb: {
            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
            for (const s of ss) { x0 = Math.min(x0, s.x); y0 = Math.min(y0, s.y); x1 = Math.max(x1, s.x + s.width); y1 = Math.max(y1, s.y + s.height); }
            return [x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)];
        }
        readonly property real sc: Math.min(width / bb[2], height / bb[3])
        Repeater {
            model: mons.ss
            Item {
                id: mo
                required property var modelData
                readonly property bool sel: ip.monitor === modelData.name
                x: (modelData.x - mons.bb[0]) * mons.sc; y: (modelData.y - mons.bb[1]) * mons.sc
                width: modelData.width * mons.sc - 3; height: modelData.height * mons.sc - 3
                RoundImage {
                    anchors.fill: parent; radius: 3
                    source: ip.wallpaper ? ip.url(ip.wallpaper.bildFuer(mo.modelData.name)) : ""
                    decodeWidth: 200
                }
                Rectangle {
                    anchors.fill: parent; radius: 3; color: "transparent"
                    border.width: mo.sel ? 2 : 1; border.color: mo.sel ? ip.acc : Qt.rgba(1, 1, 1, mh.hovered ? 0.6 : 0.25)
                }
                // Name mit weichem, dunklem Hof (keine harte Umrandung)
                Rectangle { anchors.centerIn: parent; width: mn.implicitWidth + 10; height: 14; radius: 7; color: Qt.rgba(0, 0, 0, 0.5) }
                Text { id: mn; anchors.centerIn: parent; text: mo.modelData.name; color: "#fff"; font.family: ip.uiFont; font.pixelSize: 9 }
                HoverHandler { id: mh; cursorShape: Qt.PointingHandCursor }
                TapHandler { onTapped: ip.pickMonitor(mo.sel ? "" : mo.modelData.name) }
            }
        }
    }
    // ---- Diashow als Ring mit Restzeit
    Item {
        id: ring
        x: ip.width - 62; y: 124; width: 60; height: 60
        readonly property int every: ip.wallpaper ? ip.wallpaper.opt.diashow : 0
        property double nowMs: Date.now()
        Timer { interval: 1000; repeat: true; running: ip.active && ring.every > 0; triggeredOnStart: true; onTriggered: { ring.nowMs = Date.now(); cv.requestPaint(); } }
        readonly property real restMs: ring.every > 0 && ip.wallpaper ? Math.max(0, ip.wallpaper.naechsterWechsel - nowMs) : 0
        readonly property real frac: ring.every > 0 ? 1 - restMs / (ring.every * 60000) : 0
        Canvas {
            id: cv
            anchors.fill: parent
            antialiasing: true
            onPaint: {
                const ctx = getContext("2d"), c = width / 2, r = c - 4;
                ctx.reset();
                ctx.lineWidth = 3; ctx.lineCap = "round";
                ctx.strokeStyle = ip.ui.line || "#444";
                ctx.beginPath(); ctx.arc(c, c, r, 0, 2 * Math.PI); ctx.stroke();
                if (ring.every > 0) {
                    ctx.strokeStyle = String(ip.acc);
                    ctx.beginPath(); ctx.arc(c, c, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * ring.frac); ctx.stroke();
                }
            }
            Connections { target: ring; function onEveryChanged() { cv.requestPaint(); } }
        }
        Text {
            anchors.centerIn: parent
            text: ring.every > 0 ? Math.floor(ring.restMs / 60000) + ":" + ("0" + Math.floor(ring.restMs / 1000) % 60).slice(-2) : "aus"
            color: ip.ui.hi || "#fff"; font.family: ip.uiFont; font.pixelSize: 11; font.features: { "tnum": 1 }
        }
    }
    // ---- Verlauf
    Cap { y: 196; text: "Zuletzt" }
    Text {
        visible: !ip.wallpaper || !ip.wallpaper.opt.verlauf.length
        y: 218; text: "No picture changed yet – the last eight appear here."
        color: ip.ui.dim || "#aaa"; font.family: ip.uiFont; font.pixelSize: 11
    }
    Row {
        y: 214; spacing: 5
        Repeater {
            model: ip.wallpaper ? ip.wallpaper.opt.verlauf : []
            Item {
                id: hi
                required property string modelData
                width: 44; height: 25
                scale: hh.hovered ? 1.12 : 1
                Behavior on scale { SpringAnimation { spring: 8; damping: 0.45; epsilon: 0.005 } }
                RoundImage { anchors.fill: parent; radius: 4; source: ip.url(hi.modelData); decodeWidth: 96 }
                Rectangle { anchors.fill: parent; radius: 4; color: "transparent"; border.width: 1; border.color: hi.modelData === ip.pfad ? ip.acc : Qt.rgba(1, 1, 1, 0.18) }
                HoverHandler { id: hh; cursorShape: Qt.PointingHandCursor }
                TapHandler { onTapped: ip.pickHistory(hi.modelData) }
            }
        }
    }
}
