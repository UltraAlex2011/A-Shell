#!/usr/bin/env bash
# A-Shell Sicherheit - Schutzschichten fuer Arch und Gentoo (NixOS: das
# Modul installer/nixos/sicherheit.nix, install.sh richtet es ein).
#
#   sudo ~/A-Shell/system/sicherheit.sh
#
# Schichten (jede einzeln erklaert und nachgefragt, mehrfach ausfuehrbar):
#   1 Firewall: eingehend zu (firewalld/ufw, sonst eigene nftables-Regel)
#   2 Kernel-Haertung (sysctl)             5 sudo und su verschaerfen
#   3 seltene Kernel-Module gesperrt       6 keine Speicherabbilder, Home privat
#   4 Kernel-Bootparameter                 7 SSH (falls installiert)
#   8 Microcode   9 AppArmor (optional)
# Der eigene Waechter (Autostarts, Downloads, Systemdateien, Luecken) laeuft
# ohne root: system/waechter.py, Timer aus verlinken.sh.
# Rueckgaengig: system/sicherheit-zurueck.sh
set -u
[ "$(id -u)" = 0 ] || { echo "Please run with sudo."; exit 1; }
H="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)/sicherheit"
U="${SUDO_USER:-$(logname 2>/dev/null)}"
UH="$(getent passwd "$U" | cut -d: -f6)"

fett() { printf '\n\033[1m%s\033[0m\n' "$*"; }
info() { printf '  %s\n' "$*"; }
warn() { printf '\033[33m  ! %s\033[0m\n' "$*"; }
ja() { local a; read -r -p "  $1 [J/n] " a; case "$a" in n|N|nein) return 1 ;; *) return 0 ;; esac; }
nein() { local a; read -r -p "  $1 [j/N] " a; case "$a" in j|J|ja) return 0 ;; *) return 1 ;; esac; }

. /etc/os-release
DISTRO=; for d in $ID ${ID_LIKE:-}; do case "$d" in arch|gentoo) DISTRO=$d; break ;; esac; done
[ -z "$DISTRO" ] && { echo "This script is for Arch and Gentoo. NixOS: installer/nixos/sicherheit.nix"; exit 1; }
SYSTEMD=0; [ -d /run/systemd/system ] && SYSTEMD=1

# ---- 1 Firewall ----------------------------------------------------------------
fett "1/9 Firewall - everything incoming closed, outgoing open"
STEAM=0
ja "Steam Remote Play / Spiele-Uebertragung im Heimnetz erlauben?" && STEAM=1
if [ $SYSTEMD = 1 ] && systemctl is-active -q firewalld; then
    info "firewalld running - will be used (zone public)"
    firewall-cmd -q --set-default-zone=public
    # SSH nur offen lassen, wenn es auch einen SSH-Dienst gibt
    systemctl is-enabled -q sshd 2>/dev/null || firewall-cmd -q --permanent --zone=public --remove-service=ssh
    for r in 'rule family="ipv4" source address="192.168.0.0/16" port port="27031-27036" protocol="udp" accept' \
             'rule family="ipv4" source address="192.168.0.0/16" port port="27036-27037" protocol="tcp" accept'; do
        if [ $STEAM = 1 ]; then firewall-cmd -q --permanent --zone=public --add-rich-rule="$r"
        else firewall-cmd -q --permanent --zone=public --remove-rich-rule="$r" 2>/dev/null; fi
    done
    firewall-cmd -q --reload && info "firewalld: $(firewall-cmd --zone=public --list-services)"
elif command -v ufw >/dev/null && ufw status | grep -q "Status: active"; then
    info "ufw running - will be used"
    ufw default deny incoming >/dev/null; ufw default allow outgoing >/dev/null
    [ $STEAM = 1 ] && { ufw allow from 192.168.0.0/16 to any port 27031:27036 proto udp >/dev/null
                        ufw allow from 192.168.0.0/16 to any port 27036:27037 proto tcp >/dev/null; }
else
    command -v nft >/dev/null || { [ $DISTRO = arch ] && pacman -S --needed --noconfirm nftables || emerge --noreplace net-firewall/nftables; }
    regel=/etc/nftables.conf
    [ -e $regel ] && ! grep -q "A-Shell Sicherheit" $regel && mv $regel $regel.vor-a-shell
    if [ $STEAM = 1 ]; then sed 's/#STEAM# //' "$H/nftables.conf" > $regel; else cp "$H/nftables.conf" $regel; fi
    if nft -c -f $regel; then
        nft -f $regel
        if [ $SYSTEMD = 1 ]; then systemctl enable -q nftables
        else /etc/init.d/nftables save >/dev/null 2>&1; rc-update add nftables default >/dev/null; fi
        info "own nftables rule active"
    else
        warn "Rule invalid - nothing changed"
    fi
fi

# ---- 2 sysctl ----------------------------------------------------------------
fett "2/9 Kernel hardening (hide addresses, lock eBPF/kexec, block network spoofing)"
if ja "Einrichten?"; then
    install -m 644 "$H/sysctl.conf" /etc/sysctl.d/80-a-shell-sicherheit.conf
    sysctl -q --load=/etc/sysctl.d/80-a-shell-sicherheit.conf 2>&1 | sed 's/^/  /'
    info "active"
fi

# ---- 3 Module ----------------------------------------------------------------
fett "3/9 Seltene Kernel-Module sperren (DCCP, SCTP, TIPC, Firewire, alte Dateisysteme ...)"
ja "Einrichten?" && { install -m 644 "$H/module.conf" /etc/modprobe.d/a-shell-sicherheit.conf; info "applies to every future load"; }

# ---- 4 Bootparameter ---------------------------------------------------------
PARAM="$(cat "$H/kernel-parameter.txt")"
fett "4/9 Kernel-Bootparameter: $PARAM"
info "random memory layout, fresh memory zeroed, old vsyscall interface off"
info "(costs under 1 % performance; takes effect after the next reboot)"
fehlend() { # Parameter, die in $1 noch fehlen
    local p; for p in $PARAM; do case " $1 " in *" $p "*) ;; *) printf '%s ' "$p" ;; esac; done
}
if ja "Eintragen?"; then
    if [ -f /etc/kernel/cmdline ] && grep -qs "_uki=" /etc/mkinitcpio.d/*.preset; then
        neu="$(fehlend "$(cat /etc/kernel/cmdline)")"
        [ -n "$neu" ] && { printf '%s %s\n' "$(tr -d '\n' < /etc/kernel/cmdline)" "${neu% }" > /etc/kernel/cmdline; mkinitcpio -P >/dev/null && info "Kernel image (UKI) rebuilt"; }
    elif [ -f /etc/default/grub ]; then
        alt="$(sed -n 's/^GRUB_CMDLINE_LINUX_DEFAULT="\(.*\)"/\1/p' /etc/default/grub)"
        neu="$(fehlend "$alt")"
        if [ -n "$neu" ]; then
            sed -i "s|^GRUB_CMDLINE_LINUX_DEFAULT=\".*\"|GRUB_CMDLINE_LINUX_DEFAULT=\"$alt ${neu% }\"|" /etc/default/grub
            grub-mkconfig -o /boot/grub/grub.cfg >/dev/null 2>&1 && info "GRUB rewritten"
        fi
    else
        neu=unbekannt
        warn "Bootloader not recognized - please add it yourself: $PARAM"
    fi
    [ -z "${neu:-}" ] && info "already added"
fi

# ---- 5 sudo / su ---------------------------------------------------------------
fett "5/9 log sudo, ask again after 5 min; su only for the wheel group"
if ja "Einrichten?"; then
    if visudo -cqf "$H/sudoers"; then install -m 440 "$H/sudoers" /etc/sudoers.d/10-a-shell; info "sudo: ok"; fi
    if id -nG "$U" | grep -qw wheel; then
        for f in /etc/pam.d/su /etc/pam.d/su-l; do
            [ -f $f ] && ! grep -q "^auth.*pam_wheel.so" $f && \
                sed -i '0,/pam_rootok.so/s//&\nauth            required        pam_wheel.so use_uid/' $f
        done
        info "su: wheel only"
    else
        warn "$U is not in wheel - su stays as it is"
    fi
fi

# ---- 6 Speicherabbilder, Home ------------------------------------------------------
fett "6/9 No core dumps (they can contain passwords), home only for you"
if ja "Einrichten?"; then
    if [ $SYSTEMD = 1 ]; then
        install -D -m 644 "$H/coredump.conf" /etc/systemd/coredump.conf.d/a-shell.conf
    fi
    printf '# A-Shell Sicherheit\n* hard core 0\n' > /etc/security/limits.d/90-a-shell-core.conf
    chmod 700 "$UH" && info "$UH: 700"
fi

# ---- 7 SSH -------------------------------------------------------------------------
fett "7/9 SSH"
if [ -d /etc/ssh ]; then
    ls "$UH/.ssh/authorized_keys" >/dev/null 2>&1 && pw=no || pw=yes
    mkdir -p /etc/ssh/sshd_config.d
    cat > /etc/ssh/sshd_config.d/10-a-shell.conf <<SSH
# A-Shell Sicherheit
PermitRootLogin no
MaxAuthTries 3
LoginGraceTime 30
X11Forwarding no
AllowAgentForwarding no
PasswordAuthentication $pw
SSH
    info "hardened (password login: $pw - off only once a key is in authorized_keys)"
else
    info "no SSH server installed - nothing to do"
fi

# ---- 8 Microcode -------------------------------------------------------------------
fett "8/9 CPU microcode (closes holes like Spectre/Zenbleed in the CPU itself)"
if grep -q AuthenticAMD /proc/cpuinfo; then mc=amd; else mc=intel; fi
if [ $DISTRO = arch ]; then
    pacman -Q $mc-ucode >/dev/null 2>&1 && info "$mc-ucode is installed" || { ja "$mc-ucode installieren?" && pacman -S --needed --noconfirm $mc-ucode; }
else
    [ $mc = intel ] && info "Gentoo: sys-firmware/intel-microcode" || info "Gentoo: sys-kernel/linux-firmware (enthaelt AMD-Microcode)"
fi

# ---- 9 AppArmor ------------------------------------------------------------------------
fett "9/9 AppArmor (programs may only do what their profile allows) - optional"
info "Only useful with profiles; few come by default."
if nein "Einrichten?"; then
    if [ $DISTRO = arch ]; then
        pacman -S --needed --noconfirm apparmor && systemctl enable -q apparmor
        PARAM="lsm=landlock,lockdown,yama,integrity,apparmor,bpf"
        info "Bootparameter $PARAM:"
        if [ -f /etc/kernel/cmdline ] && ! grep -q "apparmor" /etc/kernel/cmdline; then
            printf '%s %s\n' "$(tr -d '\n' < /etc/kernel/cmdline)" "$PARAM" > /etc/kernel/cmdline && mkinitcpio -P >/dev/null
        elif [ -f /etc/default/grub ] && ! grep -q "apparmor" /etc/default/grub; then
            sed -i "s|^\(GRUB_CMDLINE_LINUX_DEFAULT=\".*\)\"|\1 $PARAM\"|" /etc/default/grub && grub-mkconfig -o /boot/grub/grub.cfg >/dev/null 2>&1
        fi
        info "active after the reboot"
    else
        warn "Gentoo: needs a kernel with CONFIG_SECURITY_APPARMOR and sys-apps/apparmor - please do it by hand"
    fi
fi

fett "Done. Boot parameters and AppArmor apply after the next reboot."
