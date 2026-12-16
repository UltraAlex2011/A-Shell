#!/bin/sh
# Netzwerk-Stand fuer die Detailansicht Netz. Braucht sh, cat und awk; ip (iproute2) nur fuer IPv4-Adressen.
# Zeilen, Felder durch Tab getrennt:
#   i  name  zustand  mbit  mtu  mac  funk(0/1)
#   a  name  familie(4/6)  adresse/praefix
#   r  gateway  name                  (Standardroute)
#   d  nameserver
#   c  aufgebaut  lauschend  ausklingend  sonstige  udp
for n in /sys/class/net/*; do
    i=${n##*/}
    [ "$i" = lo ] && continue
    w=0; [ -d "$n/wireless" ] && w=1
    printf 'i\t%s\t%s\t%s\t%s\t%s\t%s\n' "$i" "$(cat "$n/operstate" 2>/dev/null)" "$(cat "$n/speed" 2>/dev/null)" "$(cat "$n/mtu" 2>/dev/null)" "$(cat "$n/address" 2>/dev/null)" "$w"
done
if command -v ip >/dev/null 2>&1; then
    ip -o addr show 2>/dev/null | awk '$2 != "lo" { f = ($3 == "inet") ? 4 : 6; printf "a\t%s\t%d\t%s\n", $2, f, $4 }'
else
    # IPv6 kennt der Kernel auch ohne ip: /proc/net/if_inet6 (Adresse als 32 Hexzeichen)
    awk 'function hx(h,  i, v) { v = 0; h = toupper(h); for (i = 1; i <= length(h); i++) v = v * 16 + index("0123456789ABCDEF", substr(h, i, 1)) - 1; return v }
         $6 != "lo" { a = ""; for (k = 1; k <= 32; k += 4) a = a (k > 1 ? ":" : "") substr($1, k, 4); printf "a\t%s\t6\t%s/%d\n", $6, a, hx($3) }' /proc/net/if_inet6 2>/dev/null
fi
# Standardroute: Ziel 00000000, Gateway als Hex in Netzwerk-Reihenfolge (umgekehrte Bytes)
awk 'function hx(h,  i, v) { v = 0; h = toupper(h); for (i = 1; i <= length(h); i++) v = v * 16 + index("0123456789ABCDEF", substr(h, i, 1)) - 1; return v }
     NR > 1 && $2 == "00000000" { g = $3; printf "r\t%d.%d.%d.%d\t%s\n", hx(substr(g,7,2)), hx(substr(g,5,2)), hx(substr(g,3,2)), hx(substr(g,1,2)), $1; exit }' /proc/net/route 2>/dev/null
awk '$1 == "nameserver" { printf "d\t%s\n", $2 }' /etc/resolv.conf 2>/dev/null
# TCP-Zustaende: 01 aufgebaut, 0A lauschend, 06/08/09 ausklingend
cat /proc/net/tcp /proc/net/tcp6 2>/dev/null | awk '$4 ~ /^[0-9A-F][0-9A-F]$/ { if ($4 == "01") e++; else if ($4 == "0A") l++; else if ($4 == "06" || $4 == "08" || $4 == "09") t++; else o++ }
    END { u = 0; while ((getline x < "/proc/net/udp") > 0) u++; while ((getline x < "/proc/net/udp6") > 0) u++; printf "c\t%d\t%d\t%d\t%d\t%d\n", e, l, t, o, (u > 2 ? u - 2 : 0) }'
