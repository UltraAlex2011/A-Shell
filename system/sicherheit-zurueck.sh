#!/usr/bin/env bash
# Nimmt die Schutzschichten von system/sicherheit.sh wieder heraus.
#   sudo ~/A-Shell/system/sicherheit-zurueck.sh
# Die Firewall bleibt an (firewalld/ufw wie vorher; eine eigene nftables-
# Regel wird durch die alte ersetzt, falls es eine gab).
set -u
[ "$(id -u)" = 0 ] || { echo "Please run with sudo."; exit 1; }
H="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)/sicherheit"
rm -fv /etc/sysctl.d/80-a-shell-sicherheit.conf /etc/modprobe.d/a-shell-sicherheit.conf \
       /etc/sudoers.d/10-a-shell /etc/systemd/coredump.conf.d/a-shell.conf \
       /etc/security/limits.d/90-a-shell-core.conf /etc/ssh/sshd_config.d/10-a-shell.conf
for f in /etc/pam.d/su /etc/pam.d/su-l; do
    [ -f $f ] && sed -i '/^auth            required        pam_wheel.so use_uid$/d' $f
done
[ -e /etc/nftables.conf.vor-a-shell ] && mv -v /etc/nftables.conf.vor-a-shell /etc/nftables.conf
# Bootparameter (und lsm= von AppArmor) entfernen
PARAM="$(cat "$H/kernel-parameter.txt") lsm=landlock,lockdown,yama,integrity,apparmor,bpf"
raus() { local z="$1" p; for p in $PARAM; do z="$(printf '%s' "$z" | sed "s| $p||g")"; done; printf '%s' "$z"; }
if [ -f /etc/kernel/cmdline ] && grep -qs "_uki=" /etc/mkinitcpio.d/*.preset; then
    raus "$(tr -d '\n' < /etc/kernel/cmdline)" > /etc/kernel/cmdline.neu && echo >> /etc/kernel/cmdline.neu
    mv /etc/kernel/cmdline.neu /etc/kernel/cmdline && mkinitcpio -P >/dev/null
elif [ -f /etc/default/grub ]; then
    alt="$(sed -n 's/^GRUB_CMDLINE_LINUX_DEFAULT="\(.*\)"/\1/p' /etc/default/grub)"
    sed -i "s|^GRUB_CMDLINE_LINUX_DEFAULT=\".*\"|GRUB_CMDLINE_LINUX_DEFAULT=\"$(raus " $alt" | sed 's/^ //')\"|" /etc/default/grub
    grub-mkconfig -o /boot/grub/grub.cfg >/dev/null 2>&1
fi
sysctl -q --system
echo "Reverted. Boot parameters are back to before after the next reboot."
