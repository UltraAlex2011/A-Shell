// Theme-Wechsler, Ansicht "Schrift": die Schriften des gewaehlten Themes - Ueberschrift, Text, Zahlen
// (Tabellenziffern) und Mono - mit Namen, Gewicht und Beispielen; Farben aus dem Theme.
import QtQuick

Item {
    id: fs
    required property var th
    property bool active: false
    property var ui: ({})
    property string uiFont: ""
    readonly property var f: th.font
    readonly property var c: th.c

    component Cap: Text {
        color: fs.ui.dim || "#aaa"; font.family: fs.uiFont; font.pixelSize: 10
        font.capitalization: Font.AllUppercase; font.letterSpacing: 1.2
    }
    component Block: Rectangle {
        radius: fs.th.r; color: fs.c.bg; border.width: 1; border.color: fs.c.line
        Behavior on color { ColorAnimation { duration: 400 } }
    }

    Row {
        anchors.fill: parent; spacing: 14
        // Ueberschrift: grosses Aa
        Block {
            width: 300; height: parent.height
            Cap { x: 14; y: 12; text: "Heading · " + fs.f.h + " " + fs.f.hw }
            Text {
                x: 14; y: 30; text: "Aa"
                color: fs.c.hi; font.family: fs.f.h; font.weight: fs.f.hw; font.pixelSize: 84
                Behavior on color { ColorAnimation { duration: 400 } }
            }
            Text {
                x: 14; y: 150; width: parent.width - 28; elide: Text.ElideRight
                text: fs.th.name; color: fs.c.acc; font.family: fs.f.h; font.weight: fs.f.hw; font.pixelSize: 20
            }
        }
        // Fliesstext
        Block {
            width: 420; height: parent.height
            Cap { x: 14; y: 12; text: "Text · " + fs.f.b + " " + fs.f.bw }
            Text {
                x: 14; y: 32; width: parent.width - 28; wrapMode: Text.WordWrap
                text: "The quick brown fox jumps over the lazy dog. The island grows out of the pill, the tiles follow staggered."
                color: fs.c.tx; font.family: fs.f.b; font.weight: fs.f.bw; font.pixelSize: 14; lineHeight: 1.25
            }
            Text {
                x: 14; y: 150; text: "ÄÖÜ äöü ß € @ → ✓ ½ « »"
                color: fs.c.dim; font.family: fs.f.b; font.weight: fs.f.bw; font.pixelSize: 15
            }
        }
        // Zahlen und Mono
        Block {
            width: parent.width - 300 - 420 - 28; height: parent.height
            Cap { x: 14; y: 12; text: "Zahlen · " + fs.f.n + " " + fs.f.nw }
            Text {
                x: 14; y: 30; text: "0123456789"
                color: fs.c.hi; font.family: fs.f.n; font.weight: fs.f.nw; font.pixelSize: 34; font.features: { "tnum": 1 }
            }
            Text {
                x: 14; y: 74; text: "21:47 · 4,5 GB · 97 %"
                color: fs.c.acc; font.family: fs.f.n; font.weight: fs.f.nw; font.pixelSize: 17; font.features: { "tnum": 1 }
            }
            Cap { x: 14; y: 116; text: "Mono · " + fs.f.m }
            Text {
                x: 14; y: 136; width: parent.width - 28; elide: Text.ElideRight
                text: "$ qs ipc call theme set " + fs.th.id
                color: fs.th.term.cmd; font.family: fs.f.m; font.pixelSize: 13
            }
            Text {
                x: 14; y: 158; text: "{ } [ ] ( ) => != <= 0O 1lI"
                color: fs.th.term.com; font.family: fs.f.m; font.pixelSize: 13
            }
        }
    }
}
