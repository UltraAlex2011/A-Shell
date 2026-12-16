// Nothing: Schwarz, Weiss, ein roter Akzent - reduziert und praezise - 16 eigene Hintergruende
vec2 themePx(vec2 px) { return px; }

vec3 themeAnim(int id, vec2 uv, vec2 px, float t) {
    vec3 w = vec3(1.0), red = uWarn.rgb;
    vec2 r = uSize / max(uSize.x, uSize.y), q = uv * r;
    if (id == 0) {            // eine Haarlinie zeichnet sich von links nach rechts
        float k = fract(t * 0.07), y = 0.55 + 0.15 * sin(uv.x * 4.0);
        return w * seg((uv.y - y) * uSize.y, 1.0) * step(uv.x, k) * 0.25 + red * exp(-length((uv - vec2(k, 0.55 + 0.15 * sin(k * 4.0))) * uSize) / 3.0) * 0.8;
    } else if (id == 1) {     // Scanner faehrt auf und ab
        float y = 0.5 + 0.48 * sin(t * 0.5);
        return w * exp(-abs(uv.y - y) * uSize.y / 2.0) * 0.18 + w * exp(-abs(uv.y - y) * 14.0) * 0.03;
    } else if (id == 2) {     // Hoehenlinien in Weiss
        return w * seg((fract(fbm(q * 3.0 + vec2(0.0, t * 0.02)) * 10.0) - 0.5) * 12.0, 1.0) * 0.1;
    } else if (id == 3) {     // Moire aus feinen Kreisen
        vec2 c1 = vec2(0.4 + 0.1 * sin(t * 0.2), 0.5) * r, c2 = vec2(0.6, 0.5 + 0.1 * cos(t * 0.17)) * r;
        return w * smoothstep(1.6, 2.0, sin(length(q - c1) * 200.0) + sin(length(q - c2) * 200.0)) * 0.1;
    } else if (id == 4) {     // Tinte in Grau
        vec2 p = q * 2.5; float f = fbm(p + vec2(fbm(p + t * 0.04), fbm(p - t * 0.03)) * 1.6);
        return w * smoothstep(0.45, 0.8, f) * 0.09;
    } else if (id == 5) {     // roter Puls laeuft eine Linie entlang
        float k = fract(t * 0.25);
        return w * seg((uv.y - 0.5) * uSize.y, 1.0) * 0.08 + red * seg((uv.y - 0.5) * uSize.y, 2.0) * exp(-abs(uv.x - k) * 20.0) * 0.7;
    } else if (id == 6) {     // Interferenz zweier Linienscharen
        float l1 = sin((q * rot(0.2 + t * 0.03)).x * 120.0), l2 = sin((q * rot(-0.2)).x * 121.0);
        return w * smoothstep(1.7, 2.0, l1 + l2) * 0.1;
    } else if (id == 7) {     // Wellenform, gedaempft
        float y = 0.5 + 0.2 * sin(uv.x * 22.0 + t * 2.0) * exp(-pow(uv.x - 0.5, 2.0) * 9.0);
        return w * seg((uv.y - y) * uSize.y, 1.2) * 0.22;
    } else if (id == 8) {     // Filmkorn zieht langsam
        return w * noise(px * 0.5 + vec2(0.0, t * 6.0)) * 0.04;
    } else if (id == 9) {     // Umlaufbahnen mit einem roten Trabanten
        vec2 d = (q - 0.5 * r) * vec2(1.0, 1.6); float an = t * 0.5;
        return w * seg((length(d) - 0.25) * 400.0, 1.0) * 0.12 + red * exp(-length(d - vec2(cos(an), sin(an)) * 0.25) * 120.0) * 0.8;
    } else if (id == 10) {    // Lichtsaeulen fallen
        float col = floor(px.x / 16.0), ph = fract(t * (0.1 + hash1(col) * 0.1) + hash1(col + 9.0)), top = ph * 1.6 - 0.3;
        return w * step(uv.y, top) * smoothstep(top - 0.4, top, uv.y) * seg(fract(px.x / 16.0) * 16.0 - 8.0, 1.2) * 0.25;
    } else if (id == 11) {    // Verlauf atmet
        return w * (0.03 + 0.03 * sin(t * 0.5)) * smoothstep(1.0, 0.0, uv.y);
    } else if (id == 12) {    // Stroemung in feinen weissen Faeden
        vec2 p = q * 5.0; float n = fbm(p * 0.6 + t * 0.03) * 6.28;
        return w * smoothstep(0.93, 1.0, 0.5 + 0.5 * sin(dot(p, vec2(cos(n), sin(n))) * 20.0)) * 0.12;
    } else if (id == 13) {    // Spirale dreht sich
        vec2 d = q - 0.5 * r; float an = atan(d.y, d.x), rr = length(d);
        return w * seg((fract((an / 6.2832) + rr * 4.0 - t * 0.1) - 0.5) * 30.0, 1.5) * smoothstep(0.6, 0.1, rr) * 0.12;
    } else if (id == 14) {    // rote Blitzlinie flackert kurz
        float k = floor(t * 1.2), on = step(0.65, hash1(k)), y = 0.5 + (fbm(vec2(uv.x * 7.0, k)) - 0.5) * 0.6;
        return red * on * exp(-abs(uv.y - y) * uSize.y / 1.2) * (1.0 - fract(t * 1.2)) * 0.6;
    }
    // 15: Gezeiten in Grau, Schaumlinie in Weiss
    float y = 0.6 + 0.12 * sin(t * 0.3);
    return w * (smoothstep(y, y + 0.02, uv.y) * 0.04 + exp(-abs(uv.y - y) * uSize.y / 1.5) * 0.25);
}
