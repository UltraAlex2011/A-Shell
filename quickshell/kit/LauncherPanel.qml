// App launcher (SUPER+SPACE): a dropdown the island turns into (user wish 28.11.: no table).
//   top      the island becomes the search pill; on the right in it the category (click/Tab/left-right switches)
//   below it if needed the answer (calculator, converter, command, web search), then the results as a list
// The height follows the number of results (at most maxRows rows visible) and springs along while typing.
// The mouse selects nothing (no hover highlight), a click starts. Keys: arrows choose, Tab/Shift+Tab
// category (also left/right), Enter starts (without results: answer), Ctrl+Enter answer, Alt+1..9 quick action, Esc.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.theme
import qs.motion
import qs.island as Isl
import "../island/IslandThemes.js" as IT
import "launcher/Suche.js" as Su
import "launcher/Rechner.js" as Re
import "../services/qtlist.js" as QL

IslandPanel {
    id: lp
    ns: "a-shell-launcher"
    readonly property var me: IT.T[Theme.current] || IT.T.tokyonight
    readonly property var pal: { try { const t = Pal.themeList(themesFile.text()).find(x => x.id === Theme.current); return t ? t.c : {}; } catch (e) { return {}; } }
    readonly property color acc: pal.acc || me.solid || "#ffffff"
    readonly property color acc2: pal.acc2 || acc
    readonly property color hot: me.urgent || "#ff3355"
    readonly property int style: Math.max(0, Theme.ids.indexOf(Theme.base))
    readonly property bool square: me.sq === 1
    // sizes: search pill on top, list below
    readonly property int pad: 12
    readonly property int fieldH: 44
    readonly property int rowH: 50
    readonly property int maxRows: 8
    readonly property real listY: 8 + fieldH + 8 + ansH
    readonly property real listH: results.length ? Math.min(results.length, maxRows) * (rowH + 2) - 2 : 76
    readonly property real wantH: listY + listH + 12 + 22 + 12
    Tween { id: hT; follow: lp.wantH; ms: 260 }
    panelW: Math.max(620, Math.round(pill.w))
    panelH: hT.value
    panelR: 26
    accent: acc
    accent2: acc2
    selRect: grid.count > 0 ? Qt.rect(grid.x, grid.y + sel.y - grid.contentY, grid.width, rowH) : Qt.rect(-999, -999, 0, 0)
    selRadius: 16

    FileView { id: themesFile; path: Qt.resolvedUrl("skins/themes.json"); blockLoading: true }
    // how often an app was started (order, "Haeufig")
    FileView {
        id: usage
        path: Quickshell.env("HOME") + "/.local/state/quickshell/launcher.json"
        printErrors: false
        watchChanges: true
        onFileChanged: reload()
    }
    readonly property var counts: { try { return (JSON.parse(usage.text() || "{}") || {}).counts || {}; } catch (e) { return {}; } }

    property string query: ""
    property string cat: "Alle"
    // Qt lists only via QL.toArray (services/qtlist.js): array methods called directly on them take the shell down
    readonly property var apps: QL.toArray(DesktopEntries.applications.values).filter(a => a && !a.noDisplay)
    readonly property var catCount: {
        const n = { "Alle": apps.length, "Frequent": 0 };
        for (const a of apps) {
            const k = Su.kategorie(a); n[k] = (n[k] || 0) + 1;
            if ((counts[a.id] || 0) > 0) n["Frequent"]++;
        }
        return n;
    }
    readonly property var cats: Su.ORDER.filter(c => c === "Alle" || (catCount[c] || 0) > 0)
    readonly property var results: {
        const q = query.trim().toLowerCase();
        if (q.startsWith(">")) return [];
        let l = apps;
        if (cat === "Frequent") l = l.filter(a => (counts[a.id] || 0) > 0);
        else if (cat !== "Alle") l = l.filter(a => Su.kategorie(a) === cat);
        if (q) return l.map(a => ({ a: a, s: Su.bewerten(a, q, counts[a.id]) })).filter(x => x.s > 0)
                       .sort((x, y) => y.s - x.s || x.a.name.localeCompare(y.a.name)).map(x => x.a);
        return cat === "Frequent" ? l.slice().sort((x, y) => (counts[y.id] || 0) - (counts[x.id] || 0))
                                : l.slice().sort((x, y) => x.name.localeCompare(y.name, "de"));
    }
    readonly property var cur: results.length ? results[Math.max(0, Math.min(grid.currentIndex, results.length - 1))] : null
    readonly property var curActions: QL.toArray(cur ? cur.actions : null).slice(0, 9)
    // answer card: command, converter, calculator, otherwise web search (only with search text)
    readonly property var answer: {
        const q = query.trim();
        if (!q) return null;
        if (q.startsWith(">")) return q.length > 1 ? { kind: "Befehl", icon: "›_", text: q.slice(1).trim(), hint: "Enter: im Terminal" } : null;
        const u = Re.umrechnen(q);
        if (u) return { kind: "Umrechner", icon: "⇄", text: u.text, hint: "Strg+Enter kopiert" };
        const r = Re.rechnen(q);
        if (r) return { kind: "Rechner", icon: "=", text: r.text, hint: "Strg+Enter kopiert" };
        return { kind: "Web", icon: "⌕", text: q, hint: results.length ? "Strg+Enter: im Web" : "Enter: im Web" };
    }

    onOpened: { query = ""; cat = "Alle"; input.text = ""; hT.jump(wantH); grid.currentIndex = 0; grid.positionViewAtBeginning(); input.forceActiveFocus(); wave.restart(); }
    function suchen(q) { if (!open) show(); input.text = q; input.cursorPosition = q.length; }
    function launch(a) {
        if (!a) return;
        const c = Object.assign({}, counts); c[a.id] = (c[a.id] || 0) + 1;
        usage.setText(JSON.stringify({ counts: c }) + "\n");
        flash(); press.restart();
        a.execute();
        closeLater.restart();
    }
    // first see the press, then close
    Timer { id: closeLater; interval: 120; onTriggered: lp.close() }
    function runAction(i) {
        const x = curActions[i];
        if (!x) return;
        const c = Object.assign({}, counts); c[cur.id] = (c[cur.id] || 0) + 1;
        usage.setText(JSON.stringify({ counts: c }) + "\n");
        flash(); x.execute(); closeLater.restart();
    }
    function act() {
        const an = answer;
        if (!an) return;
        if (an.kind === "Rechner" || an.kind === "Umrechner") {
            const v = an.text.split(" ")[0];
            Quickshell.clipboardText = v; flash(); toast = v + " kopiert"; toastT.restart(); return;
        }
        if (an.kind === "Web") Quickshell.execDetached(["xdg-open", "https://duckduckgo.com/?q=" + encodeURIComponent(an.text)]);
        if (an.kind === "Befehl") Quickshell.execDetached(["kitty", "-e", "sh", "-c", an.text + "; exec \"${SHELL:-sh}\""]);
        flash(); close();
    }
    property string toast: ""
    Timer { id: toastT; interval: 1600; onTriggered: lp.toast = "" }
    function setCat(c) { cat = c; grid.currentIndex = 0; grid.positionViewAtBeginning(); wave.restart(); }
    function nextCat(d) { const i = cats.indexOf(cat); setCat(cats[(i + d + cats.length) % cats.length]); }
    function move(d) {
        const n = grid.count;
        if (n) grid.currentIndex = Math.max(0, Math.min(n - 1, grid.currentIndex + d));
    }

    // time for living patterns (only when open and with effects)
    property real clk: 0
    FrameAnimation { running: lp.open && Fx.on; onTriggered: lp.clk += frameTime }
    // wave when opening/changing category: tiles come in diagonally
    property real wv: 1
    NumberAnimation { id: wave; target: lp; property: "wv"; from: 0; to: 1; duration: 620 }
    // press when starting
    property real pr: 0
    NumberAnimation { id: press; target: lp; property: "pr"; from: 1; to: 0; duration: 360 }

    component Cap: Rectangle {
        property alias text: t.text
        height: 18; width: t.implicitWidth + 10; radius: lp.square ? 0 : 4
        color: Qt.rgba(lp.acc.r, lp.acc.g, lp.acc.b, 0.06); border.width: 1; border.color: lp.pal.line || "#555"
        anchors.verticalCenter: parent ? parent.verticalCenter : undefined
        Rectangle { anchors { left: parent.left; right: parent.right; bottom: parent.bottom; margins: 1 } height: 2; radius: 1; color: Qt.rgba(0, 0, 0, 0.35) }
        Text { id: t; anchors.centerIn: parent; anchors.verticalCenterOffset: -1; color: lp.pal.tx || "#ddd"; font.family: lp.me.font; font.pixelSize: 10 }
    }
    component Hint: Text { color: lp.pal.dim || "#aaa"; font.family: lp.me.font; font.pixelSize: 11; anchors.verticalCenter: parent.verticalCenter }
    component Icon: Isl.SvgPath {
        width: 18; height: 18; vscale: 18 / 24
        stroke: lp.pal.tx || "#ddd"; strokeWidth: 1.6; cap: "round"; join: "round"
    }
    component AppIcon: Item {
        id: ai
        property var app: null
        property int px: 48
        width: px; height: px
        readonly property string src: app && app.icon ? Quickshell.iconPath(app.icon, true) : ""
        Image { id: im; anchors.fill: parent; sourceSize: Qt.size(ai.px * 2, ai.px * 2); source: ai.src; visible: status === Image.Ready; asynchronous: true; smooth: true; mipmap: true }
        Rectangle {
            anchors.fill: parent; radius: lp.square ? 0 : ai.px * 0.26; visible: im.status !== Image.Ready
            color: Qt.rgba(lp.acc.r, lp.acc.g, lp.acc.b, 0.18); border.width: 1; border.color: Qt.rgba(lp.acc.r, lp.acc.g, lp.acc.b, 0.6)
            Text { anchors.centerIn: parent; text: (ai.app && ai.app.name || "?").slice(0, 1).toUpperCase(); color: lp.pal.hi || "#fff"; font.family: lp.me.font; font.weight: 700; font.pixelSize: ai.px * 0.42 }
        }
    }

    // ---------------------------------------------------------------- Search pill (where the island was)
    Item {
        id: field
        x: lp.pad; y: 8; width: lp.panelW - 2 * lp.pad; height: lp.fieldH
        opacity: lp.stag(0, 4)
        Rectangle {
            anchors.fill: parent; radius: lp.square ? 0 : height / 2
            color: Qt.rgba(lp.acc.r, lp.acc.g, lp.acc.b, input.activeFocus ? 0.07 : 0.04)
            border.width: 1; border.color: input.activeFocus ? Qt.rgba(lp.acc.r, lp.acc.g, lp.acc.b, 0.75) : (lp.pal.line || "#444")
            antialiasing: true
            Behavior on border.color { ColorAnimation { duration: 160 } }
        }
        // typing pulse: every input makes the magnifier light up briefly
        property real typed: 0
        NumberAnimation { id: typedA; target: field; property: "typed"; from: 1; to: 0; duration: 260 }
        Icon { x: 16; anchors.verticalCenter: parent.verticalCenter; d: "M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20"; stroke: lp.acc; scale: 1 + field.typed * 0.18 }
        TextInput {
            id: input
            x: 46; width: catBtn.x - 46 - 12; anchors.verticalCenter: parent.verticalCenter
            color: lp.pal.hi || "#fff"; selectionColor: lp.acc; selectedTextColor: lp.pal.bg || "#000"
            font.family: lp.me.font; font.weight: lp.me.fw; font.pixelSize: 16
            clip: true
            onTextChanged: { lp.query = text; grid.currentIndex = 0; grid.positionViewAtBeginning(); typedA.restart(); }
            Keys.onPressed: (ev) => {
                const k = ev.key, ctrl = ev.modifiers & Qt.ControlModifier, alt = ev.modifiers & Qt.AltModifier;
                const atEnd = input.cursorPosition === input.text.length, atStart = input.cursorPosition === 0;
                if (k === Qt.Key_Escape) { lp.close(); ev.accepted = true; }
                else if (alt && k >= Qt.Key_1 && k <= Qt.Key_9) { lp.runAction(k - Qt.Key_1); ev.accepted = true; }
                else if (k === Qt.Key_Return || k === Qt.Key_Enter) { if (ctrl || !lp.results.length) lp.act(); else lp.launch(lp.cur); ev.accepted = true; }
                else if (k === Qt.Key_Down) { lp.move(1); ev.accepted = true; }
                else if (k === Qt.Key_Up) { lp.move(-1); ev.accepted = true; }
                else if (k === Qt.Key_Right && (atEnd || !input.text)) { lp.nextCat(1); ev.accepted = true; }
                else if (k === Qt.Key_Left && (atStart || !input.text)) { lp.nextCat(-1); ev.accepted = true; }
                else if (k === Qt.Key_PageDown) { lp.move(lp.maxRows); ev.accepted = true; }
                else if (k === Qt.Key_PageUp) { lp.move(-lp.maxRows); ev.accepted = true; }
                else if (k === Qt.Key_Tab) { lp.nextCat(1); ev.accepted = true; }
                else if (k === Qt.Key_Backtab) { lp.nextCat(-1); ev.accepted = true; }
            }
            Text { visible: !input.text; text: "Search, calculate – “>” for commands"; color: lp.pal.dim || "#888"; font: input.font }
        }
        // feedback (copied ...) left of the category
        Text {
            anchors.right: catBtn.left; anchors.rightMargin: 12; anchors.verticalCenter: parent.verticalCenter
            text: lp.toast; color: lp.acc; font.family: lp.me.font; font.pixelSize: 11
            opacity: lp.toast ? 1 : 0; Behavior on opacity { NumberAnimation { duration: 160 } }
        }
        // category: icon, name and number of results; click forward, right-click back
        Item {
            id: catBtn
            anchors.right: parent.right; anchors.rightMargin: 6
            anchors.verticalCenter: parent.verticalCenter
            width: catRow.implicitWidth + 24; height: lp.fieldH - 12
            property bool hov: false
            Rectangle {
                anchors.fill: parent; radius: lp.square ? 0 : height / 2; antialiasing: true
                color: Qt.rgba(lp.acc.r, lp.acc.g, lp.acc.b, catBtn.hov ? 0.16 : 0.09)
                Behavior on color { ColorAnimation { duration: 140 } }
            }
            Row {
                id: catRow
                anchors.centerIn: parent; spacing: 7
                Icon { width: 14; height: 14; vscale: 14 / 24; strokeWidth: 1.5; d: Su.ICON[lp.cat] || ""; stroke: lp.acc; anchors.verticalCenter: parent.verticalCenter }
                Text { text: lp.cat; color: lp.pal.hi || "#fff"; font.family: lp.me.font; font.weight: lp.me.fw; font.pixelSize: 12; anchors.verticalCenter: parent.verticalCenter }
                Text { text: lp.results.length; color: lp.pal.dim || "#aaa"; font.family: lp.me.font; font.pixelSize: 11; font.features: { "tnum": 1 }; anchors.verticalCenter: parent.verticalCenter }
            }
            HoverHandler { cursorShape: Qt.PointingHandCursor; onHoveredChanged: catBtn.hov = hovered }
            TapHandler { acceptedButtons: Qt.LeftButton | Qt.RightButton; onTapped: (ev, b) => { lp.nextCat(b === Qt.RightButton ? -1 : 1); input.forceActiveFocus(); } }
        }
    }

    // ---------------------------------------------------------------- Antwort (Rechner, Umrechner, Befehl, Web)
    property real ansH: answer ? 56 : 0
    Behavior on ansH { SpringAnimation { spring: 6; damping: 0.48; epsilon: 0.3 } }
    Item {
        x: lp.pad; y: 8 + lp.fieldH + 8; width: lp.panelW - 2 * lp.pad; height: Math.max(0, lp.ansH - 8)
        clip: true
        opacity: Math.min(1, lp.ansH / 40)
        visible: opacity > 0.01
        IslandCard { anchors.fill: parent; themeId: Theme.current; sf: 0.6; clock: lp.clk }
        HoverHandler { cursorShape: Qt.PointingHandCursor }
        TapHandler { onTapped: lp.act() }
        Row {
            x: 18; anchors.verticalCenter: parent.verticalCenter; spacing: 14
            Text { text: lp.answer ? lp.answer.icon : ""; color: lp.acc; font.pixelSize: 20; font.family: lp.me.font; anchors.verticalCenter: parent.verticalCenter }
            Column {
                anchors.verticalCenter: parent.verticalCenter
                Text { text: lp.answer ? lp.answer.kind : ""; color: lp.pal.dim || "#aaa"; font.family: lp.me.font; font.pixelSize: 10; font.capitalization: Font.AllUppercase; font.letterSpacing: 1.2 }
                Text { width: lp.panelW - 2 * lp.pad - 200; elide: Text.ElideRight; text: lp.answer ? lp.answer.text : ""; color: lp.pal.hi || "#fff"; font.family: lp.me.font; font.weight: 700; font.pixelSize: 16; font.features: { "tnum": 1 } }
            }
        }
        Text { anchors.right: parent.right; anchors.rightMargin: 18; anchors.verticalCenter: parent.verticalCenter
            text: lp.answer ? lp.answer.hint : ""; color: lp.pal.dim || "#aaa"; font.family: lp.me.font; font.pixelSize: 11 }
    }

    // ---------------------------------------------------------------- Treffer
    ListView {
        id: grid
        x: lp.pad; y: lp.listY
        width: lp.panelW - 2 * lp.pad; height: lp.listH
        model: lp.results
        clip: true
        spacing: 2
        boundsBehavior: Flickable.StopAtBounds
        highlightFollowsCurrentItem: false
        highlightRangeMode: ListView.ApplyRange
        preferredHighlightBegin: 2 * lp.rowH; preferredHighlightEnd: height - 2 * lp.rowH
        highlightMoveDuration: 220
        currentIndex: 0
        cacheBuffer: 300
        onCountChanged: if (currentIndex >= count) currentIndex = Math.max(0, count - 1)
        // fade out the edges softly where more results follow
        layer.enabled: contentHeight > height
        layer.effect: ShaderEffect {
            property real uW: grid.height
            property real uFL: Math.min(26, grid.contentY - grid.originY)
            property real uFR: Math.min(26, grid.contentHeight + grid.originY - grid.contentY - grid.height)
            property real uV: 1
            fragmentShader: Qt.resolvedUrl("shaders/fade.frag.qsb")
        }
        // selection: glides springily, frame in the theme's style
        Item {
            id: sel
            z: -1
            visible: grid.count > 0
            // computed from the index, not from currentItem (that lagged when the model changed)
            y: grid.currentIndex * (lp.rowH + grid.spacing)
            Behavior on y { SpringAnimation { spring: 8; damping: 0.5; epsilon: 0.2 } }
            width: grid.width; height: lp.rowH
            ShaderEffect {
                x: -10; y: -10; width: parent.width + 20; height: parent.height + 20
                property vector2d uSize: Qt.vector2d(width, height)
                property real uM: 12
                property real uR: lp.square ? 0 : 14
                property real uT: lp.clk
                property real uKind: 1
                property real uStyle: lp.style
                property real uPress: lp.pr
                property color uAcc: lp.acc
                property color uAcc2: lp.acc2
                property color uHot: lp.hot
                property color uLine: lp.pal.line || "#444444"
                fragmentShader: Qt.resolvedUrl("shaders/tilesel.frag.qsb")
            }
        }
        delegate: Item {
            id: row
            required property var modelData
            required property int index
            readonly property bool current: ListView.isCurrentItem
            width: grid.width; height: lp.rowH
            // drops down from the search pill
            readonly property real p: Math.max(0, Math.min(1, (lp.wv * 1.6 - Math.min(index, lp.maxRows) * 0.07) / 0.6)) * lp.stag(1, 4)
            opacity: p
            transform: Translate { y: (1 - row.p) * -10 }
            property bool hov: false
            Rectangle { anchors.fill: parent; anchors.margins: 2; radius: lp.square ? 0 : 12; color: Qt.rgba(1, 1, 1, row.hov && !row.current ? 0.04 : 0) }
            AppIcon {
                app: row.modelData; px: 30
                x: 12; anchors.verticalCenter: parent.verticalCenter
                scale: row.current ? 1.1 + lp.pr * 0.1 : 1
                Behavior on scale { SpringAnimation { spring: 7; damping: 0.42; epsilon: 0.002 } }
            }
            Column {
                x: 54; width: acts.x - 54 - 10; anchors.verticalCenter: parent.verticalCenter
                Text { width: parent.width; elide: Text.ElideRight; text: row.modelData.name
                    color: row.current ? (lp.pal.hi || "#fff") : (lp.pal.tx || "#ddd"); font.family: lp.me.font; font.weight: row.current ? 700 : lp.me.fw; font.pixelSize: 14 }
                Text { width: parent.width; elide: Text.ElideRight; visible: text !== ""; text: row.modelData.genericName || row.modelData.comment || ""
                    color: lp.pal.dim || "#aaa"; font.family: lp.me.font; font.pixelSize: 10 }
            }
            // quick actions of the selected app (e.g. new window), otherwise nothing
            Row {
                id: acts
                anchors.right: parent.right; anchors.rightMargin: 12; anchors.verticalCenter: parent.verticalCenter
                spacing: 6
                opacity: row.current ? 1 : 0
                Behavior on opacity { NumberAnimation { duration: 160 } }
                Repeater {
                    model: row.current ? lp.curActions.slice(0, 2) : []
                    Item {
                        id: ac
                        required property var modelData
                        required property int index
                        width: acRow.implicitWidth + 14; height: 24
                        property bool hov: false
                        Rectangle {
                            anchors.fill: parent; radius: lp.square ? 0 : 8; antialiasing: true
                            color: Qt.rgba(lp.acc.r, lp.acc.g, lp.acc.b, ac.hov ? 0.16 : 0.07)
                            Behavior on color { ColorAnimation { duration: 140 } }
                        }
                        Row {
                            id: acRow
                            anchors.centerIn: parent; spacing: 6
                            Cap { text: "Alt+" + (ac.index + 1) }
                            Text { anchors.verticalCenter: parent.verticalCenter; width: Math.min(implicitWidth, 120); elide: Text.ElideRight
                                text: ac.modelData.name || ""; color: lp.pal.tx || "#ddd"; font.family: lp.me.font; font.pixelSize: 11 }
                        }
                        HoverHandler { cursorShape: Qt.PointingHandCursor; onHoveredChanged: ac.hov = hovered }
                        TapHandler { onTapped: lp.runAction(ac.index) }
                    }
                }
            }
            // only a click starts; pointing only highlights slightly
            HoverHandler { cursorShape: Qt.PointingHandCursor; onHoveredChanged: row.hov = hovered }
            TapHandler { onTapped: { grid.currentIndex = row.index; lp.launch(row.modelData); } }
        }
        // Leerer Zustand
        Text {
            visible: grid.count === 0
            anchors.centerIn: parent
            width: grid.width - 60; horizontalAlignment: Text.AlignHCenter; wrapMode: Text.WordWrap
            text: lp.query.trim().startsWith(">") ? "Befehl eingeben – Enter startet ihn im Terminal"
                : lp.answer && lp.answer.kind !== "Web" ? "No app for that – the answer is above"
                : lp.query.trim() ? "Keine App gefunden – Enter sucht im Web"
                : "In „" + lp.cat + "” is empty right now"
            color: lp.pal.dim || "#aaa"; font.family: lp.me.font; font.pixelSize: 13
        }
    }

    // key hints at the bottom
    Row {
        anchors.horizontalCenter: parent.horizontalCenter
        y: lp.listY + lp.listH + 12; height: 22; spacing: 12
        opacity: lp.stag(3, 4)
        Row { spacing: 6; anchors.verticalCenter: parent.verticalCenter; Cap { text: "↑↓" } Hint { text: "select" } }
        Row { spacing: 6; anchors.verticalCenter: parent.verticalCenter; Cap { text: "Tab" } Hint { text: "Kategorie" } }
        Row { spacing: 6; anchors.verticalCenter: parent.verticalCenter; Cap { text: "Enter" } Hint { text: "starten" } }
        Row { spacing: 6; anchors.verticalCenter: parent.verticalCenter; Cap { text: "Strg+Enter" } Hint { text: "Antwort" } }
        Row { spacing: 6; anchors.verticalCenter: parent.verticalCenter; Cap { text: "Esc" } Hint { text: "close" } }
    }

}
