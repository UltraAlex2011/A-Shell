// Flaeche der Island (und der Leisten, die aus ihr wachsen): EINE Form aus Koerper und den beiden
// Ohren, mit denen sie weich in die obere Bildschirmkante uebergeht - keine Naht, keine Treppe.
// Kante: Abstandsfeld, Deckung ueber genau 1 px auf der Kante (kein Saum innen, keine Luecke aussen).
// Oben deckend, nach unten ganz leicht durchsichtig (uFade), weich verlaufend.
// Haarlinie (uEdge): 1,5 px innen entlang der Kontur, auf beiden Seiten geglaettet - trennt eine schwarze
// Flaeche von dunklem Wallpaper. Angedockt endet sie, wo die Ohren beginnen: die Rundung in die
// Bildschirmkante braucht keine Linie, sie laeuft dort ueber 6 px weich aus.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;      // Groesse der ganzen Flaeche in px, samt Ohren links und rechts
    float uE;        // Radius der Ohren (0 = schwebend, ohne Ohren)
    float uR;        // Radius der unteren Ecken
    float uRT;       // Radius der oberen Ecken (nur schwebend)
    vec4 uColor;     // Farbe der Flaeche (nicht vormultipliziert)
    float uFade;     // so viel Durchsicht am unteren Rand (0 = ganz deckend)
    float uFadeFrom; // ab hier (Anteil der Hoehe) beginnt der Verlauf
    vec4 uEdge;      // Farbe der Haarlinie, a = Staerke (0 = keine)
};

// Rechteck mit eigenem Radius je Ecke; r = (unten rechts, oben rechts, unten links, oben links), y nach unten
float roundBox(vec2 p, vec2 b, vec4 r) {
    r.xy = p.x > 0.0 ? r.xy : r.zw;
    float k = p.y > 0.0 ? r.x : r.y;
    vec2 q = abs(p) - b + k;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - k;
}

float box(vec2 p, vec2 lo, vec2 hi) {
    vec2 c = (lo + hi) * 0.5, b = (hi - lo) * 0.5;
    vec2 q = abs(p - c) - b;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0));
}

// Ohr: Quadrat an der Kante ohne den Viertelkreis aussen unten -> hohle Rundung in die Kante
float ear(vec2 p, float e) {
    return max(box(p, vec2(0.0, -8.0), vec2(e + 1.0, e)), e - length(p - vec2(0.0, e)));
}

void main() {
    vec2 p = qt_TexCoord0 * uSize;
    float e = uE;
    float w = uSize.x - 2.0 * e, h = uSize.y;
    // angedockt reicht der Koerper ueber die Oberkante hinaus: die Kante zum Bildschirmrand bleibt voll deckend
    float top = e > 0.0 ? -8.0 : 0.0;
    vec2 lo = vec2(e, top), hi = vec2(e + w, h);
    float rt = e > 0.0 ? 0.0 : uRT;
    float d = roundBox(p - (lo + hi) * 0.5, (hi - lo) * 0.5, vec4(uR, rt, uR, rt));
    if (e > 0.0) {
        d = min(d, ear(p, e));
        d = min(d, ear(vec2(uSize.x - p.x, p.y), e));
    }
    float cover = clamp(0.5 - d, 0.0, 1.0);
    float fade = mix(1.0, 1.0 - uFade, smoothstep(uFadeFrom * h, h, p.y));
    // Band d in [-1.5, 0]: aussen genau auf der Kante, innen 1,5 px tief, beide Raender ueber 1 px weich
    float line = clamp(0.5 - d, 0.0, 1.0) - clamp(-1.0 - d, 0.0, 1.0);
    if (e > 0.0) line *= smoothstep(e, e + 6.0, p.y);
    vec3 rgb = mix(uColor.rgb, uEdge.rgb, clamp(line * uEdge.a, 0.0, 1.0));
    // die Linie bleibt sichtbar, auch wo die Flaeche selbst durchsichtig ist
    float a = max(uColor.a * fade, line * uEdge.a);
    fragColor = vec4(rgb, 1.0) * (a * cover * qt_Opacity);
}
