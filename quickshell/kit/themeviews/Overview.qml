// Theme-Wechsler, Ansicht "Uebersicht": das gewaehlte Theme auf engem Raum vollstaendig. Links die Farben
// (Rollen mit Hex, Terminal-Farben, 20er-Palette - Klick kopiert), in der Mitte ein tmux-Fenster in seinen
// Terminal-Farben (Shell mit ls, git log und Build-Ausgabe, nvim mit Syntaxfarben und Statuszeile, tmux-Leiste),
// rechts Steckbrief und Kontrast je Rolle. Farben gleiten beim Wechsel des Themes.
import QtQuick

Item {
    id: ov
    required property var th
    property var ui: ({})
    property string uiFont: ""
    property string user: "ich"
    property string host: "a-shell"
    property date now: new Date()
    property real clk: 0
    signal copy(string hex)
    signal hint(string text)
    readonly property var tm: th ? th.term : ({})
    readonly property string mono: th ? th.font.m : "monospace"

    component Cap: Text {
        color: ov.ui.dim || "#aaa"; font.family: ov.uiFont; font.pixelSize: 9
        font.capitalization: Font.AllUppercase; font.letterSpacing: 1.2
    }
    // Farbfeld mit Hex: Zeigen nennt die Aufgabe, Klick kopiert
    component Swatch: Item {
        id: sw
        property string hex: "#000000"
        property string name: ""
        property string use: ""
        property real box: 18
        width: 140; height: box
        Rectangle {
            width: sw.box; height: sw.box; radius: 4; color: sw.hex
            border.width: 1; border.color: Qt.rgba(1, 1, 1, sh.hovered ? 0.6 : 0.14)
            Behavior on color { ColorAnimation { duration: 400 } }
            scale: sh.hovered ? 1.12 : 1
            Behavior on scale { SpringAnimation { spring: 8; damping: 0.45; epsilon: 0.005 } }
        }
        Text { x: sw.box + 6; y: -1; text: sw.name; visible: sw.name !== ""; color: ov.ui.tx || "#ddd"; font.family: ov.uiFont; font.pixelSize: 10 }
        Text { x: sw.box + 6; y: sw.name !== "" ? 9 : (sw.box - 11) / 2; text: sw.hex.toUpperCase(); color: ov.ui.hi || "#fff"; font.family: ov.mono; font.pixelSize: 9; font.features: { "tnum": 1 } }
        HoverHandler { id: sh; cursorShape: Qt.PointingHandCursor; onHoveredChanged: ov.hint(hovered ? (sw.name ? sw.name + " · " : "") + sw.hex.toUpperCase() + (sw.use ? " · " + sw.use : "") : "") }
        TapHandler { onTapped: ov.copy(sw.hex) }
    }
    function k(c, s) { return "<font color=\"" + c + "\">" + String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/ /g, "&nbsp;") + "</font>"; }
    function prompt(dir) { return k(tm.prompt, user + "@" + host) + " " + k(tm.path, dir) + " " + k(tm.cmd, "$ "); }

    // ---------------------------------------------------------------- Farben
    Item {
        x: 0; width: 300; height: parent.height
        Cap { text: "Colors · " + (ov.th ? ov.th.roles.length : 0) }
        Grid {
            y: 14; columns: 2; columnSpacing: 10; rowSpacing: 4
            Repeater {
                model: ov.th ? ov.th.roles : []
                Swatch { required property var modelData; hex: modelData.hex; name: modelData.n; use: modelData.use + " · Kontrast " + modelData.cr }
            }
        }
        Cap { y: 130; text: "Terminal" }
        Grid {
            y: 143; columns: 4; columnSpacing: 6; rowSpacing: 4
            Repeater {
                model: ov.th ? ov.th.termL : []
                Swatch { required property var modelData; width: 70; box: 12; hex: modelData.hex; use: "Terminal · " + modelData.n + " · " + modelData.use }
            }
        }
        Row {
            y: 182; spacing: 2
            Repeater {
                model: ov.th ? ov.th.x20 : []
                Rectangle {
                    id: xc
                    required property var modelData
                    width: 13; height: 22; radius: 2; color: modelData
                    Behavior on color { ColorAnimation { duration: 400 } }
                    scale: xh.hovered ? 1.2 : 1
                    Behavior on scale { SpringAnimation { spring: 7; damping: 0.5; epsilon: 0.002 } }
                    HoverHandler { id: xh; cursorShape: Qt.PointingHandCursor; onHoveredChanged: ov.hint(hovered ? "Palette · " + xc.modelData.toUpperCase() : "") }
                    TapHandler { onTapped: ov.copy(xc.modelData) }
                }
            }
        }
    }

    // ---------------------------------------------------------------- tmux-Fenster
    Rectangle {
        id: tmux
        x: 312; width: 640; height: parent.height; radius: 6
        color: ov.tm.bg || "#000"
        Behavior on color { ColorAnimation { duration: 400 } }
        border.width: 1; border.color: ov.th ? ov.th.c.line : "#444"
        clip: true
        readonly property real lh: 12.6
        // Kopf: Fenster der Sitzung
        Row {
            x: 8; y: 3; spacing: 10
            Repeater {
                model: ["1:zsh", "2:nvim", "3:htop", "4:git"]
                Text {
                    required property string modelData
                    required property int index
                    text: modelData + (index === 1 ? "*" : "")
                    color: index === 1 ? ov.tm.prompt : ov.tm.com
                    font.family: ov.mono; font.pixelSize: 10; font.weight: index === 1 ? 700 : 400
                }
            }
        }
        Text { anchors.right: parent.right; anchors.rightMargin: 8; y: 3; text: ov.th ? ov.th.name.toLowerCase().replace(/ /g, "-") : ""; color: ov.tm.com; font.family: ov.mono; font.pixelSize: 10 }
        Rectangle { y: 17; width: parent.width; height: 1; color: ov.th ? ov.th.c.line : "#444"; opacity: 0.7 }
        // Linker Bereich: Shell (auf seine Breite beschnitten, damit breite Schriften nicht hinueberlaufen)
        Item {
            x: 8; y: 21; width: 286; height: parent.height - 37
            clip: true
        Column {
            x: 0; y: 0; spacing: 0
            Repeater {
                model: [
                    ov.prompt("~/A-Shell") + ov.k(ov.tm.cmd, "ls -la"),
                    ov.k(ov.tm.com, "drwxr-xr-x ") + ov.k(ov.tm.path, "design/"),
                    ov.k(ov.tm.com, "drwxr-xr-x ") + ov.k(ov.tm.path, "quickshell/"),
                    ov.k(ov.tm.com, "-rwxr-xr-x ") + ov.k(ov.tm.exec, "install.sh"),
                    ov.k(ov.tm.com, "-rw-r--r-- ") + ov.k(ov.tm.cmd, "README.md"),
                    ov.prompt("~/A-Shell") + ov.k(ov.tm.cmd, "git log -2"),
                    ov.k(ov.tm.warn, "b4a6ee4 ") + ov.k(ov.tm.cmd, "Widgets einzeln"),
                    ov.k(ov.tm.warn, "a49cf1d ") + ov.k(ov.tm.cmd, "Bars from the island"),
                    ov.prompt("~/A-Shell") + ov.k(ov.tm.cmd, "make"),
                    ov.k(ov.tm.ok, "✓ fertig in 1,4 s"),
                    ov.k(ov.tm.err, "✗ test.qml:12 Error"),
                    ov.k(ov.tm.warn, "! 3 Warnungen")
                ]
                Text {
                    required property var modelData
                    height: tmux.lh
                    text: modelData; textFormat: Text.StyledText
                    font.family: ov.mono; font.pixelSize: 10
                }
            }
        }
        // letzte Zeile mit atmender Schreibmarke
        Row {
            x: 0; y: 12 * tmux.lh
            Text { text: ov.prompt("~"); textFormat: Text.StyledText; font.family: ov.mono; font.pixelSize: 10 }
            Rectangle {
                width: 6; height: 10; anchors.verticalCenter: parent.verticalCenter
                color: ov.tm.prompt || "#fff"
                opacity: 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(ov.clk * 3.2))
            }
        }
        }
        Rectangle { x: 300; y: 17; width: 1; height: parent.height - 33; color: ov.th ? ov.th.c.line : "#444"; opacity: 0.7 }
        // Rechter Bereich: nvim mit Zeilennummern und Syntaxfarben
        Column {
            x: 308; y: 21; spacing: 0
            Repeater {
                model: [
                    ov.k(ov.tm.com, "// " + (ov.th ? ov.th.name : "")),
                    ov.k(ov.tm.prompt, "import ") + ov.k(ov.tm.cmd, "QtQuick"),
                    "",
                    ov.k(ov.tm.exec, "Item ") + ov.k(ov.tm.cmd, "{"),
                    ov.k(ov.tm.prompt, "    id: ") + ov.k(ov.tm.cmd, "island"),
                    ov.k(ov.tm.prompt, "    property real ") + ov.k(ov.tm.cmd, "breite: ") + ov.k(ov.tm.warn, "300"),
                    ov.k(ov.tm.prompt, "    property string ") + ov.k(ov.tm.cmd, "name: ") + ov.k(ov.tm.ok, "\"" + (ov.th ? ov.th.name : "") + "\""),
                    ov.k(ov.tm.cmd, "    color: ") + ov.k(ov.tm.ok, "\"" + (ov.th ? ov.th.c.acc.toUpperCase() : "") + "\""),
                    ov.k(ov.tm.prompt, "    Behavior on ") + ov.k(ov.tm.cmd, "breite {"),
                    ov.k(ov.tm.exec, "        SpringAnimation ") + ov.k(ov.tm.cmd, "{ spring: ") + ov.k(ov.tm.warn, "6") + ov.k(ov.tm.cmd, " }"),
                    ov.k(ov.tm.cmd, "    }"),
                    ov.k(ov.tm.cmd, "}")
                ]
                Row {
                    required property var modelData
                    required property int index
                    height: tmux.lh; spacing: 8
                    Text { width: 16; horizontalAlignment: Text.AlignRight; text: index + 1; color: index === 6 ? ov.tm.prompt : ov.tm.com; font.family: ov.mono; font.pixelSize: 10; font.features: { "tnum": 1 } }
                    Text { text: modelData; textFormat: Text.StyledText; font.family: ov.mono; font.pixelSize: 10 }
                }
            }
        }
        // nvim-Statuszeile im rechten Bereich
        Rectangle {
            x: 301; y: parent.height - 32; width: parent.width - 301; height: 15
            color: ov.th ? ov.th.c.card : "#111"
            Rectangle { width: 52; height: parent.height; color: ov.tm.prompt || "#fff"
                Text { anchors.centerIn: parent; text: "NORMAL"; color: ov.tm.bg || "#000"; font.family: ov.mono; font.pixelSize: 9; font.weight: 700 } }
            Text { x: 60; anchors.verticalCenter: parent.verticalCenter; text: "island.qml  " + (ov.th ? ov.th.id : ""); color: ov.tm.cmd; font.family: ov.mono; font.pixelSize: 9 }
            Text { anchors.right: parent.right; anchors.rightMargin: 6; anchors.verticalCenter: parent.verticalCenter; text: "utf-8  7:24"; color: ov.tm.com; font.family: ov.mono; font.pixelSize: 9 }
        }
        // tmux-Leiste unten
        Rectangle {
            y: parent.height - 16; width: parent.width; height: 16
            color: ov.tm.prompt || "#fff"
            Text { x: 8; anchors.verticalCenter: parent.verticalCenter; text: "[A-Shell] 0:zsh  1:nvim*  2:htop"; color: ov.tm.bg || "#000"; font.family: ov.mono; font.pixelSize: 9; font.weight: 700 }
            Text { anchors.right: parent.right; anchors.rightMargin: 8; anchors.verticalCenter: parent.verticalCenter
                text: "\"" + ov.host + "\" " + Qt.formatTime(ov.now, "hh:mm") + " " + Qt.formatDate(ov.now, "dd.MM.")
                color: ov.tm.bg || "#000"; font.family: ov.mono; font.pixelSize: 9; font.weight: 700 }
        }
    }

    // ---------------------------------------------------------------- Steckbrief und Kontrast
    Item {
        x: 964; width: parent.width - 964; height: parent.height
        Text {
            y: -3; width: parent.width; elide: Text.ElideRight
            text: ov.th ? ov.th.name : ""
            color: ov.th ? ov.th.c.hi : "#fff"
            font.family: ov.th ? ov.th.font.h : ov.uiFont; font.weight: ov.th ? ov.th.font.hw : 700; font.pixelSize: 15
        }
        Column {
            y: 18; spacing: 1
            Repeater {
                model: ov.th ? [["Vorbild", ov.th.info.vorbild], ["Stimmung", ov.th.info.stimmung], ["Licht", ov.th.info.licht],
                                ["Font", ov.th.font.h + (ov.th.font.b !== ov.th.font.h ? " · " + ov.th.font.b : "")], ["Deko", ov.th.info.deko]] : []
                Row {
                    required property var modelData
                    spacing: 6
                    Text { width: 48; text: modelData[0]; color: ov.ui.dim || "#aaa"; font.family: ov.uiFont; font.pixelSize: 9 }
                    Text { width: 234; elide: Text.ElideRight; text: modelData[1] || ""; color: ov.ui.tx || "#ddd"; font.family: ov.uiFont; font.pixelSize: 10 }
                }
            }
        }
        Cap { y: 92; text: "Kontrast · Ø " + (ov.th ? ov.th.stat.avg + " · AA " + ov.th.stat.aa : "") }
        Column {
            y: 106; spacing: 3
            Repeater {
                model: ov.th ? ov.th.cm : []
                Row {
                    id: cr
                    required property var modelData
                    readonly property real v: parseFloat(String(modelData.v[0].r).replace(",", "."))
                    readonly property color rc: (ov.th.roles.find(r => r.n === modelData.n) || { hex: "#888" }).hex
                    spacing: 6; height: 10
                    Text { width: 52; text: cr.modelData.n; color: ov.ui.tx || "#ddd"; font.family: ov.uiFont; font.pixelSize: 9; anchors.verticalCenter: parent.verticalCenter }
                    Rectangle {
                        width: 170; height: 5; radius: 2.5; anchors.verticalCenter: parent.verticalCenter
                        color: ov.ui.line || "#333"
                        Rectangle { width: parent.width * Math.min(1, cr.v / 21); height: parent.height; radius: parent.radius; color: cr.rc
                            Behavior on width { SpringAnimation { spring: 4; damping: 0.5; epsilon: 0.2 } }
                            Behavior on color { ColorAnimation { duration: 400 } } }
                        Rectangle { x: parent.width * 4.5 / 21; y: -2; width: 1; height: 9; color: ov.ui.dim || "#888" }   // Grenze AA
                    }
                    Text { width: 26; text: cr.modelData.v[0].lv; color: cr.modelData.v[0].lv === "AAA" ? (ov.ui.acc || "#fff") : (ov.ui.tx || "#ddd"); font.family: ov.uiFont; font.pixelSize: 9; font.weight: 700; anchors.verticalCenter: parent.verticalCenter }
                }
            }
        }
        Text {
            y: parent.height - 13; width: parent.width; elide: Text.ElideRight
            text: ov.th ? ov.th.stat.hue + " · " + ov.th.stat.temp + " · " + ov.th.stat.mode + " · " + ov.th.stat.pal + " Colors · " + ov.th.info.uhr : ""
            color: ov.ui.dim || "#aaa"; font.family: ov.uiFont; font.pixelSize: 9
        }
    }
}
