# Shell

Neuanfang am 29.10.2026: Die alte Shell (Notch, Desk, Einstellungen, Mitteilungen, Stopify, Glas,
cava/btop-Nachbauten, Sperrbildschirm …) ist komplett entfernt. Der alte Stand liegt im Git-Zweig
`shell-archiv`.

Übrig sind schlichte Teile ohne Design, dazu der [[Dateien|Dateimanager]]:

| Datei | Aufgabe | Taste |
|---|---|---|
| `quickshell/Wallpaper.qml` | zeichnet das Wallpaper auf jedem Bildschirm | – |
| `quickshell/island/` | Dynamic Island nach dem Design „A-Shell Dashboard Themes“ → [[Island]] | SUPER+SHIFT+D / T |
| `cursor/` | Cursor-Themes des Designs, je Theme eins → [[Cursor]] | – |
| `quickshell/kit/WallStrip.qml` | Wallpaper-Wechsler aus der Island | SUPER+SHIFT+W |
| `quickshell/kit/LauncherPanel.qml` | Launcher: Suche, Kategorien, App-Raster, Bühne mit Schnellaktionen | SUPER+SHIFT+SPACE |
| `quickshell/design/LockScreen.qml` | Sperre: Uhr, Passwort, lebende Ebene je Theme | – |
| `quickshell/winfx/` | Fenster-Effekte → [[Fenster-Effekte]] | – |
| `quickshell/exhibit/`, `hypr/exhibit.lua` | Schauwand auf Workspace 2: btop, cava, fastfetch, cmatrix, Uhr, Wetter, Medien → [[Schauwand]] | SUPER+2 |
| `quickshell/kit/PowerPanel.qml` | Power-Menü: wächst aus der Island, vier Glaslinsen (Bereitschaft, Abmelden, Neu starten, Herunterfahren), Pfeile/1–4/Enter | SUPER+SHIFT+P |
| `quickshell/kit/GlassPane.qml`, `kit/Backdrop.qml`, `theme/Look.qml` | Glas aller Flächen und Abstand der Island → [[Glas]] | – |
| `quickshell/theme/Pal.qml`, `theme/pal.js` | Matugen: alle Farben aus dem Wallpaper → [[Matugen]] · [[Clean]] | – |
| `quickshell/shell.qml` | hängt alles zusammen, IPC-Ziele `launcher`, `session`, `wallpaper`, `island`, `theme` | – |

- Das gewählte Wallpaper steht als Pfad in `zustand/wallpaper` (`~/.local/state/quickshell/wallpaper`).
- Escape schließt jedes Menü; immer nur eins ist offen.
- Launcher-Rangfolge: Anfang des Namens vor Wortanfang vor mittendrin vor Beschreibung/Stichwörtern.

## Start
`quickshell/scripts/start.sh` (Hyprland `hyprland.start`): startet die Shell aus der eingefrorenen
[[Laufzeit]] und nach einem Absturz nach 2 s neu. Transparent Huge Pages für die Shell aus und
`MALLOC_ARENA_MAX=2` – gemessen 318 MB → 197 MB RSS.
Aufruf von außen: `quickshell/scripts/ipc.sh launcher|session|wallpaper toggle`.

## Was in `quickshell/scripts` sonst noch liegt
`qs`, `py`, `werkzeug`, `laufzeit-einfrieren.py` ([[Laufzeit]], auch für Turbo, afetch, Stick und eigene
Programme) · `medien.sh` (Medientasten an den laufenden MPRIS-Player) · `dateien.sh`, `dateiwahl.py/.sh`
([[Dateien]] und sein Datei-Dialog). Wächter, Meldungen und D-Bus liegen in `system/` ([[Sicherheit]], [[Stick]]).

## Tastenkürzel
Die Kürzel der früheren Teile (Einstellungen, Screenshots, Mitteilungen …) bleiben in `hyprland.lua` und
`wm/tasten.txt` belegt, ohne Ziel → [[Tastenkürzel]].

## Testen
`test/testbench.sh start` – verschachteltes Hyprland, unsichtbar; `ipc launcher toggle`, `shot DATEI`, `stop`.
