# Abhängigkeiten

## Selbst gebaut (statt fremder Programme)
| Ersetzt | Eigener Nachbau |
|---|---|
| awww / swww / hyprpaper | `quickshell/Wallpaper.qml` → [[Shell]] |
| rofi/wofi als Starter | `quickshell/Launcher.qml` |
| wlogout | `quickshell/kit/PowerPanel.qml` |
| playerctl | `quickshell/scripts/medien.sh` (MPRIS über `busctl`) |
| fastfetch | `afetch` + `fastfetch/fetchinfo.py` |
| D-Bus-Bibliotheken | `system/dbuslib.py` |
| Dolphin / Nautilus, GTK-Dateidialog | [[Dateien]] (`quickshell/dateien/`, Portal `scripts/dateiwahl.py`) |
| gocryptfs / Vaults | [[Tresor]] (`quickshell/dateien/tresor.py`) |
| IDM / aria2 / Download-Manager | Turbo (`turbo/turbo.py` + Zen-Erweiterung) |
| btop, cava, cmatrix, tty-clock, sensors, cal, wttr | [[Schauwand]] (`quickshell/exhibit/`, Helfer in C) |

## Eingefroren (nicht sinnvoll selbst baubar)
Quickshell, Qt, Python, `ffmpeg`/`ffprobe`, `grim`, `bsdtar`, `wl-paste`/`wl-copy` → liegen in der [[Laufzeit]].

## Vom System (Kern des Betriebssystems)
Hyprland und `hyprctl` (bzw. der gewählte Kompositor), PipeWire-Werkzeug `wpctl`, `busctl`, `systemctl`,
`loginctl`, `sh`/coreutils, `find`, `git`, `xdg-desktop-portal(-gtk/-hyprland)`, `hyprpolkitagent`.
Sie gibt es nur, solange das System läuft.

Siehe auch [[Laufzeit]].
