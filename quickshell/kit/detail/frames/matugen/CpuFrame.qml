// Matugen · CPU: a wavy progress line as in Material 3 above the top edge. The active part shows the
// total load; it waves, and the more the CPU computes, the faster and higher the waves run. Behind it lies
// the calm track up to the end point. The wave is drawn once and only shifted, never recomputed.
import QtQuick
import QtQuick.Shapes
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 28
    Tween { id: lineTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 450 * pace, 0, Motion.soft); lineTw.to(1, 800 * pace, 150 * pace, Motion.big); }
    function leave() { lineTw.to(0, 200 * pace, 0, Motion.soft); bodyTw.to(0, 200 * pace, 80 * pace, Motion.soft); goneAfter(300); }
    // Material: emphasized deceleration, a short way from below
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.2); return [v, 0, (1 - Motion.at(Motion.big, v)) * 14, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
    }

    readonly property real wl: 28
    readonly property real len: aw - 2 * r
    Tween { id: loadTw; follow: Math.max(0.02, Math.min(1, g.live.load || 0)); ms: 600; curve: Motion.soft }
    readonly property real prog: loadTw.value * lineTw.value
    property real phase: 0
    FrameAnimation { running: !g.calm && lineTw.value > 0.99; onTriggered: g.phase = (g.phase + frameTime * (14 + 60 * loadTw.value)) % g.wl }

    Item {
        x: g.ax + g.r; y: g.ay - 26
        width: g.len; height: 14
        opacity: Math.min(1, lineTw.value * 3)
        // active part: wave, clipped to the load
        Item {
            width: g.len * g.prog; height: parent.height
            clip: true
            Shape {
                x: -g.phase; width: g.len + g.wl; height: 14
                scale: 1; transformOrigin: Item.Left
                preferredRendererType: Shape.CurveRenderer
                ShapePath {
                    strokeColor: g.acc; strokeWidth: 4; fillColor: "transparent"; capStyle: ShapePath.RoundCap
                    PathPolyline {
                        path: {
                            const pts = [], n = Math.ceil((g.len + g.wl) / 2);
                            for (let i = 0; i <= n; i++) pts.push(Qt.point(i * 2, 7 + 3.5 * Math.sin(i * 2 / g.wl * 2 * Math.PI)));
                            return pts;
                        }
                    }
                }
            }
        }
        // calm track: starts with a gap after the wave
        Rectangle {
            x: g.len * g.prog + 8; y: 5; height: 4; radius: 2; antialiasing: true
            width: Math.max(0, g.len - x - 10)
            color: g.alpha(g.acc, 0.28)
        }
        // Endpunkt
        Rectangle { x: g.len - 4; y: 5; width: 4; height: 4; radius: 2; antialiasing: true; color: g.acc }
    }
}
