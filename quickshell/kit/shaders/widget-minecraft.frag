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

// Blockwelt: alles in Bloecken (6-px-Raster) - 16 eigene Hintergruende
vec2 themePx(vec2 px) { return (floor(px / 6.0) + 0.5) * 6.0; }

vec3 themeAnim(int id, vec2 uv, vec2 px, float t) {
    vec3 a = uAcc.rgb, b = uAcc2.rgb, hi = uHi.rgb, wr = uWarn.rgb;
    float ts = floor(t * 8.0) / 8.0;                     // Bewegung in Schritten wie im Spiel
    vec2 c = floor(px / 6.0);
    if (id == 0) {            // Wolken ziehen blockweise
        return hi * step(0.62, fbm(c * vec2(0.08, 0.16) + vec2(ts * 0.5, 0.0))) * step(uv.y, 0.55) * 0.08;
    } else if (id == 1) {     // Huegel in zwei Ebenen verschieben sich
        vec3 o = vec3(0.0);
        for (int i = 0; i < 2; i++) { float fi = float(i), hx = floor(c.x + ts * (1.0 + fi * 2.0));
            float hh = 0.55 + fi * 0.15 + 0.15 * noise(vec2(hx * 0.12, fi * 9.0)); o += mix(b, a, fi) * step(hh, uv.y) * (0.05 + fi * 0.04); }
        return o;
    } else if (id == 2) {     // Wasserfall: Bloecke stuerzen in Saeulen
        float col = c.x, sp = 0.6 + hash1(col) * 0.6;
        float k = step(0.6, hash(vec2(col, floor(c.y - ts * sp * 8.0))));
        return mix(b, hi, 0.3) * k * step(abs(uv.x - 0.5), 0.3) * 0.12;
    } else if (id == 3) {     // Lavastrom: Bloecke gluehen und wandern
        float n = noise(vec2(c.x * 0.2 - ts * 0.6, c.y * 0.3));
        return mix(wr, a, n) * step(0.55, n) * step(0.6, uv.y) * (0.12 + 0.05 * step(0.5, fract(ts)));
    } else if (id == 4) {     // Erzadern funkeln im Stein
        float vein = step(0.7, noise(c * 0.25)) * step(0.85, hash(c + floor(ts * 2.0)));
        return mix(b, hi, 0.5) * vein * 0.35 + a * step(0.7, noise(c * 0.25)) * 0.03;
    } else if (id == 5) {     // Gras im Wind: Halme wiegen am Boden
        float sway = floor(sin(c.x * 0.7 + ts * 2.0) * 1.5);
        float blade = step(uSize.y / 6.0 - 3.0 - hash1(c.x) * 4.0 + sway * 0.0, c.y) * step(0.4, hash1(c.x + sway));
        return a * blade * 0.14;
    } else if (id == 6) {     // Tag und Nacht: Himmelsfarbe wandert blockweise
        float ph = 0.5 + 0.5 * sin(t * 0.15);
        return mix(b, hi, ph) * (1.0 - floor(uv.y * 8.0) / 8.0) * 0.07;
    } else if (id == 7) {     // Hoehlenschichten ziehen vorbei
        float layer = floor(c.y / 3.0), sh = noise(vec2(c.x * 0.15 + layer * 3.0 + ts * 0.3, layer));
        return mix(a, b, hash1(layer)) * step(0.55, sh) * 0.07;
    } else if (id == 8) {     // Regen in Bloecken
        float col = c.x; float y = mod(c.y + ts * 12.0 + hash1(col) * 50.0, 14.0);
        return mix(b, hi, 0.4) * step(y, 1.0) * step(0.55, hash1(col + 3.0)) * 0.18;
    } else if (id == 9) {     // Portalwirbel: Bloecke kreisen nach innen
        vec2 d = (c - floor(uSize / 12.0)) / 10.0; float an = atan(d.y, d.x), rr = length(d);
        float k = step(0.6, 0.5 + 0.5 * sin(an * 3.0 + log(rr + 0.1) * 6.0 - ts * 3.0));
        return mix(b, a, rr * 0.3) * k * smoothstep(3.0, 0.3, rr) * 0.12;
    } else if (id == 10) {    // Ranken wachsen herab
        float len = fract(ts * 0.08 + hash1(c.x)) * (uSize.y / 6.0) * 1.3;
        return a * step(0.7, hash1(c.x + 11.0)) * step(c.y, len) * step(len - 6.0, c.y) * 0.16 + a * step(0.7, hash1(c.x + 11.0)) * step(c.y, len) * 0.04;
    } else if (id == 11) {    // Biom-Karte rollt vorbei
        float n = noise(vec2(c.x * 0.1 + ts * 0.3, c.y * 0.1));
        return (n < 0.45 ? b : n < 0.6 ? a : hi) * 0.05;
    } else if (id == 12) {    // Lichtschaechte durch das Laub
        float sh = step(0.8, noise(vec2(c.x * 0.3 - c.y * 0.15 + ts * 0.2, 1.0)));
        return mix(hi, a, 0.4) * sh * 0.1;
    } else if (id == 13) {    // Sand rieselt in Saeulen
        float col = c.x, y = mod(c.y - ts * 8.0 * (0.5 + hash1(col)), 30.0);
        return mix(wr, hi, 0.4) * step(y, 2.0) * step(0.6, hash1(col + 4.0)) * 0.13 + mix(wr, hi, 0.4) * step(uSize.y / 6.0 - 3.0, c.y) * 0.06;
    } else if (id == 14) {    // Kristallglanz: einzelne Bloecke blitzen auf
        return mix(b, hi, 0.6) * step(0.97, hash(c + floor(ts * 3.0))) * 0.4;
    }
    // 15: Fackelschein flackert vom Boden
    float fl = 0.8 + 0.2 * step(0.5, hash1(floor(t * 6.0)));
    return mix(wr, a, uv.y) * step(1.0 - 0.45 * fl, floor(uv.y * 10.0) / 10.0) * (floor(uv.y * 10.0) / 10.0) * 0.12;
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
