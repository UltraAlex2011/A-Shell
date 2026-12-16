# Glas der Island und Flächen

Island, Launcher, Theme- und Wallpaper-Wechsler, Power-Menü und Dashboard tragen dasselbe Glas. Die Island
hängt oben an der Kante: Ihre Schultern (Ohren) sind Teil des Glases, so ist sie mit der Kante verbunden.
Unter der Island halten die Fenster Abstand (`below`).
Zurück zu [[Shell]] · [[Island]] · [[Design-Umsetzung]]

## Einstellungen (`~/.local/state/quickshell/look.json`, wirken sofort)

| Schlüssel | Standard | Wirkung |
|---|---|---|
| `gap` | 0 | Abstand der Island zur oberen Kante in px; 0 = angedockt (Standard), > 0 schwebt sie |
| `below` | 24 | Abstand der Fenster unter der Island in px |
| `material` | `schwarz` | `glas` oder `schwarz` (deckend); Wechsel gleitet |
| `tint` | 0.62 | gleichmäßige Abdunklung; ist das Bild dahinter hell, wird die ganze Fläche gleichmäßig dunkler |
| `refraction` | 1.3 | Brechung am Rand 0–2 |
| `frost` | 0.35 | Weichzeichnung des gebrochenen Wallpapers 0–2 |
| `dispersion` | 1 | Farbsaum der Brechung 0–2 |
| `shadow` | 0 | Schatten unter schwebenden Flächen 0–2 |
| `shine` | 1 | Glanzlichter und Spiegelung der Kante 0–2 |
| `pattern` | 0 | Stärke des Theme-Musters im Glas 0–2 (große Flächen ~⅓, Power-Linsen ohne) |

Setzen: `qs ipc call look set gap 14` (Lesen: `look get gap`). Daueranimationen folgen weiter `fx.json` (Fx).

## Aufbau

- `theme/Look.qml` – Singleton mit den Werten oben und den Theme-Paletten (`kit/skins/themes.json`).
- `kit/Backdrop.qml` – das Wallpaper des Fensters als Textur: liegt um die Fensterlage verschoben, damit seine
  Koordinaten Bildschirmkoordinaten sind; dasselbe Bild mit denselben Effekten (WallImage), halbe Auflösung mit
  Mipmaps (die Stufen sind der Frost), weicher Bildwechsel. Nur geladen, solange Glas gewählt ist und das Fenster offen.
- `kit/GlassPane.qml` – legt sich auf eine Form (`anchors.fill`), zeichnet Glas und Schatten; Eckradien je Ecke.
- `kit/shaders/lens/` – `common.glsl` + `<theme>.glsl` + `main.glsl`, gebaut mit `bauen.py` zu `lens-<theme>.frag(.qsb)`.

Wie das Glas entsteht: `kit/Backdrop.qml` baut das Bild hinter der Fläche nach – das Wallpaper und darauf live
die Fenster, die die Glasfläche berühren (Fensteraufnahme per Hyprland-Toplevel-Export, `ScreencopyView`, halbe
Auflösung). Die Shell selbst ist darin nicht enthalten, also keine Rückkopplung. Der Shader rechnet eine dicke Glasscheibe
mit gerundeter Kante (Viertelkreis, Breite B): Brechung nach Snellius (n = 1,5) durch die Dicke, Dispersion (je
Farbkanal eigener Index), Fresnel-Spiegelung der Umgebung an der steilen Kante, Glanzlichter (Licht steil von oben,
Gegenlicht von unten, eines folgt dem Zeiger), Absorption nach Dicke, leichter Frost (große Flächen stärker,
`frostScale`). Die Glasart des Themes neigt die Oberfläche fein (Rippen, Eisgrate, Blöcke …). Oben an der
Bildschirmkante hat die angedockte Island keine Kante. Grenze: abgerundete Fensterecken und Fensterschatten fehlen im nachgebauten Bild.

## Glasart und Muster je Theme

| Theme | Glas | Muster (klar gezeichnet, läuft im Bildtakt) |
|---|---|---|
| Tokyo Night | Neonglas | Datenströme: Neonlinien je Zeile mit eigenem Tempo, Zeilen springen |
| Gruvbox | Hitzeglas | aufsteigende Höhenlinien warmer Luft |
| Nord | Eisglas | Polarlicht-Fäden wehen, Licht wandert entlang |
| Blockwelt | Glasblöcke | 6-px-Raster, Blöcke leuchten schrittweise auf |
| Catppuccin | Flüssigglas | fließende Marmorlinien Mauve → Pink |
| Gothic | Rauchglas | blutrote Adern pochen wie ein Herzschlag |
| Nothing | Riffelglas | einzelne Abtastlinie fährt quer, Rippen blitzen auf |
| Matugen | Seifenhaut | Moiré zweier wandernder Ringfelder |

## Reaktionen

Zeiger (Lupe in der Brechung), Klick (Brechungswelle), Druck (gibt nach), Formtempo (Farbsaum), Öffnen (Brechung
setzt ein), Wallpaper-Wechsel (blendet im Glas mit über), Theme-/Materialwechsel (Farben gleiten).

Takt: Bildtakt, solange sichtbar; nichts unter Vollbild oder bei `fx` aus.
Gemessen im Prüfstand (30.11.): +25–37 MB RAM, Leerlauf 2,4 % (vorher 1,4 %), offener Launcher über einem
laufenden Fenster 6 % eines Kerns.
