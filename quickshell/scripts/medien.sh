#!/bin/sh
# Medientaste an den Player (MPRIS):  medien.sh PlayPause|Next|Previous
# Der Player, der gerade spielt; sonst der erste, den es gibt.
PFAD=/org/mpris/MediaPlayer2
IF=org.mpris.MediaPlayer2.Player
ziel=
for p in $(busctl --user list --no-legend 2>/dev/null | awk '$1 ~ /^org\.mpris\.MediaPlayer2\./ {print $1}'); do
    [ -n "$ziel" ] || ziel=$p
    if busctl --user get-property "$p" $PFAD $IF PlaybackStatus 2>/dev/null | grep -q '"Playing"'; then
        ziel=$p
        break
    fi
done
[ -n "$ziel" ] && exec busctl --user call "$ziel" $PFAD $IF "$1"
