#!/bin/sh
# Einmal mit sudo: udev-Regel, die beim Einstecken des Sticks (UUID aus
# stick.conf) den Nutzerdienst a-shell-stick.service startet.
set -e
[ "$(id -u)" = 0 ] || { echo "Please run with sudo." >&2; exit 1; }
H="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
UUID=$(sed -n 's/^UUID=//p' "$H/stick.conf")
[ -n "$UUID" ] || { echo "Keine UUID in $H/stick.conf" >&2; exit 1; }
cat > /etc/udev/rules.d/90-a-shell-stick.rules <<REGEL
ACTION=="add", SUBSYSTEM=="block", ENV{ID_FS_UUID}=="$UUID", TAG+="systemd", ENV{SYSTEMD_USER_WANTS}+="a-shell-stick.service"
REGEL
udevadm control --reload
echo "Stick-Regel eingerichtet."
