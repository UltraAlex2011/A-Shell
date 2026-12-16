// Glas der A-Shell (Island, Panels, Dashboard, Power-Menue) als physikalisches Modell einer dicken Glasscheibe mit
// gerundeter Kante: Brechung nach Snellius (n = 1,5) des echten Hintergrunds (Wallpaper und Fenster, kit/Backdrop),
// Dispersion (je Farbkanal eigener Brechungsindex), Fresnel-Spiegelung, Glanzlichter (Licht oben links, Gegenlicht,
// Zeiger), Absorption nach Glasdicke, leichter Frost. Ueber der Flaeche ein gleichmaessiger Ton fuer die Lesbarkeit.
// Kante: eine geglaettete Haarlinie. Jedes Theme bringt Glasart und ein sichtbares Muster mit (<theme>.glsl:
// themeWarp, themeSnap, themeGrade, themePattern). bauen.py setzt common + Theme + main zusammen.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;      // Flaeche samt Rand (px)
    float uPad;      // Rand rundum (px): Platz fuer Schultern und Schatten
    float uT;        // Sekunden
    vec4 uRad;       // Eckradien: oben links, oben rechts, unten rechts, unten links
    vec2 uScreen;    // Bildschirm (px)
    vec2 uPos;       // linke obere Ecke dieser Flaeche (samt Rand) auf dem Bildschirm (px)
    float uGlass;    // 1 Glas, 0 deckend schwarz
    float uTint;
    float uRefr;
    float uFrost;
    float uDisp;
    float uShadow;
    float uOpen;     // 0..1 Brechung setzt beim Oeffnen ein
    vec4 uMouse;     // x, y (px in der Flaeche), Zeigen 0..1, Druck 0..1
    vec4 uRipple;    // x, y, Alter (s), Staerke
    float uVel;      // 0..1 Tempo der Formaenderung
    float uFx;       // 0 aus .. 1 voll
    float uPat;      // Staerke des Theme-Musters
    float uShine;    // Staerke von Glanzlicht und Spiegelung
    float uLineK;    // 1 = Haarlinie als Kante (nur schwarz)
    float uEarW;     // Schultern der angedockten Island: Breite (0 = keine)
    float uEarH;     //                                   Hoehe
    float uOpenTop;  // 1 = oben an der Bildschirmkante angedockt (oben keine Kante)
    vec4 uBase;      // Grundton des Themes (dunkel)
    vec4 uLine;
    vec4 uAcc;
    vec4 uAcc2;
    vec4 uHi;
};
layout(binding = 1) uniform sampler2D uSrc;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
    return v;
}
// Abstand zum Rechteck mit vier eigenen Eckradien (negativ innen), c relativ zur Mitte, y nach unten
float sdShape(vec2 c, vec2 h) {
    float r = c.x > 0.0 ? (c.y > 0.0 ? uRad.z : uRad.y) : (c.y > 0.0 ? uRad.w : uRad.x);
    r = min(r, min(h.x, h.y));
    vec2 q = abs(c) - h + vec2(r);
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
// Geglaettete Linie der Breite w (px) bei v = 0, v in px
float lineAt(float v, float w) { float f = max(fwidth(v), 1e-4); return 1.0 - smoothstep(w * 0.5, w * 0.5 + f, abs(v)); }
