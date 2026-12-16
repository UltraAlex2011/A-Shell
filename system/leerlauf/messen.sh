#!/bin/sh
# Misst einmal pro Start den RAM im Leerlauf: wartet nach dem Login, bis
# sich alles gesetzt hat, und schreibt den belegten Speicher ("used" wie
# in free) plus die groessten eigenen Prozesse nach zustand/leerlauf.log.
# Budget: 1 GB fuer das ganze System im Leerlauf. Darueber kommt eine
# Meldung. Laeuft danach nicht weiter.
WARTEN=${1:-180}
BUDGET_MB=1024
LOG="$HOME/A-Shell/zustand/leerlauf.log"
sleep "$WARTEN"
used=$(awk '/^MemTotal:/{t=$2} /^MemAvailable:/{a=$2} END{printf "%d", (t-a)/1024}' /proc/meminfo)
{
    printf '\n== %s  belegt: %s MB (Budget %s MB)\n' "$(date '+%d.%m.%Y %H:%M')" "$used" "$BUDGET_MB"
    # eigene Prozesse nach Programm gebuendelt (PSS = fairer Anteil geteilter Seiten)
    for f in /proc/[0-9]*/smaps_rollup; do
        p=${f#/proc/}; p=${p%/smaps_rollup}
        kb=$(awk '/^Pss:/{print $2}' "$f" 2>/dev/null) || continue
        [ -n "$kb" ] && [ "$kb" -gt 0 ] && printf '%s %s\n' "$kb" "$(cat "/proc/$p/comm" 2>/dev/null)"
    done | awk '{a[$2]+=$1} END{for(k in a) if (a[k]>=2048) printf "  %6.1f MB  %s\n", a[k]/1024, k}' | sort -rn
    # Systemdienste (fremder Benutzer, nur RSS lesbar)
    ps -eo rss=,uid=,comm= | awk -v me="$(id -u)" '$2!=me && $1>8000 {printf "  %6.1f MB  %s (System, RSS)\n", $1/1024, $3}' | sort -rn
    awk '/^(SUnreclaim|PageTables|Shmem):/{printf "  %6.1f MB  Kernel %s\n", $2/1024, $1}' /proc/meminfo
} >> "$LOG"
if [ "$used" -gt "$BUDGET_MB" ]; then
    notify-send -a "A-Shell" "Idle over budget" "Belegt: $used MB, erlaubt: $BUDGET_MB MB. Einzelheiten: zustand/leerlauf.log" 2>/dev/null
fi
