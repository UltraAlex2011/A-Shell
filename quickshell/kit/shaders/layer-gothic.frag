// Cathedral layer of the Gothic dashboard surface, below the tiles (like Tokyo Night's module layer):
// a big rose window with tracery whose glass carries the real colors of the wallpaper, plus slanting
// falling colored light. It glows stronger the more the CPU works; at the pointer the glass lights up.
// Glows additively on top, covers nothing; it recedes behind text (uRead).
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;      // size of the middle surface
    float uR;        // bottom corner radius of the surface
    float uT;        // laufende Zeit (s)
    float uK;        // strength of the layer 0..1
    float uCpu;      // CPU-Last 0..1
    vec2 uMouse;     // pointer in surface pixels (-9999 = none)
    vec4 uStone;     // stone (line tone of the theme)
    vec4 uBlood;     // blood red (second accent of the theme)
};
layout(binding = 1) uniform sampler2D uRead;     // reading halo: where text stands (soft, quarter resolution)
layout(binding = 2) uniform sampler2D uWall;     // wallpaper, tiny (colors for the glass)
layout(binding = 3) uniform sampler2D uTiles;    // tiles in the middle: the layer stays off there (tiles opaque)

const float PI = 3.14159265, TAU = 6.2831853;

float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash2(i), hash2(i + vec2(1, 0)), u.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { return 0.55 * noise2(p) + 0.3 * noise2(p * 2.07 + 3.1) + 0.15 * noise2(p * 4.13 + 7.7); }
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
// pointed-arch lancet along t (foot t0, impost tm, apex at tm + sqrt(3)*hw), across s
float lancet(float t, float s, float t0, float tm, float hw) {
    float body = max(abs(s) - hw, t0 - t);
    float arch = max(length(vec2(t - tm, s + hw)) - 2.0 * hw, length(vec2(t - tm, s - hw)) - 2.0 * hw);
    return t < tm ? body : max(arch, t0 - t);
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

void main() {
    vec2 px = qt_TexCoord0 * uSize;
    // only inside the surface (rounded at the bottom)
    float inPanel = 1.0 - smoothstep(-1.0, 0.5, box(px - vec2(uSize.x * 0.5, uSize.y * 0.5 - uR), vec2(uSize.x * 0.5, uSize.y * 0.5 + uR), uR));

    vec2 c = vec2(uSize.x * 0.5, uSize.y * 0.47);
    float R = uSize.y * 0.46;
    vec2 p = px - c;
    float r = length(p);
    float aa = fwidth(r) * 1.2 + 0.5;
    float a = atan(p.y, p.x) + uT * 0.006;                 // turns barely noticeably
    const float N = 16.0;
    float sa = TAU / N;
    float sec = floor(a / sa);
    float af = (fract(a / sa) - 0.5) * sa;
    vec2 q = vec2(r * cos(af), r * sin(af));               // x outwards, y across the sector

    float r0 = 0.17 * R, r1 = 0.56 * R, r2 = 0.63 * R;
    // stone: rings, spokes, lancet and foil outlines
    float stoneD = min(min(abs(r - r0), abs(r - r1)), min(abs(r - r2), abs(r - R)));
    float spoke = r * sin(sa * 0.5 - abs(af));
    if (r > r0 && r < R) stoneD = min(stoneD, spoke);
    float cellId = -1.0;
    float glassIn = 0.0;
    if (r < r0) {
        // Mitte: Sechspass
        float ang = atan(p.y, p.x) - uT * 0.01;
        float lobe = r - r0 * (0.62 + 0.28 * cos(6.0 * ang));
        stoneD = min(stoneD, abs(lobe));
        cellId = lobe < 0.0 ? 1.0 : 2.0 + floor(fract(ang / TAU) * 6.0);
        glassIn = 1.0;
    } else if (r < r1) {
        // innerer Kranz: Lanzetten
        float hw = (r0 + 6.0) * sin(sa * 0.5) * 0.85;
        float l = lancet(q.x, q.y, r0 + 6.0, mix(r0, r1, 0.62), hw);
        stoneD = min(stoneD, abs(l));
        cellId = 10.0 + sec + (l < 0.0 ? 0.0 : 40.0);
        glassIn = 1.0;
    } else if (r > r2 && r < R) {
        // outer ring: circles with quatrefoil
        float rc = mix(r2, R, 0.5), rho = (R - r2) * 0.42;
        vec2 o = q - vec2(rc, 0.0);
        float circ = length(o) - rho;
        float quat = 1e9;
        for (int i = 0; i < 4; i++) {
            float ang = float(i) * PI * 0.5 + PI * 0.25;
            quat = min(quat, length(o - vec2(cos(ang), sin(ang)) * rho * 0.42) - rho * 0.5);
        }
        stoneD = min(stoneD, min(abs(circ), abs(quat)));
        cellId = 100.0 + sec * 3.0 + (quat < 0.0 ? 0.0 : (circ < 0.0 ? 1.0 : 2.0));
        glassIn = 1.0;
    } else if (r >= r1 && r <= r2) {
        cellId = 200.0 + floor(fract(a / TAU) * 48.0);     // narrow band of small panes
        glassIn = 1.0;
    }
    float stone = 1.0 - smoothstep(1.2, 1.2 + aa, stoneD);
    float inRose = 1.0 - smoothstep(R - 1.0, R + aa, r);

    // glass: tone of the wallpaper, streaks, slow light like drifting clouds, pointer as a candle
    vec3 g = glass(cellId);
    float mottle = 0.75 + 0.25 * fbm(px * 0.035 + cellId);
    float sun = 0.55 + 0.45 * fbm(vec2(cellId * 0.37, uT * 0.08));
    float near = uMouse.x > -9000.0 ? exp(-length(px - uMouse) / 160.0) : 0.0;
    float light = uK * (0.32 + 0.45 * uCpu) * sun * mottle + 0.35 * near;
    vec3 col = g * light * glassIn * (1.0 - stone) * inRose;
    // stone lit from above: top edges brighter
    float top = 0.55 + 0.45 * clamp(-p.y / R * 0.5 + 0.5, 0.0, 1.0);
    col += uStone.rgb * stone * inRose * 0.16 * top * (0.6 + 0.4 * uK);
    // glow around the rose
    col += g * exp(-max(r - R, 0.0) / 60.0) * (1.0 - inRose) * 0.05 * uK;

    // light fall: colored rays slanting down to the left from the rose
    vec2 dir = normalize(vec2(-0.32, 1.0)), perp = vec2(dir.y, -dir.x);
    float along = dot(p, dir), across = dot(p, perp);
    if (along > R * 0.4) {
        float band = fbm(vec2(across * 0.010, uT * 0.035));
        float shaft = pow(smoothstep(0.45, 0.85, band), 2.0) * exp(-(along - R * 0.4) / 520.0);
        vec3 avg = textureLod(uWall, vec2(0.5), 8.0).rgb;
        avg = avg / max(max(avg.r, max(avg.g, avg.b)), 0.08);
        col += mix(avg, glass(floor(across / 90.0) + 300.0), 0.5) * shaft * 0.09 * uK * (0.7 + 0.5 * uCpu);
    }

    // recede behind text
    vec2 tx = 1.0 / max(uSize / 4.0, vec2(1.0));
    float rd = 0.4 * texture(uRead, qt_TexCoord0).a + 0.15 * (texture(uRead, qt_TexCoord0 + vec2(tx.x, 0.0)).a + texture(uRead, qt_TexCoord0 - vec2(tx.x, 0.0)).a
             + texture(uRead, qt_TexCoord0 + vec2(0.0, tx.y)).a + texture(uRead, qt_TexCoord0 - vec2(0.0, tx.y)).a);
    col *= 1.0 - 0.8 * clamp(rd, 0.0, 1.0);
    col *= 1.0 - texture(uTiles, qt_TexCoord0).a;
    fragColor = vec4(col * inPanel * qt_Opacity, 0.0);
}
