// Power menu (SUPER+SHIFT+P): grows out of the island like the launcher and switcher. Four glass lenses with their own
// icons; the selection frame glides, pointing lifts a lens slightly, pressing gives way.
// arrows or 1-4 choose, Enter executes, Escape or a click beside it closes.
import Quickshell
import QtQuick
import qs.theme
import qs.motion
import qs.island as Isl
import "../island/IslandThemes.js" as IT

IslandPanel {
    id: pp
    ns: "a-shell-power"
    readonly property var me: IT.T[Theme.current] || IT.T.tokyonight
    readonly property var pal: Look.pal(Theme.current)
    readonly property color acc: pal.acc || me.solid || "#ffffff"
    readonly property color tx: pal.tx || me.tx || "#e6e6e6"
    readonly property color dim: pal.dim || me.tx2 || "#9a9a9a"
    readonly property color line: pal.line || me.fl2 || "#333333"
    readonly property bool square: me.sq === 1

    // executed by scripts/system.sh (the same place as the dashboard's power buttons)
    readonly property var entries: [
        { name: "Bereitschaft", icon: "moon", verb: "standby" },
        { name: "Abmelden", icon: "door", verb: "abmelden" },
        { name: "Neu starten", icon: "cycle", verb: "neustart" },
        { name: "Herunterfahren", icon: "power", verb: "aus" }
    ]
    readonly property int pad: 20
    readonly property int bw: 136
    readonly property int bh: 128
    readonly property int gapX: 12
    readonly property int rowY: 22
    readonly property int lensR: square ? 0 : 18
    property int sel: 0

    panelW: 2 * pad + entries.length * bw + (entries.length - 1) * gapX
    panelH: rowY + bh + 16 + 22 + 14
    panelR: square ? 0 : 26
    accent: acc
    accent2: pal.acc2 || acc
    selRect: Qt.rect(selX.value, rowY, bw, bh)
    selRadius: lensR

    onOpened: sel = 0
    // close first, then act: after standby the menu would otherwise still be open
    function run(i) { pending = i; close(); runT.restart(); }
    property int pending: -1
    Timer { id: runT; interval: 200; onTriggered: if (pp.pending >= 0) Quickshell.execDetached([Quickshell.shellDir + "/scripts/system.sh", pp.entries[pp.pending].verb]) }

    onKeyPressed: (ev) => {
        const n = entries.length;
        if (ev.key === Qt.Key_Return || ev.key === Qt.Key_Enter) run(sel);
        else if (ev.key === Qt.Key_Right || ev.key === Qt.Key_Down || ev.key === Qt.Key_Tab) sel = (sel + 1) % n;
        else if (ev.key === Qt.Key_Left || ev.key === Qt.Key_Up || ev.key === Qt.Key_Backtab) sel = (sel + n - 1) % n;
        else if (ev.key >= Qt.Key_1 && ev.key < Qt.Key_1 + n) { sel = ev.key - Qt.Key_1; flash(); }
        else return;
        ev.accepted = true;
    }

    Tween { id: selX; follow: pp.pad + pp.sel * (pp.bw + pp.gapX); ms: 260; curve: Motion.snap }

    // ---- Linsen
    Repeater {
        model: pp.entries.length
        Item {
            id: lens
            required property int index
            readonly property var e: pp.entries[index]
            readonly property bool chosen: pp.sel === index
            readonly property real s: pp.stag(index, pp.entries.length)
            x: pp.pad + index * (pp.bw + pp.gapX)
            y: pp.rowY + (1 - s) * 10
            width: pp.bw; height: pp.bh
            opacity: s
            scale: lift.value
            Tween { id: lift; follow: tap.pressed ? 0.97 : (hov.hovered || lens.chosen ? 1.035 : 1); ms: 300; curve: Motion.grow }

            GlassPane {
                id: g
                anchors.fill: parent
                backdrop: pp.backdrop
                themeId: Theme.current
                pad: 12
                tintScale: 0.6
                patternScale: 0                  // the pattern is already carried by the surface below
                open: lens.s
                pressed: tap.pressed ? 1 : 0
                radii: Qt.vector4d(pp.lensR, pp.lensR, pp.lensR, pp.lensR)
            }
            HoverHandler { id: hov; onHoveredChanged: if (hovered) pp.sel = lens.index }
            TapHandler { id: tap; onTapped: pp.run(lens.index); onPressedChanged: if (pressed) g.ripple(point.position.x, point.position.y) }

            // icon: own drawing, stroke in the accent color when selected
            Canvas {
                id: icon
                anchors.horizontalCenter: parent.horizontalCenter
                y: 26; width: 44; height: 44
                antialiasing: true
                property color ink: lens.chosen ? pp.acc : pp.tx
                onInkChanged: requestPaint()
                onVisibleChanged: if (visible) requestPaint()
                Component.onCompleted: requestPaint()
                onPaint: {
                    const c = getContext("2d"), m = 22;
                    c.reset();
                    c.strokeStyle = ink; c.fillStyle = ink;
                    c.lineWidth = 2.2; c.lineCap = "round"; c.lineJoin = "round";
                    switch (lens.e.icon) {
                    case "moon":
                        c.beginPath(); c.arc(m, m, 13, 0, 2 * Math.PI); c.fill();
                        c.globalCompositeOperation = "destination-out";
                        c.beginPath(); c.arc(m + 7, m - 6, 11, 0, 2 * Math.PI); c.fill();
                        c.globalCompositeOperation = "source-over";
                        break;
                    case "door":
                        c.beginPath(); c.moveTo(m + 2, 9); c.lineTo(10, 9); c.lineTo(10, 35); c.lineTo(m + 2, 35); c.stroke();
                        c.beginPath(); c.moveTo(18, m); c.lineTo(36, m); c.moveTo(30, m - 6); c.lineTo(36, m); c.lineTo(30, m + 6); c.stroke();
                        break;
                    case "cycle":
                        // circle with a gap at the top right, arrowhead at the end in the running direction (clockwise)
                        const e1 = Math.PI * 1.78;
                        c.beginPath(); c.arc(m, m, 12, Math.PI * 0.05, e1); c.stroke();
                        const tx = m + 12 * Math.cos(e1), ty = m + 12 * Math.sin(e1);
                        const dx = -Math.sin(e1), dy = Math.cos(e1), w = 0.6;
                        c.beginPath();
                        c.moveTo(tx - 7 * (dx * Math.cos(w) - dy * Math.sin(w)), ty - 7 * (dx * Math.sin(w) + dy * Math.cos(w)));
                        c.lineTo(tx + 1.5 * dx, ty + 1.5 * dy);
                        c.lineTo(tx - 7 * (dx * Math.cos(-w) - dy * Math.sin(-w)), ty - 7 * (dx * Math.sin(-w) + dy * Math.cos(-w)));
                        c.stroke();
                        break;
                    default:
                        c.beginPath(); c.arc(m, m + 1, 12, -Math.PI * 0.32, Math.PI * 1.32); c.stroke();
                        c.beginPath(); c.moveTo(m, 7); c.lineTo(m, m); c.stroke();
                    }
                }
            }
            Isl.Txt {
                anchors.horizontalCenter: parent.horizontalCenter
                y: 84
                fam: pp.me.font; wt: Math.max(500, pp.me.fw || 500); px: 14
                color: lens.chosen ? pp.tx : pp.dim
                Behavior on color { ColorAnimation { duration: 200 } }
                text: lens.e.name
            }
            // keycap: the digit chooses directly
            Rectangle {
                x: parent.width - width - 10; y: 10
                width: 18; height: 18; radius: pp.square ? 0 : 5
                color: "transparent"; border.width: 1; border.color: pp.line
                antialiasing: true
                Isl.Txt { anchors.centerIn: parent; fam: pp.me.font; px: 10; wt: 600; color: pp.dim; text: lens.index + 1 }
            }
        }
    }

    // ---- Selection frame: glides to the selected lens
    Rectangle {
        x: selX.value - 3; y: pp.rowY - 3
        width: pp.bw + 6; height: pp.bh + 6
        radius: pp.lensR + 3
        color: "transparent"
        border.width: 1.5; border.color: pp.acc
        opacity: 0.85 * pp.reveal
        antialiasing: true
    }

    // ---- Tastenhinweise
    Row {
        anchors.horizontalCenter: parent.horizontalCenter
        y: pp.rowY + pp.bh + 16
        spacing: 6
        opacity: pp.stag(4, 5) * 0.9
        component Key: Rectangle {
            property alias label: kt.text
            width: Math.max(20, kt.implicitWidth + 10); height: 20; radius: pp.square ? 0 : 5
            color: "transparent"; border.width: 1; border.color: pp.line; antialiasing: true
            Isl.Txt { id: kt; anchors.centerIn: parent; fam: pp.me.font; px: 10; wt: 600; color: pp.dim }
        }
        component Hint: Isl.Txt { anchors.verticalCenter: parent.verticalCenter; fam: pp.me.font; px: 12; color: pp.dim }
        Key { label: "←" }
        Key { label: "→" }
        Hint { text: "select   " }
        Key { label: "Enter" }
        Hint { text: "run   " }
        Key { label: "Esc" }
        Hint { text: "close" }
    }
}
