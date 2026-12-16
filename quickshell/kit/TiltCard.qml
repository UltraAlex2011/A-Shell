// Card of an island bar: appears staggered (p 0..1 from outside), tilts springily towards the pointer
// and lifts slightly when pointed at. Content: children of this building block.
import QtQuick

Item {
    id: tc
    property real p: 1
    readonly property bool hovered: hov.hovered
    property real lift: hov.hovered ? 1 : 0
    Behavior on lift { SpringAnimation { spring: 7; damping: 0.5; epsilon: 0.002 } }
    property real tx: 0
    property real ty: 0
    Behavior on tx { SpringAnimation { spring: 4; damping: 0.45; epsilon: 0.01 } }
    Behavior on ty { SpringAnimation { spring: 4; damping: 0.45; epsilon: 0.01 } }
    opacity: p
    scale: (0.94 + 0.06 * p) * (1 + 0.035 * lift)
    transform: [
        Rotation { origin.x: tc.width / 2; origin.y: tc.height / 2; axis { x: 1; y: 0; z: 0 } angle: -tc.ty * 7 },
        Rotation { origin.x: tc.width / 2; origin.y: tc.height / 2; axis { x: 0; y: 1; z: 0 } angle: tc.tx * 9 },
        Translate { y: (1 - tc.p) * 14 - tc.lift * 3 }
    ]
    HoverHandler {
        id: hov
        onPointChanged: { tc.tx = point.position.x / Math.max(1, tc.width) * 2 - 1; tc.ty = point.position.y / Math.max(1, tc.height) * 2 - 1; }
        onHoveredChanged: if (!hovered) { tc.tx = 0; tc.ty = 0; }
    }
}
