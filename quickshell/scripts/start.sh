#!/bin/sh
# Startet die Shell aus der eingefrorenen Laufzeit (qs) und nach einem
# Absturz neu. Hyprland ruft das einmal pro Sitzung auf (hyprland.lua).
# Fuer immer beenden: pkill -f scripts/start.sh, danach die Shell selbst.
#
# Speicher: Transparent Huge Pages stehen systemweit auf "always", Qt und
# die JS-Engine belegen damit jeden grossen Block sofort in 2-MB-Seiten
# (gemessen gut die Haelfte des RSS). PR_SET_THP_DISABLE (41) schaltet das
# nur fuer die Shell ab; klappt der Umweg ueber Python nicht, geht es ohne.
# MALLOC_ARENA_MAX begrenzt die malloc-Arenen pro Thread (Qt hat viele).
export MALLOC_ARENA_MAX=2
HIER=$(dirname "$(realpath "$0")")
SHELL_QML=$(realpath "$HIER/../shell.qml")
while :; do
    if "$HIER/py" -c "" 2>/dev/null; then
        "$HIER/py" -c '
import ctypes, os, sys
try:
    ctypes.CDLL(None).prctl(41, 1, 0, 0, 0)
except Exception:
    pass
os.execv(sys.argv[1], sys.argv[1:])
' "$HIER/qs" -p "$SHELL_QML"
    else
        "$HIER/qs" -p "$SHELL_QML"
    fi
    sleep 2
done
