# Fenster-Effekte

Zu Öffnen und Schließen von Fenstern zeichnet die Shell kurze Effekte im Stil des Themes; Schließen ist bewusst leise.
Beim Fokuswechsel dimmen inaktive Fenster nur weich ab (kein eigener Effekt – der Komet ist auf Wunsch raus).

| Teil | Datei | Aufgabe |
|---|---|---|
| Ebene | `quickshell/winfx/WinFx.qml` | hört auf Hyprland (`openwindow`, `closewindow`), merkt Fenster-Geometrien, legt die Effekte an; ohne Effekt unsichtbar, Klicks gehen durch |
| Öffnen/Schließen | `quickshell/winfx/winfx.frag` | je Theme ein Effekt (Scanlinie/Röhre aus, Röhre an/Glut, Frost, Blöcke setzen/fallen, Seifenblase, Tinte/Rauch, Punktspur, Material-Welle) |
| Federn je Theme | `hypr/motion.lua` | Öffnen/Schließen/Verschieben/Workspaces, Abdunkeln inaktiver Fenster (Fenster haben keinen Schatten); `hyprctl eval 'ashell_motion("<theme>")'` |

- Schalter: `~/.local/state/quickshell/winfx.json` `{"open": true, "close": true}`; Fx-Stufe 0 schaltet alles ab.
- Vollbild (Spiele) und Spezial-Workspaces bekommen nie einen Effekt.
- Prüfen ohne echte Fenster: `qs ipc call winfx play 0 x y w h 0.5`.
- Shader GLSL-1.20-tauglich halten: kein `%` auf Ganzzahlen, keine Namen mit `gl` am Anfang (sonst baut der GL-Pfad die Pipeline nicht).
