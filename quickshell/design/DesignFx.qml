// A shader of the design (FXGL: FX_BG below the tiles, FX_FX above) as a ShaderEffect.
// Uniforms as in the design (uR resolution, uT time, uK strength, uM pointer, uB base color,
// uD/uPh/uX system values 0..1). DesignScene sets the values.
// Matugen: the shader's color constants are uniforms uC0..uC11 (base colors in <shader>.pal.json,
// design/compiler/livecolors.py) and follow the wallpaper colors here (theme/Pal.qml).
import QtQuick
import Quickshell.Io
import qs.theme

ShaderEffect {
    id: fx
    property url maskSource: ""
    property vector2d uR: Qt.vector2d(width, height)
    property real uT: 0
    property real uK: 1
    property vector4d uM: Qt.vector4d(-9999, -9999, 0, 0)
    property vector3d uB: Qt.vector3d(5 / 255, 6 / 255, 12 / 255)
    property real uWk: -1
    property vector3d uZ: Qt.vector3d(0, 0, 0)
    property vector2d uZw: Qt.vector2d(-9999, -9999)
    property real uTd: 0
    property var vals: null   // { d: [14], ph: [14], x: [48] }
    function v4(a, i) { return a ? Qt.vector4d(a[i] || 0, a[i + 1] || 0, a[i + 2] || 0, a[i + 3] || 0) : Qt.vector4d(0, 0, 0, 0); }
    property vector4d uD0: v4(vals && vals.d, 0)
    property vector4d uD1: v4(vals && vals.d, 4)
    property vector4d uD2: v4(vals && vals.d, 8)
    property vector4d uD3: v4(vals && vals.d, 12)
    property vector4d uPh0: v4(vals && vals.ph, 0)
    property vector4d uPh1: v4(vals && vals.ph, 4)
    property vector4d uPh2: v4(vals && vals.ph, 8)
    property vector4d uPh3: v4(vals && vals.ph, 12)
    property vector4d uX0: v4(vals && vals.x, 0)
    property vector4d uX1: v4(vals && vals.x, 4)
    property vector4d uX2: v4(vals && vals.x, 8)
    property vector4d uX3: v4(vals && vals.x, 12)
    property vector4d uX4: v4(vals && vals.x, 16)
    property vector4d uX5: v4(vals && vals.x, 20)
    property vector4d uX6: v4(vals && vals.x, 24)
    property vector4d uX7: v4(vals && vals.x, 28)
    property vector4d uX8: v4(vals && vals.x, 32)
    property vector4d uX9: v4(vals && vals.x, 36)
    property vector4d uX10: v4(vals && vals.x, 40)
    property vector4d uX11: v4(vals && vals.x, 44)
    FileView {
        id: palFile
        path: { const u = String(fx.fragmentShader); return u.indexOf("/matugen/") >= 0 ? decodeURIComponent(u.replace(/^file:\/\//, "")).replace(/\.frag\.qsb$/, ".pal.json") : ""; }
        blockLoading: true
        printErrors: false
    }
    readonly property var palCols: {
        if (!palFile.path) return [];
        let base = [];
        try { base = JSON.parse(palFile.text() || "[]"); } catch (e) {}
        return base.map(h => { const c = Qt.color(Pal.c(h)); return Qt.vector3d(c.r, c.g, c.b); });
    }
    function pc(i) { return palCols[i] || Qt.vector3d(0, 0, 0); }
    property vector3d uC0: pc(0)
    property vector3d uC1: pc(1)
    property vector3d uC2: pc(2)
    property vector3d uC3: pc(3)
    property vector3d uC4: pc(4)
    property vector3d uC5: pc(5)
    property vector3d uC6: pc(6)
    property vector3d uC7: pc(7)
    property vector3d uC8: pc(8)
    property vector3d uC9: pc(9)
    property vector3d uC10: pc(10)
    property vector3d uC11: pc(11)
    property var mask: Image {
        source: fx.maskSource
        visible: false
        smooth: true
    }
    blending: true
}
