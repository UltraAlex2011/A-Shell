// An SVG path from the design, drawn with Canvas (antialiased).
// Deliberately no QtQuick.Shapes: Shape crashes randomly in Qt 6.11 when
// a path changes shortly before being attached to the window
// (QQuickShape::boundingRect, im Pruefstand reproduziert).
// d = path, fill / stroke + strokeWidth as in SVG; ox/oy = origin of the
// viewBox (z. B. viewBox="-9 -9 18 18" -> ox = oy = -9).
import QtQuick

Canvas {
    id: cv
    property string d
    property color fill: "transparent"
    property color stroke: "transparent"
    property real strokeWidth: 0
    property real ox: 0
    property real oy: 0
    property real vscale: 1          // viewBox -> pixels (e.g. a 24 icon at 18 px)
    property string cap: "butt"      // butt | round | square
    property string join: "miter"    // miter | round | bevel

    antialiasing: true
    onDChanged: requestPaint()
    onFillChanged: requestPaint()
    onStrokeChanged: requestPaint()
    onStrokeWidthChanged: requestPaint()
    onWidthChanged: requestPaint()
    onHeightChanged: requestPaint()
    onVisibleChanged: if (visible) requestPaint()

    onPaint: {
        const ctx = getContext("2d");
        ctx.reset();
        if (!d) return;
        ctx.scale(vscale, vscale);
        ctx.translate(-ox, -oy);
        ctx.path = d;
        if (fill.a > 0) { ctx.fillStyle = fill; ctx.fill(); }
        if (strokeWidth > 0 && stroke.a > 0) {
            ctx.lineWidth = strokeWidth;
            ctx.strokeStyle = stroke;
            ctx.lineCap = cap;
            ctx.lineJoin = join;
            ctx.stroke();
        }
    }
}
