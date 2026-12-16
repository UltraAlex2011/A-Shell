// Nord: Arktis - Eis, Fjord, Polarnacht - 16 eigene Hintergruende
vec2 themePx(vec2 px) { return px; }

vec3 themeAnim(int id, vec2 uv, vec2 px, float t) {
    vec3 a = uAcc.rgb, b = uAcc2.rgb, hi = uHi.rgb, wr = uWarn.rgb;
    vec2 r = uSize / max(uSize.x, uSize.y), q = uv * r;
    if (id == 0) {            // Polarlicht: Vorhaenge wogen ueber den Himmel
        float x = uv.x + 0.15 * sin(uv.y * 2.5 + t * 0.25);
        float f = fbm(vec2(x * 3.0 + t * 0.06, 1.7));
        return mix(a, b, uv.y) * smoothstep(0.42, 0.8, f) * smoothstep(1.05, 0.15, uv.y) * (0.55 + 0.45 * noise(vec2(x * 60.0, t * 0.2))) * 0.22;
    } else if (id == 1) {     // Eisgrate wachsen
        float n = 1.0 - abs(fbm(q * 5.0 + vec2(0.0, t * 0.02)) * 2.0 - 1.0);
        return mix(a, hi, 0.4) * pow(n, 8.0) * 0.2;
    } else if (id == 2) {     // Schneeverwehung: feine Schlieren fegen waagerecht
        float y = uv.y * 30.0 + fbm(vec2(uv.x * 2.0 - t * 0.3, uv.y * 4.0)) * 4.0;
        return hi * smoothstep(0.9, 1.0, sin(y)) * fbm(vec2(uv.x * 4.0 - t * 0.6, uv.y * 8.0)) * 0.12;
    } else if (id == 3) {     // Gletscher: Hoehenlinien kriechen talwaerts
        float h = fbm(q * 2.0 + vec2(0.0, -t * 0.015)) * 14.0 + uv.y * 4.0;
        return mix(a, hi, 0.3) * seg((fract(h) - 0.5) * 9.0, 1.0) * 0.12;
    } else if (id == 4) {     // Fjordnebel: Schichten liegen uebereinander und treiben
        vec3 o = vec3(0.0);
        for (int i = 0; i < 3; i++) { float fi = float(i); o += mix(a, b, fi / 2.0) * smoothstep(0.45, 0.8, fbm(vec2(uv.x * 2.0 + t * (0.02 + fi * 0.015), uv.y * 6.0 + fi * 3.0))) * exp(-abs(uv.y - 0.4 - fi * 0.2) * 5.0) * 0.09; }
        return o;
    } else if (id == 5) {     // Eisschollen: Risse driften langsam
        vec2 p = q * 5.0 + vec2(t * 0.03, 0.0);
        float cr = 1.0 - smoothstep(0.0, 0.06, abs(noise(p) - noise(p + 3.7)));
        return mix(hi, a, 0.4) * cr * 0.16;
    } else if (id == 6) {     // Gezeiten am vereisten Ufer
        float y = 0.6 + 0.12 * sin(t * 0.3) + 0.02 * sin(uv.x * 18.0 + t);
        return a * smoothstep(y, y + 0.02, uv.y) * 0.06 + hi * exp(-abs(uv.y - y) * 70.0) * smoothstep(0.5, 0.8, fbm(vec2(uv.x * 10.0 + t * 0.2, t * 0.1))) * 0.16;
    } else if (id == 7) {     // Kaelteschimmer: kalter Glanz zieht diagonal
        float sh = exp(-pow((uv.x + uv.y) * 0.5 - fract(t * 0.07) * 1.4 + 0.2, 2.0) * 90.0);
        return mix(a, hi, 0.6) * sh * 0.14 + a * 0.02;
    } else if (id == 8) {     // Bergketten im Nebel ziehen in Ebenen
        vec3 o = vec3(0.0);
        for (int i = 0; i < 3; i++) { float fi = float(i), y = 0.45 + fi * 0.17 + 0.1 * abs(sin(uv.x * (3.0 + fi) + fi + t * (0.02 + fi * 0.02)));
            o += mix(hi, a, fi / 2.0) * (smoothstep(y, y + 0.01, uv.y) * 0.03 + exp(-abs(uv.y - y) * 110.0) * 0.08); }
        return o;
    } else if (id == 9) {     // kaltes Lichtnetz wie unter Eis
        vec2 p = q * 7.0; float c = 0.0;
        for (int i = 0; i < 3; i++) { p += vec2(sin(p.y * 1.2 - t * 0.3), cos(p.x * 1.3 + t * 0.25)) * 0.45; c += 1.0 / (1.0 + 45.0 * abs(sin(p.x) * sin(p.y))); }
        return mix(a, hi, 0.3) * smoothstep(0.4, 1.4, c) * 0.13;
    } else if (id == 10) {    // Wolkenzug ueber der Tundra
        return mix(a, hi, 0.3) * smoothstep(0.5, 0.78, fbm(q * vec2(2.5, 5.0) + vec2(t * 0.04, 0.0))) * 0.11;
    } else if (id == 11) {    // Eisblumen wachsen aus der Ecke
        vec2 d = q; float rr = length(d), an = atan(d.y, d.x);
        float br = 1.0 - abs(fbm(vec2(an * 6.0, rr * 4.0 - t * 0.05)) * 2.0 - 1.0);
        return hi * pow(br, 10.0) * smoothstep(0.9 + 0.1 * sin(t * 0.2), 0.1, rr) * 0.2;
    } else if (id == 12) {    // Nordlichtstrahlen: senkrechte Strahlen flimmern
        float ray = pow(noise(vec2(uv.x * 40.0, t * 0.3)), 3.0);
        return mix(b, a, uv.y) * ray * smoothstep(1.0, 0.0, uv.y) * 0.18;
    } else if (id == 13) {    // Eissee: weite Wellenringe
        vec2 c = vec2(0.5, 0.65) * r; float d = length((q - c) * vec2(1.0, 2.0));
        return mix(a, hi, 0.4) * pow(0.5 + 0.5 * sin(d * 50.0 - t * 1.2), 14.0) * smoothstep(0.8, 0.0, d) * 0.16;
    } else if (id == 14) {    // Pulverschnee-Fahnen wehen von einem Grat
        float ridge = 0.35 + 0.08 * sin(uv.x * 5.0);
        float plume = smoothstep(0.5, 0.85, fbm(vec2(uv.x * 4.0 - t * 0.5 - (uv.y - ridge) * 3.0, uv.y * 6.0)));
        return hi * plume * step(ridge, uv.y) * exp(-(uv.y - ridge) * 4.0) * 0.16 + a * seg((uv.y - ridge) * uSize.y, 1.2) * 0.12;
    }
    // 15: Atemhauch - ein Nebelring blueht auf und vergeht
    float ph = fract(t * 0.12), d = length(q - vec2(0.5) * r);
    return mix(hi, a, ph) * exp(-abs(d - ph * 0.6) * 18.0) * (1.0 - ph) * smoothstep(0.4, 0.9, fbm(q * 4.0 + t * 0.05)) * 0.3;
}
