// Background of the theme switcher: slanted panes of light glass in the colors of the selected theme drift
// slowly through the bar, their edges catch light from above; muted behind the content.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;
    float uT;
    float uK;        // Staerke
    vec4 uC0; vec4 uC1; vec4 uC2; vec4 uC3; vec4 uC4;
};
float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }

void main() {
    vec2 p = qt_TexCoord0 * uSize;
    float u = p.x + p.y * 0.45 - uT * 22.0;                        // schraege Lage, langsames Ziehen
    float w = 150.0;
    float i = floor(u / w), f = u - i * w;
    float pw = w * (0.45 + 0.4 * hash(i));                          // Scheibenbreite je Scheibe
    float inPane = smoothstep(0.0, 1.5, f) * (1.0 - smoothstep(pw - 1.5, pw, f));
    int k = int(mod(i, 5.0));
    vec3 c = k == 0 ? uC0.rgb : k == 1 ? uC1.rgb : k == 2 ? uC2.rgb : k == 3 ? uC3.rgb : uC4.rgb;
    float fade = 1.0 - smoothstep(0.0, uSize.y * 0.95, p.y);        // light from above, soft towards the bottom
    float a = inPane * (0.10 + 0.05 * hash(i + 7.0)) * fade;
    float edge = (exp(-f / 1.2) + exp(-max(pw - f, 0.0) / 1.2)) * step(f, pw) * 0.22 * fade;  // Lichtkanten
    a += edge;
    fragColor = vec4(c * a, a) * uK * qt_Opacity;
}
