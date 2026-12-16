# Island

> **Stand 04.12.2026:** neue, klare Form nach Caelestia für alle Themes (Wunsch des Users). Eine Fläche
> (`kit/Pane.qml` + `kit/shaders/pane.frag`) aus Körper und zwei weichen Ohren in die Bildschirmkante, oben
> deckend, nach unten ganz leicht durchsichtig (`Look.fade`, Standard 0.1). Workspaces als Pillen, Uhr in der
> Zierschrift des Themes, Visualizer mit runden Köpfen. Je Theme unterscheiden sich nur Farben und Schrift
> (`island/IslandThemes.js`, `theme/schriften.json`). Ränder, Ohren-SVGs, Verzierungen und der Tokyo-Prunk-Rand
> mit Lauflicht sind raus. Dieselbe Fläche tragen Dashboard, Panels (Launcher, Power, Wechsler) und die
> Bildschirm-Flächen, damit alles, was aus der Island wächst, eine Form ist.

Dynamic Island oben in der Mitte jedes Bildschirms. 1:1 nach dem Design „A-Shell Dashboard Themes“
(Claude-Design-Leinwand, Zeichenfläche `Island.dc.html` auf der Seite „Island & Animationen“ und je Theme
`<Theme>Island.dc.html`). Sie ist der Ursprung, aus dem später Dashboard, Launcher, Sperre, Anmeldung,
Theme- und Wallpaper-Wechsler herauswachsen → [[Design-Umsetzung]].

## Was sie kann
- **Kopfzeile:** Workspaces links (Pillen), rollende Uhr mittig (Zierschrift), Visualizer rechts.
  Beim Darüberfahren bleibt sie, wie sie ist: keine Nummern, kein Datum, kein Wachsen (04.12. entfernt).
- **Workspaces:** Mausrad und Ziehen über die Anzeige wechseln den Workspace. Bei jedem Wechsel
  (auch per Tastenkürzel) klappt kurz der Switcher mit Fenster-Miniaturen auf.
- **Klick auf die Uhr** schaltet durch: Switcher → Medien → Lautstärke → Mitteilung → Werte → zu.
  Klick auf den Visualizer öffnet/schließt die Medien.
- **Echte Daten:** Workspaces und Fensteranordnung aus Hyprland, Medien aus MPRIS (Cover, Titel,
  Fortschritt, Abspielen/Pause), Lautstärke aus Pipewire, letzte Mitteilung, Werte aus `/proc` und `/sys`
  (CPU, RAM, CPU-Temperatur, Akku bzw. „Strom: Netz“, LAN/WLAN, Laufzeit, Updates per `pacman -Qu`).
- **8 Themes:** Tokyo Night, Gruvbox, Nord, Blockwelt, Catppuccin, Gothic, Nothing, Matugen –
  gleiche Form, eigene Farben und Schriften.

## Dateien
| Datei | Aufgabe |
|---|---|
| `quickshell/island/Island.qml` | Fenster je Bildschirm, holt die echten Daten |
| `quickshell/island/IslandView.qml` | Darstellung und Bedienung (wie `renderVals` im Design) |
| `quickshell/island/IslandThemes.js` | Farben, Maße, Formen der 8 Themes (TH, MARK, BANDS, EAR aus dem Design) |
| `quickshell/island/Slot.qml`, `VizBar.qml`, `WsCard.qml`, `StatTile.qml`, `Panel.qml` | einzelne Bauteile |
| `quickshell/kit/Pane.qml`, `kit/shaders/pane.frag` | Fläche der Island samt Ohren, oben deckend, unten leicht durchsichtig |
| `quickshell/island/SvgPath.qml`, `CssBox.qml`, `HardGradient.qml`, `Txt.qml` | Bausteine (Pfade, Kästen, harte Verläufe, Text) |
| `quickshell/island/tiles/` | Kachelbilder Eiszapfen und Dornen (Gras/Erde/Punkte baut `IslandThemes.js` pixelweise) |
| `quickshell/motion/Motion.qml` | die Federkurven des Designs als Stützstellen, `at()` rechnet sie wie CSS `linear()` |
| `quickshell/motion/Tween.qml`, `Pulse.qml` | Feder für jeden bewegten Wert (Ersatz für Behavior) und Endlos-Puls |
| `quickshell/island/ClockDigit.qml` | eine Ziffernrolle der Uhr |
| `quickshell/theme/Theme.qml` | aktuelles Theme (gespeichert in `zustand/theme`) und Schriften |
| `quickshell/services/SystemStats.qml` | Systemwerte, liest nur solange das Werte-Panel offen ist |
| `quickshell/schriften/` | Originalschriften (OFL), `instanzen.py` baut daraus feste Dateien je Gewicht |

## Tasten
| Kürzel | Wirkung |
|---|---|
| SUPER+SHIFT+D | Werte-Panel der Island (bis das Dashboard des Designs gebaut ist) |
| SUPER+SHIFT+T | Theme-Wahl in der Island (bis zum Theme-Wechsler des Designs) |

Per Kürzel geöffnet hält die Island den Tastaturfokus, bis sie zu ist: Esc schließt, Tab/Shift+Tab
wechselt die Ansicht, Workspaces ←/→ und 1–9, Medien Leertaste und ←/→ (Titel), Lautstärke ↑/↓
(5 %), Theme-Wahl ←/→ und Enter. Workspace-Wechsel per Hyprland-Kürzel klappen die Island nicht
mehr auf, nur die Markierung gleitet (Wunsch 20.11.: „zu langsam“).

## Bedienen von außen
- `qs ipc call theme set nord` (Namen: tokyonight, gruvbox, nord, minecraft, catppuccin, gothic, nothing, matugen)
- `qs ipc call island cycle` · `qs ipc call island toggle media|volume|notif|dash|ws|themes`

## Warum so gebaut (Fallen)
- **Nie `Easing.BezierSpline`:** Qt (6.11 und 6.12) beschädigt mit den 40/48-Punkt-Kurven des Designs
  den Speicher. Die Folge waren zufällige Abstürze an ständig wechselnden Stellen (Shapes, FreeType,
  NVIDIA-Treiber, `getenv`), bis hin zur Neustart-Schleife der echten Shell. Nachgewiesen am 20.11. mit
  einem zuverlässigen Reproduzierer: eingebaute Qt-Kurve → keine Abstürze. Darum rechnet
  `Motion.at()` die Kurven selbst (stückweise linear, exakt wie CSS), und `Tween` bewegt nur einen
  Fortschritt 0..1 gleichmäßig.
- **`Tween` statt Behavior:** Kurve und Dauer hängen oft vom Zustand ab (Wachsen/Schrumpfen, auf/zu).
  Ändern sie sich während einer laufenden Animation, stürzt Qt ab. `Tween` hält an, setzt die Kurve und
  startet neu. `Tween` ist ein unsichtbares Item mit einer gewöhnlichen Kind-Animation; eine Animation,
  die nur an einer Eigenschaft hängt oder sich selbst animiert, stürzt ab.
- **`follow:` nur mit Namen der Bauteil-Wurzel oder über ids:** Ein Tween sieht die Eigenschaften
  seines Eltern-Elements nicht, nur die der Wurzel (oder eines Repeater-Delegats).
- **Keine `QtQuick.Shapes`, keine variablen Schriften, kein `Qt.createQmlObject`:** vorsorglich gemieden
  (Shapes und variable Schriften waren auffällig). Formen zeichnet Canvas (`SvgPath.qml`), Ränder sind
  Rechtecke mit oben abgeschnittener Kante, Schriften liegen als feste Dateien je Gewicht vor.
- **Canvas-Eigenheiten:** Muster aus Bildern bleiben leer → Kacheln pixelweise per `createImageData`;
  Strichmuster der Länge 0 werden nicht gezeichnet → Punktränder als einzelne Kreise; Zeichen-
  anforderungen bei Unsichtbarkeit verfallen → nach dem Sichtbarwerden erneut anfordern.
- **Pixelraster:** Miniaturen werden auf ganze Pixel gerundet wie in Chrome, sonst schimmern Kanten.
- **Schriften:** Die Ansicht stößt `Theme` selbst an (sonst greift eine Ersatzschrift);
  `TextMetrics.advanceWidth` enthält den Buchstabenabstand schon.
- **Theme-Wechsel:** Maße erst nach dem Wechsel neu berechnen (`Qt.callLater`), sonst gelten die alten.
- Daueranimationen (Lauflicht, Visualizer, Puls) ruhen, solange ein Vollbildfenster (Spiel) darüber
  liegt, und laufen sonst nur, wenn sich etwas bewegt.
- Oben reserviert die Island 18 px (`exclusiveZone`), zusammen mit Hyprlands `gaps_out = 20` beginnen
  Fenster genau unter der 38 px hohen Island. Unter Vollbild liegt sie bewusst nicht darüber.
- **Vollbild (30.11.):** Hat der aktive Workspace ein echtes Vollbildfenster (Hyprland-Modus 2/3, nicht
  Maximieren), nimmt sich die Island selbst vom Bildschirm (`underFullscreen` in `Island.qml`), statt sich
  auf die Ebenen-Reihenfolge von Hyprland zu verlassen – vorher tauchte sie manchmal über Spielen auf.
  Per Kürzel geöffnet erscheint sie trotzdem.

## Geprüft (20.11.2026, Prüfstand)
Bildvergleich gegen das gerenderte Design: alle 8 Themes in Ruhe deckungsgleich (bis auf
Animationsphasen), Außenmaße in Ruhe und Switcher bei allen gleich; Tokyo zusätzlich Zeigen, Switcher
und Werte im Detail. Stabilität: 160 Theme-/Ansichtswechsel, 2100 schnelle Umschaltungen, 70 Starts,
Uhrzeit-Reproduzierer – 0 Abstürze, beide Laufzeiten (0.3.1 eingefroren, 0.3.2 System).
Speicher der Shell mit Island: 236 MB RSS.
