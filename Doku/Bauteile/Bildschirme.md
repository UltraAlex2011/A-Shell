# Bildschirme: Boot, Anmeldung, Sperre

- **Sperre** und **Anmeldung** kommen 1:1 aus dem Claude-Design (`<Theme>Sperre`, `<Theme>Anmeldung`),
  nativ übersetzt mit dem [[Design-Compiler]]. Entscheidung des Users am 30.11.
- **Bootbild** und **afetch** zeigen die ruhige ASCII-Art des Themes (nicht animiert).

## ASCII-Art: `art/`
- `art/<theme>.txt` – die Bilder, Quellen und Künstler in `art/QUELLEN.md` (Kürzel bleiben im Bild).
- `art/art.py` – färbt mit einem Verlauf durch die Palette des Themes (`kitty/themes/<theme>.conf`,
  `STOPS` je Theme, leicht geneigt), Kürzel gedämpft. Ausgaben: `ansi` (Terminal, Palettennummern),
  `json` (Hex-Farben + StyledText für QML), `look()` (Farben/Schrift der Island aus `IslandThemes.js`).
- `art.py sync` läuft bei jedem Theme-Wechsel (`services/ThemeExport.qml`) und ruft `login/sync` und
  `boot/sync`. Ein Prüfstand mit eigenem HOME fasst Anmeldung und Boot nie an (`art.real_home()`).
- Neues Bild: Datei in `art/` ersetzen, Zeile in `QUELLEN.md`, fertig (Größe wird eingepasst).

## Sperre
`quickshell/design/LockScreen.qml` lädt `design/<theme>/lock` (übersetzte `<Theme>Sperre`), PAM prüft.
Die Szenen stammen vom 25.11. (Laufzeit `DcHost`/`Dc.js` seitdem unverändert).

## Anmeldung (SDDM)
- Szenen: `login/design/<theme>` (aus `design/quellen/<Theme>Anmeldung.dc.html`, gebaut mit
  `design/compiler/build.py <Theme>Anmeldung login/design/<theme>`).
- Rahmen `login/theme/Main.qml`: Wallpaper, Szene des Themes (oben mittig, auf schmalen Schirmen kleiner),
  Tasten wie in der Sperre. Brücke `bindLogin` in `real-screen.js`: echte Benutzer/Sitzungen von SDDM,
  Passwort über `sddm.login`, Standby/Neustart/Aus über SDDM. Die Szene lädt einen Takt später,
  sonst sind die Listen von SDDM noch leer.
- `sudo login/install` (`--weg` entfernt). Der Themeordner `/usr/share/sddm/themes/a-shell` gehört dem
  Nutzer: `login/sync` kopiert ohne sudo Rahmen, Laufzeit (`DcHost`, `Dc.js`, `Css.js`, `DesignFx`), alle
  8 Szenen, Schriften, `theme.conf` (Theme, Wallpaper) – auch bei Wallpaper-Wechsel (`Wallpaper.qml`).
- Prüfen: `A_SHELL_LOGIN_DIR=<ordner> login/sync` und im Prüfstand `sddm-greeter-qt6 --test-mode --theme <ordner>`.
- Offen: Die Kacheln um Anmeldung und Sperre zeigen noch die Beispielwerte des Designs (Wetter, Termine,
  System, Akku) – echte Werte fehlen.

## Boot
- `quickshell/kit/art/boot-render.qml` rendert das Bild unsichtbar (Quickshell offscreen) in
  Framebuffer-Größe. `boot/sync` macht daraus `background.png` + `theme.txt` + `menu.pf2` (GRUB) und
  `splash.bgra` (roh, für den Framebuffer). Rendert nur bei Änderungen (`stempel`).
- `sudo boot/install` (`--weg` entfernt): Ordner `/usr/local/share/a-shell/boot` für den Nutzer,
  `GRUB_THEME`, volle Auflösung, `vt.global_cursor_default=0`, `a-shell-splash.service`.
  Sicherung: `/etc/default/grub.vor-a-shell-boot`.
- Ablauf beim Start: GRUB-Menü auf dem Bild → Kernel (fbcon übernimmt kurz) → Splash-Dienst schreibt das
  Bild in `/dev/fb0` (`/usr/local/lib/a-shell/splash`, root-eigen, liest nur Daten) → SDDM.
- Grenzen: GRUB zeichnet Menütext nur in 1-Bit (keine Kantenglättung möglich), das Bild selbst ist geglättet.
  Zwischen GRUB und Splash kann es einen Sekundenbruchteil schwarz sein.
