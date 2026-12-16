// Gothic: Rauchglas - Rauchschlieren verziehen das Bild, Farben gedaempft.
vec2 themeWarp(vec2 p, vec2 c, vec2 h, float L, float t) {
    float s = fbm(vec2(p.x / 70.0, p.y / 50.0 + t * 0.12));
    return vec2(s - 0.5, (s - 0.5) * 0.4) * 6.0;
}
vec2 themeSnap(vec2 p) { return p; }
vec3 themeGrade(vec3 g) { float y = dot(g, vec3(0.3, 0.59, 0.11)); return mix(vec3(y), g, 0.55) * vec3(1.05, 0.92, 0.92); }
// Muster: Adern - feine blutrote Adern ziehen durch das Rauchglas und pochen langsam wie ein Herzschlag
vec3 themePattern(vec2 p, vec2 c, vec2 h, float t) {
    float r = 1.0 - abs(fbm(p / 55.0 + vec2(t * 0.02, 0.0)) * 2.0 - 1.0);
    float v = smoothstep(0.90, 0.90 + max(fwidth(r) * 1.5, 1e-3), r);
    float beat = 0.55 + 0.45 * pow(abs(sin(t * 1.1)), 12.0);
    return uAcc2.rgb * v * beat * 0.30;
}
