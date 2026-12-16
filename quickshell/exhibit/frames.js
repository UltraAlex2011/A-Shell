.pragma library
// Frames of the exhibit wall, each theme its own world. Frame.qml uses this to draw
// edge, decoration and last the surface (below) into one canvas.
// Jeder Stil hat:
//   shape(ctx, g, i)  outline as a path, i = inset in px (lines on the edge)
//   paint(ctx, g)     edge and decoration
//   depth(u)          this deep the top edge reaches: this much is cleared behind title/extra
//   hook(g)           color of the small hooks at the ends of these gaps
//   fill(g)           color of the surface (default: g.c.fill)
// g: x, y, w, h (field in the canvas), u (scale), c (colors), glow (0..2), bleed (margin around the field)

function rgba(c, a) {
    return "rgba(" + Math.round(c.r * 255) + "," + Math.round(c.g * 255) + "," + Math.round(c.b * 255) + ","
        + (a === undefined ? c.a : a) + ")";
}
function mix(a, b, t) {
    return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t, a: a.a };
}
// fixed randomness: the same field looks the same on every draw
function rnd(i) {
    const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
}
// glow: soft halo in one color, never further than the edge of the canvas
function glow(ctx, g, color, size) {
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.shadowColor = rgba(color, Math.min(1, 0.8 * g.glow));
    ctx.shadowBlur = g.glow > 0 ? Math.min(size, g.bleed * 0.75) : 0;
}
function plain(ctx) {
    ctx.shadowBlur = 0;
    ctx.shadowColor = "rgba(0,0,0,0)";
}
function box(g, i) { return { x: g.x + i, y: g.y + i, w: g.w - 2 * i, h: g.h - 2 * i }; }

function roundRect(ctx, g, i, r) {
    const b = box(g, i);
    r = Math.max(0, Math.min(r - i, b.w / 2, b.h / 2));
    ctx.beginPath();
    ctx.moveTo(b.x + r, b.y);
    ctx.arcTo(b.x + b.w, b.y, b.x + b.w, b.y + b.h, r);
    ctx.arcTo(b.x + b.w, b.y + b.h, b.x, b.y + b.h, r);
    ctx.arcTo(b.x, b.y + b.h, b.x, b.y, r);
    ctx.arcTo(b.x, b.y, b.x + b.w, b.y, r);
    ctx.closePath();
}
function poly(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    ctx.closePath();
}
// gradient from top to bottom over the height of the field
function vgrad(ctx, g, color, a0, a1) {
    const gr = ctx.createLinearGradient(0, g.y, 0, g.y + g.h);
    gr.addColorStop(0, rgba(color, a0));
    gr.addColorStop(1, rgba(color, a1));
    return gr;
}

// ---- Clean: hairline, lit from above, no effects
const clean = {
    radius: g => 10,
    shape(ctx, g, i) { roundRect(ctx, g, i, 10); },
    paint(ctx, g) {
        const gr = ctx.createLinearGradient(0, g.y, 0, g.y + g.h);
        gr.addColorStop(0, rgba(g.c.light, 0.2));
        gr.addColorStop(0.35, rgba(g.c.light, 0.1));
        gr.addColorStop(1, rgba(g.c.light, 0.05));
        ctx.strokeStyle = gr;
        ctx.lineWidth = 1;
        this.shape(ctx, g, 0.5);
        ctx.stroke();
    },
    depth: u => 2,
    hook: g => rgba(g.c.light, 0.2)
};

// ---- Tokyo Night, Leitstand: abgeschraegte Ecken, leuchtende Klammern, Statuslichter
const tokyonight = {
    cut(g, i) {
        const b = box(g, i), k = Math.round(16 * g.u), s = Math.round(5 * g.u);
        return [[b.x + k, b.y], [b.x + b.w - s, b.y], [b.x + b.w, b.y + s], [b.x + b.w, b.y + b.h - k],
                [b.x + b.w - k, b.y + b.h], [b.x + s, b.y + b.h], [b.x, b.y + b.h - s], [b.x, b.y + k]];
    },
    shape(ctx, g, i) { poly(ctx, this.cut(g, i)); },
    paint(ctx, g) {
        const c = g.c, u = g.u;
        ctx.lineWidth = 1;
        ctx.strokeStyle = vgrad(ctx, g, c.line, 1, 0.55);
        this.shape(ctx, g, 0.5);
        ctx.stroke();
        // brackets around the two big slants
        const lw = Math.max(2, Math.round(2 * u)), o = lw / 2;
        const k = Math.round(16 * u), L = Math.round(30 * u);
        const x0 = g.x + o, y0 = g.y + o, x1 = g.x + g.w - o, y1 = g.y + g.h - o;
        ctx.lineWidth = lw;
        ctx.lineJoin = "miter";
        glow(ctx, g, c.acc, 12 * u);
        ctx.strokeStyle = rgba(c.acc, 1);
        ctx.beginPath();
        ctx.moveTo(x0, y0 + k + L);
        ctx.lineTo(x0, y0 + k);
        ctx.lineTo(x0 + k, y0);
        ctx.lineTo(x0 + k + L, y0);
        ctx.stroke();
        glow(ctx, g, c.acc2, 12 * u);
        ctx.strokeStyle = rgba(c.acc2, 1);
        ctx.beginPath();
        ctx.moveTo(x1, y1 - k - L);
        ctx.lineTo(x1, y1 - k);
        ctx.lineTo(x1 - k, y1);
        ctx.lineTo(x1 - k - L, y1);
        ctx.stroke();
        // four status lights on the bottom edge, fading out to the right
        const lx = g.x + Math.round(12 * u), lwid = Math.round(8 * u), lh = Math.max(2, Math.round(2 * u));
        glow(ctx, g, c.acc, 8 * u);
        for (let n = 0; n < 4; n++) {
            ctx.fillStyle = rgba(c.acc, [1, 0.7, 0.45, 0.25][n]);
            ctx.fillRect(lx + n * (lwid + Math.round(4 * u)), g.y + g.h - lh / 2 - 0.5, lwid, lh);
        }
    },
    depth: u => Math.max(2, Math.round(2 * u)) + 1,
    hook: g => rgba(g.c.acc, 0.9)
};

// ---- Gruvbox, btop in the terminal: double line like box-drawing characters, corner blocks
const gruvbox = {
    shape(ctx, g, i) { const b = box(g, i); ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); },
    paint(ctx, g) {
        const c = g.c, u = g.u, lw = Math.max(2, Math.round(2 * u)), gap = Math.round(4 * u);
        glow(ctx, g, c.acc, 10 * u);
        ctx.lineWidth = lw;
        ctx.strokeStyle = rgba(c.acc, 0.95);
        this.shape(ctx, g, lw / 2);
        ctx.stroke();
        plain(ctx);
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(c.acc, 0.45);
        this.shape(ctx, g, lw + gap + 0.5);
        ctx.stroke();
        // corner blocks cover the joints of both lines
        const q = lw + gap + 1;
        glow(ctx, g, c.acc, 8 * u);
        ctx.fillStyle = rgba(c.acc, 1);
        for (const [x, y] of [[g.x, g.y], [g.x + g.w - q, g.y], [g.x, g.y + g.h - q], [g.x + g.w - q, g.y + g.h - q]])
            ctx.fillRect(x, y, q, q);
    },
    depth: u => Math.max(2, Math.round(2 * u)) + Math.round(4 * u) + 2,
    hook: g => rgba(g.c.acc, 0.95)
};

// ---- Nord, cabin in the snow: snow lies on the top edge, icicles hang from it
const nord = {
    r: g => Math.round(12 * g.u),
    shape(ctx, g, i) { roundRect(ctx, g, i, this.r(g)); },
    paint(ctx, g) {
        const c = g.c, u = g.u, r = this.r(g), seed = Math.round(g.w * 7 + g.h);
        glow(ctx, g, c.acc, 14 * u);
        ctx.lineWidth = Math.max(1, 1.5 * u);
        ctx.strokeStyle = vgrad(ctx, g, c.acc, 0.85, 0.3);
        this.shape(ctx, g, ctx.lineWidth / 2);
        ctx.stroke();
        // snow cover: soft hills, at most as high as the margin above the field
        const top = g.y, step = Math.max(18, Math.round(34 * u)), hMax = Math.min(8 * u, g.bleed * 0.8);
        const x0 = g.x + r * 0.55, x1 = g.x + g.w - r * 0.55, n = Math.max(2, Math.round((x1 - x0) / step));
        const pts = [];
        for (let k = 0; k <= n; k++) {
            const edge = k === 0 || k === n ? 0.15 : 1;
            pts.push([x0 + (x1 - x0) * k / n, top - hMax * edge * (0.35 + 0.65 * rnd(seed + k))]);
        }
        ctx.beginPath();
        ctx.moveTo(x0, top + 1.5 * u);
        ctx.lineTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < pts.length; k++) {
            const mx = (pts[k - 1][0] + pts[k][0]) / 2, my = (pts[k - 1][1] + pts[k][1]) / 2;
            ctx.quadraticCurveTo(pts[k - 1][0], pts[k - 1][1], mx, my);
        }
        ctx.lineTo(x1, top + 1.5 * u);
        ctx.closePath();
        const sg = ctx.createLinearGradient(0, top - hMax, 0, top + 2 * u);
        sg.addColorStop(0, rgba(c.hi, 0.95));
        sg.addColorStop(1, rgba(mix(c.hi, c.acc, 0.25), 0.8));
        glow(ctx, g, c.hi, 8 * u);
        ctx.fillStyle = sg;
        ctx.fill();
        // icicles at every second to third spot
        plain(ctx);
        for (let k = 1; k < n; k++) {
            if (rnd(seed * 3 + k) < 0.45) continue;
            const x = x0 + (x1 - x0) * (k - 0.5 + rnd(seed + k * 5)) / n;
            const len = (6 + 12 * rnd(seed + k * 11)) * u, half = Math.max(1.2, 1.8 * u);
            const ig = ctx.createLinearGradient(0, top, 0, top + len);
            ig.addColorStop(0, rgba(c.hi, 0.85));
            ig.addColorStop(1, rgba(c.acc, 0));
            ctx.fillStyle = ig;
            ctx.beginPath();
            ctx.moveTo(x - half, top + 1);
            ctx.lineTo(x + half, top + 1);
            ctx.lineTo(x, top + len);
            ctx.closePath();
            ctx.fill();
        }
    },
    depth: u => Math.round(2 * u) + 2,
    hook: g => rgba(g.c.acc, 0.85)
};

// ---- Blockwelt, inventory: pixel edge with stepped corners, light top left, shadow bottom right
const minecraft = {
    p: g => Math.max(2, Math.round(3 * g.u)),
    shape(ctx, g, i) {
        const p = this.p(g), x = Math.round(g.x), y = Math.round(g.y), w = Math.round(g.w), h = Math.round(g.h);
        poly(ctx, [[x + p, y], [x + w - p, y], [x + w - p, y + p], [x + w, y + p], [x + w, y + h - p],
                   [x + w - p, y + h - p], [x + w - p, y + h], [x + p, y + h], [x + p, y + h - p],
                   [x, y + h - p], [x, y + p], [x + p, y + p]]);
    },
    paint(ctx, g) {
        const c = g.c, p = this.p(g), x = Math.round(g.x), y = Math.round(g.y), w = Math.round(g.w), h = Math.round(g.h);
        ctx.fillStyle = "rgba(0,0,0,1)";
        ctx.fillRect(x + p, y, w - 2 * p, p);
        ctx.fillRect(x + p, y + h - p, w - 2 * p, p);
        ctx.fillRect(x, y + p, p, h - 2 * p);
        ctx.fillRect(x + w - p, y + p, p, h - 2 * p);
        for (const [cx, cy] of [[x + p, y + p], [x + w - 2 * p, y + p], [x + p, y + h - 2 * p], [x + w - 2 * p, y + h - 2 * p]])
            ctx.fillRect(cx, cy, p, p);
        ctx.fillStyle = rgba(c.hi, 0.5);
        ctx.fillRect(x + 2 * p, y + p, w - 4 * p, p);
        ctx.fillRect(x + p, y + 2 * p, p, h - 4 * p);
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(x + 2 * p, y + h - 2 * p, w - 4 * p, p);
        ctx.fillRect(x + w - 2 * p, y + 2 * p, p, h - 4 * p);
    },
    depth: u => 2 * Math.max(2, Math.round(3 * u)),
    hook: g => "rgba(0,0,0,1)",
    fill: g => rgba(mix(g.c.fill, g.c.card, 0.35), g.c.fill.a)
};

// ---- Catppuccin, Sammelalbum: dicke Pastellkante im Verlauf, Fotoecken
const catppuccin = {
    r: g => Math.round(8 * g.u),
    shape(ctx, g, i) { roundRect(ctx, g, i, this.r(g)); },
    paint(ctx, g) {
        const c = g.c, u = g.u, lw = Math.max(2, Math.round(2.5 * u));
        const gr = ctx.createLinearGradient(g.x, g.y, g.x + g.w, g.y + g.h);
        gr.addColorStop(0, rgba(c.acc, 1));
        gr.addColorStop(1, rgba(c.acc2, 1));
        glow(ctx, g, c.acc, 16 * u);
        ctx.lineWidth = lw;
        ctx.strokeStyle = gr;
        this.shape(ctx, g, lw / 2);
        ctx.stroke();
        // photo corners: triangles that hold the corners of the card
        const L = Math.round(18 * u), o = -Math.round(1 * u);
        const corners = [[g.x + o, g.y + o, 1, 1], [g.x + g.w - o, g.y + o, -1, 1],
                         [g.x + o, g.y + g.h - o, 1, -1], [g.x + g.w - o, g.y + g.h - o, -1, -1]];
        for (const [x, y, sx, sy] of corners) {
            const fg = ctx.createLinearGradient(x, y, x + sx * L, y + sy * L);
            fg.addColorStop(0, rgba(mix(c.acc2, c.hi, 0.35), 1));
            fg.addColorStop(1, rgba(c.acc2, 1));
            glow(ctx, g, c.bg, 6 * u);
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + sx * L, y);
            ctx.lineTo(x, y + sy * L);
            ctx.closePath();
            ctx.fill();
            plain(ctx);
            ctx.lineWidth = 1;
            ctx.strokeStyle = rgba(c.hi, 0.55);
            ctx.beginPath();
            ctx.moveTo(x + sx * L, y);
            ctx.lineTo(x, y + sy * L);
            ctx.stroke();
        }
    },
    depth: u => Math.max(2, Math.round(2.5 * u)) + 2,
    hook: g => rgba(g.c.acc, 1)
};

// ---- Gothic, cathedral: notched corners with jewels, pointed arch on top, silver and crimson
const gothic = {
    shape(ctx, g, i) {
        const b = box(g, i), n = Math.round(9 * g.u);
        const cx = b.x + b.w / 2, aw = Math.round(46 * g.u), ah = Math.min(10 * g.u, g.bleed * 0.85) * (1 - i / (6 * g.u + 1));
        ctx.beginPath();
        ctx.moveTo(b.x + n, b.y);
        ctx.lineTo(cx - aw, b.y);
        ctx.bezierCurveTo(cx - aw * 0.45, b.y, cx - aw * 0.12, b.y - ah * 0.35, cx, b.y - ah);
        ctx.bezierCurveTo(cx + aw * 0.12, b.y - ah * 0.35, cx + aw * 0.45, b.y, cx + aw, b.y);
        ctx.lineTo(b.x + b.w - n, b.y);
        ctx.arc(b.x + b.w, b.y, n, Math.PI, Math.PI / 2, true);
        ctx.lineTo(b.x + b.w, b.y + b.h - n);
        ctx.arc(b.x + b.w, b.y + b.h, n, -Math.PI / 2, -Math.PI, true);
        ctx.lineTo(b.x + n, b.y + b.h);
        ctx.arc(b.x, b.y + b.h, n, 0, -Math.PI / 2, true);
        ctx.lineTo(b.x, b.y + n);
        ctx.arc(b.x, b.y, n, Math.PI / 2, 0, true);
        ctx.closePath();
    },
    paint(ctx, g) {
        const c = g.c, u = g.u, lw = Math.max(1, 1.5 * u);
        glow(ctx, g, c.acc2, 12 * u);
        ctx.lineWidth = lw;
        ctx.strokeStyle = vgrad(ctx, g, c.line, 1, 0.7);
        this.shape(ctx, g, lw / 2);
        ctx.stroke();
        plain(ctx);
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(c.line, 0.35);
        this.shape(ctx, g, Math.round(4 * u) + 0.5);
        ctx.stroke();
        // jewels in the notched corners and on the tip of the arch
        const n = Math.round(9 * u), d = Math.max(2.5, n * 0.42);
        const ah = Math.min(10 * u, g.bleed * 0.85), dp = Math.max(2, d * 0.7);
        const gems = [[g.x, g.y, d], [g.x + g.w, g.y, d], [g.x, g.y + g.h, d], [g.x + g.w, g.y + g.h, d],
                      [g.x + g.w / 2, g.y - ah + dp * 0.3, dp]];
        for (const [x, y, s] of gems) {
            glow(ctx, g, c.acc2, 10 * u);
            const jg = ctx.createLinearGradient(x, y - s, x, y + s);
            jg.addColorStop(0, rgba(c.acc2, 1));
            jg.addColorStop(1, rgba(c.warn, 1));
            ctx.fillStyle = jg;
            poly(ctx, [[x, y - s], [x + s, y], [x, y + s], [x - s, y]]);
            ctx.fill();
            plain(ctx);
            ctx.lineWidth = 1;
            ctx.strokeStyle = rgba(c.line, 0.9);
            ctx.stroke();
        }
    },
    depth: u => Math.round(4 * u) + 3,
    hook: g => rgba(g.c.line, 1)
};

// ---- Nothing, dot matrix: the edge is a row of dots, a red recording lamp
const nothing = {
    r: g => Math.round(14 * g.u),
    shape(ctx, g, i) { roundRect(ctx, g, i, this.r(g)); },
    // dots at equal distance along the rounded edge
    dots(g, i, step) {
        const b = box(g, i), r = Math.max(0, this.r(g) - i);
        const sx = b.w - 2 * r, sy = b.h - 2 * r, q = Math.PI * r / 2;
        const segs = [sx, q, sy, q, sx, q, sy, q], total = segs.reduce((a, v) => a + v, 0);
        const n = Math.max(4, Math.round(total / step)), out = [];
        const corner = (cx, cy, a0, t) => [cx + r * Math.cos(a0 + t * Math.PI / 2), cy + r * Math.sin(a0 + t * Math.PI / 2)];
        for (let k = 0; k < n; k++) {
            let s = k * total / n, j = 0;
            while (j < segs.length - 1 && s > segs[j]) { s -= segs[j]; j++; }
            const t = segs[j] > 0 ? s / segs[j] : 0;
            switch (j) {
            case 0: out.push([b.x + r + t * sx, b.y]); break;
            case 1: out.push(corner(b.x + b.w - r, b.y + r, -Math.PI / 2, t)); break;
            case 2: out.push([b.x + b.w, b.y + r + t * sy]); break;
            case 3: out.push(corner(b.x + b.w - r, b.y + b.h - r, 0, t)); break;
            case 4: out.push([b.x + b.w - r - t * sx, b.y + b.h]); break;
            case 5: out.push(corner(b.x + r, b.y + b.h - r, Math.PI / 2, t)); break;
            case 6: out.push([b.x, b.y + b.h - r - t * sy]); break;
            default: out.push(corner(b.x + r, b.y + r, Math.PI, t));
            }
        }
        return out;
    },
    paint(ctx, g) {
        const c = g.c, u = g.u, dr = Math.max(1, 1.2 * u);
        const lamp = [g.x + g.w - this.r(g) - Math.round(10 * u), g.y + g.h - dr];
        for (const [x, y] of this.dots(g, dr, Math.max(5, Math.round(7 * u)))) {
            if (Math.abs(x - lamp[0]) < 5 * u && y > g.y + g.h / 2) continue;
            const a = 0.85 - 0.5 * (y - g.y) / g.h;
            ctx.fillStyle = rgba(c.tx, a);
            ctx.beginPath();
            ctx.arc(x, y, dr, 0, 2 * Math.PI);
            ctx.fill();
        }
        glow(ctx, g, c.warn, 12 * u);
        ctx.fillStyle = rgba(c.warn, 1);
        ctx.beginPath();
        ctx.arc(lamp[0], lamp[1], Math.max(2, 2.8 * u), 0, 2 * Math.PI);
        ctx.fill();
    },
    depth: u => Math.round(3 * u) + 2,
    hook: g => rgba(g.c.tx, 0.85)
};

// ---- Matugen, Material You: big rounding, edge in the mood color with glow, surface in the tone
const matugen = {
    r: g => Math.round(22 * g.u),
    shape(ctx, g, i) { roundRect(ctx, g, i, this.r(g)); },
    paint(ctx, g) {
        const c = g.c, u = g.u, lw = Math.max(1.5, 1.5 * u);
        glow(ctx, g, c.mood, 16 * u);
        ctx.lineWidth = lw;
        ctx.strokeStyle = vgrad(ctx, g, c.mood, 0.95, 0.35);
        this.shape(ctx, g, lw / 2);
        ctx.stroke();
    },
    depth: u => Math.max(2, Math.round(1.5 * u)) + 2,
    hook: g => rgba(g.c.mood, 0.95),
    fill: g => rgba(mix(g.c.fill, g.c.mood, 0.07), g.c.fill.a)
};

const styles = { clean, tokyonight, gruvbox, nord, minecraft, catppuccin, gothic, nothing, matugen };
function style(id) { return styles[id] || clean; }

// Ein ganzes Feld zeichnen; gaps = [[x0, x1], ...] in Feld-Koordinaten (Titel/Zusatz)
function draw(ctx, id, g, gaps, hookLen) {
    const s = style(id);
    ctx.reset();
    s.paint(ctx, g);
    plain(ctx);
    const depth = s.depth(g.u);
    ctx.strokeStyle = s.hook(g);
    ctx.lineWidth = 1;
    for (const [a, b] of gaps) {
        const x0 = Math.round(g.x + a), x1 = Math.round(g.x + b);
        ctx.clearRect(x0, 0, x1 - x0, g.y + depth);
        ctx.beginPath();
        ctx.moveTo(x0 - 0.5, g.y);
        ctx.lineTo(x0 - 0.5, g.y + hookLen);
        ctx.moveTo(x1 + 0.5, g.y);
        ctx.lineTo(x1 + 0.5, g.y + hookLen);
        ctx.stroke();
    }
    // surface last, below everything already drawn
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = s.fill ? s.fill(g) : rgba(g.c.fill);
    s.shape(ctx, g, 0);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
}
