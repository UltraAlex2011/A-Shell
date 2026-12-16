// Pulsieren wie CSS "animation: … .9s ease-in-out infinite alternate"
// (ci-urg im Design): value laeuft von 'from' nach 'to' und zurueck.
// Kurve ueber Motion.at statt Qt-Spline (siehe Motion.qml).
import QtQuick
import qs.motion

Item {
    id: pl
    visible: false
    property bool running: false
    property int ms: 900
    property real from: 0.72
    property real to: 1.18
    property real _p: 0
    readonly property real value: running ? from + (to - from) * Motion.at(Motion.easeInOut, _p < 0.5 ? _p * 2 : 2 - _p * 2) : 1

    NumberAnimation on _p {
        running: pl.running
        from: 0; to: 1
        duration: pl.ms * 2
        loops: Animation.Infinite
    }
}
