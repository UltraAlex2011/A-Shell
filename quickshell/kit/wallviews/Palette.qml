// Farben aus einem Bild: zeichnet es klein auf eine Canvas, liest die Pixel und bildet mit k-Means
// 6 Farben (nach Anteil sortiert), dazu mittlere Helligkeit und eine Tageszeit-Schaetzung.
// Rechnet nur bei einem neuen Bild (kurz verzoegert, damit schnelles Blaettern nichts kostet).
import QtQuick

Item {
    id: pal
    property url source
    property var colors: []              // [{ hex, share }]
    property real light: 0               // 0..1
    readonly property string daytime: light < 0.2 ? "Nacht" : light < 0.38 ? "Dusk" : light < 0.6 ? "Tag" : "bright day"
    // Canvas malt nur, solange sie sichtbar ist: praktisch durchsichtig hinter der Vorschau
    opacity: 0.004
    width: 64; height: 36

    onSourceChanged: wait.restart()
    Timer { id: wait; interval: 220; onTriggered: if (pal.source.toString()) cv.loadImage(pal.source) }

    Canvas {
        id: cv
        width: pal.width; height: pal.height
        renderStrategy: Canvas.Immediate
        onImageLoaded: requestPaint()
        onPaint: {
            const src = pal.source;
            if (!src.toString() || !isImageLoaded(src)) return;
            const ctx = getContext("2d");
            ctx.reset();
            ctx.drawImage(src, 0, 0, width, height);
            const d = ctx.getImageData(0, 0, width, height).data, px = [];
            let lum = 0;
            for (let i = 0; i < d.length; i += 4) {
                const r = d[i], g = d[i + 1], b = d[i + 2];
                px.push([r, g, b]);
                lum += (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
            }
            pal.light = lum / px.length;
            // k-Means mit Startpunkten ueber die Helligkeit verteilt
            const k = 6;
            px.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
            let cs = [];
            for (let j = 0; j < k; j++) cs.push(px[Math.floor((j + 0.5) / k * px.length)].slice());
            let cnt = [];
            for (let it = 0; it < 8; it++) {
                const sum = cs.map(() => [0, 0, 0]); cnt = cs.map(() => 0);
                for (const p of px) {
                    let bi = 0, bd = 1e9;
                    for (let j = 0; j < k; j++) {
                        const dr = p[0] - cs[j][0], dg = p[1] - cs[j][1], db = p[2] - cs[j][2], dd = dr * dr + dg * dg + db * db;
                        if (dd < bd) { bd = dd; bi = j; }
                    }
                    sum[bi][0] += p[0]; sum[bi][1] += p[1]; sum[bi][2] += p[2]; cnt[bi]++;
                }
                for (let j = 0; j < k; j++) if (cnt[j]) cs[j] = [sum[j][0] / cnt[j], sum[j][1] / cnt[j], sum[j][2] / cnt[j]];
            }
            const hx = (v) => ("0" + Math.round(v).toString(16)).slice(-2);
            pal.colors = cs.map((c, j) => ({ hex: "#" + hx(c[0]) + hx(c[1]) + hx(c[2]), share: cnt[j] / px.length }))
                           .filter(c => c.share > 0).sort((a, b) => b.share - a.share);
            unloadImage(src);
        }
    }
}
