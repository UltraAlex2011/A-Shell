#!/bin/sh
# Haelt den Hauptmonitor fuer X11-Spiele (Wine/Proton) gesetzt.
# Aufruf aus der WM-Config: start.sh AUSGANG. Baut das Programm bei Bedarf
# selbst, faellt sonst auf xrandr zurueck; laeuft neu an, wenn Xwayland
# neu startet.
HIER=$(dirname "$(realpath "$0")")
AUSGANG=${1:?Aufruf: start.sh AUSGANG}
BIN="$HIER/hauptmonitor"
if [ ! -x "$BIN" ] || [ "$HIER/hauptmonitor.c" -nt "$BIN" ]; then
    cc -O2 -o "$BIN" "$HIER/hauptmonitor.c" -lX11 -lXrandr 2>/dev/null
fi
while :; do
    if [ -n "$DISPLAY" ]; then
        if [ -x "$BIN" ]; then
            "$BIN" "$AUSGANG"
        else
            xrandr --output "$AUSGANG" --primary 2>/dev/null
            sleep 30
        fi
    fi
    sleep 3
done
