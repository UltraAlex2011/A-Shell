// Pixel blocks for the Minecraft frames: every texture is a 6x6 grid of pixels, mixed from the theme's
// tones, with a fixed random distribution per block (the same on every opening). Edges stay axis-aligned and sharp.
.pragma library

function rnd(i) { const v = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); }

// tones: array of colors (dark -> light); weights decide how often each tone appears
function block(c, x, y, size, seed, tones, weights) {
    const n = 6, p = size / n;
    let sum = 0; for (const w of weights) sum += w;
    for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
            let r = rnd(seed * 97 + j * 13 + i) * sum, k = 0;
            while (k < weights.length - 1 && r > weights[k]) { r -= weights[k]; k++; }
            c.fillStyle = tones[k];
            c.fillRect(x + i * p, y + j * p, Math.ceil(p), Math.ceil(p));
        }
}

// breaking stage 0..1 as crack lines of pixels, like when mining
function cracks(c, x, y, size, seed, stage, color) {
    if (stage <= 0) return;
    const n = 6, p = size / n, count = Math.ceil(stage * 10);
    c.fillStyle = color;
    for (let k = 0; k < count; k++) {
        const i = Math.floor(rnd(seed * 31 + k) * n), j = Math.floor(rnd(seed * 53 + k * 7) * n);
        c.fillRect(x + i * p, y + j * p, Math.ceil(p), Math.ceil(p));
    }
}
