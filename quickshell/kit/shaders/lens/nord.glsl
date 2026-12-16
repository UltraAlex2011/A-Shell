// Nord: Eisglas - Kristallgrate brechen das Bild, kalt und leicht entsaettigt.
float ice(vec2 p) { return 1.0 - abs(fbm(p / 22.0) * 2.0 - 1.0); }
vec2 themeWarp(vec2 p, vec2 c, vec2 h, float L, float t) {
    float a = ice(p), b = ice(p + vec2(3.0, 0.0)), cc = ice(p + vec2(0.0, 3.0));
    return vec2(b - a, cc - a) * 14.0 * (0.35 + L);
}
vec2 themeSnap(vec2 p) { return p; }
vec3 themeGrade(vec3 g) { float y = dot(g, vec3(0.3, 0.59, 0.11)); return mix(vec3(y), g, 0.7) * vec3(0.94, 1.0, 1.08); }
// Muster: Polarlicht-Faeden - senkrechte Faeden wehen wie ein Vorhang, ihr Licht wandert sie entlang
vec3 themePattern(vec2 p, vec2 c, vec2 h, float t) {
    float x = p.x + 14.0 * sin(p.y / 16.0 + t * 0.7 + p.x / 90.0) + 6.0 * sin(t * 0.4 + p.x / 37.0);
    float id = floor(x / 18.0);
    float l = lineAt(fract(x / 18.0) * 18.0 - 9.0, 1.0);
    float glow = 0.35 + 0.65 * smoothstep(0.3, 0.9, noise(vec2(id * 3.1, p.y / 30.0 - t * 0.8)));
    return mix(uAcc.rgb, uHi.rgb, hash(vec2(id, 1.0)) * 0.6) * l * glow * 0.22;
}
