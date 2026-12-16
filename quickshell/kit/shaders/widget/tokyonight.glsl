// Tokyo Night: Neonstadt bei Nacht - 16 eigene Hintergruende fuer die Aussen-Widgets
vec2 themePx(vec2 px) { return px; }

vec3 themeAnim(int id, vec2 uv, vec2 px, float t) {
    vec3 a = uAcc.rgb, b = uAcc2.rgb, hi = uHi.rgb, wr = uWarn.rgb;
    vec2 r = uSize / max(uSize.x, uSize.y), q = uv * r;
    if (id == 0) {            // Leiterbahn-Module, Impulse rasen ueber die Bahnen
        float G = 18.0; vec2 c = floor(px / G), f = px / G - c;
        float hT = step(hash(c + 1.3), 0.5), vT = step(hash(c + 2.7), 0.3);
        float ln = max(hT * seg((f.y - 0.5) * G, 1.0), vT * seg((f.x - 0.5) * G, 1.0));
        float pu = hT * seg((f.y - 0.5) * G, 2.2) * pow(fract(px.x / 180.0 - t * 0.4 + hash(vec2(c.y, 3.0))), 12.0);
        return a * ln * 0.12 + mix(a, hi, 0.4) * pu * 0.6;
    } else if (id == 1) {     // Neonregen: schraege Striche in Cyan und Violett
        vec2 p = px * mat2(0.96, -0.28, 0.28, 0.96);
        float col = floor(p.x / 7.0), y = fract(p.y / 160.0 + t * (0.35 + hash1(col) * 0.4) + hash1(col + 5.0));
        return mix(a, b, hash1(col + 9.0)) * seg(fract(p.x / 7.0) * 7.0 - 3.5, 1.0) * pow(y, 7.0) * step(0.5, hash1(col + 2.0)) * 0.45;
    } else if (id == 2) {     // Datenstrom: Lichtpakete ziehen in Spuren wie Verkehr auf der Hochbahn
        float lane = floor(uv.y * 9.0), dir = mod(lane, 2.0) * 2.0 - 1.0;
        float x = fract(uv.x * 1.5 + dir * t * (0.08 + hash1(lane) * 0.12) + hash1(lane + 3.0));
        float pk = smoothstep(0.0, 0.02, x) * (1.0 - smoothstep(0.08, 0.1, x));
        return (dir > 0.0 ? a : b) * pk * seg((fract(uv.y * 9.0) - 0.5) * uSize.y / 9.0, 1.6) * 0.5;
    } else if (id == 3) {     // Bildroehre: Zeilen rollen, Glitch-Versatz springt durch
        float band = floor(uv.y * 24.0), g = step(0.93, hash(vec2(band, floor(t * 3.0))));
        float sx = uv.x + g * (hash(vec2(band, t)) - 0.5) * 0.08;
        return mix(a, b, sx) * (0.5 + 0.5 * sin(px.y * 2.0 - t * 6.0)) * 0.05 + b * g * 0.12;
    } else if (id == 4) {     // Synthwave-Gitter laeuft auf den Betrachter zu
        float hz = 0.35;
        if (uv.y < hz) return b * exp(-(hz - uv.y) * 30.0) * 0.12;
        float z = 1.0 / (uv.y - hz + 0.02);
        float gx = seg((fract((uv.x - 0.5) * z * 0.5) - 0.5) * 40.0 / z, 1.0), gz = seg((fract(z * 0.15 + t * 0.6) - 0.5) * 30.0 / z, 1.0);
        return mix(b, a, uv.y) * max(gx, gz) * smoothstep(hz, hz + 0.3, uv.y) * 0.35;
    } else if (id == 5) {     // Hochhausfassade: Fenster gehen nachts an und aus
        vec2 c = floor(px / vec2(10.0, 13.0)), f = fract(px / vec2(10.0, 13.0));
        float on = step(0.6, hash(c + floor(t * 0.4 + hash(c) * 9.0)));
        float win = step(abs(f.x - 0.5), 0.3) * step(abs(f.y - 0.5), 0.28);
        return mix(a, hi, hash(c + 2.0) * 0.5) * on * win * 0.14;
    } else if (id == 6) {     // Hologramm: Baender mit Farbsaum ziehen hoch
        float y = fract(uv.y * 3.0 - t * 0.2);
        return a * smoothstep(0.0, 0.5, y) * (1.0 - smoothstep(0.5, 1.0, y)) * 0.08 + b * exp(-abs(y - 0.52) * 60.0) * 0.18;
    } else if (id == 7) {     // Ortungswelle: Ringe laufen aus der Ecke und verblassen
        float d = length(q - vec2(r.x, 0.0)), w = fract(d * 3.0 - t * 0.35);
        return mix(a, b, d) * pow(w, 14.0) * 0.4 + a * exp(-d * 6.0) * 0.06;
    } else if (id == 8) {     // Neon-Nebel: Cyan und Violett treiben ineinander
        float f1 = fbm(q * 2.2 + vec2(t * 0.03, 0.0)), f2 = fbm(q * 2.8 - vec2(0.0, t * 0.025) + 5.0);
        return a * smoothstep(0.45, 0.8, f1) * 0.12 + b * smoothstep(0.5, 0.85, f2) * 0.12;
    } else if (id == 9) {     // Entladung: Blitzbahnen flackern auf
        float k = floor(t * 2.0), on = step(0.55, hash1(k));
        float y = 0.5 + (fbm(vec2(uv.x * 7.0, k)) - 0.5) * 0.7;
        return mix(a, hi, 0.5) * on * (1.0 - fract(t * 2.0)) * (exp(-abs(uv.y - y) * uSize.y / 1.2) * 0.5 + exp(-abs(uv.y - y) * 16.0) * 0.06);
    } else if (id == 10) {    // Leuchtschrift-Kanten: Licht laeuft innen um den Rand
        vec2 e = min(px, uSize - px); float m = min(e.x, e.y);
        float s = px.y < 6.0 ? px.x : px.x > uSize.x - 6.0 ? uSize.x + px.y : px.y > uSize.y - 6.0 ? 2.0 * uSize.x + uSize.y - px.x : 2.0 * (uSize.x + uSize.y) - px.y;
        float hd = fract(s / (2.0 * (uSize.x + uSize.y)) - t * 0.15);
        return mix(a, b, hd) * seg(m - 4.0, 1.6) * pow(hd, 6.0) * 0.8;
    } else if (id == 11) {    // Oszilloskop: Signal schwingt ueber die Flaeche
        float y = 0.5 + 0.22 * sin(uv.x * 14.0 + t * 2.0) * sin(uv.x * 3.0 - t * 0.7);
        return a * (exp(-abs(uv.y - y) * uSize.y / 1.5) * 0.35 + exp(-abs(uv.y - y) * 12.0) * 0.05);
    } else if (id == 12) {    // Moire: zwei Gitter drehen gegeneinander
        vec2 d = q - 0.5 * r;
        float l1 = sin((d * rot(t * 0.05)).x * 160.0), l2 = sin((d * rot(-t * 0.04 + 0.3)).x * 160.0);
        return mix(a, b, 0.5) * smoothstep(1.5, 2.0, l1 + l2) * 0.14;
    } else if (id == 13) {    // Tunnel: Rechtecke stroemen nach innen
        vec2 d = abs(uv - 0.5) * 2.0; float m = max(d.x, d.y);
        float k = fract(log(m + 0.02) * 1.6 + t * 0.4);
        return mix(b, a, m) * seg((k - 0.5) * 40.0, 2.0) * m * 0.35;
    } else if (id == 14) {    // Plasma in Cyan und Magenta
        float v = sin(q.x * 10.0 + t) + sin(q.y * 8.0 - t * 0.8) + sin((q.x + q.y) * 7.0 + t * 0.6);
        return mix(a, b, 0.5 + 0.3 * v) * (0.5 + 0.5 * sin(v * 2.0)) * 0.08;
    }
    // 15: Skyline-Silhouette mit Dunst, Lichter blinken auf den Daechern
    float bx = floor(px.x / 16.0), hgt = 0.35 + 0.45 * hash1(bx);
    float bld = step(1.0 - hgt, uv.y);
    float blink = step(0.85, hash1(bx + 7.0)) * step(0.5, fract(t * 0.7 + hash1(bx))) * exp(-length(vec2(fract(px.x / 16.0) - 0.5, (uv.y - (1.0 - hgt)) * uSize.y / 16.0)) * 8.0);
    return mix(a, b, uv.x) * bld * 0.05 + b * exp(-abs(uv.y - (1.0 - hgt)) * 40.0) * 0.03 + wr * blink * 0.6;
}
