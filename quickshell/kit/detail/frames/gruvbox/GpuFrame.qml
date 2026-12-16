// Gruvbox · GPU: an oscilloscope. When switching on, a bright line first runs across the picture tube, then
// the picture opens upwards and downwards; when switching off it collapses to a line and a dot.
// At the bottom runs the trace: its height is the utilization, its density the memory usage. The wave is drawn
// once per measurement and only shifted, not recomputed.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 22
    Tween { id: beamTw; value: 0 }       // the line grows in width
    Tween { id: openTw; value: 0 }       // the picture opens
    Component.onCompleted: { beamTw.to(1, 240 * pace, 0, Motion.soft); openTw.to(1, 460 * pace, 200 * pace, Motion.snap); }
    function leave() { openTw.to(0, 200 * pace, 0, Motion.soft); beamTw.to(0, 140 * pace, 180 * pace, Motion.soft); goneAfter(340); }
    // afterglow: the content appears with the picture, a bit brighter than at the end, and fades
    function part(i) { const v = Math.max(0, Math.min(1, openTw.value * 1.3 - 0.2)); return [v, 0, 0, 1]; }

    readonly property real beam: beamTw.value
    readonly property real open_: Math.max(0, openTw.value)
    readonly property real cy: ay + ah / 2
    readonly property real sw: aw * beam                               // width of the picture
    readonly property real sh: Math.max(2, (ah + 24) * open_)          // height of the picture
    visible: beam > 0.003
    slot.clip: true
    slot.x: ax + (aw - sw) / 2; slot.width: sw
    slot.y: cy - sh / 2; slot.height: sh

    // housing: thick rim around the tube, appears with the picture
    Rectangle {
        x: g.ax - 14; y: g.ay - 26; width: g.aw + 28; height: g.ah + 52
        radius: g.r + 12; antialiasing: true
        color: "transparent"
        border.width: 6; border.color: g.alpha(g.line, 0.85)
        opacity: g.open_
    }
    // Bildroehre
    Rectangle {
        x: g.ax + (g.aw - g.sw) / 2; width: g.sw
        y: g.cy - g.sh / 2; height: g.sh
        radius: Math.min(g.r, g.sh / 2); antialiasing: true
        color: g.bg
    }
    // scale ticks at the edge of the tube (grid only hinted, never as an area)
    Canvas {
        x: g.ax; y: g.ay - 12; width: g.aw; height: g.ah + 24
        antialiasing: true
        opacity: g.open_ * 0.9
        onWidthChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), w = width, h = height;
            c.reset(); c.strokeStyle = g.line; c.lineWidth = 1;
            for (let i = 1; i < 20; i++) {
                const x = Math.round(w * i / 20) + 0.5, l = i % 5 ? 5 : 10;
                c.beginPath(); c.moveTo(x, 0); c.lineTo(x, l); c.moveTo(x, h); c.lineTo(x, h - l); c.stroke();
            }
            for (let i = 1; i < 8; i++) {
                const y = Math.round(h * i / 8) + 0.5, l = i % 4 ? 5 : 10;
                c.beginPath(); c.moveTo(0, y); c.lineTo(l, y); c.moveTo(w, y); c.lineTo(w - l, y); c.stroke();
            }
        }
    }
    // trace: one period wider than the tube, gets shifted
    Item {
        x: g.ax + 20; y: g.ay + g.ah - 30; width: g.aw - 40; height: 40
        clip: true
        opacity: g.open_
        readonly property real amp: 3 + 15 * ampTw.value
        readonly property real wl: 140 - 90 * memTw.value
        Tween { id: ampTw; follow: Math.max(0, Math.min(1, g.live.util || 0)); ms: 600; curve: Motion.soft }
        Tween { id: memTw; follow: Math.max(0, Math.min(1, g.live.mem || 0)); ms: 600; curve: Motion.soft }
        Canvas {
            id: wave
            readonly property real amp: parent.amp
            readonly property real wl: parent.wl
            width: parent.width + 200; height: 40
            x: -((g.phase * 60) % wl)
            antialiasing: true
            onAmpChanged: requestPaint()
            onWlChanged: requestPaint()
            onPaint: {
                const c = getContext("2d"), w = width, m = 20;
                c.reset();
                c.strokeStyle = g.acc2; c.lineWidth = 1.6; c.lineJoin = "round";
                c.beginPath();
                for (let x = 0; x <= w; x += 3) { const y = m - amp * Math.sin(x / wl * Math.PI * 2); if (x === 0) c.moveTo(x, y); else c.lineTo(x, y); }
                c.stroke();
            }
        }
    }
    property real phase: 0
    FrameAnimation { running: !g.calm && g.open_ > 0.5; onTriggered: g.phase += frameTime }

    // the line before opening and when switching off: bright, with a soft fringe
    Rectangle {
        z: 2
        x: g.ax + (g.aw - g.sw) / 2; width: g.sw
        y: g.cy - height / 2; height: 18
        visible: opacity > 0.01
        opacity: g.beam * (1 - g.open_)
        gradient: Gradient {
            GradientStop { position: 0.0; color: "transparent" }
            GradientStop { position: 0.5; color: g.alpha(g.acc2, 0.35) }
            GradientStop { position: 1.0; color: "transparent" }
        }
        Rectangle { anchors.verticalCenter: parent.verticalCenter; width: parent.width; height: 2; radius: 1; color: g.hi }
    }
}
