// Matugen: Material You - fliessende Formen und Tonflaechen - 16 eigene Hintergruende
vec2 themePx(vec2 px) { return px; }

vec3 themeAnim(int id, vec2 uv, vec2 px, float t) {
    vec3 a = uAcc.rgb, b = uAcc2.rgb, hi = uHi.rgb, wr = uWarn.rgb;
    vec2 r = uSize / max(uSize.x, uSize.y), q = uv * r;
    if (id == 0) {            // Fluessigwellen gegeneinander
        vec3 o = vec3(0.0);
        for (int i = 0; i < 3; i++) { float fi = float(i), y = 0.45 + fi * 0.16 + 0.07 * sin(uv.x * (4.0 + fi * 1.5) + t * (0.35 + fi * 0.12) * (i == 1 ? -1.0 : 1.0));
            o += (i == 1 ? b : a) * (smoothstep(y - 0.01, y + 0.01, uv.y) * 0.035 + exp(-abs(uv.y - y) * 90.0) * 0.12); }
        return o;
    } else if (id == 1) {     // Form morpht: Kreis wird Keks und zurueck
        vec2 d = q - 0.5 * r; float an = atan(d.y, d.x), k = 0.5 + 0.5 * sin(t * 0.6);
        float rr = 0.28 * (1.0 + k * 0.12 * cos(8.0 * (an + t * 0.15)));
        return mix(a, b, k) * (1.0 - smoothstep(rr - 0.004, rr + 0.004, length(d))) * 0.08;
    } else if (id == 2) {     // Beruehrungswellen breiten sich aus
        vec3 o = vec3(0.0);
        for (int i = 0; i < 3; i++) { float ph = fract(t * 0.18 + float(i) / 3.0); o += a * seg((length(q - vec2(0.3, 0.6) * r) - ph * 0.8) * 200.0, 3.0) * (1.0 - ph) * 0.25; }
        return o;
    } else if (id == 3) {     // gestapelte Tonkreise wachsen und schrumpfen im Wechsel
        vec2 d = q - vec2(0.8, 0.75) * r; float o = 0.0;
        for (int i = 0; i < 4; i++) { float fi = float(i), R = 0.12 + fi * 0.12 + 0.03 * sin(t * 0.7 + fi * 1.4); o += (1.0 - smoothstep(R - 0.003, R + 0.003, length(d))) * 0.025; }
        return mix(a, b, o * 8.0) * o;
    } else if (id == 4) {     // Tonales Plasma
        float v = sin(q.x * 8.0 + t * 0.5) + sin(q.y * 9.0 - t * 0.45) + sin((q.x - q.y) * 6.0 + t * 0.3);
        return mix(a, b, 0.5 + 0.3 * v) * 0.06;
    } else if (id == 5) {     // Gewellte Fortschrittslinie laeuft voll
        float k = fract(t * 0.08), y = 0.5 + 0.03 * sin(uv.x * 40.0 - t * 4.0);
        return a * seg((uv.y - y) * uSize.y, 3.0) * step(uv.x, k) * 0.35 + b * seg((uv.y - 0.5) * uSize.y, 3.0) * step(k + 0.03, uv.x) * 0.12;
    } else if (id == 6) {     // Tonale Nebel
        return (a * smoothstep(0.45, 0.8, fbm(q * 2.0 + t * 0.02)) + b * smoothstep(0.5, 0.85, fbm(q * 2.5 - t * 0.025 + 4.0))) * 0.09;
    } else if (id == 7) {     // weiche Lichter treiben
        vec3 o = vec3(0.0);
        for (int i = 0; i < 4; i++) { float fi = float(i); vec2 c = vec2(fract(hash1(fi) + t * 0.012 * (fi + 1.0)), hash1(fi + 2.0)) * r; o += mix(a, b, fi / 3.0) * smoothstep(0.1, 0.0, length(q - c)) * 0.12; }
        return o;
    } else if (id == 8) {     // Farbfelder: grosse Tonflaechen schieben sich weich gegeneinander
        vec2 c1 = vec2(0.3 + 0.2 * sin(t * 0.13), 0.4) * r, c2 = vec2(0.7, 0.6 + 0.2 * cos(t * 0.11)) * r, c3 = vec2(0.5 + 0.3 * cos(t * 0.09), 0.2) * r;
        float d1 = length(q - c1), d2 = length(q - c2), d3 = length(q - c3), m = min(d1, min(d2, d3));
        vec3 c = m == d1 ? a : m == d2 ? b : mix(a, hi, 0.4);
        return c * 0.05 + c * exp(-abs(min(abs(d1 - d2), min(abs(d2 - d3), abs(d1 - d3)))) * 200.0) * 0.08;
    } else if (id == 9) {     // Stroemung
        vec2 p = q * 4.0; float n = fbm(p + t * 0.05) * 6.28;
        return mix(a, b, n / 6.28) * smoothstep(0.86, 1.0, 0.5 + 0.5 * sin(dot(p, vec2(cos(n), sin(n))) * 18.0 - t)) * 0.12;
    } else if (id == 10) {    // Schichten gleiten wie Karten uebereinander
        vec3 o = vec3(0.0);
        for (int i = 0; i < 3; i++) { float fi = float(i), x = 0.15 + fi * 0.15 + 0.08 * sin(t * 0.4 + fi);
            vec2 c = q - vec2(x + 0.25, 0.35 + fi * 0.15) * r; o += mix(a, b, fi / 2.0) * (1.0 - smoothstep(-0.003, 0.003, sdRR(c, vec2(0.25, 0.08) * r, 0.05))) * 0.05; }
        return o;
    } else if (id == 11) {    // Verlauf atmet, Glanz streicht darueber
        float sh = exp(-pow((uv.x + uv.y) * 0.5 - fract(t * 0.08) * 1.4 + 0.2, 2.0) * 120.0);
        return mix(a, b, uv.y) * (0.04 + 0.03 * sin(t * 0.6)) + hi * sh * 0.06;
    } else if (id == 12) {    // Gezeiten mit Schaum
        float y = 0.6 + 0.15 * sin(t * 0.3) + 0.02 * sin(uv.x * 20.0 + t);
        return mix(a, b, uv.y) * smoothstep(y, y + 0.02, uv.y) * 0.06 + hi * smoothstep(0.55, 0.8, fbm(vec2(uv.x * 10.0 + t * 0.2, t * 0.1))) * exp(-abs(uv.y - y) * 60.0) * 0.12;
    } else if (id == 13) {    // Interferenz zweier wandernder Quellen
        vec2 s1 = vec2(0.3 + 0.2 * sin(t * 0.21), 0.4) * r, s2 = vec2(0.7, 0.6 + 0.2 * cos(t * 0.17)) * r;
        float wv = sin(length(q - s1) * 60.0 - t * 2.0) + sin(length(q - s2) * 60.0 - t * 2.3);
        return mix(a, b, 0.5 + 0.25 * wv) * smoothstep(1.2, 2.0, wv) * 0.13;
    } else if (id == 14) {    // Stoff faltet sich: Tonstreifen mit weichem Faltenwurf
        float fold = sin(uv.x * 10.0 + sin(uv.y * 4.0 + t * 0.5) * 2.0);
        return mix(a, b, 0.5 + 0.5 * fold) * (0.04 + 0.05 * pow(0.5 + 0.5 * fold, 6.0));
    }
    // 15: breites Tonband wandert diagonal, die Kante glaenzt
    float k = (uv.x + uv.y) * 0.5 - fract(t * 0.05) * 1.6 + 0.3;
    return mix(a, b, uv.x) * smoothstep(0.0, 0.25, k) * (1.0 - smoothstep(0.25, 0.5, k)) * 0.07 + hi * exp(-abs(k - 0.25) * 60.0) * 0.08;
}
