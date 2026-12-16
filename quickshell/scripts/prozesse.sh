#!/bin/sh
# Alle Prozesse als Tabelle fuer die Detailansichten des Dashboards (CPU, RAM, Prozesse). Liest /proc selbst,
# braucht nur sh, cat und awk. Eine Zeile je Prozess, Felder durch Tab getrennt:
#   pid  name  zustand  ticks(utime+stime)  threads  rss_kib  start(ticks seit Boot)  ppid
# Letzte Zeile:  T  gesamt-ticks-aller-kerne  kerne
# cat statt Dateiliste fuer awk: endet ein Prozess zwischen Auflisten und Lesen, ueberspringt cat ihn - awk
# braeche dort ab und die ganze Messung waere verloren.
cat /proc/stat /proc/[0-9]*/stat 2>/dev/null | LC_ALL=C awk '
$1 == "cpu" { for (i = 2; i <= NF; i++) tot += $i; next }
$1 ~ /^cpu[0-9]/ { n++; next }
$1 !~ /^[0-9]+$/ { next }
{
    l = $0; a = index(l, "("); b = 0
    for (i = length(l); i > a; i--) if (substr(l, i, 1) == ")") { b = i; break }
    if (!a || !b) next
    split(substr(l, b + 2), f, " ")
    pid = substr(l, 1, a - 2); name = substr(l, a + 1, b - a - 1)
    # Eingefrorene Laufzeit (ld-linux --library-path LIB PROGRAMM ...): den echten Programmnamen zeigen
    if (name ~ /^ld-linux/) {
        c = ""; q = "tr \"\\000\" \" \" < /proc/" pid "/cmdline 2>/dev/null"
        q | getline c; close(q)
        k = split(c, t, " ")
        if (t[2] == "--library-path" && k >= 4) {
            name = t[4]; sub(/.*\//, "", name)
            if (name ~ /^python/ && k >= 5) { name = t[5]; sub(/.*\//, "", name) }
        }
    }
    printf "%s\t%s\t%s\t%d\t%d\t%d\t%s\t%s\n", pid, name, f[1], f[12] + f[13], f[18], f[22] * 4, f[20], f[2]
}
END { printf "T\t%d\t%d\n", tot, n }
'
