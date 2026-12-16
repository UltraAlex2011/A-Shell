// Wallpaper-Wechsler: grosse Vorschau des gewaehlten Bildes mit seinen Effekten und sechs Ansichten
// darauf (Schreibtisch, Sperre, Anmeldung, Terminal, Launcher, Island). Beim Zeigen leichte Parallaxe,
// optional Vorher/Nachher mit ziehbarer Trennlinie. Bild- und Ansichtswechsel blenden weich ueber.
import QtQuick
import Quickshell
import qs.theme
import ".."
import "../../island/IslandThemes.js" as IT

Item {
    id: pv
    property string pfad: ""
    property var fx: ({})
    property int view: 0
    property bool compare: false
    property var palette: []             // Farben aus dem Bild (Terminal-Ansicht)
    property var ui: ({})                // Farben der Oberflaeche
    property string uiFont: ""
    property size screenSize: Qt.size(2560, 1440)
    readonly property var me: IT.T[Theme.current] || IT.T.tokyonight
    readonly property var bands: IT.BANDS[Theme.current] || []
    readonly property color rim: bands.length ? bands[bands.length - 1].c : (ui.line || "#555")
    readonly property color acc: ui.acc || "#ffffff"
    function col(i, d) { return palette.length ? palette[i % palette.length].hex : d; }
    // Lesbar auf dunklem Grund: zu dunkle Bildfarben im selben Farbton aufhellen
    function readable(i, d) {
        const c = Qt.color(col(i, d));
        return c.hslLightness < 0.6 ? Qt.hsla(Math.max(0, c.hslHue), Math.min(0.85, c.hslSaturation), 0.68, 1) : c;
    }
    property date now: new Date()
    Timer { interval: 15000; repeat: true; running: pv.visible; triggeredOnStart: true; onTriggered: pv.now = new Date() }

    // Rahmen und Bild: zwei Ebenen, die neue blendet ueber
    Rectangle {
        id: frame
        anchors.fill: parent
        radius: 10; color: "#000000"
        border.width: 1; border.color: pv.rim
        clip: false
        Item {
            id: imgBox
            anchors.fill: parent; anchors.margins: 1
            layer.enabled: true
            layer.effect: ShaderEffect {
                property vector2d uSize: Qt.vector2d(width, height)
                property vector2d uTex: Qt.vector2d(width, height)
                property real uRad: 9
                fragmentShader: Qt.resolvedUrl("../shaders/round.frag.qsb")
            }
            property real px: 0
            property real py: 0
            Behavior on px { SpringAnimation { spring: 2.5; damping: 0.5; epsilon: 0.001 } }
            Behavior on py { SpringAnimation { spring: 2.5; damping: 0.5; epsilon: 0.001 } }
            property Item front: la
            readonly property bool lockView: pv.view === 1 || pv.view === 2
            // Sperre und Anmeldung zeigen das Bild weich und dunkler, wie die echten Ansichten
            readonly property var viewFx: lockView ? Object.assign({}, pv.fx, { blur: Math.max(pv.fx.blur || 0, 0.45), dim: Math.max(pv.fx.dim || 0, 0.3) }) : pv.fx
            Connections { target: pv; function onPfadChanged() { imgBox.swap(); } }
            Component.onCompleted: { la.src = pv.pfad; la.opacity = 1; }
            function swap() {
                const nx = front === la ? lb : la;
                if (front.src === pv.pfad) return;
                nx.z = 2; front.z = 1; nx.opacity = 0; nx.src = pv.pfad;
                if (nx.status === Image.Ready) go(nx);
            }
            function go(nx) { if (nx.src !== pv.pfad || nx === front) return; xf.target = nx; xf.restart(); }
            NumberAnimation { id: xf; property: "opacity"; from: 0; to: 1; duration: 320; onFinished: { const o = imgBox.front; imgBox.front = xf.target; o.src = ""; } }
            Lay { id: la }
            Lay { id: lb }
        }
        HoverHandler {
            id: hov
            onPointChanged: if (Fx.on) { imgBox.px = (point.position.x / pv.width - 0.5) * 2; imgBox.py = (point.position.y / pv.height - 0.5) * 2; }
            onHoveredChanged: if (!hovered) { imgBox.px = 0; imgBox.py = 0; }
        }
    }

    // Eine Bild-Ebene der Vorschau (zwei davon blenden ineinander)
    component Lay: WallImage {
        id: ly
        property string src: ""
        anchors.fill: parent
        opacity: 0
        source: src ? "file://" + src.split("/").map(encodeURIComponent).join("/") : ""
        fx: imgBox.viewFx
        decodeWidth: 960
        screenSize: pv.screenSize
        split: pv.compare ? splitter.f : 0
        parallax: Qt.point(imgBox.px, imgBox.py)
        onStatusChanged: if (status === Image.Ready) imgBox.go(ly)
    }
    // ---------------------------------------------------------------- Ansichten
    component View: Item {
        required property int idx
        anchors.fill: parent
        property real f: pv.view === idx ? 1 : 0
        Behavior on f { NumberAnimation { duration: 220; easing.type: Easing.OutCubic } }
        opacity: f
        visible: f > 0.002
        scale: 0.97 + 0.03 * f
    }
    readonly property real k: width / screenSize.width        // Massstab Bildschirm -> Vorschau
    // Island klein, wie auf dem Schreibtisch
    component MiniIsland: Rectangle {
        property real s: 1
        width: 300 * pv.k * s; height: 38 * pv.k * s
        color: "#000000"; topLeftRadius: 0; topRightRadius: 0; bottomLeftRadius: height / 2; bottomRightRadius: height / 2
        border.width: 1; border.color: pv.rim
        Text { anchors.centerIn: parent; text: Qt.formatTime(pv.now, "hh:mm"); color: pv.me.clk ? pv.me.clk.color : "#fff"
            font.family: pv.me.font; font.pixelSize: Math.max(6, parent.height * 0.5); font.features: { "tnum": 1 } }
    }

    // 1 Schreibtisch: Island und zwei Fenster
    View {
        idx: 0
        MiniIsland { anchors.horizontalCenter: parent.horizontalCenter; y: 1 }
        Repeater {
            model: [[0.06, 0.16, 0.5, 0.74], [0.6, 0.16, 0.34, 0.5]]
            Rectangle {
                required property var modelData
                x: modelData[0] * pv.width; y: modelData[1] * pv.height
                width: modelData[2] * pv.width; height: modelData[3] * pv.height
                radius: 6; color: Qt.rgba(0, 0, 0, 0.55); border.width: 1; border.color: pv.rim
                Row { x: 8; y: 7; spacing: 4
                    Repeater { model: 3; Rectangle { width: 6; height: 6; radius: 3; color: pv.col(index + 1, pv.acc); required property int index } } }
                Column { x: 10; y: 22; spacing: 5
                    Repeater { model: 5; Rectangle { required property int index; width: (0.4 + 0.5 * ((index * 37) % 10) / 10) * (parent.parent.width - 20); height: 4; radius: 2; color: Qt.rgba(1, 1, 1, 0.16) } } }
            }
        }
    }
    // 2 Sperre: grosse Uhr
    View {
        idx: 1
        Column {
            anchors.centerIn: parent; spacing: 2
            Text { anchors.horizontalCenter: parent.horizontalCenter; text: Qt.formatTime(pv.now, "hh:mm"); color: "#ffffff"
                font.family: pv.me.font; font.weight: 700; font.pixelSize: pv.height * 0.26; font.features: { "tnum": 1 } }
            Text { anchors.horizontalCenter: parent.horizontalCenter; text: pv.now.toLocaleDateString(Qt.locale("de_DE"), "dddd, d. MMMM"); color: Qt.rgba(1, 1, 1, 0.8)
                font.family: pv.me.font; font.pixelSize: 12 }
        }
        Rectangle { anchors.horizontalCenter: parent.horizontalCenter; anchors.bottom: parent.bottom; anchors.bottomMargin: 14
            width: 120; height: 4; radius: 2; color: Qt.rgba(1, 1, 1, 0.5) }
    }
    // 3 Anmeldung: Karte mit Benutzer und Passwort
    View {
        idx: 2
        Rectangle {
            anchors.centerIn: parent; width: 190; height: 150; radius: 12
            color: Qt.rgba(0, 0, 0, 0.55); border.width: 1; border.color: pv.rim
            Column {
                anchors.centerIn: parent; spacing: 8
                Rectangle { anchors.horizontalCenter: parent.horizontalCenter; width: 40; height: 40; radius: 20; color: pv.col(0, pv.acc)
                    Text { anchors.centerIn: parent; text: (Quickshell.env("USER") || "A").slice(0, 1).toUpperCase(); color: "#000"; font.pixelSize: 18; font.weight: 700 } }
                Text { anchors.horizontalCenter: parent.horizontalCenter; text: "Willkommen"; color: "#fff"; font.family: pv.me.font; font.pixelSize: 13 }
                Rectangle { width: 150; height: 26; radius: 13; color: Qt.rgba(1, 1, 1, 0.08); border.width: 1; border.color: pv.acc
                    Text { anchors.centerIn: parent; text: "• • • • • • •"; color: "#fff"; font.pixelSize: 11 } }
            }
        }
    }
    // 4 Terminal in den Farben des Bildes
    View {
        idx: 3
        Rectangle {
            anchors.centerIn: parent; width: parent.width * 0.7; height: parent.height * 0.62; radius: 8
            color: Qt.rgba(0, 0, 0, 0.72); border.width: 1; border.color: pv.rim
            Column {
                x: 12; y: 12; spacing: 3
                Repeater {
                    model: [["~/A-Shell $ ", "ls", 0], ["design/ quickshell/ ", "install.sh", 1], ["~/A-Shell $ ", "git status", 2], ["✓ all up to date", "", 3], ["# Colors from the picture", "", 4], ["~ $ ", "█", 5]]
                    Row {
                        required property var modelData
                        Text { text: modelData[0]; color: pv.readable(modelData[2], "#ccc"); font.family: Theme.mono; font.pixelSize: 11 }
                        Text { text: modelData[1]; color: pv.readable(modelData[2] + 2, "#fff"); font.family: Theme.mono; font.pixelSize: 11 }
                    }
                }
            }
            Row {
                anchors.bottom: parent.bottom; anchors.bottomMargin: 10; x: 12; spacing: 4
                Repeater { model: pv.palette; Rectangle { required property var modelData; width: 18; height: 8; radius: 2; color: modelData.hex } }
            }
        }
    }
    // 5 Launcher: Suche und Treffer
    View {
        idx: 4
        Rectangle {
            anchors.horizontalCenter: parent.horizontalCenter; y: parent.height * 0.18
            width: parent.width * 0.5; height: 140; radius: 12
            color: Qt.rgba(0, 0, 0, 0.66); border.width: 1; border.color: pv.rim
            Rectangle { x: 10; y: 10; width: parent.width - 20; height: 24; radius: 12; color: Qt.rgba(1, 1, 1, 0.07); border.width: 1; border.color: pv.acc
                Text { x: 12; anchors.verticalCenter: parent.verticalCenter; text: "fir|"; color: "#fff"; font.family: pv.me.font; font.pixelSize: 11 } }
            Column {
                x: 10; y: 42; spacing: 4
                Repeater {
                    model: ["Firefox", "Dateien", "Terminal", "Einstellungen"]
                    Rectangle {
                        required property string modelData
                        required property int index
                        width: 220; height: 20; radius: 6
                        color: index === 0 ? Qt.rgba(pv.acc.r, pv.acc.g, pv.acc.b, 0.18) : "transparent"
                        Rectangle { x: 6; anchors.verticalCenter: parent.verticalCenter; width: 12; height: 12; radius: 3; color: pv.col(parent.index + 1, pv.acc) }
                        Text { x: 26; anchors.verticalCenter: parent.verticalCenter; text: parent.modelData; color: "#fff"; font.family: pv.me.font; font.pixelSize: 11 }
                    }
                }
            }
        }
    }
    // 6 Island gross
    View {
        idx: 5
        MiniIsland { anchors.horizontalCenter: parent.horizontalCenter; y: 1; s: 3.2 }
    }

    // ---------------------------------------------------------------- Vorher/Nachher
    Item {
        id: splitter
        visible: pv.compare
        anchors.fill: parent
        property real f: 0.5
        Rectangle {
            x: splitter.f * parent.width - 11; y: parent.height / 2 - 11
            width: 22; height: 22; radius: 11
            color: "#000000"; border.width: 1.5; border.color: "#ffffff"
            Text { anchors.centerIn: parent; text: "↔"; color: "#fff"; font.pixelSize: 12 }
        }
        Text { x: 8; y: parent.height - 18; text: "Vorher"; color: "#fff"; font.family: pv.uiFont; font.pixelSize: 10; opacity: 0.85 }
        Text { anchors.right: parent.right; anchors.rightMargin: 8; y: parent.height - 18; text: "Nachher"; color: "#fff"; font.family: pv.uiFont; font.pixelSize: 10; opacity: 0.85 }
        DragHandler { target: null; onCentroidChanged: if (active) splitter.f = Math.max(0.02, Math.min(0.98, centroid.position.x / splitter.width)) }
        TapHandler { onTapped: (ev) => splitter.f = Math.max(0.02, Math.min(0.98, ev.position.x / splitter.width)) }
    }
}
