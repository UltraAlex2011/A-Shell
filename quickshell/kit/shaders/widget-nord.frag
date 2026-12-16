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

// Nord: Arktis - Eis, Fjord, Polarnacht - 16 eigene Hintergruende
vec2 themePx(vec2 px) { return px; }

vec3 themeAnim(int id, vec2 uv, vec2 px, float t) {
    vec3 a = uAcc.rgb, b = uAcc2.rgb, hi = uHi.rgb, wr = uWarn.rgb;
    vec2 r = uSize / max(uSize.x, uSize.y), q = uv * r;
    if (id == 0) {            // Polarlicht: Vorhaenge wogen ueber den Himmel
        float x = uv.x + 0.15 * sin(uv.y * 2.5 + t * 0.25);
        float f = fbm(vec2(x * 3.0 + t * 0.06, 1.7));
        return mix(a, b, uv.y) * smoothstep(0.42, 0.8, f) * smoothstep(1.05, 0.15, uv.y) * (0.55 + 0.45 * noise(vec2(x * 60.0, t * 0.2))) * 0.22;
    } else if (id == 1) {     // Eisgrate wachsen
        float n = 1.0 - abs(fbm(q * 5.0 + vec2(0.0, t * 0.02)) * 2.0 - 1.0);
        return mix(a, hi, 0.4) * pow(n, 8.0) * 0.2;
    } else if (id == 2) {     // Schneeverwehung: feine Schlieren fegen waagerecht
        float y = uv.y * 30.0 + fbm(vec2(uv.x * 2.0 - t * 0.3, uv.y * 4.0)) * 4.0;
        return hi * smoothstep(0.9, 1.0, sin(y)) * fbm(vec2(uv.x * 4.0 - t * 0.6, uv.y * 8.0)) * 0.12;
    } else if (id == 3) {     // Gletscher: Hoehenlinien kriechen talwaerts
        float h = fbm(q * 2.0 + vec2(0.0, -t * 0.015)) * 14.0 + uv.y * 4.0;
        return mix(a, hi, 0.3) * seg((fract(h) - 0.5) * 9.0, 1.0) * 0.12;
    } else if (id == 4) {     // Fjordnebel: Schichten liegen uebereinander und treiben
        vec3 o = vec3(0.0);
        for (int i = 0; i < 3; i++) { float fi = float(i); o += mix(a, b, fi / 2.0) * smoothstep(0.45, 0.8, fbm(vec2(uv.x * 2.0 + t * (0.02 + fi * 0.015), uv.y * 6.0 + fi * 3.0))) * exp(-abs(uv.y - 0.4 - fi * 0.2) * 5.0) * 0.09; }
        return o;
    } else if (id == 5) {     // Eisschollen: Risse driften langsam
        vec2 p = q * 5.0 + vec2(t * 0.03, 0.0);
        float cr = 1.0 - smoothstep(0.0, 0.06, abs(noise(p) - noise(p + 3.7)));
        return mix(hi, a, 0.4) * cr * 0.16;
    } else if (id == 6) {     // Gezeiten am vereisten Ufer
        float y = 0.6 + 0.12 * sin(t * 0.3) + 0.02 * sin(uv.x * 18.0 + t);
        return a * smoothstep(y, y + 0.02, uv.y) * 0.06 + hi * exp(-abs(uv.y - y) * 70.0) * smoothstep(0.5, 0.8, fbm(vec2(uv.x * 10.0 + t * 0.2, t * 0.1))) * 0.16;
    } else if (id == 7) {     // Kaelteschimmer: kalter Glanz zieht diagonal
        float sh = exp(-pow((uv.x + uv.y) * 0.5 - fract(t * 0.07) * 1.4 + 0.2, 2.0) * 90.0);
        return mix(a, hi, 0.6) * sh * 0.14 + a * 0.02;
    } else if (id == 8) {     // Bergketten im Nebel ziehen in Ebenen
        vec3 o = vec3(0.0);
        for (int i = 0; i < 3; i++) { float fi = float(i), y = 0.45 + fi * 0.17 + 0.1 * abs(sin(uv.x * (3.0 + fi) + fi + t * (0.02 + fi * 0.02)));
            o += mix(hi, a, fi / 2.0) * (smoothstep(y, y + 0.01, uv.y) * 0.03 + exp(-abs(uv.y - y) * 110.0) * 0.08); }
        return o;
    } else if (id == 9) {     // kaltes Lichtnetz wie unter Eis
        vec2 p = q * 7.0; float c = 0.0;
        for (int i = 0; i < 3; i++) { p += vec2(sin(p.y * 1.2 - t * 0.3), cos(p.x * 1.3 + t * 0.25)) * 0.45; c += 1.0 / (1.0 + 45.0 * abs(sin(p.x) * sin(p.y))); }
        return mix(a, hi, 0.3) * smoothstep(0.4, 1.4, c) * 0.13;
    } else if (id == 10) {    // Wolkenzug ueber der Tundra
        return mix(a, hi, 0.3) * smoothstep(0.5, 0.78, fbm(q * vec2(2.5, 5.0) + vec2(t * 0.04, 0.0))) * 0.11;
    } else if (id == 11) {    // Eisblumen wachsen aus der Ecke
        vec2 d = q; float rr = length(d), an = atan(d.y, d.x);
        float br = 1.0 - abs(fbm(vec2(an * 6.0, rr * 4.0 - t * 0.05)) * 2.0 - 1.0);
        return hi * pow(br, 10.0) * smoothstep(0.9 + 0.1 * sin(t * 0.2), 0.1, rr) * 0.2;
    } else if (id == 12) {    // Nordlichtstrahlen: senkrechte Strahlen flimmern
        float ray = pow(noise(vec2(uv.x * 40.0, t * 0.3)), 3.0);
        return mix(b, a, uv.y) * ray * smoothstep(1.0, 0.0, uv.y) * 0.18;
    } else if (id == 13) {    // Eissee: weite Wellenringe
        vec2 c = vec2(0.5, 0.65) * r; float d = length((q - c) * vec2(1.0, 2.0));
        return mix(a, hi, 0.4) * pow(0.5 + 0.5 * sin(d * 50.0 - t * 1.2), 14.0) * smoothstep(0.8, 0.0, d) * 0.16;
    } else if (id == 14) {    // Pulverschnee-Fahnen wehen von einem Grat
        float ridge = 0.35 + 0.08 * sin(uv.x * 5.0);
        float plume = smoothstep(0.5, 0.85, fbm(vec2(uv.x * 4.0 - t * 0.5 - (uv.y - ridge) * 3.0, uv.y * 6.0)));
        return hi * plume * step(ridge, uv.y) * exp(-(uv.y - ridge) * 4.0) * 0.16 + a * seg((uv.y - ridge) * uSize.y, 1.2) * 0.12;
    }
    // 15: Atemhauch - ein Nebelring blueht auf und vergeht
    float ph = fract(t * 0.12), d = length(q - vec2(0.5) * r);
    return mix(hi, a, ph) * exp(-abs(d - ph * 0.6) * 18.0) * (1.0 - ph) * smoothstep(0.4, 0.9, fbm(q * 4.0 + t * 0.05)) * 0.3;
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
