# Dateien (Dateimanager)

Eigener Dateimanager statt Dolphin, eigene Quickshell-Instanz (`quickshell/dateien`). Hat den Neuanfang
der [[Shell]] am 29.10.2026 überlebt; ohne die alte Shell gibt es kein `theme-colors.json` mehr, `Stil.qml`
nimmt dann seine eingebauten Startwerte. `RadScroll.qml`/`ScrollSpeed.qml` liegen seitdem als eigene
Kopien im Ordner (vorher Symlinks in die Shell).

- Öffnen: **ALT+N**, Doppelklick auf Ordner in anderen Programmen (Standard für `inode/directory`),
  oder `quickshell/scripts/dateien.sh [ordner|datei|file://…]`. Eine Datei öffnet ihren Ordner und
  markiert sie. Läuft schon eins, öffnet sich ein **weiteres Fenster** im selben Prozess (IPC `dateien oeffnen`,
  `shell.qml` hält die Fensterliste) – eine Qt-Laufzeit im RAM, egal wie viele Fenster.
- Letztes Fenster zu = Prozess weg. Braucht nur RAM, solange es offen ist → [[RAM-Budget]].

## Funktionen
- Tabs (Strg+T/W, Mittelklick auf Ordner), Verlauf zurück/vor/hoch, Pfad als Brotkrumen oder
  zum Eintippen (Strg+L, `~` geht).
- **Seitenleiste:** Orte (XDG-Ordner), Lesezeichen (Strg+D), Laufwerke mit Einhängen/Aushängen
  (UDisks2 über die eigene D-Bus-Bibliothek), **Geräte & Netzwerk** (siehe unten), Papierkorb mit Anzahl. Dateien lassen sich auf jeden
  Eintrag ziehen. Auch auf einen **Tab-Reiter** ziehen: loslassen legt in den Ordner des Tabs,
  kurz drüberhalten wechselt hinein (dann in einen Unterordner dort ablegen). Zwischen Fenstern geht es genauso.
- **Ansicht:** Liste mit sortierbaren Spalten (Name/Größe/Typ/Datum, Ordner immer oben) oder Raster
  mit Bild-Vorschaubildern; Größe mit Strg+ +/−/0; versteckte Dateien Strg+H.
- **Auswahl:** Klick, Strg/Umschalt-Klick, Rahmen ziehen (wie Dolphin: auf Symbol/Name zieht die Datei,
  daneben – auch in der Zeile rechts vom Namen – zieht einen Rahmen auf), Pfeiltasten, Strg+A / Strg+I, Tippen springt
  zum Namen.
- **Arbeiten:** Kopieren/Ausschneiden/Einfügen mit Fortschritt und Abbrechen, Drag & Drop hinein und
  hinaus (gleiches Laufwerk = verschieben, Strg = kopieren), Umbenennen (F2), neuer Ordner / neue Datei,
  Papierkorb (Entf) nach freedesktop-Spezifikation (auch `.Trash-<uid>` auf USB-Sticks; geht dort kein
  Papierkorb, fragt es nach endgültigem Löschen; gehört der Ordner root – z.B. Batocera-Stick –, bietet
  es „Als Admin löschen“ über pkexec an),
  endgültig löschen (Umschalt+Entf), Wiederherstellen, Papierkorb leeren, **Rückgängig (Strg+Z)** für
  Umbenennen, Verschieben, Kopieren, Neu und Papierkorb.
- **Als Admin:** fehlt im Ziel das Schreibrecht (`/etc`, `/usr`, Sticks von root), fragt es nach und
  macht es mit Administrator-Rechten – Neuer Ordner/Datei, Umbenennen, Kopieren/Verschieben/Einfügen/
  Ablegen, Rechte ändern, Löschen. Dateien ohne Schreibrecht: Rechtsklick → **Als Admin bearbeiten**
  (`sudoedit` in kitty mit dem eigenen Neovim – bearbeitet eine Kopie, root schreibt erst beim Speichern
  zurück). Admin-Kopien gehören root (Rechte und Zeiten bleiben). Rückgängig gibt es dafür nicht.
- Suche (Strg+F) rekursiv ab dem aktuellen Ordner, Treffer mit Ort.
- **Tresore:** verschlüsselte Ordner mit Passwort (Rechtsklick → Neuer Tresor …) → [[Tresor]].
- Öffnen mit Standardprogramm, **Öffnen mit …** (auch als Standard merken), Archive → [[Eigene Programme|Entpacker]],
  Packen als zip / tar.gz / tar.xz / tar, Terminal hier (F4), Pfad kopieren.
- **Eigenschaften** (Alt+Enter): Typ, Ort, Größe (Ordner werden gezählt), Zeiten, Besitzer und
  Rechte zum Anklicken.
- **Vorschau** (F9): großes Bild, Textanfang, Ordnergröße, Summe bei Mehrfachauswahl.
- Alle Kürzel: F1 im Fenster.

## Geräte & Netzwerk
Eigener Abschnitt in der Seitenleiste für alles, was kein Blockgerät ist:
- **iPhone** (Speicher mit DCIM, Name aus `ideviceinfo`) und **„– App-Dokumente“**; Android-Handys
  (MTP) und Kameras (gPhoto2), sobald das passende gvfs-Paket da ist. Beim iPhone wird der gPhoto2-Eintrag
  weggelassen (zeigt nur DCIM noch einmal).
- **Server:** „Mit Server verbinden …“ – `sftp://benutzer@rechner`, `ftp://`, `davs://`, `smb://`
  (braucht `gvfs-smb`, nicht installiert). Ohne Schema gilt `sftp://`, `\\rechner\freigabe` wird zu smb.
  Will der Server ein Passwort, fragt der Dialog danach; gemerkt wird nur die Adresse (`server` in
  `dateien.json`). Rechtsklick: Verbinden/Trennen, Anders anmelden, Vergessen.
- Blasse Einträge sind nicht verbunden – Klick hängt ein und öffnet, der Auswerfen-Knopf hängt aus.
- Eingehängtes ist ein FUSE-Ordner unter `$XDG_RUNTIME_DIR/gvfs/…` – also ein normaler Pfad, alles
  (Kopieren, Vorschau, Öffnen) geht wie sonst. Ziehen von dort nach Hause kopiert (eigenes Laufwerk).

**Wie (`dateien/geraete.py`):** die Protokolle spricht gvfs, gefragt wird `gio mount -li` (als Baum
gelesen, Drives/UDisks2 übersprungen). Weil ein gio-Aufruf ~0,5 s dauert, läuft das in einem eigenen
Thread (`Beobachter`): gio nur, wenn sich `/dev/bus/usb` oder der gvfs-Ordner ändern (dann gleich,
nach 2 s und nach 5 s – gvfs meldet ein frisch gekoppeltes iPhone verzögert), sonst alle 30 s;
Änderungen gehen als Ereignis `geraete` an die Oberfläche. Einhängen spielt `gio mount` durch und
beantwortet seine Fragen (User/Domain/Password, Host-Schlüssel wie beim ersten ssh). Ohne gio bleiben
die schon eingehängten Ordner sichtbar.

**iPhone einrichten (einmalig, 30.09.2026):** `usbmuxd`, `gvfs-afc`, `gvfs-gphoto2` aus den Arch-Repos.
Dann iPhone entsperrt anstecken, „Diesem Computer vertrauen?“ → Vertrauen. Kommt die Frage nicht
(früher abgelehnt, iPhone war gesperrt): `idevicepair pair` bei entsperrtem iPhone; notfalls
iPhone → Einstellungen → Allgemein → Zurücksetzen → *Standort & Datenschutz*. Trennt sich das iPhone nach
einer Sekunde wieder (Kernel-Log `USB disconnect`), ist es Kabel oder Port.

## Aufbau (`quickshell/dateien/`)
| Datei | Aufgabe |
|---|---|
| `shell.qml` | durchsichtiges `FloatingWindow` „Dateien“ |
| `Dateien.qml` | Zustand, Tabs, Aktionen, Tastatur, Dialoge, Statusleiste |
| `Ansicht.qml` | Liste/Raster, Auswahl, Ziehen und Ablegen |
| `Kopfleiste.qml`, `Seitenleiste.qml`, `Vorschau.qml` | die drei Ränder |
| `Menue.qml`, `Dialog.qml`, `Knopf.qml`, `Feld.qml`, `Schrift.qml`, `Symbol.qml` | Bausteine |
| `Stil.qml` | Singleton: liest `theme-colors.json` (beobachtet) |
| `format.js` | Größen, Datum, Symbole, Typnamen |
| `Backend.qml` ↔ `dateien.py` | JSON-Zeilen über stdin/stdout, Ereignisse für Fortschritt/Treffer/Änderungen |
| `geraete.py` | Geräte & Netzwerk über `gio` (Liste im Hintergrund-Thread, Einhängen mit Passwortfragen) |
| `oeffnen.py` | eigener Ersatz für `xdg-open`: MIME über `globs2` (+ eingebaute Tabelle), `.desktop`-Dateien, `mimeapps.list` |

- Hyprland: keine Float-Regel – das Fenster kachelt wie jedes andere (Super + V lässt es schweben);
  ALT+N startet `dateien.sh`. Der Datei-Dialog (`wahl.qml`) hat die Regel `float-quickshell-dateiwahl`.
- **Maus-Seitentasten** gehen zurück/vor (`MouseArea` ganz oben, nimmt nur `BackButton`/
  `ForwardButton` an – alles andere fällt durch). Der Knopf in der Kopfleiste tat das schon immer,
  die Daumentasten waren nirgends behandelt.
- **Rahmenauswahl** (Ziehen über freie Fläche): der Hintergrund liegt *in* der List-/GridView, und
  ein Flickable klaut sich den Mausgriff, sobald die Geste als Wischen durchgeht – das Ziehen
  scrollte dann nur. `preventStealing: true` hält den Griff. `interactive: !rahmenAktiv` ist seit 07.10.
  raus: Es kam zu spät und schaltete, wenn `rahmenAktiv` hängen blieb, auch das Mausrad ab
  (User: Raster ließ sich nicht scrollen). Beim Ordnerwechsel wird `rahmenAktiv` zurückgesetzt.
  Außerdem braucht der Hintergrund `parent: flick.contentItem`: inline in der View deklariert hing er
  (Qt 6.11) direkt am Flickable, mit `z: -1` also *unter* ihm – das Flickable bekam jeden Druck auf
  freie Fläche zuerst, ein Rahmen entstand nie (2026-09-23, per uinput-Testmaus nachgeprüft).
- Ordner werden per mtime beobachtet (ein `stat` je Sekunde), Änderungen laden die Liste neu.
- Zustand: `zustand/dateien.json` (Ansicht, Sortierung, versteckte, Vorschau, Zoom, Lesezeichen, Server).
- Nur Standardbibliothek. Fremdprogramme: `kitty` (Terminal hier), was als Standardprogramm eingetragen
  ist, `gio`/gvfs (Geräte & Netzwerk), `pkexec` + `sh`/coreutils (Als Admin: `als_admin()` schickt Pfade
  nur als Argumente, nie im Skripttext) und `sudoedit` (Als Admin bearbeiten).

## Speichern- und Öffnen-Dialog (eigenes Portal)

„Speichern unter …“ und „Datei öffnen …“ zeigen denselben Dateimanager statt des GTK-Dialogs.

Ein Programm fragt nicht direkt, sondern `xdg-desktop-portal`; das fragt ein **Backend**. Bisher war
das `xdg-desktop-portal-gtk` – daher der fremde Dialog. `quickshell/scripts/dateiwahl.py` ist ein
eigenes Backend:

| Stück | Aufgabe |
|---|---|
| `scripts/dateiwahl.py` | D-Bus-Dienst `org.freedesktop.impl.portal.desktop.dateien`, beantwortet `OpenFile`, `SaveFile`, `SaveFiles` (spricht D-Bus über `system/dbuslib.py` selbst) |
| `scripts/dateiwahl.py` (auch) | `org.freedesktop.FileManager1` (`ShowItems`/`ShowFolders`): „Im Ordner anzeigen“ aus Zen, Chromium, OpenURI-Portal öffnet Dateien statt Dolphin/Nautilus. Dienstdatei im Home (schreibt `verlinken.sh`) geht vor denen in `/usr/share` |
| `dateien/wahl.qml` | das Fenster: `Dateien.qml` mit `wahl`-Modus und Auswahlleiste unten |
| `portal/dateien.portal` | meldet das Backend an → `~/.local/share/xdg-desktop-portal/portals/` |
| `portal/hyprland-portals.conf` | sagt dem Portal, wer den Dateidialog macht → `~/.config/xdg-desktop-portal/` |
| Dienstdatei | schreibt `verlinken.sh` (D-Bus kann kein `$HOME`), damit der Dienst bei Bedarf startet |

- Der Auftrag geht als JSON in `WAHL_ANFRAGE` hinein, die Antwort kommt als JSON in einer Datei
  zurück, weil Quickshell auf stdout selbst protokolliert.
- **Modi:** `datei`, `dateien` (Mehrfachauswahl), `ordner`, `speichern` (mit Namensfeld).
- **Filter:** Muster (`*.png`) kommen direkt, MIME-Typen (`image/jpeg`) werden über
  `/usr/share/mime/globs2` in Muster übersetzt. Gefiltert werden nur Dateien – Ordner bleiben begehbar.
  Mehrere Filter hängen an einem Knopf zum Durchklicken.
- Die Fenstertitel sind fest (`Datei wählen`, `Speichern unter`, `Ordner wählen`), damit die
  Float-Regel in `hyprland.lua` greift.
- Damit die Programme das Portal überhaupt fragen: `GTK_USE_PORTAL=1` (GTK 3) und
  `GDK_DEBUG=portals` (GTK 4) in `hyprland.lua` – dort auch an systemd und D-Bus weitergereicht –,
  für Zen/Firefox `widget.use-xdg-desktop-portal.file-picker = 1` in der `user.js` des Profils.
- **Zurück zum GTK-Dialog:** die eine Zeile `org.freedesktop.impl.portal.FileChooser=dateien` in
  `portal/hyprland-portals.conf` löschen, `systemctl --user restart xdg-desktop-portal`.

## Testen
Nicht auf dem echten Bildschirm: Testaufbau mit Symlinks auf alle Dateien + eigenes `shell.qml`
(Background-Ebene auf DP-2, verschwommenes Wallpaper, `grabToImage`, Umgebungsvariable `AKTION`
mit JS). Der Test schreibt `dateien.json` – danach löschen.
