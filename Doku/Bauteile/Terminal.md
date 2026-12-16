# Terminal

Das Terminal (kitty + bash) folgt dem Theme der Shell.

- `services/ThemeExport.qml` schreibt beim Theme-Wechsel `~/.local/state/quickshell/theme` (Name) und
  `terminal.conf` (bindet `kitty/themes/<theme>.conf` ein) und schickt kitty `SIGUSR1` (neu laden).
- `kitty/themes/<theme>.conf`: 16 Farben, Auswahl, Cursorform und -spur, Deckkraft, Innenabstand, Tab-Leiste.
- Prompt (`shell/a-shell.bash`, `_a_stil`): Linien, Zeichen, Trenner und Pfeil je Theme.
- afetch (`fastfetch/afetch` + `fastfetch/fetchinfo.py`, auch als `fastfetch`): schlicht in einer Farbe –
  links eine zufällige Metal-ASCII-Art aus `fastfetch/metal/` (Quellen in `fastfetch/metal/QUELLEN.md`),
  rechts Benutzer@Rechner und neun Zeilen (os, kernel, wm, shell, pakete, laufzeit, cpu, gpu, ram),
  Schlüssel gedimmt in derselben Farbe. Farbe: `afetch.farbe` in `~/.local/state/quickshell/settings.json`
  („weiss“ Standard, „theme“ = Akzent des Themes). `afetch <name>` / `afetch.bild` wählt ein Bild,
  `afetch --liste` zeigt alle. Passt nichts ins Fenster, druckt afetch gar nichts; ohne Terminal still.
