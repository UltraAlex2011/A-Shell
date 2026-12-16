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
