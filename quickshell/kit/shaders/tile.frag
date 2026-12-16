// Flaeche einer Kachel: leicht angehobene Flaeche, eine Haarlinie, zartes Licht von oben (Licht kommt von
// oben), beim Zeigen hellt die Linie im Akzent auf. Darin eine dunkle, langsame Hintergrundbewegung je
// Theme - so gedaempft, dass Schrift darueber immer gut lesbar bleibt. uHole bleibt frei (dort zeichnet
// das Muster des Designs). Kanten ueber ~1 px geglaettet.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;
    float uR;
    float uT;
    float uSeed;
    float uHov;
    float uStyle;
    float uFx;
    vec4 uHole;
    float uSee;      // Durchsicht der Flaeche 0..1 (Modul-Ebene darunter scheint durch)
    vec4 uBase;      // Flaechenfarbe
    vec4 uLine;      // Haarlinie
    vec4 uAcc;
    vec4 uAcc2;
};

float sdRR(vec2 p, vec2 h, float r) {
    vec2 q = abs(p) - (h - vec2(r));
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { return 0.55 * noise(p) + 0.3 * noise(p * 2.07 + 3.1) + 0.15 * noise(p * 4.13 + 7.7); }

// Hintergrundbewegung: Farbe (rgb) und Staerke 0..1, je Theme ein eigenes Bild
vec4 ambient(vec2 uv, vec2 px, float t, int st, float sd) {
    vec3 a = uAcc.rgb, b = uAcc2.rgb;
    if (st == 0) {            // Neon-Dunst: zwei weiche Lichtbaender ziehen wie Stadtlicht im Nebel
        float y1 = 0.35 + 0.15 * sin(t * 0.13 + sd * 6.0) + 0.08 * (fbm(vec2(uv.x * 2.0 + t * 0.05, sd)) - 0.5);
        float y2 = 0.72 + 0.12 * sin(t * 0.09 + sd * 3.0 + 2.0);
        float k1 = exp(-pow((uv.y - y1) / 0.16, 2.0)), k2 = exp(-pow((uv.y - y2) / 0.12, 2.0));
        return vec4(a * k1 + b * k2, max(k1, k2));
    } else if (st == 1) {     // Abendglut: warme Waerme steigt flimmernd von unten
        float f = fbm(vec2(uv.x * 3.0 + sd * 5.0, uv.y * 2.0 - t * 0.12));
        float k = smoothstep(0.1, 1.0, uv.y) * (0.55 + 0.45 * f);
        return vec4(mix(b, a, uv.y), k);
    } else if (st == 2) {     // Polarlicht: weiche Vorhaenge wandern
        float x = uv.x + 0.1 * sin(uv.y * 3.0 + t * 0.2 + sd * 6.0);
        float f = fbm(vec2(x * 4.0 + t * 0.04, sd * 3.0));
        float k = smoothstep(0.45, 0.85, f) * smoothstep(1.0, 0.0, uv.y);
        return vec4(mix(a, b, f), k);
    } else if (st == 3) {     // Wolkenzug: grosse Pixelwolken ziehen vorbei
        vec2 c = floor((px + vec2(t * 6.0 + sd * 400.0, 0.0)) / 8.0);
        float f = fbm(c * vec2(0.06, 0.12));
        return vec4(mix(a, vec3(0.8), 0.5), smoothstep(0.5, 0.62, f));
    } else if (st == 4) {     // Pastell-Tropfen: weiche Kugeln treiben umeinander
        vec2 c1 = vec2(0.3 + 0.2 * sin(t * 0.11 + sd * 6.0), 0.4 + 0.25 * cos(t * 0.13 + sd));
        vec2 c2 = vec2(0.7 + 0.2 * cos(t * 0.09 + sd * 4.0), 0.6 + 0.2 * sin(t * 0.12 + sd * 2.0));
        vec2 r = uSize / max(uSize.x, uSize.y);
        float f1 = exp(-dot((uv - c1) * r, (uv - c1) * r) * 9.0), f2 = exp(-dot((uv - c2) * r, (uv - c2) * r) * 9.0);
        return vec4(a * f1 + b * f2, max(f1, f2));
    } else if (st == 5) {     // Kerzenschein und Rauch: Glut von unten, Rauch zieht hoch
        float glow = smoothstep(0.3, 1.0, uv.y) * (0.75 + 0.25 * sin(t * 2.1 + sd * 9.0) * sin(t * 3.7));
        float smoke = smoothstep(0.5, 0.8, fbm(vec2(uv.x * 3.0 + sd * 7.0, uv.y * 2.5 + t * 0.15)));
        return vec4(b * glow + a * smoke * 0.6, max(glow, smoke * 0.6));
    } else if (st == 6) {     // Tinte: grau, fliesst langsam
        float f = fbm(vec2(uv.x * 2.5 + fbm(uv * 3.0 + t * 0.03) * 1.5, uv.y * 2.5 + sd * 4.0));
        return vec4(vec3(1.0), smoothstep(0.45, 0.8, f));
    }
    // Tonwellen (Material): drei weiche Wellen uebereinander
    float k = 0.0; vec3 c = vec3(0.0);
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float y = 0.55 + fi * 0.13 + 0.06 * sin(uv.x * (4.0 + fi) + t * (0.25 + fi * 0.08) + sd * 6.0 + fi);
        float w = smoothstep(y - 0.01, y + 0.01, uv.y);
        k = max(k, w * (0.5 - fi * 0.12));
        c = mix(c, i == 1 ? b : a, w);
    }
    return vec4(c, k);
}

void main() {
    vec2 px = qt_TexCoord0 * uSize;
    vec2 uv = qt_TexCoord0;
    float d = sdRR(px - uSize * 0.5, uSize * 0.5 - 0.5, uR);
    float inside = 1.0 - smoothstep(-0.6, 0.6, d);
    // Fenster fuer das Muster des Designs frei lassen
    float hole = 0.0;
    if (uHole.z > 0.0) {
        vec2 hq = px - (uHole.xy + uHole.zw * 0.5);
        hole = 1.0 - smoothstep(-0.6, 0.6, sdRR(hq, uHole.zw * 0.5, 3.0));
    }
    int st = int(uStyle + 0.5);
    vec3 col = uBase.rgb;
    // Licht von oben: die obere Haelfte eine Spur heller
    col += vec3(0.02) * smoothstep(0.6, 0.0, uv.y);
    // Hintergrundbewegung, stark gedaempft (beim Zeigen eine Spur lebhafter)
    vec4 am = ambient(uv, px, uT, st, uSeed);
    col += am.rgb * am.a * (0.055 + 0.025 * uHov) * uFx;
    float a = inside * (1.0 - hole) * (1.0 - uSee);
    vec4 o = vec4(col * a, a);
    // Haarlinie, oben einen Hauch heller; beim Zeigen Richtung Akzent
    float lw = 1.0 - smoothstep(0.0, 1.2, abs(d + 0.5));
    vec3 lc = mix(uLine.rgb * (1.0 + 0.35 * smoothstep(0.5, 0.0, uv.y)), uAcc.rgb, 0.55 * uHov);
    float la = lw * mix(0.75, 1.0, uHov);
    o = o * (1.0 - la) + vec4(lc * la, la);
    fragColor = o * qt_Opacity;
}
