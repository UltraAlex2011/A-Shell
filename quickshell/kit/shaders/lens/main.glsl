
vec3 grab(vec2 px, float bias) {
    vec2 s = clamp((uPos + px) / uScreen, vec2(0.001), vec2(0.999));
    return texture(uSrc, s, bias).rgb;
}

// Form samt Schultern (angedockt): je Seite ein Kreisbogen vom oberen Rand in die Seitenkante, wie im Design
float sdBody(vec2 c, vec2 h) {
    float d = sdShape(c, h);
    if (uEarW > 0.5) {
        vec2 q = vec2(abs(c.x) - h.x, c.y + h.y);          // q.x: nach aussen ab Seitenkante, q.y: ab Oberkante
        float box = max(max(-q.x, q.x - uEarW), max(-q.y, q.y - uEarH));
        float arc = uEarW - length(q - vec2(uEarW, uEarH));
        d = min(d, max(box, arc));
    }
    return d;
}

// Ein Farbkanal durch die Scheibe: Strahl von oben, an der Oberflaeche (Normale N) gebrochen, laeuft durch die
// Dicke T zum Hintergrund
vec2 through(vec3 N, float eta, float T) {
    vec3 r = refract(vec3(0.0, 0.0, -1.0), N, eta);
    return r.xy / max(0.25, -r.z) * T;
}

void main() {
    vec2 p = qt_TexCoord0 * uSize;
    vec2 c = p - uSize * 0.5;
    vec2 h = max(uSize * 0.5 - vec2(uPad), vec2(1.0));
    float d = sdBody(c, h);
    float t = uT;

    // ---- Schatten (Standard aus)
    float S = max(1.0, uPad * 0.9);
    float ds = sdShape(c - vec2(0.0, S * 0.22), h);
    float shA = uShadow > 0.0 ? pow(1.0 - smoothstep(-S * 0.25, S, ds), 2.2) * 0.62 * uShadow : 0.0;
    vec3 shC = mix(mix(uBase.rgb, uAcc.rgb, 0.22) * 0.5, vec3(0.0), smoothstep(0.0, S * 0.6, ds));
    float a = clamp(0.5 - d, 0.0, 1.0);
    if (a <= 0.0) { fragColor = vec4(shC * shA, shA) * qt_Opacity; return; }

    // ---- Oberflaeche: gerundete Kante (Viertelkreis der Breite B), oben an der Bildschirmkante keine Kante
    float e = max(0.0, -d);
    vec2 n = vec2(sdBody(c + vec2(1.0, 0.0), h) - sdBody(c - vec2(1.0, 0.0), h),
                  sdBody(c + vec2(0.0, 1.0), h) - sdBody(c - vec2(0.0, 1.0), h));
    n = n / max(1e-4, length(n));
    float edgeOn = 1.0 - uOpenTop * smoothstep(-0.55, -0.85, n.y);
    float B = max(6.0, min(22.0, min(h.x, h.y) * 0.92));
    float s = min(0.985, clamp(1.0 - e / B, 0.0, 1.0) * edgeOn);
    // feine Struktur der Glasart (Theme) neigt die Oberflaeche zusaetzlich
    vec2 micro = themeWarp(p, c, h, s, t) * 0.035 * uFx;
    vec3 N = normalize(vec3(n * s + micro, sqrt(max(0.0, 1.0 - s * s))));
    float open = smoothstep(0.0, 1.0, uOpen);

    // ---- Brechung je Farbkanal (Dispersion) durch die Dicke; Zeiger drueckt die Scheibe zur Lupe, Klick als Welle
    float T = B * 1.6 * uRefr * open;
    vec2 mp = uMouse.xy - p;
    vec2 lens = mp * 0.06 * exp(-dot(mp, mp) / 9800.0) * uMouse.z * uRefr;
    vec2 rp = p - uRipple.xy;
    float rl = length(rp), ring = rl - uRipple.z * 460.0;
    lens += (rp / max(1.0, rl)) * exp(-ring * ring / 180.0) * exp(-uRipple.z * 2.4) * uRipple.w * 12.0 * uFx;
    float dsp = 0.03 * uDisp * (1.0 + 2.0 * uVel);
    vec2 base = themeSnap(p + lens);
    float bias = log2(1.0 + uFrost * 4.0);
    float o = 0.8 + 1.6 * uFrost;
    vec2 jr = vec2(o, -o * 0.5), jb = vec2(-o * 0.5, o);
    vec2 pr = base + through(N, 1.0 / (1.5 - dsp), T);
    vec2 pg = base + through(N, 1.0 / 1.5, T);
    vec2 pb = base + through(N, 1.0 / (1.5 + dsp), T);
    vec3 g = vec3((grab(pr + jr, bias).r + grab(pr - jr, bias).r) * 0.5,
                  (grab(pg + jr, bias).g + grab(pg - jr, bias).g) * 0.5,
                  (grab(pb + jb, bias).b + grab(pb - jb, bias).b) * 0.5);
    g = themeGrade(g);

    // ---- Absorption: am duennen Rand weniger Glas im Weg als in der Mitte (nur ein Hauch)
    float thick = sqrt(max(0.0, 1.0 - s * s));
    g *= mix(vec3(1.0), mix(vec3(1.0), uAcc.rgb, 0.12), thick);

    // ---- Gleichmaessiger Ton fuer die Lesbarkeit: Mindestdunkelheit aus der Helligkeit hinter der ganzen Flaeche
    vec3 dark = uBase.rgb * 0.45 * uGlass;
    vec2 mid = uSize * 0.5;
    vec3 avg = (grab(mid - vec2(h.x * 0.7, 0.0), 6.0) + grab(mid, 6.0) + grab(mid + vec2(h.x * 0.7, 0.0), 6.0)) / 3.0;
    float Y = dot(avg, vec3(0.2126, 0.7152, 0.0722)), Yd = dot(dark, vec3(0.2126, 0.7152, 0.0722));
    float tint = mix(1.0, max(uTint, clamp((Y - 0.10) / max(0.001, Y - Yd), 0.0, 1.0)), uGlass);
    vec3 col = mix(g, dark, tint);

    // ---- Fresnel: an der steilen Kante spiegelt das Glas die Umgebung (weich, aus dem Inneren gespiegelt)
    float cosT = N.z;
    float F = (0.04 + 0.96 * pow(1.0 - cosT, 5.0)) * uShine * uGlass;
    vec3 env = grab(p - n * (B * 2.0) + vec2(0.0, -B), 4.0) * 0.6 + mix(uHi.rgb, vec3(1.0), 0.5) * 0.18;
    col = mix(col, env, clamp(F, 0.0, 0.85));

    // ---- Glanzlichter: Licht oben links, Gegenlicht unten rechts, ein Licht folgt dem Zeiger
    vec3 V = vec3(0.0, 0.0, 1.0);
    // Licht faellt steil von oben (etwas links) und als Gegenlicht von unten: Streifen entlang der Kanten
    vec3 L1 = normalize(vec3(-0.25, -1.0, 0.7)), L2 = normalize(vec3(0.2, 1.0, 0.8));
    vec3 L3 = normalize(vec3(uMouse.xy - p, 140.0));
    float sp1 = pow(max(dot(N, normalize(L1 + V)), 0.0), 26.0);
    float sp2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 34.0);
    float sp3 = pow(max(dot(N, normalize(L3 + V)), 0.0), 90.0) * uMouse.z;
    vec3 lc = mix(uHi.rgb, vec3(1.0), 0.6);
    col += lc * (sp1 * 0.42 + sp2 * 0.26 + sp3 * 0.45) * uShine * uGlass;

    vec4 o4 = vec4(col, 1.0);
    // ---- Muster des Themes: klar gezeichnet, gleichmaessig, unter dem Inhalt
    o4.rgb += themePattern(p, c, h, t) * uPat * uFx;
    // schwarz (kein Glas): geglaettete Haarlinie als Kante
    float la = lineAt(d + 0.5, 1.0) * 0.85 * edgeOn * (1.0 - uGlass) * uLineK;
    o4 = o4 * (1.0 - la) + vec4(uLine.rgb, 1.0) * la;

    fragColor = (o4 * a + vec4(shC * shA, shA) * (1.0 - a)) * qt_Opacity;
}
