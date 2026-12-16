// Module layer of the Tokyo Night dashboard surface: lies on the black of the middle, below the tiles.
// 48 verschiedene, leise animierte Module (Neon-Nacht: Radar, Uhr, Torii, Ampel, Shinkansen, Skyline ...),
// je zwei in einer Rasterzelle der Kacheln (6 x 4 Zellen 192 x 152, Abstand 12) - hochkant oder quer
// geteilt, damit jedes Modul innerhalb einer Kachel sitzt und keine Kachelkante es zerschneidet.
// Einige zeigen echte Werte (uData: CPU, RAM, GPU, Temperatur; uDay: Uhrzeit). Farben nur aus dem Theme.
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 uSize;      // size of the surface (island surface of the dashboard)
    float uR;        // bottom corner radius of the surface
    float uT;        // laufende Zeit (s)
    float uDay;      // seconds since midnight
    float uK;        // strength of the layer 0..1
    float uOpen;     // 0..1 gestaffeltes Erscheinen
    vec4 uData;      // CPU, RAM, GPU, Temperatur (je 0..1)
    vec4 uA;         // Akzent (Cyan)
    vec4 uB;         // zweiter Akzent (Violett)
    vec4 uC;         // Warnton (Magenta)
    vec4 uD;         // Rand-Blau
    vec4 uE;         // Linienton (Struktur)
};
layout(binding = 1) uniform sampler2D uRead;     // reading halo: where text stands (soft, quarter resolution)

const float PI = 3.14159265, TAU = 6.2831853;

// ---------------------------------------------------------------- Bausteine
float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }
float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash2(i), hash2(i + vec2(1, 0)), u.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { return 0.55 * noise2(p) + 0.3 * noise2(p * 2.07 + 3.1) + 0.15 * noise2(p * 4.13 + 7.7); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float ell(vec2 p, vec2 ab) { float k0 = length(p / ab), k1 = length(p / (ab * ab)); return abs(k0 * (k0 - 1.0) / max(k1, 1e-4)); }
// Strich (d = Abstand zur Linie) und Fuellung (d = vorzeichenbehafteter Abstand), je ueber ~1 px geglaettet
float st(float d, float w) { return 1.0 - smoothstep(w * 0.5 - 0.5, w * 0.5 + 0.7, d); }
float fl(float d) { return 1.0 - smoothstep(-0.7, 0.7, d); }
float halo(float d) { return exp(-max(d, 0.0) * 0.3) * 0.2; }
vec3 neon(vec3 c, float d, float w) { return c * (st(d, w) + halo(d)); }
// Kurve y = f(x): Abstand aus Wert und Steigung
float curve(float y, float f, float df) { return abs(y - f) / sqrt(1.0 + df * df); }
// Strich auf einem Kreisbogen ab Winkel a0 ueber die Spanne sp (rad, im Uhrzeigersinn bei y nach unten)
float arc(vec2 c, float r, float a0, float sp) {
    float a = mod(atan(c.y, c.x) - a0, TAU);
    if (a <= sp) return abs(length(c) - r);
    vec2 e0 = r * vec2(cos(a0), sin(a0)), e1 = r * vec2(cos(a0 + sp), sin(a0 + sp));
    return min(length(c - e0), length(c - e1));
}

vec3 A, B, C, D, E;

// ---------------------------------------------------------------- hohe Module (93 x 152)
vec3 tRadar(vec2 c, vec2 s, float t) {
    float R = s.x * 0.5 - 7.0, r = length(c);
    vec3 o = neon(E, abs(r - R), 1.0) + E * st(abs(r - R * 0.62), 1.0) * 0.7 + E * st(abs(r - R * 0.28), 1.0) * 0.5;
    o += E * st(min(abs(c.x), abs(c.y)), 1.0) * step(r, R) * 0.4;
    float a = atan(c.y, c.x), sw = t * 1.3;
    o += A * exp(-fract((sw - a) / TAU) * 6.0) * 0.32 * fl(r - R);
    o += neon(A, seg(c, vec2(0.0), R * vec2(cos(sw), sin(sw))), 1.3);
    for (int i = 0; i < 4; i++) {
        float fi = float(i), ai = fi * 1.9 + 0.7;
        vec2 b = R * (0.3 + 0.17 * fi) * vec2(cos(ai), sin(ai));
        o += C * (fl(length(c - b) - 2.2) + halo(length(c - b) - 2.0) * 2.0) * exp(-fract((sw - ai) / TAU) * 3.5);
    }
    return o;
}
vec3 tGyro(vec2 c, vec2 s, float t) {
    float R = s.x * 0.5 - 7.0;
    vec3 o = vec3(0.0);
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        vec2 q = rot(fi * 1.05 + t * 0.2) * c;
        float sq = abs(cos(t * (0.6 + 0.25 * fi) + fi * 2.0));
        o += neon(i == 0 ? A : (i == 1 ? B : D), ell(q, vec2(R, R * (0.08 + 0.92 * sq))), 1.2) * 0.8;
    }
    return o + A * fl(length(c) - 3.0) + neon(E, abs(c.y - R - 9.0) + max(abs(c.x) - R * 0.4, 0.0), 1.0);
}
vec3 tClock(vec2 c, vec2 s, float t) {
    float R = s.x * 0.5 - 7.0, r = length(c);
    vec3 o = neon(E, abs(r - R), 1.0);
    float a = atan(c.y, c.x), ai = floor(a / (PI / 6.0) + 0.5) * (PI / 6.0);
    vec2 q = rot(ai) * c;
    o += D * st(seg(q, vec2(R * 0.8, 0.0), vec2(R * 0.93, 0.0)), 1.4);
    float sec = floor(uDay), h = mod(sec / 3600.0, 12.0), m = mod(sec / 60.0, 60.0), sc = mod(sec, 60.0);
    float ah = h / 12.0 * TAU - PI * 0.5, am = m / 60.0 * TAU - PI * 0.5, as = sc / 60.0 * TAU - PI * 0.5;
    o += neon(A, seg(c, vec2(0.0), R * 0.5 * vec2(cos(ah), sin(ah))), 2.6);
    o += neon(A, seg(c, vec2(0.0), R * 0.78 * vec2(cos(am), sin(am))), 1.8);
    o += neon(C, seg(c, -R * 0.15 * vec2(cos(as), sin(as)), R * 0.86 * vec2(cos(as), sin(as))), 1.0);
    return o + C * fl(r - 2.4);
}
vec3 tGauge(vec2 c, vec2 s, float t) {
    float R = s.x * 0.5 - 8.0, v = clamp(uData.x, 0.0, 1.0);
    float a0 = PI * 0.75, sp = PI * 1.5;
    vec3 o = E * st(arc(c, R, a0, sp), 4.0) * 0.6;
    o += neon(mix(A, C, smoothstep(0.6, 0.95, v)), arc(c, R, a0, sp * max(v, 0.003)), 4.0);
    float an = a0 + sp * v + 0.02 * sin(t * 9.0) * v;
    o += neon(B, seg(c, vec2(0.0), (R - 8.0) * vec2(cos(an), sin(an))), 1.6);
    for (int i = 0; i <= 10; i++) {
        float ak = a0 + sp * float(i) / 10.0;
        vec2 q = rot(ak) * c;
        o += E * st(seg(q, vec2(R - 9.0, 0.0), vec2(R - 5.0, 0.0)), 1.0);
    }
    return o + B * fl(length(c) - 3.0);
}
vec3 tTorii(vec2 c, vec2 s, float t) {
    float W = s.x * 0.5 - 8.0, H = s.y * 0.5 - 10.0;
    float pulse = 0.75 + 0.25 * sin(t * 1.1);
    float d = min(seg(c, vec2(-W * 0.62, -H * 0.55), vec2(-W * 0.68, H)), seg(c, vec2(W * 0.62, -H * 0.55), vec2(W * 0.68, H)));
    float top = abs(c.y + H * 0.7 - 0.05 * c.x * c.x / W) - 2.2;
    top = max(top, abs(c.x) - W);
    float nuki = max(abs(c.y + H * 0.42) - 1.4, abs(c.x) - W * 0.85);
    vec3 o = C * pulse * (st(d, 3.0) + fl(top) + fl(nuki) + halo(min(d - 1.5, min(top, nuki))) * 2.0);
    o += C * 0.25 * exp(-abs(c.y - H) * 0.5) * exp(-abs(c.x) / W);
    return o + neon(E, abs(c.y - H - 2.0), 1.0) * step(abs(c.x), W);
}
vec2 cubeVert(float i, float R, mat2 ry, mat2 rx) {
    vec3 v = vec3(mod(i, 2.0) < 0.5 ? -1.0 : 1.0, mod(floor(i / 2.0), 2.0) < 0.5 ? -1.0 : 1.0, i < 4.0 ? -1.0 : 1.0);
    v.xz = ry * v.xz; v.yz = rx * v.yz;
    return v.xy * R / (1.0 + v.z * 0.18);
}
vec3 tCube(vec2 c, vec2 s, float t) {
    float R = s.x * 0.5 - 14.0;
    mat2 ry = rot(t * 0.5), rx = rot(t * 0.33);
    float d = 1e9;
    for (int i = 0; i < 8; i++) {
        float fi = float(i);
        vec2 a = cubeVert(fi, R, ry, rx);
        for (int b = 0; b < 3; b++) {
            float bv = b == 0 ? 1.0 : (b == 1 ? 2.0 : 4.0);
            if (mod(floor(fi / bv), 2.0) < 0.5) d = min(d, seg(c, a, cubeVert(fi + bv, R, ry, rx)));
        }
    }
    return neon(mix(A, B, 0.5 + 0.5 * sin(t * 0.4)), d, 1.3);
}
// gear: distance to the contour (r pitch circle, n teeth, a rotation)
float gear(vec2 q, float r, float n, float a) {
    float an = atan(q.y, q.x) + a;
    float tooth = smoothstep(0.25, 0.45, abs(fract(an * n / TAU) - 0.5)) * 2.0 - 1.0;
    return length(q) - (r + 2.6 * tooth);
}
vec3 tGears(vec2 c, vec2 s, float t) {
    float r1 = s.x * 0.5 - 14.0, r2 = r1 * 0.6;
    vec2 p1 = vec2(0.0, -s.y * 0.14), p2 = p1 + vec2(r1 * 0.34, r1 + r2 + 1.0);
    float a1 = t * 0.6, a2 = -t * 0.6 * 14.0 / 9.0 + PI / 9.0;
    float g1 = gear(c - p1, r1, 14.0, a1), g2 = gear(c - p2, r2, 9.0, a2);
    vec3 o = neon(D, abs(g1), 1.3) + D * fl(g1) * 0.08 + neon(B, abs(g2), 1.3) + B * fl(g2) * 0.08;
    o += E * st(abs(length(c - p1) - r1 * 0.35), 1.0) + E * st(abs(length(c - p2) - r2 * 0.35), 1.0);
    vec2 q1 = rot(a1) * (c - p1), q2 = rot(a2) * (c - p2);
    o += D * st(min(abs(q1.x), abs(q1.y)), 1.0) * step(length(q1), r1 * 0.35) + B * st(abs(q2.y), 1.0) * step(length(q2), r2 * 0.35);
    return o + A * (fl(length(c - p1) - 2.5) + fl(length(c - p2) - 2.0));
}
vec3 tLoad(vec2 c, vec2 s, float t) {
    float R = s.x * 0.5 - 8.0;
    vec3 o = E * st(abs(length(c) - R), 1.0) * 0.6;
    float len = TAU * (0.18 + 0.32 * (0.5 + 0.5 * sin(t * 1.4)));
    o += neon(A, arc(c, R, t * 3.2, len), 3.0);
    o += neon(B, arc(c, R * 0.66, -t * 2.1, TAU * 0.3), 2.0);
    o += neon(D, arc(c, R * 0.36, t * 5.0, TAU * 0.6), 1.4);
    return o;
}
vec3 tTraffic(vec2 c, vec2 s, float t) {
    float H = s.y * 0.5 - 8.0;
    vec2 hc = vec2(0.0, -H * 0.42);
    float hw = 15.0, hh = H * 0.5;
    vec3 o = neon(E, abs(box(c - hc, vec2(hw, hh), 7.0)), 1.3) + E * fl(box(c - hc, vec2(hw, hh), 7.0)) * 0.12;
    o += neon(E, seg(c, vec2(0.0, hc.y + hh), vec2(0.0, H)), 2.0) + neon(E, seg(c, vec2(-14.0, H), vec2(14.0, H)), 1.6);
    float ph = mod(t, 9.0);
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        vec2 lp = hc + vec2(0.0, (fi - 1.0) * hh * 0.62);
        float on = i == 0 ? step(ph, 4.0) : (i == 2 ? step(4.0, ph) * step(ph, 7.5) : step(7.5, ph) * (0.6 + 0.4 * sin(t * 12.0)));
        vec3 col = i == 0 ? C : (i == 1 ? B : A);
        float d = length(c - lp) - 7.0;
        o += col * (fl(d) * mix(0.12, 0.9, on) + st(abs(d), 1.0) * 0.5 + halo(d) * 2.5 * on);
        o += E * st(arc(c - lp, 10.0, PI * 1.15, PI * 0.7), 1.4);
    }
    return o;
}
vec3 tOrbits(vec2 c, vec2 s, float t) {
    vec2 R = s * 0.5 - 8.0;
    vec3 o = C * (fl(length(c) - 4.0) + halo(length(c) - 4.0) * 3.0);
    for (int i = 0; i < 3; i++) {
        float fi = float(i), k = 0.42 + 0.29 * fi;
        vec2 ab = R * k;
        o += E * st(ell(c, ab), 1.0) * 0.7;
        float an = t * (1.1 - 0.3 * fi) + fi * 2.1;
        vec2 pl = ab * vec2(cos(an), sin(an));
        vec3 col = i == 0 ? A : (i == 1 ? B : D);
        o += col * (fl(length(c - pl) - 3.0 + fi * 0.5) + halo(length(c - pl) - 2.5) * 2.0);
    }
    return o;
}
vec3 tLantern(vec2 c, vec2 s, float t) {
    float H = s.y * 0.5 - 8.0;
    vec2 top = vec2(0.0, -H);
    vec2 q = rot(-0.12 * sin(t * 1.3)) * (c - top) + top;
    vec2 ab = vec2(s.x * 0.32, s.y * 0.25);
    vec2 m = q - vec2(0.0, -H * 0.05);
    float body = length(m / ab) - 1.0;
    float flick = 0.8 + 0.2 * noise(t * 5.0);
    vec3 o = C * fl(body * ab.x) * 0.28 * flick + neon(C, abs(body) * ab.x, 1.4) * flick;
    for (int k = -3; k <= 3; k++) {
        float y = float(k) * ab.y / 4.0;
        float hw = ab.x * sqrt(max(0.0, 1.0 - y * y / (ab.y * ab.y)));
        o += C * st(seg(m, vec2(-hw, y), vec2(hw, y)), 1.0) * 0.55 * flick;
    }
    o += E * fl(box(m - vec2(0.0, -ab.y - 3.0), vec2(ab.x * 0.4, 3.0), 1.0)) + E * fl(box(m - vec2(0.0, ab.y + 3.0), vec2(ab.x * 0.4, 3.0), 1.0));
    o += neon(E, seg(q, top, vec2(0.0, -H * 0.05 - ab.y - 6.0)), 1.0);
    return o + C * 0.18 * exp(-length(m / ab) * 1.5) * flick;
}
vec3 tDish(vec2 c, vec2 s, float t) {
    float H = s.y * 0.5 - 8.0;
    vec2 base = vec2(0.0, H * 0.35);
    float an = -PI * 0.5 + 0.45 * sin(t * 0.4);
    vec2 dir = vec2(cos(an), sin(an));
    vec3 o = neon(E, seg(c, base, vec2(-16.0, H)), 1.4) + neon(E, seg(c, base, vec2(16.0, H)), 1.4);
    vec2 ctr = base - dir * 22.0;
    o += neon(D, arc(c - ctr, 34.0, an - 0.75, 1.5), 2.2);
    vec2 foc = base + dir * 10.0;
    o += neon(E, seg(c, base, foc), 1.0) + A * fl(length(c - foc) - 2.2);
    for (int k = 0; k < 3; k++) {
        float rr = fract(t * 0.55 + float(k) / 3.0) * 50.0 + 6.0;
        o += A * st(arc(c - foc, rr, an - 0.4, 0.8), 1.2) * (1.0 - rr / 56.0);
    }
    return o;
}
vec3 tFan(vec2 c, vec2 s, float t) {
    float R = s.x * 0.5 - 7.0, r = length(c);
    float a = atan(c.y, c.x) - t * 3.0 + r / R * 0.9;
    float f = fract(a * 5.0 / TAU);
    float blade = (1.0 - smoothstep(0.32, 0.36, f)) * smoothstep(0.0, 0.04, f) * smoothstep(R * 0.2, R * 0.24, r) * (1.0 - smoothstep(R * 0.84, R * 0.88, r));
    vec3 o = A * blade * 0.42 + neon(E, abs(r - R), 1.2) + neon(E, abs(r - R * 0.92), 1.0) * 0.5;
    o += D * fl(r - R * 0.2) * 0.6 + neon(D, abs(r - R * 0.2), 1.2);
    o += E * (st(seg(c, vec2(-R, -R), vec2(-R * 0.7, -R * 0.7)), 1.0) + st(seg(c, vec2(R, R), vec2(R * 0.7, R * 0.7)), 1.0));
    return o;
}
vec3 tThermo(vec2 c, vec2 s, float t) {
    float H = s.y * 0.5 - 10.0, v = clamp(uData.w, 0.0, 1.0);
    vec2 bulb = vec2(0.0, H - 6.0);
    float tube = box(c - vec2(0.0, -6.0), vec2(6.0, H - 6.0), 6.0);
    float shape = min(tube, length(c - bulb) - 11.0);
    float top = mix(bulb.y - 6.0, -H + 6.0, v);
    float liquid = max(min(box(c - vec2(0.0, -6.0), vec2(3.0, H - 9.0), 3.0), length(c - bulb) - 7.5), top - c.y);
    vec3 lc = mix(A, C, smoothstep(0.55, 0.9, v));
    vec3 o = neon(E, abs(shape), 1.2) + lc * (fl(liquid) * (0.8 + 0.2 * sin(t * 2.0 + c.y * 0.2)) + halo(liquid) * 1.5);
    for (int i = 0; i < 8; i++) {
        float y = mix(bulb.y - 14.0, -H + 8.0, float(i) / 7.0);
        o += E * st(seg(c, vec2(11.0, y), vec2(mod(float(i), 2.0) < 0.5 ? 19.0 : 15.0, y)), 1.0);
    }
    return o;
}
vec3 tBattery(vec2 c, vec2 s, float t) {
    float H = s.y * 0.5 - 12.0, W = s.x * 0.5 - 22.0;
    vec3 o = neon(D, abs(box(c, vec2(W, H), 6.0)), 1.6) + D * fl(box(c - vec2(0.0, -H - 4.0), vec2(W * 0.4, 3.0), 1.5));
    float k = fract(t * 0.12) * 6.0;
    for (int i = 0; i < 5; i++) {
        float fi = float(i);
        vec2 cc = vec2(0.0, H - 10.0 - fi * (2.0 * H - 12.0) / 5.0 - 4.0);
        float on = smoothstep(fi, fi + 0.4, k);
        o += mix(E * 0.35, A, on) * fl(box(c - cc, vec2(W - 6.0, (2.0 * H - 12.0) / 10.0 - 2.5), 2.0));
    }
    vec2 b = c;
    float bolt = min(seg(b, vec2(4.0, -12.0), vec2(-4.0, 1.0)), min(seg(b, vec2(-4.0, 1.0), vec2(4.0, -1.0)), seg(b, vec2(4.0, -1.0), vec2(-4.0, 12.0))));
    return o + C * (st(bolt, 1.8) + halo(bolt)) * (0.5 + 0.5 * sin(t * 3.0));
}
vec3 tTurbine(vec2 c, vec2 s, float t) {
    float H = s.y * 0.5 - 6.0;
    vec2 hub = vec2(0.0, -H * 0.35);
    vec3 o = neon(E, seg(c, hub, vec2(0.0, H)) - (c.y - hub.y) / (H - hub.y) * 1.4, 1.6);
    float d = 1e9;
    for (int i = 0; i < 3; i++) {
        float an = t * 1.2 + float(i) * TAU / 3.0;
        vec2 tip = hub + (s.x * 0.5 - 6.0) * vec2(cos(an), sin(an));
        float h = clamp(dot(c - hub, tip - hub) / dot(tip - hub, tip - hub), 0.0, 1.0);
        d = min(d, seg(c, hub, tip) - 2.2 * (1.0 - h));
    }
    o += A * (fl(d) * 0.8 + halo(d));
    return o + B * fl(length(c - hub) - 3.0) + neon(E, abs(c.y - H), 1.0) * step(abs(c.x), 26.0);
}
vec3 tFerris(vec2 c, vec2 s, float t) {
    float R = s.x * 0.5 - 10.0;
    vec2 ctr = vec2(0.0, -s.y * 0.12);
    vec2 q = c - ctr;
    vec3 o = neon(D, abs(length(q) - R), 1.4);
    o += E * st(min(seg(c, ctr, vec2(-R * 0.75, s.y * 0.5 - 8.0)), seg(c, ctr, vec2(R * 0.75, s.y * 0.5 - 8.0))), 1.6);
    float an0 = t * 0.35;
    for (int i = 0; i < 8; i++) {
        float an = an0 + float(i) * TAU / 8.0;
        vec2 e = R * vec2(cos(an), sin(an));
        o += E * st(seg(q, vec2(0.0), e), 1.0) * 0.7;
        float lit = 0.5 + 0.5 * sin(t * 2.5 - float(i) * 0.8);
        o += mix(B, A, lit) * fl(box(q - e - vec2(0.0, 5.0), vec2(3.5, 3.0), 1.5)) * (0.5 + 0.5 * lit);
    }
    return o + A * fl(length(q) - 3.0);
}
vec3 tTower(vec2 c, vec2 s, float t) {
    float H = s.y * 0.5 - 6.0, W = s.x * 0.5 - 10.0;
    vec2 tp = vec2(0.0, -H + 10.0);
    vec2 l0 = vec2(-W, H), r0 = vec2(W, H);
    float legs = min(seg(c, l0, tp), seg(c, r0, tp));
    vec3 o = neon(C, legs, 1.6) * 0.9;
    for (int i = 0; i < 7; i++) {
        float k = float(i) / 7.0;
        float y = mix(H, tp.y, k), hw = W * (1.0 - k);
        float y2 = mix(H, tp.y, k + 1.0 / 7.0), hw2 = W * (1.0 - k - 1.0 / 7.0);
        o += C * st(seg(c, vec2(-hw, y), vec2(hw, y)), 1.0) * 0.7;
        o += E * st(min(seg(c, vec2(-hw, y), vec2(hw2, y2)), seg(c, vec2(hw, y), vec2(-hw2, y2))), 1.0) * 0.8;
    }
    o += D * fl(box(c - vec2(0.0, mix(H, tp.y, 0.42)), vec2(W * 0.5, 3.0), 1.0)) + D * fl(box(c - vec2(0.0, mix(H, tp.y, 0.72)), vec2(W * 0.3, 2.5), 1.0));
    o += neon(C, seg(c, tp, tp - vec2(0.0, 9.0)), 1.2);
    float blink = pow(max(0.0, sin(t * 2.2)), 12.0);
    return o + C * (fl(length(c - tp + vec2(0.0, 10.0)) - 2.5) + halo(length(c - tp + vec2(0.0, 10.0))) * 4.0 * blink);
}
vec3 tPlasma(vec2 c, vec2 s, float t) {
    float R = s.x * 0.5 - 7.0, r = length(c), a = atan(c.y, c.x);
    vec3 o = neon(B, abs(r - R), 1.2) + B * fl(r - R) * 0.06;
    for (int k = 0; k < 5; k++) {
        float fk = float(k);
        float ak = fk * 1.2566 + 0.9 * sin(t * 0.6 + fk * 2.1) + (noise(r * 0.09 - t * 2.4 + fk * 7.0) - 0.5) * 0.9;
        float da = abs(mod(a - ak + PI, TAU) - PI) * r;
        float fade = smoothstep(R, R * 0.2, r) * 0.5 + 0.5;
        o += mix(B, C, 0.5 + 0.5 * sin(fk + t)) * (st(da, 1.2) + halo(da)) * fade * step(r, R) * (0.7 + 0.3 * noise(t * 9.0 + fk));
    }
    return o + mix(C, A, 0.3) * (fl(r - 5.0) + halo(r - 5.0) * 3.0);
}
vec3 tElevator(vec2 c, vec2 s, float t) {
    float H = s.y * 0.5 - 8.0, W = s.x * 0.5 - 16.0;
    vec3 o = neon(E, min(abs(c.x + W), abs(c.x - W)) + max(abs(c.y) - H, 0.0), 1.2);
    for (int i = 0; i < 6; i++) {
        float y = -H + float(i) * (2.0 * H) / 5.0;
        o += E * st(seg(c, vec2(-W - 6.0, y), vec2(-W, y)), 1.2) + E * st(seg(c, vec2(W, y), vec2(W + 6.0, y)), 1.2);
    }
    // faehrt Etage fuer Etage, haelt kurz (weiche Fahrt), Ziel aus dem Takt
    float ph = t / 2.6, k = floor(ph), f = smoothstep(0.15, 0.85, fract(ph));
    float f0 = floor(hash(k) * 5.0), f1 = floor(hash(k + 1.0) * 5.0);
    float fy = mix(f0, f1, f);
    float cy = H - 12.0 - fy * (2.0 * H - 24.0) / 4.0;
    float cab = box(c - vec2(0.0, cy), vec2(W - 5.0, 12.0), 2.5);
    o += A * fl(cab) * 0.18 + neon(A, abs(cab), 1.3);
    o += A * st(abs(c.x), 1.0) * step(abs(c.y - cy), 9.0) * 0.6;
    o += neon(E, seg(c, vec2(0.0, -H), vec2(0.0, cy - 12.0)), 1.0) * 0.8;
    float moving = 1.0 - step(0.85, fract(ph)) - (1.0 - step(0.15, fract(ph)));
    return o + C * fl(length(c - vec2(W + 9.0, -H - 1.0)) - 2.2) * (0.3 + 0.7 * moving);
}
vec3 tMetronome(vec2 c, vec2 s, float t) {
    float H = s.y * 0.5 - 8.0, W = s.x * 0.5 - 8.0;
    vec2 p0 = vec2(-W, H), p1 = vec2(W, H), p2 = vec2(W * 0.35, -H), p3 = vec2(-W * 0.35, -H);
    float body = min(min(seg(c, p0, p1), seg(c, p1, p2)), min(seg(c, p2, p3), seg(c, p3, p0)));
    vec3 o = neon(E, body, 1.3);
    vec2 piv = vec2(0.0, H * 0.55);
    float sw = sin(t * PI), an = 0.5 * sw;
    vec2 dir = vec2(sin(an), -cos(an));
    vec2 tip = piv + dir * H * 1.35;
    o += neon(A, seg(c, piv, tip), 1.4);
    vec2 wt = piv + dir * H * 0.95;
    o += B * fl(box(rot(an) * (c - wt), vec2(5.0, 3.5), 1.0));
    float tick = pow(abs(sw), 30.0);
    return o + C * (fl(length(c - piv) - 2.5) + halo(length(c - piv)) * 5.0 * tick);
}
vec3 tTarget(vec2 c, vec2 s, float t) {
    vec2 hs = s * 0.5 - 14.0;
    vec2 p0 = vec2(hs.x * sin(t * 0.7), hs.y * 0.6 * sin(t * 0.53 + 1.0));
    float sz = 11.0 + 4.0 * sin(t * 3.0);
    vec2 q = abs(c - p0);
    float br = min(max(abs(q.x - sz) , max(q.y - sz, sz - 5.0 - q.y)) , max(abs(q.y - sz), max(q.x - sz, sz - 5.0 - q.x)));
    vec3 o = neon(C, br, 1.4);
    o += E * st(min(abs(c.x - p0.x), abs(c.y - p0.y)), 1.0) * 0.45;
    float R = s.x * 0.5 - 6.0, a = atan(c.y, c.x);
    float dash = step(0.5, fract(a * 16.0 / TAU + t * 0.4));
    return o + D * st(abs(length(c) - R), 1.2) * dash + C * fl(length(c - p0) - 1.8);
}
vec3 tSpeaker(vec2 c, vec2 s, float t) {
    float R = s.x * 0.5 - 7.0, r = length(c);
    float beat = pow(max(0.0, sin(t * 5.5)), 10.0);
    vec3 o = neon(E, abs(r - R), 1.4) + E * st(abs(r - R * 0.86), 2.2) * 0.6;
    float cone = R * 0.62 * (1.0 + 0.05 * beat);
    o += neon(D, abs(r - cone), 1.4) + D * fl(r - cone) * 0.1;
    float cap = R * 0.22 * (1.0 + 0.12 * beat);
    o += A * (fl(r - cap) * (0.5 + 0.5 * beat) + st(abs(r - cap), 1.2));
    float ring = fract(t * 5.5 / TAU) * (R - cone) + cone;
    return o + A * st(abs(r - ring), 1.0) * (1.0 - (ring - cone) / (R - cone)) * 0.6;
}
vec3 tCompass(vec2 c, vec2 s, float t) {
    float R = s.x * 0.5 - 7.0, r = length(c);
    vec3 o = neon(E, abs(r - R), 1.2);
    float a = atan(c.y, c.x), ai = floor(a / (PI / 12.0) + 0.5) * (PI / 12.0);
    vec2 q = rot(ai) * c;
    bool major = mod(floor(a / (PI / 12.0) + 0.5), 6.0) == 0.0;
    o += (major ? D : E) * st(seg(q, vec2(R - (major ? 9.0 : 5.0), 0.0), vec2(R - 2.0, 0.0)), major ? 1.6 : 1.0);
    float th = 0.3 * sin(t * 0.5) + 0.08 * sin(t * 1.9);
    vec2 n = rot(-th) * c;
    float w = 5.0, l = R - 10.0;
    float dia = (abs(n.x) / w + abs(n.y) / l - 1.0) * w;
    o += (n.y < 0.0 ? C : E) * fl(dia) * 0.85 + neon(n.y < 0.0 ? C : D, abs(dia), 1.0) * 0.6;
    return o + A * fl(r - 2.0);
}

// ---------------------------------------------------------------- breite Module (192 x 73)
vec3 wOsc(vec2 c, vec2 s, float t) {
    float hh = s.y * 0.5 - 6.0;
    float f = hh * 0.75 * sin(c.x * 0.07 + t * 2.5) * sin(c.x * 0.013 - t * 0.6);
    float f2 = hh * 0.75 * sin((c.x + 0.5) * 0.07 + t * 2.5) * sin((c.x + 0.5) * 0.013 - t * 0.6);
    vec3 o = neon(A, curve(c.y, f, (f2 - f) * 2.0), 1.4);
    o += E * st(abs(c.y), 1.0) * 0.5;
    o += E * st(abs(mod(c.x + 4.0, 16.0) - 4.0) + max(abs(c.y) - 3.0, 0.0), 1.0) * 0.5;
    return o;
}
vec3 wLissa(vec2 c, vec2 s, float t) {
    vec2 hs = vec2(s.y * 0.85, s.y * 0.5 - 6.0);
    float d = 1e9;
    vec2 prev = vec2(0.0);
    for (int i = 0; i <= 64; i++) {
        float u = float(i) / 64.0 * TAU;
        vec2 p = hs * vec2(sin(3.0 * u + t * 0.5), sin(2.0 * u));
        if (i > 0) d = min(d, seg(c, prev, p));
        prev = p;
    }
    float u = t * 0.8;
    vec2 hd = hs * vec2(sin(3.0 * u + t * 0.5), sin(2.0 * u));
    return neon(B, d, 1.2) + C * (fl(length(c - hd) - 2.5) + halo(length(c - hd)) * 3.0);
}
vec3 wSpectrum(vec2 c, vec2 s, float t) {
    vec2 p = c + s * 0.5;
    float n = 24.0, bw = (s.x - 12.0) / n;
    float i = floor((p.x - 6.0) / bw);
    if (i < 0.0 || i >= n) return vec3(0.0);
    float h = (s.y - 12.0) * (0.12 + 0.85 * pow(noise(i * 0.7 + t * 2.2) * noise(i * 0.31 - t * 1.3 + 4.0) * 1.6, 1.3));
    float cx = 6.0 + (i + 0.5) * bw;
    float d = box(p - vec2(cx, s.y - 6.0 - h * 0.5), vec2(bw * 0.5 - 1.5, h * 0.5), 1.5);
    vec3 col = mix(D, A, clamp((s.y - 6.0 - p.y) / (s.y - 12.0), 0.0, 1.0));
    return col * (fl(d) * 0.85 + halo(d) * 0.6);
}
vec3 wSkyline(vec2 c, vec2 s, float t) {
    vec2 p = c + s * 0.5;
    float col = floor(p.x / 11.0);
    float h = s.y * (0.25 + 0.6 * hash(col * 3.7 + 1.0));
    float bx = col * 11.0 + 5.5;
    float d = box(p - vec2(bx, s.y - h * 0.5), vec2(4.8, h * 0.5), 0.6);
    vec3 o = E * fl(d) * 0.35 + D * st(abs(d), 1.0) * 0.7;
    vec2 w = floor((p - vec2(col * 11.0 + 2.0, s.y - h + 4.0)) / vec2(3.0, 4.0));
    vec2 wf = fract((p - vec2(col * 11.0 + 2.0, s.y - h + 4.0)) / vec2(3.0, 4.0));
    float lit = step(0.72, hash2(w + col * 13.0 + floor(t * 0.25 + hash(col) * 9.0)));
    float win = step(0.0, w.x) * step(w.x, 1.0) * step(0.0, w.y) * step(wf.x, 0.6) * step(wf.y, 0.55) * fl(d + 1.0);
    o += mix(A, C, step(0.8, hash(col + w.y))) * win * lit * 0.8;
    float tall = step(0.8, hash(col * 3.7 + 1.0));
    float ant = seg(p, vec2(bx, s.y - h), vec2(bx, s.y - h - 7.0));
    return o + tall * (E * st(ant, 1.0) + C * fl(length(p - vec2(bx, s.y - h - 8.0)) - 1.6) * pow(max(0.0, sin(t * 2.0 + col)), 6.0));
}
vec3 wNeon(vec2 c, vec2 s, float t) {
    float on = 1.0 - step(0.86, noise(t * 7.0)) * 0.75;
    float fr = abs(box(c, s * 0.5 - 9.0, 10.0));
    vec3 o = neon(C, fr, 2.2) * on;
    float x = c.x / (s.x * 0.5 - 22.0);
    float z = abs(c.y - (s.y * 0.5 - 20.0) * (abs(fract(x * 2.5 + 0.25) - 0.5) * 4.0 - 1.0)) * step(abs(x), 1.0);
    return o + neon(A, max(z, (abs(c.x) - (s.x * 0.5 - 22.0))) , 1.8) * (1.0 - step(0.93, noise(t * 5.0 + 9.0)) * 0.8);
}
float ecg(float u) {
    return 0.15 * exp(-pow((u - 0.2) / 0.035, 2.0)) - 0.12 * exp(-pow((u - 0.42) / 0.012, 2.0)) + exp(-pow((u - 0.45) / 0.013, 2.0))
         - 0.28 * exp(-pow((u - 0.48) / 0.013, 2.0)) + 0.25 * exp(-pow((u - 0.7) / 0.05, 2.0));
}
vec3 wEcg(vec2 c, vec2 s, float t) {
    vec2 p = c + s * 0.5;
    float P = 96.0, hh = s.y * 0.5 - 6.0;
    float f = -ecg(fract(p.x / P)) * hh * 1.5 + hh * 0.35;
    float f2 = -ecg(fract((p.x + 0.5) / P)) * hh * 1.5 + hh * 0.35;
    float head = mod(t * 70.0, s.x + 40.0);
    float age = head - p.x;
    float k = age < 0.0 ? 0.0 : exp(-age / (s.x * 0.45));
    vec3 o = A * (st(curve(c.y, f, (f2 - f) * 2.0), 1.4) + halo(curve(c.y, f, (f2 - f) * 2.0))) * k;
    return o + E * st(abs(c.y - hh * 0.35), 1.0) * 0.25 + C * fl(length(vec2(p.x - head, c.y - f)) - 2.2) * step(0.0, age + 2.0) * step(age, 2.0);
}
vec3 wTrain(vec2 c, vec2 s, float t) {
    vec2 p = c + s * 0.5;
    float rail = s.y - 12.0;
    vec3 o = E * (st(abs(p.y - rail), 1.0) + st(abs(p.y - rail - 4.0), 1.0) * 0.6);
    o += E * st(abs(mod(p.x + t * 140.0, 10.0) - 5.0) + max(abs(p.y - rail - 2.0) - 2.0, 0.0), 1.0) * 0.4;
    float x0 = mod(t * 95.0, s.x + 260.0) - 240.0;
    vec2 q = p - vec2(x0, rail - 10.0);
    float body = box(q - vec2(100.0, 0.0), vec2(100.0, 8.0), 4.0);
    float nose = length(max(vec2(q.x - 190.0, abs(q.y) - 2.0), 0.0) * vec2(0.35, 1.0)) - 6.0;
    float tr = min(body, nose);
    o += D * fl(tr) * 0.18 + neon(D, abs(tr), 1.2);
    o += A * st(abs(q.y + 2.0), 1.6) * step(4.0, q.x) * step(q.x, 196.0) * fl(tr + 2.0);
    o += A * (halo(length(q - vec2(206.0, 2.0)) - 1.5) * 3.0);
    for (int k = 0; k < 4; k++) {
        float y = rail - 16.0 + float(k) * 4.0, x1 = x0 - 6.0 - hash(float(k)) * 30.0;
        o += E * st(seg(p, vec2(x1 - 40.0, y), vec2(x1, y)), 1.0) * 0.6;
    }
    return o;
}
vec3 wRipples(vec2 c, vec2 s, float t) {
    vec3 o = vec3(0.0);
    for (int k = 0; k < 3; k++) {
        float fk = float(k), P = 3.2, ph = t / P + fk / 3.0;
        float id = floor(ph), age = fract(ph);
        vec2 ctr = (vec2(hash(id * 7.1 + fk), hash(id * 3.3 + fk * 5.0)) - 0.5) * (s - 30.0);
        vec2 q = (c - ctr) * vec2(1.0, 2.6);
        for (int j = 0; j < 2; j++) {
            float rr = age * 46.0 - float(j) * 9.0;
            if (rr > 0.0) o += mix(A, D, float(j)) * st(abs(length(q) - rr), 1.2) * (1.0 - age);
        }
    }
    return o;
}
vec3 wGrid(vec2 c, vec2 s, float t) {
    vec2 p = c + s * 0.5;
    float hy = s.y * 0.3;
    if (p.y < hy - 1.0) return vec3(0.0);
    float dy = max(p.y - hy, 0.5);
    float z = 16.0 / dy;
    float gy = fract(z * 2.0 + t * 0.9);
    float fy = fwidth(z * 2.0);
    float hl = 1.0 - smoothstep(0.0, fy * 1.5, min(gy, 1.0 - gy));
    float gx = (p.x - s.x * 0.5) * z * 0.12;
    float fx = fwidth(gx);
    float vl = 1.0 - smoothstep(0.0, fx * 1.4, abs(fract(gx + 0.5) - 0.5));
    float fade = smoothstep(0.0, s.y * 0.7, dy);
    return B * max(hl, vl) * (0.25 + 0.75 * fade) + C * st(abs(p.y - hy), 1.4) * 0.9 + C * exp(-(p.y - hy) * 0.15) * 0.15;
}
vec3 wSun(vec2 c, vec2 s, float t) {
    vec2 p = c + s * 0.5;
    float r = s.y * 0.78;
    vec2 ctr = vec2(s.x * 0.5, s.y - 4.0);
    float d = length(p - ctr) - r;
    float y = (ctr.y - p.y) / r;
    float gap = smoothstep(0.55, 0.0, y) * 0.55;
    float band = step(gap, fract(p.y * 0.12 + t * 0.35));
    vec3 col = mix(C, B, smoothstep(0.0, 1.0, y));
    float inside = fl(d) * step(p.y, ctr.y);
    return col * (inside * band * 0.8 + halo(d) * 1.4 * step(p.y, ctr.y)) + E * st(abs(p.y - ctr.y), 1.0);
}
vec3 wSignal(vec2 c, vec2 s, float t) {
    vec2 p = c + s * 0.5;
    float lvl = clamp(0.25 + 0.6 * noise(t * 0.8) + 0.15 * uData.z, 0.0, 1.0) * 7.0;
    vec3 o = vec3(0.0);
    for (int i = 0; i < 7; i++) {
        float fi = float(i);
        float h = (s.y - 16.0) * (0.2 + 0.8 * fi / 6.0);
        float d = box(p - vec2(s.x * 0.42 + fi * 14.0, s.y - 8.0 - h * 0.5), vec2(4.0, h * 0.5), 1.5);
        o += mix(E * 0.4, mix(D, A, fi / 6.0), smoothstep(fi, fi + 0.3, lvl)) * fl(d);
    }
    vec2 q = p - vec2(s.x * 0.2, s.y - 10.0);
    for (int k = 1; k <= 3; k++) {
        float rr = float(k) * 13.0;
        float on = 0.5 + 0.5 * sin(t * 3.0 - float(k) * 1.2);
        o += mix(E, A, on) * st(arc(q, rr, -PI * 0.75, PI * 0.5), 2.0);
    }
    return o + A * fl(length(q) - 2.5);
}
vec3 wBarcode(vec2 c, vec2 s, float t) {
    vec2 p = c + s * 0.5;
    float i = floor((p.x - 10.0) / 2.6);
    float bar = step(0.45, hash(i * 1.37 + 2.0)) * step(10.0, p.x) * step(p.x, s.x - 10.0) * step(8.0, p.y) * step(p.y, s.y - 8.0);
    float ly = s.y * 0.5 + (s.y * 0.5 - 10.0) * sin(t * 1.8);
    float near = exp(-abs(p.y - ly) * 0.15);
    vec3 o = mix(E * 0.6, D, near) * bar * smoothstep(0.0, 0.5, fract((p.x - 10.0) / 2.6)) * 0.9;
    return o + C * (st(abs(p.y - ly), 1.2) + halo(abs(p.y - ly)) * 1.5) * step(4.0, p.x) * step(p.x, s.x - 4.0);
}
vec3 wDna(vec2 c, vec2 s, float t) {
    float A0 = s.y * 0.5 - 9.0;
    float ph = c.x * 0.075 + t * 1.4;
    float y1 = A0 * sin(ph), y2 = -y1;
    float dy = A0 * 0.075 * cos(ph);
    float dep = cos(ph);
    vec3 o = mix(E, A, 0.5 + 0.5 * dep) * (st(curve(c.y, y1, dy), 1.6) + halo(curve(c.y, y1, dy)));
    o += mix(E, B, 0.5 - 0.5 * dep) * (st(curve(c.y, y2, -dy), 1.6) + halo(curve(c.y, y2, -dy)));
    float rx = abs(mod(c.x + t * 1.4 / 0.075, 10.0) - 5.0);
    return o + mix(A, B, 0.5 + 0.5 * sin(c.x * 0.3)) * st(rx, 1.0) * step(abs(c.y), abs(y1)) * 0.45;
}
vec3 wWave(vec2 c, vec2 s, float t) {
    float hh = s.y * 0.5 - 5.0;
    float env = smoothstep(s.x * 0.5, s.x * 0.2, abs(c.x));
    float a = hh * env * (0.25 + 0.75 * fbm(vec2(c.x * 0.045 - t * 1.3, t * 0.2)));
    float a2 = hh * smoothstep(s.x * 0.5, s.x * 0.2, abs(c.x + 0.5)) * (0.25 + 0.75 * fbm(vec2((c.x + 0.5) * 0.045 - t * 1.3, t * 0.2)));
    float d = abs(c.y) - a;
    vec3 col = mix(B, A, abs(c.y) / max(a, 1.0));
    return col * fl(d) * 0.3 + col * st(curve(abs(c.y), a, (a2 - a) * 2.0), 1.2) + E * st(abs(c.y), 1.0) * 0.4;
}
vec3 wTrails(vec2 c, vec2 s, float t) {
    vec3 o = vec3(0.0);
    for (int k = 0; k < 4; k++) {
        float fk = float(k);
        float off = (fk - 1.5) * (s.y * 0.17);
        float y = off + s.y * 0.12 * sin(c.x * 0.018 + fk * 0.9);
        float dy = s.y * 0.12 * 0.018 * cos(c.x * 0.018 + fk * 0.9);
        float dist = curve(c.y, y, dy);
        float dir = k < 2 ? 1.0 : -1.0;
        float streak = pow(fract(c.x * 0.006 * dir - t * (0.35 + 0.1 * fk) + fk * 0.37), 5.0);
        vec3 col = k < 2 ? C : A;
        o += col * (st(dist, 1.6) + halo(dist)) * (0.12 + 0.88 * streak);
    }
    return o;
}
vec3 wCassette(vec2 c, vec2 s, float t) {
    vec2 hs = s * 0.5 - 5.0;
    vec3 o = neon(D, abs(box(c, hs, 5.0)), 1.3);
    o += E * st(abs(box(c - vec2(0.0, -hs.y * 0.15), vec2(hs.x * 0.7, hs.y * 0.45), 4.0)), 1.0);
    o += E * st(abs(box(c - vec2(0.0, hs.y * 0.78), vec2(hs.x * 0.45, hs.y * 0.18), 2.0)), 1.0);
    float k = fract(t * 0.03);
    for (int i = 0; i < 2; i++) {
        float sgn = i == 0 ? -1.0 : 1.0;
        vec2 q = c - vec2(sgn * hs.x * 0.38, -hs.y * 0.15);
        float tape = mix(6.0, hs.y * 0.42, i == 0 ? 1.0 - k : k);
        o += B * fl(length(q) - tape) * 0.22 + B * st(abs(length(q) - tape), 1.0) * 0.6;
        vec2 r = rot(t * (i == 0 ? 2.4 : 1.6)) * q;
        float a = atan(r.y, r.x), tooth = abs(mod(a, TAU / 6.0) - TAU / 12.0) * length(r);
        o += A * st(tooth, 1.6) * step(length(r), 5.5) * step(2.0, length(r)) + A * st(abs(length(q) - 6.0), 1.2);
    }
    return o;
}
vec3 wTacho(vec2 c, vec2 s, float t) {
    vec2 ctr = vec2(0.0, s.y * 0.5 - 6.0);
    vec2 q = c - ctr;
    float R = s.y - 14.0;
    float v = clamp(0.45 + 0.3 * sin(t * 0.9) + 0.2 * (noise(t * 3.0) - 0.5), 0.0, 1.0);
    vec3 o = E * st(arc(q, R, PI, PI * 0.8), 2.0) + C * st(arc(q, R, PI * 1.8, PI * 0.2), 3.0);
    for (int i = 0; i <= 10; i++) {
        float ak = PI + PI * float(i) / 10.0;
        vec2 r = rot(ak) * q;
        o += (i >= 8 ? C : D) * st(seg(r, vec2(R - (mod(float(i), 2.0) < 0.5 ? 10.0 : 6.0), 0.0), vec2(R - 3.0, 0.0)), 1.2);
    }
    float an = PI + PI * v;
    o += neon(A, seg(q, vec2(0.0), (R - 6.0) * vec2(cos(an), sin(an))), 1.6);
    return o + A * fl(length(q) - 4.0);
}
// Leiterbahnen der Platine: 5 Zuege zu je 4 Punkten (0..1)
vec2 trace(float n) {
    if (n < 0.5) return vec2(0.03, 0.2);
    if (n < 1.5) return vec2(0.3, 0.2);
    if (n < 2.5) return vec2(0.38, 0.5);
    if (n < 3.5) return vec2(0.62, 0.5);
    if (n < 4.5) return vec2(0.03, 0.8);
    if (n < 5.5) return vec2(0.2, 0.8);
    if (n < 6.5) return vec2(0.28, 0.55);
    if (n < 7.5) return vec2(0.38, 0.55);
    if (n < 8.5) return vec2(0.97, 0.15);
    if (n < 9.5) return vec2(0.75, 0.15);
    if (n < 10.5) return vec2(0.7, 0.45);
    if (n < 11.5) return vec2(0.62, 0.45);
    if (n < 12.5) return vec2(0.97, 0.85);
    if (n < 13.5) return vec2(0.8, 0.85);
    if (n < 14.5) return vec2(0.72, 0.6);
    if (n < 15.5) return vec2(0.62, 0.6);
    if (n < 16.5) return vec2(0.5, 0.05);
    if (n < 17.5) return vec2(0.5, 0.3);
    if (n < 18.5) return vec2(0.45, 0.38);
    return vec2(0.45, 0.45);
}
vec3 wCircuit(vec2 c, vec2 s, float t) {
    vec3 o = vec3(0.0);
    vec2 sp = c + s * 0.5;
    for (int k = 0; k < 5; k++) {
        float d = 1e9;
        for (int j = 0; j < 3; j++) d = min(d, seg(sp, trace(float(k * 4 + j)) * s, trace(float(k * 4 + j + 1)) * s));
        o += D * st(d, 1.3) * 0.75;
        o += E * st(abs(length(sp - trace(float(k * 4)) * s) - 2.5), 1.0);
        float u = fract(t * 0.4 + float(k) * 0.23) * 3.0;
        int j = int(floor(u));
        vec2 pp = mix(trace(float(k * 4 + j)) * s, trace(float(k * 4 + j + 1)) * s, fract(u));
        o += A * (fl(length(sp - pp) - 1.8) + halo(length(sp - pp)) * 3.0);
    }
    o += B * st(abs(box(sp - s * vec2(0.5, 0.5), vec2(s.x * 0.12, s.y * 0.13), 2.0)), 1.2) + B * fl(box(sp - s * vec2(0.5, 0.5), vec2(s.x * 0.12, s.y * 0.13), 2.0)) * 0.1;
    return o;
}
vec3 wGalaxy(vec2 c, vec2 s, float t) {
    vec2 q = rot(0.3) * c * vec2(1.0, 2.4);
    float r = length(q) + 1.0, a = atan(q.y, q.x);
    float R = s.x * 0.36;
    float arm = pow(0.5 + 0.5 * cos(2.0 * (a - log(r) * 2.4 + t * 0.25)), 5.0);
    float dens = exp(-r / R * 2.6);
    float grain = 0.7 + 0.3 * noise2(q * 0.25 + t * 0.1);
    return mix(A, B, smoothstep(0.0, R, r)) * arm * dens * grain * 1.4 + mix(C, A, 0.5) * exp(-r * 0.2) * 0.9;
}
vec3 wSeismo(vec2 c, vec2 s, float t) {
    vec2 p = c + s * 0.5;
    float drumX = s.x - 14.0;
    vec3 o = vec3(0.0);
    for (int k = 1; k < 4; k++) o += E * st(abs(p.y - s.y * float(k) / 4.0), 1.0) * 0.25 * step(p.x, drumX - 10.0);
    float u = p.x + t * 45.0;
    float amp = (s.y * 0.38) * pow(noise(u * 0.012), 3.0) * 2.0;
    float f = amp * sin(u * 0.9), f2 = (s.y * 0.38) * pow(noise((u + 0.5) * 0.012), 3.0) * 2.0 * sin((u + 0.5) * 0.9);
    float y = s.y * 0.5 - f;
    o += A * (st(curve(p.y, y, -(f2 - f) * 2.0), 1.1) + halo(curve(p.y, y, -(f2 - f) * 2.0)) * 0.5) * step(p.x, drumX - 10.0) * smoothstep(0.0, 30.0, p.x);
    vec2 dq = p - vec2(drumX, s.y * 0.5);
    o += neon(D, abs(length(dq) - 10.0), 1.3);
    vec2 r = rot(-t * 4.5) * dq;
    o += D * st(abs(r.y), 1.0) * step(length(dq), 9.0);
    float sy = s.y * 0.5 - amp * sin((drumX - 10.0 + t * 45.0) * 0.9);
    return o + neon(C, seg(p, vec2(drumX - 10.0, sy), vec2(drumX - 3.0, s.y * 0.5)), 1.2);
}
vec3 wFuji(vec2 c, vec2 s, float t) {
    vec2 p = c + s * 0.5;
    float base = s.y * 0.68, cx = s.x * 0.5, W = s.x * 0.36, Hm = base - 8.0;
    vec2 moon = vec2(s.x * 0.8, 14.0);
    vec3 o = A * (fl(length(p - moon) - 7.0) * 0.55 + halo(length(p - moon) - 7.0) * 1.2);
    float u = clamp(abs(p.x - cx) / W, 0.0, 1.0);
    float ym = base - Hm * pow(1.0 - u, 1.25) * (1.0 - 0.06 * step(u, 0.06));
    if (p.y < base) {
        float dm = curve(p.y, ym, 0.0);
        o += D * st(dm, 1.4) * step(u, 0.999) + B * step(ym, p.y) * 0.12;
        o += mix(B, A, 0.6) * step(ym, p.y) * step(p.y, base - Hm * 0.72) * 0.55;
    } else {
        float ry = 2.0 * base - p.y;
        float xr = p.x + 2.0 * sin(p.y * 1.3 + t * 2.0);
        float ur = clamp(abs(xr - cx) / W, 0.0, 1.0);
        float yr = base - Hm * pow(1.0 - ur, 1.25);
        o += D * step(yr, ry) * 0.18 * (0.6 + 0.4 * sin(p.y * 2.0 + t * 3.0));
        o += A * fl(length((vec2(xr, ry) - moon) * vec2(1.0, 1.6)) - 7.0) * 0.25;
    }
    return o + E * st(abs(p.y - base), 1.0);
}
vec3 wTunnel(vec2 c, vec2 s, float t) {
    vec3 o = vec3(0.0);
    vec2 hs = s * 0.5 - 4.0;
    for (int k = 0; k < 6; k++) {
        float z = fract(float(k) / 6.0 + t * 0.22);
        float sc = z * z;
        float d = abs(box(c, hs * sc + 0.5, 6.0 * sc + 0.5));
        o += mix(B, C, z) * st(d, 1.0 + z) * z;
    }
    vec2 q = abs(c);
    float diag = seg(q, vec2(0.0), hs);
    return o + E * st(diag, 1.0) * 0.6;
}
vec3 wMoon(vec2 c, vec2 s, float t) {
    vec2 p = c + s * 0.5;
    vec2 m = vec2(s.x * 0.28, s.y * 0.5);
    float rm = s.y * 0.32;
    float disk = length(p - m) - rm, shade = length(p - m - vec2(rm * 0.45, -rm * 0.2)) - rm * 0.92;
    float cres = max(disk, -shade);
    vec3 o = mix(A, vec3(1.0), 0.2) * (fl(cres) * 0.7 + halo(disk) * 0.8);
    float cl = fbm(vec2(p.x * 0.025 - t * 0.12, p.y * 0.06));
    float cl2 = fbm(vec2(p.x * 0.04 - t * 0.2 + 5.0, p.y * 0.09 + 2.0));
    float cover = smoothstep(0.5, 0.7, cl) * 0.8;
    o *= 1.0 - cover;
    o += D * smoothstep(0.48, 0.52, cl) * (1.0 - smoothstep(0.52, 0.7, cl)) * 0.5 + E * smoothstep(0.55, 0.75, cl2) * 0.35;
    return o;
}
vec3 wPie(vec2 c, vec2 s, float t) {
    vec2 p = c + s * 0.5;
    vec2 ctr = vec2(s.y * 0.55, s.y * 0.5);
    vec2 q = rot(t * 0.15) * (p - ctr);
    float R = s.y * 0.4, r = length(q);
    vec4 v = clamp(uData, 0.02, 1.0);
    float tot = v.x + v.y + v.z + v.w;
    float a = mod(atan(q.y, q.x), TAU) / TAU * tot;
    vec3 col = a < v.x ? A : (a < v.x + v.y ? B : (a < v.x + v.y + v.z ? D : C));
    float edge = min(min(abs(a), abs(a - v.x)), min(abs(a - v.x - v.y), abs(a - v.x - v.y - v.z))) / tot * TAU * r;
    float ring = abs(r - R * 0.75) - R * 0.25;
    vec3 o = col * fl(ring) * smoothstep(1.0, 2.5, edge) * 0.75;
    float x0 = s.y * 1.25, bw = s.x - x0 - 8.0;
    for (int i = 0; i < 4; i++) {
        float y = 12.0 + float(i) * (s.y - 24.0) / 3.0;
        float val = i == 0 ? v.x : (i == 1 ? v.y : (i == 2 ? v.z : v.w));
        vec3 cc = i == 0 ? A : (i == 1 ? B : (i == 2 ? D : C));
        o += E * st(seg(p, vec2(x0, y), vec2(x0 + bw, y)), 3.0) * 0.4;
        o += cc * st(seg(p, vec2(x0, y), vec2(x0 + bw * val, y)), 3.0);
    }
    return o;
}

vec3 tall(float i, vec2 c, vec2 s, float t) {
    if (i < 0.5) return tRadar(c, s, t);
    if (i < 1.5) return tTorii(c, s, t);
    if (i < 2.5) return tGyro(c, s, t);
    if (i < 3.5) return tThermo(c, s, t);
    if (i < 4.5) return tClock(c, s, t);
    if (i < 5.5) return tTower(c, s, t);
    if (i < 6.5) return tCube(c, s, t);
    if (i < 7.5) return tTraffic(c, s, t);
    if (i < 8.5) return tGauge(c, s, t);
    if (i < 9.5) return tLantern(c, s, t);
    if (i < 10.5) return tGears(c, s, t);
    if (i < 11.5) return tTurbine(c, s, t);
    if (i < 12.5) return tLoad(c, s, t);
    if (i < 13.5) return tElevator(c, s, t);
    if (i < 14.5) return tOrbits(c, s, t);
    if (i < 15.5) return tMetronome(c, s, t);
    if (i < 16.5) return tFan(c, s, t);
    if (i < 17.5) return tBattery(c, s, t);
    if (i < 18.5) return tPlasma(c, s, t);
    if (i < 19.5) return tDish(c, s, t);
    if (i < 20.5) return tFerris(c, s, t);
    if (i < 21.5) return tSpeaker(c, s, t);
    if (i < 22.5) return tTarget(c, s, t);
    return tCompass(c, s, t);
}
vec3 wide(float i, vec2 c, vec2 s, float t) {
    if (i < 0.5) return wSkyline(c, s, t);
    if (i < 1.5) return wOsc(c, s, t);
    if (i < 2.5) return wTrain(c, s, t);
    if (i < 3.5) return wLissa(c, s, t);
    if (i < 4.5) return wSpectrum(c, s, t);
    if (i < 5.5) return wSun(c, s, t);
    if (i < 6.5) return wEcg(c, s, t);
    if (i < 7.5) return wNeon(c, s, t);
    if (i < 8.5) return wGrid(c, s, t);
    if (i < 9.5) return wRipples(c, s, t);
    if (i < 10.5) return wCassette(c, s, t);
    if (i < 11.5) return wDna(c, s, t);
    if (i < 12.5) return wTacho(c, s, t);
    if (i < 13.5) return wBarcode(c, s, t);
    if (i < 14.5) return wFuji(c, s, t);
    if (i < 15.5) return wWave(c, s, t);
    if (i < 16.5) return wCircuit(c, s, t);
    if (i < 17.5) return wMoon(c, s, t);
    if (i < 18.5) return wSignal(c, s, t);
    if (i < 19.5) return wTrails(c, s, t);
    if (i < 20.5) return wGalaxy(c, s, t);
    if (i < 21.5) return wSeismo(c, s, t);
    if (i < 22.5) return wTunnel(c, s, t);
    return wPie(c, s, t);
}

void main() {
    A = uA.rgb; B = uB.rgb; C = uC.rgb; D = uD.rgb; E = uE.rgb * 1.35;
    vec2 px = qt_TexCoord0 * uSize;
    // Form der Flaeche: oben buendig, unten rund
    vec2 hq = abs(px - vec2(uSize.x * 0.5, (uSize.y - uR) * 0.5)) - (vec2(uSize.x * 0.5, (uSize.y + uR) * 0.5) - vec2(uR));
    float inside = 1.0 - smoothstep(-0.6, 0.6, length(max(hq, 0.0)) + min(max(hq.x, hq.y), 0.0) - uR);

    vec3 col = vec3(0.0);
    vec2 g = px - vec2(14.0, 92.0);
    int cx = int(floor(g.x / 204.0)), cy = int(floor(g.y / 164.0));
    if (g.x >= 0.0 && g.y >= 0.0 && cx < 6 && cy < 4) {
        vec2 lc = g - vec2(float(cx) * 204.0, float(cy) * 164.0);
        bool hi = mod(float(cx + cy), 2.0) < 0.5;               // hochkant geteilt, sonst quer
        int h = hi ? (lc.x < 96.0 ? 0 : 1) : (lc.y < 76.0 ? 0 : 1);
        vec2 o = hi ? vec2(h == 0 ? 0.0 : 99.0, 0.0) : vec2(0.0, h == 0 ? 0.0 : 79.0);
        vec2 s = hi ? vec2(93.0, 152.0) : vec2(192.0, 73.0);
        vec2 p = lc - o;
        if (p.x >= 0.0 && p.y >= 0.0 && p.x < s.x && p.y < s.y) {
            int idx = (cy * 3 + cx / 2) * 2 + h;
            float ti = uT * (0.85 + 0.3 * hash(float(idx) + (hi ? 0.0 : 50.0)));   // jedes Modul im eigenen Tempo
            vec3 m = hi ? tall(float(idx), p - s * 0.5, s, ti) : wide(float(idx), p - s * 0.5, s, ti);
            // weich an den Modulraendern, nichts wird hart abgeschnitten
            float edge = smoothstep(0.0, 5.0, p.x) * smoothstep(0.0, 5.0, s.x - p.x) * smoothstep(0.0, 5.0, p.y) * smoothstep(0.0, 5.0, s.y - p.y);
            // gestaffeltes Erscheinen von oben-mitte nach aussen
            float del = abs(float(cx) - 2.5) * 0.09 + float(cy) * 0.11 + float(h) * 0.04;
            float app = smoothstep(del, del + 0.35, uOpen);
            col = m * edge * app;
        }
    }
    // Lesehof: unter Schrift weich abdimmen (mehrere Proben = breiter, weicher Uebergang)
    vec2 tx = 6.0 / uSize;
    float rd = 0.4 * texture(uRead, qt_TexCoord0).a + 0.15 * (texture(uRead, qt_TexCoord0 + vec2(tx.x, 0.0)).a + texture(uRead, qt_TexCoord0 - vec2(tx.x, 0.0)).a
             + texture(uRead, qt_TexCoord0 + vec2(0.0, tx.y)).a + texture(uRead, qt_TexCoord0 - vec2(0.0, tx.y)).a);
    col *= 1.0 - 0.8 * smoothstep(0.0, 0.9, rd);
    col = min(col * uK, vec3(1.0)) * inside;
    // Alpha 0: Licht wird addiert (Neon auf Schwarz und auf den Muster-Fenstern), nichts darunter wird abgedeckt
    fragColor = vec4(col * qt_Opacity, 0.0);
}
