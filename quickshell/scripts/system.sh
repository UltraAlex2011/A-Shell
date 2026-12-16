#!/bin/sh
# Eine Stelle, an der die Shell mit dem System spricht: Sitzung und Schalter (Dashboard, Power-Menue).
#   system.sh aus|neustart|abmelden|standby|ruhe
#   system.sh wlan|bt|nacht|still [an|aus|um|status]   status druckt 1 (an) oder 0 (aus)
#   still = Nicht stoeren (die Island zeigt keine Mitteilungen), nacht = warmer Farbfilter
# Scheitert etwas, kommt eine Meldung (notify-send, sonst stderr) und der Rueckgabewert ist 1.
HIER=$(dirname "$(realpath "$0")")
STAND="${XDG_STATE_HOME:-$HOME/.local/state}/a-shell"

melde() {
    if command -v notify-send >/dev/null 2>&1; then notify-send -a A-Shell "$1" "$2"; else echo "$1: $2" >&2; fi
    exit 1
}
tu() { "$@" 2>/dev/null || melde "Did not work" "'$*' was refused by the system."; }

# an|aus|um -> 1|0 nach dem aktuellen Stand $1
ziel() { case "$2" in an) echo 1 ;; aus) echo 0 ;; *) [ "$1" = 1 ] && echo 0 || echo 1 ;; esac; }

wlan_status() { [ "$(nmcli -t radio wifi 2>/dev/null)" = enabled ] && echo 1 || echo 0; }
bt_status() { rfkill -n -o SOFT list bluetooth 2>/dev/null | grep -q unblocked && echo 1 || echo 0; }
nacht_status() { [ -f "$STAND/nacht" ] && echo 1 || echo 0; }
still_status() { [ "$(cat "$STAND/still" 2>/dev/null)" = 1 ] && echo 1 || echo 0; }

nacht_setzen() {
    if [ "$1" = 1 ]; then
        hyprctl eval "hl.config({ decoration = { screen_shader = '$HIER/../kit/shaders/nacht.glsl' } })" >/dev/null 2>&1 \
            || melde "Nachtlicht" "Hyprland did not accept the color filter."
        mkdir -p "$STAND" && : >"$STAND/nacht"
    else
        hyprctl eval "hl.config({ decoration = { screen_shader = '' } })" >/dev/null 2>&1
        rm -f "$STAND/nacht"
    fi
}

was="$1"; wie="${2:-um}"
case "$was" in
    aus)      tu systemctl poweroff ;;
    neustart) tu systemctl reboot ;;
    standby)  tu systemctl suspend ;;
    ruhe)     tu systemctl hibernate ;;
    # Hyprland sauber beenden; in anderen Kompositoren die Sitzung
    abmelden) hyprctl dispatch 'hl.dsp.exit()' >/dev/null 2>&1 || tu loginctl terminate-session "$XDG_SESSION_ID" ;;
    wlan|bt|nacht|still)
        jetzt=$(${was}_status)
        [ "$wie" = status ] && { echo "$jetzt"; exit 0; }
        soll=$(ziel "$jetzt" "$wie")
        case "$was" in
            wlan)  [ "$soll" = 1 ] && tu nmcli radio wifi on || tu nmcli radio wifi off ;;
            bt)    [ "$soll" = 1 ] && tu rfkill unblock bluetooth || tu rfkill block bluetooth ;;
            nacht) nacht_setzen "$soll" ;;
            still) mkdir -p "$STAND" && echo "$soll" >"$STAND/still" ;;
        esac
        echo "$soll" ;;
    *) sed -n '2,6p' "$0"; exit 1 ;;
esac
