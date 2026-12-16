// Tokyo Night · Network: two dashed lines run around the surface in opposite directions, inside receive, outside send, as fast
// as the rate. When coming the scattered dashes gather into the edge; rows come from the tile's side.
import QtQuick
import QtQuick.Shapes
import qs.motion
import "../.."

FrameBase {
    id: nd
    // ---- Motion: gather = how dense the dashes stand (0 scattered, 1 closed)
    Tween { id: gather; value: 0 }
    Tween { id: rows; value: 0 }
    Component.onCompleted: { gather.to(1, 720 * pace, 0 * pace, Motion.soft); rows.to(1, 620 * pace, 220 * pace, Motion.soft); }
    function leave() { rows.to(0, 180 * pace, 0 * pace, Motion.soft); gather.to(0, 280 * pace, 40 * pace, Motion.soft); goneAfter(340); }
    function rowIn(i) { return Math.max(0, Math.min(1, rows.value * 2.2 - i * 0.12)); }

    function part(i) { const v = rowIn(i); return [v, (1 - v) * side * 36, 0, 1]; }

    // ================================================================ Frame of dashes
    // tempo of the dashes: calm when idle, logarithmically faster with the rate
    function dashPace(rate) { return 14 + 26 * Math.log10(1 + rate / 2000); }
    property real offIn: 0
    property real offOut: 0
    FrameAnimation {
        running: !nd.calm                                   // without motion the dashes stand still
        onTriggered: {
            const boost = 1 + 7 * (1 - gather.value);                     // fast when entering and leaving
            nd.offIn -= frameTime * nd.dashPace(nd.live.down || 0) * boost;
            nd.offOut += frameTime * nd.dashPace(nd.live.up || 0) * boost;
        }
    }
    Shape {
        x: nd.ax - 14; y: nd.ay - 14; width: nd.aw + 28; height: nd.ah + 28
        preferredRendererType: Shape.CurveRenderer
        opacity: Math.min(1, gather.value * 1.5)
        // surface
        ShapePath {
            strokeWidth: -1
            fillColor: nd.bg
            PathRectangle { x: 14; y: 14; width: nd.aw; height: nd.ah; radius: nd.sq ? 0 : 18 }
        }
        // inside: receive
        ShapePath {
            strokeColor: nd.acc; strokeWidth: 2; fillColor: "transparent"
            capStyle: ShapePath.RoundCap
            strokeStyle: ShapePath.DashLine
            dashPattern: [3, 3 + 40 * (1 - gather.value)]
            dashOffset: nd.offIn
            PathRectangle { x: 14; y: 14; width: nd.aw; height: nd.ah; radius: nd.sq ? 0 : 18 }
        }
        // outside: send, the other way round
        ShapePath {
            strokeColor: nd.acc2; strokeWidth: 1.5; fillColor: "transparent"
            capStyle: ShapePath.RoundCap
            strokeStyle: ShapePath.DashLine
            dashPattern: [2, 6 + 50 * (1 - gather.value)]
            dashOffset: nd.offOut
            PathRectangle { x: 6; y: 6; width: nd.aw + 16; height: nd.ah + 16; radius: nd.sq ? 0 : 26 }
        }
    }
}
