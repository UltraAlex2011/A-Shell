// Wallpaper mit Effekten (echtes Wallpaper und Vorschau im Wechsler): Passung (Fuellen, Einpassen,
// Mitte, Strecken), Unschaerfe ueber die Mipmap-Stufen, Saettigung, Abdunkeln, Vignette und feste Koernung
// (kein Flimmern, also kein Neuzeichnen). uSplit > 0: links davon das Original (Vorher/Nachher).
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;      // surface in px
    vec2 uTex;       // Bild in px (dekodiert)
    vec2 uOrig;      // Originalgroesse (fuer "Mitte")
    vec2 uScr;       // Bildschirm, den die Flaeche zeigt (Vorschau: der Monitor; echt: = uSize)
    float uFit;      // 0 Fuellen, 1 Einpassen, 2 Mitte, 3 Strecken
    float uDim;      // 0..1
    float uBlur;     // 0..1
    float uSat;      // 0..2 (1 = unveraendert)
    float uGrain;    // 0..1
    float uVig;      // 0..1
    float uSplit;    // 0 = ueberall Effekte, sonst Trennlinie (Anteil der Breite)
    vec2 uPar;       // Parallaxe (Verschiebung in Anteilen)
};
layout(binding = 1) uniform sampler2D source;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
    vec2 p = qt_TexCoord0 * uSize;
    vec2 uv;
    bool inside = true;
    if (uFit < 0.5) {
        float s = max(uSize.x / uTex.x, uSize.y / uTex.y) * 1.04;          // etwas Rand fuer die Parallaxe
        vec2 shown = uSize / s;
        uv = ((uTex - shown) * 0.5 + qt_TexCoord0 * shown) / uTex + uPar * (1.0 - shown / uTex) * 0.5;
    } else if (uFit < 1.5) {
        float s = min(uSize.x / uTex.x, uSize.y / uTex.y);
        vec2 sz = uTex * s, o = (uSize - sz) * 0.5;
        uv = (p - o) / sz;
    } else if (uFit < 2.5) {
        vec2 sz = uOrig * (uSize.x / max(1.0, uScr.x));                    // Originalgroesse auf dem Bildschirm
        uv = (p - (uSize - sz) * 0.5) / sz;
    } else {
        uv = qt_TexCoord0;
    }
    if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) inside = false;
    vec4 orig = inside ? texture(source, uv) : vec4(0.0, 0.0, 0.0, 1.0);
    bool fx = uSplit <= 0.0 || qt_TexCoord0.x >= uSplit;
    vec4 c = orig;
    if (fx && inside) {
        if (uBlur > 0.001) {
            float b = uBlur * 5.0;                                          // Mipmap-Stufe (Bias)
            vec2 px = 1.0 / uTex * exp2(b) * 0.75;
            vec4 acc = texture(source, uv, b) * 4.0;
            acc += texture(source, uv + vec2(px.x, 0.0), b) * 2.0 + texture(source, uv - vec2(px.x, 0.0), b) * 2.0;
            acc += texture(source, uv + vec2(0.0, px.y), b) * 2.0 + texture(source, uv - vec2(0.0, px.y), b) * 2.0;
            acc += texture(source, uv + px, b) + texture(source, uv - px, b);
            acc += texture(source, uv + vec2(px.x, -px.y), b) + texture(source, uv + vec2(-px.x, px.y), b);
            c = acc / 16.0;
        }
        float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
        c.rgb = mix(vec3(l), c.rgb, uSat);
        c.rgb *= 1.0 - uDim * 0.85;
        vec2 q = qt_TexCoord0 - 0.5;
        c.rgb *= 1.0 - uVig * smoothstep(0.25, 0.85, length(q * vec2(uSize.x / uSize.y, 1.0)) * 0.9);
        c.rgb += (hash(floor(p)) - 0.5) * uGrain * 0.16;
    }
    // Trennlinie Vorher/Nachher (1 px, geglaettet)
    if (uSplit > 0.0) {
        float d = abs(p.x - uSplit * uSize.x);
        c.rgb = mix(c.rgb, vec3(1.0), clamp(1.0 - d, 0.0, 1.0) * 0.8);
    }
    fragColor = vec4(clamp(c.rgb, 0.0, 1.0), 1.0) * qt_Opacity;
}
