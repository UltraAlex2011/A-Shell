# Chronik (Kernfunktionen je Sitzung)

## bis 18.09.2026
Notch mit Dashboard, Launcher, Theme-/Wallpaper-Auswahl, Notizen, Lexikon; 13 Themes mit eigener Art;
Sperrbildschirm + SDDM-Theme; eingefrorene [[Laufzeit]]; Snake; Equalizer; Mikro-Echofilter;
Gaming-Modus; eigenes Cursor-Theme; UI-Sounds; Desk mit btop-/cava-/fetch-Nachbau; Minecraft-Theme
mit eigener Blockschrift.

## 19.09.2026
- CSVMusic-Absturz behoben (fehlendes Ausführrecht von QtWebEngineProcess).
- [[Stopify]]: MPRIS, Zufall während der Wiedergabe, Vorschau per Klick, flüssige Zeit/Regler,
  Leertaste global, HD-Cover, Sortierung nach Band/Albumfarbe/Titel, eigener Tag-Leser.
- Media-Tab ruckelt nicht mehr (Lyrics nur bei Songwechsel neu).
- Fetch-Karte: oben und unten gleicher Abstand.
- [[Einstellungen]]: Nachbau der DMS-Settings (Phasen 0–3), aus der Notch.
- Leiste und Dock gebaut und auf Wunsch wieder entfernt; [[Island]], [[Launcher]]-Erweiterungen,
  [[Dashboard]]-Tabs, [[Bildschirm-Rahmen]], Desktop-Uhr und Systemmonitor.
- [[Mitteilungen]]: eigener Dienst statt dunst, Popups aus der Notch, Zentrum als Schaltzentrale.
- Tasten: Mitteilungen SUPER+SHIFT+N, Notizen SUPER+SHIFT+Q.
- Aufräumen nach den [[Regeln]]: alles nach `~/A-Shell`, [[RAM-Budget]] ≈ 610 MB, eigene D-Bus-Bibliothek,
  Fremdwerkzeuge eingefroren, playerctl ersetzt, Waydroid-Reste entfernt.
- Screenshots, Bildschirmaufnahme (eigener Wayland-Client) und eigene Auswahl für Bildschirmfreigabe → [[Screenshots und Aufnahmen]].
- Waydroid-Reste entfernt; Feedback-Entwürfe gelöscht; Medientasten ohne playerctl.
- [[Dateien]]: eigener Dateimanager im Notch-Glas statt Dolphin (SUPER+N, Standard für Ordner),
  eigener `xdg-open`-Ersatz; Doku-Tresor färbt sich über App-Theming mit (Obsidian-Snippet).
- Speedtest aus der Notch (SUPER+SHIFT+I), wählt selbst den Server mit dem niedrigsten Ping.

## 20.09.2026
- [[Dateien]] kachelt jetzt wie ein normales Fenster (Float-Regel entfernt); schweben auf Wunsch mit SUPER+V.
- [[Tray]] als eigene Notch-Ansicht: Klick auf die Insel, Kontextmenüs im Shell-Look statt als
  fremdes Qt-Fenster. Easter Egg zog auf die Uhr um.
- Schwebende Fenster werden beim Öffnen geradegezogen: geerbte Kachelspalten (hoch und dünn) und
  alles, was über den Monitorrand hängt (`rescueFloating` in `hypr/hyprland.lua`).
- Jedes Theme bringt jetzt seine eigene **Form** mit – Rahmen, Ecken, Abstände, Blur, Schatten
  (`look` in `styles.js`, siehe [[Theme und Farben]]).
- Neues Theme **Titus** (Chris Titus Tech) samt [[Titus-Leiste]] und selbst gezeichneten Wallpapern.
- Meldungen stehen oben rechts statt in der Notch (in jedem Theme).
- Aufgeräumt: Steam, Dolphin-Daemon und `elephant` beendet; sieben verwaiste Stopify-Beobachter
  (87 MB) – Ursache repariert; Barrierefreiheits-Brücke aus (14 MB).
- `scripts/verbrauch.py`: wer verbraucht was, nach Zugehörigkeit gruppiert, mit ehrlichem PSS.
- btop-Nachbau bündelt alles Eigene unter „A-Shell" (Taste **b**).
- [[Dateien]]: Maus-Seitentasten gehen zurück/vor, Rahmenauswahl funktioniert wieder.
- Wallpaper-Miniaturen (`scripts/miniaturen.sh`, `Miniaturen.qml`): die Wallpaper-Auswahl steht
  sofort statt nach mehreren Sekunden → [[Theme und Farben]].
- Schatten-Einstellungen: der Gaming-Modus wird in den [[Einstellungen]] als Warnstreifen sichtbar
  (er hält Schatten/Blur/Animationen außer Kraft), Lichtrichtung wächst mit der Schattengröße,
  „Eigene Farbe“ erscheint nur bei Schattenfarbe „Eigene“.
- [[Desk]]: der Glow der Karten wird nicht mehr abgeschnitten (Rand wächst mit der Schattengröße),
  und der Deckkraft-Regler wirkt über den ganzen Weg statt ab 15 % am Anschlag zu stehen.
- [[Dateien]]: „Speichern unter …“ und „Datei öffnen …“ zeigen jetzt den eigenen Dateimanager.
  Eigenes FileChooser-Backend fuer `xdg-desktop-portal` (`scripts/dateiwahl.py`, D-Bus ueber die
  eigene Bibliothek), Dialogfenster `dateien/wahl.qml`, Filter aus MIME-Typen ueber `globs2`.
- [[Claude-Verbrauch]]: Nachbau von codenotch – Sitzungsfenster (5 h) und Woche als
  ineinanderliegende Ringe, in der Notch (**SUPER+SHIFT+C**), als [[Island]]-Widget und als freie
  Pille am Bildschirmrand. Zahlen direkt von `api.anthropic.com/api/oauth/usage` mit Qts eigenem
  `XMLHttpRequest`; im Minimal-Theme sieht die Pille 1:1 wie das Vorbild aus.
- Der Obsidian-Tresor bekommt jetzt das **ganze** Theme statt nur der Farben: Oberflächen- und
  Zierschrift, Eckradius, Pixel-Kanten, Ornamentfarbe für Tags/Zitate/externe Links
  (`scripts/app-farben.py`, siehe [[Theme und Farben]]).

## 23.09.2026

- **Design-Neubau** nach den Skills taste, impeccable und Emil Kowalski → [[Design-Neubau]].
  Eine Bewegungssprache (`Bewegung.qml`, `Anim`, `FarbAnim`, `Feder`), 142 Animationen umgestellt.
  Die Insel geht per Feder auf (99 % nach ~190 ms, 2 % Nachschwung) und zieht straff ohne
  Unterschwingen zu; der Inhalt kommt nach der Form von oben, unscharf und leicht kleiner, beim
  Zuziehen geht er zuerst. Lichtschein und Glanzlauf beim Aufgehen, Schatten unter der Insel,
  konzentrische Ecken (`Theme.islandRadius`, `Theme.inner`).
- Glaskante (`WindowFrame`): Licht von oben, Brechungslinie innen; die Kanten-Regler gelten weiter.
- Launcher, Theme-Wechsler (Farbkarten, Vorschau-Wechsel, Farbwelle), Wallpaper (Parallaxe, Zoom
  beim Setzen), Sitzung, Dashboard-Tabs (richtungsabhängig) neu; Tastenkappen, gleitende Auswahl,
  Druck-Feedback. Mitteilungskarten im Zentrum sind jetzt Glas.
- Behoben: der Launcher blieb leer, wenn die Programmliste nach dem Öffnen fertig wurde.
- Ruckeln beim Öffnen von Dashboard und Launcher behoben (Vorbau, keine Neuberechnung beim
  Öffnen) → [[Design-Neubau]] Runde 2.
- Alle Karten, Detailfenster, Medien-Tab und Sperrbildschirm mit neuem Kartengrund, der Daten zeigt
  (Sonne, Wetter, Cover, Last, Pegel); Deko-GIFs und alte Kartendeko gelöscht.
- Einstellungen und OSD im neuen Design.
- Lebende Kartenhintergründe: 24 eigene GPU-Motive, die die Daten der Karte zeigen und auf Maus
  und Klick reagieren (Dashboard, Detailfenster, Medien-Tab, Sperrbildschirm) → [[Design-Neubau]] Runde 3.
- **Jedes Theme hat seine eigenen Kartenanimationen**: 14 Sätze × 24 Motive, alle interaktiv,
  kaum noch Punkte (Ideen von awwwards: Tinte, Papierschichten, Aurora, Neon-Raster, M3-Formen,
  Pixel) → [[Design-Neubau]] Runde 4. Alte Einzel-Shader gelöscht.
- Behoben: Ränder und Ornamente verschwanden beim Öffnen/Schließen der Insel und kamen erst danach
  wieder (Glaskante hängt jetzt an der Inselhöhe, Ornamente sind eigene Eck-Stücke).

- Behoben: nach einem Theme-Wechsel Minimal ↔ andere lag das alte Dashboard noch bis zu 30 s über
  dem neuen (Lazy-Haltezeit) – jetzt `passt`, die unpassende Ansicht geht sofort.
- Claude-Pille am Rand ist versteckt, bis die Maus an ihre Stelle kommt; Klick klappt auf, Esc zu
  → [[Claude-Verbrauch]].
- Dateien: Rahmen-Auswahl auch aus Zeilen heraus; Löschen auf USB-Sticks ohne Papierkorb bzw. mit
  root-Ordnern → [[Dateien]].
- **Spiele/Downloads** (`~/A-Shell/system/`, einmal `sudo ~/A-Shell/system/install.sh`): sysctl nach
  CachyOS-Vorbild (kleiner Schreibpuffer gegen Download-Einbrüche, BBR, zram-freundlich, kein
  Split-Lock-Bremsen), zram = RAM mit zstd, THP-defrag defer+madvise, CPU-Regler für den
  Gaming-Modus (ersetzt `gaming-install.sh`). NVIDIA-Shader-Cache 12 GB per `environment.d`.
  Steam-Shader-Pre-Caching aus (`DisableShaderCache` in `config.vdf`) – Skyrim verarbeitete bei
  jedem Start 2,6 GB aufgezeichnete Pipelines (~5 min). Zurück: Steam › Einstellungen › Downloads.
- Steam-Downloads, zweite Runde (Logs ausgewertet): IPv6 gibt es im Heimnetz nur lokal (ULA von
  Apple-Geräten, kein Internet) – Steam „downgradete“ dann mitten im Download und hatte minutenlang
  keine Verbindung. IPv6 an „Wired connection 1“ aus (`nmcli … ipv6.method disabled`, zurück: `auto`).
  `system/steam_dev.cfg` (verlinkt): HTTP/2-Downloader aus, schneller mehr Verbindungen, 12 Shader-Threads.
  Die 12 GB NVIDIA-Shader-Cache sind Platz auf der SSD, kein RAM.
- **Feinschliff UI + Animationen**: Kartenmotive weichen jetzt automatisch dem Text (Uhrzeit, Titel,
  Netzwerk waren teils verdeckt), einheitliche Bewegung (Federn, Puls, keine eigenen Kurven mehr),
  Mitteilungen per schnellem Wisch weg, Fortschrittsbalken kriecht nicht mehr zurück, Launcher-Rand
  blendet aus, Weniger Bewegung greift überall → [[Design-Neubau]] Feinschliff.
- **Steam**: Beim Hovern über Shop/Bibliothek und bei „spielt jetzt“ kam ein großer schwarzer Kasten –
  das war `rescueFloating` in `hyprland.lua`, das Steams winzige Menüfenster auf halbe Monitorgröße
  (1280×936) aufzog. Steam wird dort jetzt übersprungen, für alle anderen bleibt die Rettung.
- **Theme-Ränder neu** (Drache, Cream, Dawn, Nord, Dracula, Catppuccin, Everforest, Kanagawa; Gruvbox,
  Tokyo Night und die schlichten Themes unverändert): die Ecken laufen jetzt AN der Kante entlang statt
  in die Karte hinein – Schuppenreihe mit Drachenauge, Spitzenborte mit Herz, Rosenranke, Raureif,
  Spinnennetz mit Spinne auf dem Faden, Wollknäuel mit Faden und Pfoten, Zweig mit Beeren,
  Hokusai-Welle mit Rolle. Vorher lagen Spinne, Netze, Rosen und Pfoten über Text → [[Design-Neubau]].


- **2026-09-23 – fetch-Widget folgt dem Theme sofort.** Es malte nach einem Themewechsel bis zu 30 s
  in den alten Farben: das „theme“-Signal von DeskTerm.qml kam, bevor apply-colors.sh
  `kitty/theme.conf` geschrieben hatte. `desk/fetch.py` schaut jetzt selbst alle 0,5 s auf die
  Änderungsmarke der Datei, `kitty-theme.py` schreibt sie atomar (tmp + rename) → [[Bauteile/Desk]].

- **2026-09-23 – Knacksen im Ton behoben.** pw-top zeigte hunderte Aussetzer (ERR). Zwei Ursachen:
  (1) Das Elgato-USB-Mikro gab den Takt vor (priority.driver 2100 > Ausgang 1009, Echo-Cancel hängt
  beide in einen Graphen) mit nur 256/128 Samples. (2) PipeWire lief ohne Echtzeit (kein rtkit,
  rtprio-Limit 0). Neu: `quickshell/audio/pipewire-a-shell.conf` (min-quantum 512) und
  `wireplumber-a-shell.conf` (Mikros priority.driver 500, headroom 256), verlinkt von verlinken.sh;
  `system/install.sh` legt `/etc/security/limits.d/95-a-shell-audio.conf` an (rtprio 95), dann setzt
  PipeWires module-rt die Echtzeit selbst – ohne rtkit-Paket. Prüfen: `pw-top`, Spalte ERR.

- **2026-09-23 – Bildschirmfreigabe (Discord): Wiederhol-Schleife abgefangen** (nur Symptom, Ursache siehe unten „Stream startete manchmal nicht“). Scheiterte der Stream am Anfang (NVIDIA-
  Puffer), fragte Discord sofort mit vielen neuen Sitzungen nach – die Auswahl ploppte immer wieder
  auf und nahm im Spiel die Tastatur, Discords Auswahl-Fenster hing. Jetzt bekommt so eine Serie
  automatisch dieselbe Antwort, nach 6 Wiederholungen ist 20 s Schluss (OSD). Neu: Discord
  „Fenster“ öffnet die Auswahl im Tab Fenster, „Bildschirm“ im Tab Bildschirme – dafür lauscht
  `scripts/freigabe-wache.py` am D-Bus → [[Bauteile/Screenshots und Aufnahmen]].

- **2026-09-23 – Discord stumm (nichts hören, nicht reden).** Kein Fehler in der Shell: PipeWire war
  um 18:43 für die Knacks-Reparatur neu gestartet worden, Discord (läuft seit 14:27) hat sich danach
  nicht neu verbunden – es tauchte gar nicht mehr als PipeWire-Client auf. Discord neu gestartet.
  Außerdem stand der Standard-Eingang wieder auf dem rohen Elgato statt „Mikrofon (gefiltert)“ →
  `scripts/echo-cancel.sh default`. **Merke:** nach jedem PipeWire-Neustart Discord neu starten.

- **2026-09-23 – Gelbe `hl`-Meldung oben rechts beim Anmelden.** Hyprlands Lua-Fehler: ein
  übriggebliebener `hyprland.start`-Handler der alten Kitty-Widgets (`desk-widget.sh`, ersetzt in
  a99970a) rief `script .. " all"` und `deskSync` auf – beides gibt es nicht mehr (nil). Handler
  aus `hypr/hyprland.lua` entfernt. Beim Reload fiel es nie auf, weil er nur beim Start läuft.

- **2026-09-23 – Discord-Stream startete manchmal nicht.** Ursache im Portal-Log: NVIDIA und
  Discord einigen sich nicht auf DMA-BUF („fixation failed“), xdph fällt mitten im Aufbau auf SHM
  zurück, verhandelt neu („Incompatible formats, renegotiate“) und reißt den Stream ab. Jetzt
  `force_shm = true` (+ `max_fps = 60`) in `hypr/xdph.conf`: gleich nur SHM, kein Wechsel.
- **2026-09-23 – Wallpaper-Wechsler: erst halbes Bild, dann Rutsch nach rechts.** `WallpaperView`
  setzte beim Öffnen erst die Liste, dann `current` → die aktive Scheibe zog sichtbar auf und das Bild
  glitt per `Behavior on x` nach rechts. Jetzt `current` zuerst, gleiche Liste wird nicht neu gesetzt,
  und während des Aufbaus (`aufbau`) sind die Feder-Animationen aus.
- **2026-09-23 – Markierter Text überall in Theme-Farbe.** GTK: Adwaita hat die Markierungsfarbe
  einkompiliert, `@define-color` reicht nicht → eigene `selection {}`-Regel in `vorlagen/gtk3.css` und
  `gtk4.css` (gtk.css hat Vorrang vor dem Theme; Qt-Apps folgen über `QT_QPA_PLATFORMTHEME=gtk3`).
  Browser: neues Ziel `browser` in `app-farben.py` schreibt je Zen/Firefox-Profil
  `chrome/a-shell-auswahl.css` (`::selection`) und importiert sie oben in userContent/userChrome.
  Terminal (kitty) und Shell-Eingabefelder nutzten den Akzent schon.
- **2026-09-23 – Wallpaper-Wechsler: Bild stand halb in der offenen Scheibe (zweiter Anlauf).**
  Ein abgeschaltetes `Behavior` hält eine schon laufende Feder nicht an – nach schnellem
  Schließen/Öffnen schrieb die alte Feder auf `x` weiter und ließ das Bild um eine halbe Breite links
  stehen. Jetzt hat das Bild keine eigene x-Animation mehr: `x` hängt an der Scheibenbreite
  (`offen` 0…1), ganz offen immer genau 0; Parallaxe als eigene Eigenschaft; beim Aufbau werden die
  Federn der Scheiben per `stop()` angehalten.
- **2026-09-23 – Zen: Adressleiste markierte weiter blau.** Zusätzlich zu `::selection` schreibt das
  Ziel `browser` jetzt `ui.highlight`/`ui.highlighttext` in `user.js` (Systemfarbe „Highlight“, die
  Adressleiste und Eingabefelder nutzen). Wirkt nach einem Neustart von Zen.
- **2026-09-23 – Bildwechsel je Theme.** Neuer Shader `wechsel.frag` (14 Stile) über
  `Uebergang.qml`: ersetzt den Kreis beim Hintergrundwechsel und den Akzent-Sand im Picker; die
  aufgezogene Scheibe entwickelt sich beim Blättern im Theme-Stil. → [[Theme und Farben]]
- **2026-09-23 – Themewechsel holt das letzte Wallpaper des Themes zurück.** `Theme.applyTheme()`
  bündelt die vier Wechselwege (vorher setzten Einstellungen/Automatik Matugen ohne dessen Form).
  Gemerkt in `theme-state.json`, per `neustart.sh` geprüft: übersteht den Neustart. Titus-Übergang
  1,7 → 0,95 s, Blättern im Picker 45 → 25 % der Theme-Dauer.
- **2026-09-23 – Mehrere Kompositoren, install.sh, Stick als Installationsquelle.** `Kompositor.qml`
  statt direkter Hyprland-Aufrufe; `wm/` mit niri, MangoWC, Sway/SwayFX, labwc, Wayfire aus einer
  Tastentabelle; Fenster-Animationen nach hakuspace (Hyprland `popin`, niri eigene Shader, Mango
  `zoom`); `install.sh` für Arch/Gentoo/NixOS; `stick.py` ersetzt `sichern.py` (kein Backup mehr,
  ohne Zustand/Musik/Git), Abgleich beim Einstecken über udev. → [[Kompositoren und Installation]], [[Stick]]
- **2026-09-23 – Hyprland-Sonderfunktionen überall.** Theme-Aussehen der Fenster (Rahmen, Ecken,
  Abstände, Schatten, Blur) für alle Kompositoren: `wm/bauen.py` baut deren Konfiguration bei jedem
  Themewechsel neu, `scripts/wm.py` lädt neu. Screenshots rasten überall außer labwc auf Fenster
  ein (`wm.py zustand`), Tastatur- und Kachel-Layout in der Island, Vollbild-Erkennung über
  foreign-toplevel, Freigabe-Dialog am wlroots-Portal. README.md im Projekt.
- **2026-09-23 – Sicherheit.** `system/sicherheit.sh` (Arch/Gentoo) und `sicherheit.nix` (NixOS):
  Firewall, sysctl-Härtung, gesperrte Module, Bootparameter, sudo/su, keine Coredumps, SSH,
  Microcode, optional AppArmor, Browser-Schutz; eigener Wächter (`waechter.py`) gegen Autostarts,
  sudo-Fallen, Downloads, veränderte Systemdateien und bekannte Lücken. → [[Sicherheit]]
- **2026-09-23 – Zen in der A-Shell.** Zen-`chrome/`-Ordner (eigenes CSS + Mods) und
  `zen-themes.json` liegen jetzt in `zen/`, Symlinks ins Profil über `verlinken.sh`;
  tote Nebula-Importe entfernt. → [[Zen]]
- **2026-09-23 – GitHub.** Privates Repo UltraAlex2011/A-Shell angelegt und alles hochgeladen (lokal `master` → GitHub `main`). → [[Stick]]
- **2026-09-23 – Zen-Erweiterungen.** Die sechs .xpi liegen in `zen/erweiterungen/`, `verlinken.sh` legt fehlende ins Profil; Einstellungen nur als Export (ohne private Daten). → [[Zen]]

- **2026-09-24 – Mikrofon wieder Standard.** Discord bekam kein Mikro mehr durch, unter Windows ging es.
  Alles Mikro-Eigene entfernt: Echofilter (`audio/echo-cancel.conf`, `quickshell-echo.service`,
  `scripts/echo-cancel.sh`) und die Takt-Regel `audio/wireplumber-a-shell.conf`. Standard-Eingang
  ist wieder das Elgato direkt. `pipewire-a-shell.conf` (min-quantum 512 gegen Knacksen) bleibt.

- **2026-09-24 – Knistern in Discord-Stimmen.** Zwei Ursachen: (1) Discord (WebRTC) zog PipeWire auf
  den Mindesttakt 512 (10,7 ms); neben einem Spiel riss der Puffer ab (ERR in pw-top), dazu knackte
  jeder Taktwechsel. Takt jetzt fest 1024 (`audio/pipewire-a-shell.conf`, quantum = min-quantum),
  in den Einstellungen umstellbar. (2) Der EQ-Vorverstärker rechnete nur mit dem größten Regler;
  überlappende Bänder summieren sich (alle +12 → +20 dB) und laute Stimmen übersteuerten.
  `equalizer.py` tastet jetzt die echte Filterkurve ab (+0,5 dB Reserve). → [[Audio]]
- **2026-09-24 – Einstellungen Phase 3 fertig.** Audio-Seite (Geräte, Programme, Puffer), OSDs für
  Mikro und Caps Lock mit Schaltern je Anlass, Sounds je Ereignis, Media-Player-Seite (Spektrum,
  Cover, Lyrics-Quellen, ausgeschlossene Player). Toter Echofilter-Schalter entfernt. → [[Einstellungen-Plan]]
- **2026-09-24 – Stick = GitHub.** `stick.py` spiegelt jetzt genau die von Git verfolgten Dateien plus `.git`
  (Musik mit, `laufzeit/`/`zustand/` nicht), Sperre in `$XDG_RUNTIME_DIR`, kein `STAND.txt` mehr. → [[Stick]]
- **2026-09-24 – Einstellungen Phase 4 (Hardware).** Bildschirme (Anordnung, Modus, Skalierung, Drehung,
  Profile, 15-s-Rückfrage), Nachtlicht, Zuordnung von Notch und Popups, Tastenkürzel-Editor, Tastatur,
  Maus & Touchpad, Energie (Leerlauf, Bereitschaft, Power-Menü), Akku. Neu: `waylandlib.py` (aus
  `aufnahme.py` gezogen), `bildschirme.py`, `bildschirmdienst.py`, `hardware.py`, `Hardware.qml`;
  `hyprland.lua` lädt `~/.local/state/quickshell/hw.lua`. → [[Hardware]]
- **2026-09-24 – Einstellungen Phase 5 (Netzwerk).** WLAN, Ethernet, VPN (WireGuard-Import), Mobilfunk,
  Bluetooth – alles über `scripts/netz.py` direkt per D-Bus; `systemstatus.py` darin aufgegangen
  (Insel-Widget nutzt `netz.py vpn|bt-kurz`). Dieser PC hat kein WLAN/Bluetooth: dort nur trocken getestet. → [[Netzwerk]]
- **2026-09-24 – fastfetch-A färbt sich mit.** `afetch` druckte das A mit festem RGB (Akzent zum
  Druckzeitpunkt) – kitty färbt beim Wallpaper-Wechsel nur Palettenfarben um, also blieb das A im
  offenen Terminal alt. Jetzt Palettenfarbe 4 (= Akzent, `kitty-theme.py`), ebenso die Desk-Karte
  (`desk/fetchinfo.py`). `afetch`, `config.jsonc`, `spin-a.py` lagen außerhalb des Projekts →
  jetzt `fastfetch/`, verlinkt von `verlinken.sh`. Einmal gemessen: Farben kamen 78 s nach dem Wechsel;
  alle Schritte dauern < 0,5 s – vermutlich hat ein Neuladen der Shell (Arbeit an Phase 5) die Berechnung unterbrochen.
- **2026-09-24 – btop, cava und fetch schöner.** „Instrument statt Zeichensatz“: btop-Graphen als
  Kurven mit aufsteigendem Licht (warm über 80 %), Balken als Pillen; cava mit Verlauf und fallenden
  Spitzen (eine Schleife statt 70 FrameAnimations – gleiche CPU wie vorher); fetch-A als echter Umriss,
  Füllinien, Farbpunkte. `afetch` braucht kein fastfetch mehr (eigene Infos aus `fetchinfo.py`). → [[Desk]]
- **2026-09-24 – Einstellungen Phase 6 (Konten & Sicherheit).** Benutzer über AccountsService (`scripts/konten.py`,
  `dbuslib` kann jetzt polkit-Nachfragen erlauben), Sperrbildschirm-Optionen + Profilbild, SDDM-Theme und
  Autologin per pkexec. Das SDDM-Theme war bisher nie installiert. → [[Konten]]
- **2026-09-24 – fetch wieder im alten Look.** Neues fetch-Design (Vektor-A, Punkte) auf Wunsch zurück;
  `afetch` bleibt ohne fastfetch (gleiche Ausgabe aus `fetchinfo.py`). → [[Desk]]
- **2026-09-24 – Einstellungen Phase 7 (Programme).** Standard-Apps je Kategorie (`standardapps.py`),
  XDG-Autostart (`autostart.py`), Fensterregeln über `hw.lua`, App-ID-Zuordnungen (`Aktion.eintrag`).
  `nm-applet` startete doppelt (hyprland.lua + XDG-Autostart) – der Aufruf in hyprland.lua ist raus. → [[Programme]]
- **2026-09-24 – fetch-A immer in Theme-Farbe.** `kitty/theme.conf` stand auf dem Nord-Akzent, obwohl das
  Theme grün war (fremde Instanz mit Theme.qml hatte sie überschrieben). Neu: `scripts/kitty-abgleich.py`
  + Prüfung in `Theme.qml` alle 3 s – repariert sich nach ~5 s selbst. → [[Theme und Farben]]
- **2026-09-24 – Einstellungen Phase 8 (Datum, Zeit & Region).** `Zeit.qml` ersetzt ~20 feste `de_DE`/`hh:mm`
  (Uhren, Kalender, Meldungen, Sperrbildschirm); 12/24 h, Wochenbeginn, Kalenderwochen, Zeitzone/NTP und
  Systemsprache über `region.py`. „12-Stunden-Uhr“ des Sperrbildschirms ist jetzt global. → [[Region]]
- **2026-09-24 – Holer.** Eigener Video-Downloader (URL → MP4 nach `~/Videos`): direkte Dateien,
  HLS/DASH, eingebettete Videos auf Seiten; DRM wird erkannt und abgelehnt. `holer` im Terminal,
  Fenster im Entpacker-Stil. ani-cli: Standard jetzt englische Synchro (`~/.bashrc`, `ani-jp` = Japanisch). → [[Holer]]
- **2026-09-24 – Einstellungen Phase 9 (System).** Fenster & Lücken mit Layout; System-Updates ohne root und ohne
  pacman-contrib (eigener vercmp); eigener Zwischenablage-Verlauf statt cliphist (Launcher „#“, Super+Shift+V);
  Terminal-Sitzungen; Drucker (CUPS-Werkzeuge); Plugin-System mit Beispiel „Tomate“. → [[Plugins]], [[System]]
- **2026-09-24 – Einstellungen Phase 10 (Über) – Plan komplett.** Diagnose (`scripts/diagnose.py`), Log-Ansicht,
  Rückfrage vor „Alle Einstellungen zurücksetzen“. Behoben: die Rechner-Karte blieb leer, wenn kein anderes
  Widget SysInfo beobachtete. Damit sind die Phasen 0–10 des DMS-Nachbaus durch. → [[Einstellungen-Plan]]
- **2026-09-24 – niri und MangoWC eingerichtet.** Beide neu installiert (niri 26.04, mango 0.17.3):
  Konfigurationen mit `wm/bauen.py` gebaut und mit `niri validate` / `mango -p` geprüft,
  Portale + xdpw-Konfiguration verlinkt. Behoben: Mango meldete Pause/Play als Tastenkonflikt. → [[Kompositoren und Installation]]
- **2026-09-24 – Feste Arbeitsflächen.** `hypr/hyprland.lua`: Arbeitsfläche 2 immer auf DP-3 (Hauptbildschirm),
  1 und 9 immer auf DP-2 – unabhängig davon, wo die Maus steht (`hl.workspace_rule` mit `monitor`).
- **2026-09-24 – Abmelden unter niri/MangoWC.** Abmelden hing auf schwarzem Bildschirm mit blinkendem Cursor:
  `loginctl terminate-session` tötete auch den sddm-helper, SDDM wertete das als Absturz („Process crashed“) und
  startete den Greeter nicht neu. Behoben: `Kompositor.abmelden()` beendet jetzt den Kompositor selbst. → [[Kompositoren und Installation]]
- **2026-09-24 – Office-VM ausprobiert und wieder entfernt.** Echtes Word/Excel/PowerPoint per Windows-VM
  (QEMU/KVM + FreeRDP-RemoteApp) mit unbeaufsichtigter Windows-11-Installation. Windows wurde fertig, aber
  das angelegte Konto landete in keiner Gruppe, also ohne Adminrechte. Deshalb liefen die Einrichtungsbefehle
  nie. Nach mehreren Stunden und fünf Versuchen auf Wunsch abgebrochen, Code und VM gelöscht (Stand im
  Git-Verlauf, Commit 2b9772c).
- **2026-09-24 – Ränder, Schatten, Transparenz getrennt.** Einstellungen > Oberfläche hat jetzt je eine Karte
  „Shell“ und „Fenster“: Deckkraft, Ränder (Deckkraft/Helligkeit) und Schatten lassen sich für die Shell und
  die Fenster separat einstellen; Fenster können aktiv/inaktiv durchsichtig sein. → [[Einstellungen]]
- **2026-09-24 – Tresore in Dateien.** Verschlüsselte Ordner mit Passwort: Rechtsklick → „Neuer Tresor …“,
  Doppelklick + Passwort öffnet, „Sperren“ schließt. AES-256-GCM aus dem Kernel + scrypt, nur Standardbibliothek;
  offen liegt der Inhalt nur im RAM, ein kleiner Dienst verschlüsselt alle 10 s zurück. → [[Tresor]]
- **2026-09-24 – Bildschirme in niri und MangoWC.** Beide stellten den zweiten Bildschirm links vom
  Hauptbildschirm auf (Anschlussreihenfolge). `wm/bauen.py` schreibt jetzt dieselbe Anordnung wie Hyprland
  in die Konfigurationen; niri startet auf dem Hauptbildschirm. → [[Kompositoren und Installation]]

## 25.09.2026
- **Lebende Kante.** Der Rand der geschlossenen Insel zeigt laufende Vorgänge als Fortschritt:
  Aufnahme, Akku laden, Kopieren im Dateimanager, Tomate-Timer (bis zu 4 Segmente). Eigener Stil
  für Minecraft, Cream, Dracula, Nord, Minimal; im Titus-Theme als `[####----]` in der Leiste.
  → [[Lebende Kante]]
- Lebende Kante: jetzt alle Themes mit eigenem Stil (Dawn Sonne, Catppuccin Blasen, Gruvbox
  Zündschnur, Everforest Ranke, Kanagawa Welle, Tokyo Night Glitch, Drache Schuppen, Matugen Fluss).
- **Sonnenlicht-Kante.** Das Licht auf Notch-, Panel-, Karten- und Knopfkanten folgt dem Sonnenstand:
  morgens warm von links, mittags oben, abends orange von rechts, nachts gedimmtes Mondlicht. Kanagawa
  mit Papierlaternen, Tokyo Night nachts Neon-Pink von unten, Minimal nur der Winkel. → [[Sonnenlicht-Kante]]
- **Fokus-Komet.** Fokus per Taste zieht einen kurzen Lichtschweif von der alten zur neuen Fensterkante,
  der Rand des Ziels leuchtet auf. Minecraft wirft eine Enderperle, Everforest schickt ein Glühwürmchen,
  Titus springt hart mit Cursorblock. → [[Fokus-Komet]]
- **Discord-Stream flackert (abwechselnd aktuelles und ~1 s altes Bild).** Ursache beim *Anschauen*:
  Discord dekodiert Streams (H.265/H.264) über Chromiums VA-API, und die geht auf NVIDIA an
  `libva-nvidia-driver` (`nvidia_drv_video.so` im Discord-GPU-Prozess) – der gibt alte Bildpuffer
  zwischen die neuen. Aufnahme-Seite (Hyprland → xdph → Discord) kopiert nachweislich immer volle Bilder.
  Jetzt `quickshell/scripts/discord-schalter.py`: setzt `chromiumSwitches`
  `disable-accelerated-video-decode` in `~/.config/discord/settings.json` (bei jedem Hyprland-Start,
  weil Discord beim Beenden seinen alten Stand zurückschreibt). Dekodieren läuft dann auf der CPU.
  → [[Bauteile/Screenshots und Aufnahmen]]
- Fokus-Komet: auch mit der Maus (Hyprland-Ereignis `window.active`), schnelles Wechseln biegt den Kometen
  mit Schwung um, statt ihn springen zu lassen. Der Schweif ist jetzt die echte Spur des Kopfs.
- Fokus-Komet schlägt schneller ein: Flugzeit nach Weg (nebeneinander ~150 ms), Einschlag bei 97 % des Wegs.
- **Kopier-Geist.** Nach dem Kopieren fliegt ein halbdurchsichtiger Schnipsel (Textanfang, Bild,
  Dateiname) vom fokussierten Fenster im Bogen in die Insel, die Insel nickt. Café: Kaffeebohne,
  Rosengarten: Blütenblatt, Blockwelt: Item-Aufsammeln mit eigenem Plopp. → [[Kopier-Geist]]
- Kopier-Geist: jedes Theme hat ein eigenes Motiv und eine eigene Flugart. Fliegt nur noch, wenn
  kopierter Text genau der markierte ist (Roblox legte von sich aus etwas in die Ablage).
- Fokus-Komet: jedes Theme hat jetzt ein eigenes Motiv (Kaffeedampf, Sternschnuppe, Nordlicht, Blitz, Blasen,
  Zündschnur, Tuschepinsel, Glitch, Feuer, Linie …), Vorschau per `qs ipc call komet vorschau <theme>`. → [[Fokus-Komet]]
- **Sammelkarte.** Fastfetch als Sammelkarte mit Holo-Folie, die der Maus folgt; Uptime = HP, Pakete = ATK,
  RAM = Gewicht, unter 400 MB A-Shell-RAM goldene Karte. S speichert als PNG + Zwischenablage. Gruft: Tarotkarte,
  Blockwelt: Item-Tooltip, Café: Speisekarte, Titus nüchtern. Launcher „karte“. → [[Sammelkarte]]
- **Tinten-Wechsel.** Theme-Wechsel ohne Flackern: Standbild, darunter wird umgestellt, dann breitet
  sich das neue Theme vom Klick aus, Wallpaper-Konturen zuerst. Jedes Theme eigen (Gruvbox verbrennt,
  Nord gefriert, Blockwelt wird abgebaut, Titus schreibt neu …). → [[Tinten-Wechsel]]
- **cava ruckelt nicht mehr beim Fenster-/Monitorwechsel.** Ursache: der Fokus-Komet legt kurz eine
  Vollbild-Ebene an, `deskPause()` hielt cava dadurch für verdeckt und startete `spektrum.py` jedes Mal
  neu. Komet zählt nicht mehr als Verdeckung, kurze Pausen beenden den Analysator nicht. Die
  Spitzen-Striche über den Balken sind weg. → [[Desk]]
- **RAM:** verwaiste `freigabe-wache.py`-Kopien (≈ 60 MB) nach Shell-Neustarts beseitigt, nur noch
  NVIDIA-EGL statt zusätzlich Mesa/LLVM (~7 MB je Instanz). → [[RAM-Budget]]
- **Harmonische Signale.** Läuft Musik in Stopify, kommen Meldungs- und Theme-Sounds in der Tonart des
  Songs und auf dem nächsten Schlag, die Insel pulsiert mit. Tonart (Krumhansl) und Schläge (Bass-Einsätze,
  DP) einmal je Song in `harmonie.py`. Blockwelt: Notenblock, Café: Türglocke, Titus: Sinus, sonst Glas. → [[Harmonische Signale]]
- Harmonische Signale gehen jetzt mit jedem Player: ohne Datei (Spotify, Browser) hört `harmonie.py --live`
  den Ausgang mit (~2 % CPU, nur solange Musik spielt). Beim ersten Test kam nichts, weil Spotify lief und
  „Nicht stören“ an war.
- **Songlinie** (Island-Widget): ganzer Song als Wellenform, Gespieltes gefüllt, Refrains aus den
  Lyrics erkannt; Klick = Refrain/Stelle, Rad = nächster Refrain. Jedes Theme ein eigenes Motiv
  (Hokusai-Welle, Neon-Skyline, Redstone, Blutband, Drachenrücken, Gletscher …). → [[Songlinie]]
- **RAM, 2. Runde:** Launcher baute beim Start seine Liste ~85× neu (+105 MB → +23 MB), Speicherbereinigung
  nach dem Schließen von Notch-Ansichten, btop-Nachbau baut Kurven nicht mehr jede Sekunde neu, NVIDIA-Messung
  nur noch, solange btop sichtbar ist (−22 MB). Haupt-Shell frisch 259 → 213 MB. → [[RAM-Budget]]
- **Prozess-Stadt:** im btop auf dem Desktop ist der Prozess-Kasten eine 3D-Stadt (Schrägansicht):
  Breite/Tiefe = RAM, Höhe = CPU, Fenster = Threads, Rauch = schreibt, Verkehr = Netz, A-Shell als ein
  Bau mit Wimpel, Rad scrollt die Straße, Klick/Rechtsklick/t/K wie btop. Jedes Theme eigene Bauten
  (Neonstadt, Voxel, Gläser, Wald, Rosen, Eiskristalle, Kathedralen, Kartontürme, Hi-Fi, Pagoden, Burg,
  Drahtgitter, Quader, klassische Stadt). Nebenbei behoben: Rahmen und Text des btop-Nachbaus liefen
  auseinander (Zellbreite hing an der Ersatzschrift fest). Zwei Vorversuche (Treemap im Prozesse-Fenster,
  flache Skyline-Karte) sind wieder raus. → [[Prozess-Stadt]]

## 26.09.2026
- **APK-Launcher** (`apk/apk`, reines Bash): Android-Spiele im offiziellen Google-Emulator (nutzt die RTX 3060;
  Waydroid verworfen, weil auf NVIDIA nur Software-Grafik). `apk laden` nimmt .apk/.xapk/.apks samt OBB,
  `apk raus` sichert vorher App + Spielstand nach `zustand/apk/`, beim nächsten Laden kommt der Stand
  automatisch zurück (neue App-Kennung wird umgeschrieben). Doppelklick auf eine APK lädt und startet sie.
  Emulator/Abbild fest versioniert mit Prüfsumme in `laufzeit/android/`. Gelernt: `adb exec-in` kehrt zurück,
  bevor tar fertig ist → erst hochladen, dann entpacken; `adb shell` schluckt stdin. → [[APK-Launcher]]
- **Turbo** (`turbo/`): eigener Download-Beschleuniger – teilt Dateien in Stücke und lädt über bis zu
  16 Verbindungen (keep-alive, Fortsetzen nach Abbruch, weniger Verbindungen bei 429/503). Zen-Erweiterung
  hält Downloads an und übergibt sie; kann der Server keine Stücke oder ist die Datei < 8 MB, lädt Zen normal
  weiter. Gedrosselter Testserver: 1 → 13–19 MB/s. Der Wirt steht systemweit (nicht `~/.mozilla`, das würde
  Firefox umstellen). Offen: wie die unsignierte Erweiterung in Zen geladen wird. → [[Turbo]]
- **Discord-Stream ruckelt (~1 Bild alle 2 s).** `discord-schalter.py` wirkte nur einen Start lang: der
  Discord-Client setzt `chromiumSwitches` in `settings.json` bei jedem Start auf `{}`. Log zeigte den
  Electron-Hardware-Decoder (erst H.265, dann H.264) mit „Too many frames backed up in the decoder“.
  Ersetzt durch `quickshell/scripts/discord-start.sh` (Schalter auf der Kommandozeile), `appDiscord`
  und `discord.desktop` zeigen darauf; Hook in `hyprland.lua` entfernt.
  → [[Bauteile/Screenshots und Aufnahmen]]
- **APK ohne virtuelles Handy** (2026-09-26): Emulator läuft jetzt unsichtbar (`-no-window -share-vid`),
  das Spiel erscheint in einem eigenen Wayland-Fenster `apk/fenster/spielfenster` (C, 40 KB, 2 MB RAM):
  Bild ohne Kopie aus `/dev/shm` an den Kompositor, Drehen/Skalieren macht Hyprland, Maus/Tasten über
  die Emulator-Konsole. Kein Handy-Rahmen, keine Werkzeugleiste; Spiel verlassen/Fenster zu → Android
  wird eingefroren. `apk spiel.apk` lädt und startet direkt. → [[APK-Launcher]]
- **APK-Doppelklick ging nicht** (2026-09-26): `apk.desktop` hatte `Exec=apk`, die Sitzung kennt
  `~/.local/bin` nicht → nichts passierte; `.xapk` galt als unbekannte Datei → Programmauswahl.
  Jetzt fester Pfad + eigene Dateitypen. Minion Rush stürzte danach ab: ARM-Übersetzung kennt
  SEVL/WFE nicht → `apk/arm/armflicken` ersetzt sie nach der Installation durch NOP; anschließend
  Emulator-Absturz im NVIDIA-Treiber durch Vulkan → Emulator läuft mit `-feature -Vulkan`. → [[APK-Launcher]]
- **Spielfenster: Farben + Eingabe** (2026-09-26): Bild war BGRA statt RGBA (Minion Rush braun statt
  blau); Klicks kamen nie an (Zeigerkoordinaten der Unterfläche ohne Versatz); WASD/Pfeile wischen
  jetzt, F9 schaltet auf Texteingabe. Test mit eigener uinput-Testmaus + `SPIELFENSTER_PROTOKOLL=1`.
- **Minion Rush reagierte nicht auf Klicks** (2026-09-26): Konsolen-Berührungen sind für Android
  „Touchscreen + Stift“, Unity ignoriert das. Neu `apk/finger` – eigener uinput-Finger-Touchscreen im
  Gerät, das Spielfenster schickt Berührungen dorthin. Geprüft: 3 Tipps → Alter +3.
- **Spielfenster: volle Steuerung** (2026-09-26): 10-Finger-Touchscreen (`apk/finger`), Maus
  halten/ziehen gebündelt je Zeiger-Bild, Rad = scrollen, Strg+Rad = zoomen, Tastenbelegung je Spiel
  mit Einblendung (F1/F2), WASD-Joystick, Maus-Kamera mit gefangenem Zeiger (F3). Android bekommt
  6 statt 4 Kerne. Getestet über den neuen Testeingang (stdin), nicht mit echter Maus. → [[APK-Launcher]]
- **SubwaySurfer.apk startete nicht** (2026-09-26): eine anders signierte Fassung von
  `com.kiloo.subwaysurf` war schon installiert → Android lehnte ab, `apk` brach beim Doppelklick
  stumm ab. Jetzt: alte Fassung sichern, entfernen, neue installieren, Stand zurück; Fehler als Meldung.
- **APK: Spiele-Ordner, Sichern beim Schließen, Ladeanzeige, kein Wisch-Cooldown** (2026-09-26):
  `~/Documents/Android-Spiele/<Name>/` mit App, Spielständen, Tastenbelegung, Info; beim Schließen
  (auch kill -9) HOME → sichern → Android aus; Ladefenster mit Schritt + Sekunden; WASD-Wischen in
  einer Warteschlange (8 von 8 schnellen Tastendrücken kommen an). → [[APK-Launcher]]
- **Subway Surfers: Drift + Abstürze** (2026-09-26): Die Wisch-Warteschlange holte gehämmerte Tasten
  nach → Figur driftete. Jetzt jeder Druck sofort ein eigener Finger (32 ms). Abstürze: die APK war
  eine Mod mit Cheat-Menü („poison.modz“), dessen Bibliothek im Emulator nicht lädt – Original-APK nehmen.
  Android-Uhr wird nach dem Aufwachen auf PC-Zeit gestellt.
- **Subway Surfers (Mod) stürzte bei jedem Start ab** (2026-09-26): Das Cheat-Menü wendet gespeicherte
  Schalter beim Start an und ruft dabei eine Funktion, die seine eigene Bibliothek unter anderem Namen
  anbietet. `apk` erkennt solche Menüs bei der Installation und legt die Schalter vor jedem Start beiseite.
- **Nothing-Theme** (2026-09-27): Nachbau des Nothing Phone – Schwarz, Weiß als Akzent, Rot als
  Tupfer, eigene Punktschrift (NDot-Nachbau aus dem Blockschrift-Raster), deckende Flächen mit
  Haarlinie (`flat`), Punktmatrix-Uhr (`zierUhr`), 24 Kartenmotive aus Glyph-Streifen und Innenleben,
  eigene Motive in allen Theme-Bausteinen, Glyph-Piep, vier selbst gezeichnete Wallpaper (bauen sich
  bei leerem Ordner selbst nach, Titus jetzt auch offscreen). → [[Theme und Farben]]

## 30.09.2026
- **Eigene Freigabe-Auswahl ausgebaut**: Teilen lief damit nie zuverlässig. Hyprland nimmt wieder
  `hyprland-share-picker`; FreigabeView, freigabe.sh/-wlr.sh/-wache.py und xdpw.config sind weg.
  → [[Screenshots und Aufnahmen]]
- **Atelier** (27.–30.09.2026): eigenes Design-Werkzeug (SUPER+SHIFT+A) – Bilder, Videos oder leere
  Leinwand mit 351 selbst geschriebenen Shader-Ebenen: Mozayk-Mosaik, Effekte nach Endless Tools,
  Generatoren nach playgrnd und Book of Shapes, Bauhaus-Kacheln, Formen/Sticker, Text-/Logo-Effekte nach
  gfxwrld (Chrom, Feuer, Schleim …), 90 Punktmatrix-Animationen, audio-reaktive Module nach Sketch Tools
  (eigene Klanganalyse, BPM), Zeichnen, Verschieben/Skalieren/Drehen jeder Ebene, 18 Mischmodi,
  Export in alle gängigen Bild-/Videoformate. → [[Atelier]]

## 30.09.2026
- Material-Rollen für jedes Theme (`material.py`, Handpaletten), Terminal wieder mit echten Farben.
- Deckende Notch nicht mehr grell (Aufhellen blendet mit der Deckkraft aus).
- Discord und Spotify in den Theme-Farben (eigener Lader, live).
- Launcher: Sektionen/Reiter, Favoriten, Steam-/Prism-Spiele, Aktionen, Fenster, Einheiten, Sitzung, Web-Kürzel.
- Terminal: Prompt mit Linien, Vervollständigung, neue fetch-Karte, kitty-Look ([[Terminal]]).
- Notch-Schatten rundum in Theme-Farbe, nur außen; fetch-Kasten so hoch wie das A, neues A
  (Viertelblöcke, 3D-Schattierung in Theme-Farben), Desk-fetch im selben Look.
- A ohne Streupixel, Desk ohne Lücken, Theme-Farben aus der eigenen Welt, Prompt-Kopf nur einmal,
  Tippen während der Drehung, Launcher startet mit Kategorien.
- LazyVim gelöscht; eigener Neovim-Aufbau ohne Plugins: Leertasten-Menü, Dateibaum, Schnellsuche mit
  Vorschau, Git-Zeichen, Statusleiste/Tabs, Startseite, Spickzettel, Farben live aus dem Theme ([[Neovim]]).
- **Dateien:** mehrfach öffnen gibt neue Fenster statt Tabs (ein Prozess), Dateien auf Tab-Reiter ziehen
  (drüberhalten wechselt), „Im Ordner anzeigen“ aus Zen öffnet Dateien statt Dolphin (eigenes
  `FileManager1`). Sticks umbenennen/übernehmen: `system/laufwerkname.py` → [[Dateien]], [[Stick]]
- Kitty in kleinen Fenstern: afetch prüft jetzt die Breite (nur Kasten / nichts) und bricht die Drehung bei
  Größenänderung ab → [[Terminal]]
- **iPhone am PC:** `usbmuxd`, `gvfs-afc`, `gvfs-gphoto2` installiert, gekoppelt. **Dateien:** neuer
  Abschnitt *Geräte & Netzwerk* (iPhone, Handys, Kameras, „Mit Server verbinden …“ für sftp/ftp/WebDAV,
  gemerkte Server), und alles, was an fehlenden Schreibrechten scheitert, geht jetzt als Admin
  (Neu, Umbenennen, Kopieren/Verschieben, Rechte, Löschen, Als Admin bearbeiten) → [[Dateien]]
- **[[Zentrale]]** (30.09.): eDEX-Leitstand auf Arbeitsfläche 4 (nur DP-3) in Theme-Farben – System,
  Netz, Globus, eigenes Terminal (pty + eigene Steuerfolgen), Dateien, QWERTZ-Tastatur.
- **Kacheln** (30.09.): eigenes Tiling-Layout `lua:raster` (`hypr/kacheln.lua`) statt dwindle –
  alle Fenster gleich groß (erster Versuch „zentrum“ mit Hauptfenster verworfen).
  Wechsel 4 ↔ 2 ruckelte, weil die Desk-Fenster jedes Mal neu gebaut wurden → jetzt nur ein-/ausgeblendet ([[Desk]]).
  Sticks: A-Shell-Stick heißt jetzt „Alles“ ([[Stick]]), der 7,5-GB-Stick „websites“.
- **Unendlich** (01.10.): unendlicher Desktop (`hypr/unendlich.lua`) nach dem Vorbild
  hyprland-infinitie-desktop-v2, aber ganz in Hyprland-Lua statt Python/evdev. SUPER+SHIFT+Y an/aus,
  SUPER+ALT+Ziehen/Pfeile verschiebt die Leinwand, SUPER+Pfeile holt Fenster in die Mitte.
- **Farben** (01.10.): Varianten je Theme, eigene Paletten, Schwarz-Modus (auch in der Theme-Leiste),
  jede Farbe einzeln, eigene Farben je Programm; Schatten-Farbwahl repariert (galt in Minimal/Nothing und
  auf den Desk-Karten nicht) → [[Theme und Farben]]. Neu einstellbar: cava ([[Desk]]), Notch-Uhr,
  Wetter-Einheiten (°F, m/s, mph, Beaufort), [[Lyrics]], Motiv je Dashboard-Karte.

## 01.10.2026
- Kumpel: Coucou-Nachbau (Pinguin/Katze/Tiger) in der Notch zeigt Claude-Code-Sitzungen,
  Freigaben per Klick, Fragen an Claude; SUPER+SHIFT+K. Hook von Hand in `~/.claude/settings.json`.
  Nachgebessert: Leinwand reicht über beide Bildschirme (Fenster ziehen still um statt zu verschwinden),
  Kamera mit Zoom (SUPER+ALT+Mausrad/Plus/Minus/0), Fahren mit SUPER+ALT+Rechtsklick, SUPER+ALT+Linksklick
  zieht nur ein Fenster.
- **Alles einstellbar** (01.10.): neue Seiten Effekte, Terminal, Stopify, Dateien, Holer, Notizen, Lexikon,
  Speedtest, Titus-Leiste; Gaming-Modus je Maßnahme, Fenster-Animationen, Zeigergröße, Kachelform,
  Insel-Feder, Größe je Notch-Ansicht, OSD, Wallpaper-Übergang, Sperrbildschirm, btop/fetch/Zentrale,
  Lautstärke je Klanggruppe → [[Einstellungen]]
- Unendlich überarbeitet: Zoom über die Monitor-Skalierung (Fenster bleiben gleich groß, man sieht
  nur mehr Leinwand), fließend mit dem Lupen-Zoom überblendet; neue Fenster schweben sofort (Fensterregel)
  auf einem freien Platz statt gekachelt; kein Einrücken mehr beim Einschalten; Einrasten an Nachbarn,
  Fahren mit Schwung, kurzes „Atmen“ beim Umschalten.
- Unendlicher Desktop auf Wunsch wieder komplett entfernt (`hypr/unendlich.lua`, Tasten SUPER+SHIFT+Y und
  SUPER+ALT+…, Doku); SUPER+Pfeile ist wieder normaler Fokus.
- Kacheln (`lua:raster`, `hypr/kacheln.lua`) am 01.10. komplett entfernt, zurück auf normales Hyprland-Tiling
  (dwindle, Insel schaltet dwindle ↔ master). Anlass: nach dem Flächenwechsel waren Fenster öfter nur zum Teil
  gezeichnet (Kitty: Text auf neue Breite umgebrochen, aber nur ~410 px gemalt, Rest Blur). Tasten SUPER+K/J und
  Einstellung „Form der Kacheln“ sind mit raus.

## 02.10.2026
- [[Code Hub]] (01.–02.10.): zweites Gehirn für Claude Code. Vault `~/CodeHub` (Obsidian, eigenes Git-Repo),
  Karten je Projekt automatisch aus Doku + Kopfkommentaren, SQLite/FTS5-Index, MCP-Server `codehub`
  (5 Werkzeuge), Hooks (Live-Feed, Karten-Pflege, Sitzungsnotizen, Auto-Lookup je Prompt), Import von
  122 Sitzungen. Ansicht SUPER+SHIFT+H mit eigener 3D-Engine auf der GPU (Daten-Texturen + Vertex-Shader,
  Drehen 4–5 % CPU), Live-Feed, Hub-Quote, Tokens; Insel-Widget `codehub`; Einstellungsseite.
- **Flüssigglas** (07.10.): eigenes Hyprland-Plugin `glas/`, Nachbau von hyprglass (Brechung, Farbsaum,
  Linse, Fresnel, Glanz, Fase, 6 Presets). Shell-Flächen mit Abstandsfeld zur sichtbaren Form statt Layer-Box,
  Theme-Farben, baut sich nach Hyprland-Updates selbst neu → [[Bauteile/Flüssigglas]].
- **afetch nur bei Platz** (07.10.): zu schmal oder zu niedrig → gar keine Ausgabe (vorher nur der Kasten).
  Ursache des Umbruchs: kitty meldet die ersten ~100 ms die Größe vor dem Hyprland-Kacheln; `feste_groesse()`
  wartet, bis sie 120 ms steht (höchstens 0,5 s).
- **Kumpel entfernt** (08.10.): Coucou-Nachbau komplett raus – Kumpel*.qml/js, Hook, 28 Töne, Island-Widget,
  Einstellungsseite, SUPER+SHIFT+K, Esc-Bindung und die Schwarz-Art „Coucou“. `farben.schwarz` bleibt.
- **Rezeptbuch** (13.10.): Notch-Ansicht SUPER+SHIFT+O, Daten in `quickshell/rezepte/buch.json`
  (Lebensmittel je 100 g, Summen und Tagesbedarf rechnet QML, Portionen live). Erstes Rezept
  „Sattmacher-Schüssel“ → [[Bauteile/Rezepte]].
- **Eigene Programme** (13.10.): Rezeptbuch, Entpacker und Code Hub sind eigene Repos in `~/Programme`
  (Werkzeug + Vertrag: `~/Programme/Werkstatt`). Die Shell findet sie selbst (`Programme.qml`), zeigt
  sie in der Notch im eingestellten Material, belegt ihre Tasten und meldet sich als Gastgeber an;
  ohne Shell öffnen sie sich im eigenen Fenster. GitHub-Repo und Stick-Ordner legt die Werkstatt an.
  → [[Eigene Programme]]
- **Grafikkarten** (17.10.): Eine Schicht für NVIDIA, AMD und Intel (`scripts/gpu.py`), auch mehrere
  Karten; Auswahl unter Hardware > Grafikkarte. Dashboard, Leistung, btop-Nachbau, Desk-Monitor,
  Aufnahme (VA-API auf AMD/Intel) und die Spulenfiepen-Grenzen sind nicht mehr auf NVIDIA verdrahtet.
  → [[Grafikkarten]]
- **Dashboard-Neubau, Teil 1** (24.10.): Entwurf „A-Shell Dashboard Redesign“ für Aus dem Bild
  (Matugen) übernommen – Übersicht mit Material-Formen, Wetter-Tab mit perspektivischem 24-h-Ring,
  Detailfenster Prozessor und Wiedergabe; Insel bleibt Shell-Glas. Neue Daten: Last je Thread,
  Energieprofil, 7-Tage-/Luft-/Pollenwerte (Open-Meteo), Mondphase, Stopify-Warteschlange.
  Die anderen 14 Themes folgen. → [[Dashboard]]
- **Dashboard-Neubau, Teil 2** (24.10.): nach Feedback symmetrisch neu aufgebaut (ein Aufbau,
  Motive je Theme als Kit), Mauslicht raus, alle Motive reagieren auf Maus/Klick, Wellenring
  stufenlos, Ton-Karte mittig, Speicher ohne Tropfsteine und Attrappen-Regler, neuer Niederschlag,
  Orbit springt beim Hovern nicht zurück, Schnellknöpfe im Kopf, Detailfenster für alle Karten.
  Alle 14 weiteren Themes als Kits eingebaut. → [[Dashboard]]
- **Dashboard entfernt** (24.10.): Auf Wunsch komplett raus – Übersicht, Medien (Karaoke-Lyrics,
  Equalizer), Leistung, Wetter, Detailfenster, Minimal-Dashboard, alle Kits unter `dash/`,
  SUPER+SHIFT+D, IPC `control`/`widget`, Dashboard-Knopf in Insel und Titus-Leiste (Logo), Klicks
  auf Uhr/Wetter/Musik-Pillen, die Easter Eggs „konami“/„dash5“ und die Einstellungsseite.
  Equalizer-Dienst `quickshell-eq` abgeschaltet und gelöscht. Nur fürs Dashboard erhobene Daten
  sind weg (Open-Meteo-Zusatzabruf, Last je Thread, Takt, Energieprofil, Top-Prozesse,
  Stopify-Warteschlange). Messintervall jetzt unter Island, Kartenmotive unter Sperrbildschirm.
  Unfertiger letzter Stand gesichert im Zweig `dashboard-archiv`.

- **Dawn-Theme entfernt** (24.10.): Auf Wunsch komplett raus – Preset, Stil, Ornamente,
  Kartenmotive und Shader-Satz `thema-dawn`, Lebende Kante, Übergang, Tinte, Fokus-Komet,
  Kopier-Geist, Songlinie, Prozess-Stadt, Easter Eggs, Farbvarianten, Glyphen, Übersetzungen und
  der Wallpaper-Ordner. Jetzt 14 Themes.

- **Gaming-Modus: CS2-Wettkampfprofil** (28.10.): `scripts/gaming.sh` tauscht beim Einschalten
  `cs2_video.txt` gegen ein Profil (1920×1080 echtes Vollbild, alles niedrig, kein MSAA, Reflex +
  Boost) und holt beim Ausschalten die eigenen Einstellungen zurück; Änderungen im Spiel bleiben je
  Profil erhalten (`~/.local/state/quickshell/cs2/`). Läuft CS2 gerade, wartet ein Job auf sein
  Ende, weil CS2 die Datei beim Beenden selbst schreibt. Schalter `gaming.cs2`. Hintergrund: User
  wollte 600 FPS – mit 5600X + RTX 3060 in Matches realistisch ~400–500, Grenze ist die CPU.

## 29.10.2026 – Neuanfang
- Shell komplett entfernt (Notch, Desk, Einstellungen, Mitteilungen, Stopify, Dateien, Atelier, Holer,
  Snake, Lexikon, Notizen, Sperrbildschirm, Screenshots, cava/btop-Nachbauten, Theme-System, Cursor,
  Flüssigglas). Alter Stand: Git-Zweig `shell-archiv`, Einstellungen in `~/A-Shell-Archiv/`.
- Grund fürs Glas: Hyprland 0.57 hat seine internen Header umgebaut (`desktop/view/Window.hpp` fehlt),
  hyprglass ließ sich nicht mehr bauen. Ein Plugin hängt an Hyprlands Innereien und kann ein großes
  Hyprland-Update nie sicher überstehen.
- Neu und schlicht: [[Shell]] mit Wallpaper, Wallpaper-Auswahl, Launcher, Power-Menü (197 MB).
- Discord/Spotify: Farb-Haken der alten Shell wieder ausgebaut (Originaldateien zurück).
- [[Tresor]] als eigenes Befehlszeilen-Werkzeug behalten (`~/Documents/Sachen` ist verschlüsselt).
- Danach Bloat-Aufräumen: Spiele-Helfer (FPS-Grenze, Spielwächter, APK-Launcher samt Android-Emulator),
  Discord-Start-Schalter, Lautstärke-Kurve, Fenster-Schließen-Skript, PipeWire-Puffer, Theme-Reste (GTK-CSS,
  btop, rofi, Cursor), alte Caches und Bau-Reste entfernt (Caches in den Papierkorb). `hyprland.lua` neu
  nach der Hyprland-Vorlage. Musik nach `~/Music/Playlists`.
- Auf Wunsch behalten: [[Dateien]] (ALT+N, Datei-Dialog), alle Tastenkürzel und `wm/`-Vorlagen.
  Wächter/Meldungen/D-Bus nach `system/`; Root-Reste entfernt `sudo system/aufraeumen-root.sh`.

## 20.11.2026 – Design 1:1: Island
- Auftrag: das Claude-Design „A-Shell Dashboard Themes“ (97 Zeichenflächen, 8 Themes) nativ in QML
  nachbauen → [[Design-Umsetzung]]. Erster Teil: [[Island]] mit echten Daten, alle 8 Themes, aktiv.
- Großer Fehler gefunden: Qts `Easing.BezierSpline` beschädigt bei langen Kurven den Speicher
  (zufällige Abstürze überall). Eigene Kurvenrechnung (`motion/Tween.qml`) statt Qt-Kurven.
- Originalschriften des Designs (OFL) in `quickshell/schriften/`, feste Dateien je Gewicht.


## 27.11.2026 – Fenster, Terminal, Launcher, Sperre, Motive
- Fenster-Effekte je Theme ([[Fenster-Effekte]]): Öffnen/Schließen mit eigenem Effekt um das Fenster,
  Wechsel als Lichtübergabe (Komet vom alten zum neuen Fenster), inaktive Fenster dimmen weich,
  Hyprland-Federn je Theme (`hypr/motion.lua`, umgeschaltet per `hyprctl eval`).
- [[Terminal]] je Theme: kitty-Farben/Tab-Leiste/Cursor, Prompt, afetch mit echten ASCII-Arts
  (ASCII Art Archive, Künstler im Bild, Quellen in `fastfetch/art/QUELLEN.md`).
- Launcher neu: breite Fläche, App-Raster, Auswahl und Kacheln im Stil des Themes, Bühne mit Lichthof
  aus dem App-Icon und Schnellaktionen (Alt+1…9).
- Sperre nativ neu (`quickshell/design/LockScreen.qml` + `lockfx.frag`), alte übersetzte Sperr-Szenen raus.
- Öffnen/Schließen: Enthüllung je Theme (`kit/shaders/reveal.frag`) für Launcher, Wechsler, Dashboard-Kacheln.
- Motive hinter dem Kachelinhalt (`motif.frag`) und Lichtübergabe-Komet beim Fensterwechsel: vom User abgelehnt
  (stören beim Lesen / „Komet weg“), komplett entfernt. Schließen-Effekt stark gedämpft.
- Absturz gefunden: Qt-Listen (`…values`, Kategorien) mit Array-Methoden warfen TypeErrors in Bindungen;
  Qt 6.11 stürzt dabei ab (SIGSEGV in `CallPropertyLookup`). Alle über `services/qtlist.js`.
- Dashboard offen 77 % → 53 % eines Kerns (Takt 20 Hz).

## 28.11.2026 – Ruhige Hülle
- Dashboard, Launcher, Theme- und Wallpaper-Wechsler: Fläche schlicht Schwarz mit einer Haarlinie (keine
  Band-Ringe, Deko, Ohren, Lauflichter mehr), Island oben ohne eigene Ränder, Kopfleiste nur Reiter-Namen mit
  gleitender Akzentlinie (Design-Hülle bis auf Reiter ausgeblendet).
- Kacheln (`kit/IslandCard.qml` + `kit/shaders/tile.frag`): leicht angehobene Fläche, eine Haarlinie, Licht von
  oben, Akzent beim Zeigen, darin dunkle langsame Hintergrundbewegung je Theme (Neon-Dunst, Abendglut, Polarlicht,
  Wolkenzug, Pastell-Tropfen, Kerzenschein und Rauch, Tinte, Tonwellen). Alter Kartenshader und `rim.frag` entfernt.
- Kachelwerte fehlten (CPU-Kachel u. a. bei Nord): Zellen entstehen jetzt bei Bedarf (`kit/Tile.qml`).
- Nord: Schneehauben/Schornstein über den Kachelköpfen ausgeblendet (verdeckten weiße Titel).
- Island zeigt bei Musik links das Albumcover mit Fortschrittslinie.
- Flügel-Widgets ohne Symbol-Motive (Sanduhr, Pendel, Globus … entfernt, `WingCard`/`wing.frag` gelöscht): dieselbe
  ruhige Kachel mit dunkler, abstrakter Hintergrundbewegung wie alle Kacheln. Regel: keine Symbole als Animation.
- Launcher wieder hochkant (User-Wunsch): Suche, Bühne als Querkarte, Kategorien als Symbolreihe (gewählte zieht
  sich mit Namen auf), App-Raster in 5 Spalten.
- Jedes Widget eigener Rahmen (6 Formen × 5 Zeichnungen = 30) und eigene Hintergrund-Animation (30 verschiedene,
  abstrakt, keine Symbole; jedes Theme verteilt sie anders und zeichnet in seiner Handschrift: Blockwelt in Pixeln,
  Nothing schwarzweiß mit Rot) – `kit/shaders/tile.frag`. Fläche hinter den Kacheln lebt mit (keine schwarzen Lücken),
  flüssiger eigener Takt auch beim Öffnen, Kachel-Enthüllung mit Löchern entfernt.
- Design-Shader-Fenster in den Kacheln (DesignFx/fxbg, z. B. Radar) entfernt; Tokyo-CPU-Kachel mit Werten.
  Dashboard offen jetzt 28 % eines Kerns.
- Launcher durchgehend senkrecht: Kategorie-Leiste links, Apps als Liste untereinander.
- Korrektur: die Mitte des Dashboards bleibt wie vorher (ruhige Island-Kacheln, Design-Muster, Tokyo-CPU mit
  Werten). Nur die Außen-Widgets (Flügel) haben eigene Rahmen und eigene Animationen – je Theme 16 eigene,
  nichts zwischen Themes geteilt (`kit/WidgetCard.qml`, `kit/shaders/widget/<theme>.glsl`, gebaut mit
  `kit/shaders/widget/bauen.py`). Farben nur aus der Theme-Palette (vorher fiel die Zweitfarbe teils auf Rot).

## 28.11.2026 – Tokyo Night: Modul-Ebene und Prunk-Rand
- Dashboard-Mitte (nur Tokyo Night): Über dem Schwarz der Fläche liegt eine Modul-Ebene mit 48 verschiedenen,
  leise animierten Modulen aus der Neon-Nacht (Radar, Uhr mit echter Zeit, CPU-Zeiger, Thermometer, Torii,
  Tokyo-Turm, Laterne, Ampel, Aufzug, Zahnräder, Riesenrad, Shinkansen, Skyline, Fuji, Synthwave-Sonne und -Gitter,
  EKG, Oszilloskop, Lissajous, Kassette, Platine, Galaxie, Seismograf …), je zwei pro Rasterzelle der Kacheln
  (hochkant oder quer geteilt, keine Kachelkante schneidet ein Modul). Einige zeigen echte Werte (CPU, RAM, GPU,
  Temperatur). `kit/shaders/layer-tokyonight.frag`, Farben nur aus der Theme-Palette.
- Die Ebene leuchtet additiv über den Muster-Fenstern des Designs (deckt nichts ab) und dimmt unter Schrift weich
  ab (Lesehof aus einer weichen Textmasken-Textur). Erscheint beim Öffnen gestaffelt von oben-mitte nach außen.
- Der alte Rand der Island-Fläche ist bei Tokyo Night zurück: Band-Ringe, Verzierung, Ohren und das Lauflicht
  (`kit/shaders/rim.frag`, `kit/IslandEars.qml`), beim Öffnen ein schneller Umlauf. Andere Themes bleiben ruhig.
- Einstellbar in `~/.local/state/quickshell/layer.json` (`theme/Layer.qml`, wirkt sofort):
  `on` (Ebene an/aus), `strength` (Stärke, Standard 0,6), `see` (Durchsicht der Kacheln, Standard 0,8),
  `rand` (Prunk-Rand an/aus). Effekte aus (`fx.json` level 0) schaltet die Ebene ab.
- Gemessen im Prüfstand: +17 MB RAM, CPU unverändert (~35 % eines Kerns bei offenem Dashboard; GPU-Arbeit).

## 30.11.2026 (abends)
- Island schwebt mit Abstand unter der oberen Kante (`look.json` gap, 0 = angedockt); Ränder rundum geschlossen.
- Glas für alle Flächen (Island, Launcher, Wechsler, Power-Menü, Dashboard): bricht das echte Wallpaper, eigene
  Glasart je Theme (8 Shader), Lesbarkeitswächter, Schatten, 10+ Reaktionen → [[Glas]].
- Power-Menü neu: wächst aus der Island, vier Glaslinsen mit eigenen Symbolen; PowerMenu/Overlay/Stil entfernt.
- Korrektur am selben Abend: Island wieder angedockt (Schultern als Glas, oben verbunden), Abstand jetzt zwischen
  Island und Fenstern (`below`); Glas gleichmäßig dunkel ohne Verläufe/Schatten, über Fenstern echter Hyprland-Blur;
  je Theme ein klar sichtbares Muster im Glas.
- Echtes Glas: die Fenster hinter einer Glasfläche werden live aufgenommen und mit dem Wallpaper gebrochen
  (statt Hyprland-Blur); Fensterabstand unter der Island 24 px.
- Physikalisches Glas: Snellius-Brechung mit gerundeter Kante, Dispersion, Fresnel, Glanzlichter, Absorption.
- Auf Wunsch wieder schwarz als Standard (material schwarz, Muster aus); Glas bleibt per look.json wählbar.

## 04.12.2026 – Caelestia-Form, Schriften je Theme, schlichtes afetch
- afetch schlicht: eine Farbe (weiß oder Theme-Akzent), Metal-ASCII-Art, neun Infozeilen; ohne Platz keine Ausgabe.
- Fenster ohne Schatten (Hyprland), Schattentöne je Theme und `matugen-schatten` entfernt.
- Island in einer klaren Form nach Caelestia für alle Themes: `kit/Pane.qml` (eine Form mit Ohren, oben deckend,
  unten `Look.fade` durchsichtig), Pillen-Workspaces, Uhr in der Zierschrift; Ränder, Verzierungen, Ohren-SVGs,
  Prunk-Rand und Lauflicht (`Band.qml`, `Decor.qml`, `IslandEars.qml`, `rim.frag`) entfernt. Dashboard, Panels und
  Bildschirm-Flächen tragen dieselbe Fläche.
- Schriften je Theme aus `theme/schriften.json` (neue OFL-Schriften im Repo), `schriften/umstellen.py` stellt die
  Design-Flächen um; kitty (Mono-Schrift) und GTK (gsettings) folgen dem Theme.
- Island: Aufklappen beim Darüberfahren (Workspace-Nummern, Datum, Künstler, höhere Island) entfernt – kam ungefragt von unten.

## 05.12.2026
- [[Schauwand]] auf Workspace 2 nach einem i3-Vorbild: eigene btop-, cava-, fastfetch-, cmatrix- und
  Uhr-Nachbauten, Wetter Oberhausen, Wallpaper grau; dort gehen keine Fenster auf (`hypr/exhibit.lua`).
- Theme [[Clean]]: schwarz, farbloses Grau, Grundfarbe des Wallpapers als einziger Akzent, keine Effekte.
- [[Schauwand]]: gleicher Innenabstand, Titel in der Rahmenlinie, Uhrfeld, Wetter als Tabelle.

## 07.12.2026
- Zen-Startseite (Erweiterung `startpage@a-shell` + Wirt) komplett entfernt: nervte. Zen zeigt wieder seine eigene Seite.

## 08.12.2026
- [[Einstellungen]] (SUPER+SHIFT+E): Menü aus der Island für alle Einstellungen der Shell und von Hyprland,
  Suche, „Alles auf Standard“ (Stand vom 08.12.), Profile mit automatischem Abgleich ins private GitHub-Repo
  `a-shell-saves`.
- Alles per Tastatur, Welle 1: Fenster verschieben/tauschen/Größe/maximieren/zentrieren, ALT+TAB,
  SUPER+TAB, Ablage ([[Tastenkürzel]]). `wm/tasten.txt` war seit dem Neuanfang (29.10.) abgeschnitten –
  Grundtasten für niri/Sway & Co. wiederhergestellt.
- Dashboard per Tastatur (Pfeile, TAB, ENTER, ESC) und [[Detailansichten]] für CPU, RAM, GPU, Temperatur,
  Netz, Datenträger und Prozesse – jede mit eigenem Rahmen und eigener Bewegung, alles einstellbar.

## 09.12.2026
- [[Detailansichten]] je Theme: Inhalt und Rahmen getrennt (`content/`, `frames/<theme>/`), jedes der
  9 Themes hat für alle 7 Ansichten eigene Grafik und Bewegung (Werkstatt, Eis, Blöcke, gemütlich,
  Kathedrale, Glyph, Material 3, Haarlinien; Tokyo Night unverändert). Staffelung repariert: späte
  Inhaltsteile blieben vorher halb durchsichtig.
- [[Detailansichten]] ploppen frei unter dem Dashboard zwischen den Flügeln auf statt abgedunkelt darüber;
  Kachelklick wechselt, SUPER+W schließt sie wie ein Fenster. Öffnen-Pfeil oben rechts in allen
  Kachelköpfen entfernt (auch im Extraktor). Island: Haarlinie endet vor den Ohren, keine Linie mehr in
  die Bildschirmkante.
