# Design-Umsetzung

Auftrag (20.11.2026): Das Design „A-Shell Dashboard Themes“ (Claude-Design-Leinwand
`https://claude.ai/artifact/5ZDWnV4tUJWMfTDdxdkHC4`) **1:1 als Shell nachbauen** – alle Seiten, alle
Zeichenflächen, nativ in QML (kein HTML, keine Web-Engine), apokalypsenfest.

## Umfang
8 Themes (Tokyo Night, Gruvbox, Nord, Blockwelt, Catppuccin, Gothic, Nothing, Matugen), je 12
Zeichenflächen, dazu die Island-Seite – 97 Zeichenflächen, ~20 MB HTML/JS. Die Übergabe-Notiz des
Designs liegt in der Leinwand unter `project/_quellen/LIESMICH.txt`.

## Reihenfolge und Stand
| # | Teil (je Theme) | Stand |
|---|---|---|
| 1 | Island + Workspaces | **fertig und aktiv**, alle 8 Themes, Bildvergleich bestanden → [[Island]] |
| 2 | Dashboard (Island ↔ Dashboard, Kacheln, Reiter Musik/Wetter/Audio, Widgets, Detail-Öffnen) | offen |
| 3 | Detailfenster (14 je Theme) | offen |
| 4 | Launcher | **aktiv** als Island-Leiste (`kit/LauncherPanel.qml`), alte Design-Szenen entfernt |
| 5 | Sperrbildschirm (Entsperren, Mitteilungen, Medien, Energie) | übersetzt (Beispielwerte) |
| 6 | Anmeldung (Benutzer, Sitzung, Gast) | übersetzt, SDDM (Beispielwerte in Kacheln) |
| 7 | Theme-Wechsler | **aktiv** als Island-Leiste (`kit/ThemeStrip.qml`) |
| 8 | Wallpaper-Wechsler | **aktiv** als Island-Leiste (`kit/WallStrip.qml`) |
| 9 | Zustände (9 je Element), Cursor, Palette | **Cursor fertig** → [[Cursor]]; Zustände, Palette offen |

## Regeln für den Nachbau
- Maße, Farben, Kurven, Verzögerungen genau aus dem Quelltext der Zeichenfläche übernehmen, nie schätzen.
- Federn: CSS `linear()` → `motion/Motion.qml` (Stützstellen, `at()`), bewegte Werte immer über `motion/Tween.qml`.
  Nie `Easing.BezierSpline` (Speicherbeschädigung, siehe [[Island]]).
- Platzhalter des Designs durch echte Daten ersetzen (die Entwürfe nennen die Quelle: Hyprland, MPRIS,
  Pipewire, /proc …). Hintergründe von Sperre/Anmeldung/Schreibtisch = das eigene Wallpaper.
- Vergleich: Entwurf mit Playwright rendern, QML im [[Start|Prüfstand]] fotografieren, nebeneinander prüfen.
- Qt-Fallen siehe [[Island]].
- Vergleichswerkzeug: Entwurf lokal mit Brave + Playwright rendern (eigener Dateiserver, Schriften von
  fontsource), eigene Ansicht als Vergleichsinstanz im Prüfstand fotografieren, Pixel messen.


## Übergabe 20.11. (Wochenlimit fast leer)
- Island nur noch auf dem größten Bildschirm (Hauptbildschirm), nicht auf Zweitbildschirmen.
- OFFEN, Auftrag des Users: alle großen UIs des Designs 1:1 nativ in QML — Dashboard (SUPER+SHIFT+D), App-Launcher, Theme-Wechsler (SUPER+SHIFT+T), Wallpaper-Wechsler (SUPER+SHIFT+W), Detailfenster, Sperre, Anmeldung, Zustände, Palette. Die Zwischen-Panels in der Island zählen NICHT.
- Quellen: Artifact 5ZDWnV4tUJWMfTDdxdkHC4, Dateien <Theme>.dc.html / <Theme>Themes.dc.html / <Theme>Wallpaper.dc.html, Generatoren in project/_quellen (LIESMICH.txt). Mit Tokyo Night beginnen.
- Regeln: nur motion/Tween + Motion.at (nie BezierSpline), Prüfdatei im Prüfstand, Bildvergleich gegen Brave-Render, Dateien mit python in place schreiben (kein sed -i).

## Stand 25.11.: Dashboard (Tokyo Night) live
- Neuer Weg für alle großen Zeichenflächen: der [[Design-Compiler]] zerlegt das Original im Browser und baut daraus eine native QML-Szene aus Platten, Texten, CSS-Animationen und den übersetzten WebGL-Shadern.
- Dashboard Tokyo Night öffnet mit SUPER+SHIFT+D als eigenes Fenster und wächst mit der Federöffnung des Designs aus der Island. Esc schließt es.
- Echte Werte (services/DashStats.qml): CPU, Takt, Last, Temperatur, RAM, Cache, Swap, GPU (nvidia-smi), Lüfter, Netz, Datenträger, Leistung (RAPL und GPU), Kernel, Shell, Pakete, Uptime, Top-Prozesse, Uhrzeit.
- Offen:
  - Grafiken in den Kacheln (Ringe, Balken, Verläufe) zeigen noch den Entwurfsstand und müssen nativ an die Daten.
  - Die gezeichneten Deko-Module (NX: Orbit, Uhr 東京, Laufschrift) sind noch Standbild.
  - Notizen-Text, Widgets mit echten Daten (Kalender, Weltuhr, WLAN …), Reiter Musik, Wetter, Audio und Gaming, Detailfenster, Hover, Tastatur.
  - Die übrigen 7 Themes (gleicher Ablauf: prep → capture → emit → shader).

## Stand 26.11.: Theme- und Wallpaper-Leiste
- Beide sind schmale Leisten, zu denen die Island wird (`kit/IslandPanel.qml`: Feder aus der Pille, Esc oder Klick daneben schließt).
- Gemeinsam in `IslandPanel`: Licht in der Akzentfarbe (`kit/shaders/panel.frag`), bestehend aus einem Verlauf von oben, einem Schein um die Auswahl, der mit ihr gleitet, einem Puls beim Anwenden und einem Lichtschimmer beim Öffnen. Dazu `stag(i, n)` für gestaffeltes Einblenden.
- `kit/TiltCard.qml`: Jede Karte erscheint gestaffelt, neigt sich federnd zum Zeiger und hebt sich beim Zeigen an.
- `kit/RoundImage.qml` (`shaders/round.frag`): Vorschaubilder mit runden, über 1 px geglätteten Ecken, wie PreserveAspectCrop. Ersetzt `clip`, das nur rechteckig schneidet.
- Die Wallpaper-Reihe blendet an den Rändern weich aus (`shaders/fade.frag`), aber nur auf der Seite, auf der noch Bilder folgen.
- Shader neu bauen: `/usr/lib/qt6/bin/qsb --glsl "100es,120,150" --hlsl 50 --msl 12 -o X.frag.qsb X.frag`.
- Gemessen im Prüfstand: Ecken haben Zwischenwerte, offen und ruhend keine Mehrlast gegenüber geschlossen.

## Stand 26.11. (2): Übergang, Theme-Details, Wallpaper-Funktionen
- **Dashboard = Island-Material:** Die Fläche bleibt das Schwarz der Island mit ihren Rändern. Das Hintergrundbild des Designs (`fxbg`) liegt nur gedämpft darauf (Deckkraft 0,42). Die ersten 3 Bilder nach dem Öffnen zeichnen Shader und Kacheln unsichtbar mit, damit ihr Aufbau nicht mitten in die Feder fällt.
- **Theme-Wechsler:** Unter den Karten zeigt ein Detailbereich das gewählte Theme. Daten aus `design/kit/themes.py` (liest `const TH` aus `TokyoNightThemes.dc.html` → `kit/skins/themes.json`):
  - Farbrollen mit Hex-Code und Kontrastwert
  - Terminal-Vorschau in den Terminal-Farben und der Mono-Schrift des Themes, mit echtem Benutzer- und Rechnernamen; die Schreibmarke atmet
  - Terminal-Farben als Hex-Codes
  - Steckbrief und 20er-Palette

  Klick auf eine Farbe kopiert ihren Hex-Code. Zeigen auf eine Farbe nennt ihre Aufgabe im Kopf. Ein Klick auf eine Karte wählt das Theme, ein zweiter Klick oder Enter wendet es an. Beim Wechsel blendet das Detail aus und wieder ein.
- **Wallpaper-Dienst (`Wallpaper.qml`):**
  - Ein Wechsel blendet in 700 ms über das alte Bild (zwei Ebenen, die alte wird danach freigegeben).
  - Eigene Bilder pro Monitor möglich.
  - Diashow (Minuten, nächstes Bild des Themes).
  - „Mit Theme wechseln“: Jedes Theme merkt sich sein Bild. `Theme.switched(alt, neu)` kommt nur bei echten Wechseln, nicht beim Laden.
  - Optionen in `~/.local/state/quickshell/wallpaper-optionen.json`.
- **Wallpaper-Wechsler:** zeigt nur die Bilder aus `~/Pictures/wallpapers/<Theme>/` (seit 06.12. kein „Alle“ mehr). Schalter mit Tastenkappen: Bildschirm (M), Zufall (R), Diashow (D), Mit Theme wechseln (T). Gothic hat einen eigenen Ordner mit Kathedralen (Wikimedia, `LIZENZEN.txt`).
- **Noch nicht nachgebaut** aus dem Design-Wechsler: Bildeffekte (Abdunkeln, Unschärfe, Körnung, Vignette, Sättigung), Akzent und Farben aus dem Bild, Vorher/Nachher, Füllmodus.

## Stand 26.11. (3): Dashboard im Island-Stil, Etappe 1
- Die Fläche ist jetzt exakt die Island: Schwarz, Island-Ränder (`Isl.Band`) und eine laufende Verzierung (`Isl.Decor`, mit eigener Uhr). Beide Design-Shader (`fxbg` Stadtbild, `fxfx` Tönung/Raster) sind von der Fläche entfernt. In Etappe 2 kommen sie nur innerhalb der Kacheln zurück.
- `design/kit/islandstyle.py` markiert im Rahmen der Skins mit `hide` (nie löschen, sonst stimmen die Zuordnungen der Logik nicht mehr):
  - Pfade, die die Kante der Insel nachzeichnen: Umriss und Lauflichter bei Tokyo Night, die große Form bei Matugen
  - die Kopfzeilen-Uhr `tbZeit`

  `extract.py` ruft es automatisch auf, `Tile.qml` blendet die Teile aus.
- **Die Island lebt weiter:** `DashSurface` enthält eine zweite `IslandView` mit `chromeless: true` (ohne eigene Ränder). Sie liegt beim Öffnen genau auf der Island und gleitet mit der Feder an den Platz der Kopfzeilen-Uhr (y = 38, unter die Reiter).
- **Bekannt:** Beim allerersten Öffnen nach dem Start bauen aufwendige Deko-Formen (Welle, Anzeigen) einige Sekunden asynchron auf und sind so lange schwarze Kästen.

## Stand 26.11. (4): Dashboard im Island-Stil, Etappe 2 (Kacheln)
- **Kartenhülle ausgeblendet:** `islandstyle.py` markiert in jeder Kachel Fläche, Rahmen und Leuchtränder mit `hide`. Erkennbar sind sie daran, dass sie an alle vier Kanten reichen (±6 px). `Tile.qml` zeichnet sie nicht.
- **`kit/IslandCard.qml` + `shaders/card.frag`:** Jede Kachel ist eine Island-Karte, also die Island-Ränder des Themes (`IT.BANDS`, Abstände auf höchstens 8 px verkleinert, Muster Gras/Erde/Punkte pixelgenau, Nothing mit gepunktetem Innenrand) um eine schwarze Fläche. Darauf liegen:
  - 2 Lauflichter auf dem Rand
  - Eck-Marken und Zeiger-Licht beim Zeigen
  - ein Scan-Wisch bei neuen Werten (je Kachel höchstens alle 3,5 s und mehr)
  - ein Rand, der sich beim Öffnen von oben her aufzeichnet
- **Design-Muster:** `fxbg` läuft nur in den Musterflächen der Kacheln (`skin.fxRects`, aus `dash()` im Shader gelesen; Maske als `ShaderEffectSource`). Die Karte lässt dort ein halb durchsichtiges Fenster, die Muster erscheinen gedämpft auf Schwarz.
- **Gleitende Zahlen:** Text der Form Zahl mit Einheit (`4,5 GB`, `17 %`) gleitet in 380 ms zum neuen Wert, Listen nicht.
- **`theme/Fx.qml` (Singleton):** `~/.local/state/quickshell/fx.json` `{ "level": 2 | 1 | 0 }` für voll, ruhig oder aus. Wirkt sofort.
- **Leistung:** Die Effekt-Uhr läuft im 30-Hz-Takt der Werte. Die Island in der Kopfzeile tickt nur noch für den Visualizer. Offen braucht das Dashboard im Prüfstand etwa 80 % eines Kerns, schon ohne die neuen Effekte (Design-Logik 30 Hz). Das ist ein eigener Punkt zum Optimieren. Geschlossen sind es 3 %.
- **Falle:** Neu übersetzte `.qsb` lädt die Shell erst nach einem Neustart oder wenn sich eine QML-Datei ändert.

## Stand 26.11. (5): Theme-Wechsler mit sechs Ansichten (Etappe 3)
- **Bedienung:** Reiter mit Tastenkappen (Tasten 1–6, gleitende Auswahl), die Ansichten blenden gleitend um. Dateien in `kit/themeviews/`:
  1. Übersicht: Farben/Hex, Terminal, Steckbrief, Palette
  2. `DashPreview`: echtes Layout aus `skins/<id>.json` als Mini-Dashboard mit Island-Karten (`IslandCard.sf`) und bewegten Mini-Werten
  3. `IslandPreview`: die echte `IslandView` des Themes in 1,6-facher Größe; beim Zeigen spielt sie die Modi Workspaces → Medien → Lautstärke → Dashboard → Pille
  4. `Widgets`: Schalter, Auswahl, Regler, Fortschritt, Eingabe, Warnung, Knöpfe, Pillen, bedienbar in Farben, Schriften und Ecken des Themes
  5. `ColorWheel`: 18 Farben als Punkte (Farbton und Sättigung aus der Farbe gerechnet; sie gleiten beim Wechsel), Kontrasttabelle mit AA/AAA
  6. `FontSpecimen`: Überschrift, Text, Zahlen (Tabellenziffern), Mono
- **Karten:** laufende Mini-Uhr in der Zahlenschrift des Themes, atmender Mini-Visualizer (beim Zeigen lebhafter), Glanz-Wisch beim Zeigen.
- **Daten:** `themes.py` liefert zusätzlich `wheel`, `cm`, `r` (Eckradius) und `font.n`.
- **IPC:** `qs ipc call theme view <0–5>` öffnet den Wechsler in einer Ansicht, `theme pick <id>` wählt ein Theme zum Ansehen.

## Stand 26.11. (6): Wallpaper-Wechsler mit Vorschau, Effekten und Infos (Etappe 4)
- **Wallpaper mit Effekten:** `kit/WallImage.qml` + `shaders/wallfx.frag` zeichnen das echte Wallpaper und die Vorschau mit:
  - Passung: Füllen, Einpassen, Mitte, Strecken
  - Unschärfe über die Mipmap-Stufen, Sättigung, Abdunkeln, Vignette
  - fester Körnung, also kein Neuzeichnen
  - Vorher/Nachher-Linie und Parallaxe

  Dekodiert wird in Flächengröße, nur bei „Mitte“ im Original.
- **`Wallpaper.qml`:** zusätzlich `fx` je Bild, `verlauf` mit den letzten 8 Bildern und `naechsterWechsel` für den Diashow-Ring. Gespeichert in `wallpaper-optionen.json`.
- **Detailbereich der Leiste (`kit/wallviews/`):**
  - `Preview`: große Vorschau des gewählten Bildes mit 6 Ansichten (Tasten 1–6: Schreibtisch, Sperre, Anmeldung, Terminal in den Bildfarben, Launcher, Island), weichem Bildwechsel, Parallaxe beim Zeigen und Vorher/Nachher (Taste V, ziehbar)
  - `FxPanel`: Regler für die Effekte, Passung, Zurücksetzen. Wirkt sofort, wird 350 ms danach für das Bild gespeichert.
  - `InfoPanel`:
    - 6 Farben aus dem Bild (k-Means auf einer kleinen Canvas, Klick kopiert)
    - Helligkeit und Tageszeit
    - Pfad
    - Monitore in echter Anordnung mit ihren Bildern (Klick wählt)
    - Diashow-Ring mit Restzeit
    - Verlauf
  - `Palette`: die Farbanalyse. Die Canvas muss sichtbar sein, damit sie malt (Deckkraft 0,004).
- **`kit/ViewTabs.qml`:** gemeinsame Reiterleiste beider Wechsler.
- **IPC:** `qs ipc call wallpaper view <0–5>`.
- **Gemessen im Prüfstand:** offen und ruhend 4 % eines Kerns (wie geschlossen), RAM 593 MB.

## Stand 26.11. (7): Übergang, Ränder außen, Seiten-Widgets
- **Übergang (in Zeitlupe geprüft):** Kacheln in der Insel erscheinen erst, wenn die wachsende Island-Fläche sie erreicht. Flügel-Widgets und Rahmen-Deko kommen erst, wenn die Fläche fast steht, gestaffelt nach außen. Die Muster-Maske wird nie mehr selbst gezeichnet (vorher weiße Geisterkästen).
- **Zeitlupe für Prüfungen:** `A_SHELL_SLOWMO=0.07 test/testbench.sh start`, gilt für die Federn von Dashboard und Leisten.
- **`IslandCard`:** Die schwarze Fläche ist genau die Kachel, die Island-Ränder liegen außen (höchstens die halbe Lücke zu den Nachbarn). So läuft keine Linie mehr durch Inhalt. Dazu kommt eine Klick-Welle über einen passiven `PointHandler`.
- **`WingCard` + `shaders/wing.frag`:** Die Flügel-Widgets bekommen je Theme eigenen Rahmen und bewegten Hintergrund:

  | Theme | Hintergrund | Rahmen |
  |---|---|---|
  | Tokyo Night | Lichtstreifen, Horizont-Gitter | Schräg-Ecken |
  | Gruvbox | Log-Zeilen, atmende Schreibmarke | btop-Doppelrahmen |
  | Nord | Polarlicht | Frostlinie mit Eiszapfen |
  | Blockwelt | Pixel-Landschaft, Block-Wolken | Pixelkante |
  | Catppuccin | Pastell-Tropfen | umlaufender Verlauf |
  | Gothic | Spitzbögen, Kerzenschein, Nebel | Ornament-Ecken |
  | Nothing | Punktmatrix-Welle | Punktrand, roter Punkt |
  | Matugen | wandelnde Formen | tonaler Doppelrand |

  Überall dazu: Zeiger-Licht, Klick-Welle, Lauflicht, Aufzeichnen beim Öffnen.
- **`islandstyle.py`:** Ein eigener SVG-Pfadleser (`bbox`) berechnet die Ausmaße. Große reine Füllflächen des Inhalts (ab 55 % der Kachel) werden mit `hide` ausgeblendet, damit Island-Schwarz und die Hintergründe sichtbar sind.

## Stand 26.11. (8): Launcher nativ
- `kit/LauncherPanel.qml` ersetzt die übersetzte Design-Szene (die Ordner `design/<theme>/launcher` sind entfernt). Aufbau:
  - **Herkunft:** eine Leiste, die aus der Island wächst (`IslandPanel`)
  - **Suche** (`launcher/Suche.js`): Bewertung Anfang > Wortanfang > enthalten > verstreute Folge, gewichtet über Name, allgemeinen Namen, Stichwörter, Beschreibung und Kennung; Startzähler in `~/.local/state/quickshell/launcher.json` als Bonus
  - **Kategorien:** Alle, Häufig und die vorhandenen aus den freedesktop-Kategorien; die Marke zieht eine Spur (zwei Federn)
  - **App-Raster:** 6 Spalten Island-Karten mit federnder Auswahl, Neigung, gestaffeltem Einlaufen und weich ausblendenden Rändern; fehlt ein Icon, kommt eine Buchstabenkachel
- **Antwortkarte** (`launcher/Rechner.js`, eigener Parser):
  - Rechner: `+ − × ÷ ^ %`, Klammern, Dezimalkomma, Funktionen, π/e, „15 % von 80“, „100 − 15 %“ = 85
  - Umrechner: Länge, Gewicht, Volumen, Daten, Zeit, Geschwindigkeit, Temperatur
  - Befehl: `>` startet in kitty
  - sonst Websuche über `xdg-open`
- **Bewusst nicht dabei:** Übersetzer und Währungskurse, beide bräuchten einen Netzdienst.
- **Tasten:** Pfeile, Enter (startet; ohne Treffer die Antwort), Strg+Enter (Antwort), Tab/Shift+Tab (Kategorie), Esc.
- **IPC:** `qs ipc call launcher search <text>`.

## Stand 26.11. (9): Island bleibt stehen, Launcher hochkant, Musik in der Island, Widgets einzeln
- **Dashboard und alle Leisten:** Die Island bleibt oben stehen. Die Fläche (`kit/Pane.qml`, mit den Ohren der Island) wächst unter ihr heraus, der Inhalt ist auf die wachsende Form beschnitten. Im Dashboard stehen die Reiter links (Dashboard, Musik) und rechts (Wetter, Audio, Gaming) neben der Island (`islandstyle.header_beside_island`, Knöpfe `tbPick0..4` verschoben). `IslandView.chromeless` blendet auch die Ohren aus.
- **Launcher hochkant (640 × 820):** Suche oben, Kategorien links mit den Linien-Icons des Designs (`Suche.ICON`), Apps rechts als Liste mit gleitender Island-Karte.
  - Bedienung: ←/→ wechselt die Kategorie, Hover markiert nichts, nur Klick startet.
  - Die Spur-Marke besteht aus vier festen Federn (kein `Behavior` mit wechselnden Parametern).
- **Theme-Wechsler:** engere Abstände, Hintergrund `shaders/glass.frag` (Lichtglas-Scheiben in den Farben des gewählten Themes, gleiten beim Wechsel).
- **Wallpaper-Wechsler:** engere Abstände, das gewählte Bild als weiche, dunkle Stimmung im Hintergrund.
- **Island zeigt Musik:** Bei echter Musik (nicht bei Browsern) wird die Island symmetrisch 200 px breiter. Rechts neben dem Visualizer stehen Titel (Lauftext mit weichen Kanten) und Interpret. Neu: `media.identity` in `Island.qml`.
- **Flügel-Widgets einzeln (`shaders/wing.frag`, `WingCard.widget`):**
  - je Widget ein eigenes Motiv, das zeigt, wofür es da ist:

    | Widget | Motiv |
    |---|---|
    | kal | Blätter |
    | weck | Pendel |
    | timer | Sanduhr |
    | welt | Globus |
    | todo | Häkchen |
    | clip | Blätter-Stapel |
    | shot | Iris |
    | farbe | Farbring |
    | wlan | Funkwellen |
    | bt | Kopplung |
    | ping | Radar |
    | dl | Pfeile |
    | akku | Füllung |
    | lw | Platte |
    | dienst | Zahnräder |
    | mel | Sprechblasen |

  - je Widget eine eigene Rahmenform: Glocken-Ohren, Kerben, Klammer, Schrägen, Bucht, Pfeil-Kerbe, Batterie-Nase, Zahnkrone, Schwanz; dazu Ringbuch, Lineal, Schiene, Signalbalken, Schrauben, Sucher-Ecken, Farbverlauf
  - Zeichenstil je Theme: Pixel, Punktmatrix, Bildschirmzeilen, Leuchten, Silber/Kerze, tonal, weich

## Stand 26.11. (10): Island und Dashboard aus einem Guss, Theme-Wechsler gefüllt
- **Kopfleiste:** Ihre Füllung des Designs ist ausgeblendet (`islandstyle.header_beside_island`: gefüllte Form über mehr als 80 % der Inselbreite, y < 110). Die Kopfzeile ist Island-Schwarz.
- **Reiter:** Ihre Hintergründe (`tbBg0..4`) wandern mit den Reitern.
- **Island in Dashboard und Leisten:** Sie trägt ihre eigenen Ränder (dieselbe Linie wie die Karten), aber keine Ohren (`IslandView.ears: false`). Die Ohren trägt die Fläche.
- **Theme-Wechsler, gleicher Platz, ohne Lücken:**
  - `Overview`: Farben (Rollen, Terminal, Palette, Klick kopiert); tmux-Fenster mit Shell (`ls`, `git log`, Build), nvim mit Syntaxfarben und Statuszeile sowie tmux-Leiste; Steckbrief und Kontrastbalken je Rolle
  - Dashboard: `DashLegend` mit Aufbau, was sich bewegt, Legende (Zeigen hebt die Kachel hervor)
  - Island: `IslandSpec` mit Modi (Klick schaltet), Rändern, Visualizer, Uhr und Schrift, dazu ein Bauplan mit echten Maßen
  - Farbrad: `ColorLadder` mit Helligkeitsleiter (Säulen gleiten) und Farbton-Verlauf

## Stand 27.11.: Alte Deko um das Dashboard entfernt
- **Generator:** `islandstyle.hide_outside` blendet alle Rahmen-Teile mit fester Lage aus, die nicht ganz in der Fläche liegen: Pfade über ihre echten Ausmaße, Rechtecke, Texte und Knöpfe. Betroffen waren alte Außenrahmen (Nord: Umriss 70 px außen, Thermometer, weißer Kasten), Deko neben und unter der Fläche (Tokyo, Nothing, Matugen …).
- **Laufzeit:** `DashSurface` schneidet den Rahmen auf die Fläche zu, für Teile, deren Lage die Logik bestimmt (Tokyo: Zeichenregen, Log; Matugen: Laufschriften). Klicks außerhalb gehen nicht mehr an unsichtbare Deko.
- **Ergebnis:** Das Dashboard ist die Fläche plus die Flügel-Widgets.
- **Flügelfläche (07.12.):** Unter jedem Flügel liegt eine deckende Fläche im Grund des Themes (`DashSurface`, Repeater vor den Kacheln): umfasst alle Flügel-Widgets einer Seite mit 10 px Rand (halber Kartenabstand), Radius konzentrisch 12 + 10 (eckig bei `sq`-Themes), erscheint mit den Flügeln. Vorher waren Ränder und Fugen durchsichtig; über der hellen Schauwand (ws 2) schienen deren Felder und Schrift durch, die Karten waren unlesbar.
- **Hinweis:** Die weißen Bögen bei Nothing gehören zum Wallpaper `glyph.png`.

## Gothic-Dashboard: Kathedrale (07.12.2026)
Zwei Shader-Ebenen in `kit/DashSurface.qml`, nur im Theme Gothic, mit Ebene/Effekte abschaltbar:
- **Unter den Kacheln** `kit/shaders/layer-gothic.frag`: große Fensterrose (16 Speichen, Sechspass, Lanzetten,
  Vierpass-Kreise) und schräger farbiger Lichtfall. Leuchtet additiv, nur in den Fugen zwischen den deckenden
  Kacheln (Maske `uTiles`), tritt hinter Schrift zurück (`uRead`), glüht mit der CPU-Last, am Zeiger heller.
- **Darüber** `kit/shaders/ornament-gothic.frag` (2560×1080): Wimperge mit Krabben, Kreuzblume und zweibahnigem
  Glasfenster über den Flügelspalten, Fialen dazwischen, je Flügel 7 Kerzen auf einem Sims (Flamme flackert mit
  der CPU, neigt sich vom vorbeistreichenden Zeiger weg, wird bei Volllast blutrot), Fries mit Rosenschließe unter der Mitte.
- Glasfarben: aus einem 256×144-Abbild des Wallpapers je Scheibe die kräftigste von drei Proben (echte Töne),
  jede fünfte Scheibe im Blutrot des Themes. Stein/Wachs/Flamme aus der Theme-Palette, keine festen Werte.
- Gemessen im Prüfstand: Theme-/Wallpaper-Wechsel max. 115 ms IPC-Antwort, Kanten mit Zwischenwerten (smoothstep).
