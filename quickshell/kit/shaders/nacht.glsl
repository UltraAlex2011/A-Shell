#version 300 es
// Nachtlicht (Dashboard-Schalter NACHT, scripts/system.sh): Hyprland-Bildschirm-Shader, nimmt Blau und etwas
// Gruen heraus wie warmes Lampenlicht (~3400 K). Laeuft nur, solange der Schalter an ist.
precision highp float;
in vec2 v_texcoord;
uniform sampler2D tex;
out vec4 fragColor;

void main() {
    vec4 c = texture(tex, v_texcoord);
    fragColor = vec4(c.r, c.g * 0.84, c.b * 0.62, c.a);
}
