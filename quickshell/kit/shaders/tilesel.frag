// Kacheln im Launcher je Theme: uKind 0 = ruhige Kachel, 1 = gleitende Auswahl (lebt mit uT),
// uPress 0..1 = kurzer Druck beim Starten. Rahmen uM px um die Kachel herum fuer Schein und Ornamente.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;
    float uM;
    float uR;
    float uT;
    float uKind;
    float uStyle;
    float uPress;
    vec4 uAcc;
    vec4 uAcc2;
    vec4 uHot;
    vec4 uLine;
};

float sdRR(vec2 p, vec2 h, float r) {
    vec2 q = abs(p) - (h - vec2(r));
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float line(float d, float w) { return 1.0 - smoothstep(w * 0.5 - 0.6, w * 0.5 + 0.6, abs(d)); }
float fill(float d) { return 1.0 - smoothstep(-0.6, 0.6, d); }
float glow(float d, float g) { return exp(-max(d, 0.0) / g); }
vec4 add(vec4 o, vec3 c, float a) { a = clamp(a, 0.0, 1.0); return vec4(o.rgb + c * a, max(o.a, a)); }
vec4 over(vec4 o, vec3 c, float a) { a = clamp(a, 0.0, 1.0); return o * (1.0 - a) + vec4(c * a, a); }
// Umfang (px im Uhrzeigersinn ab oben links) fuer Punkte nahe der Kante
float perim(vec2 q, vec2 S) {
    float dt = q.y, db = S.y - q.y, dl = q.x, dr = S.x - q.x;
    float m = min(min(dt, db), min(dl, dr));
    if (m == dt) return q.x;
    if (m == dr) return S.x + q.y;
    if (m == db) return S.x + S.y + (S.x - q.x);
    return 2.0 * S.x + S.y + (S.y - q.y);
}

void main() {
    vec2 p = qt_TexCoord0 * uSize;
    vec2 S = uSize - 2.0 * uM;
    vec2 q = p - vec2(uM);
    vec2 c = q - S * 0.5;
    int st = int(uStyle + 0.5);
    bool sel = uKind > 0.5;
    float d = sdRR(c, S * 0.5, uR);
    float P = 2.0 * (S.x + S.y);
    float s = perim(clamp(q, vec2(0.0), S), S);
    vec3 a = uAcc.rgb, b = uAcc2.rgb;
    float br = sel ? 1.0 : 0.0;
    float press = uPress;
    vec4 o = vec4(0.0);

    if (st == 0) {                                // Tokyo Night: Neonklammern, Scanlinie
        vec3 g = mix(a, b, clamp(q.x / S.x, 0.0, 1.0));
        vec2 e = min(q, S - q);
        float arm = sel ? 16.0 + 3.0 * sin(uT * 3.0) : 9.0;
        float corner = (1.0 - smoothstep(arm - 1.0, arm, max(e.x, e.y))) * line(d, sel ? 2.0 : 1.2);
        o = add(o, g, corner * (sel ? 1.0 : 0.35));
        if (sel) {
            o = add(o, g, fill(d) * 0.08);
            o = add(o, g, glow(d, 9.0) * step(0.0, d) * 0.35);
            o = add(o, g, line(q.y - S.y + 1.0, 2.0) * step(0.0, q.x) * step(q.x, S.x) * 0.8);
        }
    } else if (st == 1) {                         // Gruvbox: Reiterkarte mit Farbstreifen unten
        float x = q.x / S.x;
        vec3 stripe = x < 0.25 ? vec3(0.996, 0.502, 0.098) : x < 0.5 ? vec3(0.98, 0.741, 0.184) : x < 0.75 ? vec3(0.722, 0.733, 0.149) : vec3(0.514, 0.647, 0.596);
        o = over(o, uLine.rgb, fill(d) * (sel ? 0.22 : 0.07));
        o = add(o, a, line(d, 1.2) * (sel ? 0.9 : 0.15));
        float bar = fill(d) * step(S.y - (sel ? 5.0 : 2.0), q.y);
        o = over(o, stripe, bar * (sel ? 1.0 : 0.45));
        if (sel) o = add(o, a, glow(d, 7.0) * step(0.0, d) * 0.3);
    } else if (st == 2) {                         // Nord: Frostring, ruhig atmend
        float bre = 0.5 + 0.5 * sin(uT * 1.6);
        o = over(o, vec3(0.925, 0.937, 0.957), fill(d) * (sel ? 0.07 : 0.025));
        o = add(o, a, line(d, sel ? 1.6 : 1.0) * (sel ? 0.85 : 0.18));
        if (sel) {
            o = add(o, a, glow(d, 12.0 + 4.0 * bre) * step(0.0, d) * 0.4);
            float frost = fill(d) * exp(d / 10.0) * 0.18;
            o = add(o, vec3(0.9, 0.95, 1.0), frost);
        }
    } else if (st == 3) {                         // Blockwelt: Inventarfeld mit Kante
        float d0 = sdRR(c, S * 0.5, 0.0);
        float inside = fill(d0);
        o = over(o, vec3(0.545), inside * 0.16);
        float tl = (1.0 - smoothstep(2.5, 3.5, min(q.x, q.y))) * inside;
        float rb = (1.0 - smoothstep(2.5, 3.5, min(S.x - q.x, S.y - q.y))) * inside;
        o = over(o, vec3(0.216), tl * 0.85);
        o = over(o, vec3(1.0), rb * 0.55);
        if (sel) {
            float fr = fill(d0 - 4.0) * (1.0 - fill(d0)) ;
            o = over(o, vec3(1.0), fr * 0.95);
            o = over(o, vec3(1.0), inside * 0.10);
        }
    } else if (st == 4) {                         // Catppuccin: Pastellpille, Regenbogen laeuft um
        float h = fract(s / P - uT * 0.12);
        vec3 r = h < 0.33 ? mix(vec3(0.961, 0.761, 0.906), vec3(0.98, 0.702, 0.529), h * 3.0)
               : h < 0.66 ? mix(vec3(0.98, 0.702, 0.529), vec3(0.537, 0.863, 0.922), h * 3.0 - 1.0)
               : mix(vec3(0.537, 0.863, 0.922), vec3(0.961, 0.761, 0.906), h * 3.0 - 2.0);
        o = over(o, a, fill(d) * (sel ? 0.14 : 0.04));
        o = add(o, sel ? r : a, line(d, sel ? 2.2 : 1.0) * (sel ? 1.0 : 0.15));
        if (sel) o = add(o, r, glow(d, 10.0) * step(0.0, d) * 0.3);
    } else if (st == 5) {                         // Gothic: Silberrahmen mit Rauten, Glut innen
        o = over(o, vec3(0.04, 0.03, 0.035), fill(d) * (sel ? 0.4 : 0.15));
        o = add(o, a, line(d, 1.0) * (sel ? 0.9 : 0.2));
        if (sel) {
            o = add(o, a, line(d + 4.0, 0.8) * 0.4);
            vec2 e = abs(c) - S * 0.5;
            float dia = abs(e.x) + abs(e.y);
            o = add(o, a, (1.0 - smoothstep(4.5, 6.0, dia)));
            o = add(o, uHot.rgb, fill(d) * exp(-(S.y - q.y) / 22.0) * 0.16);
        }
    } else if (st == 6) {                         // Nothing: Punktring, roter Punkt
        float dots = 1.0 - smoothstep(0.9, 1.7, length(vec2(mod(s, 6.0) - 3.0, d)));
        o = add(o, vec3(1.0), dots * (sel ? 0.9 : 0.12));
        if (sel) {
            vec2 rp = vec2(S.x - 9.0, 9.0);
            float blink = 0.55 + 0.45 * sin(uT * 3.0);
            o = over(o, uHot.rgb, (1.0 - smoothstep(2.6, 3.6, length(q - rp))) * blink);
        }
    } else {                                      // Matugen: Tonflaeche, Form morpht weich
        float rr = sel ? mix(uR, min(S.x, S.y) * 0.32, 0.5 + 0.5 * sin(uT * 1.2)) : uR;
        float dm = sdRR(c, S * 0.5, rr);
        o = over(o, a, fill(dm) * (sel ? 0.2 : 0.05));
        if (sel) o = add(o, a, line(dm, 2.0) * 0.9);
    }
    // Druck: kurzer Lichtblitz in der Kachel
    o = add(o, mix(a, vec3(1.0), 0.4), fill(d) * press * 0.35);
    fragColor = vec4(min(o.rgb, vec3(1.0)), clamp(o.a, 0.0, 1.0)) * qt_Opacity;
}
