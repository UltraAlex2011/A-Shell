// Tabs for the views of a switcher: keycap with number and name, the selection glides with a
// spring to the selected tab. Click chooses (picked); the switcher binds the keys 1..n itself.
import QtQuick

Item {
    id: vt
    property var names: []
    property int current: 0
    property var cfg: ({})
    property string font: ""
    property int weight: 400
    signal picked(int index)
    readonly property color acc: cfg.acc || "#ffffff"
    width: row.width; height: 26

    Rectangle {
        readonly property Item it: row.children[vt.current] || null
        x: it ? it.x : 0; width: it ? it.width : 0; height: 26; radius: 13
        color: Qt.rgba(vt.acc.r, vt.acc.g, vt.acc.b, 0.16); border.width: 1; border.color: vt.acc
        Behavior on x { SpringAnimation { spring: 6; damping: 0.42; epsilon: 0.2 } }
        Behavior on width { SpringAnimation { spring: 6; damping: 0.42; epsilon: 0.2 } }
    }
    Row {
        id: row
        spacing: 4
        Repeater {
            model: vt.names
            Item {
                id: tab
                required property string modelData
                required property int index
                width: tr.implicitWidth + 22; height: 26
                Rectangle { anchors.fill: parent; radius: 13; color: Qt.rgba(vt.acc.r, vt.acc.g, vt.acc.b, th.hovered && vt.current !== tab.index ? 0.07 : 0)
                    Behavior on color { ColorAnimation { duration: 140 } } }
                Row {
                    id: tr
                    anchors.centerIn: parent; spacing: 6
                    Rectangle {
                        anchors.verticalCenter: parent.verticalCenter
                        width: num.implicitWidth + 8; height: 16; radius: 3
                        color: "transparent"; border.width: 1; border.color: vt.cfg.dim || "#888"
                        Text { id: num; anchors.centerIn: parent; text: tab.index + 1; color: vt.cfg.tx || "#ddd"; font.family: vt.font; font.pixelSize: 9 }
                    }
                    Text {
                        anchors.verticalCenter: parent.verticalCenter; text: tab.modelData
                        color: vt.current === tab.index ? (vt.cfg.hi || "#fff") : (vt.cfg.tx || "#ddd")
                        font.family: vt.font; font.weight: vt.weight; font.pixelSize: 11
                    }
                }
                HoverHandler { id: th; cursorShape: Qt.PointingHandCursor }
                TapHandler { onTapped: vt.picked(tab.index) }
            }
        }
    }
}
