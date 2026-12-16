# Cursor

Die 15 Cursor je Theme aus dem Design (`<Theme>Cursor.dc.html`): Zeiger, Hand, Greifen, Halten, Text,
Fadenkreuz, Verschieben, Warten, Arbeitet, Hilfe, Nicht erlaubt, 4 × Größe ändern.

- `cursor/quelle/<theme>/<rolle>.svg` – die SVGs aus dem Design, `cursor/hotspots.json` die Hotspots.
- `cursor/bauen.py rastern` – Qt (eingefrorene Laufzeit) rastert in 24/32/48/64 px über
  `cursor/rastern.qml`; braucht eine Wayland-Sitzung → im Prüfstand:
  `test/testbench.sh run quickshell/scripts/py cursor/bauen.py rastern`
- `cursor/bauen.py schreiben` – eigener Xcursor-Schreiber (kein xcursorgen), dazu alle üblichen
  Cursor-Namen als Verweise → `cursor/themes/A-Shell-<Name>/`.
- `cursor/bauen.py einrichten` – Verweise in `~/.local/share/icons`.
- Die Shell (`theme/Theme.qml`) setzt beim Start und bei jedem Theme-Wechsel das passende Theme:
  `hyprctl setcursor` und `gsettings` (GTK). Größe 24 (Wunsch 20.11.: 32 war zu groß).
