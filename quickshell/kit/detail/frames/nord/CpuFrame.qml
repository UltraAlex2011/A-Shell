// Nord · CPU: frost flowers. Hoarfrost grows along the edges from all four corners: main branches with side shoots,
// branched like real ice crystals (always at 60°); free outwards, short inwards so the text stays clear.
// The content thaws: from slightly enlarged it becomes sharp and clear.
import QtQuick
import qs.motion
import "../.."

FrameBase {
    id: g
    readonly property real r: sq ? 0 : 16
    Tween { id: growTw; value: 0 }
    Tween { id: clearTw; value: 0 }
    Component.onCompleted: { growTw.to(1, 900 * pace, 0, Motion.soft); clearTw.to(1, 520 * pace, 240 * pace, Motion.soft); }
    function leave() { clearTw.to(0, 150 * pace, 0, Motion.soft); growTw.to(0, 280 * pace, 40 * pace, Motion.soft); goneAfter(340); }
    function part(i) { const v = stagger(clearTw.value, i, 1.6, 0.18); return [v, 0, 0, 1.03 - 0.03 * v]; }
    readonly property real grow: growTw.value
    visible: grow > 0.003

    Rectangle {
        x: g.ax; y: g.ay; width: g.aw; height: g.ah
        radius: g.r; antialiasing: true
        color: g.bg; opacity: Math.min(1, g.grow * 2)
        border.width: 1; border.color: g.alpha(g.acc, 0.25)
    }

    // compute the branches once (fixed, different per corner), then draw up to the matching depth per progress
    readonly property var branches: {
        const out = [], reach = Math.min(aw * 0.34, 520);
        const corners = [[2, 2, 1, 1], [aw - 2, 2, -1, 1], [aw - 2, ah - 2, -1, -1], [2, ah - 2, 1, -1]];
        corners.forEach((c, ci) => {
            // two main branches per corner: along the horizontal and the vertical edge
            [[c[2], 0, reach], [0, c[3], Math.min(ah * 0.7, reach)]].forEach((d, di) => {
                const len = d[2] * (0.7 + 0.3 * noise(ci * 7 + di));
                out.push([c[0], c[1], c[0] + d[0] * len, c[1] + d[1] * len, 0, 2.2]);
                // side shoots at 60°, inwards and outwards, shorter towards the end
                for (let k = 1; k < 9; k++) {
                    const t = k / 9, bx = c[0] + d[0] * len * t, by = c[1] + d[1] * len * t;
                    const sl = (1 - t) * 46 * (0.5 + noise(ci * 31 + di * 13 + k));
                    for (const side of [1, -1]) {
                        const ang = Math.atan2(d[1], d[0]) + side * Math.PI / 3;
                        // inside is the side pointing to the middle of the view
                        const inward = (Math.cos(ang) * (aw / 2 - bx) + Math.sin(ang) * (ah / 2 - by)) > 0;
                        const l = inward ? sl * 0.35 : sl;
                        const ex = bx + Math.cos(ang) * l, ey = by + Math.sin(ang) * l;
                        out.push([bx, by, ex, ey, t, 1.2]);
                        // second level: small twigs on the side shoots
                        if (l > 18) for (const f of [0.45, 0.75]) {
                            const sx = bx + (ex - bx) * f, sy = by + (ey - by) * f;
                            const a2 = ang - side * Math.PI / 3, l2 = l * 0.3;
                            out.push([sx, sy, sx + Math.cos(a2) * l2, sy + Math.sin(a2) * l2, t + 0.08, 0.9]);
                        }
                    }
                }
            });
        });
        return out;
    }
    Canvas {
        id: frost
        x: g.ax - 40; y: g.ay - 40; width: g.aw + 80; height: g.ah + 80
        antialiasing: true
        readonly property real p: g.grow
        onPChanged: requestPaint()
        onPaint: {
            const c = getContext("2d");
            c.reset();
            c.translate(40, 40);
            c.lineCap = "round";
            // range 0..1 of the branch, depending on start point t
            for (const b of g.branches) {
                const f = Math.max(0, Math.min(1, (p * 1.5 - b[4]) * 2.2));
                if (f <= 0) continue;
                c.strokeStyle = g.alpha(b[5] > 2 ? g.acc : g.hi, b[5] > 2 ? 0.55 : 0.32);
                c.lineWidth = b[5];
                c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] + (b[2] - b[0]) * f, b[1] + (b[3] - b[1]) * f); c.stroke();
            }
        }
    }
}
