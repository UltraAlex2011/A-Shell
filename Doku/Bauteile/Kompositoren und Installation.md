# Kompositoren und Installation

## Welche
Die Shell läuft unter **Hyprland** (Vorbild, alles live), **niri**, **MangoWC**, **Sway/SwayFX**,
**labwc** und **Wayfire**. X11-Fenstermanager (dwm, i3, bspwm) nicht: Wallpaper und Menüs
sind Wayland-Layer-Shell-Flächen.

## Konfigurationen (`wm/`)
Eine Tastenbelegung für alle: `wm/tasten.txt` (Vorbild ist `hypr/hyprland.lua`). `wm/bauen.py`
füllt die Vorlagen (`*.vorlage*`) mit den Tasten und dem Aussehen des Themes
(`~/.config/a-shell/aussehen.json`, fehlt es, gelten die Werte in `bauen.py`) und schreibt die
fertigen Dateien direkt nach `~/.config` (`niri/config.kdl`, `mango/config.conf`, `sway/config`
+ `swayfx.conf`, `labwc/rc.xml` + `themerc-override`, `wayfire.ini`). Eigene Dateien tragen
„Erzeugt von wm/bauen.py“; fremde werden nie überschrieben, sondern zu `.vor-a-shell`.
Portale: `portal/<wm>-portals.conf` (Freigabe über wlr bzw. GNOME, sonst GTK).
Nachträglich installierten Kompositor einbinden (ohne `install.sh`): `wm/bauen.py <wm>`, Portal
verlinken und für wlr-Kompositoren `portal/xdpw.config` nach `~/.config/xdg-desktop-portal-wlr/config`.
Bildschirme: `MONITORE` in `wm/bauen.py` (wie MONITORS in `hypr/hyprland.lua`: DP-3 Hauptbildschirm
links, DP-2 rechts).
**Hauptbildschirm** (nur in den Vorlagen): der beste angeschlossene – zuerst Ultrawide (21:9 und
breiter), dann die meisten Bildpunkte pro Sekunde; `wm/bauen.py` (`haupt()`) rechnet ihn aus.
Unbekannte Bildschirme bekommen `highrr` (höchste Bildrate statt Werksmodus) und `position auto`.
niri bekommt `output`-Blöcke (Hauptbildschirm mit `focus-at-startup`, Hz exakt wie gemeldet, sonst
findet niri den Modus nicht), MangoWC `monitorrule=name:…,x:…,y:…`. Ohne diese Angaben reihen beide
die Bildschirme in Anschlussreihenfolge – dann lag der linke rechts.
Prüfen: `niri validate`, `mango -p` (muss ohne Ausgabe bleiben). MangoWC bekommt kein
`XF86AudioPause` – dort gelten Pause und Play als dieselbe Taste (Konfliktwarnung); Play schaltet um.

## Fenster-Animationen (nach hakuspace, selbst gebaut)
Eine Kurve für alles (0.1, 0.8, 0.24, 1: schneller Start, langes weiches Auslaufen), damit Öffnen,
Verschieben und Umkacheln wie ein Fluss wirken.
| Kompositor | Öffnen | Schließen | Bewegen |
|---|---|---|---|
| Hyprland | `popin 50%`, 600 ms | `popin 80%`, 400 ms | `slide`, 600 ms; Arbeitsflächen `slidefadevert` |
| niri | eigener Shader: aus 50 % aufwachsen, Kreis → abgerundetes Rechteck | 80 %, Ecken runden sich zur Kugel, ausblenden | Federn ohne Nachschwingen |
| MangoWC | `zoom` ab 0,5 | `zoom` auf 0,8 | gleiche Kurve |
| Wayfire | `zoom` | `zoom` | – (kein Wackelfenster) |
| Sway, labwc | kennen keine Animationen | | |

## install.sh
`./install.sh` (vom [[Stick]] oder aus `~/A-Shell`): Distro erkennen (Arch, Gentoo, NixOS) →
Kompositor(en) wählen → Projekt nach `~/A-Shell` → Pakete → Symlinks.
- **Arch:** `pacman`, Fehlendes aus dem AUR (paru/yay oder selbst per `makepkg`). Shell läuft aus
  der eingefrorenen [[Laufzeit]].
- **Gentoo:** `emerge`, einiges aus GURU (Quickshell, niri, cliphist …).
- **NixOS:** Modul `installer/nixos/a-shell.nix` + `auswahl.nix` nach `/etc/nixos/a-shell/`,
  optional in `configuration.nix` eintragen und `nixos-rebuild switch`. MangoWC nur als Flake.
- Außerhalb von Arch: Markierung `~/.config/a-shell/ohne-laufzeit` → `scripts/qs`, `py`,
  `werkzeug` nehmen Quickshell/Python/ffmpeg vom System (die Arch-Laufzeit passt nicht zu jeder glibc).
- Paketnamen: `installer/pakete.sh`. Fremde Konfigurationen werden zu `<name>.vor-a-shell`.
- Baut die Kompositor-Konfigurationen (`wm/bauen.py`), verlinkt die Portal-Dateien und schreibt
  `~/.config/xdg-desktop-portal-wlr/config` (eigene Bildschirmauswahl).
