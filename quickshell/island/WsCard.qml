// Workspace-Karte im ausgeklappten Switcher (ci-card + ci-lab im Design):
// Miniature of the window layout, name below.
import QtQuick
import qs.motion

Item {
    id: cardRoot
    required property Item view
    required property int n

    readonly property var t: view.t
    readonly property var w: view.wsAt(n)
    readonly property var c: view.cardX[n]
    readonly property bool on: c.on && view.mode === "ws"
    readonly property bool act: n === view.ring
    readonly property int delayMs: {
        if (!on) return 0;
        const idx = view.vis.indexOf(n), ip = view.vis.indexOf(view.ring);
        return 110 + Math.abs(idx - (ip < 0 ? 0 : ip)) * 30;
    }
    readonly property real bwid: c.on ? (w.occ ? 1 : 1.5) : 0

    // Tween instead of Behavior: curve and delay depend on open/close
    Tween { id: tLift; value: -12 }
    Tween { id: tSc; value: 0.86 }
    Tween { id: tFade; value: 0 }
    Tween { id: tLab; value: -8 }
    onOnChanged: {
        const d = delayMs;
        tLift.to(on ? 0 : -12, on ? 560 : 180, d, on ? Motion.pop : Motion.soft);
        tSc.to(on ? 1 : 0.86, on ? 560 : 180, d, on ? Motion.pop : Motion.soft);
        tFade.to(on ? 1 : 0, on ? 200 : 110, d, Motion.linear);
        tLab.to(on ? 0 : -8, on ? 520 : 200, on ? d + 40 : 0, on ? Motion.grow : Motion.soft);
    }

    // ---- Karte
    Item {
        id: cardBox
        x: wc1.value
        y: 11
        width: wc2.value
        height: 50
        Tween { id: wc1; follow: cardRoot.c.x }
        Tween { id: wc2; follow: cardRoot.c.on ? cardRoot.view.card : 0 }

        readonly property real lift: tLift.value
        readonly property real sc: tSc.value
        readonly property real fade: tFade.value
        opacity: fade
        transform: [
            Scale { origin.x: cardBox.width / 2; origin.y: 25; xScale: cardBox.sc; yScale: cardBox.sc },
            Translate { y: cardBox.lift }
        ]

        property real bw: wc3.value
        Tween { id: wc3; follow: cardRoot.bwid }
        readonly property real rad: cardRoot.t.sq ? 0 : Math.min(11, width / 2)

        Rectangle {
            anchors.fill: parent
            radius: cardBox.rad
            color: cardRoot.w.occ ? cardRoot.t.fl : "transparent"
            border.width: cardRoot.w.occ ? cardBox.bw : 0
            border.color: cardRoot.t.fl2
            antialiasing: true
        }
        // dashed frame for empty workspaces
        Canvas {
            id: dashed
            visible: !cardRoot.w.occ && cardBox.bw > 0 && cardBox.width > 3
            anchors.fill: parent
            antialiasing: true
            onWidthChanged: requestPaint()
            onVisibleChanged: if (visible) requestPaint()
            Connections { target: cardBox; function onBwChanged() { dashed.requestPaint(); } }
            onPaint: {
                const ctx = getContext("2d"), b = cardBox.bw, h = b / 2, W = width, H = height;
                const R = Math.max(0, cardBox.rad - h);
                ctx.reset();
                ctx.beginPath();
                ctx.roundedRect(h, h, W - b, H - b, R, R);
                ctx.lineWidth = b;
                ctx.setLineDash([3, 3]);
                ctx.strokeStyle = cardRoot.t.fl2;
                ctx.stroke();
            }
        }

        // Inhalt (Padding-Box)
        Item {
            x: cardBox.bw; y: cardBox.bw
            width: cardBox.width - 2 * cardBox.bw
            height: cardBox.height - 2 * cardBox.bw
            clip: true

            Repeater {
                // fixed count: the list changes on every Hyprland event,
                // the miniatures should not be recreated each time
                model: 8
                Item {
                    required property int index
                    readonly property var g: (cardRoot.w.win || [])[index] || [0, 0, 0, 0]
                    visible: index < (cardRoot.w.win || []).length
                    readonly property real pw: parent.width
                    readonly property real ph: parent.height
                    // rasterized to whole pixels like Chrome (edges stay sharp)
                    readonly property real x0: Math.round(g[0] * pw + 4)
                    readonly property real y0: Math.round(g[1] * ph + 4)
                    x: x0
                    y: y0
                    width: Math.max(0, Math.round(g[0] * pw + 4 + g[2] * pw - (g[0] + g[2] >= 0.999 ? 8 : 4)) - x0)
                    height: Math.max(0, Math.round(g[1] * ph + 4 + g[3] * ph - (g[1] + g[3] >= 0.999 ? 8 : 4)) - y0)
                    readonly property real r4: cardRoot.t.sq ? 0 : 4
                    // colored top edge (border-top 3px): only on top, so nothing shines through
                    // the antialiasing at the bottom corners
                    Rectangle {
                        width: parent.width
                        height: Math.min(parent.height, 3 + parent.r4 + 1)
                        topLeftRadius: parent.r4
                        topRightRadius: parent.r4
                        color: cardRoot.t.viz[(cardRoot.n + index) % cardRoot.t.viz.length]
                        antialiasing: true
                    }
                    Rectangle {
                        y: 3
                        width: parent.width; height: Math.max(0, parent.height - 3)
                        topLeftRadius: parent.r4 > 0 ? 1 : 0
                        topRightRadius: parent.r4 > 0 ? 1 : 0
                        bottomLeftRadius: parent.r4
                        bottomRightRadius: parent.r4
                        color: index === 0 && cardRoot.act ? cardRoot.t.fl2 : "#000000"
                        antialiasing: true
                    }
                }
            }
            Txt {
                visible: !cardRoot.w.occ
                anchors.centerIn: parent
                px: 18
                color: cardRoot.t.tx2
                text: "+"
            }
            Rectangle {
                visible: !!cardRoot.w.urgent
                x: parent.width - 5 - 7; y: 5
                width: 7; height: 7; radius: 3.5
                color: cardRoot.t.urgent
                antialiasing: true
                Pulse { id: pulse; running: !!cardRoot.w.urgent && !cardRoot.view.covered }
                scale: pulse.value
            }
        }

        MouseArea {
            anchors.fill: parent
            enabled: cardRoot.on
            cursorShape: Qt.PointingHandCursor
            onClicked: cardRoot.view.pick(cardRoot.n)
        }
    }

    // ---- Name
    Item {
        x: wc4.value
        y: 71
        width: wc5.value
        height: 14
        clip: true
        Tween { id: wc4; follow: cardRoot.c.x }
        Tween { id: wc5; follow: cardRoot.c.on ? cardRoot.view.card : 0 }
        Txt {
            id: label
            // wider than the card: left-aligned as in the browser
            x: Math.max(0, (parent.width - implicitWidth) / 2)
            height: 14
            verticalAlignment: Text.AlignVCenter
            fam: cardRoot.t.font
            px: 11
            color: cardRoot.act ? cardRoot.t.tx : cardRoot.t.tx2
            text: cardRoot.n + " " + (cardRoot.w.app || "neu")
            Behavior on color { ColorAnimation { duration: 240 } }
            transform: Translate { y: tLab.value }
        }
    }
}
