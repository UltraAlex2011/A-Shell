// Enthuellung des Inhalts beim Oeffnen/Schliessen je Theme (uP 0 = verborgen, 1 = ganz da).
// Die Kante der Enthuellung leuchtet kurz in der Akzentfarbe; alles weich, keine harten Schwellen.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;
    float uP;
    float uStyle;
    vec4 uAcc;
    vec4 uAcc2;
};
layout(binding = 1) uniform sampler2D source;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

void main() {
    vec2 uv = qt_TexCoord0;
    vec2 px = uv * uSize;
    float p = clamp(uP, 0.0, 1.0);
    int st = int(uStyle + 0.5);
    float m = 0.0;       // sichtbarer Anteil 0..1
    float e = 0.0;       // Leuchten an der Front
    vec2 off = vec2(0.0);

    if (st == 0) {                       // Scanlinie von oben, Farbversatz an der Front
        float y = p * (uSize.y + 60.0) - 30.0;
        m = 1.0 - smoothstep(y - 14.0, y, px.y);
        e = exp(-abs(px.y - y) / 4.0);
        off = vec2(e * 4.0, 0.0);
    } else if (st == 1) {                // Roehre: von der waagerechten Mitte nach oben und unten
        float h = p * (uSize.y * 0.5 + 20.0);
        float d = abs(px.y - uSize.y * 0.5);
        m = 1.0 - smoothstep(h - 10.0, h, d);
        e = exp(-abs(d - h) / 5.0) * (0.6 + 0.4 * sin(px.y * 2.0));
    } else if (st == 2) {                // Frost: Rauschen taut von oben weg
        float n = noise(px / 26.0) * 0.6 + noise(px / 9.0) * 0.4;
        float t = n * 0.55 + uv.y * 0.45;
        m = smoothstep(t - 0.08, t, p * 1.1);
        e = (1.0 - smoothstep(0.0, 0.08, abs(p * 1.1 - t - 0.04))) * 0.8;
    } else if (st == 3) {                // Bloecke: 16-px-Felder kippen nacheinander ein
        vec2 cell = floor(px / 16.0);
        float k = hash(cell) * 0.35 + cell.y * 16.0 / uSize.y * 0.65;
        float a = smoothstep(k, k + 0.12, p * 1.12);
        vec2 f = fract(px / 16.0) - 0.5;
        float sq = 1.0 - smoothstep(a * 0.5 - 0.04, a * 0.5, max(abs(f.x), abs(f.y)));
        m = a >= 0.999 ? 1.0 : sq;
        e = a * (1.0 - a) * 3.0;
    } else if (st == 4) {                // Bluete: weicher Kreis aus der Island oben in der Mitte
        float r = p * length(uSize) * 0.85;
        float d = length(px - vec2(uSize.x * 0.5, -20.0));
        m = 1.0 - smoothstep(r - 60.0, r, d);
        e = exp(-abs(d - r + 30.0) / 22.0) * 0.8;
    } else if (st == 5) {                // Fluegeltuer: oeffnet von der Mitte zu den Seiten
        float w = p * (uSize.x * 0.5 + 30.0);
        float d = abs(px.x - uSize.x * 0.5);
        m = 1.0 - smoothstep(w - 18.0, w, d);
        e = exp(-abs(d - w + 6.0) / 6.0);
    } else if (st == 6) {                // Punktraster: Punkte wachsen, bis sie sich schliessen
        vec2 g = mod(px, 10.0) - 5.0;
        float k = uv.y * 0.4 + hash(floor(px / 10.0)) * 0.2;
        float a = smoothstep(k, k + 0.4, p * 1.0 + 0.2 * p);
        float rr = a * 7.2;
        m = 1.0 - smoothstep(rr - 0.8, rr + 0.2, length(g));
        if (a > 0.98) m = 1.0;
        e = a * (1.0 - a) * 2.0;
    } else {                             // Material: Welle aus der Island, scharfe Front mit Tonfarbe
        float r = p * length(uSize) * 0.95;
        float d = length(px - vec2(uSize.x * 0.5, 0.0));
        m = 1.0 - smoothstep(r - 2.0, r, d);
        e = exp(-abs(d - r) / 10.0) * 0.6;
    }
    vec4 c = texture(source, uv);
    if (off.x > 0.01) {                  // Farbversatz nur an der Front
        vec4 cr = texture(source, uv + off / uSize);
        vec4 cb = texture(source, uv - off / uSize);
        c = vec4(cr.r, c.g, cb.b, max(c.a, max(cr.a, cb.a)));
    }
    vec3 glowCol = mix(uAcc.rgb, uAcc2.rgb, uv.x);
    float edge = clamp(e, 0.0, 1.0) * (1.0 - p * p) * 0.9;
    vec4 o = c * m;
    o.rgb += glowCol * edge * 0.55 * max(o.a, 0.25);
    o.a = max(o.a, edge * 0.35);
    fragColor = o * qt_Opacity;
}
