# Einstellungen

SUPER+SHIFT+E: Die Island wird zum Einstellungsmenü (`quickshell/kit/SettingsPanel.qml`, Grundlage
`IslandPanel` wie Launcher und Power-Menü). Jede Änderung wirkt sofort.

## Aufbau
| Datei | Zweck |
|---|---|
| `quickshell/settings/schema.js` | Verzeichnis **aller** Einstellungen: Bereich, Ablage, Regler, Grenzen, Vorgabe, Suchwörter |
| `quickshell/settings/Settings.qml` | Lesen/Schreiben, Schnappschuss, Standard, Rückgängig, Profile |
| `quickshell/settings/standard.json` | Der Standard vom 08.12.2026 – „Alles auf Standard“ führt dorthin |
| `quickshell/scripts/saves.sh` | Profile: eigenes Git-Repo, Abgleich mit GitHub (nur `sh` + `git`) |
| `hypr/settings.lua` | Hyprland-Werte aus `hypr.json` (live per `hyprctl eval 'ashell_settings()'`) |

Das Menü schreibt genau in die Dateien, die die Bauteile ohnehin beobachten (`~/.local/state/quickshell/`:
`look.json`, `fx.json`, `layer.json`, `winfx.json`, `exhibit.json`, `wallpaper-optionen.json`, `settings.json`,
`dateien.json`, neu `hypr.json`; dazu Theme und `~/.local/state/a-shell/still`). Kein Bauteil musste dafür
umgebaut werden. Neue Einstellung = ein Eintrag in `schema.js` (und, falls neu, die Ablage in `Settings.qml`).

Bereiche: Aussehen, Theme & Effekte, Island & Lage, Wallpaper (inkl. Effekte des aktuellen Bildes), Fenster
(Hyprland), Eingabe, Dashboard, [[Schauwand]], Mitteilungen, [[Dateien]], Profile.

## Bedienung
- Tippen sucht über alle Bereiche (Name, Hinweis, Suchwörter, interne Namen wie `gaps`), jedes Wort muss passen.
- ↑↓ wählen, ←→ ändern, Enter schaltet/fokussiert Textfelder, Tab Bereich, Entf/Rechtsklick: Zeile auf Standard.
- Ein Punkt vor dem Namen zeigt: anders als Standard.
- Strg+S speichert ein Profil, Strg+Z nimmt Laden/Zurücksetzen zurück (Stand davor in `einstellungen-vorher.json`).
- Löschen eines Profils braucht einen zweiten Klick (3 s).

## Profile auf GitHub
`~/.local/share/a-shell/saves` ist ein Git-Repo, Gegenstelle das private Repo `UltraAlex2011/a-shell-saves`
(abgeleitet aus dem Remote der A-Shell, oder `$A_SHELL_SAVES_REMOTE`). Speichern = Commit + Abgleich im
Hintergrund (holen mit `--rebase`, dann hochladen). Ohne Netz bleibt alles lokal und wird beim nächsten Öffnen
des Menüs nachgeholt. Auf einem neuen Rechner holt der erste Aufruf die Profile von GitHub. Stand des Abgleichs:
`~/.local/share/a-shell/saves-sync.json` (oben rechts im Menü). Fehlt git, bleiben Profile lokal.

Ein Profil enthält alle Ablagen vollständig (fehlende Schlüssel mit der Vorgabe), Theme, „Nicht stören“ und das
Wallpaper; Pfade unter `$HOME` stehen als `~/…`, damit Profile auf jedem Rechner passen. Der Wallpaper-Verlauf
gehört nicht dazu.

## Skripte
```
qs ipc call settings toggle | view <0..10> | search <text>
qs ipc call settings set hypr.gaps_in 10 | get look.tint
qs ipc call settings save "Name" | reset | snapshot
```
`snapshot` gibt den ganzen Stand aus – so entstand `standard.json` (Pfade danach auf `~` umgeschrieben).
