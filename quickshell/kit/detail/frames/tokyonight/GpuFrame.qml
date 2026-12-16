// Tokyo Night · GPU: a graphics card with slot bracket and contact fingers. A scan line moves from top to bottom
// and reveals card and content; when leaving it moves back.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: gd
    // ---- Bewegung
    Tween { id: scan; value: 0 }
    Component.onCompleted: scan.to(1, 640 * pace, 0 * pace, Motion.soft)
    function leave() { scan.to(0, 300 * pace, 0 * pace, Motion.soft); goneAfter(320); }
    readonly property real scanY: ay - 10 + (ah + 30) * scan.value

    function part(i) { return [1, 0, 0, 1]; }
    // the content is only visible down to the scan line
    slot.clip: true
    slot.height: Math.max(0, scanY)
    visible: scan.value > 0.005

    Item {
        width: parent.width; height: Math.max(0, gd.scanY)
        clip: true
        Canvas {
            x: gd.ax - 30; y: gd.ay - 10; width: gd.aw + 40; height: gd.ah + 28
            antialiasing: true
            Component.onCompleted: requestPaint()
            onPaint: {
                const c = getContext("2d"), w = gd.aw, h = gd.ah, r = gd.sq ? 0 : 14, cut = gd.sq ? 0 : 34;
                c.reset();
                c.translate(30, 10);
                const body = () => {
                    c.beginPath();
                    c.moveTo(r, 0); c.lineTo(w - r, 0); c.arcTo(w, 0, w, r, r);
                    c.lineTo(w, h - cut); c.lineTo(w - cut, h);
                    // connector: a piece of the bottom edge sticks out
                    c.lineTo(w * 0.62, h); c.lineTo(w * 0.62, h + 10); c.lineTo(w * 0.18, h + 10); c.lineTo(w * 0.18, h);
                    c.lineTo(r, h); c.arcTo(0, h, 0, h - r, r); c.lineTo(0, r); c.arcTo(0, 0, r, 0, r);
                    c.closePath();
                };
                body(); c.fillStyle = gd.bg; c.fill();
                c.lineWidth = 1.5; c.strokeStyle = gd.line; body(); c.stroke();
                // slot bracket: narrow strip on the far left with two vents
                c.fillStyle = Qt.rgba(gd.line.r, gd.line.g, gd.line.b, 0.9);
                c.fillRect(-22, 8, 12, h - 16);
                c.fillStyle = gd.bg;
                for (let i = 0; i < 2; i++) c.fillRect(-18, h * (0.2 + i * 0.32), 4, h * 0.24);
                // Kontaktfinger
                c.fillStyle = Qt.rgba(gd.acc.r, gd.acc.g, gd.acc.b, 0.35);
                for (let x = w * 0.18 + 10; x < w * 0.62 - 10; x += 12) c.fillRect(x, h + 2, 6, 7);
            }
        }
    }
    // the scan line itself: accent with a soft light fringe, fades at the end of the travel
    Rectangle {
        z: 2
        x: gd.ax - 30; width: gd.aw + 40; y: gd.scanY - height / 2; height: 26
        visible: opacity > 0.01
        opacity: Math.sin(Math.PI * scan.value)
        gradient: Gradient {
            GradientStop { position: 0.0; color: "transparent" }
            GradientStop { position: 0.5; color: Qt.rgba(gd.acc.r, gd.acc.g, gd.acc.b, 0.22) }
            GradientStop { position: 1.0; color: "transparent" }
        }
        Rectangle { anchors.verticalCenter: parent.verticalCenter; width: parent.width; height: 1.5; color: gd.acc }
    }
}
