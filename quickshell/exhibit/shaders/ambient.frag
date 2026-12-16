// Light mood behind the fields: two big, soft light spots in the
// mood color (cover or theme), whose strength the bass sets. Lies on
// the wallpaper and only shines through between and beside the fields.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;      // surface in px
    vec4 uColor;     // Stimmungsfarbe
    float uLevel;    // 0..1, Grundlicht + Bass
    float uTime;     // s, lets the spots wander slowly
};

float spot(vec2 p, vec2 c, vec2 r) {
    vec2 d = (p - c) / r;
    return exp(-dot(d, d));
}

void main() {
    vec2 p = qt_TexCoord0;
    float t = uTime * 0.05;
    float aspect = uSize.x / max(uSize.y, 1.0);
    vec2 r = vec2(0.42 / aspect * 1.6, 0.42);
    float s = spot(p, vec2(0.5 + 0.08 * sin(t), 0.18 + 0.04 * cos(t * 1.3)), r * vec2(1.4, 1.0))
            + 0.7 * spot(p, vec2(0.5 + 0.12 * cos(t * 0.8), 0.95), r * vec2(2.0, 0.8));
    // additive (alpha 0): brightens the picture like light instead of painting it over milkily
    float a = clamp(s * uLevel, 0.0, 0.3);
    fragColor = vec4(uColor.rgb * a * qt_Opacity, 0.0);
}
