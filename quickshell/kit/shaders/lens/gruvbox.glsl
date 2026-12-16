// Gruvbox: Hitzeglas - aufsteigendes Flimmern bricht das Bild, warm gefaerbt.
vec2 themeWarp(vec2 p, vec2 c, vec2 h, float L, float t) {
    vec2 q = vec2(p.x / 38.0, p.y / 26.0 + t * 0.55);
    return vec2(noise(q) - 0.5, noise(q + vec2(7.3, 2.1)) - 0.5) * 3.2;
}
vec2 themeSnap(vec2 p) { return p; }
vec3 themeGrade(vec3 g) { float y = dot(g, vec3(0.3, 0.59, 0.11)); return mix(vec3(y), g, 0.85) * vec3(1.06, 1.0, 0.88); }
// Muster: Hoehenlinien warmer Luft - Isolinien steigen langsam durch die Flaeche
vec3 themePattern(vec2 p, vec2 c, vec2 h, float t) {
    float n = fbm(p / 70.0 + vec2(0.0, t * 0.12)) * 9.0;
    float l = lineAt((fract(n) - 0.5) / max(fwidth(n), 1e-4), 1.1);
    return mix(uAcc.rgb, uAcc2.rgb, fract(floor(n) * 0.37)) * l * 0.20;
}
