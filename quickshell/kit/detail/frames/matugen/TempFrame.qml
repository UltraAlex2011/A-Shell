// Matugen · Temperature: a vertical Material 3 slider at the left edge, like a thermostat. The full track
// reaches up to the hottest spot, above it the pale remaining track; in between stands the handle with air on both sides.
// When opening the track grows from the bottom, and the handle springs to its value.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 28
    Tween { id: trackTw; value: 0 }
    Tween { id: bodyTw; value: 0 }
    Component.onCompleted: { bodyTw.to(1, 450 * pace, 0, Motion.soft); trackTw.to(1, 520 * pace, 80 * pace, Motion.big); }
    function leave() { trackTw.to(0, 200 * pace, 0, Motion.soft); bodyTw.to(0, 200 * pace, 80 * pace, Motion.soft); goneAfter(300); }
    // parts rise slightly upwards like the heat
    function part(i) { const v = stagger(bodyTw.value, i, 1.6, 0.2); return [v, 0, (1 - Motion.at(Motion.big, v)) * 12, 1]; }
    visible: bodyTw.value > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: bodyTw.value
    }

    // value: 20 to 100 °C; the handle springs (pop) only after the track
    readonly property real heat: Math.max(0, Math.min(1, ((live.temp || 20) - 20) / 80))
    Tween { id: knobTw; value: 0 }
    Timer { id: knobGo; interval: 320 * g.pace; onTriggered: knobTw.to(g.heat, 640 * g.pace, 0, Motion.pop) }
    Component.onDestruction: knobGo.stop()
    Connections { target: g; function onHeatChanged() { if (!knobGo.running && trackTw.value > 0.99) knobTw.to(g.heat, 600 * g.pace, 0, Motion.soft); } }
    Item {
        id: slider
        readonly property real full: g.ah - 80
        readonly property real kv: knobTw.value
        x: g.ax - 30; width: 16
        y: g.ay + 40 + full * (1 - trackTw.value); height: full * trackTw.value
        opacity: Math.min(1, trackTw.value * 3)
        Component.onCompleted: knobGo.start()
        // handle position from the bottom, with 6 px of air above and below
        readonly property real hy: height - kv * height
        Rectangle {                                   // active track (bottom)
            x: 0; y: Math.min(slider.height, slider.hy + 8); width: 16
            height: Math.max(0, slider.height - y); radius: sq ? 0 : 8; antialiasing: true
            color: g.acc
        }
        Rectangle {                                   // remaining track (top)
            x: 0; y: 0; width: 16; height: Math.max(0, slider.hy - 8); radius: sq ? 0 : 8; antialiasing: true
            color: g.alpha(g.acc, 0.22)
        }
        Rectangle {                                   // Griff: liegender Balken
            x: -6; y: slider.hy - 2; width: 28; height: 4; radius: 2; antialiasing: true
            color: g.acc
            opacity: Math.min(1, slider.kv * 6 + (g.heat < 0.02 ? 1 : 0))
        }
    }
}
