#!/bin/sh
# Schaltet in allen Proton-Praefixen Wines Ersatz-Infobereich ab: das
# kleine weisse Fenster oben links (explorer.exe /desktop), in dem Launcher
# wie Ubisoft Connect ihr Symbol ablegen. Registry: HKCU\Software\Wine\
# Explorer, ShowSystray=0. Praefixe mit laufendem Spiel bleiben unberuehrt,
# weil der wineserver user.reg beim Beenden ueberschreibt - die kommen beim
# naechsten Aufruf dran (Hyprland-Start, nach Spielende).
STEAM=${STEAM_DIR:-$HOME/.local/share/Steam}
for reg in "$STEAM"/steamapps/compatdata/*/pfx/user.reg; do
    [ -f "$reg" ] || continue
    grep -q '^"ShowSystray"=dword:00000000' "$reg" && continue
    pfx=$(dirname "$reg")
    # laeuft in diesem Praefix gerade etwas?
    if grep -qsz "WINEPREFIX=$pfx" /proc/[0-9]*/environ 2>/dev/null; then
        continue
    fi
    tmp="$reg.ohne-tray"
    awk -v now="$(date +%s)" '
        /^\[Software\\\\Wine\\\\Explorer\] / { print; insec = 1; done = 1; next }
        insec && /^"ShowSystray"=/ { next }
        insec && (/^$/ || /^\[/) { print "\"ShowSystray\"=dword:00000000"; insec = 0 }
        { print }
        END {
            if (insec) print "\"ShowSystray\"=dword:00000000"
            if (!done) {
                print ""
                print "[Software\\\\Wine\\\\Explorer] " now
                print "#time=0"
                print "\"ShowSystray\"=dword:00000000"
            }
        }' "$reg" > "$tmp" && mv "$tmp" "$reg"
done
