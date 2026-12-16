// A panel below the header (ci-pnl in the design): slides out of the
// header, becomes sharp and opaque; goes back faster when closing.
import QtQuick
import QtQuick.Effects
import qs.motion

Item {
    id: panel
    required property Item view
    required property string key
    default property alias content: box.data

    readonly property bool on: view.mode === key
    readonly property var size: view.pn[key]

    anchors.horizontalCenter: parent.horizontalCenter
    width: pn1.value
    height: size[1]
    Tween { id: pn1; follow: size[0] }

    // Tween instead of Behavior: curve and delay depend on open/close
    Tween { id: tLift; value: -16 }
    Tween { id: tSc; value: 0.94 }
    Tween { id: tBlur; value: 9 }
    Tween { id: tFade; value: 0 }
    readonly property real lift: tLift.value
    readonly property real sc: tSc.value
    readonly property real blur: tBlur.value
    readonly property real fade: tFade.value
    onOnChanged: {
        tLift.to(on ? 0 : -16, on ? 640 : 240, on ? 80 : 0, on ? Motion.grow : Motion.soft);
        tSc.to(on ? 1 : 0.94, on ? 640 : 240, on ? 80 : 0, on ? Motion.grow : Motion.soft);
        tBlur.to(on ? 0 : 9, on ? 380 : 180, on ? 80 : 0, on ? Motion.soft : Motion.linear);
        tFade.to(on ? 1 : 0, on ? 230 : 120, on ? 100 : 0, Motion.linear);
        if (on) { hideT.stop(); shown = true; } else hideT.restart();
    }

    // visibility: hidden only after 240 ms
    property bool shown: false
    Timer { id: hideT; interval: 240; onTriggered: panel.shown = false }
    visible: shown

    Item {
        id: box
        width: panel.width
        height: panel.height
        opacity: panel.fade
        transform: [
            Scale { origin.x: panel.width / 2; origin.y: 0; xScale: panel.sc; yScale: panel.sc },
            Translate { y: panel.lift }
        ]
        layer.enabled: panel.blur > 0.05
        layer.effect: MultiEffect {
            blurEnabled: true
            blurMax: 32
            blur: Math.min(1, panel.blur / 9 * 0.85)
        }
    }
}
