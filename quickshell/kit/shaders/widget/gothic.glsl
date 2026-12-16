// Gothic: Kathedrale bei Nacht - Kerzen, Stein, Silber, Karmin - 16 eigene Hintergruende
vec2 themePx(vec2 px) { return px; }

vec3 themeAnim(int id, vec2 uv, vec2 px, float t) {
    vec3 a = uAcc.rgb, b = uAcc2.rgb, hi = uHi.rgb, wr = uWarn.rgb;
    vec2 r = uSize / max(uSize.x, uSize.y), q = uv * r;
    if (id == 0) {            // Kerzenrauch steigt in Schwaden
        vec2 w = vec2(uv.x * 3.0, uv.y * 2.5 + t * 0.18);
        return mix(hi, a, 0.5) * smoothstep(0.5, 0.82, fbm(w + fbm(w * 1.5) * 0.8)) * 0.11;
    } else if (id == 1) {     // Lichtschaechte durch hohe Fenster
        float sh = pow(0.5 + 0.5 * sin((uv.x + uv.y * 0.5) * 8.0 - t * 0.12), 20.0);
        return mix(hi, a, 0.4) * sh * smoothstep(1.0, 0.1, uv.y) * 0.12;
    } else if (id == 2) {     // Nebelschwaden kriechen ueber den Boden
        return mix(hi, a, 0.5) * smoothstep(0.45, 0.8, fbm(vec2(uv.x * 2.5 - t * 0.04, uv.y * 5.0))) * smoothstep(0.3, 1.0, uv.y) * 0.1;
    } else if (id == 3) {     // Blutmond: Karminschein pulsiert hinter Wolken
        vec2 c = vec2(0.7, 0.3) * r; float d = length(q - c);
        float cl = smoothstep(0.5, 0.75, fbm(q * 4.0 + vec2(t * 0.04, 0.0)));
        return wr * exp(-d * 7.0) * (0.15 + 0.04 * sin(t * 0.8)) * (1.0 - cl * 0.7);
    } else if (id == 4) {     // Tinte sinkt in Wasser
        vec2 w = vec2(uv.x * 3.0, uv.y * 2.0 - t * 0.1);
        return mix(a, wr, 0.3) * smoothstep(0.45, 0.8, fbm(w + vec2(fbm(w * 2.0), 0.0))) * 0.1;
    } else if (id == 5) {     // Glutnester in der Asche
        float n = noise(q * 10.0 + vec2(0.0, t * 0.08));
        return wr * smoothstep(0.66, 0.92, n) * (0.6 + 0.4 * sin(t * 2.0 + n * 9.0)) * 0.25;
    } else if (id == 6) {     // Mondlicht wandert ueber Stein
        float stone = 0.5 + 0.5 * fbm(px * 0.06);
        float sh = exp(-pow(uv.x - 0.5 - 0.4 * sin(t * 0.1), 2.0) * 12.0);
        return hi * stone * sh * 0.06;
    } else if (id == 7) {     // Orgelpfeifen: Lichtsaeulen atmen im Takt
        float col = floor(uv.x * 12.0), hgt = 0.3 + 0.5 * hash1(col) + 0.08 * sin(t * 0.9 + col);
        return mix(a, hi, 0.3) * step(1.0 - hgt, uv.y) * seg((fract(uv.x * 12.0) - 0.5) * uSize.x / 12.0, uSize.x / 24.0) * 0.07;
    } else if (id == 8) {     // Schatten flackern im Kerzenlicht
        float fl = noise(vec2(t * 4.0, 0.0));
        float sh = smoothstep(0.3, 0.9, fbm(q * 3.0 + vec2(fl * 0.3, 0.0)));
        return mix(wr, a, 0.6) * (1.0 - sh) * (0.06 + 0.04 * fl);
    } else if (id == 9) {     // farbiges Fensterlicht faellt auf den Boden und wandert
        vec2 c = floor((q + vec2(t * 0.01, 0.0)) * 8.0), f = fract((q + vec2(t * 0.01, 0.0)) * 8.0);
        vec3 glass = hash(c) < 0.33 ? wr : hash(c) < 0.66 ? a : hi;
        return glass * step(0.1, min(f.x, f.y)) * smoothstep(0.4, 0.8, fbm(q * 2.0 - t * 0.03)) * 0.08;
    } else if (id == 10) {    // Weihrauch steigt in Spiralen
        vec2 d = q - vec2(0.5 * r.x, r.y); float an = atan(d.y, d.x) + length(d) * 8.0 - t * 0.6;
        return mix(hi, a, 0.5) * smoothstep(0.7, 1.0, sin(an * 2.0)) * smoothstep(0.9, 0.1, length(d)) * smoothstep(0.4, 0.8, fbm(q * 4.0 + t * 0.05)) * 0.2;
    } else if (id == 11) {    // fernes Gewitter: Wolken leuchten kurz auf
        float k = floor(t * 0.8), fl = step(0.7, hash1(k)) * pow(1.0 - fract(t * 0.8), 3.0);
        return hi * fl * smoothstep(0.4, 0.8, fbm(q * 3.0 + k)) * 0.25 + a * 0.01;
    } else if (id == 12) {    // Wachs fliesst in langsamen Bahnen herab
        float col = floor(uv.x * 10.0), len = fract(t * 0.03 + hash1(col)) * 1.2;
        return mix(hi, wr, 0.2) * seg((fract(uv.x * 10.0) - 0.5) * uSize.x / 10.0, 3.0) * step(uv.y, len) * smoothstep(len - 0.6, len, uv.y) * 0.12;
    } else if (id == 13) {    // Silberband schwingt durch die Dunkelheit
        float y = 0.5 + 0.2 * sin(uv.x * 3.0 + t * 0.4) * cos(uv.x * 1.2 - t * 0.2);
        float d = abs(uv.y - y) * uSize.y;
        return hi * (exp(-d / 1.6) * 0.3 + exp(-d / 16.0) * 0.05);
    } else if (id == 14) {    // Karmin-Schlieren stroemen
        vec2 p = q * 4.0; float n = fbm(p + t * 0.04) * 6.28;
        return wr * smoothstep(0.88, 1.0, 0.5 + 0.5 * sin(dot(p, vec2(cos(n), sin(n))) * 16.0 - t)) * 0.16;
    }
    // 15: Grabesnebel liegt am Boden und wallt
    return mix(hi, a, 0.6) * smoothstep(0.4, 0.8, fbm(vec2(uv.x * 3.0 + t * 0.05, uv.y * 3.0 - t * 0.02))) * smoothstep(0.5, 1.0, uv.y) * 0.13;
}
