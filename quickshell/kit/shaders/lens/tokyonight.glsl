// Tokyo Night: Neonglas - schraeg wogende Brechung, kuehl gefaerbt.
vec2 themeWarp(vec2 p, vec2 c, vec2 h, float L, float t) {
    float s = (p.x * 0.8 + p.y * 1.6) / 90.0 - t * 0.12;
    return vec2(sin(s * 6.2832), cos(s * 3.1416)) * 1.6;
}
vec2 themeSnap(vec2 p) { return p; }
vec3 themeGrade(vec3 g) { return g * vec3(0.92, 0.97, 1.08); }
// Muster: Datenstroeme - duenne Neonlinien laufen zeilenweise in eigenem Tempo, ab und zu springt eine Zeile
vec3 themePattern(vec2 p, vec2 c, vec2 h, float t) {
    float row = floor(p.y / 5.0), r = hash(vec2(row, 3.0));
    float y = fract(p.y / 5.0) * 5.0 - 2.5;
    float jump = step(0.94, hash(vec2(row, floor(t * 1.7)))) * 40.0;
    float x = p.x / (40.0 + r * 90.0) + t * (0.15 + r * 0.6) * (r > 0.5 ? 1.0 : -1.0) + jump / 100.0;
    float seg = step(fract(x + r * 7.0), 0.18 + 0.3 * hash(vec2(row, 9.0)));
    vec3 cl = mix(uAcc.rgb, uAcc2.rgb, step(0.5, hash(vec2(row, 5.0))));
    return cl * seg * lineAt(y, 1.0) * step(0.35, r) * 0.30;
}
