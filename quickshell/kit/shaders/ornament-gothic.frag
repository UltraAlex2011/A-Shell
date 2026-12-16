// Kathedralen-Verzierung des Gothic-Dashboards, an den Kanten ausserhalb der Kacheln:
//  - ueber jedem Fluegel zwei Wimperge (Ziergiebel) mit Krabben, Kreuzblume und Dreipass aus farbigem Glas,
//    dazwischen und aussen schlanke Fialen
//  - unter jedem Fluegel ein Steinsims mit Kerzen; die Flammen flackern mit der CPU-Last, werden bei hoher
//    Last roter und neigen sich, wenn der Zeiger vorbeistreicht
//  - unter der Mittelflaeche ein haengender Massswerk-Fries mit einer kleinen Rose als Schliesse
// Masse in Pixeln der Dashboard-Flaeche (2560 x 1080, Fluegel 19..415 und 2146..2542, Mitte 660..1900).
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;      // 2560 x 1080
    float uT;        // laufende Zeit (s); steht bei abgeschalteten Effekten
    float uWing;     // Fluegel-Verzierung 0..1 (erscheint mit den Fluegeln)
    float uMid;      // Fries der Mitte 0..1
    float uCpu;      // CPU-Last 0..1
    vec4 uMouse;     // Zeiger x, y und geglaettete Geschwindigkeit vx, vy (px/s)
    vec2 uPanel;     // Mittelflaeche: linke Kante, Breite (unten bei 760)
    vec4 uStone;     // Stein-Kante (Linienton)
    vec4 uDark;      // Stein-Flaeche (dunkler Grund des Themes)
    vec4 uBlood;     // Blutrot
    vec4 uWax;       // Wachs (heller Ton des Themes)
    vec4 uFlame;     // Flammenkern (warmer Ton der Kerzenlicht-Palette)
};
layout(binding = 1) uniform sampler2D uWall;     // wallpaper, tiny (colors for the glass)

const float PI = 3.14159265;

float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }
float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
// Dreieck mit Spitze oben: Fuss y0, Spitze yt, halbe Breite hw (vorzeichenbehafteter Abstand, ungefaehr)
float gable(vec2 p, float y0, float yt, float hw) {
    float h = y0 - yt;
    vec2 n = normalize(vec2(h, -hw));
    return max(dot(vec2(abs(p.x), p.y - yt), n), p.y - y0);
}
// color of a glass piece: the strongest of three spots of the wallpaper (real tones, not averaged),
// brightened in the same tone; every fifth blood red like the theme
vec3 glass(float id) {
    vec3 best = vec3(0.0);
    float bs = -1.0;
    for (int k = 0; k < 3; k++) {
        vec2 uv = vec2(hash(id * 1.7 + 0.3 + float(k) * 7.1), hash(id * 2.9 + 1.1 + float(k) * 3.3)) * 0.9 + 0.05;
        vec3 c = textureLod(uWall, uv, 0.0).rgb;
        float mx = max(c.r, max(c.g, c.b)), sat = (mx - min(c.r, min(c.g, c.b))) / max(mx, 1e-3);
        if (sat * (0.3 + mx) > bs) { bs = sat * (0.3 + mx); best = c; }
    }
    best = best / max(max(best.r, max(best.g, best.b)), 0.08) * 0.85;
    return hash(id * 5.3) < 0.2 ? uBlood.rgb * 1.4 : best;
}

// Ergebnis vormultipliziert (Stein, Wachs, Glas); Licht von Glas und Flammen kommt additiv dazu (glow)
vec3 glow = vec3(0.0);
vec4 over(vec4 dst, vec3 c, float a) { return vec4(c * a + dst.rgb * (1.0 - a), a + dst.a * (1.0 - a)); }

// Fiale: Schaft mit Spitzhelm, Krabben und Kreuzblume; x Mitte, Fuss y0
vec4 pinnacle(vec2 p, float x, float y0, vec4 dst, float aa) {
    vec2 o = p - vec2(x, 0.0);
    float shaft = box(o - vec2(0.0, (y0 + 46.0) * 0.5), vec2(5.0, (y0 - 46.0) * 0.5), 1.0);
    float helm = gable(o, 48.0, 12.0, 7.0);
    float d = min(shaft, helm);
    for (int i = 0; i < 3; i++) {                                     // Krabben am Helm
        float yy = 40.0 - float(i) * 9.0, xx = 7.0 * (yy - 12.0) / 36.0 + 2.0;
        d = min(d, length(vec2(abs(o.x) - xx, o.y - yy)) - 2.2);
    }
    d = min(d, length(o - vec2(0.0, 9.0)) - 3.2);                     // Kreuzblume
    float f = 1.0 - smoothstep(-aa, aa, d);
    float edge = 1.0 - smoothstep(0.6, 0.6 + aa, abs(d));
    vec3 face = uDark.rgb * 1.6 + uStone.rgb * 0.08 * (1.0 - o.y / y0);
    dst = over(dst, face, f * 0.92);
    return over(dst, uStone.rgb * (0.55 + 0.45 * (1.0 - o.y / y0)), edge * 0.85);
}

// Krabbe: kleiner eingerollter Blatthaken (Sichel), oeffnet sich nach oben-aussen
float crocket(vec2 o, float side) {
    return max(length(o) - 3.4, -(length(o - vec2(1.6 * side, -1.6)) - 2.2));
}
// Wimperg ueber einer Kachel-Spalte: steiler Ziergiebel mit Blendmasswerk, Krabben und Kreuzblume;
// darin ein zweibahniges Lanzettfenster mit Dreipass darueber, alles aus farbigem Glas
vec4 wimperg(vec2 p, float cx, float id, vec4 dst, float aa) {
    vec2 o = p - vec2(cx, 0.0);
    float y0 = 86.0, yt = 10.0, hw = 62.0;
    float d = gable(o, y0, yt, hw);
    float dc = 1e9;
    for (int i = 0; i < 5; i++) {                                     // Krabben auf den Schraegen
        float t = (float(i) + 0.7) / 5.7, yy = mix(y0, yt, t) - 2.5, xx = mix(hw, 0.0, t) + 2.0;
        dc = min(dc, crocket(vec2(abs(o.x) - xx, o.y - yy), 1.0));
    }
    float fin = min(length(o - vec2(0.0, yt - 3.0)) - 3.4, min(length(o - vec2(0.0, yt - 9.0)) - 2.4,
                    length(vec2(abs(o.x) - 3.6, o.y - (yt - 4.5))) - 2.2));
    float shape = min(min(d, dc), fin);
    float f = 1.0 - smoothstep(-aa, aa, shape);
    float lit = 1.0 - clamp((o.y - yt) / (y0 - yt), 0.0, 1.0);        // Licht von oben
    vec3 face = uDark.rgb * 1.5 + uStone.rgb * (0.05 + 0.07 * lit);
    dst = over(dst, face, f * 0.94);
    // Blendmasswerk: eine zweite, eingerueckte Giebellinie
    float inner = abs(gable(o, y0 - 4.0, yt + 11.0, hw - 9.0)) ;
    dst = over(dst, uStone.rgb * (0.35 + 0.3 * lit), (1.0 - smoothstep(0.5, 0.5 + aa, inner)) * f * 0.8);
    float edge = 1.0 - smoothstep(0.6, 0.6 + aa, abs(shape));
    dst = over(dst, uStone.rgb * (0.45 + 0.55 * lit), edge * 0.9);
    // Fenster: zwei Lanzetten, darueber ein Dreipass
    float glassD = 1e9, leadD = 1e9, piece = 0.0;
    for (int k = 0; k < 2; k++) {
        float sx = (float(k) - 0.5) * 17.0;
        vec2 q = vec2(o.x - sx, o.y);
        float hwl = 6.5, tm = 70.0;
        float body = max(abs(q.x) - hwl, q.y - 84.0);
        float arch = max(length(vec2(q.x + hwl, q.y - tm)) - 2.0 * hwl, length(vec2(q.x - hwl, q.y - tm)) - 2.0 * hwl);
        float lan = q.y > tm ? body : max(arch, q.y - 84.0);
        if (lan < glassD) { glassD = lan; piece = float(k); }
        leadD = min(leadD, abs(lan));
    }
    vec2 oc = o - vec2(0.0, 44.0);
    float tre = 1e9;
    for (int i = 0; i < 3; i++) {
        float ang = float(i) * 2.0943951 - PI * 0.5;
        tre = min(tre, length(oc - vec2(cos(ang), sin(ang)) * 4.6) - 5.4);
    }
    if (tre < glassD) { glassD = tre; piece = 2.0 + floor(mod(atan(oc.y, oc.x) / 2.0943951 + 3.25, 3.0)); }
    leadD = min(leadD, abs(tre));
    float bar = abs(o.y - 77.0) - 0.6;                                // Quersprosse in den Lanzetten
    float gIn = (1.0 - smoothstep(-aa, aa, glassD)) * f;
    vec3 g = glass(id * 7.0 + piece + (o.y > 77.0 ? 9.0 : 0.0)) * (0.6 + 0.25 * noise(uT * 0.4 + id * 3.1 + piece) + 0.3 * uCpu);
    dst = over(dst, g, gIn * 0.95);
    glow += g * gIn * 0.18;
    float barD = piece < 2.0 && glassD < 0.0 ? bar : 1e9;
    float lead = (1.0 - smoothstep(0.5, 0.5 + aa, min(leadD, barD))) * f;
    return over(dst, uStone.rgb * 0.75, lead);
}

// Kerze auf dem Sims (Fuss y0): Wachs mit Tropfen, Docht, Flamme, Schein
vec4 candle(vec2 p, float x, float y0, float i, vec4 dst, float aa) {
    float h = 22.0 + 30.0 * hash(i * 3.7 + 1.0), w = 6.0 + 2.5 * hash(i * 5.1);
    vec2 o = p - vec2(x, y0);
    float wax = box(o - vec2(0.0, -h * 0.5), vec2(w, h * 0.5), 2.0);
    for (int k = 0; k < 2; k++) {                                     // Wachstropfen
        float dx = (hash(i * 9.0 + float(k)) - 0.5) * 2.0 * (w - 2.0), dl = 5.0 + 12.0 * hash(i * 4.0 + float(k) * 7.0);
        wax = min(wax, seg(o, vec2(dx, -h), vec2(dx, -h + dl)) - 1.6);
    }
    float fw = 1.0 - smoothstep(-aa, aa, wax);
    // runder Koerper: Licht von links, rechts im Schatten, oben vom eigenen Flammenlicht angewaermt
    float nx = clamp(o.x / w, -1.0, 1.0);
    float side = 0.35 + 0.65 * (0.5 + 0.5 * cos((nx + 0.45) * 1.6));
    vec3 waxc = uWax.rgb * side * (0.6 + 0.3 * smoothstep(0.0, -h, o.y)) + uFlame.rgb * 0.1 * clamp(1.0 - (o.y + h) / 8.0, 0.0, 1.0);
    dst = over(dst, waxc, fw);
    // Docht (die Flamme liegt darueber und laesst nur seinen Fuss sehen)
    float wick = 1.0 - smoothstep(0.4, 0.4 + aa, seg(o, vec2(0.0, -h), vec2(0.0, -h - 3.0)));
    dst = over(dst, uDark.rgb, wick * 0.9);
    // Flamme: flackert mit der Last, neigt sich vom vorbeistreichenden Zeiger weg
    float load = clamp(uCpu, 0.0, 1.0);
    float fl = 1.0 + (0.12 + 0.35 * load) * (noise(uT * (6.0 + 6.0 * load) + i * 13.0) - 0.5) * 2.0;
    float near = exp(-length(p - uMouse.xy) / 260.0);
    float lean = clamp(-uMouse.z * 0.004 * near, -6.0, 6.0) + (noise(uT * 1.7 + i * 5.0) - 0.5) * 2.0;
    float fh = (14.0 + 6.0 * load) * fl;
    vec2 fo = o - vec2(0.0, -h - 3.0);
    float ty = clamp(-fo.y / fh, 0.0, 1.0);
    fo.x -= lean * ty * ty;
    float rad = mix(4.2, 0.0, pow(ty, 0.8)) * (fo.y < 0.0 ? 1.0 : 0.0) + (fo.y >= 0.0 ? 4.2 : 0.0);
    float flame = fo.y >= 0.0 ? length(fo) - 4.2 : abs(fo.x) - rad;
    flame = max(flame, -fo.y - fh);
    float ff = 1.0 - smoothstep(-aa, aa, flame);
    vec3 hot = mix(uFlame.rgb, uBlood.rgb, smoothstep(0.7, 1.0, load));
    vec3 fc = mix(vec3(1.0, 0.97, 0.9), hot, smoothstep(0.15, 0.9, ty));
    dst = over(dst, fc, ff * 0.97);
    glow += hot * exp(-length(fo - vec2(0.0, -fh * 0.4)) / (26.0 + 18.0 * load)) * 0.22 * fl;
    return dst;
}

void main() {
    vec2 p = qt_TexCoord0 * uSize;
    float aa = 0.75;
    vec4 dst = vec4(0.0);

    // ---- Fluegel: Wimperge und Fialen oben, Kerzen auf dem Sims unten
    if (uWing > 0.002 && p.y < 96.0 && ((p.x > 8.0 && p.x < 426.0) || (p.x > 2135.0 && p.x < 2553.0))) {
        bool left = p.x < 1280.0;
        float x0 = left ? 19.0 : 2146.0;
        vec4 o = vec4(0.0);
        o = wimperg(p, x0 + 96.0, left ? 1.0 : 3.0, o, aa);
        o = wimperg(p, x0 + 300.0, left ? 2.0 : 4.0, o, aa);
        o = pinnacle(p, x0 + 3.0, 88.0, o, aa);
        o = pinnacle(p, x0 + 198.0, 88.0, o, aa);
        o = pinnacle(p, x0 + 393.0, 88.0, o, aa);
        dst = o * uWing;
        glow *= uWing;
    }
    if (uWing > 0.002 && p.y > 690.0 && p.y < 860.0 && ((p.x > 0.0 && p.x < 440.0) || (p.x > 2120.0))) {
        bool left = p.x < 1280.0;
        float x0 = left ? 19.0 : 2146.0;
        float y0 = 818.0;
        vec4 o = vec4(0.0);
        vec3 g0 = glow;
        glow = vec3(0.0);
        for (int k = 0; k < 7; k++) {
            float cx = x0 + 30.0 + float(k) * 56.0 + (hash(float(k) + (left ? 0.0 : 20.0)) - 0.5) * 18.0;
            o = candle(p, cx, y0, float(k) + (left ? 0.0 : 20.0), o, aa);
        }
        // Sims
        float sims = box(p - vec2(x0 + 198.0, y0 + 5.0), vec2(206.0, 5.0), 2.0);
        float sf = 1.0 - smoothstep(-aa, aa, sims);
        o = over(o, uDark.rgb * 1.6 + uStone.rgb * 0.1, sf * 0.95);
        float se = 1.0 - smoothstep(0.6, 0.6 + aa, abs(sims));
        o = over(o, uStone.rgb * mix(0.85, 0.35, smoothstep(y0, y0 + 10.0, p.y)), se * 0.9);
        dst = o * uWing;
        glow = g0 + glow * uWing;
    }

    // ---- Mitte: haengender Fries und Rose als Schliesse
    if (uMid > 0.002 && p.y > 740.0 && p.y < 812.0 && p.x > uPanel.x + 30.0 && p.x < uPanel.x + uPanel.y - 30.0) {
        float cx = uPanel.x + uPanel.y * 0.5;
        float y0 = 760.0;
        vec4 o = vec4(0.0);
        float span = 46.0;
        float lx = p.x - cx;
        float cell = floor(lx / span + 0.5);
        float u = lx - cell * span;
        float limit = uPanel.y * 0.5 - 60.0;
        if (abs(lx) < limit && abs(lx) > 46.0) {
            // umgekehrte Spitzboegen mit Nasen, der Fries wird zu den Enden hin flacher
            float depth = 18.0 * (1.0 - smoothstep(limit - 160.0, limit, abs(lx)));
            // Bogenreihe (Feston) mit Nasen an den Stoessen
            float hw = span * 0.5;
            float arc = abs(length(vec2(u, (p.y - y0) * hw / max(depth, 1.0))) - hw) - 0.9;
            arc = p.y < y0 - 0.5 ? 1e9 : arc;
            float cusp = length(vec2(abs(u) - hw, p.y - y0 - 5.0)) - 2.2;
            float sh = depth < 1.0 ? 1e9 : min(arc, cusp);
            float e = 1.0 - smoothstep(0.0, aa, sh);
            o = over(o, uStone.rgb * mix(0.85, 0.4, clamp((p.y - y0) / 20.0, 0.0, 1.0)), e * 0.9);
        }
        // Rose
        vec2 rc = p - vec2(cx, 774.0);
        float r = length(rc), R = 30.0;
        if (r < R + 3.0) {
            float a = atan(rc.y, rc.x) + uT * 0.05;
            float sec = floor(a / (PI / 4.0));
            float lobe = r - R * (0.55 + 0.18 * cos(8.0 * a));
            float inner = r - R * 0.28;
            float ring = abs(r - R) - 1.6;
            float f = 1.0 - smoothstep(-aa, aa, r - R);
            o = over(o, uDark.rgb * 1.6, f * 0.95);
            float id = inner < 0.0 ? 60.0 : (lobe < 0.0 ? 61.0 + sec : 70.0 + sec);
            vec3 g = glass(id) * (0.55 + 0.3 * noise(uT * 0.5 + id) + 0.3 * uCpu);
            o = over(o, g, f * 0.95);
            glow += g * f * 0.3;
            float lead = 1.0 - smoothstep(0.6, 0.6 + aa, min(min(abs(lobe), abs(inner)), (0.5 - abs(fract(a / (PI / 4.0)) - 0.5)) * r * 0.7854));
            o = over(o, uStone.rgb * 0.75, lead * f * (r > R * 0.28 ? 1.0 : 0.0));
            o = over(o, uStone.rgb * 0.95, 1.0 - smoothstep(0.0, aa, ring));
        }
        dst = over(dst, o.rgb / max(o.a, 1e-4), o.a * uMid);
    }

    // Licht (Glas, Flammen) leuchtet additiv dazu
    fragColor = vec4(dst.rgb + glow, dst.a) * qt_Opacity;
}
