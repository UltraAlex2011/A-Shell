# Zen-Browser

Das eigene Zen-CSS liegt in der A-Shell, nicht mehr im Profil.

| In der A-Shell | Im Zen-Profil (Symlink) |
|---|---|
| `zen/chrome/` | `~/.config/zen/<profil>/chrome` |
| `zen/zen-themes.json` (Liste der Mods) | `~/.config/zen/<profil>/zen-themes.json` |
| `zen/erweiterungen/*.xpi` (Erweiterungen) | fehlende nach `<profil>/extensions/` kopiert |
| `zen/mod-einstellungen.js` | nur bei neuen Profilen an `user.js` angehängt |

- `chrome/userChrome.css` = Browser-Oberfläche, `chrome/userContent.css` = Webseiten.
  Eigenes CSS unter „Add additional CSS below“ schreiben.
- `chrome/zen-themes.css` + `chrome/zen-themes/<id>/` schreibt Zen selbst aus den
  installierten Mods (zurzeit „Transparent Zen“ von sameerasw) – nicht von Hand ändern.
- `chrome/a-shell-auswahl.css` schreibt das App-Theming (Markierfarbe), steht in `.gitignore`.
- Mod-Regler, die in Zen geändert werden, landen in `prefs.js` des Profils. Wer sie
  mitsichern will: `grep '^user_pref("mod\.' <profil>/prefs.js > ~/A-Shell/zen/mod-einstellungen.js`.
- `verlinken.sh` verlinkt alles in jedes Zen-Profil (auch bei Neuinstallation über `install.sh`).
- 2026-09-23: tote `@import`-Zeilen für „Nebula“ entfernt – der Ordner `nebula/` fehlte.
- Erweiterungen: uBlock Origin, Dark Reader, Malwarebytes Browser Guard, YouTube Anti Translate,
  Zen Internet, Grid Lines 4k (Theme). Nach einer Neuinstallation fragt Zen je Erweiterung einmal
  nach Freigabe. Deren Einstellungen nur als Export aus der Erweiterung selbst →
  `zen/erweiterungen/einstellungen/` (das Profil selbst enthält private Daten, wird nicht kopiert).
  Neue/aktualisierte Erweiterung sichern: `cp <profil>/extensions/*.xpi ~/A-Shell/zen/erweiterungen/`.
- 2026-09-24: Exporte `ublock.txt` und `darkreader.json` geprüft (keine persönlichen Daten) und eingecheckt.
- 2026-09-30: SUPER+Z-Doppelstartsperre (`quickshell/Launch.qml`) endet jetzt, sobald ein neues Fenster erscheint; 3 s nur noch als Obergrenze.
