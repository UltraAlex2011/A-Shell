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
