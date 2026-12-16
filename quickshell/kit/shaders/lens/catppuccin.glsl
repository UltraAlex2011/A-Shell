// Catppuccin: Fluessigglas - das Bild dahinter treibt in weichen Wirbeln.
vec2 flow(vec2 p, float t) {
    vec2 q = p / 120.0;
    vec2 w = vec2(fbm(q + vec2(0.0, t * 0.05)), fbm(q + vec2(5.2, 1.3 - t * 0.04)));
    return w;
}
vec2 themeWarp(vec2 p, vec2 c, vec2 h, float L, float t) { return (flow(p, t) - 0.5) * 9.0; }
vec2 themeSnap(vec2 p) { return p; }
vec3 themeGrade(vec3 g) { return mix(g, vec3(dot(g, vec3(0.33))), -0.12); }
// Muster: Marmorlinien - verwirbelte Konturen fliessen langsam, Farbe wechselt von Mauve zu Pink
vec3 themePattern(vec2 p, vec2 c, vec2 h, float t) {
    vec2 q = p / 110.0;
    vec2 w = vec2(fbm(q + vec2(0.0, t * 0.06)), fbm(q + vec2(5.2, 1.3 - t * 0.05)));
    float n = fbm(q + w * 1.8) * 10.0;
    float l = lineAt((fract(n) - 0.5) / max(fwidth(n), 1e-4), 1.1);
    return mix(uAcc.rgb, uAcc2.rgb, w.x) * l * 0.20;
}
