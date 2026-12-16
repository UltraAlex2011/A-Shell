// History graph for the btop field: softly drawn line with a delicate area
// below it, newest values on the right. Between two measurements the graph glides
// evenly one step to the left instead of jumping.
//   values    values (newest last); with maxValue = 0 relative to their own maximum
//             (at least floor), otherwise to maxValue
//   down      grows from top to bottom (upload in the network field)
import QtQuick
import QtQuick.Shapes
import qs.motion

Item {
    id: g
    required property Item b
    property var values: []
    property real maxValue: 1
    property real floor: 0
    property bool down: false
    clip: true

    // two values per character cell, like btop
    readonly property real dx: Math.max(2, b.cw / 2)
    readonly property int n: Math.ceil(width / dx) + 2
    readonly property real lineW: Math.max(1, Math.round(1.5 * b.u * 10) / 10)

    // the reference value glides along so the curve does not jump when rescaling
    readonly property real topTarget: {
        if (maxValue > 0) return maxValue;
        let t = floor;
        const v = values || [];
        for (let i = Math.max(0, v.length - n); i < v.length; i++) t = Math.max(t, v[i]);
        return t > 0 ? t : 1;
    }
    Tween { id: top; follow: g.topTarget; ms: 600; curve: Motion.soft }
    Component.onCompleted: top.jump(topTarget)

    // glide: start every new value offset one step to the right
    // and run evenly into place within one interval
    Tween { id: slide }
    onValuesChanged: {
        if (b.cfg.motion) {
            slide.jump(dx);
            slide.to(0, b.cfg.interval, 0, Motion.linear);
        }
        shape.rebuild();
    }

    Shape {
        id: shape
        x: slide.value
        width: g.width
        height: g.height
        preferredRendererType: Shape.CurveRenderer

        property string line: ""
        property string area: ""
        readonly property real topValue: top.value
        onTopValueChanged: rebuild()
        onWidthChanged: rebuild()
        onHeightChanged: rebuild()

        function rebuild() {
            const v = g.values || [];
            const count = Math.min(v.length, g.n);
            if (count < 2 || width <= 0 || height <= 0) { line = ""; area = ""; return; }
            const h = height - g.lineW, base = g.down ? 0 : height;
            const yOf = val => {
                const f = Math.max(0, Math.min(1, val / Math.max(1e-9, top.value)));
                return g.down ? g.lineW / 2 + f * h : height - g.lineW / 2 - f * h;
            };
            const pts = [];
            for (let k = count - 1; k >= 0; k--)
                pts.push([width - k * g.dx, yOf(v[v.length - 1 - k])]);
            // Bezier with horizontal tangents: soft and without overshooting below zero
            let d = "M " + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
            for (let i = 1; i < pts.length; i++) {
                const p0 = pts[i - 1], p1 = pts[i], mx = (p0[0] + p1[0]) / 2;
                d += " C " + mx.toFixed(1) + " " + p0[1].toFixed(1) + " " + mx.toFixed(1) + " " + p1[1].toFixed(1)
                   + " " + p1[0].toFixed(1) + " " + p1[1].toFixed(1);
            }
            line = d;
            area = d + " L " + pts[pts.length - 1][0].toFixed(1) + " " + base + " L " + pts[0][0].toFixed(1) + " " + base + " Z";
        }

        ShapePath {
            strokeColor: "transparent"
            fillGradient: LinearGradient {
                x1: 0; y1: g.down ? g.height : 0
                x2: 0; y2: g.down ? 0 : g.height
                GradientStop { position: 0; color: Qt.rgba(g.b.mood.r, g.b.mood.g, g.b.mood.b, 0.32) }
                GradientStop { position: 1; color: Qt.rgba(g.b.mood.r, g.b.mood.g, g.b.mood.b, 0.02) }
            }
            PathSvg { path: shape.area }
        }
        ShapePath {
            fillColor: "transparent"
            strokeColor: g.b.mood
            strokeWidth: g.lineW
            capStyle: ShapePath.RoundCap
            joinStyle: ShapePath.RoundJoin
            PathSvg { path: shape.line }
        }
    }
}
