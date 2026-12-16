// Licht einer Island-Leiste in der Akzentfarbe: zarter Verlauf von oben, weicher Schein um die
// Auswahl, kurzer Puls beim Anwenden, ein Lichtschimmer beim Oeffnen. Alles laeuft zu den Raendern
// der Leiste weich aus (oben gerade, unten Radius uR), nirgends eine Linie.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;
    float uR;       // unterer Eckradius der Leiste
    vec4 uAcc;      // Akzentfarbe
    vec4 uSel;      // Auswahl: x, y, w, h in px
    float uSelR;    // Eckradius der Auswahl
    float uSweep;   // Schimmer 0..1 (ausserhalb: aus)
    float uFlash;   // Puls 0..1
};

float sdRR(vec2 p, vec2 c, vec2 h, float r) {
    vec2 q = abs(p - c) - (h - vec2(r));
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
    vec2 p = qt_TexCoord0 * uSize;
    // Leiste: oben ueber den Rand hinaus verlaengert, damit nur die untere Kante rund ist
    float dp = sdRR(p, vec2(uSize.x * 0.5, (uSize.y - uR) * 0.5), vec2(uSize.x * 0.5, (uSize.y + uR) * 0.5), uR);
    float edge = clamp(-dp / 28.0, 0.0, 1.0);
    edge = edge * edge * (3.0 - 2.0 * edge);

    float ds = max(sdRR(p, uSel.xy + uSel.zw * 0.5, uSel.zw * 0.5, uSelR), 0.0);
    float a = exp(-ds / 20.0) * 0.20;                       // Schein um die Auswahl
    a += uFlash * exp(-ds / 46.0) * 0.32;                   // Puls beim Anwenden
    a += exp(-p.y / 36.0) * 0.045;                          // Licht von oben
    if (uSweep > 0.0 && uSweep < 1.0) {                     // Schimmer, schraeg von links nach rechts
        float x0 = mix(-0.25, 1.25, uSweep) * (uSize.x + uSize.y * 0.5);
        float b = (p.x + p.y * 0.5 - x0) / 110.0;
        a += exp(-b * b) * 0.075 * sin(3.14159265 * uSweep);
    }
    a *= edge * qt_Opacity;
    fragColor = vec4(uAcc.rgb * a, a);
}
