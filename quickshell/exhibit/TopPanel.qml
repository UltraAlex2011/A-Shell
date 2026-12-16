// Field at the bottom center: btop replica. The character grid is built by top.js,
// above it lie the softly drawn history graphs (CurveGraph).
import QtQuick
import "top.js" as Top

Frame {
    id: panel

    readonly property int rows: Math.max(26, Math.floor((height - 2 * pad) / b.lh))
    readonly property int cols: Math.max(60, Math.floor((width - 2 * pad) / b.cw))
    readonly property real x0: Math.round((width - cols * b.cw) / 2)
    readonly property real y0: Math.round((height - rows * b.lh) / 2)

    // the clock in the header runs to the second, the values at the helper's interval
    property string now: Qt.formatTime(new Date(), "HH:mm:ss")
    Timer {
        interval: 1000
        running: true
        repeat: true
        onTriggered: panel.now = Qt.formatTime(new Date(), "HH:mm:ss")
    }

    readonly property var grid: Top.build(cols, rows, b, now)

    Repeater {
        model: panel.rows
        Mono {
            required property int index
            b: panel.b
            x: panel.x0
            y: panel.y0 + index * panel.b.lh
            elide: Text.ElideNone
            textFormat: Text.RichText
            text: panel.grid.rows[index] || ""
        }
    }

    Repeater {
        model: panel.grid.graphs
        CurveGraph {
            required property var modelData
            b: panel.b
            x: panel.x0 + modelData.c * panel.b.cw
            y: panel.y0 + modelData.r * panel.b.lh
            width: modelData.w * panel.b.cw
            height: modelData.h * panel.b.lh
            maxValue: modelData.scale
            floor: modelData.floor || 0
            down: !!modelData.down
            values: modelData.key === "core" ? (panel.b.hist.cores[modelData.idx] || []) : (panel.b.hist[modelData.key] || [])
        }
    }
}
