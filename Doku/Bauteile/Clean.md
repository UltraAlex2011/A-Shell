# Theme Clean

Schlichtes Theme: Die Flächen der Shell (Dashboard, Island, Panels, Wechsler, Sperre) sind ganz schwarz,
Schrift, Linien und der Hauptakzent sind farbloses Grau bis Weiß. Die **zweite Farbe** (Sekundär) ist die
**Hauptfarbe des Wallpapers** (die reinste echte Farbe des bunten Tons mit der größten Fläche, Quantisierer mit 64 Farben; fast schwarze/graue Flächen zählen nicht, sonst wirkt sie weiß). Keine Effekte, keine
Hintergrund-Animationen. Island und Flächen tragen eine feine helle Haarlinie, damit Schwarz sich auch vor
dunklem Wallpaper abhebt; an den Ohren der angedockten Island läuft sie weich aus, die Rundung in die
Bildschirmkante bleibt ohne Linie (`Look.edge`, Vorgabe in Clean 0,4; `qs ipc call look set edge 0..1`, `-1` = Vorgabe).
Zurück zu [[Shell]] · [[Matugen]]

## Aufbau
- `theme/Theme.qml`: `clean` in `ids`, `bases.clean = "matugen"`. `Theme.base` nennt das Theme, dessen Dateien
  gelten (Skins, Logik, Szenen, Shader, Wallpaper-Ordner `~/Pictures/wallpapers/matugen`). Bauteile mit
  eigenem `themeId` rechnen das über `assetId` um.
- `theme/pal.js` `mapClean()`: Grau und Primärfamilie des Designs → Buntheit 0, Flächen bis L 0,3 → Schwarz;
  Sekundär, Tertiär und Zusatzfarben → Ton und Buntheit der Hauptfarbe (`roles().m`, ohne bunten Ton: `bgc`), Helligkeitsstufen
  bleiben, mindestens L 0,62.
- `kit/shaders/pane.frag` `uEdge`: Haarlinie 1,5 px innen auf der Kontur, über die Ohren bis zur Bildschirmkante.
- Schauwand (`exhibit/Board.qml`) nimmt die Palette des aktuellen Themes (`Look.pal`), Balken laufen von der
  Linienfarbe zur zweiten Farbe.
  Warnungen bleiben die Warnfarbe des Bildes. `Pal.mode` schaltet die Regel, `matugen.json` hat Stand 2.
- `theme/Fx.qml`: im Theme Clean immer Stufe 0 (nur Deckkraft-Übergänge).
- `island/IslandThemes.js`: `clean`-Einträge als Kopie von Matugen mit fester Clean-Regel; Akzent der Island (aktiver Workspace, Ring, Visualizer, Balken) ist die Sekundärfarbe = Wallpaper-Farbe, nicht Weiß (Vorschauen
  zeigen Clean auch, wenn ein anderes Theme aktiv ist).
- `kit/skins/themes.json`: Eintrag `clean` mit `base: "matugen"`; `theme/schriften.json`: Google Sans wie Matugen.
- Programme außerhalb (kitty, Neovim, Prompt, afetch, Hyprland-Bewegung) bekommen `matugen` als Namen und die
  Farben in Clean-Regel (`services/ThemeExport.qml`).

## Ehrlich
Ist das Wallpaper fast farblos, wird auch der Akzent fast grau – erfunden wird kein Ton.
