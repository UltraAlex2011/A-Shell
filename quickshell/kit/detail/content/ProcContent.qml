// Content of the processes detail view: values, table and controls. Frame and motion come from the theme
// (frames/<theme>/ProcFrame.qml).
// Controls: typing filters, ↑↓ PgUp/PgDn Home End choose, ←→ sort column, Del twice = end,
// Shift+Del twice = end immediately, Esc clears the filter (empty: closes).
// Values: all processes from scripts/prozesse.sh (CPU share since the last sample, memory, threads, age).
import Quickshell
import Quickshell.Io
import QtQuick
import qs.motion
import qs.island as Isl
import ".."
import "../fmt.js" as F

Item {
    id: pd
    property rect origin
    property rect area
    property var pal: ({})
    property string fam: ""
    property int fw: 500
    property bool sq: false
    property real clock: 0
    property real tick: 1
    property var stage: null                       // the theme's frame (frames/<theme>/), decides the choreography
    function pt(i) { return stage ? stage.part(i) : [1, 0, 0, 1]; }   // [Deckkraft, dx, dy, Massstab] eines Teils
    readonly property var live: ({ count: ps.count, threads: ps.threads, top: ps.rows.slice().sort((a, b) => b.cpu - a.cpu).slice(0, 8).map(r => r.name),
                                         table: { x: body.x, y: body.y + head.y, w: head.width, h: body.height - head.y, cols: cols.map(c => c[1]) } })   // measurements the frame may use for its motion

    readonly property color acc: pal.acc || "#7dcfff"
    readonly property color acc2: pal.acc2 || "#bb9af7"
    readonly property color tx: pal.tx || "#c0caf5"
    readonly property color hi: pal.hi || "#ffffff"
    readonly property color dim: pal.dim || "#737aa2"
    readonly property color line: pal.line || "#2a2e42"
    readonly property color warn: pal.warn || "#f7768e"
    readonly property color bg: pal.bg || "#0b0c14"
    readonly property color card: pal.card || "#11131d"
    readonly property real ax: area.x
    readonly property real ay: area.y
    readonly property real aw: area.width
    readonly property real ah: area.height

    // ---- Values and state
    ProcSampler { id: ps; interval: 1500 * tick }
    FileView { id: upF; path: "/proc/uptime"; onLoaded: pd.uptime = parseFloat(text()) }
    Timer { interval: 1500 * tick; running: true; repeat: true; onTriggered: upF.reload() }
    property real uptime: 0
    property string filter: ""
    readonly property bool typing: filter !== ""
    property int sortCol: 3                       // Index in cols
    property bool sortDesc: true
    property int selPid: -1
    property int armedPid: -1                     // Del pressed once: this process waits for confirmation
    property bool armedHard: false
    property string toast: ""

    readonly property var states: ({ R: "running", S: "sleeping", D: "waiting for device", Z: "Zombie", T: "angehalten", t: "angehalten", I: "idle", X: "beendet" })
    // columns: title, width (share), value for sorting, text, right-aligned
    readonly property var cols: [
        ["PID", 0.07, r => r.pid, r => String(r.pid), false],
        ["Name", 0.27, r => r.name.toLowerCase(), r => r.name, false],
        ["Zustand", 0.13, r => r.state, r => states[r.state] || r.state, false],
        ["CPU", 0.09, r => r.cpu, r => F.num(r.cpu * 100, 1) + " %", true],
        ["Speicher", 0.12, r => r.rss, r => r.rss ? F.bytes(r.rss, 1) : "–", true],
        ["Threads", 0.08, r => r.threads, r => String(r.threads), true],
        ["Running since", 0.14, r => -r.start, r => F.dur(pd.uptime - r.start / 100), true],
        ["Eltern", 0.10, r => r.ppid, r => String(r.ppid), true]
    ]
    readonly property var rows: {
        const q = filter.toLowerCase(), c = cols[sortCol], d = sortDesc ? -1 : 1;
        const list = q ? ps.rows.filter(r => r.name.toLowerCase().indexOf(q) >= 0 || String(r.pid).startsWith(q)) : ps.rows.slice();
        return list.sort((a, b) => { const x = c[2](a), y = c[2](b); return (x < y ? -1 : x > y ? 1 : a.pid - b.pid) * d; });
    }
    readonly property int selIndex: { for (let i = 0; i < rows.length; i++) if (rows[i].pid === selPid) return i; return -1; }
    readonly property var sel: selIndex >= 0 ? rows[selIndex] : null
    onRowsChanged: if (selIndex < 0 && rows.length) selPid = rows[0].pid

    function select(i) {
        if (!rows.length) return;
        i = Math.max(0, Math.min(rows.length - 1, i));
        selPid = rows[i].pid;
        armedPid = -1;
        table.reveal(i);
    }
    function sortBy(i) {
        if (i === sortCol) sortDesc = !sortDesc;
        else { sortCol = i; sortDesc = cols[i][4]; }      // Zahlen absteigend, Texte aufsteigend
    }
    function end(hard) {
        if (!sel) return;
        if (armedPid !== sel.pid || armedHard !== hard) { armedPid = sel.pid; armedHard = hard; return; }
        killer.target = sel.name + " (" + sel.pid + ")";
        killer.command = ["sh", "-c", "kill -" + (hard ? "KILL" : "TERM") + " \"$1\"", "_", String(sel.pid)];
        killer.running = true;
        armedPid = -1;
    }
    Process {
        id: killer
        property string target
        stderr: StdioCollector { id: kerr }
        onExited: (code) => pd.say(code === 0 ? target + " wurde beendet." : "Did not work: " + (kerr.text.indexOf("not permitted") >= 0 ? "this process belongs to another user." : kerr.text.trim()))
    }
    function say(t) { toast = t; toastT.restart(); }
    Timer { id: toastT; interval: 3200; onTriggered: pd.toast = "" }

    // keys (passed on by the host); true = consumed
    function key(ev) {
        const k = ev.key, page = Math.max(1, table.slots - 2);
        if (k === Qt.Key_Escape) { if (filter) { filter = ""; return true; } if (armedPid >= 0) { armedPid = -1; return true; } return false; }
        if (k === Qt.Key_Backspace) { if (!filter) return false; filter = filter.slice(0, -1); return true; }
        if (k === Qt.Key_Down) { select(selIndex + 1); return true; }
        if (k === Qt.Key_Up) { select(selIndex - 1); return true; }
        if (k === Qt.Key_PageDown) { select(selIndex + page); return true; }
        if (k === Qt.Key_PageUp) { select(selIndex - page); return true; }
        if (k === Qt.Key_Home) { select(0); return true; }
        if (k === Qt.Key_End) { select(rows.length - 1); return true; }
        if (k === Qt.Key_Left) { sortBy((sortCol + cols.length - 1) % cols.length); return true; }
        if (k === Qt.Key_Right) { sortBy((sortCol + 1) % cols.length); return true; }
        if (k === Qt.Key_Delete) { end(!!(ev.modifiers & Qt.ShiftModifier)); return true; }
        if (ev.text && ev.text.length === 1 && ev.text >= " " && !(ev.modifiers & (Qt.ControlModifier | Qt.AltModifier))) {
            filter += ev.text; armedPid = -1; return true;
        }
        return false;
    }

    // ================================================================ Inhalt
    component T: Isl.Txt { fam: pd.fam; wt: Math.max(500, pd.fw); color: pd.tx; px: 14 }
    component Cap: Isl.Txt { fam: pd.fam; wt: 600; color: pd.dim; px: 11.5; ls: 1.2; font.capitalization: Font.AllUppercase }

    Item {
        id: body
        x: pd.ax + 30; y: pd.ay + 22; width: pd.aw - 60; height: pd.ah - 44

        // ---- Filter row and hints
        Item {
            opacity: pd.pt(0)[0]; scale: pd.pt(0)[3]; transform: Translate { x: pd.pt(0)[1]; y: pd.pt(0)[2] }
            width: parent.width; height: 34
            // title, if the frame does not carry it itself (e.g. on a tab)
            Row {
                id: title
                visible: !(pd.stage && pd.stage.titleOnFrame)
                readonly property real room: visible ? width + 28 : 0
                anchors.verticalCenter: parent.verticalCenter; spacing: 12
                T { px: 18; color: pd.hi; text: "Prozesse" }
                T { px: 12.5; color: pd.dim; anchors.verticalCenter: parent.verticalCenter; text: F.num(ps.count) + " · " + F.num(ps.threads) + " Threads" }
            }
            Rectangle {
                x: title.room
                width: 360; height: 34; radius: pd.sq ? 0 : 10; antialiasing: true
                color: Qt.rgba(pd.line.r, pd.line.g, pd.line.b, pd.filter ? 0.55 : 0.3)
                border.width: pd.filter ? 1.5 : 0; border.color: pd.acc
                T { id: ft; x: 14; anchors.verticalCenter: parent.verticalCenter; px: 14
                    color: pd.filter ? pd.hi : pd.dim
                    text: pd.filter ? pd.filter : "Type to filter by name or PID" }
                // the cursor breathes instead of blinking
                Rectangle { visible: pd.filter !== ""; x: 14 + ft.contentWidth + 2; anchors.verticalCenter: parent.verticalCenter; width: 2; height: 18; color: pd.acc
                            opacity: 0.55 + 0.45 * Math.sin(pd.clock * 4) }
            }
            T { x: title.room + 380; anchors.verticalCenter: parent.verticalCenter; px: 12.5; color: pd.dim
                text: pd.filter ? F.num(pd.rows.length) + " von " + F.num(ps.count) + " passen" : "" }
            // Tastenhinweise als Tastenkappen
            Row {
                anchors.right: parent.right; anchors.verticalCenter: parent.verticalCenter; spacing: 18
                Repeater {
                    model: [["↑↓", "select"], ["←→", "sortieren"], ["Entf", "beenden"], ["Esc", pd.filter ? "Filter leeren" : "close"]]
                    Row {
                        id: hint
                        required property var modelData
                        spacing: 7
                        Rectangle {
                            width: kc.implicitWidth + 14; height: 22; radius: pd.sq ? 0 : 6; antialiasing: true
                            color: "transparent"; border.width: 1; border.color: pd.line
                            T { id: kc; anchors.centerIn: parent; px: 11.5; color: pd.hi; text: hint.modelData[0] }
                        }
                        T { anchors.verticalCenter: parent.verticalCenter; px: 12; color: pd.dim; text: hint.modelData[1] }
                    }
                }
            }
        }

        // ---- Header of the table (click sorts)
        Row {
            opacity: pd.pt(1)[0]; scale: pd.pt(1)[3]; transform: Translate { x: pd.pt(1)[1]; y: pd.pt(1)[2] }
            id: head
            y: 50; width: parent.width - 200; height: 26
            Repeater {
                model: pd.cols.length
                Item {
                    id: hc
                    required property int index
                    readonly property var col: pd.cols[index]
                    width: col[1] * head.width; height: head.height
                    Cap {
                        anchors.right: hc.col[4] ? parent.right : undefined; anchors.rightMargin: 12
                        anchors.verticalCenter: parent.verticalCenter
                        color: pd.sortCol === hc.index ? pd.hi : pd.dim
                        text: hc.col[0] + (pd.sortCol === hc.index ? (pd.sortDesc ? " ↓" : " ↑") : "")
                    }
                    MouseArea { anchors.fill: parent; cursorShape: Qt.PointingHandCursor; onClicked: pd.sortBy(hc.index) }
                }
            }
        }
        Rectangle { y: 78; width: head.width; height: 1; color: pd.line }

        // ---- Table: fixed number of row slots, shifted softly (no recreation on every measurement)
        Item {
            id: table
            y: 82; width: head.width; height: parent.height - 82 - 24
            clip: true
            readonly property real rowH: 27
            readonly property int slots: Math.ceil(height / rowH) + 1
            readonly property real maxScroll: Math.max(0, pd.rows.length * rowH - height)
            property real scroll: 0
            Tween { id: sc; follow: Math.min(table.scroll, table.maxScroll); ms: 180; curve: Motion.soft }
            readonly property int first: Math.floor(sc.value / rowH)
            function reveal(i) {
                if (i * rowH < scroll) scroll = i * rowH;
                else if ((i + 1) * rowH > scroll + height) scroll = (i + 1) * rowH - height;
            }
            WheelHandler { onWheel: (ev) => table.scroll = Math.max(0, Math.min(table.maxScroll, table.scroll - ev.angleDelta.y / 120 * table.rowH * 3)) }
            // the selection glides to the row
            Tween { id: selY; follow: pd.selIndex * table.rowH; ms: 160; curve: Motion.snap }
            Rectangle {
                visible: pd.selIndex >= 0
                y: selY.value - sc.value; width: parent.width; height: table.rowH
                radius: pd.sq ? 0 : 7; antialiasing: true
                color: pd.armedPid >= 0 ? Qt.rgba(pd.warn.r, pd.warn.g, pd.warn.b, 0.18) : Qt.rgba(pd.acc.r, pd.acc.g, pd.acc.b, 0.13)
                border.width: 1; border.color: pd.armedPid >= 0 ? pd.warn : Qt.rgba(pd.acc.r, pd.acc.g, pd.acc.b, 0.5)
            }
            Repeater {
                model: table.slots
                Item {
                    id: slot
                    required property int index
                    readonly property int ri: table.first + index
                    readonly property var row: ri < pd.rows.length ? pd.rows[ri] : null
                    // staggered: every row its own part of the frame's choreography
                    readonly property var drop: pd.pt(100 + index)
                    visible: row !== null
                    x: drop[1]; y: ri * table.rowH - sc.value + drop[2]
                    opacity: drop[0]
                    width: table.width; height: table.rowH
                    MouseArea { anchors.fill: parent; onClicked: if (slot.row) { pd.selPid = slot.row.pid; pd.armedPid = -1; } }
                    Row {
                        anchors.fill: parent
                        Repeater {
                            model: pd.cols.length
                            Item {
                                id: cell
                                required property int index
                                readonly property var col: pd.cols[index]
                                width: col[1] * slot.width; height: slot.height
                                T {
                                    anchors.left: cell.col[4] ? undefined : parent.left; anchors.leftMargin: cell.index === 0 ? 10 : 0
                                    anchors.right: cell.col[4] ? parent.right : undefined; anchors.rightMargin: 12
                                    anchors.verticalCenter: parent.verticalCenter
                                    width: Math.min(implicitWidth, parent.width - 14); elide: Text.ElideRight
                                    px: 13.5
                                    color: cell.index === 1 || (slot.row && slot.row.pid === pd.selPid) ? pd.hi
                                         : (cell.index === 3 && slot.row && slot.row.cpu > 0.5 ? pd.warn : pd.tx)
                                    text: slot.row ? cell.col[3](slot.row) : ""
                                }
                            }
                        }
                    }
                }
            }
            T { visible: !pd.rows.length; anchors.centerIn: parent; px: 15; color: pd.dim
                text: pd.filter ? "No process has that name." : "Reading processes …" }
        }
        // scrollbar: only a hint of where you are
        Rectangle {
            visible: table.maxScroll > 0
            x: head.width + 6; y: table.y + (table.height - height) * (sc.value / Math.max(1, table.maxScroll))
            width: 3; height: Math.max(30, table.height * table.height / (pd.rows.length * table.rowH)); radius: 1.5
            color: pd.line; antialiasing: true
        }

        // ---- Right column: the selected process
        Column {
            opacity: pd.pt(3)[0]; scale: pd.pt(3)[3]; transform: Translate { x: pd.pt(3)[1]; y: pd.pt(3)[2] }
            x: parent.width - 170; y: 50; width: 170; spacing: 14
            Cap { text: "Selected" }
            T { width: parent.width; px: 18; color: pd.hi; wrapMode: Text.WrapAnywhere; maximumLineCount: 2; text: pd.sel ? pd.sel.name : "–" }
            Repeater {
                model: pd.sel ? [["PID", String(pd.sel.pid)], ["Zustand", pd.states[pd.sel.state] || pd.sel.state], ["CPU", F.num(pd.sel.cpu * 100, 1) + " %"],
                                 ["Speicher", F.bytes(pd.sel.rss, 1)], ["Threads", String(pd.sel.threads)], ["Running since", F.dur(pd.uptime - pd.sel.start / 100)],
                                 ["Eltern", (ps.rows.find(r => r.pid === pd.sel.ppid) || { name: "–" }).name + " (" + pd.sel.ppid + ")"]] : []
                Column {
                    required property var modelData
                    width: parent.width; spacing: 1
                    Cap { text: modelData[0]; px: 10.5 }
                    T { width: parent.width; px: 14; color: pd.tx; text: modelData[1]; elide: Text.ElideRight }
                }
            }
        }

        // ---- Footer: confirmation or feedback
        T {
            anchors.bottom: parent.bottom; px: 13
            color: pd.armedPid >= 0 ? pd.warn : pd.tx
            opacity: pd.armedPid >= 0 || pd.toast ? 1 : 0
            text: pd.armedPid >= 0 && pd.sel ? (pd.armedHard ? "Noch einmal Umschalt+Entf: " + pd.sel.name + " kill immediately (without saving)."
                                                             : "Noch einmal Entf: " + pd.sel.name + " ask it to quit.")
                                             : pd.toast
        }
    }
}
