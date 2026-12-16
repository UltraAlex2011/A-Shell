// Blockwelt: Glasbloecke - Brechung in 4-px-Bloecken, jeder Block sitzt etwas anders.
vec2 themeWarp(vec2 p, vec2 c, vec2 h, float L, float t) {
    vec2 b = floor(p / 16.0);
    return (vec2(hash(b), hash(b + 3.1)) - 0.5) * 5.0;
}
vec2 themeSnap(vec2 p) { return floor(p / 4.0) * 4.0 + 2.0; }
vec3 themeGrade(vec3 g) { return floor(g * 24.0 + 0.5) / 24.0; }
// Muster: Bloecke - ein 6-px-Raster, in dem einzelne Bloecke schrittweise aufleuchten und wieder erloeschen
vec3 themePattern(vec2 p, vec2 c, vec2 h, float t) {
    vec2 b = floor(p / 6.0), f = fract(p / 6.0) * 6.0;
    float ph = floor(t * 3.0 + hash(b) * 40.0);
    float on = step(0.86, hash(b + ph * 0.137));
    float inner = step(1.0, f.x) * step(1.0, f.y);
    return mix(uAcc.rgb, uAcc2.rgb, hash(b + 7.0)) * on * inner * 0.18;
}
