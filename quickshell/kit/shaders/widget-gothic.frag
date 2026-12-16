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
