// Render the boot image (invisibly, QT_QPA_PLATFORM=offscreen): calm ASCII art of the theme on the
// background color, the lettering below it. boot/sync calls this (own entry point: qs -p kit/art/boot-render.qml) and makes the GRUB picture
// and the splash for the framebuffer from it. Input: JSON in $A_SHELL_BOOT_IN, output: $A_SHELL_BOOT_OUT(.png, .ppm).
import Quickshell
import Quickshell.Io
import QtQuick

ShellRoot {
    FloatingWindow {
        id: win
        visible: true
        color: "transparent"
        FileView { id: inp; path: Quickshell.env("A_SHELL_BOOT_IN"); blockLoading: true }
        readonly property var d: JSON.parse(inp.text())
        implicitWidth: d.w; implicitHeight: d.h

        Instantiator {
            model: win.d.fonts
            FontLoader { required property string modelData; source: "file://" + modelData }
        }

        Rectangle {
            id: pic
            anchors.fill: parent
            color: win.d.look.bg
            readonly property real k: height / 1440           // sizes are meant for 1440 lines

            AsciiArt {
                id: art
                art: win.d.art
                halo: 0
                maxW: pic.width * 0.66
                maxH: pic.height * 0.4
                maxPx: 40 * pic.k
                width: implicitWidth; height: implicitHeight
                anchors.horizontalCenter: parent.horizontalCenter
                y: pic.height * 0.36 - height / 2
            }
            Text {
                id: mark
                anchors.horizontalCenter: parent.horizontalCenter
                y: art.y + art.height + 56 * pic.k
                text: "A-SHELL"
                font.letterSpacing: 12 * pic.k
                anchors.horizontalCenterOffset: font.letterSpacing / 2   // letter spacing is appended at the end
                color: win.d.look.tx
                font.family: win.d.look.font; font.weight: Math.max(600, win.d.look.fw)
                font.pixelSize: 26 * pic.k
            }
            Rectangle {
                anchors.horizontalCenter: parent.horizontalCenter
                y: mark.y + mark.height + 18 * pic.k
                width: 56 * pic.k; height: Math.max(1, Math.round(2 * pic.k)); radius: height / 2
                color: win.d.look.solid
            }
        }
        Timer {
            running: true; interval: 600
            onTriggered: pic.grabToImage(r => {
                const o = Quickshell.env("A_SHELL_BOOT_OUT");
                r.saveToFile(o + ".png"); r.saveToFile(o + ".ppm"); Qt.quit();
            })
        }
    }
}
