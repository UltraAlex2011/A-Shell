// Theme-Wechsler, Ansicht "Dashboard": die echte Anordnung des gewaehlten Themes (skins/<id>.json) im
// Kleinen - Island-Flaeche, Kacheln als Island-Karten mit bewegten Mini-Werten, die Island mit Uhr.
// Bewegt sich nur, solange die Ansicht sichtbar ist.
import QtQuick
import Quickshell.Io
import qs.theme
import ".."
import "../../island/IslandThemes.js" as IT

Item {
    id: dp
    required property var th            // Theme-Daten (skins/themes.json)
    property bool active: false
    property string hl: ""               // hervorgehobene Kachel (Legende)
    readonly property var sk: { try { return JSON.parse(skinFile.text() || "{}"); } catch (e) { return {}; } }
    readonly property var keys: sk.rect ? Object.keys(sk.rect) : []
    readonly property var ins: sk.insel || [660, 0, 1240, 760, 44]
    // Rahmen aller Teile, eingepasst in die Ansicht
    readonly property var bb: {
        let x0 = ins[0], y0 = 0, x1 = ins[0] + ins[2], y1 = ins[1] + ins[3];
        for (const k of keys) { const r = sk.rect[k]; x0 = Math.min(x0, r[0]); x1 = Math.max(x1, r[0] + r[2]); y1 = Math.max(y1, r[1] + r[3]); }
        return [x0, y0, x1 - x0, y1 - y0];
    }
    readonly property real s: Math.min(width / bb[2], height / bb[3])
    readonly property real ox: (width - bb[2] * s) / 2 - bb[0] * s
    readonly property var bands: IT.BANDS[th.id] || []
    readonly property color rim: bands.length ? bands[bands.length - 1].c : th.c.line

    FileView { id: skinFile; path: Qt.resolvedUrl("../skins/" + (dp.th.base || dp.th.id) + ".json"); blockLoading: true }

    property real clk: 0
    property date now: new Date()
    Timer { interval: 33; repeat: true; running: dp.active && Fx.on; onTriggered: dp.clk += 0.033 }
    Timer { interval: 15000; repeat: true; triggeredOnStart: true; running: dp.active; onTriggered: dp.now = new Date() }

    // Island-Flaeche
    Rectangle {
        x: dp.ox + dp.ins[0] * dp.s; y: 0
        width: dp.ins[2] * dp.s; height: dp.ins[3] * dp.s
        color: "#000000"
        bottomLeftRadius: dp.ins[4] * dp.s; bottomRightRadius: dp.ins[4] * dp.s
        border.width: 1; border.color: dp.rim
        antialiasing: true
    }
    // Kacheln: erscheinen gestaffelt beim Wechsel des Themes
    Repeater {
        model: dp.keys
        delegate: IslandCard {
            id: cd
            required property string modelData
            required property int index
            readonly property var r: dp.sk.rect[modelData]
            x: dp.ox + r[0] * dp.s; y: r[1] * dp.s
            width: r[2] * dp.s; height: r[3] * dp.s
            themeId: dp.th.id
            sf: 0.35
            clock: dp.clk
            seed: (index * 0.173) % 1
            hovered: ch.hovered || dp.hl === modelData
            property real p: 0
            opacity: p
            Component.onCompleted: show.restart()
            Connections { target: dp; function onThChanged() { cd.p = 0; show.restart(); } }
            SequentialAnimation {
                id: show
                PauseAnimation { duration: 18 * cd.index }
                NumberAnimation { target: cd; property: "p"; to: 1; duration: 260; easing.type: Easing.OutCubic }
            }
            HoverHandler { id: ch }
            // Mini-Werte: Balken, Punkte oder Fortschritt, je nach Kachel
            Row {
                visible: cd.index % 3 === 0
                anchors.bottom: parent.bottom; anchors.bottomMargin: parent.height * 0.18
                anchors.horizontalCenter: parent.horizontalCenter
                spacing: Math.max(1, cd.width * 0.04)
                Repeater {
                    model: 6
                    Rectangle {
                        required property int index
                        width: Math.max(1.5, cd.width * 0.07)
                        height: cd.height * (0.15 + 0.35 * (0.5 + 0.5 * Math.sin(dp.clk * (1.3 + index * 0.37) + cd.index + index)))
                        anchors.bottom: parent.bottom
                        color: index % 2 ? dp.th.c.acc2 : dp.th.c.acc
                        radius: Math.min(dp.th.r, width / 2)
                    }
                }
            }
            Rectangle {
                visible: cd.index % 3 === 1
                x: cd.width * 0.12; y: cd.height * 0.62
                width: cd.width * 0.76; height: Math.max(2, cd.height * 0.06); radius: height / 2
                color: dp.th.c.line
                Rectangle {
                    width: parent.width * (0.5 + 0.45 * Math.sin(dp.clk * 0.7 + cd.index)); height: parent.height; radius: parent.radius
                    color: dp.th.c.acc
                }
            }
            Rectangle {
                visible: cd.index % 3 === 2
                anchors.centerIn: parent
                width: Math.min(cd.width, cd.height) * 0.5; height: width; radius: width / 2
                color: "transparent"; border.width: Math.max(1.5, width * 0.09); border.color: dp.th.c.line
                Rectangle {
                    width: parent.border.width * 1.6; height: width; radius: width / 2
                    color: dp.th.c.acc2
                    readonly property real a: dp.clk * (0.8 + cd.index * 0.05)
                    x: parent.width / 2 - width / 2 + Math.cos(a) * (parent.width / 2 - parent.border.width / 2)
                    y: parent.height / 2 - height / 2 + Math.sin(a) * (parent.height / 2 - parent.border.width / 2)
                }
            }
            Rectangle {   // Titelzeile
                x: cd.width * 0.1; y: cd.height * 0.14
                width: cd.width * 0.35; height: Math.max(1.5, cd.height * 0.05); radius: height / 2
                color: dp.th.c.dim; opacity: 0.7
            }
        }
    }
    // Die Island mit Uhr in der Schrift des Themes
    Rectangle {
        anchors.horizontalCenter: parent.horizontalCenter
        y: 0
        width: 300 * dp.s * 1.6; height: 38 * dp.s * 1.6
        radius: height / 2
        topLeftRadius: 0; topRightRadius: 0
        color: "#000000"
        border.width: 1; border.color: dp.rim
        Text {
            anchors.centerIn: parent
            text: Qt.formatTime(dp.now, "hh:mm")
            color: dp.th.c.hi
            font.family: dp.th.font.n; font.weight: dp.th.font.nw; font.pixelSize: Math.max(7, parent.height * 0.6)
            font.features: { "tnum": 1 }
        }
    }
}
