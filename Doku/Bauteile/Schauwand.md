# Schauwand

Workspace 2 (einstellbar) ist eine feste Ansicht nach einem i3-Vorbild: kein Fenster, nichts
anklickbar, nichts schließbar – nur zum Ansehen. Alles zeigt echte Werte und ist selbst gebaut.

## Aufbau
| Datei | Zweck |
|---|---|
| `quickshell/exhibit/Exhibit.qml` | Ebene unter den Fenstern (Layer *bottom*, ohne Eingabe, Fenster bleibt offen) je Bildschirm; Wechsel-Bewegung wie die Fenster (siehe „Wechsel“); liest die Einstellungen |
| `quickshell/exhibit/Board.qml` | Wallpaper in Graustufen (`kit/WallImage`, gleiche Passung wie das Wallpaper), Raster (Maße des Vorbilds 1894 × 1012 Einheiten, skaliert), Palette, startet die Helfer |
| `MediaPanel.qml` | Cover, Titel, Künstler, Album, Fortschritt mit leuchtendem Kopf (MPRIS); liefert die Covertönung (`ColorQuantizer`) für die Stimmungsfarbe |
| `FetchPanel.qml` | Steckbrief wie fastfetch; zeigt so viele Zeilen, wie passen, zuletzt eine Grau-Farbreihe |
| `SensorPanel.qml` | alle Temperaturen und Lüfter wie `sensors`, zwei Spalten, lesbare Namen |
| `CalendarPanel.qml` | Monatskalender wie `cal` mit KW, heute hinterlegt |
| `SpectrumPanel.qml` | cava-Nachbau: 22 Balken aus 12 gestapelten Blöcken, ein Block bleibt in der Stille als Grundlinie stehen (06.12. vom User den Shader-Pillen vorgezogen, ohne fallende Spitzen); Blockform und Verlauf je Theme, Schein (`MultiEffect`-Schatten in der Spitzenfarbe) |
| `TopPanel.qml` + `top.js` | btop-Nachbau als Zeichenraster (cpu, ram/platten, netz, prozesse); wächst mit der Höhe |
| `CurveGraph.qml` | Verlaufsgraphen (QtQuick.Shapes, CurveRenderer): weiche Linie mit zarter Fläche, gleitet zwischen zwei Messungen gleichmäßig weiter, Skala federt mit |
| `MatrixPanel.qml` + `shaders/matrix.frag` | cmatrix-Nachbau (ASCII) auf der GPU: Zeichenatlas einmal gezeichnet, zwei Tropfen je Spalte, Kopf mit Hof, nachleuchtende Spur, wechselnde Zeichen |
| `ClockPanel.qml` | Uhr aus Blöcken wie tty-clock, Kippziffern (Blöcke federn als Welle auf/ab), Sekundenleiste (60 Striche, erlischt zur vollen Minute als Welle), Doppelpunkt atmet |
| `Frame.qml` + `frames.js` | gemeinsamer Rahmen: ein Canvas zeichnet Kante, Verzierung und Fläche im Stil des Themes (siehe „Stile“), ragt für Schein und Schnee um `bleed` über das Feld; Titel/Zusatz in der oberen Linie (btop-Art) |
| `shaders/ambient.frag` | Lichtstimmung hinter den Feldern: zwei weiche Lichtflecken, additiv (hellt auf statt zu übermalen), Stärke folgt dem Bass (`Board.energy`) |
| `WeatherPanel.qml` | Wetter von open-meteo.com, letzter guter Stand in `exhibit-wetter.json` |
| `probe/sysprobe.c` → `bin/sysprobe` | Systemwerte aus /proc und /sys als JSON-Zeilen |
| `probe/spectrum.c` → `bin/spectrum` | FFT-Spektrum vom Monitor des Standardausgangs (`pw-record`) |
| `hypr/exhibit.lua` | Hyprland: Fenster, die auf dem Workspace aufgehen oder dorthin geschoben werden, kommen auf den nächsten; wer gerade davor sitzt, springt mit |

Die beiden Helfer sind statisch gebaut (`probe/build.sh`) und liegen fertig im Repo – sie brauchen
nur den Kernel; `spectrum` ruft `pw-record` von PipeWire auf. Fällt ein Helfer aus, startet die
Schauwand ihn nach 3 s neu. Läuft nur, solange die Schauwand zu sehen ist.

## Einstellungen
`~/.local/state/quickshell/exhibit.json`, wirken sofort (auch für Hyprland):
`workspace`, `city` (Ort fürs Wetter), `gray` (Wallpaper/Cover grau), `dim` (Abdunklung),
`opacity` (Deckkraft der Felder), `interval` (Takt der Systemwerte, ms), `fps` (Spektrum),
`textSize` (Zeilenhöhe in Einheiten des Vorbilds, 22 = wie im Vorbild; Standard 15, User will klein und voll),
`motion` (Federn, Kippziffern, Gleiten der Graphen; `false` = Werte springen),
`style` (Rahmen und Balken eines bestimmten Themes, `""` = aktuelles Theme), `glow` (Schein 0..2, 0 = aus).
Was die kleinere Schrift an Platz frei macht, füllen die Felder selbst (mehr Prozesse, Steckbrief-Zeilen,
Wettertage, CPU-Zusatzzeilen, Sensoren).

## Wechsel (06.12.2026)
- Die Felder gleiten beim Workspace-Wechsel wie die Fenster: gleicher Stil (`slide`, `slidevert`,
  `slidefade N%` …) und dieselbe Feder des Themes. `hypr/motion.lua` schreibt beides bei jedem Theme-Wechsel
  nach `~/.local/state/quickshell/ws-motion.json` (hyprctl nennt Federn nur beim Namen), `Motion.springSamples()`
  rechnet die Feder nach. Richtung wie Hyprland: höherer Workspace kommt von rechts bzw. unten.
- Das graue Bild steht still und blendet über das bunte; es nutzt `kit/WallImage` mit den Effekten des
  Wallpapers, darum liegt es deckungsgleich (vorher eigene Passung ohne die 4 % Parallaxe-Rand: ~50 px Versatz am Rand).
- Das Fenster bleibt offen (Layer-Regel `no_anim`): Neu anlegen kostete im Prüfstand ~0,9 s.
- Kein Vorladen: Die Felder werden erst beim Wechsel gebaut (~80 ms, Loader synchron) und bleiben geladen,
  solange sie sichtbar sind oder gleiten. Vorladen wurde entfernt: der asynchrone Loader stürzte in Qt 6.11 ab
  (QQmlIncubator), und versteckte Rahmen machten jeden Theme-/Wallpaper-Wechsel ~2,5 s langsam.
- Rahmen-Canvas zeichnet im eigenen Thread (`Canvas.Threaded`), damit der Schatten-Blur die Oberfläche nicht blockiert.
- `"motion": false`: nur Deckkraft.

## Messwerte (05.12.2026)
Sichtbar ~26 MB mehr und ~7 % eines Kerns (Matrix 25 Bilder/s, Spektrum bis 60), unsichtbar nichts.
Kanten der Felder geglättet gemessen.

## Fallen
- QML: `left`, `bottom`, `data`, `scale` sind Eigenschaften jedes Items – nicht als eigene Namen nehmen.
- `StyledText` fasst Leerzeichenfolgen zusammen (auch `&nbsp;`); das btop-Raster nutzt RichText mit `white-space: pre`.
- `FontMetrics.advanceWidth` lieferte die halbe Zeichenbreite; gemessen wird an einem unsichtbaren Text.
- Eigenschaften, die mit `on` + Großbuchstabe beginnen, hält QML für Signal-Handler.
- `top.js` (`.pragma library`) wird beim Speichern nicht neu geladen: nach Änderungen die Shell neu starten.

## Stile (06.12.2026)
Jedes Theme hat eigene Rahmen und Balken; Farben kommen weiter aus der Palette des aktiven Themes.
| Stil | Rahmen | Balken |
|---|---|---|
| Clean | Haarlinie, von oben beleuchtet, ohne Effekte | gerundete Blöcke, Linie → acc2, Schein in Stimmungsfarbe |
| Tokyo Night | abgeschrägte Ecken, leuchtende Klammern (acc oben links, acc2 unten rechts), vier Statuslichter unten | LED-Blöcke line → acc → acc2 |
| Gruvbox | doppelte Linie wie Rahmenzeichen, Eckblöcke, warmer Schein | eckig, acc2 → acc → warn (VU-Meter) |
| Nord | Schneedecke auf der Oberkante, Eiszapfen, kalter Schein | gerundet, Spitze schneeweiß |
| Blockwelt | Pixelkante mit Stufenecken, Licht oben links, Schatten unten rechts | Pixelblöcke mit Kante und Licht, Spitze acc2 |
| Catppuccin | dicke Pastellkante im Verlauf, Fotoecken | Pillen acc → acc2 |
| Gothic | eingezogene Ecken mit Juwelen, Spitzbogen oben mittig, Silber + Karmin | Bleiglas: eckig mit Silberkante, warn → acc2 |
| Nothing | Punktreihe als Kante, rote Aufnahmelampe unten rechts | Punktmatrix, Spitze rot |
| Matugen | große Rundung, Kante in Stimmungsfarbe mit Schein, Fläche im Ton | gerundet, Linie → Stimmungsfarbe |
Messung Prüfstand (Testdaten, alle Felder sichtbar): 27 % eines Kerns (vorher 28–30 %), +28 MB.
Kanten gemessen: Zwischenwerte auf runden Kanten (Matugen 224 → 177 → 89 → 43).

## Zentrierung
Alle Felder nutzen denselben Innenabstand `b.pad` (20 Einheiten). Inhalte füllen die Breite
symmetrisch: Werte stehen rechtsbündig an der rechten Innenkante (Wetter, Sensoren), Raster
(cmatrix, btop) verteilen den Rest gleichmäßig auf beide Seiten. Im btop-Raster hat jeder
Kasten innen eine Zeichenbreite Luft zum Rahmen, links wie rechts.

## Farben
Seit 05.12. folgt die Schauwand dem Theme: Text, Linien und Flächen aus `Look.pal(Theme.current)`, Balken,
Messfelder und Graphen als Verlauf von der Linienfarbe zur zweiten Farbe (`acc2`). Das Wallpaper bleibt mit
`"gray": true` grau (wie im Vorbild); `false` zeigt es in Farbe. Das Cover ist dabei einfarbig im Ton der zweiten Farbe (`acc2`, bei Clean die Wallpaper-Farbe).

## Stimmungsfarbe (06.12.2026)
`Board.mood`: kräftigste Farbe des Covers (ohne fast Schwarz/Weiß/Grau, zu dunkle im selben Ton aufgehellt),
ohne Cover oder bei `gray` die zweite Theme-Farbe (`rampHi`). Färbt Spektrum-Köpfe und Schein, Matrix-Spur,
Graphen, Fortschritt, Sekundenleiste, Kantenlicht und die Lichtstimmung. Gemeinsame Zeit `Board.time`
(FrameAnimation, nur solange sichtbar) treibt Regen und Licht.
Shader neu bauen: `/usr/lib/qt6/bin/qsb --glsl "100es,120,150" --hlsl 50 --msl 12 -o X.frag.qsb X.frag` (in `exhibit/shaders/`).

## Messwerte „alles lebt“ (06.12.2026, Prüfstand, gleiche Bedingungen)
Vorher: sichtbar 23,6 % eines Kerns. Nachher: 28–30 %, Speicher gleich (+~45 MB nur solange sichtbar, unsichtbar 0).
Kanten der Balken gemessen: Zwischenwert auf der Kante (#3C4658 → #1F242F → #0A0B12).
