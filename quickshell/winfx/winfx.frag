// Fenster-Effekte: ein Effekt je Theme zu Oeffnen und Schliessen, gezeichnet um das Fenster herum
// (Fokuswechsel ohne eigenen Effekt). Alles weich geglaettet (keine
// harten Schwellen auf Kanten), Ausgabe vormultipliziert.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;     // Groesse des Effekts (Fenster + uM rundum)
    float uM;       // Rand um das Fenster
    float uR;       // Eckradius des Fensters
    float uT;       // Fortschritt 0..1
    float uKind;    // 0 Oeffnen, 1 Schliessen
    float uStyle;   // Theme 0..7
    float uSeed;
    vec4 uC0;       // Farben des Themes (Akzent, zweiter Akzent, dritte, vierte)
    vec4 uC1;
    vec4 uC2;
    vec4 uC3;
    vec4 uHot;      // Signalfarbe (Nothing-Rot, Gothic-Karmin ...)
};

float sdRR(vec2 p, vec2 h, float r) {
    vec2 q = abs(p) - (h - vec2(r));
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed * 17.31) * 43758.5453); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { return 0.55 * noise(p) + 0.3 * noise(p * 2.1) + 0.15 * noise(p * 4.3); }
// weiche Linie der Breite w (px) auf d = 0: ~1 px Uebergang, nie eine Treppe
float line(float d, float w) { return 1.0 - smoothstep(w * 0.5 - 0.6, w * 0.5 + 0.6, abs(d)); }
float glow(float d, float g) { return exp(-max(d, 0.0) / g); }
float easeOut(float t) { return 1.0 - pow(1.0 - clamp(t, 0.0, 1.0), 3.0); }
float bump(float t) { return sin(3.14159 * clamp(t, 0.0, 1.0)); }

// Lage auf dem Umfang (px, im Uhrzeigersinn ab oben links) fuer einen Punkt nahe der Kante
float perim(vec2 q, vec2 S) {
    float dt = q.y, db = S.y - q.y, dl = q.x, dr = S.x - q.x;
    float m = min(min(dt, db), min(dl, dr));
    if (m == dt) return clamp(q.x, 0.0, S.x);
    if (m == dr) return S.x + clamp(q.y, 0.0, S.y);
    if (m == db) return S.x + S.y + clamp(S.x - q.x, 0.0, S.x);
    return 2.0 * S.x + S.y + clamp(S.y - q.y, 0.0, S.y);
}
// Punkt auf dem Umfang zu einer Bogenlaenge s
vec2 perimPt(float s, vec2 S) {
    float P = 2.0 * (S.x + S.y);
    s = mod(s, P);
    if (s < S.x) return vec2(s, 0.0);
    if (s < S.x + S.y) return vec2(S.x, s - S.x);
    if (s < 2.0 * S.x + S.y) return vec2(S.x - (s - S.x - S.y), S.y);
    return vec2(0.0, S.y - (s - 2.0 * S.x - S.y));
}
// Abstand entlang des Umfangs von a nach b (vorwaerts)
float ahead(float a, float b, float P) { return mod(b - a + P, P); }

vec4 over(vec4 base, vec3 c, float a) { a = clamp(a, 0.0, 1.0); return base * (1.0 - a) + vec4(c * a, a); }
vec4 add(vec4 base, vec3 c, float a) { a = clamp(a, 0.0, 1.0); return vec4(base.rgb + c * a, max(base.a, a)); }

void main() {
    vec2 p = qt_TexCoord0 * uSize;
    vec2 S = uSize - 2.0 * uM;               // Window
    vec2 q = p - vec2(uM);                    // 0..S im Fenster
    vec2 c = q - S * 0.5;
    float d = sdRR(c, S * 0.5, uR);           // < 0 innen
    float t = clamp(uT, 0.0, 1.0);
    float P = 2.0 * (S.x + S.y);
    float s = perim(q, S);
    int st = int(uStyle + 0.5), k = int(uKind + 0.5);
    vec4 o = vec4(0.0);
    vec3 a = uC0.rgb, b = uC1.rgb;
    float fade = 1.0 - smoothstep(0.6, 1.0, t);

    if (st == 0) {                            // Tokyo Night: Neon
        vec3 g = mix(a, b, clamp(q.x / S.x, 0.0, 1.0));
        if (k == 0) {                         // Scanlinie zieht das Fenster auf, Klammern rasten ein
            float ys = mix(-0.05, 1.05, easeOut(t * 1.25)) * S.y;
            float band = exp(-abs(q.y - ys) / 5.0) * (1.0 - smoothstep(-1.0, 0.5, d));
            o = add(o, g, band * 0.55 * fade);
            o = add(o, g, line(d, 1.6) * (1.0 - smoothstep(ys - 1.0, ys + 1.0, q.y)) * fade);
            o = add(o, g, glow(d, 10.0) * step(0.0, d) * 0.35 * fade);
            vec2 e = min(q, S - q);
            float corner = step(min(e.x, e.y), 2.0) * step(max(e.x, e.y), 28.0 * easeOut(t * 2.0));
            o = add(o, mix(b, vec3(1.0), 0.3), corner * line(d, 3.0) * (1.0 - smoothstep(0.8, 1.0, t)));
        } else if (k == 1) {                  // Ausschalten wie eine Roehre: Linie, dann Punkt
            float sy = 1.0 - smoothstep(0.0, 0.5, t), sx = 1.0 - smoothstep(0.45, 0.85, t) * 0.985;
            vec2 h = vec2(max(S.x * 0.5 * sx, 2.0), max(S.y * 0.5 * sy, 1.0));
            float dd = sdRR(c, h, min(uR, h.y));
            float core = 1.0 - smoothstep(-0.5, 1.0, dd);
            o = add(o, g, core * smoothstep(0.05, 0.4, t) * (1.0 - smoothstep(0.85, 1.0, t)));
            o = add(o, g, glow(dd, 14.0) * 0.6 * (1.0 - smoothstep(0.7, 1.0, t)));
        }
    } else if (st == 1) {                     // Gruvbox: warme Roehre
        if (k == 0) {                         // Einschalten: Strich in der Mitte geht auf, Phosphor-Rand
            float oy = easeOut(t * 2.2);
            vec2 h = vec2(S.x * 0.5, max(S.y * 0.5 * oy, 1.0));
            float dd = sdRR(c, h, min(uR, h.y));
            vec3 g = mix(a, b, 0.5 + 0.5 * sin(q.x * 0.01 + t * 3.0));
            o = add(o, g, line(dd, 2.0) * fade);
            o = add(o, g, glow(dd, 16.0) * step(0.0, dd) * 0.4 * fade);
            float scan = 0.5 + 0.5 * sin(q.y * 2.09);
            o = add(o, b, (1.0 - smoothstep(-1.0, 0.5, dd)) * scan * 0.10 * (1.0 - smoothstep(0.2, 0.7, t)));
        } else if (k == 1) {                  // Glut: der Rand zerfaellt in Funken, die aufsteigen
            vec2 qq = q + vec2(0.0, t * t * 70.0 * fbm(q * 0.05));
            float dd = sdRR(qq - S * 0.5, S * 0.5, uR);
            float n = fbm(qq * 0.08 + uSeed);
            float keep = smoothstep(t * 1.2 - 0.15, t * 1.2, n);
            vec3 g = mix(b, a, smoothstep(0.2, 0.8, t));
            o = add(o, g, line(dd, 2.4) * keep * (1.0 - t));
            o = add(o, uHot.rgb, glow(abs(dd), 6.0) * keep * 0.45 * (1.0 - t));
        }
    } else if (st == 2) {                     // Nord: Frost
        float fr = fbm(q * 0.06 + uSeed * 3.0);
        if (k == 0) {                         // Eis waechst aus den Ecken ueber die Kanten
            vec2 e = min(q, S - q);
            float reach = easeOut(t * 1.4) * max(S.x, S.y) * 0.55;
            float along = max(e.x, e.y);
            float grow = 1.0 - smoothstep(reach - 20.0, reach, along + fr * 30.0);
            o = add(o, mix(a, vec3(0.93, 0.95, 0.97), 0.35), line(d, 2.0) * grow * fade);
            o = add(o, a, glow(d, 12.0) * step(0.0, d) * grow * 0.35 * fade);
            float rime = exp(d / 14.0) * (1.0 - smoothstep(-0.5, 0.5, d)) * smoothstep(0.45, 0.75, fr);
            o = add(o, vec3(0.9, 0.95, 1.0), rime * grow * 0.35 * (1.0 - smoothstep(0.3, 0.9, t)));
        } else if (k == 1) {                  // Der Rand zerstaeubt zu Schnee
            vec2 qq = q - vec2(0.0, t * 26.0 * fr);
            float dd = sdRR(qq - S * 0.5, S * 0.5, uR);
            float keep = smoothstep(t - 0.1, t + 0.05, fbm(qq * 0.12));
            o = add(o, mix(a, vec3(1.0), 0.4), line(dd, 1.8) * keep * (1.0 - t));
            float flake = smoothstep(0.82, 0.9, hash(floor(qq / 3.0))) * glow(dd, 8.0) * (1.0 - t);
            o = add(o, vec3(0.92, 0.96, 1.0), flake * step(0.0, dd) * 0.8);
        }
    } else if (st == 3) {                     // Blockwelt: Bloecke
        float B = 8.0;
        vec2 cell = floor(q / B), cq = (cell + 0.5) * B;
        float db = sdRR(cq - S * 0.5, S * 0.5, 0.0);
        float ring = step(-B, db) * step(db, 0.0);          // Blockreihe direkt an der Kante
        vec2 f = fract(q / B);
        float edge = smoothstep(0.0, 0.14, f.x) * smoothstep(0.0, 0.14, f.y) * smoothstep(0.0, 0.14, 1.0 - f.x) * smoothstep(0.0, 0.14, 1.0 - f.y);
        float shade = mix(0.72, 1.12, step(f.x + f.y, 1.0));  // Licht oben links, Schatten unten rechts
        float hsh = hash(cell);
        vec3 g = mix(uC0.rgb, uC1.rgb, step(0.5, hsh)) * shade;
        if (k == 0) {                         // Rand setzt sich Block fuer Block zusammen
            float on = smoothstep(hsh, hsh + 0.08, t * 1.6);
            o = over(o, g, ring * on * edge * (1.0 - smoothstep(0.75, 1.0, t)));
        } else if (k == 1) {                  // Abbauen: Bloecke fallen mit Schwerkraft
            vec2 qq = q - vec2(0.0, t * t * 90.0 * (0.4 + hsh));
            vec2 c2 = floor(qq / B), cq2 = (c2 + 0.5) * B;
            float h2 = hash(c2);
            float r2 = step(-B, sdRR(cq2 - S * 0.5, S * 0.5, 0.0)) * step(sdRR(cq2 - S * 0.5, S * 0.5, 0.0), 0.0);
            vec2 f2 = fract(qq / B);
            float e2 = smoothstep(0.0, 0.14, f2.x) * smoothstep(0.0, 0.14, f2.y) * smoothstep(0.0, 0.14, 1.0 - f2.x) * smoothstep(0.0, 0.14, 1.0 - f2.y);
            vec3 g2 = mix(uC2.rgb, uC0.rgb, step(0.5, h2)) * mix(0.7, 1.1, step(f2.x + f2.y, 1.0));
            o = over(o, g2, r2 * e2 * (1.0 - smoothstep(h2 * 0.6, h2 * 0.6 + 0.35, t)));
        }
    } else if (st == 4) {                     // Catppuccin: Seifenblase in Pastell
        float hu = s / P;
        vec3 g = hu < 0.25 ? mix(uC0.rgb, uC1.rgb, hu * 4.0) : hu < 0.5 ? mix(uC1.rgb, uC2.rgb, hu * 4.0 - 1.0)
               : hu < 0.75 ? mix(uC2.rgb, uC3.rgb, hu * 4.0 - 2.0) : mix(uC3.rgb, uC0.rgb, hu * 4.0 - 3.0);
        if (k == 0) {                         // Ring loest sich vom Fenster und schwebt nach aussen
            float r = easeOut(t) * 34.0;
            o = add(o, g, line(d - r, mix(3.0, 1.0, t)) * (1.0 - t));
            o = add(o, g, line(d, 1.6) * fade);
            o = add(o, g, (1.0 - smoothstep(-1.0, 0.5, d)) * exp(d / 30.0) * 0.18 * (1.0 - t));
        } else if (k == 1) {                  // Ring zieht sich zur Mitte zusammen
            float r = easeOut(t) * min(S.x, S.y) * 0.45;
            o = add(o, g, line(d + r, mix(1.5, 3.5, t)) * (1.0 - t));
            o = add(o, g, glow(d + r, 10.0) * step(0.0, d + r) * (1.0 - smoothstep(-1.0, 0.5, d)) * 0.25 * (1.0 - t));
        }
    } else if (st == 5) {                     // Gothic: Tinte und Glut
        vec3 silver = uC0.rgb, crim = uHot.rgb;
        float s0 = S.x * 0.5;                 // Start oben in der Mitte
        float head = easeOut(t * 1.3) * P;
        float drawn = ahead(s0, s, P);
        if (k == 0) {                         // Silberlinie wird im Uhrzeigersinn gezogen, Glut an der Spitze
            float on = 1.0 - smoothstep(head - 2.0, head, drawn);
            o = add(o, silver, line(d, 1.8) * on * fade);
            o = add(o, silver, glow(abs(d), 5.0) * on * 0.3 * fade);
            vec2 hp = perimPt(s0 + head, S);
            float spark = exp(-length(q - hp) / 6.0) * (1.0 - smoothstep(0.7, 0.8, t));
            o = add(o, crim, spark * 1.2);
            o = add(o, mix(crim, vec3(1.0, 0.8, 0.6), 0.3), exp(-length(q - hp) / 2.0) * (1.0 - smoothstep(0.7, 0.8, t)));
            float rise = exp(-(S.y - q.y) / 40.0) * (1.0 - smoothstep(-1.0, 0.5, d));
            o = add(o, crim, rise * 0.2 * smoothstep(0.5, 0.8, t) * (1.0 - smoothstep(0.85, 1.0, t)));
        } else if (k == 1) {                  // Rauch: der Rand steigt verwirbelt auf
            vec2 qq = q + vec2(sin(q.y * 0.05 + t * 6.0) * 10.0 * t, t * 60.0 * fbm(q * 0.03));
            float dd = sdRR(qq - S * 0.5, S * 0.5, uR);
            float n = fbm(qq * 0.05 + vec2(0.0, t * 2.0));
            o = add(o, mix(crim, vec3(0.15), t), glow(abs(dd), 5.0) * n * (1.0 - t) * 0.9);
            o = add(o, silver, line(dd, 1.0) * (1.0 - smoothstep(0.0, 0.4, t)));
        }
    } else if (st == 6) {                     // Nothing: Punktmatrix und roter Punkt
        float dots = 1.0 - smoothstep(1.0, 2.0, length(vec2(mod(s, 7.0) - 3.5, d)));
        if (k == 0) {                         // roter Punkt umrundet das Fenster, gepunktete Spur bleibt
            float head = easeOut(t * 1.2) * P;
            float on = 1.0 - smoothstep(head - 4.0, head, s);
            o = add(o, vec3(1.0), dots * on * fade);
            vec2 hp = perimPt(head, S);
            float dot = 1.0 - smoothstep(4.0, 5.2, length(q - hp));
            o = over(o, uHot.rgb, dot * (1.0 - smoothstep(0.8, 0.95, t)));
        } else if (k == 1) {                  // Punkte gehen zufaellig aus, der rote Punkt schrumpft in der Mitte
            float h = hash(vec2(floor(s / 7.0), 3.0));
            o = add(o, vec3(1.0), dots * (1.0 - smoothstep(h * 0.7, h * 0.7 + 0.2, t)));
            float rr = 7.0 * (1.0 - easeOut(t));
            o = over(o, uHot.rgb, (1.0 - smoothstep(rr - 0.6, rr + 0.6, length(c))) * step(0.15, 1.0 - t));
        }
    } else {                                  // Matugen: Material-Welle
        float diag = length(S) * 0.55;
        if (k == 0) {                         // Welle aus der Mitte, Rand faerbt sich ein
            float r = easeOut(t) * diag;
            float inside = 1.0 - smoothstep(-0.5, 0.5, d);
            float front = line(length(c) - r, 3.0) * inside;
            o = add(o, a, front * 0.6 * (1.0 - t));
            o = add(o, a, (1.0 - smoothstep(r - 1.0, r + 1.0, length(c))) * inside * 0.10 * (1.0 - t));
            o = add(o, mix(a, b, 0.5), line(d, 2.0) * fade);
        } else if (k == 1) {                  // Welle zieht sich zusammen
            float r = (1.0 - easeOut(t)) * diag;
            float inside = 1.0 - smoothstep(-0.5, 0.5, d);
            o = add(o, b, line(length(c) - r, 2.5) * inside * (1.0 - t));
            o = add(o, a, line(d, 2.0) * (1.0 - smoothstep(0.0, 0.5, t)));
        }
    }
    // Schliessen nur angedeutet: deutlich leiser als Oeffnen (war zu hell)
    if (k == 1) o *= 0.35;
    fragColor = vec4(min(o.rgb, vec3(1.0)), clamp(o.a, 0.0, 1.0)) * qt_Opacity;
}
