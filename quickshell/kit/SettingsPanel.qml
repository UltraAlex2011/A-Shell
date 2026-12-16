pragma ComponentBehavior: Bound
// Settings (SUPER+SHIFT+E): the island becomes the menu for everything the shell can do (settings/schema.js).
//   left    sections; on top the search across all settings
//   right   the section's settings - each applies immediately; a dot shows "different from default"
//   profiles save the whole state (syncs with GitHub), load, reset everything to default
// Keys: typing searches, arrows up/down choose, left/right change, Enter toggles, Tab section,
// Del resets the row to default, Ctrl+S saves a profile, Ctrl+Z undoes loading/resetting.
// The mouse selects nothing by pointing, only by clicking; right-clicking a row resets it.
import Quickshell
import QtQuick
import qs.theme
import qs.motion
import qs.settings
import qs.island as Isl
import "../island/IslandThemes.js" as IT
import "../settings/schema.js" as S

IslandPanel {
    id: sp
    ns: "a-shell-settings"
    readonly property var me: IT.T[Theme.current] || IT.T.tokyonight
    readonly property var pal: Look.pal(Theme.current)
    readonly property color acc: pal.acc || me.solid || "#ffffff"
    readonly property color tx: pal.tx || me.tx || "#e6e6e6"
    readonly property color hi: pal.hi || tx
    readonly property color dim: pal.dim || me.tx2 || "#9a9a9a"
    readonly property color line: pal.line || me.fl2 || "#333333"
    readonly property color warn: pal.warn || me.urgent || "#e08f8f"
    readonly property bool square: me.sq === 1
    function rr(v) { return square ? 0 : v; }
    function tint(c, a) { return Qt.rgba(c.r, c.g, c.b, a); }

    // ---- Sizes (a grid of steps of 4)
    readonly property int pad: 20
    readonly property int headH: 40
    readonly property int bodyY: pad + headH + 16
    readonly property int footH: 24
    readonly property int bodyH: panelH - bodyY - footH - pad - 8
    readonly property int navW: 196
    readonly property int navRowH: 36
    readonly property int mainX: pad + navW + 24
    readonly property int mainW: panelW - mainX - pad
    readonly property int ctrlW: 300

    panelW: 1040
    panelH: 660
    panelR: square ? 0 : 28
    accent: acc
    accent2: pal.acc2 || acc
    selRect: Qt.rect(pad, bodyY + navSel.value, navW, navRowH)
    selRadius: rr(10)

    // ---- Zustand
    property int cat: 0
    property int sel: 0
    property string query: ""
    readonly property bool searching: query.trim().length > 0
    readonly property string catId: S.cats[cat].id
    readonly property bool profiles: !searching && catId === "profile"
    readonly property var rows: searching ? S.search(query) : S.inCat(catId)
    readonly property var catNames: { const m = {}; for (const c of S.cats) m[c.id] = c.name; return m; }

    property string toast: ""
    function say(t) { toast = t; toastT.restart(); }
    Timer { id: toastT; interval: 3200; onTriggered: sp.toast = "" }

    onOpened: { query = ""; search.text = ""; sel = 0; Settings.refresh(); if (Settings.sync.state !== "ok") Settings.syncNow(); search.forceActiveFocus(); swap.jump(1); }
    onCatChanged: { sel = 0; swap.jump(0); swap.to(1, 300, 0, Motion.soft); }
    onQueryChanged: sel = 0

    // open with a search term (qs ipc call settings search …)
    function find(q) { if (!open) show(); search.text = q; search.cursorPosition = q.length; }
    function pickCat(i) { cat = (i + S.cats.length) % S.cats.length; if (searching) { search.text = ""; } }

    // ---- Aendern per Tastatur
    function nudge(e, dir) {
        const v = Settings.value(e);
        if (e.type === "toggle") Settings.set(e, dir > 0);
        else if (e.type === "choice") {
            let i = e.opts.findIndex(o => String(o[0]) === String(v));
            i = Math.max(0, Math.min(e.opts.length - 1, (i < 0 ? 0 : i) + dir));
            Settings.set(e, e.opts[i][0]);
        } else if (e.type === "range") {
            const base = e.auto !== undefined && Number(v) === e.auto ? (dir > 0 ? e.min - e.step : e.min) : Number(v);
            Settings.set(e, base + dir * e.step);
        }
    }
    function activate(e) {
        const v = Settings.value(e);
        if (e.type === "toggle") Settings.set(e, !v);
        else if (e.type === "choice") {
            const i = e.opts.findIndex(o => String(o[0]) === String(v));
            Settings.set(e, e.opts[(i + 1) % e.opts.length][0]);
        } else if (e.type === "text") { const r = list.itemAtIndex(sel); if (r) r.editText(); }
    }
    function resetRow(e) { Settings.resetEntry(e); say("„" + e.name + "” is back to default"); }
    function saveProfile(name) { Settings.save(name); say("Profile saved – syncing with GitHub"); }
    function resetAll() { const ok = Settings.resetAll(); say(ok ? "Everything at default – Ctrl+Z brings back the old state" : "Kein Standard gefunden (settings/standard.json)"); return ok; }
    function undo() { if (Settings.undo()) say("Undone"); }

    function key(ev) {
        const k = ev.key, ctrl = ev.modifiers & Qt.ControlModifier;
        const n = profiles ? Settings.saves.length : rows.length;
        if (ctrl && k === Qt.Key_S) saveProfile(profiles ? nameField.text : "");
        else if (ctrl && k === Qt.Key_Z) undo();
        else if (ctrl && k === Qt.Key_F) search.forceActiveFocus();
        else if (k === Qt.Key_Escape) { if (search.text) search.text = ""; else close(); }
        else if (k === Qt.Key_Tab) pickCat(cat + 1);
        else if (k === Qt.Key_Backtab) pickCat(cat - 1);
        else if (k === Qt.Key_Down) sel = Math.min(Math.max(0, n - 1), sel + 1);
        else if (k === Qt.Key_Up) sel = Math.max(0, sel - 1);
        else if (k === Qt.Key_PageDown) sel = Math.min(Math.max(0, n - 1), sel + 6);
        else if (k === Qt.Key_PageUp) sel = Math.max(0, sel - 6);
        else if (profiles && n && (k === Qt.Key_Return || k === Qt.Key_Enter)) loadSave(sel);
        else if (profiles && n && k === Qt.Key_Delete) askDelete(sel);
        else if (!profiles && n && (k === Qt.Key_Right || k === Qt.Key_Left)) nudge(rows[sel], k === Qt.Key_Right ? 1 : -1);
        else if (!profiles && n && (k === Qt.Key_Return || k === Qt.Key_Enter)) activate(rows[sel]);
        else if (!profiles && n && k === Qt.Key_Delete) resetRow(rows[sel]);
        else return false;
        return true;
    }
    onKeyPressed: (ev) => { if (key(ev)) ev.accepted = true; }

    // ---- Profile
    property int confirmDel: -1
    Timer { id: delT; interval: 3000; onTriggered: sp.confirmDel = -1 }
    function askDelete(i) {
        if (confirmDel === i) { Settings.remove(Settings.saves[i].file); confirmDel = -1; say("Profile deleted"); return; }
        confirmDel = i; delT.restart();
    }
    function loadSave(i) {
        const s = Settings.saves[i];
        if (s && Settings.load(s.data)) say("„" + (s.data.name || "Profil") + "” loaded – Ctrl+Z brings back the old state");
    }
    function when(iso) { const d = new Date(iso); return isNaN(d.getTime()) ? "" : Qt.formatDateTime(d, "dd.MM.yyyy · HH:mm"); }
    readonly property string syncText: {
        const s = Settings.sync;
        switch (s.state) {
        case "ok": return "Auf GitHub gesichert · " + s.at;
        case "laeuft": return "Syncing with GitHub …";
        case "leer": return "No profile yet – nothing to back up";
        case "offline": case "fehler": case "lokal": return s.msg;
        default: return "Not synced with GitHub yet";
        }
    }
    readonly property color syncColor: Settings.sync.state === "ok" ? acc : (["laeuft", "leer", ""].indexOf(Settings.sync.state) >= 0 ? dim : warn)

    // ================================================================ Bausteine
    component Label: Isl.Txt { fam: sp.me.font; wt: Math.max(500, sp.me.fw || 500); color: sp.tx }
    component Cap: Rectangle {
        property alias label: capT.text
        width: Math.max(20, capT.implicitWidth + 10); height: 20; radius: sp.rr(5)
        color: "transparent"; border.width: 1; border.color: sp.line; antialiasing: true
        Isl.Txt { id: capT; anchors.centerIn: parent; fam: sp.me.font; px: 10; wt: 600; color: sp.dim }
    }
    // button: hover brightens softly, press gives way
    component Btn: Rectangle {
        id: b
        property alias label: bt.text
        property bool active: false
        property bool danger: false
        property color ink: danger ? sp.warn : sp.acc
        signal clicked()
        width: bt.implicitWidth + 28; height: 30; radius: sp.rr(15)
        color: sp.tint(ink, active ? 0.24 : (bh.hovered ? 0.1 : 0.03))
        border.width: active ? 1.5 : 1; border.color: active ? ink : (bh.hovered ? sp.tint(ink, 0.45) : sp.line)
        antialiasing: true
        scale: bp.value
        Tween { id: bp; follow: bm.pressed ? 0.95 : 1; ms: 220; curve: Motion.snap }
        Behavior on color { ColorAnimation { duration: 160 } }
        Isl.Txt { id: bt; anchors.centerIn: parent; fam: sp.me.font; wt: 600; px: 12.5; color: b.active || bh.hovered ? sp.hi : sp.dim }
        HoverHandler { id: bh; cursorShape: Qt.PointingHandCursor }
        MouseArea { id: bm; anchors.fill: parent; onClicked: b.clicked() }
    }

    // ================================================================ Kopf: Suche
    Item {
        id: field
        x: sp.pad; y: sp.pad
        width: sp.panelW - 2 * sp.pad; height: sp.headH
        opacity: sp.stag(0, 6)
        Rectangle {
            anchors.fill: parent; radius: sp.rr(height / 2)
            color: sp.tint(sp.acc, search.activeFocus ? 0.06 : 0.035)
            border.width: 1; border.color: search.activeFocus && sp.searching ? sp.tint(sp.acc, 0.7) : sp.line
            antialiasing: true
            Behavior on border.color { ColorAnimation { duration: 160 } }
        }
        // magnifier, drawn by itself
        Item {
            x: 16; width: 18; height: 18; anchors.verticalCenter: parent.verticalCenter
            Rectangle { x: 1; y: 1; width: 12; height: 12; radius: sp.rr(6); color: "transparent"; border.width: 1.8; border.color: sp.acc; antialiasing: true }
            Rectangle { x: 12; y: 10.5; width: 2; height: 7; radius: 1; rotation: -45; color: sp.acc; antialiasing: true }
        }
        TextInput {
            id: search
            x: 46; width: syncLabel.x - 46 - 16; anchors.verticalCenter: parent.verticalCenter
            color: sp.hi; selectionColor: sp.acc; selectedTextColor: sp.pal.bg || "#000"
            font.family: sp.me.font; font.weight: Math.max(500, sp.me.fw || 500); font.pixelSize: 15
            clip: true
            onTextChanged: sp.query = text
            Keys.onPressed: (ev) => {
                // Enter/Del/arrows belong to the selection; text edits the search
                if (ev.key === Qt.Key_Delete && search.text) return;
                if (sp.key(ev)) ev.accepted = true;
            }
            Isl.Txt { visible: !search.text; text: "Search settings …"; color: sp.dim; fam: sp.me.font; px: 15; wt: Math.max(500, sp.me.fw || 500) }
        }
        // state of the GitHub sync, calmly on the right
        Row {
            id: syncLabel
            x: parent.width - width - 16; anchors.verticalCenter: parent.verticalCenter
            spacing: 8
            Rectangle {
                width: 7; height: 7; radius: sp.rr(3.5); anchors.verticalCenter: parent.verticalCenter
                color: sp.syncColor; antialiasing: true
                opacity: Settings.sync.state === "laeuft" ? 0.4 + 0.6 * breathe.v : 1
                QtObject { id: breathe; property real v: 1 }
                SequentialAnimation {
                    running: Settings.sync.state === "laeuft" && sp.open; loops: Animation.Infinite
                    NumberAnimation { target: breathe; property: "v"; to: 0; duration: 700; easing.type: Easing.InOutSine }
                    NumberAnimation { target: breathe; property: "v"; to: 1; duration: 700; easing.type: Easing.InOutSine }
                }
            }
            Isl.Txt { text: sp.syncText; fam: sp.me.font; px: 11.5; color: sp.dim; anchors.verticalCenter: parent.verticalCenter }
        }
    }

    // ================================================================ Links: Bereiche
    Tween { id: navSel; follow: sp.cat * sp.navRowH; ms: 300; curve: Motion.snap }
    Item {
        x: sp.pad; y: sp.bodyY
        width: sp.navW; height: sp.bodyH
        Rectangle {
            y: navSel.value; width: parent.width; height: sp.navRowH; radius: sp.rr(10)
            color: sp.tint(sp.acc, sp.searching ? 0.04 : 0.11); antialiasing: true
            opacity: sp.reveal
            Rectangle { x: 0; y: 9; width: 3; height: parent.height - 18; radius: 1.5; color: sp.acc; opacity: sp.searching ? 0.3 : 1 }
        }
        Repeater {
            model: S.cats.length
            Item {
                id: navItem
                required property int index
                readonly property bool chosen: sp.cat === index && !sp.searching
                y: index * sp.navRowH; width: sp.navW; height: sp.navRowH
                opacity: sp.stag(index + 1, S.cats.length + 2)
                Rectangle { anchors.fill: parent; radius: sp.rr(10); color: sp.tint(sp.acc, nh.hovered && !navItem.chosen ? 0.05 : 0); Behavior on color { ColorAnimation { duration: 140 } } }
                Label {
                    x: 16; anchors.verticalCenter: parent.verticalCenter
                    px: 13.5; text: S.cats[navItem.index].name
                    color: navItem.chosen ? sp.hi : sp.dim
                    Behavior on color { ColorAnimation { duration: 180 } }
                }
                HoverHandler { id: nh; cursorShape: Qt.PointingHandCursor }
                MouseArea { anchors.fill: parent; onClicked: { sp.pickCat(navItem.index); search.forceActiveFocus(); } }
            }
        }
    }

    // ================================================================ Right: head of the section
    Tween { id: swap; value: 1 }
    Item {
        x: sp.mainX; y: sp.bodyY
        width: sp.mainW; height: 48
        opacity: sp.stag(1, 6) * swap.value
        Label {
            px: 20; wt: Math.max(600, sp.me.fw || 600); color: sp.hi
            text: sp.searching ? "Suche" : S.cats[sp.cat].name
        }
        Isl.Txt {
            y: 28; fam: sp.me.font; px: 12; color: sp.dim
            text: sp.searching ? (sp.rows.length ? sp.rows.length + (sp.rows.length === 1 ? " Treffer" : " Treffer") : "Nichts gefunden – anders formulieren?")
                               : S.cats[sp.cat].hint
        }
    }

    // ================================================================ Right: settings
    ListView {
        id: list
        visible: !sp.profiles
        x: sp.mainX - 8; y: sp.bodyY + 56
        width: sp.mainW + 8; height: sp.bodyH - 56
        opacity: sp.stag(2, 6) * swap.value
        transform: Translate { y: (1 - swap.value) * 10 }
        model: sp.rows
        clip: true
        spacing: 2
        currentIndex: sp.sel
        boundsBehavior: Flickable.StopAtBounds
        highlightFollowsCurrentItem: false
        highlightRangeMode: ListView.ApplyRange
        preferredHighlightBegin: 60; preferredHighlightEnd: height - 60
        highlightMoveDuration: 220
        cacheBuffer: 400
        // fade out the edges softly where more rows follow
        layer.enabled: contentHeight > height
        layer.effect: ShaderEffect {
            property real uW: list.height
            property real uFL: Math.min(26, list.contentY - list.originY)
            property real uFR: Math.min(26, list.contentHeight + list.originY - list.contentY - list.height)
            property real uV: 1
            fragmentShader: Qt.resolvedUrl("shaders/fade.frag.qsb")
        }
        delegate: Item {
            id: row
            required property var modelData
            required property int index
            readonly property var e: modelData
            readonly property var v: Settings.value(e)
            readonly property bool chosen: sp.sel === index
            readonly property bool wide: e.wide === true
            readonly property bool changed: !Settings.isDefault(e)
            readonly property real ctrlRight: width - 14
            function editText() { tin.forceActiveFocus(); tin.selectAll(); }
            width: list.width
            height: wide ? hint.y + hint.implicitHeight + 10 + choiceRow.height + 12 : Math.max(58, hint.y + hint.implicitHeight + 12)

            Rectangle {
                anchors.fill: parent; radius: sp.rr(12); antialiasing: true
                color: sp.tint(sp.acc, row.chosen ? 0.085 : (rh.hovered ? 0.04 : 0))
                Behavior on color { ColorAnimation { duration: 150 } }
            }
            HoverHandler { id: rh }
            MouseArea {
                anchors.fill: parent; acceptedButtons: Qt.LeftButton | Qt.RightButton
                onClicked: (m) => { sp.sel = row.index; if (m.button === Qt.RightButton) sp.resetRow(row.e); }
            }
            // different from default: small dot in the accent color
            Rectangle {
                x: 9; y: 18; width: 6; height: 6; radius: sp.rr(3); color: sp.acc; antialiasing: true
                opacity: row.changed ? 0.9 : 0
                Behavior on opacity { NumberAnimation { duration: 200 } }
            }
            Label {
                id: nameT
                x: 24; y: 11
                px: 14; text: row.e.name
                color: row.chosen ? sp.hi : sp.tx
                Behavior on color { ColorAnimation { duration: 160 } }
            }
            Isl.Txt {
                id: hint
                x: 24; y: 31
                width: (row.wide ? row.width - 24 : row.ctrlRight - row.ctrlWidth - 24) - 24
                fam: sp.me.font; px: 11.5; color: sp.dim
                wrapMode: Text.WordWrap; maximumLineCount: 3
                text: (sp.searching ? sp.catNames[row.e.cat] + " · " : "") + row.e.hint + (row.e.live === false && row.e.hint.indexOf("Open") < 0 ? " · wirkt beim nächsten Öffnen" : "")
            }
            readonly property real ctrlWidth: e.type === "toggle" ? 44 : (e.type === "text" ? 240 : (e.type === "range" ? sp.ctrlW : (wide ? 0 : choiceRow.childrenRect.width)))

            // ---- Switch
            Item {
                visible: row.e.type === "toggle"
                x: row.ctrlRight - width; anchors.verticalCenter: parent.verticalCenter
                width: 44; height: 24
                readonly property bool on: row.v === true
                Tween { id: knob; follow: parent.on ? 1 : 0; ms: 280; curve: Motion.snap }
                Rectangle {
                    anchors.fill: parent; radius: sp.rr(12); antialiasing: true
                    color: sp.tint(sp.acc, 0.85 * knob.value)
                    border.width: 1; border.color: knob.value > 0.5 ? sp.tint(sp.acc, 0.9) : sp.line
                }
                Rectangle {
                    x: 4 + knob.value * 20; y: 4; width: 16; height: 16; radius: sp.rr(8); antialiasing: true
                    color: knob.value > 0.5 ? (sp.pal.bg || "#000") : sp.dim
                }
                MouseArea { anchors.fill: parent; cursorShape: Qt.PointingHandCursor; onClicked: { sp.sel = row.index; Settings.set(row.e, !parent.on); } }
            }

            // ---- Regler
            Item {
                id: slider
                visible: row.e.type === "range"
                x: row.ctrlRight - width; anchors.verticalCenter: parent.verticalCenter
                width: sp.ctrlW; height: 28
                readonly property bool hasAuto: row.e.auto !== undefined
                readonly property bool isAuto: hasAuto && Number(row.v) === row.e.auto
                readonly property real lo: row.e.min === undefined ? 0 : row.e.min
                readonly property real hi: row.e.max === undefined ? 1 : row.e.max
                readonly property real frac: isAuto ? 0 : Math.max(0, Math.min(1, (Number(row.v) - lo) / (hi - lo)))
                readonly property real trackX: hasAuto ? 66 : 0
                readonly property real trackW: width - trackX - 72
                function fmt() {
                    const e = row.e, v = Number(row.v);
                    if (isAuto) return e.autoLabel;
                    if (e.pct) return Math.round(v * 100) + " %";
                    const d = e.step >= 1 ? 0 : (String(e.step).split(".")[1] || "").length;
                    return v.toLocaleString(Qt.locale("de_DE"), "f", d) + (e.unit ? " " + e.unit : "");
                }
                Rectangle {
                    visible: slider.hasAuto
                    width: 56; height: 24; anchors.verticalCenter: parent.verticalCenter; radius: sp.rr(12); antialiasing: true
                    color: sp.tint(sp.acc, slider.isAuto ? 0.18 : (ah.hovered ? 0.08 : 0.03))
                    border.width: 1; border.color: slider.isAuto ? sp.tint(sp.acc, 0.8) : sp.line
                    Behavior on color { ColorAnimation { duration: 150 } }
                    Isl.Txt { anchors.centerIn: parent; text: row.e.autoLabel || ""; fam: sp.me.font; px: 11; wt: 600; color: slider.isAuto ? sp.hi : sp.dim }
                    HoverHandler { id: ah; cursorShape: Qt.PointingHandCursor }
                    MouseArea { anchors.fill: parent; onClicked: { sp.sel = row.index; Settings.set(row.e, row.e.auto); } }
                }
                Rectangle {
                    x: slider.trackX; width: slider.trackW; height: 4; radius: 2
                    anchors.verticalCenter: parent.verticalCenter
                    color: sp.line; antialiasing: true
                    Rectangle { width: Math.max(4, slider.frac * parent.width); height: parent.height; radius: 2; color: sp.acc; opacity: slider.isAuto ? 0.3 : 1; antialiasing: true }
                }
                Rectangle {
                    x: slider.trackX + slider.frac * slider.trackW - width / 2
                    anchors.verticalCenter: parent.verticalCenter
                    width: 16; height: 16; radius: sp.rr(8); antialiasing: true
                    color: slider.isAuto ? sp.dim : sp.hi
                    border.width: 2; border.color: sp.acc
                    scale: kp.value
                    Tween { id: kp; follow: drag.pressed ? 1.25 : (drag.containsMouse ? 1.1 : 1); ms: 240; curve: Motion.snap }
                }
                MouseArea {
                    id: drag
                    x: slider.trackX - 8; width: slider.trackW + 16; height: parent.height
                    hoverEnabled: true; preventStealing: true; cursorShape: Qt.PointingHandCursor
                    function put(mx) { Settings.set(row.e, slider.lo + Math.max(0, Math.min(1, (mx - 8) / slider.trackW)) * (slider.hi - slider.lo)); }
                    onPressed: (m) => { sp.sel = row.index; put(m.x); }
                    onPositionChanged: (m) => { if (pressed) put(m.x); }
                }
                Isl.Txt {
                    x: parent.width - 62; width: 62; anchors.verticalCenter: parent.verticalCenter
                    horizontalAlignment: Text.AlignRight
                    fam: sp.me.font; px: 12.5; wt: 600; color: sp.tx
                    text: slider.fmt()
                }
            }

            // ---- Choice (with many options below the name, otherwise on the right)
            Flow {
                id: choiceRow
                visible: row.e.type === "choice"
                x: row.wide ? 24 : row.ctrlRight - childrenRect.width
                y: row.wide ? hint.y + hint.implicitHeight + 10 : (row.height - 30) / 2
                width: row.wide ? row.width - 48 : sp.ctrlW + 120
                spacing: 6
                Repeater {
                    model: row.e.type === "choice" ? row.e.opts : []
                    Btn {
                        required property var modelData
                        label: modelData[1]
                        active: String(modelData[0]) === String(row.v)
                        onClicked: { sp.sel = row.index; Settings.set(row.e, modelData[0]); }
                    }
                }
            }

            // ---- Text
            Rectangle {
                visible: row.e.type === "text"
                x: row.ctrlRight - width; anchors.verticalCenter: parent.verticalCenter
                width: 240; height: 32; radius: sp.rr(10); antialiasing: true
                color: sp.tint(sp.acc, tin.activeFocus ? 0.07 : 0.035)
                border.width: 1; border.color: tin.activeFocus ? sp.tint(sp.acc, 0.75) : sp.line
                Behavior on border.color { ColorAnimation { duration: 160 } }
                TextInput {
                    id: tin
                    x: 12; width: parent.width - 24; anchors.verticalCenter: parent.verticalCenter
                    color: sp.hi; selectionColor: sp.acc; selectedTextColor: sp.pal.bg || "#000"
                    font.family: sp.me.font; font.pixelSize: 13; clip: true
                    Component.onCompleted: if (row.e.type === "text") text = String(row.v)
                    onActiveFocusChanged: if (activeFocus) sp.sel = row.index
                    onEditingFinished: if (text !== String(row.v)) { Settings.set(row.e, text.trim()); sp.say("„" + row.e.name + "“ gespeichert"); }
                    Keys.onPressed: (ev) => {
                        if (ev.key === Qt.Key_Escape) { text = String(row.v); search.forceActiveFocus(); ev.accepted = true; }
                        else if (ev.key === Qt.Key_Return || ev.key === Qt.Key_Enter || ev.key === Qt.Key_Up || ev.key === Qt.Key_Down || ev.key === Qt.Key_Tab) {
                            editingFinished(); search.forceActiveFocus();
                            if (ev.key !== Qt.Key_Return && ev.key !== Qt.Key_Enter) sp.key(ev);
                            ev.accepted = true;
                        }
                    }
                    Isl.Txt { visible: !tin.text && !tin.activeFocus; text: "leer"; fam: sp.me.font; px: 13; color: sp.dim }
                }
                Connections {
                    target: row
                    function onVChanged() { if (!tin.activeFocus && row.e.type === "text") tin.text = String(row.v); }
                }
            }
        }
    }

    // ================================================================ Rechts: Profile
    Item {
        visible: sp.profiles
        x: sp.mainX; y: sp.bodyY + 56
        width: sp.mainW; height: sp.bodyH - 56
        opacity: swap.value
        transform: Translate { y: (1 - swap.value) * 10 }

        // Speichern
        Rectangle {
            id: nameBox
            width: parent.width - saveBtn.width - 10; height: 36; radius: sp.rr(12); antialiasing: true
            color: sp.tint(sp.acc, nameField.activeFocus ? 0.07 : 0.035)
            border.width: 1; border.color: nameField.activeFocus ? sp.tint(sp.acc, 0.75) : sp.line
            Behavior on border.color { ColorAnimation { duration: 160 } }
            TextInput {
                id: nameField
                x: 14; width: parent.width - 28; anchors.verticalCenter: parent.verticalCenter
                color: sp.hi; selectionColor: sp.acc; selectedTextColor: sp.pal.bg || "#000"
                font.family: sp.me.font; font.pixelSize: 14; clip: true; maximumLength: 60
                Keys.onPressed: (ev) => {
                    if (ev.key === Qt.Key_Return || ev.key === Qt.Key_Enter) { sp.saveProfile(text); text = ""; search.forceActiveFocus(); ev.accepted = true; }
                    else if (ev.key === Qt.Key_Escape) { text = ""; search.forceActiveFocus(); ev.accepted = true; }
                }
                Isl.Txt { visible: !nameField.text; text: "Name of the profile (empty = date)"; fam: sp.me.font; px: 13.5; color: sp.dim }
            }
        }
        Btn {
            id: saveBtn
            x: parent.width - width; anchors.verticalCenter: nameBox.verticalCenter
            height: 36; active: true; label: "Save the current state"
            onClicked: { sp.saveProfile(nameField.text); nameField.text = ""; }
        }
        Row {
            y: 50; spacing: 8
            Btn { label: "Reset everything to default"; onClicked: sp.resetAll() }
            Btn { label: "Undo"; visible: Settings.canUndo; onClicked: sp.undo() }
            Btn { label: "Jetzt abgleichen"; onClicked: { Settings.syncNow(); sp.say("Syncing with GitHub …"); } }
        }

        Label { y: 104; px: 12; wt: 600; color: sp.dim; text: Settings.saves.length ? "Gespeicherte Profile" : "" }
        ListView {
            id: saveList
            y: 126; width: parent.width; height: parent.height - 126
            model: Settings.saves
            clip: true; spacing: 2
            currentIndex: sp.profiles ? sp.sel : -1
            boundsBehavior: Flickable.StopAtBounds
            highlightRangeMode: ListView.ApplyRange
            preferredHighlightBegin: 40; preferredHighlightEnd: height - 40
            delegate: Item {
                id: sv
                required property var modelData
                required property int index
                readonly property var d: modelData.data || {}
                readonly property bool chosen: sp.sel === index
                width: saveList.width; height: 54
                Rectangle {
                    anchors.fill: parent; radius: sp.rr(12); antialiasing: true
                    color: sp.tint(sp.acc, sv.chosen ? 0.085 : (svh.hovered ? 0.04 : 0))
                    Behavior on color { ColorAnimation { duration: 150 } }
                }
                HoverHandler { id: svh }
                MouseArea { anchors.fill: parent; onClicked: sp.sel = sv.index; onDoubleClicked: sp.loadSave(sv.index) }
                Label { x: 16; y: 9; px: 14; text: sv.d.name || sv.modelData.file; color: sv.chosen ? sp.hi : sp.tx; width: parent.width - 260; elide: Text.ElideRight }
                Isl.Txt {
                    x: 16; y: 30; fam: sp.me.font; px: 11.5; color: sp.dim
                    text: [sp.when(sv.d.created), sv.d.theme ? sp.themeName(sv.d.theme) : "", sv.d.files && sv.d.files.look ? (sv.d.files.look.material === "glas" ? "Glas" : "Deckend") : ""].filter(x => x).join(" · ")
                }
                Row {
                    x: parent.width - width - 12; anchors.verticalCenter: parent.verticalCenter; spacing: 6
                    Btn { label: "Laden"; onClicked: { sp.sel = sv.index; sp.loadSave(sv.index); } }
                    Btn { label: sp.confirmDel === sv.index ? "Really delete?" : "Delete"; danger: true; active: sp.confirmDel === sv.index; onClicked: { sp.sel = sv.index; sp.askDelete(sv.index); } }
                }
            }
        }
        // Leerer Zustand
        Column {
            visible: !Settings.saves.length
            y: 150; width: parent.width; spacing: 6
            Label { anchors.horizontalCenter: parent.horizontalCenter; px: 15; color: sp.tx; text: "No profiles yet" }
            Isl.Txt { anchors.horizontalCenter: parent.horizontalCenter; fam: sp.me.font; px: 12; color: sp.dim; text: "Ctrl+S saves the current state – it also ends up on GitHub." }
        }
    }
    function themeName(id) { for (const o of S.entries[S.entries.findIndex(x => x.id === "theme")].opts) if (o[0] === id) return o[1]; return id; }

    // ================================================================ Footer: keys and feedback
    Row {
        x: sp.pad; y: sp.panelH - sp.pad - sp.footH + 2
        spacing: 6
        // feedback briefly replaces the hints (crossfade) so nothing runs into each other
        opacity: sp.stag(5, 6) * 0.9 * (1 - toastFade.value)
        component Hint: Isl.Txt { anchors.verticalCenter: parent.verticalCenter; fam: sp.me.font; px: 11.5; color: sp.dim }
        Cap { label: "↑↓" } Hint { text: "select  " }
        Cap { label: "←→" } Hint { text: "change  " }
        Cap { label: "Tab" } Hint { text: "Bereich  " }
        Cap { label: "Entf" } Hint { text: "Standard  " }
        Cap { label: "Strg+S" } Hint { text: "Profil  " }
        Cap { label: "Strg+Z" } Hint { text: "back  " }
        Cap { label: "Esc" } Hint { text: "close" }
    }
    Tween { id: toastFade; follow: sp.toast ? 1 : 0; ms: 220; curve: Motion.soft }
    Isl.Txt {
        x: sp.pad + 2; y: sp.panelH - sp.pad - sp.footH + 4
        width: sp.panelW - 2 * sp.pad; elide: Text.ElideRight
        fam: sp.me.font; px: 12.5; wt: 600; color: sp.acc
        text: sp.toast || lastToast
        property string lastToast: ""
        onTextChanged: if (sp.toast) lastToast = sp.toast
        opacity: toastFade.value
    }
}
