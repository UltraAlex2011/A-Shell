// Matugen: Seifenhautglas - wogende Schichtdicke verzieht das Bild.
vec2 themeWarp(vec2 p, vec2 c, vec2 h, float L, float t) {
    float th = fbm(p / 140.0 + vec2(t * 0.03, -t * 0.02));
    return vec2(cos(th * 6.2832), sin(th * 6.2832)) * 2.5;
}
vec2 themeSnap(vec2 p) { return p; }
vec3 themeGrade(vec3 g) { return g; }
// Muster: Moire - zwei Ringfelder um wandernde Mittelpunkte ueberlagern sich zu ruhigen Interferenzbaendern
vec3 themePattern(vec2 p, vec2 c, vec2 h, float t) {
    vec2 a = vec2(sin(t * 0.13), cos(t * 0.11)) * h * 0.8, b = vec2(cos(t * 0.09), sin(t * 0.07)) * h * 0.8;
    float r1 = length(c - a) / 7.0, r2 = length(c - b) / 7.0;
    float m = abs(step(0.5, fract(r1)) - step(0.5, fract(r2)));
    float l = lineAt((fract(r1) - 0.5) / max(fwidth(r1), 1e-4), 1.0);
    return mix(uAcc.rgb, uAcc2.rgb, m) * (m * 0.05 + l * 0.12);
}
