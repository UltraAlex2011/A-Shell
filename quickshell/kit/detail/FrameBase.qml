// Skeleton of a theme frame (frames/<theme>/<Name>Frame.qml). The frame draws the surface, edge and ornament
// of a detail view and drives its whole motion: how it emerges from the tile, how every part of the content
// arrives and how everything leaves again. The host puts the content (content/<Name>Content.qml) into slot; children of the
// frame lie below it, children with z > 1 above. A frame may clip slot (slot.clip, size, position).
//
// Every frame defines itself:
//   function part(i)   [opacity, dx, dy, scale] for part i of the content (parts 0, 1, 2 …; table rows from 100)
//   function leave()   own exit, at the end goneAfter(ms) or gone()
// It may use the content's live measurements for its motion, such as the load or the network rate.
import QtQuick

Item {
    id: fb
    property rect origin
    property rect area
    property var pal: ({})
    property string fam: ""
    property int fw: 500
    property bool sq: false
    property real clock: 0
    property real speed: 1
    property bool calm: false
    property real tick: 1
    property var live: ({})
    property bool titleOnFrame: false          // true: the frame shows the title, the content leaves it out
    readonly property real pace: calm ? 0 : 1 / speed       // factor for duration and delay; 0 = immediately
    signal gone()

    readonly property real ax: area.x
    readonly property real ay: area.y
    readonly property real aw: area.width
    readonly property real ah: area.height
    // tile center relative to the view (for motions that start from the tile)
    readonly property real ox: origin.x + origin.width / 2
    readonly property real oy: origin.y + origin.height / 2
    readonly property int side: ox < ax + aw / 2 ? -1 : 1

    readonly property color acc: pal.acc || "#7dcfff"
    readonly property color acc2: pal.acc2 || acc
    readonly property color tx: pal.tx || "#c0caf5"
    readonly property color hi: pal.hi || "#ffffff"
    readonly property color dim: pal.dim || "#737aa2"
    readonly property color line: pal.line || "#2a2e42"
    readonly property color warn: pal.warn || "#f7768e"
    readonly property color bg: pal.bg || "#0b0c14"
    readonly property color card: pal.card || bg
    function alpha(c, a) { return Qt.rgba(c.r, c.g, c.b, a); }

    // staggered progress: part i starts later (s per part), k = how steep
    // staggering: part i starts at i·s, but at the latest so that it has fully arrived at v = 1
    function stagger(v, i, k, s) { return Math.max(0, Math.min(1, v * k - Math.min(i * s, k - 1))); }
    // fixed random number 0..1 per index: shapes look grown, but stay the same on every opening
    function noise(i) { const v = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); }
    function goneAfter(ms) { bye.interval = Math.max(1, ms * pace); bye.restart(); }
    Timer { id: bye; onTriggered: fb.gone() }

    property alias slot: slotItem
    Item { id: slotItem; z: 1; width: fb.width; height: fb.height }
}
