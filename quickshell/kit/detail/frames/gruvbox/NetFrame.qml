// Gruvbox · Network: a pneumatic tube system. First the four bends sit at the corners, then the straight tubes are
// inserted from outside. Canisters run in the line: bright clockwise = receive, second color the other way =
// send, the faster, the more data. Without motion they stand still.
import QtQuick
import QtQuick.Shapes
import qs.motion
import "../.."

FrameBase {
    id: g
    Tween { id: elbowTw; value: 0 }
    Tween { id: pipeTw; value: 0 }
    Tween { id: postTw; value: 0 }
    Component.onCompleted: { elbowTw.to(1, 360 * pace, 0, Motion.pop); pipeTw.to(1, 440 * pace, 200 * pace, Motion.snap); postTw.to(1, 560 * pace, 380 * pace, Motion.soft); }
    function leave() { postTw.to(0, 150 * pace, 0, Motion.soft); pipeTw.to(0, 220 * pace, 40 * pace, Motion.soft); elbowTw.to(0, 180 * pace, 200 * pace, Motion.soft); goneAfter(400); }
    // the parts come as if sucked out of the tube: from below, short and firm
    function part(i) { const v = stagger(postTw.value, i, 2.0, 0.16); return [v, 0, (1 - Motion.at(Motion.snap, v)) * 20, 1]; }
    readonly property real elbow: elbowTw.value
    readonly property real pipe: pipeTw.value
    visible: elbow > 0.003

    // line: rectangle around the view, bends with radius rr
    readonly property real lx: ax - 14
    readonly property real ty: ay - 14
    readonly property real rx: ax + aw + 14
    readonly property real by: ay + ah + 14
    readonly property real rr: sq ? 14 : 28
    readonly property real sw: rx - lx - 2 * rr
    readonly property real sh: by - ty - 2 * rr
    readonly property real arc: Math.PI * rr / 2
    readonly property real total: 2 * (sw + sh) + 4 * arc
    // point and direction on the line, s = path from the top left corner, clockwise
    function posAt(s) {
        s = ((s % total) + total) % total;
        const segs = [[sw, 0], [arc, 1], [sh, 2], [arc, 3], [sw, 4], [arc, 5], [sh, 6], [arc, 7]];
        for (const [len, k] of segs) {
            if (s > len) { s -= len; continue; }
            const f = s / len;
            switch (k) {
            case 0: return [lx + rr + f * sw, ty, 0];
            case 2: return [rx, ty + rr + f * sh, 90];
            case 4: return [rx - rr - f * sw, by, 180];
            case 6: return [lx, by - rr - f * sh, 270];
            default: {
                const cx = k === 1 || k === 3 ? rx - rr : lx + rr, cy = k === 1 || k === 7 ? ty + rr : by - rr;
                const a0 = { 1: -90, 3: 0, 5: 90, 7: 180 }[k], a = (a0 + f * 90) * Math.PI / 180;
                return [cx + rr * Math.cos(a), cy + rr * Math.sin(a), a0 + 90 + f * 90];
            }
            }
        }
        return [lx + rr, ty, 0];
    }

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.sq ? 0 : 14; antialiasing: true
        color: g.bg
        opacity: g.pipe
    }

    // straight tubes: wall in the line color, cavity dark; come from outside
    component Pipe: Rectangle {
        id: pp
        property real dx: 0
        property real dy: 0
        color: g.line; radius: 2
        opacity: Math.min(1, g.pipe * 2)
        transform: Translate { x: pp.dx * 40 * (1 - g.pipe); y: pp.dy * 40 * (1 - g.pipe) }
        Rectangle { anchors.centerIn: parent; width: pp.width > pp.height ? pp.width : 4; height: pp.width > pp.height ? 4 : pp.height; color: g.bg }
    }
    Pipe { x: g.lx + g.rr; y: g.ty - 5; width: g.sw; height: 10; dy: -1 }
    Pipe { x: g.lx + g.rr; y: g.by - 5; width: g.sw; height: 10; dy: 1 }
    Pipe { x: g.lx - 5; y: g.ty + g.rr; width: 10; height: g.sh; dx: -1 }
    Pipe { x: g.rx - 5; y: g.ty + g.rr; width: 10; height: g.sh; dx: 1 }

    component Bend: ShapePath {
        property real a0: 0
        fillColor: "transparent"; capStyle: ShapePath.FlatCap
        PathAngleArc { centerX: g.rr + 8; centerY: g.rr + 8; radiusX: g.rr; radiusY: g.rr; startAngle: a0; sweepAngle: 90 }
    }
    // bends: grow at their corner
    Repeater {
        model: [[0, 0], [1, 0], [1, 1], [0, 1]]
        Shape {
            id: el
            required property var modelData
            readonly property real cx: modelData[0] ? g.rx - g.rr : g.lx + g.rr
            readonly property real cy: modelData[1] ? g.by - g.rr : g.ty + g.rr
            readonly property real a0: [[180, 270], [90, 0]][modelData[1]][modelData[0]]
            x: cx - g.rr - 8; y: cy - g.rr - 8; width: 2 * g.rr + 16; height: 2 * g.rr + 16
            preferredRendererType: Shape.CurveRenderer
            scale: Math.max(0.001, g.elbow); opacity: Math.min(1, g.elbow * 2)
            transformOrigin: modelData[0] ? (modelData[1] ? Item.BottomRight : Item.TopRight) : (modelData[1] ? Item.BottomLeft : Item.TopLeft)
            Bend { a0: el.a0; strokeColor: g.line; strokeWidth: 10 }
            Bend { a0: el.a0; strokeColor: g.bg; strokeWidth: 4 }
        }
    }

    // Buechsen
    property real runIn: 0
    property real runOut: 0
    function speedOf(rate) { return 30 + 90 * Math.log10(1 + (rate || 0) / 4000); }
    FrameAnimation {
        running: !g.calm && g.pipe > 0.99
        onTriggered: { g.runIn += frameTime * g.speedOf(g.live.down); g.runOut += frameTime * g.speedOf(g.live.up); }
    }
    Repeater {
        model: 6
        Rectangle {
            required property int index
            readonly property bool inbound: index < 3
            readonly property var p: g.posAt((inbound ? g.runIn : -g.runOut) + (index % 3) * g.total / 3 + (inbound ? 0 : g.total / 6))
            x: p[0] - width / 2; y: p[1] - height / 2; rotation: p[2]
            width: 16; height: 4; radius: 2; antialiasing: true
            color: inbound ? g.acc : g.acc2
            opacity: Math.max(0, g.pipe * 2 - 1)
        }
    }
}
