#!/bin/sh
# Alle Fuehler des Rechners fuer die Detailansichten (Temperatur, Luefter). Braucht nur sh und cat.
# Eine Zeile je Wert, Felder durch Tab getrennt:
#   art(t=Temperatur in m°C, f=Luefter in U/min, p=Luefterstufe 0..255)  chip  nr  name  wert  max  krit
# Die NVIDIA-Karte meldet sich nicht ueber hwmon; ihr Wert kommt aus nvidia-smi, wenn es da ist.
for h in /sys/class/hwmon/hwmon*; do
    chip=$(cat "$h/name" 2>/dev/null) || continue
    for v in "$h"/temp*_input "$h"/fan*_input "$h"/pwm[0-9] "$h"/pwm[0-9][0-9]; do
        [ -r "$v" ] || continue
        b=${v%_input}; f=${b##*/}
        case $f in temp*) a=t; n=${f#temp};; fan*) a=f; n=${f#fan};; *) a=p; n=${f#pwm};; esac
        printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$a" "$chip" "$n" "$(cat "${b}_label" 2>/dev/null)" "$(cat "$v" 2>/dev/null)" \
            "$(cat "${b}_max" 2>/dev/null)" "$(cat "${b}_crit" 2>/dev/null)"
    done
done
# tlimit = Abstand bis zum Drosseln; daraus wird die Grenze. Werte kommen mit Nachkommastellen.
command -v nvidia-smi >/dev/null 2>&1 && nvidia-smi --query-gpu=temperature.gpu,temperature.gpu.tlimit --format=csv,noheader,nounits 2>/dev/null |
    awk -F', *' '{ c = ($2 ~ /^[0-9.]+$/) ? sprintf("%d", ($1 + $2) * 1000) : ""; printf "t\tnvidia\t1\tKern\t%d\t\t%s\n", $1 * 1000, c }'
exit 0
