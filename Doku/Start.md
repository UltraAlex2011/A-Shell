# A-Shell

Eigene Desktop-Umgebung auf Hyprland (Vorlagen auch für niri, MangoWC, Sway, labwc, Wayfire).
Seit dem Neuanfang am 29.10.2026 ist die Shell bewusst klein: Wallpaper, Wallpaper-Auswahl, Launcher,
Power-Menü und der Dateimanager → [[Shell]], [[Dateien]]. Alles liegt in `~/A-Shell`; die üblichen Orte sind Symlinks darauf.

## Ordner

| Ordner | Inhalt | Symlink |
|---|---|---|
| `quickshell/` | die Shell → [[Shell]] und gemeinsame Werkzeuge (`scripts/`) | `~/.config/quickshell` |
| `hypr/` | Hyprland-Konfiguration `hyprland.lua` | `~/.config/hypr` |
| `wm/` | niri, MangoWC, Sway, labwc, Wayfire (aus `tasten.txt` gebaut) | `~/.config/<wm>` |
| `installer/` | Paketlisten, NixOS-Modul für `install.sh` | – |
| `kitty/` | Terminal-Konfiguration | `~/.config/kitty` |
| `nvim/` | eigener Neovim-Aufbau ohne Plugins → [[Neovim]] | `~/.config/nvim` |
| `fastfetch/` | `afetch` (Art des Themes + Systeminfos) | `~/.local/bin/afetch` |
| `art/` | ASCII-Arts der Themes für afetch und Bootbild | – |
| `login/` | Anmeldebildschirm aus dem Design (SDDM), `sudo login/install` | `/usr/share/sddm/themes/a-shell` |
| `boot/` | Bootbild (GRUB-Theme + Splash bis SDDM), `sudo boot/install` | `/usr/local/share/a-shell/boot` |
| `tresor/` | Befehl `tresor` für verschlüsselte Ordner → [[Tresor]] | `~/.local/bin/tresor` |
| `laufzeit/` | eingefrorenes Quickshell/Qt/Python + Werkzeuge → [[Laufzeit]] | `~/.local/share/quickshell-laufzeit` |
| `zustand/` | Wallpaper-Wahl, Dateimanager-Zustand, Wächter-Merkliste | `~/.local/state/quickshell` |
| `portal/` | Datei-Dialog = eigener Dateimanager, Portal-Wahl je Kompositor | einzelne Dateien |
| `turbo/` | Download-Beschleuniger + Zen-Erweiterung | `~/.local/bin/turbo` |
| `system/` | Wächter, Stick-Dienste, Sicherheit | einzelne Dateien |
| `Doku/` | diese Dokumentation (Obsidian-Tresor) | – |

## Einstieg
- [[Shell]] – was die Shell heute ist
- [[Tastenkürzel]]
- [[Regeln]] – wonach hier gebaut wird
- [[Laufzeit]] und [[Abhängigkeiten]] – warum Updates nichts kaputtmachen
- [[RAM-Budget]] – alles zusammen unter 1 GB
- [[Stick]] – USB-Stick als Installationsquelle, Git
- [[Sicherheit]] – Schutzschichten und Wächter
- [[Kompositoren und Installation]] – `install.sh`
- [[Chronik]] – was wann dazukam

## Bauteile
[[Shell]] · [[Dateien]] · [[Tresor]] · [[Neovim]] · [[Zen]] · [[Eigene Programme]] (Rezeptbuch, Entpacker, Code Hub)

## Starten / Neustarten
- Die Shell startet mit Hyprland über `quickshell/scripts/start.sh` (startet bei Absturz neu).
- Neu laden: Quickshell lädt geänderte `.qml`-Dateien selbst neu.
