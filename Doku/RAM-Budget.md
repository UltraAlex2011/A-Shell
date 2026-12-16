# RAM-Budget (Ziel: alles zusammen < 1 GB)

Gemessen am 29.10.2026 nach dem Neuanfang (RSS):

| Teil | RSS |
|---|---|
| Shell (Wallpaper auf zwei Bildschirmen, Launcher, Power-Menü, Wallpaper-Auswahl) | **197 MB** |

Davon sind gut 140 MB die Grundlast jeder Quickshell-Instanz (Qt + NVIDIA-Treiber). Ohne den
Speicher-Kniff in `start.sh` (THP aus, `MALLOC_ARENA_MAX=2`) waren es 318 MB.

[[Eigene Programme]] (Code Hub, Rezeptbuch …) laufen als eigene Fenster und brauchen nur Platz,
solange sie offen sind. Der [[APK-Launcher]] (Android-Emulator) zählt nicht zum Budget, er läuft nur beim Spielen.

## Messung 30.11.2026 (Prüfstand, Startweg wie start.sh)

| Stand | RSS / davon anonym |
|---|---|
| Shell nach dem Start | 394 / 268 MB |
| nach einmal Dashboard auf/zu (vorher) | 494 / 358 MB |
| dasselbe mit fester malloc-Schwelle (`scripts/qs`) | 455 / 327 MB |

Leere Quickshell-Instanz ohne Fenster: 114 MB (Qt + NVIDIA-Treiber), jedes Fenster ca. 12 MB.
Unter 200 MB für die ganze Shell ist mit Qt Quick auf NVIDIA nicht erreichbar, solange Island, Wallpaper
(2 Bildschirme) und das vorbereitete Dashboard gleichzeitig geladen sind. Größte Posten: Wallpaper
(3840×2160 wird erst voll entpackt), Island, Dashboard (wird 4 s nach dem Start vorbereitet und bleibt geladen, damit es ohne Ladezeit aufgeht).
