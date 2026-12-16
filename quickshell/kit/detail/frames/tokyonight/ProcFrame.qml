// Tokyo Night · Processes: a stack of three index sheets with tabs grows out of the tile (back first);
// the tab carries title and count, the table rows drop in staggered.
import QtQuick
import qs.island as Isl
import "../../fmt.js" as F
import qs.motion
import "../.."

FrameBase {
    id: pd
    titleOnFrame: true
    // ---- Motion: one spring per sheet (back first), then the rows
    Tween { id: s0; value: 0 }
    Tween { id: s1; value: 0 }
    Tween { id: s2; value: 0 }
    Tween { id: rowsIn; value: 0 }
    Component.onCompleted: { s0.to(1, 520 * pace, 0 * pace, Motion.grow); s1.to(1, 520 * pace, 70 * pace, Motion.grow); s2.to(1, 540 * pace, 140 * pace, Motion.grow); rowsIn.to(1, 520 * pace, 420 * pace, Motion.soft); }
    function leave() { rowsIn.to(0, 140 * pace, 0 * pace, Motion.soft); s2.to(0, 240 * pace, 40 * pace, Motion.soft); s1.to(0, 240 * pace, 80 * pace, Motion.soft); s0.to(0, 240 * pace, 120 * pace, Motion.soft); goneAfter(400); }

    // parts 0, 1, 3 = header, columns, sidebar; from 100 the table rows
    function part(i) {
        const body = Math.min(1, rowsIn.value * 1.5);
        if (i < 100) return [body, 0, 0, 1];
        const d = stagger(rowsIn.value, i - 100, 2.4, 0.06);
        return [d * body, 0, -(1 - d) * 14, 1];
    }

    // ================================================================ Blaetterstapel
    readonly property real r: sq ? 0 : 16
    readonly property real tabW: 230
    readonly property real tabH: 34
    component Sheet: Canvas {
        id: sh
        property real p: 0
        property int depth: 0                           // 0 = vorn
        readonly property real dx: depth * 18
        readonly property real dy: -depth * 12
        // from the tile to the final position
        x: (pd.origin.x - pd.ax) * (1 - p) + pd.ax + dx * p - 4
        y: (pd.origin.y - pd.ay) * (1 - p) + pd.ay + dy * p - pd.tabH - 4
        width: pd.aw * (0.25 + 0.75 * p) + 8; height: pd.ah * (0.3 + 0.7 * p) + pd.tabH + 8
        opacity: Math.min(1, p * 2) * (depth === 0 ? 1 : 0.85 - depth * 0.2)
        antialiasing: true
        onWidthChanged: requestPaint()
        onHeightChanged: requestPaint()
        onPaint: {
            const c = getContext("2d"), w = width - 8, h = height - 8, r = pd.r, tw = Math.min(pd.tabW, w * 0.4), th = pd.tabH;
            c.reset();
            c.translate(4, 4);
            // sheet with a tab at the top left: the tab passes softly into the top edge
            c.beginPath();
            c.moveTo(0, r + th);
            c.lineTo(0, r); c.arcTo(0, 0, r, 0, r);
            c.lineTo(tw - r, 0); c.arcTo(tw, 0, tw, r, r);
            c.lineTo(tw, th - r); c.arcTo(tw, th, tw + r, th, r);
            c.lineTo(w - r, th); c.arcTo(w, th, w, th + r, r);
            c.lineTo(w, h - r); c.arcTo(w, h, w - r, h, r);
            c.lineTo(r, h); c.arcTo(0, h, 0, h - r, r);
            c.closePath();
            c.fillStyle = sh.depth === 0 ? pd.bg : Qt.tint(pd.bg, Qt.rgba(pd.card.r, pd.card.g, pd.card.b, 0.9));
            c.fill();
            c.strokeStyle = sh.depth === 0 ? pd.line : Qt.rgba(pd.line.r, pd.line.g, pd.line.b, 0.7);
            c.lineWidth = 1.5; c.stroke();
        }
    }
    Sheet { depth: 2; p: s0.value }
    Sheet { depth: 1; p: s1.value }
    Sheet { id: front; depth: 0; p: s2.value }

    // tab: title and count
    Row {
        x: pd.ax + 22; y: pd.ay - pd.tabH + 9; spacing: 12
        opacity: s2.value
        Isl.Txt { fam: pd.fam; wt: Math.max(500, pd.fw); px: 15; color: pd.hi; text: "Prozesse" }
        Isl.Txt { fam: pd.fam; wt: Math.max(500, pd.fw); px: 12.5; color: pd.dim; anchors.verticalCenter: parent.verticalCenter
                  text: F.num(pd.live.count || 0) + " · " + F.num(pd.live.threads || 0) + " Threads" }
    }
}
