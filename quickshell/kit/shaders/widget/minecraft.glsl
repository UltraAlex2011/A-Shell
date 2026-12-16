// Blockwelt: alles in Bloecken (6-px-Raster) - 16 eigene Hintergruende
vec2 themePx(vec2 px) { return (floor(px / 6.0) + 0.5) * 6.0; }

vec3 themeAnim(int id, vec2 uv, vec2 px, float t) {
    vec3 a = uAcc.rgb, b = uAcc2.rgb, hi = uHi.rgb, wr = uWarn.rgb;
    float ts = floor(t * 8.0) / 8.0;                     // Bewegung in Schritten wie im Spiel
    vec2 c = floor(px / 6.0);
    if (id == 0) {            // Wolken ziehen blockweise
        return hi * step(0.62, fbm(c * vec2(0.08, 0.16) + vec2(ts * 0.5, 0.0))) * step(uv.y, 0.55) * 0.08;
    } else if (id == 1) {     // Huegel in zwei Ebenen verschieben sich
        vec3 o = vec3(0.0);
        for (int i = 0; i < 2; i++) { float fi = float(i), hx = floor(c.x + ts * (1.0 + fi * 2.0));
            float hh = 0.55 + fi * 0.15 + 0.15 * noise(vec2(hx * 0.12, fi * 9.0)); o += mix(b, a, fi) * step(hh, uv.y) * (0.05 + fi * 0.04); }
        return o;
    } else if (id == 2) {     // Wasserfall: Bloecke stuerzen in Saeulen
        float col = c.x, sp = 0.6 + hash1(col) * 0.6;
        float k = step(0.6, hash(vec2(col, floor(c.y - ts * sp * 8.0))));
        return mix(b, hi, 0.3) * k * step(abs(uv.x - 0.5), 0.3) * 0.12;
    } else if (id == 3) {     // Lavastrom: Bloecke gluehen und wandern
        float n = noise(vec2(c.x * 0.2 - ts * 0.6, c.y * 0.3));
        return mix(wr, a, n) * step(0.55, n) * step(0.6, uv.y) * (0.12 + 0.05 * step(0.5, fract(ts)));
    } else if (id == 4) {     // Erzadern funkeln im Stein
        float vein = step(0.7, noise(c * 0.25)) * step(0.85, hash(c + floor(ts * 2.0)));
        return mix(b, hi, 0.5) * vein * 0.35 + a * step(0.7, noise(c * 0.25)) * 0.03;
    } else if (id == 5) {     // Gras im Wind: Halme wiegen am Boden
        float sway = floor(sin(c.x * 0.7 + ts * 2.0) * 1.5);
        float blade = step(uSize.y / 6.0 - 3.0 - hash1(c.x) * 4.0 + sway * 0.0, c.y) * step(0.4, hash1(c.x + sway));
        return a * blade * 0.14;
    } else if (id == 6) {     // Tag und Nacht: Himmelsfarbe wandert blockweise
        float ph = 0.5 + 0.5 * sin(t * 0.15);
        return mix(b, hi, ph) * (1.0 - floor(uv.y * 8.0) / 8.0) * 0.07;
    } else if (id == 7) {     // Hoehlenschichten ziehen vorbei
        float layer = floor(c.y / 3.0), sh = noise(vec2(c.x * 0.15 + layer * 3.0 + ts * 0.3, layer));
        return mix(a, b, hash1(layer)) * step(0.55, sh) * 0.07;
    } else if (id == 8) {     // Regen in Bloecken
        float col = c.x; float y = mod(c.y + ts * 12.0 + hash1(col) * 50.0, 14.0);
        return mix(b, hi, 0.4) * step(y, 1.0) * step(0.55, hash1(col + 3.0)) * 0.18;
    } else if (id == 9) {     // Portalwirbel: Bloecke kreisen nach innen
        vec2 d = (c - floor(uSize / 12.0)) / 10.0; float an = atan(d.y, d.x), rr = length(d);
        float k = step(0.6, 0.5 + 0.5 * sin(an * 3.0 + log(rr + 0.1) * 6.0 - ts * 3.0));
        return mix(b, a, rr * 0.3) * k * smoothstep(3.0, 0.3, rr) * 0.12;
    } else if (id == 10) {    // Ranken wachsen herab
        float len = fract(ts * 0.08 + hash1(c.x)) * (uSize.y / 6.0) * 1.3;
        return a * step(0.7, hash1(c.x + 11.0)) * step(c.y, len) * step(len - 6.0, c.y) * 0.16 + a * step(0.7, hash1(c.x + 11.0)) * step(c.y, len) * 0.04;
    } else if (id == 11) {    // Biom-Karte rollt vorbei
        float n = noise(vec2(c.x * 0.1 + ts * 0.3, c.y * 0.1));
        return (n < 0.45 ? b : n < 0.6 ? a : hi) * 0.05;
    } else if (id == 12) {    // Lichtschaechte durch das Laub
        float sh = step(0.8, noise(vec2(c.x * 0.3 - c.y * 0.15 + ts * 0.2, 1.0)));
        return mix(hi, a, 0.4) * sh * 0.1;
    } else if (id == 13) {    // Sand rieselt in Saeulen
        float col = c.x, y = mod(c.y - ts * 8.0 * (0.5 + hash1(col)), 30.0);
        return mix(wr, hi, 0.4) * step(y, 2.0) * step(0.6, hash1(col + 4.0)) * 0.13 + mix(wr, hi, 0.4) * step(uSize.y / 6.0 - 3.0, c.y) * 0.06;
    } else if (id == 14) {    // Kristallglanz: einzelne Bloecke blitzen auf
        return mix(b, hi, 0.6) * step(0.97, hash(c + floor(ts * 3.0))) * 0.4;
    }
    // 15: Fackelschein flackert vom Boden
    float fl = 0.8 + 0.2 * step(0.5, hash1(floor(t * 6.0)));
    return mix(wr, a, uv.y) * step(1.0 - 0.45 * fl, floor(uv.y * 10.0) / 10.0) * (floor(uv.y * 10.0) / 10.0) * 0.12;
}
