# Matugen: Farben aus dem Wallpaper

Im Theme Matugen nimmt die ganze Shell die echten Farben des Wallpapers an: Island, Dashboard (Kacheln,
Shader-Hintergrund, Lüfter), Sperre, Launcher, Theme- und Wallpaper-Wechsler, Power-Menü, Glas,
Fenster-Effekte, Fensterschatten in Hyprland, kitty, Neovim und die Terminal-Bilder (art.py).
Zurück zu [[Shell]] · [[Design-Umsetzung]] · [[Design-Compiler]]

## Ablauf
1. `quickshell/theme/Pal.qml` liest `~/.local/state/quickshell/wallpaper`. Ist das Bild neu, lädt es kurz
   den **ColorQuantizer** der eingefrorenen Laufzeit (32 Farben, Median-Schnitt – jede Farbe steht für gleich
   viele Pixel, also zählt die Häufigkeit als Fläche). Kein matugen, kein Python, kein Netz.
2. `quickshell/theme/pal.js` rechnet in OKLCh die Rollen: Grund = Ton der größten Fläche, Akzent = kräftigste
   Farbfamilie (die echte Bildfarbe), Verzierung = nächste Familie mit anderem Ton, Rot für Warnungen nur,
   wenn das Bild eins hat.
3. Jede Farbe des Designs (dunkle Material-Grundpalette, Saat `#6750a4`) wird umgerechnet: Familie bestimmen
   (Primär, Sekundär, Tertiär, Fehler, Zusatzfarben, Grau), Ton und Buntheit aus dem Bild, Helligkeitsstufen
   des Designs bleiben (Kontrast, Ebenen). Der Akzent ist die Bildfarbe 1:1; nur wenn er auf dunklem Grund
   zu schwach wäre, wird er im selben Ton bis L 0.62 aufgehellt.
4. Ergebnis in `~/.local/state/quickshell/matugen.json` – beim Start gilt sofort der letzte Stand.

## Wo die Farben ankommen
- `design/Dc.js` `col()`: alle Farben der Design-Szenen und Kacheln (meldet die Bindung an `Pal.rev` an).
- `island/IslandThemes.js`: die Matugen-Einträge der Tabellen sind lebendig (`Pal.live`).
- `Pal.themeList()` für `kit/skins/themes.json` (Launcher, Wechsler, Dashboard, `Look.pal`).
- Shader: `design/compiler/livecolors.py` macht feste Farbkonstanten zu Uniforms `uC0..uC11`
  (Grundfarben in `<shader>.pal.json`), `design/DesignFx.qml` setzt sie umgerechnet.
- Generierte Szenen (`design/matugen/*/Scene.qml`): feste Farben laufen über `Dc.col` (gen.py → livecolors.py).
- `services/ThemeExport.qml`: `~/.local/state/quickshell/kitty-matugen.conf`, `nvim/palette.lua` (für jedes Theme).

Noch nicht: Cursor (`cursor/quelle/matugen`, wird gebaut), Anmeldung/Boot (art.py sync nimmt die Farben mit,
sobald es läuft).
