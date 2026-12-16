// Theme-Wechsler, Ansicht "Farbrad": rechte Spalte. Helligkeitsleiter - alle Farben des Themes nach
// Helligkeit als Saeulen (Hoehe = Helligkeit, gleiten beim Wechsel) - und darunter ein Verlauf aller Farben
// nach Farbton. Zeigen nennt die Farbe, Klick kopiert.
import QtQuick

Item {
    id: cl
    required property var th
    property var ui: ({})
    property string uiFont: ""
    property string hint: ""
    signal copy(string hex)
    function lum(h) { const c = Qt.color(h); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }
    readonly property var byLum: (th.wheel || []).slice().sort((a, b) => lum(a.hex) - lum(b.hex))
    readonly property var byHue: (th.wheel || []).slice().sort((a, b) => Math.max(0, Qt.color(a.hex).hslHue) - Math.max(0, Qt.color(b.hex).hslHue))

    component Cap: Text { color: cl.ui.dim || "#aaa"; font.family: cl.uiFont; font.pixelSize: 9; font.capitalization: Font.AllUppercase; font.letterSpacing: 1.2 }

    Cap { text: cl.hint || "Brightness" }
    // feste Anzahl Saeulen: beim Wechsel wachsen sie zur neuen Hoehe statt neu zu entstehen
    Row {
        y: 16; height: 120; spacing: 3
        Repeater {
            model: 18
            Item {
                id: col
                required property int index
                readonly property var e: cl.byLum[index] || { n: "", hex: "#000000" }
                width: (cl.width - 17 * 3) / 18; height: 120
                Rectangle {
                    anchors.bottom: parent.bottom; width: parent.width; radius: 2
                    height: Math.max(4, 120 * (0.08 + 0.92 * cl.lum(col.e.hex)))
                    Behavior on height { SpringAnimation { spring: 4; damping: 0.45; epsilon: 0.2 } }
                    color: col.e.hex
                    Behavior on color { ColorAnimation { duration: 400 } }
                    border.width: 1; border.color: Qt.rgba(1, 1, 1, ch.hovered ? 0.6 : 0.1)
                }
                HoverHandler { id: ch; cursorShape: Qt.PointingHandCursor; onHoveredChanged: cl.hint = hovered ? col.e.n + " · " + col.e.hex.toUpperCase() + " · " + Math.round(cl.lum(col.e.hex) * 100) + " % light" : "" }
                TapHandler { onTapped: cl.copy(col.e.hex) }
            }
        }
    }
    Cap { y: 146; text: "Farbton-Verlauf" }
    Rectangle {
        y: 162; width: cl.width; height: 26; radius: 6
        gradient: Gradient {
            orientation: Gradient.Horizontal
            GradientStop { position: 0.0; color: cl.byHue[0] ? cl.byHue[0].hex : "#000" }
            GradientStop { position: 0.2; color: cl.byHue[3] ? cl.byHue[3].hex : "#000" }
            GradientStop { position: 0.4; color: cl.byHue[7] ? cl.byHue[7].hex : "#000" }
            GradientStop { position: 0.6; color: cl.byHue[10] ? cl.byHue[10].hex : "#000" }
            GradientStop { position: 0.8; color: cl.byHue[14] ? cl.byHue[14].hex : "#000" }
            GradientStop { position: 1.0; color: cl.byHue[17] ? cl.byHue[17].hex : "#000" }
        }
        border.width: 1; border.color: Qt.rgba(1, 1, 1, 0.12)
    }
}
