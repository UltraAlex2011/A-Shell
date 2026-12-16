// Catppuccin: gemuetliche Pastellwelt - 16 eigene Hintergruende
vec2 themePx(vec2 px) { return px; }

vec3 themeAnim(int id, vec2 uv, vec2 px, float t) {
    vec3 a = uAcc.rgb, b = uAcc2.rgb, hi = uHi.rgb, wr = uWarn.rgb;
    vec2 r = uSize / max(uSize.x, uSize.y), q = uv * r;
    if (id == 0) {            // Pastell-Gelee wabert und zittert nach
        float f = fbm(q * 3.0 + vec2(sin(t * 0.7) * 0.2, cos(t * 0.6) * 0.2));
        float edge = smoothstep(0.5, 0.52, f) * (1.0 - smoothstep(0.6, 0.62, f));
        return mix(a, b, f) * (smoothstep(0.5, 0.6, f) * 0.06 + edge * 0.12);
    } else if (id == 1) {     // Seifenblasen schimmern und treiben
        vec3 o = vec3(0.0);
        for (int i = 0; i < 3; i++) { float fi = float(i); vec2 c = vec2(fract(hash1(fi) + t * 0.015), 1.0 - fract(t * (0.03 + fi * 0.01) + hash1(fi + 4.0))) * r;
            float d = length(q - c), rad = 0.08 + fi * 0.025; o += mix(a, b, 0.5 + 0.5 * sin(atan(q.y - c.y, q.x - c.x) * 2.0 + t)) * seg((d - rad) * 300.0, 2.0) * 0.25; }
        return o;
    } else if (id == 2) {     // Zuckerwatte-Wolken
        return mix(a, hi, 0.4) * smoothstep(0.45, 0.75, fbm(q * 2.2 + vec2(t * 0.025, 0.0))) * 0.11;
    } else if (id == 3) {     // Pastellwellen am unteren Rand
        vec3 o = vec3(0.0);
        for (int i = 0; i < 3; i++) { float fi = float(i), y = 0.6 + fi * 0.12 + 0.04 * sin(uv.x * (5.0 + fi) + t * (0.4 + fi * 0.1)); o += mix(a, b, fi / 2.0) * smoothstep(y, y + 0.02, uv.y) * 0.035; }
        return o;
    } else if (id == 4) {     // Aquarell: Farben laufen ineinander
        float f = fbm(q * 2.0 + vec2(fbm(q * 3.0 + t * 0.03), 0.0));
        return mix(a, b, f) * smoothstep(0.35, 0.75, f) * 0.1;
    } else if (id == 5) {     // Regenbogen-Schleier wechselt sanft den Ton
        float h = fract(uv.x * 0.6 + uv.y * 0.3 - t * 0.04);
        return (h < 0.33 ? mix(a, b, h * 3.0) : h < 0.66 ? mix(b, hi, h * 3.0 - 1.0) : mix(hi, a, h * 3.0 - 2.0)) * 0.06;
    } else if (id == 6) {     // Lichterkette, unscharf
        vec3 o = vec3(0.0);
        for (int i = 0; i < 6; i++) { float fi = float(i); vec2 c = vec2(0.1 + fi * 0.16, 0.3 + 0.08 * sin(fi * 1.7)) * r;
            o += mix(a, b, fi / 5.0) * smoothstep(0.05, 0.0, length(q - c)) * (0.5 + 0.5 * sin(t * 1.2 + fi * 1.3)) * 0.2; }
        return o;
    } else if (id == 7) {     // Teestrudel dreht sich
        vec2 d = q - 0.5 * r; float an = atan(d.y, d.x), rr = length(d);
        return mix(b, a, rr * 2.0) * smoothstep(0.6, 1.0, sin(an * 2.0 + rr * 18.0 - t * 1.1)) * smoothstep(0.6, 0.05, rr) * 0.14;
    } else if (id == 8) {     // Sternschnuppen-Schweife, weich
        float k = floor(t * 0.5), ph = fract(t * 0.5);
        vec2 s = vec2(hash1(k), hash1(k + 3.0) * 0.5) * r, e = s + vec2(0.35, 0.18) * ph;
        vec2 pa = q - s, ba = e - s; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
        return mix(a, hi, h) * exp(-length(pa - ba * h) * uSize.x * 0.6) * h * (1.0 - ph) * 0.6;
    } else if (id == 9) {     // Marmor in Pastell
        float m = sin(q.x * 8.0 + fbm(q * 3.0 + t * 0.02) * 6.0);
        return mix(a, b, 0.5 + 0.5 * m) * pow(0.5 + 0.5 * m, 4.0) * 0.1;
    } else if (id == 10) {    // Wollfaeden fliessen
        vec3 o = vec3(0.0);
        for (int i = 0; i < 4; i++) { float fi = float(i), y = 0.2 + fi * 0.2 + 0.08 * sin(uv.x * 6.0 + t * 0.5 + fi * 1.5) + 0.03 * sin(uv.x * 23.0 + fi);
            o += mix(a, b, fi / 3.0) * seg((uv.y - y) * uSize.y, 2.0) * 0.2; }
        return o;
    } else if (id == 11) {    // Kerzenglimmen in Rosa
        return mix(a, wr, 0.3) * exp(-length(q - vec2(0.5 * r.x, r.y * 1.05)) * 4.0) * (0.13 + 0.03 * sin(t * 3.0) * sin(t * 5.3));
    } else if (id == 12) {    // Pfirsich-Plasma
        float v = sin(q.x * 7.0 + t * 0.5) + sin(q.y * 6.0 - t * 0.4) + sin(length(q - 0.4) * 10.0 - t * 0.7);
        return mix(b, a, 0.5 + 0.3 * v) * 0.06;
    } else if (id == 13) {    // Mondlicht-Schimmer gleitet
        float sh = exp(-pow(uv.x - fract(t * 0.05) * 1.4 + 0.2, 2.0) * 40.0);
        return mix(hi, a, 0.3) * sh * smoothstep(1.0, 0.2, uv.y) * 0.12;
    } else if (id == 14) {    // Schaumkronen rollen heran
        float y = 0.65 + 0.06 * sin(uv.x * 9.0 - t * 1.4);
        return mix(a, hi, 0.5) * exp(-abs(uv.y - y) * 50.0) * smoothstep(0.4, 0.8, fbm(vec2(uv.x * 12.0 - t * 0.5, 1.0))) * 0.2 + b * smoothstep(y, y + 0.03, uv.y) * 0.04;
    }
    // 15: Bluetenstaub - weiche Flecken treiben aufwaerts
    float f = fbm(vec2(q.x * 6.0, q.y * 6.0 + t * 0.15));
    return mix(a, b, f) * smoothstep(0.68, 0.8, f) * 0.18;
}
