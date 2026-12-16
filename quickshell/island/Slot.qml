// A workspace slot in the header: small pill (look from IT.slot).
import QtQuick
import qs.motion
import "IslandThemes.js" as IT

Item {
    id: slot
    required property Item view
    required property int n
    required property var ws
    required property var l          // { on, act, x, wd }

    readonly property var t: view.t
    readonly property var s: IT.slot(view.themeId, ws, l.act)
    readonly property real ht: l.on ? (l.act ? t.ws.ah : t.ws.sh) : 0

    x: sl1.value
    y: sl2.value
    width: sl3.value
    height: sl4.value
    visible: l.on
    Tween { id: sl1; follow: l.x; ms: slot.view.wsMs }
    Tween { id: sl2; follow: view.cy + view.dy - ht / 2; ms: slot.view.wsMs }
    Tween { id: sl3; follow: l.wd; ms: slot.view.wsMs }
    Tween { id: sl4; follow: ht; ms: slot.view.wsMs }

    // Dringend: pulsiert (ci-urg)
    Pulse { id: pulse; running: !!slot.s.pulse && !slot.view.covered }
    scale: pulse.value

    // pill: filled when occupied, a fine ring when empty (IT.slot)
    CssBox {
        anchors.fill: parent
        fill: slot.s.bg
        r: slot.s.r
        inset: slot.s.inset
        insetC: slot.s.insetC
        colorMs: 240
    }
}
