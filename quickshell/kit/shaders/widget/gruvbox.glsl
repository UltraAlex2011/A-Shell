// Gruvbox: warmer Retro-Raum - Roehre, Holz, Kaffee, Abendsonne - 16 eigene Hintergruende
vec2 themePx(vec2 px) { return px; }

vec3 themeAnim(int id, vec2 uv, vec2 px, float t) {
    vec3 a = uAcc.rgb, b = uAcc2.rgb, hi = uHi.rgb, wr = uWarn.rgb;
    vec2 r = uSize / max(uSize.x, uSize.y), q = uv * r;
    if (id == 0) {            // Roehren-Interferenz: warme Baender wandern hoch
        float band = 0.5 + 0.5 * sin(uv.y * 8.0 + t * 0.9 + 2.0 * fbm(vec2(uv.x * 2.0, t * 0.1)));
        return mix(b, a, uv.y) * band * 0.08 * (0.75 + 0.25 * sin(px.y * 1.6));
    } else if (id == 1) {     // Siebziger-Streifen: breite Baender gleiten seitwaerts
        float s = fract(uv.y * 4.0 + sin(uv.x * 3.0 + t * 0.3) * 0.15);
        vec3 c = s < 0.25 ? wr : s < 0.5 ? a : s < 0.75 ? b : hi;
        return c * 0.07 * smoothstep(0.0, 0.05, s) * (1.0 - smoothstep(0.95, 1.0, s));
    } else if (id == 2) {     // Hitzeflimmern ueber warmem Grund
        float y = uv.y + 0.025 * sin(uv.x * 26.0 + t * 3.0) * uv.y;
        return mix(b, a, y) * smoothstep(0.35, 1.0, y) * (0.1 + 0.04 * sin(y * 60.0 - t * 2.0));
    } else if (id == 3) {     // Kaffeedampf: Schwaden steigen und kraeuseln
        vec2 w = vec2(uv.x * 2.5 + sin(uv.y * 6.0 + t) * 0.2, uv.y * 2.0 + t * 0.25);
        return mix(hi, b, 0.5) * smoothstep(0.5, 0.85, fbm(w)) * smoothstep(1.0, 0.2, uv.y) * 0.13;
    } else if (id == 4) {     // Holzmaserung fliesst langsam
        float g = sin((uv.y + fbm(q * 3.0 + vec2(t * 0.02, 0.0)) * 0.5) * 40.0);
        return mix(a, b, 0.5) * (0.5 + 0.5 * g) * 0.05 + a * pow(0.5 + 0.5 * g, 18.0) * 0.08;
    } else if (id == 5) {     // Bandsalat: Spurlauf-Linien und Bildrauschen ziehen durch
        float tr = exp(-pow((fract(uv.y - t * 0.09) - 0.5) * 26.0, 2.0)) * (0.5 + 0.5 * noise(vec2(px.x * 0.1, t * 4.0)));
        return mix(b, hi, 0.3) * tr * 0.2 + b * hash(floor(px / 2.0) + floor(t * 10.0)) * 0.02;
    } else if (id == 6) {     // Lavalampe in Orange und Gelb
        vec2 c1 = vec2(0.35 + 0.1 * sin(t * 0.3), 1.1 - fract(t * 0.05) * 1.2) * r, c2 = vec2(0.6, 0.1 + fract(t * 0.04 + 0.5) * 1.0) * r;
        float f = 0.012 / max(dot(q - c1, q - c1), 1e-4) + 0.01 / max(dot(q - c2, q - c2), 1e-4);
        return mix(a, b, smoothstep(1.0, 3.0, f)) * (smoothstep(0.9, 1.2, f) * 0.15 + smoothstep(0.3, 1.0, f) * 0.04);
    } else if (id == 7) {     // Glutnester glimmen und verloeschen
        float n = noise(q * 9.0 + t * 0.05), p = 0.5 + 0.5 * sin(t * 1.3 + hash(floor(q * 9.0)) * 6.0);
        return mix(wr, a, n) * smoothstep(0.62, 0.9, n) * p * 0.2;
    } else if (id == 8) {     // Retro-Wellen: Sinuslinien uebereinander
        float k = sin(uv.y * 30.0 + sin(uv.x * 5.0 + t * 0.6) * 3.0);
        return mix(a, b, uv.y) * smoothstep(0.85, 1.0, k) * 0.15;
    } else if (id == 9) {     // Herbstwind: Schlieren ziehen schraeg
        vec2 p = q * 5.0; float n = fbm(p * 0.6 + t * 0.04) * 3.0;
        float k = 0.5 + 0.5 * sin((p.x + p.y * 0.4) * 6.0 + n * 3.0 - t * 1.2);
        return mix(a, wr, n / 3.0) * smoothstep(0.88, 1.0, k) * 0.14;
    } else if (id == 10) {    // Plattenrillen: Glanz wandert ueber konzentrische Rillen
        vec2 d = q - vec2(r.x * 0.5, r.y * 1.1); float rr = length(d), an = atan(d.y, d.x);
        float groove = 0.5 + 0.5 * sin(rr * 220.0), shine = pow(0.5 + 0.5 * cos(an - t * 0.5), 20.0);
        return mix(b, a, rr) * groove * (0.03 + shine * 0.12);
    } else if (id == 11) {    // Petroleumflamme flackert leise am Boden
        float f = fbm(vec2(uv.x * 5.0, uv.y * 2.0 + t * 0.8));
        float k = smoothstep(0.55, 1.0, uv.y + (f - 0.5) * 0.3);
        return mix(a, wr, k) * k * (0.12 + 0.03 * sin(t * 9.0));
    } else if (id == 12) {    // Sandduenen im Abendlicht
        float y = uv.y * 14.0 + sin(uv.x * 5.0) * 1.2 + fbm(q * 2.0) * 1.5 - t * 0.3;
        return mix(b, a, uv.y) * pow(0.5 + 0.5 * sin(y), 5.0) * 0.11;
    } else if (id == 13) {    // Bernsteintropfen laufen eine Scheibe herab und ziehen Spuren
        float col = floor(uv.x * 14.0), sp = 0.05 + hash1(col) * 0.08, y = fract(t * sp + hash1(col + 2.0));
        vec2 d = vec2((fract(uv.x * 14.0) - 0.5) * uSize.x / 14.0, (uv.y - y) * uSize.y);
        float drop = exp(-length(d) / 2.5), trail = seg(d.x, 1.4) * step(uv.y, y) * smoothstep(y - 0.35, y, uv.y);
        return mix(a, b, 0.5) * step(0.55, hash1(col + 6.0)) * (drop * 0.35 + trail * 0.08);
    } else if (id == 14) {    // Landkarte: warme Hoehenlinien verschieben sich
        float h = fbm(q * 2.5 + vec2(0.0, t * 0.025)) * 12.0;
        return mix(b, a, fract(h * 0.2)) * seg((fract(h) - 0.5) * 10.0, 1.0) * 0.12;
    }
    // 15: Abendhimmel - Wolkenbaender vor gluehendem Horizont
    float sky = smoothstep(0.0, 1.0, uv.y);
    float cl = smoothstep(0.55, 0.8, fbm(vec2(uv.x * 3.0 + t * 0.02, uv.y * 10.0)));
    return mix(b, wr, sky) * sky * 0.07 + hi * cl * (1.0 - sky) * 0.06;
}
