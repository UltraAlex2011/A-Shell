#!/bin/sh
# Einmal mit sudo: entfernt, was die fruehere A-Shell mit Root-Rechten ins
# System eingetragen hat (Neuanfang 29.10.2026). Bleibt: Schutzschichten
# (sicherheit.sh) und die Stick-Regel (stick-einrichten.sh).
# Pakete fragt pacman wie gewohnt einzeln ab.
set -u
[ "$(id -u)" = 0 ] || { echo "Please run with sudo." >&2; exit 1; }

weg() { for f in "$@"; do [ -e "$f" ] && rm -rf -- "$f" && echo "entfernt: $f"; done; }

# Dienste: Grafikkarten-Grenzen, USB-Neuanmeldung
for d in a-shell-gpu.service a-shell-usb.service; do
    systemctl disable --now "$d" 2>/dev/null
    weg "/etc/systemd/system/$d"
done
systemctl daemon-reload

# Pacman-Hook fuer das entfernte Fluessigglas
weg /etc/pacman.d/hooks/a-shell-glas.hook

# Leistungs- und Spiele-Einstellungen
weg /etc/sysctl.d/70-a-shell.conf /etc/tmpfiles.d/a-shell.conf /etc/tmpfiles.d/quickshell-gaming.conf \
    /etc/modules-load.d/a-shell-ntsync.conf /etc/security/limits.d/95-a-shell-audio.conf \
    /etc/systemd/zram-generator.conf
if [ -e /etc/modprobe.d/a-shell-nvidia.conf ]; then
    weg /etc/modprobe.d/a-shell-nvidia.conf
    mkinitcpio -P
fi

# Anmeldebildschirm: zurueck zum SDDM-Standard
weg /etc/sddm.conf.d/10-quickshell.conf /usr/share/sddm/themes/quickshell

# Pakete, die nur fuer die alte Shell da waren, Debug-Pakete, Doku/Beispiele von Qt
pakete=""
for p in awww cliphist elephant elephant-debug matugen hyprpaper wofi \
         paru-debug yay-debug mangowm-debug gtk4-devel-debug github-desktop-bin-debug tdl-bin-debug \
         qt6-doc qt6-examples; do
    pacman -Qq "$p" >/dev/null 2>&1 && pakete="$pakete $p"
done
# shellcheck disable=SC2086
[ -n "$pakete" ] && pacman -Rns $pakete
# Danach verwaiste Abhaengigkeiten
waisen=$(pacman -Qqdt)
# shellcheck disable=SC2086
[ -n "$waisen" ] && pacman -Rns $waisen

echo "Done. zram, the NVIDIA option and the login screen apply after the next reboot."
