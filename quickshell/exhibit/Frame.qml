// A field of the exhibit wall: dark surface with the theme's edge (frames.js:
// Clean as a hairline lit from above, the others with their own world); title and
// extra info sit in the top line like in btop, the gap ends on
// both sides with a small hook.
import QtQuick
import "frames.js" as Frames

Item {
    id: frame
    required property Item b
    property string title: ""
    property string info: ""
    readonly property real pad: b.pad

    // ---- Surface, edge and decoration of the theme in one canvas (frames.js);
    // the canvas extends past the field by bleed so glow and snow have room
    Canvas {
        id: edge
        renderStrategy: Canvas.Threaded
        readonly property real bleed: Math.max(6, Math.round(frame.b.space * 0.75))
        anchors.fill: parent
        anchors.margins: -bleed
        readonly property real gapPad: Math.round(frame.b.cw * 0.6)
        readonly property var gaps: {
            const out = [];
            if (frame.title) out.push([titleText.x - gapPad, titleText.x + titleText.implicitWidth + gapPad]);
            if (frame.info) out.push([infoText.x - gapPad, infoText.x + infoText.width + gapPad]);
            return out;
        }
        readonly property var colors: {
            const b = frame.b;
            return { fill: b.paneFill, bg: b.base, card: b.tone("card", "#1c1c1c"), line: b.faint, tx: b.text,
                     hi: b.ink, acc: b.tone("acc", "#ececec"), acc2: b.rampHi, warn: b.tone("warn", "#d71921"),
                     mood: b.mood, light: b.lightTone };
        }
        readonly property string look: frame.b.style
        readonly property real glow: frame.b.cfg.glow
        onColorsChanged: requestPaint()
        onLookChanged: requestPaint()
        onGlowChanged: requestPaint()
        onGapsChanged: requestPaint()
        onWidthChanged: requestPaint()
        onHeightChanged: requestPaint()

        onPaint: Frames.draw(getContext("2d"), look, {
            x: bleed, y: bleed, w: frame.width, h: frame.height, u: frame.b.u,
            c: colors, glow: glow, bleed: bleed
        }, gaps, Math.max(3, Math.round(frame.b.lh * 0.22)))
    }

    Mono {
        id: titleText
        b: frame.b
        visible: frame.title !== ""
        x: frame.pad + edge.gapPad
        y: -Math.round(height / 2)
        elide: Text.ElideNone
        bold: true
        color: frame.b.ink
        text: frame.title
    }
    Mono {
        id: infoText
        b: frame.b
        visible: frame.info !== ""
        x: frame.width - frame.pad - edge.gapPad - width
        y: -Math.round(height / 2)
        width: Math.min(implicitWidth, frame.width / 2)
        horizontalAlignment: Text.AlignRight
        color: frame.b.dim
        text: frame.info
    }
}
