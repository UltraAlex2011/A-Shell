pragma Singleton
// Bewegungskurven des Designs ("A-Shell Dashboard Themes"). Das Design
// beschreibt jede Feder als CSS linear() mit 40 bzw. 48 Stuetzstellen, also
// als stueckweise lineare Kurve. Genau so rechnet at() sie aus - exakt wie
// im Browser. Bewusst nicht Easing.BezierSpline: Qts Spline mit so vielen
// Teilstuecken beschaedigt den Speicher (zufaellige Abstuerze, im Pruefstand
// eindeutig nachgewiesen).
import Quickshell
import QtQuick

Singleton {
    // Zeitlupe nur fuer Pruefungen (A_SHELL_SLOWMO=0.1 -> zehnmal langsamer); sonst 1
    readonly property real slowmo: { const v = Number(Quickshell.env("A_SHELL_SLOWMO")); return v > 0 && v <= 1 ? v : 1; }
    // Mittlere Feder mit kleinem Ueberschwingen (Kopfzeile, Slots, Ziffern)
    readonly property var snap: ([0.000, 0.026, 0.086, 0.168, 0.267, 0.365, 0.462, 0.554, 0.642, 0.716, 0.781, 0.837, 0.885, 0.923, 0.952, 0.976, 0.994, 1.006, 1.015, 1.020, 1.023, 1.024, 1.024, 1.023, 1.021, 1.018, 1.016, 1.014, 1.011, 1.009, 1.007, 1.006, 1.004, 1.003, 1.002, 1.001, 1.001, 1.000, 1.000, 1.000])
    readonly property int snapMs: 376
    // Wachsen: deutliches Ueberschwingen (Island oeffnet, Panels kommen)
    readonly property var grow: ([0.000, 0.036, 0.121, 0.235, 0.362, 0.490, 0.611, 0.720, 0.813, 0.889, 0.951, 0.995, 1.027, 1.047, 1.058, 1.062, 1.061, 1.056, 1.050, 1.042, 1.034, 1.026, 1.019, 1.013, 1.008, 1.004, 1.001, 0.999, 0.997, 0.997, 0.996, 0.996, 0.996, 0.997, 0.997, 0.998, 0.998, 0.999, 0.999, 1.000])
    // Weich ohne Ueberschwingen (Schliessen, Nachziehen)
    readonly property var soft: ([0.000, 0.023, 0.078, 0.152, 0.230, 0.314, 0.396, 0.474, 0.543, 0.607, 0.665, 0.714, 0.759, 0.797, 0.830, 0.857, 0.881, 0.902, 0.918, 0.933, 0.945, 0.955, 0.963, 0.970, 0.975, 0.980, 0.984, 0.987, 0.989, 0.991, 0.993, 0.994, 0.995, 0.996, 0.997, 0.998, 0.998, 0.999, 0.999, 1.000])
    // Grosse Flaechen
    readonly property var big: ([0.000, 0.013, 0.049, 0.100, 0.162, 0.231, 0.303, 0.375, 0.446, 0.514, 0.579, 0.638, 0.693, 0.742, 0.787, 0.826, 0.860, 0.889, 0.915, 0.936, 0.954, 0.969, 0.981, 0.990, 0.998, 1.004, 1.008, 1.011, 1.013, 1.015, 1.015, 1.015, 1.015, 1.014, 1.013, 1.012, 1.011, 1.010, 1.009, 1.008, 1.007, 1.006, 1.005, 1.004, 1.004, 1.003, 1.002, 1.000])
    // Aufploppen (Karten, Kacheln)
    readonly property var pop: ([0.000, 0.030, 0.110, 0.223, 0.355, 0.493, 0.628, 0.753, 0.863, 0.955, 1.028, 1.082, 1.118, 1.139, 1.147, 1.145, 1.135, 1.119, 1.100, 1.080, 1.059, 1.041, 1.024, 1.010, 0.998, 0.990, 0.984, 0.980, 0.978, 0.978, 0.980, 0.982, 0.985, 0.988, 0.991, 0.993, 0.996, 0.998, 1.000, 1.001, 1.002, 1.003, 1.003, 1.003, 1.003, 1.003, 1.002, 1.000])
    // Gleichmaessig (CSS linear)
    readonly property var linear: [0, 1]
    // CSS ease-in-out = cubic-bezier(.42, 0, .58, 1), fein abgetastet
    readonly property var easeInOut: bezierSamples(0.42, 0, 0.58, 1, 64)

    // Wert der Kurve pts (gleichmaessig verteilte Stuetzstellen) bei p = 0..1
    function at(pts, p) {
        const n = pts.length - 1;
        if (p <= 0) return pts[0];
        if (p >= 1) return pts[n];
        const f = p * n, i = Math.floor(f);
        return pts[i] + (pts[i + 1] - pts[i]) * (f - i);
    }

    // Physikalische Feder 0 -> 1 (Masse, Steifigkeit, Daempfung wie hl.curve type = "spring"),
    // gleichmaessig ueber ihre Laufzeit abgetastet: { pts, ms } fuer Tween.to()
    function springSamples(stiffness, damping, mass) {
        const m = mass > 0 ? mass : 1, dt = 0.001, path = [];
        let x = 0, v = 0, t = 0;
        while (t < 3 && (Math.abs(1 - x) > 0.0005 || Math.abs(v) > 0.01)) {
            v += (-stiffness * (x - 1) - damping * v) / m * dt;
            x += v * dt;
            t += dt;
            path.push(x);
        }
        const n = 64, pts = [0];
        for (let k = 1; k < n; k++) pts.push(path[Math.round(k / n * (path.length - 1))]);
        pts.push(1);
        return { pts: pts, ms: Math.max(1, Math.round(t * 1000)) };
    }

    // cubic-bezier(x1, y1, x2, y2) als n+1 Stuetzstellen ueber x
    function bezierSamples(x1, y1, x2, y2, n) {
        const out = [];
        for (let k = 0; k <= n; k++) {
            const x = k / n;
            let u = x;
            for (let i = 0; i < 8; i++) {
                const bx = 3 * x1 * u * (1 - u) * (1 - u) + 3 * x2 * u * u * (1 - u) + u * u * u - x;
                const d = 3 * x1 * (1 - u) * (1 - 3 * u) + 3 * x2 * u * (2 - 3 * u) + 3 * u * u;
                if (Math.abs(d) < 1e-9) break;
                u = Math.max(0, Math.min(1, u - bx / d));
            }
            out.push(3 * y1 * u * (1 - u) * (1 - u) + 3 * y2 * u * u * (1 - u) + u * u * u);
        }
        return out;
    }
}
