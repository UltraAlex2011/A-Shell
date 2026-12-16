// Nothing: Riffelglas - senkrechte Rippen als kleine Linsen, Bild ohne Farbe.
vec2 themeWarp(vec2 p, vec2 c, vec2 h, float L, float t) {
    float f = fract(p.x / 9.0) - 0.5;
    return vec2(-f * 2.0 * 6.0, 0.0);
}
vec2 themeSnap(vec2 p) { return p; }
vec3 themeGrade(vec3 g) { return vec3(dot(g, vec3(0.3, 0.59, 0.11))); }
// Muster: Abtaster - eine einzelne weisse Linie faehrt langsam quer durch, die Rippen des Glases blitzen auf
vec3 themePattern(vec2 p, vec2 c, vec2 h, float t) {
    float sx = (fract(t * 0.07) * 1.2 - 0.1) * (2.0 * h.x) + uPad;
    float line = lineAt(p.x - sx, 1.0);
    float rib = lineAt(fract(p.x / 9.0) * 9.0 - 3.0, 1.0) * step(abs(p.x - sx), 40.0) * (1.0 - abs(p.x - sx) / 40.0);
    return vec3(1.0) * (line * 0.45 + rib * 0.12);
}
