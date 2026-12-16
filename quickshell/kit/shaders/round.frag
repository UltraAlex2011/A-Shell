// Bild mit runden Ecken: fuellt die Flaeche wie PreserveAspectCrop, Kante ueber 1 px geglaettet
// (Abdeckung 0.5 - Abstand, exakt auf der Kante, kein Innensaum).
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;     // Groesse der Flaeche in px
    vec2 uTex;      // Groesse des dekodierten Bildes in px
    float uRad;     // Eckradius in px
};
layout(binding = 1) uniform sampler2D source;

void main() {
    vec2 p = qt_TexCoord0 * uSize;
    vec2 h = uSize * 0.5;
    vec2 q = abs(p - h) - (h - vec2(uRad));
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRad;
    float a = clamp(0.5 - d, 0.0, 1.0);
    float s = max(uSize.x / uTex.x, uSize.y / uTex.y);
    vec2 shown = uSize / s;
    vec2 uv = ((uTex - shown) * 0.5 + qt_TexCoord0 * shown) / uTex;
    fragColor = texture(source, uv) * (a * qt_Opacity);
}
