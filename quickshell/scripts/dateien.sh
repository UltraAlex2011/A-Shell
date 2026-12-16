#!/bin/sh
# Dateien (eigener Dateimanager) oeffnen - ALT+N und Standard fuer Ordner
# (dateien.desktop). Ordner, Datei (-> ihr Ordner, Datei markiert) oder
# file://-URL. Laeuft er schon, oeffnet er dafuer ein weiteres Fenster.
dir="$HOME/.config/quickshell/dateien"
scripts="$HOME/.config/quickshell/scripts"
if "$scripts/qs" ipc -p "$dir" call dateien oeffnen "${1:-}" >/dev/null 2>&1; then
    exit 0
fi
# Wie quickshell.sh: ohne Transparent Huge Pages und mit wenigen
# malloc-Arenen braucht Qt etwa die Haelfte RAM
export MALLOC_ARENA_MAX=2
export DATEIEN_PFAD="${1:-}"
exec "$scripts/py" -c '
import ctypes, os, sys
try:
    ctypes.CDLL(None).prctl(41, 1, 0, 0, 0)
except Exception:
    pass
os.execv(sys.argv[1], sys.argv[1:])
' "$scripts/qs" -p "$dir" -n -d
