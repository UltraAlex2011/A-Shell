#!/bin/sh
# Laufwerke und Einhaengepunkte fuer die Detailansicht Datentraeger. Braucht sh, cat, awk und df.
# Zeilen, Felder durch Tab getrennt:
#   b  name  modell  bytes  dreht(0/1)  planer  wechselbar(0/1)  bus
#   m  geraet  laufwerk  dateisystem  bytes  belegt  frei  ort
for d in /sys/block/*; do
    n=${d##*/}
    case $n in loop*|ram*|zram*|dm-*|md*|sr*) continue;; esac
    s=$(cat "$d/size" 2>/dev/null); [ "${s:-0}" -gt 0 ] || continue
    sch=$(sed -n 's/.*\[\(.*\)\].*/\1/p' "$d/queue/scheduler" 2>/dev/null)
    bus=other; case $(readlink -f "$d") in *usb*) bus=usb;; *nvme*) bus=nvme;; *ata*) bus=sata;; esac
    printf 'b\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$n" "$(cat "$d/device/model" 2>/dev/null | sed 's/^ *//; s/ *$//')" "$((s * 512))" \
        "$(cat "$d/queue/rotational" 2>/dev/null)" "$sch" "$(cat "$d/removable" 2>/dev/null)" "$bus"
done
# Partition -> Laufwerk ueber sysfs (nvme0n1p2 -> nvme0n1)
LC_ALL=C df -B1 -T -x tmpfs -x devtmpfs -x efivarfs -x overlay -x squashfs 2>/dev/null | awk 'NR > 1 && $1 ~ /^\// { print }' |
while read -r dev typ size used avail pct target; do
    p=$(readlink -f "$dev"); p=${p##*/}
    disk=$(basename "$(dirname "$(readlink -f "/sys/class/block/$p")")")
    [ "$disk" = block ] && disk=$p
    printf 'm\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$p" "$disk" "$typ" "$size" "$used" "$avail" "$target"
done
