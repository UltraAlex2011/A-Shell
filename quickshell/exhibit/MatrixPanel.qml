// Field at the top right: matrix rain like cmatrix (ASCII like its default).
// The characters are drawn into an atlas once, the rain itself -
// heads with a halo, glowing trails, changing characters - is computed by the GPU
// (shaders/matrix.frag). Das Zeichenraster sitzt mittig im Feld.
import QtQuick

Frame {
    id: panel
    title: "cmatrix"
    info: rain.cols + " × " + rain.rows

    readonly property string glyphs: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&*+-=<>?:;|/\\^~"

    // ---- Atlas: one row, one cell per character in whole pixels
    Row {
        id: atlasRow
        // keep visible: hideSource hides it without stopping the drawing into the atlas
        Repeater {
            model: panel.glyphs.length
            Text {
                required property int index
                width: rain.cellW
                height: rain.cellH
                horizontalAlignment: Text.AlignHCenter
                verticalAlignment: Text.AlignVCenter
                font.family: panel.b.mono
                font.pixelSize: Math.round(panel.b.fs * 0.86)
                color: "white"
                textFormat: Text.PlainText
                renderType: Text.NativeRendering
                text: panel.glyphs[index]
            }
        }
    }
    ShaderEffectSource {
        id: glyphAtlas
        sourceItem: atlasRow
        hideSource: true
        live: true
        smooth: false
        width: 1
        height: 1
        visible: false
    }

    ShaderEffect {
        id: rain
        x: panel.pad
        y: panel.pad
        width: panel.width - 2 * panel.pad
        height: panel.height - 2 * panel.pad
        fragmentShader: Qt.resolvedUrl("shaders/matrix.frag.qsb")

        readonly property int cellW: Math.ceil(panel.b.cw)
        readonly property int cellH: Math.round(panel.b.lh * 0.82)
        readonly property int cols: Math.max(1, Math.floor(width / cellW))
        readonly property int rows: Math.max(1, Math.floor(height / cellH))

        readonly property variant atlas: glyphAtlas
        readonly property size uSize: Qt.size(width, height)
        readonly property size uCell: Qt.size(cellW, cellH)
        // distribute the rest evenly on both sides
        readonly property point uOrigin: Qt.point(Math.round((width - cols * cellW) / 2), Math.round((height - rows * cellH) / 2))
        readonly property size uGrid: Qt.size(cols, rows)
        readonly property real uTime: panel.b.time
        readonly property real uGlyphs: panel.glyphs.length
        readonly property color uHead: panel.b.ink
        readonly property color uTrail: panel.b.mood
        readonly property color uFaint: panel.b.faint
    }
}
