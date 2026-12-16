// GENERIERT von shaders/widget/bauen.py - nicht von Hand aendern
// Gemeinsamer Teil der Aussen-Widgets (Fluegel des Dashboards): Flaeche, Rahmen je Widget (6 Formen x
// 5 Zeichnungen), Licht von oben, Akzent beim Zeigen. Die Hintergrund-Animation kommt aus der Datei des
// Themes (<theme>.glsl: themeAnim, themePx) - jedes Theme hat seine eigenen 16, nichts wird geteilt.
// bauen.py setzt beides zu widget-<theme>.frag zusammen und uebersetzt es mit qsb.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;
    float uT;
    float uWidget;   // 0..15: welches Widget (Animation und Rahmen)
    float uHov;
    float uFx;
    float uSq;       // 1 = eckige Formen (Blockwelt)
    vec4 uBase;      // Flaeche (Kartenfarbe des Themes)
    vec4 uLine;
    vec4 uAcc;
    vec4 uAcc2;
    vec4 uHi;
    vec4 uWarn;
};

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hash1(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { return 0.55 * noise(p) + 0.3 * noise(p * 2.07 + 3.1) + 0.15 * noise(p * 4.13 + 7.7); }
float seg(float d, float w) { return 1.0 - smoothstep(w * 0.5 - 0.6, w * 0.5 + 0.6, abs(d)); }
float sdBox(vec2 p, vec2 h) { vec2 q = abs(p) - h; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
float sdRR(vec2 p, vec2 h, float r) { vec2 q = abs(p) - (h - vec2(r)); return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float shapeSd(vec2 p, vec2 h, float r, int sh) {
    if (sh == 1) { float c = max(10.0, r * 1.2); return sign(p.x) == sign(p.y) ? max(sdBox(p, h), (abs(p.x) + abs(p.y) - (h.x + h.y - c)) * 0.7071) : sdRR(p, h, min(r, 6.0)); }
    if (sh == 2) { float c = max(8.0, r); return max(sdBox(p, h), (abs(p.x) + abs(p.y) - (h.x + h.y - c)) * 0.7071); }
    if (sh == 3) return max(sdRR(p, h, r), -sdRR(p - vec2(0.0, -h.y), vec2(min(40.0, h.x * 0.3), 5.0), 4.0));
    if (sh == 4) return max(sdBox(p, h), -(length(abs(p) - h) - max(8.0, r)));
    if (sh == 5) return sdRR(p, h, (p.x > 0.0) == (p.y < 0.0) ? max(18.0, r * 1.8) : min(r, 4.0));
    return sdRR(p, h, r);
}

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

void main() {
    vec2 px = qt_TexCoord0 * uSize;
    vec2 uv = qt_TexCoord0;
    int w = int(uWidget + 0.5);
    // Rahmen: jedes Widget eine andere Kombination aus Form und Zeichnung
    int sh = uSq > 0.5 ? int(mod(float(w), 3.0)) * 2 : int(mod(float(w) * 7.0, 6.0));
    int deco = int(mod(float(w) * 3.0 + floor(float(w) / 6.0), 5.0));
    float R = uSq > 0.5 ? 0.0 : 12.0;
    vec2 c = px - uSize * 0.5, h = uSize * 0.5 - 0.5;
    float d = shapeSd(c, h, R, sh);
    float inside = 1.0 - smoothstep(-0.6, 0.6, d);
    vec2 ap = themePx(px);
    vec3 col = uBase.rgb + vec3(0.018) * smoothstep(0.6, 0.0, uv.y);
    col += themeAnim(w, ap / uSize, ap, uT) * (1.0 + 0.35 * uHov) * mix(0.35, 1.0, uFx);
    vec4 o = vec4(col * inside, inside);
    vec3 base = mix(uLine.rgb, uAcc.rgb, 0.3) * (1.0 + 0.35 * smoothstep(0.5, 0.0, uv.y));
    vec3 lc = mix(base, uAcc.rgb, 0.6 * uHov);
    float la = (1.0 - smoothstep(0.0, 1.2, abs(d + 0.5))) * mix(0.8, 1.0, uHov);
    if (deco == 1) la = max(la, (1.0 - smoothstep(0.0, 1.0, abs(d + 4.5))) * 0.45);
    else if (deco == 2) { vec2 e = h - abs(c); o = mix(o, vec4(uAcc.rgb, 1.0), (1.0 - smoothstep(0.0, 1.0, abs(d + 1.0))) * step(min(e.x, e.y), 3.0) * step(max(e.x, e.y), 16.0) * 0.9); }
    else if (deco == 3) o = mix(o, vec4(uAcc.rgb, 1.0), step(abs(c.y), h.y * 0.22) * (1.0 - smoothstep(2.0, 3.0, px.x)) * step(0.5, px.x) * inside);
    else if (deco == 4) o = mix(o, vec4(base, 1.0), step(fract(px.x / 9.0), 0.13) * step(uSize.y - 9.0, px.y) * step(px.y, uSize.y - 5.0) * step(14.0, px.x) * step(px.x, uSize.x - 14.0) * 0.55 * inside);
    o = o * (1.0 - la) + vec4(lc * la, la);
    fragColor = o * qt_Opacity;
}
