import QtQuick
import Quickshell
import Quickshell.Io
import "format.js" as F

// File manager of the A-Shell. Glass like the notch (colors from theme-colors.json
// via Stil), Hyprland blurs behind it. All file work is done by dateien.py.
Item {
    id: app

    signal schliessenGewuenscht()

    // start folder of this window (shell.qml); empty = DATEIEN_PFAD or home
    property string start: ""

    // ---- Selection mode (file portal) --------------------------------------
    // "" = normaler Dateimanager. Sonst "datei" | "dateien" | "ordner" |
    // "speichern": then the same window runs as a selection dialog
    // (wahl.qml, scripts/dateiwahl.py). Exactly one thing changes here -
    // a double click on a file no longer starts it, but returns
    // it. Everything else (tabs, sidebar, search, rename)
    // stays as it is.
    property string wahl: ""
    signal gewaehlt(var pfade)
    signal abgebrochen()

    // suggestion for the file name when saving
    property string wahlName: ""

    // the dialog's file filter: [{ name: "Bilder", muster: ["*.png", "*.jpg"] }].
    // The first entry is active at the start; an empty "muster" means everything.
    property var wahlFilter: []
    property int wahlFilterNr: 0
    readonly property var wahlMuster: {
        const f = wahlFilter[wahlFilterNr];
        return f && f.muster ? f.muster : [];
    }

    // "*.tar.gz" -> /^.*\.tar\.gz$/i . Einmal je Filterwechsel gebaut,
    // not per file.
    readonly property var wahlRegex: wahlMuster.map(m => new RegExp(
        "^" + m.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", "i"))

    function passtZumFilter(name) {
        if (wahlRegex.length === 0) return true;
        for (let i = 0; i < wahlRegex.length; i++)
            if (wahlRegex[i].test(name)) return true;
        return false;
    }

    // What the button returns - depending on the kind of dialog.
    function wahlBestaetigen() {
        if (wahl === "ordner") {
            const ord = auswahl.filter(e => e.d);
            gewaehlt([ord.length === 1 ? ord[0].p : pfad]);
        } else if (wahl === "speichern") {
            const nm = wahlName.trim();
            if (nm !== "") gewaehlt([pfad + (pfad.endsWith("/") ? "" : "/") + nm]);
        } else {
            const d = auswahl.filter(e => !e.d);
            if (d.length) gewaehlt(wahl === "dateien" ? d.map(e => e.p) : [d[0].p]);
        }
    }

    readonly property bool wahlBereit: wahl === "ordner"
        || (wahl === "speichern" ? wahlName.trim() !== "" : auswahl.some(e => !e.d))

    readonly property string home: Quickshell.env("HOME")
    readonly property string zustandDatei: home + "/.local/state/quickshell/dateien.json"

    // ---- Settings (dateien.json) ------------------------------------------
    property string modus: "liste"
    property bool versteckt: false
    property bool vorschauAn: true
    property string sortierung: "name"
    property bool absteigend: false
    property real zoom: 1
    property var lesezeichen: []
    property var server: []         // remembered server addresses (sftp://…), without password
    property bool geladen: false

    function speichern() {
        if (!geladen) return;
        zustand.setText(JSON.stringify({
            modus: modus, versteckt: versteckt, vorschau: vorschauAn,
            sortierung: sortierung, absteigend: absteigend, zoom: zoom,
            lesezeichen: lesezeichen, server: server
        }, null, 2));
    }
    onModusChanged: speichern()
    onVerstecktChanged: { speichern(); if (sucht) suchen(suchText); }
    onVorschauAnChanged: speichern()
    onSortierungChanged: speichern()
    onAbsteigendChanged: speichern()
    onZoomChanged: speichern()
    onLesezeichenChanged: speichern()
    onServerChanged: { speichern(); orteLaden(); }

    FileView {
        id: zustand
        path: app.zustandDatei
        printErrors: false
        onLoaded: {
            try {
                const z = JSON.parse(text());
                app.modus = z.modus || "liste";
                app.versteckt = !!z.versteckt;
                app.vorschauAn = z.vorschau !== false;
                app.sortierung = z.sortierung || "name";
                app.absteigend = !!z.absteigend;
                app.zoom = z.zoom || 1;
                app.lesezeichen = z.lesezeichen || [];
                app.server = z.server || [];
            } catch (e) {}
            app.geladen = true;
        }
        onLoadFailed: app.geladen = true
    }

    // ---- Tabs and history -------------------------------------------------------
    // every tab: { pfad, zurueck: [], vor: [] }
    property var tabs: [{ pfad: home, zurueck: [], vor: [] }]
    property int tabNr: 0
    readonly property var tab: tabs[tabNr]
    readonly property string pfad: tab.pfad

    function tabsNeu(f) {
        const t = tabs.slice();
        f(t);
        tabs = t;
    }
    function gehe(ziel, ohneVerlauf) {
        if (!ziel || ziel === pfad) { if (ziel === pfad) laden(); return; }
        tabsNeu(t => {
            const alt = t[tabNr];
            t[tabNr] = {
                pfad: ziel,
                zurueck: ohneVerlauf ? alt.zurueck : alt.zurueck.concat([alt.pfad]).slice(-50),
                vor: ohneVerlauf ? alt.vor : []
            };
        });
    }
    function zurueck() {
        if (!tab.zurueck.length) return;
        const vorher = pfad;
        tabsNeu(t => {
            const a = t[tabNr];
            t[tabNr] = { pfad: a.zurueck[a.zurueck.length - 1], zurueck: a.zurueck.slice(0, -1), vor: a.vor.concat([a.pfad]) };
        });
        markiereNachLaden = [vorher];
    }
    function vor() {
        if (!tab.vor.length) return;
        tabsNeu(t => {
            const a = t[tabNr];
            t[tabNr] = { pfad: a.vor[a.vor.length - 1], zurueck: a.zurueck.concat([a.pfad]), vor: a.vor.slice(0, -1) };
        });
    }
    function hoch() {
        if (pfad === "/" || pfad === "papierkorb://") return;
        if (tresorHier && pfad === tresorHier.inhalt) {
            const q = tresorHier.quelle;
            gehe(q.substring(0, q.lastIndexOf("/")) || "/");
            markiereNachLaden = [q];
            return;
        }
        const vorher = pfad;
        gehe(pfad.substring(0, pfad.lastIndexOf("/")) || "/");
        markiereNachLaden = [vorher];
    }
    function neuerTab(ziel) {
        tabsNeu(t => t.push({ pfad: ziel || pfad, zurueck: [], vor: [] }));
        tabNr = tabs.length - 1;
    }
    function tabSchliessen(i) {
        if (tabs.length === 1) { schliessenGewuenscht(); return; }
        tabsNeu(t => t.splice(i, 1));
        if (tabNr >= tabs.length) tabNr = tabs.length - 1;
        else if (i < tabNr) tabNr--;
    }

    // target from outside (scripts/dateien.sh): folder, file or file:// URL.
    // A file opens its folder and selects it.
    function zielOeffnen(ziel) {
        ziel = (ziel || "").trim();
        if (ziel.startsWith("file://")) ziel = decodeURIComponent(ziel.slice(7));
        if (ziel.startsWith("~")) ziel = home + ziel.slice(1);
        if (!ziel.startsWith("/")) ziel = home;
        if (ziel.length > 1) ziel = ziel.replace(/\/+$/, "");
        backend.rufen("eigenschaften", { pfad: ziel }, a => {
            let ordner = ziel;
            if (!a.ok) ordner = home;
            else if (!a.ordner) {
                ordner = ziel.substring(0, ziel.lastIndexOf("/")) || "/";
                markiereNachLaden = [ziel];
            }
            gehe(ordner, true);
        });
    }

    // ---- Ordnerinhalt -----------------------------------------------------------
    property var roh: []
    property var platz: ({ frei: 0, gesamt: 0 })
    property string fehler: ""
    property bool laedt: false
    property var markiereNachLaden: []

    readonly property bool imKorb: pfad === "papierkorb://"
    readonly property bool sucht: suchText !== ""
    property string suchText: ""
    property var treffer: []
    property int suchNr: 0
    property bool suchLaeuft: false

    readonly property var eintraege: {
        const quelle = sucht ? treffer : roh;
        const sichtbar = versteckt ? quelle.slice() : quelle.filter(e => !e.h);
        // The selection dialog's file filter only applies to files -
        // folders must stay enterable.
        const liste = wahlRegex.length === 0
            ? sichtbar
            : sichtbar.filter(e => e.d || passtZumFilter(e.n));
        const richtung = absteigend ? -1 : 1;
        const vgl = (a, b) => a.n.localeCompare(b.n, undefined, { numeric: true, sensitivity: "base" });
        liste.sort((a, b) => {
            if (a.d !== b.d) return a.d ? -1 : 1;           // folders always on top
            let r = 0;
            if (sortierung === "groesse") r = a.s - b.s;
            else if (sortierung === "datum") r = imKorb ? (a.geloescht || "").localeCompare(b.geloescht || "") : a.m - b.m;
            else if (sortierung === "typ") r = (a.t || "").localeCompare(b.t || "");
            return (r || vgl(a, b)) * richtung;
        });
        return liste;
    }

    onPfadChanged: {
        if (suchText) { kopf.suchtext = ""; suchText = ""; }
        laden();
    }
    Component.onCompleted: {
        const ziel = start || Quickshell.env("DATEIEN_PFAD") || Stil.e["dateien.start"] || "";
        if (ziel) zielOeffnen(ziel);
        else laden();
        orteLaden();
        ansicht.forceActiveFocus();
    }

    function laden() {
        laedt = true;
        const fuer = pfad;
        backend.rufen("liste", { pfad: fuer }, a => {
            if (fuer !== app.pfad) return;
            laedt = false;
            if (!a.ok) {
                fehler = a.fehler;
                roh = [];
                return;
            }
            fehler = "";
            roh = a.eintraege;
            platz = a.platz;
            tresore = a.tresore;
            gesperrterTresor = a.tresor && !tresorOffen(fuer) ? fuer : "";
            if (a.tresor) tresorBetreten(fuer);
            if (markiereNachLaden.length) {
                ansicht.nurPfade(markiereNachLaden);
                markiereNachLaden = [];
            }
        });
        backend.rufen("beobachten", { pfade: [fuer] });
    }
    Timer { id: neuLaden; interval: 150; onTriggered: app.laden() }

    function suchen(text) {
        suchText = text;
        treffer = [];
        suchNr++;
        suchLaeuft = text !== "";
        if (imKorb) {
            // in the trash only filter
            treffer = roh.filter(e => e.n.toLowerCase().includes(text.toLowerCase()));
            suchLaeuft = false;
            return;
        }
        backend.rufen("suchen", { nr: suchNr, pfad: pfad, text: text, versteckt: versteckt });
    }

    // ---- Orte, Laufwerke ---------------------------------------------------------
    property var orte: []
    property var laufwerke: []
    property var geraete: []        // Handys, Kameras, Server (geraete.py, Ereignis "geraete")
    property int korbAnzahl: 0

    function orteLaden() {
        backend.rufen("orte", { server: server }, a => {
            if (!a.ok) return;
            orte = a.orte;
            laufwerke = a.laufwerke;
            geraete = a.geraete;
            korbAnzahl = a.korb;
        });
    }
    Timer { interval: 5000; running: true; repeat: true; onTriggered: app.orteLaden() }

    function einhaengen(lw) {
        melden("Mounting " + lw.name + " …");
        backend.rufen("einhaengen", { obj: lw.obj }, a => {
            if (!a.ok) return fehlerMelden(a.fehler);
            melden(lw.name + " mounted");
            orteLaden();
            gehe(a.pfad);
        });
    }
    function aushaengen(lw) {
        if (pfad.startsWith(lw.pfad)) gehe(home);
        backend.rufen("aushaengen", { obj: lw.obj }, a => {
            if (!a.ok) return fehlerMelden(a.fehler);
            melden(lw.name + " can be removed");
            orteLaden();
        });
    }

    // ---- Geraete & Netzwerk ---------------------------------------------------------
    function geraetOeffnen(g, neuerTabGewuenscht) {
        if (g.pfad) return neuerTabGewuenscht ? neuerTab(g.pfad) : gehe(g.pfad);
        melden("Verbinde " + g.name + " …");
        backend.rufen("geraet_ein", { uri: g.uri }, a => {
            if (!a.ok) return fehlerMelden(g.name + ": " + a.fehler);
            if (a.anmelden) return verbindenDialog.zeigenFuer(g.uri, a.anmelden);
            melden(g.name + " verbunden");
            if (neuerTabGewuenscht) neuerTab(a.pfad); else gehe(a.pfad);
        });
    }
    function geraetAushaengen(g) {
        if (g.pfad && (pfad === g.pfad || pfad.startsWith(g.pfad + "/"))) gehe(home);
        backend.rufen("geraet_aus", { uri: g.uri }, a => {
            if (!a.ok) return fehlerMelden(a.fehler);
            melden(g.name + (g.art === "server" ? " getrennt" : " can be removed"));
        });
    }
    function serverMerken(uri) {
        if (!server.includes(uri)) server = server.concat([uri]);
    }
    function geraetMenue(g, x, y) {
        const m = [
            { text: g.pfad ? "Open" : "Verbinden", symbol: "\uf07c", aktion: () => geraetOeffnen(g) },
            { text: "Open in a new tab", symbol: "\uf24d", aktion: () => geraetOeffnen(g, true) }
        ];
        if (g.pfad && g.uri) m.push({ text: g.art === "server" ? "Trennen" : "Unmount", symbol: "\uf052", aktion: () => geraetAushaengen(g) });
        if (g.art === "server") {
            m.push({ text: "Anders anmelden …", symbol: "\uf084", aktion: () => verbindenDialog.zeigenFuer(g.uri, "") });
            if (g.gemerkt) m.push({ text: "Vergessen", symbol: "\uf1f8", aktion: () => server = server.filter(u => u !== g.uri) });
        }
        menue.zeigen(x, y, m);
    }

    function lesezeichenUmschalten(p) {
        const i = lesezeichen.indexOf(p);
        if (i >= 0) lesezeichen = lesezeichen.filter(x => x !== p);
        else lesezeichen = lesezeichen.concat([p]);
    }

    // ---- Meldungen (Statusleiste) ------------------------------------------------
    property string meldung: ""
    property bool meldungFehler: false
    Timer { id: meldungAus; interval: 4500; onTriggered: app.meldung = "" }
    function melden(t) { meldung = t; meldungFehler = false; meldungAus.restart(); }
    function fehlerMelden(t) { meldung = t; meldungFehler = true; meldungAus.restart(); }
    function fehlerListe(liste) { if (liste && liste.length) fehlerMelden(liste.join(" · ")); }

    // ---- Auswahl -------------------------------------------------------------------
    readonly property var auswahl: { ansicht.rev; return ansicht.ausgewaehlt(); }
    readonly property var einer: auswahl.length === 1 ? auswahl[0] : null
    function pfade() { return auswahl.map(e => e.p); }

    // preview data for the right column
    property string vorschauText: ""
    property var ordnerInfo: null
    property int groesseNr: 0
    onEinerChanged: vorschauFuellen.restart()
    Timer {
        id: vorschauFuellen
        interval: 120
        onTriggered: {
            app.vorschauText = "";
            app.ordnerInfo = null;
            const e = app.einer;
            if (!e || !app.vorschauAn) return;
            if (e.d) {
                app.groesseNr++;
                backend.rufen("groesse", { nr: app.groesseNr, pfade: [e.p] });
            } else if (e.s < 2000000 && /^text\/|json|javascript|x-shellscript|xml|x-desktop|toml|yaml/.test(e.t)) {
                const fuer = e.p;
                backend.rufen("vorschau", { pfad: fuer }, a => {
                    if (app.einer && app.einer.p === fuer && a.ok) app.vorschauText = a.text;
                });
            }
        }
    }

    // ---- Auftraege (kopieren, verschieben, packen) -------------------------------
    property var auftraege: ({})
    property int auftragNr: 0
    readonly property var auftragListe: Object.values(auftraege)

    function auftrag(art, quellen, ziel, rueck) {
        const nr = ++auftragNr;
        const a = Object.assign({}, auftraege);
        a[nr] = { nr: nr, art: art, fertig: 0, gesamt: 0, datei: "", quellen: quellen, ziel: ziel, rueck: rueck !== false };
        auftraege = a;
        backend.rufen(art, { auftrag: nr, quellen: quellen, ziel: ziel }, antwort => {
            if (antwort.ok && !antwort.gesperrt) return;
            // not started at all (locked vault as target, no write permissions)
            const rest = Object.assign({}, auftraege);
            delete rest[nr];
            auftraege = rest;
            if (!antwort.ok) return fehlerMelden(antwort.fehler);
            const kopie = art === "kopieren";
            alsAdminAnbieten(anzahlText(quellen) + (kopie ? " kopieren" : " verschieben") + " – there are no write permissions for that.",
                kopie ? "Als Admin kopieren" : "Als Admin verschieben",
                art + "_admin", { quellen: quellen, ziel: ziel }, a => {
                    melden((kopie ? "Kopiert: " : "Verschoben: ") + (a.neu.length === 1 ? a.neu[0].split("/").pop() : a.neu.length + " Elemente"));
                    if (ziel === pfad) markiereNachLaden = a.neu;
                    laden();
                });
        });
    }

    // folder belongs to root (/etc, /usr, other people's sticks): ask, then send the
    // command as *_admin - pkexec asks for the password
    function alsAdminAnbieten(text, knopf, befehl, daten, fertig) {
        frage.zeigenMit("Keine Schreibrechte", text + " Mit Administrator-Rechten weitermachen?", knopf, () => {
            backend.rufen(befehl, daten, a => {
                if (!a.ok) return fehlerMelden(a.fehler);
                fertig(a);
            });
        });
    }

    Connections {
        target: backend
        function onEreignis(e) {
            if (e.ev === "geaendert") {
                if (e.pfad === app.pfad) neuLaden.restart();
            } else if (e.ev === "geraete") {
                app.geraete = e.liste;
            } else if (e.ev === "fortschritt") {
                const a = Object.assign({}, app.auftraege);
                if (a[e.auftrag]) {
                    a[e.auftrag] = Object.assign({}, a[e.auftrag], { fertig: e.fertig, gesamt: e.gesamt, datei: e.datei });
                    app.auftraege = a;
                }
            } else if (e.ev === "fertig") {
                const a = Object.assign({}, app.auftraege);
                const x = a[e.auftrag];
                delete a[e.auftrag];
                app.auftraege = a;
                app.fehlerListe(e.fehler);
                app.kanteGeschafft = !e.fehler.length;
                if (x && e.neu.length) {
                    if (x.rueck && (e.art === "kopieren" || e.art === "verschieben"))
                        app.merken({ art: e.art, neu: e.neu, quellen: x.quellen });
                    if (!e.fehler.length)
                        app.melden((e.art === "kopieren" ? "Kopiert: " : e.art === "packen" ? "Gepackt: " : "Verschoben: ")
                                   + (e.neu.length === 1 ? e.neu[0].split("/").pop() : e.neu.length + " Elemente"));
                }
                // select the new item in the target folder
                if (e.neu.length && e.neu[0].substring(0, e.neu[0].lastIndexOf("/")) === app.pfad)
                    app.markiereNachLaden = e.neu;
                app.laden();
            } else if (e.ev === "treffer") {
                if (e.suche === app.suchNr) app.treffer = app.treffer.concat(e.eintraege);
            } else if (e.ev === "suche-fertig") {
                if (e.suche === app.suchNr) app.suchLaeuft = false;
            } else if (e.ev === "groesse") {
                if (e.nr === app.groesseNr) app.ordnerInfo = e;
                if (e.nr === eigenschaften.groesseNr) eigenschaften.info = e;
            }
        }
    }

    // ---- Live edge: progress of all jobs for the island edge -------------
    // (Vorgaenge.qml of the main shell reads the file; timestamp = sign of life)
    property bool kanteGeschafft: false
    FileView {
        id: kante
        path: (Quickshell.env("XDG_RUNTIME_DIR") || "/tmp") + "/a-shell-kante-dateien"
        printErrors: false
    }
    Timer {
        interval: 500
        repeat: true
        triggeredOnStart: true
        running: app.auftragListe.length > 0
        onRunningChanged: if (!running) kante.setText(app.kanteGeschafft ? "fertig\n" : "\n")
        onTriggered: {
            let fertig = 0, gesamt = 0;
            for (const a of app.auftragListe) { fertig += a.fertig; gesamt += a.gesamt; }
            kante.setText((gesamt > 0 ? (fertig / gesamt).toFixed(3) : "0") + " " + Math.floor(Date.now() / 1000) + "\n");
        }
    }

    // ---- Rueckgaengig ----------------------------------------------------------------
    property var verlauf: []
    function merken(schritt) { verlauf = verlauf.concat([schritt]).slice(-30); }
    function rueckgaengig() {
        if (!verlauf.length) return melden("Nothing to undo");
        const s = verlauf[verlauf.length - 1];
        verlauf = verlauf.slice(0, -1);
        if (s.art === "umbenennen") {
            backend.rufen("umbenennen", { pfad: s.neu, name: s.alt.split("/").pop() }, a => {
                if (!a.ok) return fehlerMelden(a.fehler);
                melden("Rename undone");
            });
        } else if (s.art === "wegwerfen") {
            backend.rufen("wiederherstellen", { pfade: s.korb }, a => {
                if (!a.ok) return fehlerMelden(a.fehler);
                melden("Wiederhergestellt");
                orteLaden();
            });
        } else if (s.art === "kopieren" || s.art === "neu") {
            backend.rufen("wegwerfen", { pfade: s.neu }, a => {
                fehlerListe(a.fehler);
                melden("Copy moved to the trash");
                orteLaden();
            });
        } else if (s.art === "verschieben") {
            // every item back into its old folder
            const gruppen = {};
            s.neu.forEach((p, i) => {
                const alt = s.quellen[i] || "";
                const ordner = alt.substring(0, alt.lastIndexOf("/")) || "/";
                (gruppen[ordner] = gruppen[ordner] || []).push(p);
            });
            for (const ordner in gruppen) auftrag("verschieben", gruppen[ordner], ordner, false);
        }
    }

    // ---- Dateiaktionen ---------------------------------------------------------------
    property var ablage: ({ art: "", pfade: [] })

    function oeffnen(e) {
        if (!e) return;
        if (e.d && e.tr && !imKorb && !e.neuerTab) {
            tresorBetreten(e.p);
        } else if (e.d && !imKorb) {
            if (e.neuerTab) neuerTab(e.p);
            else gehe(e.p);
        } else if (wahl !== "" && !imKorb) {
            gewaehlt([e.p]);
        } else if (imKorb) {
            eigenschaftenZeigen(e);
        } else if (F.istArchiv(e) && !/java-archive/.test(e.t)) {
            entpacken(e);
        } else {
            backend.rufen("open", { pfad: e.p }, a => { if (!a.ok) oeffnenMitZeigen(e); });
        }
    }
    function auswahlOeffnen() {
        if (auswahl.length === 1) return oeffnen(auswahl[0]);
        for (const e of auswahl.filter(x => !x.d)) backend.rufen("open", { pfad: e.p });
    }
    // own program (~/Programme/Entpacker): opens in the notch
    function entpacken(e) {
        Quickshell.execDetached([home + "/Programme/Entpacker/start.sh", e.p]);
    }
    function terminal(ziel) {
        backend.rufen("terminal", { pfad: ziel || pfad }, a => { if (!a.ok) fehlerMelden(a.fehler); });
    }

    function kopieren(ausschneiden) {
        if (!auswahl.length || imKorb) return;
        ablage = { art: ausschneiden ? "verschieben" : "kopieren", pfade: pfade() };
        Quickshell.clipboardText = ablage.pfade.join("\n");
        melden((ausschneiden ? "Ausgeschnitten: " : "Kopiert: ") + (auswahl.length === 1 ? auswahl[0].n : auswahl.length + " Elemente"));
    }
    function einfuegen(ziel) {
        ziel = ziel || pfad;
        if (imKorb || sucht && !ziel) return;
        let a = ablage;
        // nothing copied internally: paths/URLs from the system clipboard
        if (!a.pfade.length) {
            const zeilen = (Quickshell.clipboardText || "").split(/\r?\n/).map(z => z.trim()).filter(z => z)
                .map(z => z.startsWith("file://") ? decodeURIComponent(z.slice(7)) : z);
            if (zeilen.length && zeilen.every(z => z.startsWith("/")))
                a = { art: "kopieren", pfade: zeilen };
        }
        if (!a.pfade.length) return melden("Clipboard is empty");
        auftrag(a.art, a.pfade, ziel);
        if (a.art === "verschieben") ablage = { art: "", pfade: [] };
    }
    function abgelegt(urls, ziel, kopierenErzwungen) {
        const quellen = urls.map(u => decodeURIComponent(String(u).replace(/^file:\/\//, ""))).filter(p => p.startsWith("/"));
        if (!quellen.length) return;
        // same drive -> move, otherwise copy (as usual); Ctrl forces copy
        const gleichesZiel = quellen.every(q => q.substring(0, q.lastIndexOf("/")) === ziel);
        if (gleichesZiel) return;
        const verschieben = !kopierenErzwungen && laufwerkVon(quellen[0]) === laufwerkVon(ziel);
        auftrag(verschieben ? "verschieben" : "kopieren", quellen, ziel);
    }
    function laufwerkVon(p) {
        let best = "/";
        for (const lw of laufwerke.concat(geraete))
            if (lw.pfad && (p === lw.pfad || p.startsWith(lw.pfad + "/")) && lw.pfad.length > best.length) best = lw.pfad;
        return best;
    }

    function wegwerfen() {
        if (!auswahl.length) return;
        if (imKorb) return loeschenFragen();
        const liste = pfade();
        backend.rufen("wegwerfen", { pfade: liste }, a => {
            if (!a.ok) return fehlerMelden(a.fehler);
            fehlerListe(a.fehler);
            if (a.korb.length) {
                merken({ art: "wegwerfen", korb: a.korb });
                melden((a.korb.length === 1 ? liste[0].split("/").pop() : a.korb.length + " Elemente") + " in the trash (Ctrl+Z brings it back)");
            }
            orteLaden();
            laden();
            if (a.ohneKorb.length)
                frage.zeigenMit("No trash on this drive",
                    anzahlText(a.ohneKorb) + " can only be deleted permanently here.",
                    "Delete permanently", () => endgueltig(a.ohneKorb, a.gesperrt));
            else if (a.gesperrt.length)
                adminFragen(a.gesperrt);
        });
    }
    function anzahlText(liste) {
        return liste.length === 1 ? "„" + liste[0].split("/").pop() + "“" : liste.length + " Elemente";
    }
    function endgueltig(liste, danachAdmin) {
        backend.rufen("loeschen", { pfade: liste }, a => {
            if (!a.ok) return fehlerMelden(a.fehler);
            fehlerListe(a.fehler);
            orteLaden();
            laden();
            const gesperrt = a.gesperrt.concat(danachAdmin || []);
            if (gesperrt.length) adminFragen(gesperrt);
        });
    }
    // folder belongs to someone else (e.g. root on the Batocera stick)
    function adminFragen(liste) {
        alsAdminAnbieten(anzahlText(liste) + " belongs to another user and can only be deleted permanently.",
            "Delete as admin", "loeschen_admin", { pfade: liste }, a => {
                melden(anzahlText(liste) + " deleted");
                orteLaden();
                laden();
            });
    }
    function loeschenFragen() {
        if (!auswahl.length) return;
        frage.zeigenMit("Delete permanently?",
            auswahl.length === 1 ? "„" + auswahl[0].n + "” will be deleted permanently." : auswahl.length + " items will be deleted permanently.",
            "Delete", () => endgueltig(pfade()));
    }
    function korbLeeren() {
        frage.zeigenMit("Papierkorb leeren?", "Alle " + korbAnzahl + " items will be deleted permanently.", "Leeren", () => {
            backend.rufen("leeren", {}, a => {
                if (!a.ok) return fehlerMelden(a.fehler);
                melden("Papierkorb geleert");
                orteLaden();
                if (imKorb) laden();
            });
        });
    }
    function wiederherstellen() {
        backend.rufen("wiederherstellen", { pfade: pfade() }, a => {
            if (!a.ok) return fehlerMelden(a.fehler);
            melden("Wiederhergestellt: " + a.pfade.length);
            orteLaden();
            laden();
        });
    }

    function pfadKopieren() {
        const liste = auswahl.length ? pfade() : [pfad];
        Quickshell.clipboardText = liste.join("\n");
        melden("Pfad kopiert");
    }

    // ---- Tresore (tresor.py) -------------------------------------------------------
    // A vault lies encrypted in its folder; when unlocked the
    // content is in memory ("inhalt") and is shown there.
    property var tresore: []                // offene: [{ quelle, inhalt, name }]
    property string gesperrterTresor: ""    // vault currently shown, still locked
    readonly property var tresorHier: {
        for (const t of tresore)
            if (pfad === t.inhalt || pfad.startsWith(t.inhalt + "/")) return t;
        return null;
    }
    function tresorOffen(quelle) {
        return tresore.find(t => t.quelle === quelle) || null;
    }
    function tresorBetreten(quelle) {
        const t = tresorOffen(quelle);
        if (!t) return tresorDialog.zeigenFuer("auf", quelle);
        // if you are in the (seemingly empty) vault folder, the content replaces it in the history
        gehe(t.inhalt, pfad === quelle);
    }
    function tresorSperren(quelle, trotzdem) {
        const warDrin = tresorHier !== null && tresorHier.quelle === quelle;
        backend.rufen("tresor_zu", { ordner: quelle, trotzdem: trotzdem === true }, a => {
            if (!a.ok) return fehlerMelden(a.fehler);
            if (a.belegt.length)
                return frage.zeigenMit("Vault is still in use",
                    "Open in: " + a.belegt.join(", ") + ". Whatever is not saved there is lost when locking.",
                    "Trotzdem sperren", () => tresorSperren(quelle, true));
            tresore = a.tresore;
            melden("Tresor „" + quelle.split("/").pop() + "“ gesperrt");
            if (warDrin) {
                gehe(quelle.substring(0, quelle.lastIndexOf("/")) || "/");
                markiereNachLaden = [quelle];
            } else {
                laden();
            }
        });
    }

    // ---- Kontextmenues -------------------------------------------------------------
    function kontextMenue(x, y, aufEintrag) {
        const s = auswahl;
        const e = s.length === 1 ? s[0] : null;
        const m = [];
        if (imKorb) {
            if (s.length) {
                m.push({ text: "Wiederherstellen", symbol: "", aktion: wiederherstellen });
                m.push({ text: "Delete permanently", symbol: "", taste: "Entf", aktion: loeschenFragen });
                m.push({ trenner: true });
            }
            m.push({ text: "Papierkorb leeren", symbol: "", gesperrt: korbAnzahl === 0, aktion: korbLeeren });
        } else if (aufEintrag && s.length) {
            m.push({ text: "Open", symbol: "", taste: "Enter", aktion: auswahlOeffnen });
            if (e && e.d && !e.tr) m.push({ text: "Open in a new tab", symbol: "", aktion: () => neuerTab(e.p) });
            if (e && e.tr && tresorOffen(e.p)) m.push({ text: "Tresor sperren", symbol: "\uf023", aktion: () => tresorSperren(e.p) });
            if (e && e.tr) m.push({ text: "Change password …", symbol: "\uf084", aktion: () => tresorDialog.zeigenFuer("passwort", e.p) });
            if (e && !e.d) m.push({ text: "Open with …", symbol: "", aktion: () => oeffnenMitZeigen(e) });
            if (e && !e.d && !e.w) m.push({ text: "Als Admin bearbeiten", symbol: "\uf084", aktion: () => backend.rufen("bearbeiten_admin", { pfad: e.p }, a => { if (!a.ok) fehlerMelden(a.fehler); }) });
            if (e && F.istArchiv(e)) m.push({ text: "Entpacken …", symbol: "", aktion: () => entpacken(e) });
            m.push({ trenner: true });
            m.push({ text: "Ausschneiden", symbol: "", taste: "Strg+X", aktion: () => kopieren(true) });
            m.push({ text: "Kopieren", symbol: "", taste: "Strg+C", aktion: () => kopieren(false) });
            if (e && e.d) m.push({ text: "Paste into it", symbol: "", gesperrt: !ablage.pfade.length, aktion: () => einfuegen(e.p) });
            m.push({ text: "Pfad kopieren", symbol: "", taste: "Strg+Umschalt+C", aktion: pfadKopieren });
            m.push({ trenner: true });
            m.push({ text: "Umbenennen", symbol: "", taste: "F2", gesperrt: !e, aktion: umbenennenZeigen });
            m.push({ text: "Packen …", symbol: "", aktion: packenZeigen });
            if (e && e.d) m.push({ text: lesezeichen.includes(e.p) ? "Lesezeichen entfernen" : "Als Lesezeichen", symbol: "", aktion: () => lesezeichenUmschalten(e.p) });
            if (e && e.d) m.push({ text: "Terminal here", symbol: "", aktion: () => terminal(e.p) });
            m.push({ trenner: true });
            m.push({ text: "Move to trash", symbol: "", taste: "Entf", aktion: wegwerfen });
            m.push({ text: "Delete permanently", symbol: "", taste: "Umschalt+Entf", aktion: loeschenFragen });
            m.push({ trenner: true });
            m.push({ text: "Eigenschaften", symbol: "", taste: "Alt+Enter", gesperrt: !e, aktion: () => eigenschaftenZeigen(e) });
        } else {
            m.push({ text: "New folder", symbol: "", taste: "Strg+Umschalt+N", gesperrt: sucht, aktion: () => neuZeigen(true) });
            m.push({ text: "New file", symbol: "", gesperrt: sucht, aktion: () => neuZeigen(false) });
            m.push({ text: "Neuer Tresor …", symbol: "\uf023", gesperrt: sucht, aktion: () => tresorDialog.zeigenFuer("neu", pfad) });
            m.push({ text: "Paste", symbol: "", taste: "Strg+V", gesperrt: sucht, aktion: () => einfuegen() });
            if (tresorHier) m.push({ text: "Tresor sperren", symbol: "\uf023", aktion: () => tresorSperren(tresorHier.quelle) });
            m.push({ text: "Select all", symbol: "", taste: "Strg+A", aktion: ansicht.alle });
            m.push({ trenner: true });
            m.push({ text: "Terminal here", symbol: "", taste: "F4", aktion: () => terminal() });
            m.push({ text: lesezeichen.includes(pfad) ? "Lesezeichen entfernen" : "Als Lesezeichen", symbol: "", taste: "Strg+D", aktion: () => lesezeichenUmschalten(pfad) });
            m.push({ text: versteckt ? "Versteckte ausblenden" : "Versteckte zeigen", symbol: "", taste: "Strg+H", aktion: () => versteckt = !versteckt });
            m.push({ trenner: true });
            m.push({ text: "Eigenschaften", symbol: "", aktion: () => eigenschaftenZeigen({ p: pfad, n: pfad.split("/").pop() || "/", d: true }) });
        }
        menue.zeigen(x, y, m);
    }

    function mehrMenue(x, y) {
        menue.zeigen(x, y, [
            { text: "Neuer Tab", symbol: "", taste: "Strg+T", aktion: () => neuerTab() },
            { text: "New folder", symbol: "", taste: "Strg+Umschalt+N", gesperrt: imKorb, aktion: () => neuZeigen(true) },
            { text: "New file", symbol: "", gesperrt: imKorb, aktion: () => neuZeigen(false) },
            { text: "Neuer Tresor …", symbol: "\uf023", gesperrt: imKorb, aktion: () => tresorDialog.zeigenFuer("neu", pfad) },
            { trenner: true },
            { text: "Larger", symbol: "", taste: "Strg++", aktion: () => zoomen(1) },
            { text: "Kleiner", symbol: "", taste: "Strg+-", aktion: () => zoomen(-1) },
            { trenner: true },
            { text: "Undo", symbol: "", taste: "Strg+Z", gesperrt: !verlauf.length, aktion: rueckgaengig },
            { text: "Papierkorb leeren", symbol: "", gesperrt: korbAnzahl === 0, aktion: korbLeeren },
            { trenner: true },
            { text: "Keyboard shortcuts", symbol: "", taste: "F1", aktion: () => hilfe.zeigen() },
            { text: "Close", symbol: "", taste: "Strg+Q", aktion: () => schliessenGewuenscht() }
        ]);
    }
    function zoomen(d) { zoom = d === 0 ? 1 : Math.max(0.7, Math.min(2, Math.round((zoom + d * 0.15) * 100) / 100)); }

    // ---- Tastatur ---------------------------------------------------------------------
    function taste(event) {
        const k = event.key, m = event.modifiers;
        const strg = m & Qt.ControlModifier, shift = m & Qt.ShiftModifier, alt = m & Qt.AltModifier;
        if (alt && k === Qt.Key_Left) zurueck();
        else if (alt && k === Qt.Key_Right) vor();
        else if ((alt && k === Qt.Key_Up) || k === Qt.Key_Backspace) hoch();
        else if (alt && (k === Qt.Key_Return || k === Qt.Key_Enter)) { if (einer) eigenschaftenZeigen(einer); }
        else if (k === Qt.Key_Return || k === Qt.Key_Enter) { if (gesperrterTresor === pfad) tresorBetreten(pfad); else auswahlOeffnen(); }
        else if (strg && k === Qt.Key_L) kopf.pfadBearbeiten();
        else if (strg && k === Qt.Key_F) kopf.sucheFokus();
        else if (k === Qt.Key_F5 || (strg && k === Qt.Key_R)) { laden(); orteLaden(); }
        else if (strg && shift && k === Qt.Key_C) pfadKopieren();
        else if (strg && k === Qt.Key_C) kopieren(false);
        else if (strg && k === Qt.Key_X) kopieren(true);
        else if (strg && k === Qt.Key_V) einfuegen();
        else if (strg && k === Qt.Key_A) ansicht.alle();
        else if (strg && k === Qt.Key_I) ansicht.umkehren();
        else if (strg && k === Qt.Key_Z) rueckgaengig();
        else if (shift && k === Qt.Key_Delete) loeschenFragen();
        else if (k === Qt.Key_Delete) wegwerfen();
        else if (k === Qt.Key_F2) umbenennenZeigen();
        else if (strg && shift && k === Qt.Key_N) neuZeigen(true);
        else if (strg && k === Qt.Key_H) versteckt = !versteckt;
        else if (strg && k === Qt.Key_1) modus = "liste";
        else if (strg && k === Qt.Key_2) modus = "raster";
        else if (strg && (k === Qt.Key_Plus || k === Qt.Key_Equal)) zoomen(1);
        else if (strg && k === Qt.Key_Minus) zoomen(-1);
        else if (strg && k === Qt.Key_0) zoomen(0);
        else if (k === Qt.Key_F9) vorschauAn = !vorschauAn;
        else if (k === Qt.Key_F4) terminal();
        else if (k === Qt.Key_F1) hilfe.zeigen();
        else if (strg && k === Qt.Key_D) lesezeichenUmschalten(pfad);
        else if (strg && k === Qt.Key_T) neuerTab();
        else if (strg && k === Qt.Key_W) tabSchliessen(tabNr);
        else if (strg && k === Qt.Key_Tab) tabNr = (tabNr + 1) % tabs.length;
        else if (strg && k === Qt.Key_Backtab) tabNr = (tabNr - 1 + tabs.length) % tabs.length;
        else if (strg && k === Qt.Key_Q) schliessenGewuenscht();
        else if (k === Qt.Key_Escape) {
            if (sucht) { kopf.suchtext = ""; suchen(""); }
            else if (wahl !== "" && auswahl.length === 0) abgebrochen();
            else ansicht.keine();
        }
        else if (k === Qt.Key_Menu) kontextMenue(ansicht.width / 2, ansicht.height / 3, auswahl.length > 0);
        else if (ansicht.bewegen(k, m)) {}
        else if (!strg && !alt && event.text.length === 1 && event.text > " ") ansicht.springen(event.text);
        else return;
        event.accepted = true;
    }

    // ==================== Oberflaeche ========================================================
    Backend { id: backend }

    // The glass: same color as the notch, Hyprland blurs and rounds it
    Rectangle {
        anchors.fill: parent
        color: Stil.glass
    }

    // The mouse's side buttons - anywhere in the window, as in every
    // file manager. It accepts ONLY these two buttons, everything else falls
    // through to whatever lies below; that is why it may lie on top.
    MouseArea {
        anchors.fill: parent
        z: 100
        acceptedButtons: Qt.BackButton | Qt.ForwardButton
        onClicked: mouse => {
            if (mouse.button === Qt.BackButton) app.zurueck();
            else app.vor();
        }
    }

    // tabs (only from two on)
    Row {
        id: tabLeiste
        visible: app.tabs.length > 1
        x: 10
        y: visible ? 8 : 0
        height: visible ? 30 : 0
        spacing: 4
        Repeater {
            model: app.tabs
            delegate: Rectangle {
                id: reiter
                required property var modelData
                required property int index
                readonly property bool aktiv: index === app.tabNr
                width: Math.min(220, (app.width - 20) / app.tabs.length - 4)
                height: 30
                radius: Stil.pixel ? 0 : Stil.innerRadius
                color: aktiv || tabAblage.containsDrag ? Stil.sel : rm.containsMouse ? Stil.hover : Stil.trough
                border.width: tabAblage.containsDrag ? 1 : 0
                border.color: Stil.accent
                Symbol {
                    x: 6
                    anchors.verticalCenter: parent.verticalCenter
                    text: reiter.modelData.pfad === "papierkorb://" ? F.ORTE.korb : ""
                    px: 12
                    color: reiter.aktiv ? Stil.accent : Stil.muted
                }
                Schrift {
                    x: 30
                    width: parent.width - 58
                    height: parent.height
                    text: reiter.modelData.pfad === "papierkorb://" ? "Papierkorb"
                        : reiter.modelData.pfad === app.home ? "Home folder"
                        : (reiter.modelData.pfad.split("/").pop() || "/")
                    font.bold: reiter.aktiv
                    px: 12
                }
                MouseArea {
                    id: rm
                    anchors.fill: parent
                    hoverEnabled: true
                    acceptedButtons: Qt.LeftButton | Qt.MiddleButton
                    onClicked: mouse => {
                        if (mouse.button === Qt.MiddleButton) app.tabSchliessen(reiter.index);
                        else app.tabNr = reiter.index;
                        ansicht.forceActiveFocus();
                    }
                }
                Knopf {
                    anchors.right: parent.right
                    anchors.rightMargin: 2
                    anchors.verticalCenter: parent.verticalCenter
                    implicitWidth: 24
                    implicitHeight: 24
                    symbol: ""
                    tip: "Close tab (Ctrl+W)"
                    onGeklickt: app.tabSchliessen(reiter.index)
                }
                // drag files onto the tab: releasing puts them into the
                // tab's folder; hovering briefly switches to the tab,
                // so you can also drop into a subfolder there.
                DropArea {
                    id: tabAblage
                    anchors.fill: parent
                    enabled: reiter.modelData.pfad !== "papierkorb://"
                    onDropped: drop => {
                        if (!drop.hasUrls) return;
                        app.abgelegt(drop.urls, reiter.modelData.pfad, drop.proposedAction === Qt.CopyAction);
                        drop.accept(drop.proposedAction);
                    }
                }
                Timer {
                    interval: 700
                    running: tabAblage.containsDrag && !reiter.aktiv
                    onTriggered: app.tabNr = reiter.index
                }
            }
        }
    }

    Kopfleiste {
        id: kopf
        anchors.top: tabLeiste.bottom
        anchors.topMargin: tabLeiste.visible ? 2 : 4
        width: parent.width
        pfad: app.pfad
        home: app.home
        tresor: app.tresorHier
        zurueckGeht: app.tab.zurueck.length > 0
        vorGeht: app.tab.vor.length > 0
        modus: app.modus
        versteckt: app.versteckt
        vorschau: app.vorschauAn
        onZurueck: app.zurueck()
        onVor: app.vor()
        onHoch: app.hoch()
        onGehe: ziel => { app.gehe(ziel); ansicht.forceActiveFocus(); }
        onSuchen: text => app.suchen(text)
        onModusWahl: m => app.modus = m
        onVersteckteUmschalten: app.versteckt = !app.versteckt
        onVorschauUmschalten: app.vorschauAn = !app.vorschauAn
        onMenue: (x, y) => app.mehrMenue(x, y)
        onAbgelegt: (urls, ziel, k) => app.abgelegt(urls, ziel, k)
    }

    Seitenleiste {
        id: seite
        anchors.top: kopf.bottom
        anchors.bottom: wahlLeiste.top
        x: 0
        width: 214
        pfad: app.pfad
        orte: app.orte
        lesezeichen: app.lesezeichen
        laufwerke: app.laufwerke
        geraete: app.geraete
        korb: app.korbAnzahl
        onGehe: ziel => { app.gehe(ziel); ansicht.forceActiveFocus(); }
        onEinhaengen: lw => app.einhaengen(lw)
        onAushaengen: lw => app.aushaengen(lw)
        onGeraetGeklickt: g => { app.geraetOeffnen(g); ansicht.forceActiveFocus(); }
        onGeraetAuswerfen: g => app.geraetAushaengen(g)
        onGeraetMenue: (g, x, y) => app.geraetMenue(g, x, y + seite.y)
        onVerbinden: verbindenDialog.zeigenFuer("", "")
        onLesezeichenMenue: (ziel, x, y) => menue.zeigen(x, y + seite.y, [
            { text: "Open", symbol: "", aktion: () => app.gehe(ziel) },
            { text: "Open in a new tab", symbol: "", aktion: () => app.neuerTab(ziel) },
            { text: "Lesezeichen entfernen", symbol: "", aktion: () => app.lesezeichenUmschalten(ziel) }
        ])
        onAbgelegt: (urls, ziel, k) => app.abgelegt(urls, ziel, k)
    }

    // well for the content
    Rectangle {
        id: mulde
        anchors.top: kopf.bottom
        anchors.bottom: wahlLeiste.top
        anchors.left: seite.right
        anchors.right: vorschau.visible ? vorschau.left : parent.right
        anchors.rightMargin: vorschau.visible ? 0 : 10
        radius: Stil.pixel ? 0 : Stil.innerRadius
        color: Stil.trough

        // Such-Kopf
        Row {
            id: suchKopf
            visible: app.sucht
            x: 14
            height: visible ? 30 : 0
            spacing: 8
            Symbol { text: ""; px: 12; color: Stil.accent; anchors.verticalCenter: parent.verticalCenter }
            Schrift {
                height: 30
                text: (app.suchLaeuft ? "Suche … " : "") + app.eintraege.length + " results for “" + app.suchText + "“ in "
                      + (app.imKorb ? "Papierkorb" : app.pfad.replace(app.home, "~"))
                color: Stil.muted
                px: 12
            }
        }

        // open vault: hint + lock
        Row {
            id: tresorKopf
            visible: app.tresorHier !== null && !app.sucht
            x: 14
            y: 6
            height: visible ? 30 : 0
            spacing: 8
            Symbol { text: ""; px: 12; color: Stil.accent; anchors.verticalCenter: parent.verticalCenter }
            Schrift {
                height: 30
                text: app.tresorHier ? "Tresor „" + app.tresorHier.name + "” is open – the content is only in memory" : ""
                color: Stil.muted
                px: 12
            }
            Knopf {
                symbol: ""
                text: "Sperren"
                anchors.verticalCenter: parent.verticalCenter
                onGeklickt: app.tresorSperren(app.tresorHier.quelle)
            }
        }

        Ansicht {
            id: ansicht
            anchors.fill: parent
            anchors.topMargin: 4 + suchKopf.height + (tresorKopf.visible ? tresorKopf.height + 6 : 0)
            anchors.bottomMargin: 4
            focus: true
            eintraege: app.eintraege
            modus: app.modus
            art: app.imKorb ? "korb" : app.sucht ? "suche" : "ordner"
            sortierung: app.sortierung
            absteigend: app.absteigend
            ordner: app.pfad
            zoom: app.zoom
            onAktivieren: e => app.oeffnen(e)
            onKontext: (x, y, auf) => { const p = mapToItem(app, x, y); app.kontextMenue(p.x, p.y, auf); }
            onSortieren: nach => {
                if (app.sortierung === nach) app.absteigend = !app.absteigend;
                else { app.sortierung = nach; app.absteigend = nach !== "name" && nach !== "typ"; }
            }
            onAbgelegt: (urls, ziel, k) => app.abgelegt(urls, ziel, k)
            Keys.onPressed: event => app.taste(event)
        }

        Schrift {
            anchors.centerIn: parent
            visible: app.gesperrterTresor !== "" && app.gesperrterTresor === app.pfad && app.fehler === ""
            text: "  Locked vault – Enter to unlock"
            color: Stil.muted
            px: 14
        }

        Schrift {
            anchors.centerIn: parent
            visible: app.fehler !== ""
            text: "  " + app.fehler
            color: Stil.hot
            px: 14
        }
    }

    Vorschau {
        id: vorschau
        visible: app.vorschauAn && app.width > 900
        anchors.top: kopf.bottom
        anchors.bottom: wahlLeiste.top
        anchors.right: parent.right
        width: 250
        eintrag: app.einer
        auswahl: app.auswahl
        text: app.vorschauText
        ordnerInfo: app.ordnerInfo
    }

    // ---- Selection bar (only as a dialog, wahl.qml) ---------------------------
    // sits in the same glass above the status bar; without selection mode it
    // is zero high and so not there.
    Item {
        id: wahlLeiste
        anchors.bottom: status.top
        width: parent.width
        height: app.wahl === "" ? 0 : 48
        visible: height > 0

        Rectangle {
            anchors { left: parent.left; right: parent.right; top: parent.top }
            height: Stil.lineWidth
            color: Stil.line
        }

        Feld {
            id: nameFeld
            visible: app.wahl === "speichern"
            anchors { left: parent.left; leftMargin: 16; verticalCenter: parent.verticalCenter }
            width: Math.max(220, parent.width - filterKnopf.width - 360)
            platzhalter: "Dateiname"
            symbol: "󰈔"
            text: app.wahlName
            onGetippt: app.wahlName = text
            onBestaetigt: app.wahlBestaetigen()
            onAbgebrochen: app.abgebrochen()
        }

        Schrift {
            visible: app.wahl !== "speichern"
            anchors { left: parent.left; leftMargin: 16; verticalCenter: parent.verticalCenter }
            width: parent.width - filterKnopf.width - 300
            px: 12
            color: Stil.muted
            elide: Text.ElideMiddle
            text: app.wahl === "ordner"
                ? "Folder: " + app.pfad
                : app.auswahl.filter(e => !e.d).length
                    ? app.auswahl.filter(e => !e.d).map(e => e.n).join(", ")
                    : "Nothing selected"
        }

        // filters to click through - most dialogs bring one to three.
        Knopf {
            id: filterKnopf
            visible: app.wahlFilter.length > 1
            anchors { right: abbrechen.left; rightMargin: 10; verticalCenter: parent.verticalCenter }
            symbol: "󰈲"
            text: app.wahlFilter.length ? app.wahlFilter[app.wahlFilterNr].name : ""
            tip: "Next file filter"
            onGeklickt: app.wahlFilterNr = (app.wahlFilterNr + 1) % app.wahlFilter.length
        }

        Knopf {
            id: abbrechen
            anchors { right: nehmen.left; rightMargin: 10; verticalCenter: parent.verticalCenter }
            text: "Abbrechen"
            onGeklickt: app.abgebrochen()
        }

        Knopf {
            id: nehmen
            anchors { right: parent.right; rightMargin: 16; verticalCenter: parent.verticalCenter }
            text: app.wahl === "speichern" ? "Speichern" : app.wahl === "ordner" ? "This folder" : "Open"
            primaer: true
            gesperrt: !app.wahlBereit
            onGeklickt: app.wahlBestaetigen()
        }
    }

    // ---- Statusleiste --------------------------------------------------------------------
    Item {
        id: status
        anchors.bottom: parent.bottom
        width: parent.width
        height: 34

        Schrift {
            x: 16
            width: parent.width * 0.5
            height: parent.height
            px: 12
            color: app.meldung && app.meldungFehler ? Stil.hot : Stil.muted
            text: Stil.hinweis ? Stil.hinweis
                : app.meldung ? app.meldung
                : app.auswahl.length
                    ? app.auswahl.length + " von " + app.eintraege.length + " selected"
                      + (app.auswahl.some(e => !e.d) ? " · " + F.groesse(app.auswahl.reduce((a, e) => a + (e.d ? 0 : e.s), 0)) : "")
                : app.eintraege.length + (app.eintraege.length === 1 ? " Element" : " Elemente")
                  + (app.ablage.pfade.length ? " · " + app.ablage.pfade.length + " in the clipboard" : "")
        }

        // laufende Auftraege
        Row {
            anchors.right: frei.left
            anchors.rightMargin: 16
            anchors.verticalCenter: parent.verticalCenter
            spacing: 12
            Repeater {
                model: app.auftragListe
                delegate: Row {
                    id: auf
                    required property var modelData
                    spacing: 8
                    readonly property real anteil: modelData.gesamt ? modelData.fertig / modelData.gesamt : 0
                    Schrift {
                        height: 24
                        px: 11
                        color: Stil.muted
                        width: Math.min(implicitWidth, 200)
                        text: (auf.modelData.art === "kopieren" ? "Kopiere " : auf.modelData.art === "packen" ? "Packe " : "Verschiebe ")
                              + (auf.modelData.datei || "…")
                    }
                    Rectangle {
                        width: 120
                        height: 6
                        radius: Stil.pixel ? 0 : 3
                        anchors.verticalCenter: parent.verticalCenter
                        color: Stil.trough
                        Rectangle {
                            width: parent.width * auf.anteil
                            height: parent.height
                            radius: parent.radius
                            color: Stil.accent
                        }
                    }
                    Schrift { height: 24; px: 11; color: Stil.muted; text: Math.round(auf.anteil * 100) + " %" }
                    Knopf {
                        implicitWidth: 24
                        implicitHeight: 24
                        symbol: ""
                        tip: "Abbrechen"
                        onGeklickt: backend.rufen("abbrechen", { nr: auf.modelData.nr })
                    }
                }
            }
        }

        Schrift {
            id: frei
            anchors.right: parent.right
            anchors.rightMargin: 16
            height: parent.height
            px: 12
            color: Stil.muted
            visible: app.platz.gesamt > 0
            text: F.groesse(app.platz.frei) + " frei von " + F.groesse(app.platz.gesamt)
        }
    }

    // ==================== Dialoge ==========================================================

    // yes/no with callback
    Dialog {
        id: frage
        property string text: ""
        property var jaAktion: null
        property string jaText: ""
        symbol: ""
        function zeigenMit(t, text, ja, aktion) { titel = t; frage.text = text; jaText = ja; jaAktion = aktion; zeigen(); }
        knoepfe: [
            { text: "Abbrechen", aktion: () => frage.schliessen() },
            { text: frage.jaText, primaer: true, aktion: () => { frage.schliessen(); frage.jaAktion(); } }
        ]
        Keys.onReturnPressed: { frage.schliessen(); frage.jaAktion(); }
        onGeschlossen: ansicht.forceActiveFocus()
        Schrift { width: parent.width; text: frage.text; wrapMode: Text.WordWrap; color: Stil.muted; height: implicitHeight }
    }

    // Umbenennen
    function umbenennenZeigen() {
        const e = einer;
        if (!e || imKorb) return;
        namensDialog.art = "umbenennen";
        namensDialog.eintrag = e;
        namensDialog.titel = "Umbenennen";
        namensDialog.symbol = "";
        namensDialog.jaText = "Umbenennen";
        namensFeld.text = e.n;
        namensDialog.zeigen();
        namensFeld.eingabe.forceActiveFocus();
        // only select the name without the extension
        const i = e.d ? -1 : e.n.lastIndexOf(".");
        namensFeld.eingabe.select(0, i > 0 ? i : e.n.length);
    }
    function neuZeigen(ordnerArt) {
        if (imKorb || sucht) return;
        namensDialog.art = ordnerArt ? "ordner" : "datei";
        namensDialog.titel = ordnerArt ? "New folder" : "New file";
        namensDialog.symbol = ordnerArt ? "" : "";
        namensDialog.jaText = "Anlegen";
        namensFeld.text = ordnerArt ? "New folder" : "New file.txt";
        namensDialog.zeigen();
        namensFeld.eingabe.forceActiveFocus();
        namensFeld.eingabe.selectAll();
    }
    Dialog {
        id: namensDialog
        property string art: ""
        property var eintrag: null
        property string jaText: ""
        function fertig() {
            const name = namensFeld.text.trim();
            if (!name || name.includes("/")) return app.fehlerMelden("Invalid name");
            schliessen();
            if (art === "umbenennen") {
                if (name === eintrag.n) return;
                const alt = eintrag.p;
                const umbenannt = a => { app.markiereNachLaden = [a.pfad]; app.laden(); };
                backend.rufen("umbenennen", { pfad: alt, name: name }, a => {
                    if (!a.ok) return app.fehlerMelden(a.fehler);
                    if (a.gesperrt)
                        return app.alsAdminAnbieten("„" + eintrag.n + "” – there are no write permissions to rename it.",
                            "Als Admin umbenennen", "umbenennen_admin", { pfad: alt, name: name }, umbenannt);
                    app.merken({ art: "umbenennen", alt: alt, neu: a.pfad });
                    umbenannt(a);
                });
            } else {
                const daten = { ordner: app.pfad, name: name, ordnerart: art === "ordner" };
                const angelegt = a => { app.markiereNachLaden = [a.pfad]; app.laden(); };
                backend.rufen("neu", daten, a => {
                    if (!a.ok) return app.fehlerMelden(a.fehler);
                    if (a.gesperrt)
                        return app.alsAdminAnbieten("„" + name + "” – there are no write permissions to create it.",
                            "Als Admin anlegen", "neu_admin", daten, angelegt);
                    app.merken({ art: "neu", neu: [a.pfad] });
                    angelegt(a);
                });
            }
        }
        knoepfe: [
            { text: "Abbrechen", aktion: () => namensDialog.schliessen() },
            { text: namensDialog.jaText, primaer: true, aktion: () => namensDialog.fertig() }
        ]
        onGeschlossen: ansicht.forceActiveFocus()
        Feld {
            id: namensFeld
            width: parent.width
            height: 34
            onBestaetigt: namensDialog.fertig()
            onAbgebrochen: namensDialog.schliessen()
        }
    }

    // Vault: create ("neu"), unlock ("auf"), change password ("passwort")
    Dialog {
        id: tresorDialog
        property string art: ""
        property string ordner: ""
        property bool arbeitet: false
        property string hinweis: ""
        breite: 460
        symbol: ""
        titel: art === "neu" ? "Neuer Tresor"
             : art === "auf" ? "Tresor „" + ordner.split("/").pop() + "“ entsperren"
             : "Change vault password"

        function zeigenFuer(a, o) {
            art = a;
            ordner = o;
            arbeitet = false;
            hinweis = "";
            for (const f of [tresorName, tresorPw, tresorPw2, tresorPw3]) f.text = "";
            if (a === "neu") tresorName.text = "Tresor";
            zeigen();
            const erstes = a === "neu" ? tresorName : tresorPw;
            erstes.eingabe.forceActiveFocus();
            erstes.eingabe.selectAll();
        }
        function fehler(t) {
            arbeitet = false;
            hinweis = t;
        }
        function fertig() {
            if (arbeitet) return;
            hinweis = "";
            const pw = tresorPw.text;
            if (art === "neu") {
                const name = tresorName.text.trim();
                if (!name || name.includes("/")) return fehler("Invalid name");
                if (!pw) return fehler("Please enter a password");
                if (pw !== tresorPw2.text) return fehler("The passwords do not match");
                arbeitet = true;
                backend.rufen("tresor_neu", { ordner: ordner, name: name, passwort: pw }, a => {
                    if (!a.ok) return fehler(a.fehler);
                    schliessen();
                    app.markiereNachLaden = [a.pfad];
                    app.laden();
                    app.melden("Vault created – double-click to open");
                });
            } else if (art === "auf") {
                if (!pw) return;
                arbeitet = true;
                backend.rufen("tresor_auf", { ordner: ordner, passwort: pw }, a => {
                    if (!a.ok) return fehler(a.fehler);
                    if (a.falsch) {
                        tresorPw.text = "";
                        tresorPw.eingabe.forceActiveFocus();
                        return fehler(a.falsch);
                    }
                    schliessen();
                    app.tresore = a.tresore;
                    app.tresorBetreten(ordner);
                });
            } else {
                if (!tresorPw2.text) return fehler("Please enter a new password");
                if (tresorPw2.text !== tresorPw3.text) return fehler("The new passwords do not match");
                arbeitet = true;
                backend.rufen("tresor_passwort", { ordner: ordner, alt: pw, neu: tresorPw2.text }, a => {
                    if (!a.ok) return fehler(a.fehler);
                    if (a.falsch) return fehler(a.falsch);
                    schliessen();
                    app.melden("Password changed");
                });
            }
        }
        knoepfe: [
            { text: "Abbrechen", aktion: () => tresorDialog.schliessen() },
            { text: tresorDialog.art === "neu" ? "Anlegen" : tresorDialog.art === "auf" ? "Entsperren" : "Change",
              primaer: true, aktion: () => tresorDialog.fertig() }
        ]
        onGeschlossen: ansicht.forceActiveFocus()

        Column {
            width: parent.width
            spacing: 8
            Feld {
                id: tresorName
                visible: tresorDialog.art === "neu"
                width: parent.width
                height: 34
                platzhalter: "Name"
                onBestaetigt: tresorPw.eingabe.forceActiveFocus()
                onAbgebrochen: tresorDialog.schliessen()
            }
            Feld {
                id: tresorPw
                width: parent.width
                height: 34
                symbol: ""
                platzhalter: tresorDialog.art === "passwort" ? "Altes Passwort" : "Passwort"
                eingabe.echoMode: TextInput.Password
                onBestaetigt: tresorDialog.art === "auf" ? tresorDialog.fertig() : tresorPw2.eingabe.forceActiveFocus()
                onAbgebrochen: tresorDialog.schliessen()
            }
            Feld {
                id: tresorPw2
                visible: tresorDialog.art !== "auf"
                width: parent.width
                height: 34
                symbol: ""
                platzhalter: tresorDialog.art === "neu" ? "Passwort wiederholen" : "Neues Passwort"
                eingabe.echoMode: TextInput.Password
                onBestaetigt: tresorDialog.art === "neu" ? tresorDialog.fertig() : tresorPw3.eingabe.forceActiveFocus()
                onAbgebrochen: tresorDialog.schliessen()
            }
            Feld {
                id: tresorPw3
                visible: tresorDialog.art === "passwort"
                width: parent.width
                height: 34
                symbol: ""
                platzhalter: "Neues Passwort wiederholen"
                eingabe.echoMode: TextInput.Password
                onBestaetigt: tresorDialog.fertig()
                onAbgebrochen: tresorDialog.schliessen()
            }
            Schrift {
                width: parent.width
                height: implicitHeight
                wrapMode: Text.WordWrap
                px: 12
                color: tresorDialog.hinweis ? Stil.hot : Stil.muted
                text: tresorDialog.arbeitet ? (tresorDialog.art === "auf" ? "Decrypting …" : "Einen Moment …")
                    : tresorDialog.hinweis ? tresorDialog.hinweis
                    : tresorDialog.art === "auf" ? ""
                    : "Without the password nobody gets to the content – not even you. There is no recovery."
            }
        }
    }

    // Connect to a server: address, user + password if needed. The
    // password only goes to gio mount (gvfs), only the address is remembered.
    Dialog {
        id: verbindenDialog
        property bool arbeitet: false
        property string hinweis: ""
        breite: 460
        symbol: "\uf1e6"
        titel: "Mit Server verbinden"

        function zeigenFuer(uri, anmelden) {
            arbeitet = false;
            hinweis = anmelden;
            verbAdresse.text = uri;
            verbPw.text = "";
            // prefill the user from sftp://name@host
            const m = uri.match(/^[a-z+]+:\/\/([^@\/]+)@/);
            verbBenutzer.text = m ? decodeURIComponent(m[1]) : "";
            zeigen();
            const erstes = !uri ? verbAdresse : verbBenutzer.text ? verbPw : verbBenutzer;
            erstes.eingabe.forceActiveFocus();
            erstes.eingabe.selectAll();
        }
        // "rechner" -> sftp://rechner/, "\\rechner\freigabe" -> smb://rechner/freigabe/
        function adresse() {
            let a = verbAdresse.text.trim();
            if (a.startsWith("\\\\")) a = "smb://" + a.slice(2).replace(/\\/g, "/");
            if (!/^[a-z0-9+]+:\/\//.test(a)) a = "sftp://" + a;
            return a.replace(/\/*$/, "/");
        }
        function fertig() {
            if (arbeitet || !verbAdresse.text.trim()) return;
            const uri = adresse();
            arbeitet = true;
            hinweis = "";
            backend.rufen("geraet_ein", { uri: uri, benutzer: verbBenutzer.text, passwort: verbPw.text }, a => {
                arbeitet = false;
                if (!a.ok) { hinweis = a.fehler; return; }
                if (a.anmelden) {
                    hinweis = a.anmelden;
                    verbPw.text = "";
                    (verbBenutzer.text ? verbPw : verbBenutzer).eingabe.forceActiveFocus();
                    return;
                }
                schliessen();
                if (!/^(afc|gphoto2|mtp):/.test(uri)) app.serverMerken(uri);
                app.gehe(a.pfad);
            });
        }
        knoepfe: [
            { text: "Abbrechen", aktion: () => verbindenDialog.schliessen() },
            { text: "Verbinden", primaer: true, aktion: () => verbindenDialog.fertig() }
        ]
        onGeschlossen: ansicht.forceActiveFocus()

        Column {
            width: parent.width
            spacing: 8
            Feld {
                id: verbAdresse
                width: parent.width
                height: 34
                symbol: "\uf233"
                platzhalter: "sftp://benutzer@rechner  ·  ftp://…  ·  davs://…"
                onBestaetigt: verbindenDialog.fertig()
                onAbgebrochen: verbindenDialog.schliessen()
            }
            Feld {
                id: verbBenutzer
                width: parent.width
                height: 34
                symbol: "\uf007"
                platzhalter: "User (if needed)"
                onBestaetigt: verbPw.eingabe.forceActiveFocus()
                onAbgebrochen: verbindenDialog.schliessen()
            }
            Feld {
                id: verbPw
                width: parent.width
                height: 34
                symbol: "\uf084"
                platzhalter: "Password (if needed)"
                eingabe.echoMode: TextInput.Password
                onBestaetigt: verbindenDialog.fertig()
                onAbgebrochen: verbindenDialog.schliessen()
            }
            Schrift {
                width: parent.width
                height: implicitHeight
                wrapMode: Text.WordWrap
                px: 12
                color: verbindenDialog.hinweis ? Stil.hot : Stil.muted
                text: verbindenDialog.arbeitet ? "Verbinde …"
                    : verbindenDialog.hinweis ? verbindenDialog.hinweis
                    : "The address stays in the sidebar, the password does not. Without a scheme sftp:// is assumed."
            }
        }
    }

    // Packen
    function packenZeigen() {
        if (!auswahl.length) return;
        packDialog.quellen = pfade();
        const basis = auswahl.length === 1 ? auswahl[0].n.replace(/\.[^.]*$/, "") || auswahl[0].n : (pfad.split("/").pop() || "Archiv");
        packFeld.text = basis;
        packDialog.zeigen();
        packFeld.eingabe.forceActiveFocus();
        packFeld.eingabe.selectAll();
    }
    Dialog {
        id: packDialog
        property var quellen: []
        property string format: "zip"
        titel: "Packen"
        symbol: ""
        function fertig() {
            const name = packFeld.text.trim();
            if (!name) return;
            schliessen();
            const nr = ++app.auftragNr;
            const a = Object.assign({}, app.auftraege);
            a[nr] = { nr: nr, art: "packen", fertig: 0, gesamt: 0, datei: name, quellen: quellen, ziel: app.pfad, rueck: false };
            app.auftraege = a;
            backend.rufen("packen", { auftrag: nr, pfade: quellen, ziel: app.pfad + "/" + name + "." + format, art: format });
        }
        knoepfe: [
            { text: "Abbrechen", aktion: () => packDialog.schliessen() },
            { text: "Packen", primaer: true, aktion: () => packDialog.fertig() }
        ]
        onGeschlossen: ansicht.forceActiveFocus()
        Column {
            width: parent.width
            spacing: 10
            Feld {
                id: packFeld
                width: parent.width
                height: 34
                onBestaetigt: packDialog.fertig()
                onAbgebrochen: packDialog.schliessen()
            }
            Row {
                spacing: 6
                Repeater {
                    model: ["zip", "tar.gz", "tar.xz", "tar"]
                    delegate: Knopf {
                        required property string modelData
                        text: "." + modelData
                        aktiv: packDialog.format === modelData
                        onGeklickt: packDialog.format = modelData
                    }
                }
            }
        }
    }

    // Open with
    function oeffnenMitZeigen(e) {
        mitDialog.eintrag = e;
        mitDialog.programme = [];
        mitDialog.standard = false;
        mitDialog.zeigen();
        backend.rufen("programme", { mime: e.t }, a => { if (a.ok) mitDialog.programme = a.programme; });
    }
    Dialog {
        id: mitDialog
        property var eintrag: null
        property var programme: []
        property bool standard: false
        titel: "Open with"
        symbol: ""
        breite: 460
        function waehlen(p) {
            schliessen();
            if (standard) backend.rufen("standard", { mime: eintrag.t, app: p.id });
            backend.rufen("open", { pfad: eintrag.p, app: p.id }, a => { if (!a.ok) app.fehlerMelden(a.fehler); });
        }
        knoepfe: [{ text: "Abbrechen", aktion: () => mitDialog.schliessen() }]
        onGeschlossen: ansicht.forceActiveFocus()
        Column {
            width: parent.width
            spacing: 8
            Schrift {
                width: parent.width
                height: 20
                color: Stil.muted
                px: 12
                text: mitDialog.eintrag ? mitDialog.eintrag.n + " · " + F.typName(mitDialog.eintrag.t, false) : ""
            }
            ListView {
                width: parent.width
                height: Math.min(300, Math.max(40, count * 34))
                clip: true
                model: mitDialog.programme
                boundsBehavior: Flickable.StopAtBounds
                RadScroll {}
                delegate: Rectangle {
                    id: prog
                    required property var modelData
                    required property int index
                    width: ListView.view.width
                    height: 34
                    radius: Stil.pixel ? 0 : Math.max(0, Stil.innerRadius - 4)
                    color: pm.containsMouse ? Stil.hover : "transparent"
                    Image {
                        id: progIcon
                        x: 6
                        anchors.verticalCenter: parent.verticalCenter
                        width: 22
                        height: 22
                        sourceSize.width: 44
                        sourceSize.height: 44
                        source: !prog.modelData.icon ? ""
                              : prog.modelData.icon.startsWith("/") ? "file://" + prog.modelData.icon
                              : Quickshell.iconPath(prog.modelData.icon, true)
                        visible: status === Image.Ready
                    }
                    Symbol {
                        x: 6
                        anchors.verticalCenter: parent.verticalCenter
                        visible: !progIcon.visible
                        text: ""
                        px: 14
                        color: Stil.accent
                    }
                    Schrift {
                        x: 38
                        width: parent.width - 44
                        height: parent.height
                        text: prog.modelData.name + (prog.index === 0 ? "   · Standard" : "")
                    }
                    MouseArea {
                        id: pm
                        anchors.fill: parent
                        hoverEnabled: true
                        cursorShape: Qt.PointingHandCursor
                        onClicked: mitDialog.waehlen(prog.modelData)
                    }
                }
                Schrift {
                    anchors.centerIn: parent
                    visible: parent.count === 0
                    text: "Keine passenden Programme gefunden"
                    color: Stil.muted
                }
            }
            Knopf {
                symbol: mitDialog.standard ? "" : ""
                text: "Remember as default for this type"
                aktiv: mitDialog.standard
                onGeklickt: mitDialog.standard = !mitDialog.standard
            }
        }
    }

    // Eigenschaften
    function eigenschaftenZeigen(e) {
        if (!e) return;
        eigenschaften.daten = null;
        eigenschaften.info = null;
        eigenschaften.zeigen();
        backend.rufen("eigenschaften", { pfad: e.p }, a => {
            if (!a.ok) { eigenschaften.schliessen(); return fehlerMelden(a.fehler); }
            eigenschaften.daten = a;
            eigenschaften.modus = a.modus;
            eigenschaften.groesseNr = ++app.groesseNr + 100000;
            backend.rufen("groesse", { nr: eigenschaften.groesseNr, pfade: [e.p] });
        });
    }
    Dialog {
        id: eigenschaften
        property var daten: null
        property var info: null
        property int modus: 0
        property int groesseNr: -1
        titel: "Eigenschaften"
        symbol: ""
        breite: 480
        function rechteSetzen() {
            if (!daten || modus === daten.modus) return;
            const neu = modus, ziel = daten.pfad;
            const geaendert = () => app.melden("Permissions changed: " + F.rechte(neu));
            backend.rufen("rechte", { pfad: ziel, modus: neu }, a => {
                if (!a.ok) return app.fehlerMelden(a.fehler);
                if (a.gesperrt)
                    return app.alsAdminAnbieten("„" + ziel.split("/").pop() + "” belongs to another user.",
                        "Change as admin", "rechte_admin", { pfad: ziel, modus: neu }, geaendert);
                geaendert();
            });
        }
        knoepfe: [{ text: "Close", primaer: true, aktion: () => { eigenschaften.rechteSetzen(); eigenschaften.schliessen(); } }]
        onGeschlossen: ansicht.forceActiveFocus()

        component Zeile: Row {
            property string titel: ""
            property string wert: ""
            width: parent.width
            visible: wert !== ""
            Schrift { width: 110; height: 24; text: parent.titel; color: Stil.muted; px: 12 }
            Schrift { width: parent.width - 110; height: 24; text: parent.wert; px: 12; elide: Text.ElideMiddle }
        }

        Column {
            width: parent.width
            spacing: 2
            visible: eigenschaften.daten !== null
            readonly property var d: eigenschaften.daten || {}
            Schrift { width: parent.width; height: 28; text: parent.d.name || ""; px: 15; font.bold: true }
            Zeile { titel: "Typ"; wert: parent.d.mime ? F.typName(parent.d.mime, parent.d.ordner) + " (" + parent.d.mime + ")" : "" }
            Zeile { titel: "Ort"; wert: parent.d.pfad ? parent.d.pfad.substring(0, parent.d.pfad.lastIndexOf("/")) || "/" : "" }
            Zeile { titel: "Linked to"; wert: parent.d.link || "" }
            Zeile {
                titel: "Size"
                wert: eigenschaften.info
                    ? F.groesse(eigenschaften.info.bytes) + " (" + eigenschaften.info.bytes.toLocaleString(Qt.locale("de_DE"), "f", 0) + " Bytes)"
                      + (parent.d.ordner ? " · " + eigenschaften.info.dateien + " files, " + eigenschaften.info.ordner + " Folder" : "")
                      + (eigenschaften.info.fertig ? "" : " …")
                    : "…"
            }
            Zeile { titel: "Modified"; wert: parent.d.geaendert ? F.datumLang(parent.d.geaendert) : "" }
            Zeile { titel: "Zugriff"; wert: parent.d.zugriff ? F.datumLang(parent.d.zugriff) : "" }
            Zeile { titel: "Erstellt"; wert: parent.d.erstellt ? F.datumLang(parent.d.erstellt) : "" }
            Zeile { titel: "Besitzer"; wert: parent.d.besitzer ? parent.d.besitzer + " : " + parent.d.gruppe : "" }
            Item { width: 1; height: 8 }
            Schrift { height: 22; text: "Rechte  " + F.rechte(eigenschaften.modus); px: 12; color: Stil.muted; font.family: Stil.mono }
            Grid {
                columns: 4
                spacing: 4
                enabled: !!parent.d.eigen
                opacity: enabled ? 1 : 0.5
                Repeater {
                    model: ["", "Lesen", "Schreiben", Stil.pixel ? "Ausf." : "Execute",
                            "Besitzer", "u4", "u2", "u1",
                            "Gruppe", "g4", "g2", "g1",
                            "Andere", "o4", "o2", "o1"]
                    delegate: Item {
                        id: zelle
                        required property string modelData
                        required property int index
                        readonly property bool kopf: index < 4 || index % 4 === 0
                        readonly property int bit: kopf ? 0 : Number(modelData[1]) << ({ u: 6, g: 3, o: 0 })[modelData[0]]
                        width: index % 4 === 0 ? 90 : 96
                        height: 28
                        Schrift {
                            visible: zelle.kopf
                            anchors.fill: parent
                            horizontalAlignment: zelle.index % 4 === 0 ? Text.AlignLeft : Text.AlignHCenter
                            text: zelle.modelData
                            px: 12
                            color: Stil.muted
                        }
                        Knopf {
                            visible: !zelle.kopf
                            anchors.centerIn: parent
                            implicitWidth: 28
                            implicitHeight: 26
                            readonly property bool an: (eigenschaften.modus & zelle.bit) !== 0
                            symbol: an ? "" : ""
                            aktiv: an
                            onGeklickt: eigenschaften.modus = eigenschaften.modus ^ zelle.bit
                        }
                    }
                }
            }
        }
    }

    // Tastenkuerzel
    Dialog {
        id: hilfe
        titel: "Keyboard shortcuts"
        symbol: ""
        breite: 620
        knoepfe: [{ text: "Close", primaer: true, aktion: () => hilfe.schliessen() }]
        onGeschlossen: ansicht.forceActiveFocus()
        Grid {
            width: parent.width
            columns: 2
            columnSpacing: 20
            rowSpacing: 0
            Repeater {
                model: [
                    ["Enter", "Open"], ["Alt+Enter", "Eigenschaften"],
                    ["Backspace / Alt+↑", "Parent folder"], ["Alt+← / Alt+→", "Back / Forward"],
                    ["Strg+L", "Pfad eingeben"], ["Strg+F", "Suchen"],
                    ["Strg+C / X / V", "Copy / Cut / Paste"], ["Strg+Umschalt+C", "Pfad kopieren"],
                    ["Strg+A / Strg+I", "Alles / Auswahl umkehren"], ["Strg+Z", "Undo"],
                    ["Entf", "Move to trash"], ["Umschalt+Entf", "Delete permanently"],
                    ["F2", "Umbenennen"], ["Strg+Umschalt+N", "New folder"],
                    ["Strg+H", "Hidden files"], ["Strg+1 / Strg+2", "List / Grid"],
                    ["Strg++ / - / 0", "Size"], ["F9", "Vorschau"],
                    ["Strg+T / Strg+W", "Open / close tab"], ["Strg+Tab", "Next tab"],
                    ["Strg+D", "Lesezeichen"], ["F4", "Terminal here"],
                    ["F5", "Neu laden"], ["Strg+Q", "Close"],
                    ["Buchstaben", "Zum Namen springen"], ["Mittelklick", "Folder in a new tab"]
                ]
                delegate: Row {
                    required property var modelData
                    width: 280
                    Schrift { width: 130; height: 24; text: modelData[0]; px: 12; color: Stil.accent; font.family: Stil.pixel ? Stil.font : Stil.mono }
                    Schrift { width: 150; height: 24; text: modelData[1]; px: 12 }
                }
            }
        }
    }

    Menue {
        id: menue
        onVisibleChanged: if (!visible) ansicht.forceActiveFocus()
    }
}
