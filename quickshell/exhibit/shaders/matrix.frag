// Matrix rain of the exhibit wall: two drops per column with their own tempo, bright
// head with a soft halo, behind it a glowing trail; the characters of the trail
// change now and then like in cmatrix. The characters come from an atlas
// (one row, one cell per character, 1:1 in pixels), everything else is computed by the GPU.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;      // surface in px
    vec2 uCell;      // Zelle in px (ganze Zahlen)
    vec2 uOrigin;    // top left corner of the grid in px
    vec2 uGrid;      // Spalten, Zeilen
    float uTime;     // s
    float uGlyphs;   // Zeichen im Atlas
    vec4 uHead;      // Kopf
    vec4 uTrail;     // Spur
    vec4 uFaint;     // end of the trail
};
layout(binding = 1) uniform sampler2D atlas;

float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

// brightness of the cell from a drop: 1 at the head, 0 at the end of the trail
// (-1 = no drop here). head = distance to the head in cells (for the halo)
float drop(float col, float row, float seed, out float head) {
    float rows = uGrid.y;
    float speed = 5.0 + 11.0 * hash(vec2(col, seed));
    float len = 6.0 + 18.0 * hash(vec2(seed, col + 7.0));
    float period = rows + len + rows * 1.4 * hash(vec2(col + 3.0, seed * 2.0));
    float pos = mod(uTime * speed + period * hash(vec2(col * 0.7, seed + 1.0)), period);
    float d = pos - row;
    head = d;
    if (d < 0.0 || d > len) return -1.0;
    return 1.0 - d / len;
}

void main() {
    vec2 p = qt_TexCoord0 * uSize - uOrigin;
    vec2 cell = floor(p / uCell);
    if (p.x < 0.0 || p.y < 0.0 || cell.x >= uGrid.x || cell.y >= uGrid.y) {
        fragColor = vec4(0.0);
        return;
    }
    float h1, h2;
    float b1 = drop(cell.x, cell.y, 1.0, h1);
    float b2 = drop(cell.x, cell.y, 2.0, h2) * 0.6;
    float b = max(b1, b2);
    float hd = b1 >= b2 ? h1 : h2;

    // soft halo around the head (also visible in neighboring cells, so via pixels)
    vec2 local = (p - cell * uCell) / uCell;
    float fy = cell.y + local.y;
    float g1, g2;
    drop(cell.x, 0.0, 1.0, g1);
    drop(cell.x, 0.0, 2.0, g2);
    float halo = exp(-abs(g1 - 0.5 - fy) * 1.6) * 0.22 + exp(-abs(g2 - 0.5 - fy) * 1.6) * 0.12;
    halo *= exp(-abs(local.x - 0.5) * 3.0);

    vec4 col = vec4(0.0);
    if (b > 0.0) {
        // Zeichen wechselt je Zelle in eigenem Takt
        float rate = 0.4 + 2.6 * hash(cell + 11.0);
        float gi = floor(hash(cell + floor(uTime * rate) * 0.137) * uGlyphs);
        vec2 uv = vec2((gi + local.x) / uGlyphs, local.y);
        float a = texture(atlas, uv).a;
        vec3 rgb = hd < 1.0 ? uHead.rgb : mix(uFaint.rgb, uTrail.rgb, smoothstep(0.0, 0.8, b));
        float lum = hd < 1.0 ? 1.0 : 0.25 + 0.75 * b * b;
        col = vec4(rgb, 1.0) * (a * lum);
    }
    vec4 h = vec4(uHead.rgb, 1.0) * halo * (1.0 - col.a);
    fragColor = (col + h) * qt_Opacity;
}
