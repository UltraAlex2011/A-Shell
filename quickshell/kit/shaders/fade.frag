// Fades a list out softly at its side edges, only where more content follows, so that cut-off entries
// do not break off hard.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float uW;
    float uFL;     // fade width on the left (0 = at the start)
    float uFR;     // right
    float uV;      // 1 = vertical (top/bottom instead of left/right)
};
layout(binding = 1) uniform sampler2D source;

void main() {
    float x = (uV > 0.5 ? qt_TexCoord0.y : qt_TexCoord0.x) * uW;
    float f = (uFL > 0.5 ? smoothstep(0.0, uFL, x) : 1.0) * (uFR > 0.5 ? smoothstep(0.0, uFR, uW - x) : 1.0);
    fragColor = texture(source, qt_TexCoord0) * (f * qt_Opacity);
}
