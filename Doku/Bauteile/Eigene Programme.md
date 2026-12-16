# Eigene Programme

Rezeptbuch, Entpacker, Code Hub und alle künftigen eigenen Programme sind **eigene Repos** in
`~/Programme/<Name>` (Werkzeug und Vertrag: `~/Programme/Werkstatt`, Obsidian-Tresor `~/Programme`).
Seit dem Neuanfang der [[Shell]] (29.10.2026) gibt es keinen Gastgeber mehr: Jedes Programm öffnet sich
über sein `start.sh` im eigenen Fenster.

| Programm | Taste | Ordner |
|---|---|---|
| Rezeptbuch | ALT+O | `~/Programme/Rezeptbuch` |
| Entpacker | Doppelklick auf Archiv | `~/Programme/Entpacker` |
| Code Hub | ALT+H | `~/Programme/CodeHub` |

## So hängt es zusammen
- **Tasten**: `hyprland.lua` liest beim Laden jede `~/Programme/*/programm.json`, nimmt `"taste"` und
  belegt sie mit dem `start.sh` daneben. Neues Programm → Hyprland neu laden (`hyprctl reload`).
  Andere Kompositoren: `wm/bauen.py` macht dasselbe.
- **Installieren**: `install.sh` holt die Programme vom Stick (`<Stick>/Programme/*`, volle Klone)
  und ruft `werkstatt.py einrichten`; der Code Hub fragt nach seinem `install.sh`.
