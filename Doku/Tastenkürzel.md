# Tastenkürzel

Quelle: `hypr/hyprland.lua` (`mainMod` = SUPER); für die anderen Kompositoren `wm/tasten.txt`.

## Shell
| Taste | Funktion |
|---|---|
| SUPER+SHIFT+SPACE | Launcher → [[Shell]] |
| SUPER+SHIFT+P | Power-Menü |
| SUPER+SHIFT+W | Wallpaper-Auswahl |
| SUPER+SHIFT+E | Einstellungen → [[Einstellungen]] |
| ALT+N | Dateimanager → [[Dateien]] |

Weiter belegt, aber derzeit ohne Ziel (Teile am 29.10.2026 entfernt): SUPER+SHIFT+G/T/S/R/N/K/V/L,
SUPER+SHIFT+ALT+R, SHIFT+Druck, ALT+Druck, ALT+A/M/B/Q/I/C/#.

## Fenster und Arbeitsflächen
| Taste | Funktion |
|---|---|
| SUPER+RETURN | kitty |
| SUPER+SPACE | rofi |
| SUPER+W | Fenster schließen |
| SUPER+V | schweben an/aus |
| SUPER+P | Pseudo-Kachel |
| SUPER+F | Vollbild |
| SUPER+M | maximieren an/aus (Leisten bleiben) |
| SUPER+C | schwebendes Fenster mittig |
| SUPER+J | Teilung drehen (nebeneinander ↔ übereinander) |
| SUPER+Pfeile | Fokus |
| SUPER+SHIFT+Pfeile | Fenster verschieben |
| SUPER+ALT+Pfeile | Fenster mit dem Nachbarn tauschen |
| SUPER+CTRL+Pfeile | Größe ändern (gedrückt halten wiederholt) |
| ALT+TAB / ALT+SHIFT+TAB | Fenster durchgehen |
| SUPER+TAB / SUPER+SHIFT+TAB | nächste / vorige Arbeitsfläche |
| SUPER+Minus / SUPER+SHIFT+Minus | Ablage zeigen / Fenster in die Ablage legen |
| SUPER+1…0 / SUPER+SHIFT+1…0 | Arbeitsfläche wechseln / Fenster dorthin |
| SUPER+Mausrad | Arbeitsflächen durchblättern |
| SUPER+linke/rechte Maustaste | Fenster ziehen / Größe ändern |

## Dashboard (SUPER+SHIFT+D)
| Taste | Funktion |
|---|---|
| Pfeile | Kachel wählen (erster Druck zeigt nur den Fokusrahmen) |
| TAB / SHIFT+TAB | Kacheln der Reihe nach |
| ENTER / Leertaste | Detailansicht der Kachel öffnen (auch per Klick, abschaltbar) |
| ESC / Rücktaste | erst die Detailansicht, dann das Dashboard schließen |
| Prozesse: tippen | filtern nach Name oder PID; ←→ Sortierspalte, ↑↓ Bild↑↓ Pos1 Ende wählen |
| Prozesse: ENTF zweimal | Prozess bitten, sich zu beenden; SHIFT+ENTF zweimal = sofort abschießen |

Nur Hyprland hat alle Fensterkürzel. niri und Sway bekommen sie über `wm/tasten.txt`, soweit sie
ein Gegenstück haben (niri: kein Tauschen/Durchgehen/Ablage, Mod+Tab bleibt dort die Übersicht;
Sway: kein Maximieren/Tauschen/Durchgehen). MangoWC, labwc und Wayfire: noch offen.

## Apps
| Taste | Funktion |
|---|---|
| SUPER+Z | Zen |
| SUPER+D | Discord |
| SUPER+S | Spotify |
| ALT+H, ALT+O … | [[Eigene Programme]]: Taste aus ihrem `programm.json`, startet ihr `start.sh` |

## Medien
Lautstärke, Stumm und Mikro über `wpctl`, Weiter/Zurück/Pause über `medien.sh` an den laufenden
MPRIS-Player.
