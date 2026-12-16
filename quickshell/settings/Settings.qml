pragma Singleton
pragma ComponentBehavior: Bound
// Lesen und Schreiben aller Einstellungen (Verzeichnis: schema.js). Die Ablagen sind die Dateien, die die
// Bauteile selbst beobachten, darum wirkt jede Aenderung sofort. Schnelle Aenderungen (Regler ziehen)
// sammelt ein kurzer Takt, bevor sie geschrieben werden; angezeigt wird sofort der neue Wert.
//   Schnappschuss   alle Ablagen auf einmal (Profile, Standard, Rueckgaengig), Pfade mit ~ statt $HOME
//   Standard        settings/standard.json im Repo: der Stand vom 08.12.2026, "Zuruecksetzen" fuehrt dorthin
//   Profile         scripts/saves.sh: ~/.local/share/a-shell/saves, ein Git-Repo, das sich mit GitHub abgleicht
import Quickshell
import Quickshell.Io
import QtQuick
import qs.theme
import "schema.js" as S

Singleton {
    id: st

    readonly property string home: Quickshell.env("HOME")
    readonly property string dir: (Quickshell.env("XDG_STATE_HOME") || home + "/.local/state") + "/quickshell"
    // Das Wallpaper-Modul (shell.qml setzt es): Bildwechsel laufen ueber seine eigene Funktion
    property var wallpaper: null

    // ---------------------------------------------------------------- Ablagen
    component Store: FileView {
        readonly property var obj: { try { return JSON.parse(text() || "{}") || {}; } catch (e) { return {}; } }
        watchChanges: true
        onFileChanged: reload()
        printErrors: false
        blockLoading: true
    }
    Store { id: look; path: st.dir + "/look.json" }
    Store { id: fx; path: st.dir + "/fx.json" }
    Store { id: layer; path: st.dir + "/layer.json" }
    Store { id: winfx; path: st.dir + "/winfx.json" }
    Store { id: exhibit; path: st.dir + "/exhibit.json" }
    Store { id: wall; path: st.dir + "/wallpaper-optionen.json" }
    Store { id: hypr; path: st.dir + "/hypr.json" }
    Store { id: prefs; path: st.dir + "/settings.json" }
    Store { id: dateien; path: st.dir + "/dateien.json" }
    FileView { id: wallFile; path: st.dir + "/wallpaper"; watchChanges: true; onFileChanged: reload(); printErrors: false; blockLoading: true }
    FileView {
        id: still
        path: (Quickshell.env("XDG_STATE_HOME") || st.home + "/.local/state") + "/a-shell/still"
        watchChanges: true; onFileChanged: reload(); printErrors: false; blockLoading: true
    }
    FileView { id: standardFile; path: Qt.resolvedUrl("standard.json"); printErrors: false; blockLoading: true; watchChanges: true; onFileChanged: reload() }
    FileView { id: undoFile; path: st.dir + "/einstellungen-vorher.json"; printErrors: false; blockLoading: true }

    readonly property var stores: ({ look: look, fx: fx, layer: layer, winfx: winfx, exhibit: exhibit, wall: wall, hypr: hypr, prefs: prefs, dateien: dateien })
    readonly property string currentWall: wallFile.text().trim()
    readonly property var standard: { try { return JSON.parse(standardFile.text() || "null"); } catch (e) { return null; } }
    readonly property bool canUndo: undoFile.text().trim().length > 2

    // Noch nicht geschriebene Aenderungen je Ablage (ganzes Objekt), damit Ziehen fluessig bleibt
    property var pending: ({})
    function obj(name) { return pending[name] || stores[name].obj; }

    // ---------------------------------------------------------------- Values
    function value(e) {
        switch (e.store) {
        case "theme": return Theme.current;
        case "still": return still.text().trim() === "1";
        case "wallfx": {
            const f = (obj("wall").fx || {})[currentWall] || {};
            return f[e.key] === undefined ? e.def : f[e.key];
        }
        default: {
            const o = obj(e.store);
            return o[e.key] === undefined ? e.def : o[e.key];
        }
        }
    }
    // Fuer Skripte: Einstellung per id, Wert als Text (qs ipc call settings set hypr.gaps_in 10)
    function setById(id, text) {
        const e = S.entries.find(x => x.id === id);
        if (!e) return false;
        let v = text;
        if (e.type === "toggle") v = text === "true" || text === "1" || text === "an";
        else if (e.type === "range") v = Number(String(text).replace(",", "."));
        else if (e.type === "choice") { const o = e.opts.find(x => String(x[0]) === String(text)); if (!o) return false; v = o[0]; }
        set(e, v);
        return true;
    }
    function getById(id) { const e = S.entries.find(x => x.id === id); return e ? String(value(e)) : ""; }
    function isDefault(e) { const s = standardValue(e); return s === undefined || String(s) === String(value(e)); }

    function set(e, v) {
        if (e.type === "range") v = clampStep(e, v);
        switch (e.store) {
        case "theme": Theme.set(String(v)); return;
        case "still": still.setText(v ? "1\n" : "0\n"); return;
        case "wallfx": {
            if (!currentWall) return;
            const o = Object.assign({}, obj("wall")), f = Object.assign({}, o.fx || {});
            f[currentWall] = Object.assign({}, f[currentWall] || {});
            f[currentWall][e.key] = v;
            o.fx = f;
            stage("wall", o);
            return;
        }
        default: {
            const o = Object.assign({}, obj(e.store));
            o[e.key] = v;
            stage(e.store, o);
        }
        }
    }
    function clampStep(e, v) {
        let n = Number(v);
        if (!isFinite(n)) n = e.def;
        if (e.auto !== undefined && n === e.auto) return n;
        n = Math.max(e.min, Math.min(e.max, n));
        const k = Math.round((n - e.min) / e.step);
        return Number((e.min + k * e.step).toFixed(4));
    }
    function stage(name, o) {
        const p = Object.assign({}, pending);
        p[name] = o;
        pending = p;
        const d = Object.assign({}, dirty);
        d[name] = true;
        dirty = d;
        if (!flushT.running) flushT.start();         // nicht nachschieben: beim Ziehen alle 60 ms schreiben
    }
    // Schreiben hoechstens alle 60 ms - die Bauteile lesen die Datei bei jeder Aenderung neu
    Timer { id: flushT; interval: 60; onTriggered: st.flush() }
    // Der Zwischenstand bleibt, bis die Dateibeobachtung den neuen Inhalt sicher gelesen hat (sonst
    // zuckte der Regler kurz auf den alten Wert zurueck)
    Timer { id: clearT; interval: 700; onTriggered: if (!flushT.running) st.pending = ({}) }
    property var dirty: ({})
    function flush() {
        let hyprTouched = false;
        for (const name in dirty) {
            stores[name].setText(JSON.stringify(pending[name], null, 1) + "\n");
            if (name === "hypr") hyprTouched = true;
        }
        dirty = ({});
        clearT.restart();
        if (hyprTouched) applyHypr();
    }
    // Hyprland liest hypr.json in hypr/settings.lua; neu anwenden ohne Neuladen der ganzen Config
    function applyHypr() {
        Quickshell.execDetached(["sh", "-c", "command -v hyprctl >/dev/null && hyprctl eval 'ashell_settings()' >/dev/null 2>&1; true"]);
    }

    // ---------------------------------------------------------------- Schnappschuss
    function tilde(v) {
        if (typeof v === "string") return v.startsWith(home + "/") ? "~" + v.slice(home.length) : v;
        if (Array.isArray(v)) return v.map(tilde);
        if (v && typeof v === "object") { const o = {}; for (const k in v) o[tilde(k)] = tilde(v[k]); return o; }
        return v;
    }
    function untilde(v) {
        if (typeof v === "string") return v.startsWith("~/") ? home + v.slice(1) : v;
        if (Array.isArray(v)) return v.map(untilde);
        if (v && typeof v === "object") { const o = {}; for (const k in v) o[untilde(k)] = untilde(v[k]); return o; }
        return v;
    }
    // Alle Werte aller Ablagen; was eine Datei nicht hat, steht mit der Vorgabe des Bauteils darin,
    // damit ein Profil auch spaeter geaenderte Vorgaben eindeutig zurueckholt
    function snapshot() {
        flush();
        const files = {};
        for (const name in stores) files[name] = Object.assign({}, stores[name].obj);
        delete files.wall.verlauf;                          // Verlauf ist Gebrauch, keine Einstellung
        for (const e of S.entries) {
            if (!(e.store in stores)) continue;
            if (files[e.store][e.key] === undefined) files[e.store][e.key] = e.def;
        }
        return tilde({ v: 1, files: files, theme: Theme.current, still: still.text().trim() === "1", wallpaper: currentWall });
    }
    function apply(snap) {
        if (!snap || !snap.files) return false;
        const s = untilde(snap);
        flushT.stop();
        dirty = ({});
        const p = {};
        for (const name in stores) {
            if (!s.files[name]) continue;
            let o = s.files[name];
            if (name === "wall") o = Object.assign({}, o, { verlauf: stores.wall.obj.verlauf || [] });
            stores[name].setText(JSON.stringify(o, null, 1) + "\n");
            p[name] = o;
        }
        pending = p;
        clearT.restart();
        still.setText(s.still ? "1\n" : "0\n");
        applyHypr();
        if (s.theme && s.theme !== Theme.current) Theme.set(s.theme);
        // Nach dem Theme, das sein eigenes Bild mitbringen kann
        wantWall = s.wallpaper || "";
        wallT.restart();
        return true;
    }
    property string wantWall: ""
    Timer { id: wallT; interval: 450; onTriggered: if (st.wantWall && st.wantWall !== st.currentWall && st.wallpaper) st.wallpaper.setzen(st.wantWall, "") }

    function standardValue(e) {
        const s = standard;
        if (!s) return undefined;
        if (e.store === "theme") return s.theme;
        if (e.store === "still") return !!s.still;
        if (e.store === "wallfx") return e.def;
        const f = (s.files || {})[e.store];
        return f && f[e.key] !== undefined ? f[e.key] : e.def;
    }
    // Ein Wert zurueck auf den Standard
    function resetEntry(e) { const v = standardValue(e); if (v !== undefined) set(e, v); }
    // Alles zurueck; der Stand davor bleibt fuer "Rueckgaengig" liegen
    function resetAll() { if (!standard) return false; remember(); return apply(standard); }
    function load(snap) { remember(); return apply(snap); }
    function remember() { undoFile.setText(JSON.stringify(snapshot()) + "\n"); }
    function undo() {
        let s = null;
        try { s = JSON.parse(undoFile.text()); } catch (e) { return false; }
        const now = snapshot();
        apply(s);
        undoFile.setText(JSON.stringify(now) + "\n");   // noch einmal: wieder vor
        return true;
    }
    // Den heutigen Stand als Standard festhalten (nur fuer die Pflege: qs ipc call settings standard)
    function standardText() { return JSON.stringify(snapshot(), null, 1) + "\n"; }

    // ---------------------------------------------------------------- Profile (scripts/saves.sh)
    property var saves: []
    property var sync: ({ state: "", at: "", msg: "" })
    property bool busy: false
    property var queue: []
    readonly property string script: Quickshell.shellDir + "/scripts/saves.sh"

    function run(args) { queue = queue.concat([args]); next(); }
    function next() {
        if (proc.running || !queue.length) return;
        const a = queue[0];
        queue = queue.slice(1);
        busy = true;
        proc.command = [script].concat(a);
        proc.running = true;
    }
    function refresh() { run(["list"]); }
    function save(name) {
        const n = String(name || "").trim() || Qt.formatDateTime(new Date(), "dd.MM.yyyy HH:mm");
        const s = snapshot();
        s.name = n;
        s.created = new Date().toISOString();
        run(["save", n, JSON.stringify(s, null, 1)]);
        run(["list"]);
    }
    function remove(file) { run(["delete", file]); run(["list"]); }
    function syncNow() { run(["sync"]); }

    Process {
        id: proc
        stdout: StdioCollector {
            onStreamFinished: {
                const t = text.trim();
                if (t.startsWith("[")) { try { st.saves = JSON.parse(t); } catch (e) { console.warn("saves.sh list unlesbar:", e); } }
            }
        }
        onExited: { st.busy = false; st.next(); }
    }
    // Abgleich mit GitHub laeuft im Hintergrund weiter; er meldet sich ueber diese Datei
    FileView {
        id: syncFile
        path: (Quickshell.env("XDG_DATA_HOME") || st.home + "/.local/share") + "/a-shell/saves-sync.json"
        watchChanges: true; onFileChanged: reload(); printErrors: false
        onLoaded: { try { st.sync = JSON.parse(text()); } catch (e) {} }
    }
}
