# A-Shell Sicherheit fuer NixOS - dieselben Schichten wie system/sicherheit.sh
# auf Arch/Gentoo. install.sh kopiert die Datei nach /etc/nixos/a-shell/ und
# bindet sie ueber a-shell.nix ein. Werte stammen aus system/sicherheit/.
{ lib, pkgs, ... }:
let
  steam = import ./steam-heimnetz.nix;   # true/false, schreibt install.sh
in
{
  # 1 Firewall: eingehend zu, Antworten und ICMP erlaubt (NixOS-Firewall auf nftables)
  networking.nftables.enable = true;
  networking.firewall = {
    enable = true;
    allowPing = true;
    logRefusedConnections = false;
    extraInputRules = lib.mkIf steam ''
      ip saddr { 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 } udp dport 27031-27036 accept
      ip saddr { 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 } tcp dport { 27036, 27037 } accept
    '';
  };

  # 2 Kernel-Haertung (Benutzer-Namensraeume und io_uring bleiben fuer Steam/Proton an)
  boot.kernel.sysctl = {
    "kernel.kptr_restrict" = 2;
    "kernel.dmesg_restrict" = 1;
    "kernel.printk" = "3 3 3 3";
    "kernel.unprivileged_bpf_disabled" = 1;
    "net.core.bpf_jit_harden" = 2;
    "kernel.kexec_load_disabled" = 1;
    "kernel.yama.ptrace_scope" = 1;
    "kernel.sysrq" = 176;
    "fs.suid_dumpable" = 0;
    "fs.protected_symlinks" = 1;
    "fs.protected_hardlinks" = 1;
    "fs.protected_fifos" = 2;
    "fs.protected_regular" = 2;
    "dev.tty.ldisc_autoload" = 0;
    "vm.unprivileged_userfaultfd" = 0;
    "vm.mmap_rnd_bits" = 32;
    "vm.mmap_rnd_compat_bits" = 16;
    "net.ipv4.conf.all.rp_filter" = 1;
    "net.ipv4.conf.default.rp_filter" = 1;
    "net.ipv4.conf.all.accept_redirects" = 0;
    "net.ipv4.conf.default.accept_redirects" = 0;
    "net.ipv4.conf.all.secure_redirects" = 0;
    "net.ipv4.conf.default.secure_redirects" = 0;
    "net.ipv6.conf.all.accept_redirects" = 0;
    "net.ipv6.conf.default.accept_redirects" = 0;
    "net.ipv4.conf.all.send_redirects" = 0;
    "net.ipv4.conf.default.send_redirects" = 0;
    "net.ipv4.conf.all.accept_source_route" = 0;
    "net.ipv4.conf.default.accept_source_route" = 0;
    "net.ipv6.conf.all.accept_source_route" = 0;
    "net.ipv6.conf.default.accept_source_route" = 0;
    "net.ipv4.tcp_syncookies" = 1;
    "net.ipv4.tcp_rfc1337" = 1;
    "net.ipv4.icmp_echo_ignore_broadcasts" = 1;
    "net.ipv4.icmp_ignore_bogus_error_responses" = 1;
    "net.ipv6.conf.all.use_tempaddr" = 2;
    "net.ipv6.conf.default.use_tempaddr" = 2;
  };

  # 3 Seltene Kernel-Module sperren
  boot.blacklistedKernelModules = [
    "dccp" "sctp" "rds" "tipc" "n-hdlc" "ax25" "netrom" "x25" "rose" "decnet" "econet"
    "af_802154" "ipx" "appletalk" "psnap" "p8023" "p8022" "can" "atm"
    "cramfs" "freevxfs" "jffs2" "hfs" "hfsplus"
    "firewire-core" "firewire-ohci" "firewire-sbp2" "vivid"
  ];

  # 4 Kernel-Bootparameter
  boot.kernelParams = [
    "slab_nomerge" "init_on_alloc=1" "page_alloc.shuffle=1"
    "randomize_kstack_offset=on" "vsyscall=none" "debugfs=off"
  ];

  # 5 sudo und su
  security.sudo.extraConfig = ''
    Defaults use_pty
    Defaults timestamp_timeout=5
    Defaults passwd_tries=3
    Defaults logfile=/var/log/sudo.log
  '';
  security.pam.services.su.requireWheel = true;

  # 6 Keine Speicherabbilder
  systemd.coredump.extraConfig = ''
    Storage=none
    ProcessSizeMax=0
  '';
  security.pam.loginLimits = [ { domain = "*"; type = "hard"; item = "core"; value = "0"; } ];

  # 7 SSH (nur falls eingeschaltet)
  services.openssh.settings = {
    PermitRootLogin = "no";
    MaxAuthTries = 3;
    X11Forwarding = false;
    AllowAgentForwarding = false;
  };

  # 8 Microcode
  hardware.cpu.amd.updateMicrocode = lib.mkDefault true;
  hardware.cpu.intel.updateMicrocode = lib.mkDefault true;

  # 9 AppArmor: auf NixOS mit Profilen fuer Systemdienste
  security.apparmor.enable = true;
}
