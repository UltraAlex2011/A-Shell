// Horizontal gradient with hard stops (CSS linear-gradient(90deg, a 0 50%, b 50%)).
// spec = [[color, from, to], ...], at most 6 sections (Catppuccin).
// Fixed, declared stops instead of Qt.createQmlObject: objects created at runtime
// are cleaned up by the garbage collector in Qt 6.11 in the middle of use.
import QtQuick

Gradient {
    id: grad
    property var spec: []
    orientation: Gradient.Horizontal

    // section i: color and limits; missing sections repeat the last one
    function seg(i) { const s = spec || []; return s.length ? s[Math.min(i, s.length - 1)] : ["transparent", 0, 1]; }
    function from(i) { const a = seg(i)[1]; return Math.min(1, a + (a > 0 ? 0.0001 : 0)); }

    GradientStop { position: grad.from(0); color: grad.seg(0)[0] }
    GradientStop { position: grad.seg(0)[2]; color: grad.seg(0)[0] }
    GradientStop { position: grad.from(1); color: grad.seg(1)[0] }
    GradientStop { position: grad.seg(1)[2]; color: grad.seg(1)[0] }
    GradientStop { position: grad.from(2); color: grad.seg(2)[0] }
    GradientStop { position: grad.seg(2)[2]; color: grad.seg(2)[0] }
    GradientStop { position: grad.from(3); color: grad.seg(3)[0] }
    GradientStop { position: grad.seg(3)[2]; color: grad.seg(3)[0] }
    GradientStop { position: grad.from(4); color: grad.seg(4)[0] }
    GradientStop { position: grad.seg(4)[2]; color: grad.seg(4)[0] }
    GradientStop { position: grad.from(5); color: grad.seg(5)[0] }
    GradientStop { position: grad.seg(5)[2]; color: grad.seg(5)[0] }
}
