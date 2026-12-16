// Wallpaper-Wechsler: Effekte des gewaehlten Bildes (Abdunkeln, Unschaerfe, Saettigung, Koernung,
// Vignette), Passung (Fuellen, Einpassen, Mitte, Strecken), Vorher/Nachher und Zuruecksetzen.
// Aenderungen wirken sofort in der Vorschau (edited) und werden kurz danach fuer das Bild gespeichert.
import QtQuick

Item {
    id: fp
    property var fx: ({})                // aktueller Stand (Vorschau)
    property var ui: ({})
    property string uiFont: ""
    property bool compare: false
    signal edited(var fx)                // sofort (Vorschau)
    signal commit(var fx)                // gespeichert (nach kurzer Pause)
    signal reset()
    readonly property color acc: ui.acc || "#ffffff"

    function set(k, v) { const f = Object.assign({}, fx); f[k] = v; edited(f); save.restart(); }
    Timer { id: save; interval: 350; onTriggered: fp.commit(fp.fx) }

    component Cap: Text {
        color: fp.ui.dim || "#aaa"; font.family: fp.uiFont; font.pixelSize: 10
        font.capitalization: Font.AllUppercase; font.letterSpacing: 1.2
    }
    // Regler: ziehen oder klicken, Knopf federt, Wert in Prozent
    component Slider: Item {
        id: sl
        property string label
        property string key
        property real from: 0
        property real to: 1
        property real def: 0
        readonly property real v: fp.fx[key] === undefined ? def : fp.fx[key]
        readonly property real t: (v - from) / (to - from)
        width: parent.width; height: 26
        Text { y: 5; text: sl.label; color: fp.ui.tx || "#ddd"; font.family: fp.uiFont; font.pixelSize: 12 }
        Item {
            id: track
            x: 110; width: parent.width - 110 - 52; height: 26
            Rectangle { y: 11; width: parent.width; height: 4; radius: 2; color: fp.ui.line || "#444" }
            Rectangle { y: 11; width: knob.x + knob.width / 2; height: 4; radius: 2; color: fp.acc }
            Rectangle {
                id: knob
                width: 16; height: 16; radius: 8; y: 5
                x: sl.t * (track.width - width)
                Behavior on x { enabled: !dr.active; SpringAnimation { spring: 7; damping: 0.5; epsilon: 0.2 } }
                color: fp.ui.hi || "#fff"; border.width: 2; border.color: fp.acc
                scale: dr.active || kh.hovered ? 1.15 : 1
                Behavior on scale { SpringAnimation { spring: 8; damping: 0.45; epsilon: 0.005 } }
                HoverHandler { id: kh }
            }
            function at(x) { const t = Math.max(0, Math.min(1, x / width)); fp.set(sl.key, sl.from + t * (sl.to - sl.from)); }
            DragHandler { id: dr; target: null; onCentroidChanged: if (active) track.at(centroid.position.x) }
            TapHandler { onTapped: (ev) => track.at(ev.position.x) }
        }
        Text {
            anchors.right: parent.right; y: 5; width: 46; horizontalAlignment: Text.AlignRight
            text: Math.round(sl.v * 100) + " %"; color: fp.ui.hi || "#fff"
            font.family: fp.uiFont; font.pixelSize: 12; font.features: { "tnum": 1 }
        }
    }
    component Pill: Rectangle {
        id: pl
        property string text
        property bool active: false
        signal clicked()
        height: 24; radius: 12; width: pt.implicitWidth + 20
        color: active ? Qt.rgba(fp.acc.r, fp.acc.g, fp.acc.b, 0.18) : (ph.hovered ? Qt.rgba(fp.acc.r, fp.acc.g, fp.acc.b, 0.07) : "transparent")
        Behavior on color { ColorAnimation { duration: 140 } }
        border.width: 1; border.color: active ? fp.acc : (fp.ui.line || "#444")
        scale: pp.pressed ? 0.95 : 1
        Behavior on scale { SpringAnimation { spring: 9; damping: 0.5; epsilon: 0.002 } }
        Text { id: pt; anchors.centerIn: parent; text: pl.text; color: pl.active ? (fp.ui.hi || "#fff") : (fp.ui.tx || "#ddd"); font.family: fp.uiFont; font.pixelSize: 11 }
        HoverHandler { id: ph; cursorShape: Qt.PointingHandCursor }
        TapHandler { id: pp; onTapped: pl.clicked() }
    }

    Cap { text: "Effekte" }
    Column {
        y: 20; width: parent.width; spacing: 4
        Slider { label: "Abdunkeln"; key: "dim" }
        Slider { label: "Blur"; key: "blur" }
        Slider { label: "Saturation"; key: "sat"; to: 2; def: 1 }
        Slider { label: "Grain"; key: "grain" }
        Slider { label: "Vignette"; key: "vig" }
    }
    Cap { y: 176; text: "Passung" }
    Row {
        y: 194; spacing: 6
        Repeater {
            model: ["Fill", "Einpassen", "Mitte", "Strecken"]
            Pill { required property string modelData; required property int index
                text: modelData; active: (fp.fx.fit || 0) === index; onClicked: fp.set("fit", index) }
        }
    }
    Row {
        y: 226; spacing: 6
        Pill { text: "Vorher/Nachher"; active: fp.compare; onClicked: fp.compare = !fp.compare }
        Pill { text: "Reset"; onClicked: fp.reset() }
    }
}
