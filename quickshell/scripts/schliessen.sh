#!/bin/sh
# SUPER+W unter Hyprland, solange eine Detailansicht des Dashboards offen ist (ASHELL_DETAIL, hypr/hyprland.lua):
# erst die Ansicht schliessen. Meldet die Shell, dass keine offen war (oder antwortet sie nicht, z. B. nach einem
# Absturz), schliesst die Taste wie sonst das Fenster.
HIER=$(dirname "$(realpath "$0")")
"$HIER/ipc.sh" dashboard closeDetail 2>/dev/null | grep -q true && exit 0
hyprctl eval 'ASHELL_DETAIL = false' >/dev/null 2>&1
exec hyprctl dispatch 'hl.dsp.window.close()' >/dev/null 2>&1
