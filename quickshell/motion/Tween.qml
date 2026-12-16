// Ein Wert mit Design-Feder - der Ersatz fuer Behavior + CSS-Transition.
//   Tween { id: t; follow: ziel }            folgt dem Ziel wie ein Behavior
//                                              (ms, delay, curve einstellbar)
//   t.to(ziel, ms, verzoegerung, Motion.grow)  Feder abhaengig vom Zustand
// Unterbrochen startet die Feder vom aktuellen Wert neu, wie im Browser.
// Die Kurve rechnet Motion.at() selbst aus (stueckweise linear, exakt wie CSS
// linear()); Qt bewegt nur den Fortschritt 0..1 gleichmaessig. Keine Qt-Kurven
// (Easing.BezierSpline beschaedigt den Speicher), kein Behavior.
import QtQuick
import qs.motion

Item {
    id: tw
    visible: false
    property real value: 0
    property real target: 0
    property real follow: NaN
    property int ms: Motion.snapMs
    property int delay: 0
    property var curve: Motion.snap
    readonly property bool moving: anim.running    // fuer Effekte, die nur waehrend der Bewegung rechnen sollen

    property real _from: 0
    property real _to: 0
    property var _pts: Motion.snap
    property real _p: 1
    property bool _ready: false
    on_PChanged: value = _from + (_to - _from) * Motion.at(_pts, _p)

    function to(v, m, d, c) {
        anim.stop();
        target = v;
        if (m <= 0 && d <= 0) { value = v; return; }
        _from = value; _to = v; _pts = c;
        pause.duration = Math.max(0, d);
        num.duration = Math.max(1, m);
        _p = 0;
        anim.start();
    }
    // sofort, ohne Feder (Anfangswerte)
    function jump(v) { anim.stop(); target = v; _from = v; _to = v; value = v; }

    onFollowChanged: {
        if (isNaN(follow)) return;
        if (!_ready) jump(follow);
        else if (follow !== target) to(follow, ms, delay, curve);
    }
    Component.onCompleted: { if (!isNaN(follow)) jump(follow); _ready = true; }

    SequentialAnimation {
        id: anim
        PauseAnimation { id: pause; duration: 0 }
        NumberAnimation { id: num; target: tw; property: "_p"; from: 0; to: 1 }
    }
}
