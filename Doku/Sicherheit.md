# Sicherheit

Schutzschichten für Arch, Gentoo (`sudo system/sicherheit.sh`) und NixOS
(`installer/nixos/sicherheit.nix`, von `install.sh` eingebunden) – dieselben Werte überall.
Ausgewählt für einen Spiele-Desktop: Steam, Proton, Discord und NVIDIA laufen weiter
(Benutzer-Namensräume und io_uring bleiben an, 32-Bit bleibt an). Rückgängig:
`sudo system/sicherheit-zurueck.sh`.

| # | Schicht | Wie | Wogegen |
|---|---|---|---|
| 1 | Firewall: eingehend zu | firewalld/ufw falls vorhanden, sonst eigene `nftables.conf` (Heimnetz-Steam optional) | Angriffe aus dem Netz auf lauschende Dienste |
| 2 | Kernel-Härtung | `sicherheit/sysctl.conf` → `/etc/sysctl.d/80-a-shell-sicherheit.conf` | Kernel-Exploits (Adressen verborgen, eBPF/kexec/userfaultfd gesperrt, ptrace nur für Kinder), Netz-Spoofing, Umleitungen |
| 3 | Seltene Module gesperrt | `sicherheit/module.conf` | Lücken in DCCP/SCTP/TIPC/RDS …, Firewire-DMA, alte Dateisysteme |
| 4 | Bootparameter | `slab_nomerge init_on_alloc=1 page_alloc.shuffle=1 randomize_kstack_offset=on vsyscall=none debugfs=off` in UKI-cmdline oder GRUB | Heap-Angriffe, vorhersagbares Speicherlayout |
| 5 | sudo/su | eigenes pty, 5 min, 3 Versuche, Protokoll `/var/log/sudo.log`; `su` nur für wheel | Terminal-Einschleusung, Passwort raten |
| 6 | Keine Speicherabbilder, Home 700 | coredump `Storage=none`, `core 0` | Passwörter/Schlüssel in Abstürzen, fremde Nutzer |
| 7 | SSH (falls installiert) | kein root, 3 Versuche, Passwort aus bei Schlüssel | Brute-Force |
| 8 | CPU-Microcode | amd-/intel-ucode | Spectre-artige Lücken in der CPU |
| 9 | AppArmor (optional) | Paket + `lsm=`-Parameter (NixOS: an) | Programme außerhalb ihres Profils |
| 10 | Browser | Block in `user.js` (`app-farben.py`): nur HTTPS, Safe Browsing, keine Telemetrie, Punycode sichtbar, keine PDF-Skripte | Phishing, Schad-Downloads, gefälschte Domains |
| 11 | **Wächter** (selbst gebaut, ohne root) | `system/waechter.py`, Timer `waechter-stuendlich/-taeglich` | Schadsoftware, die sich festsetzt (s. u.) |

## Wächter
Statt eines Virenscanners (ClamAV bräuchte allein über 1 GB RAM, siehe [[RAM-Budget]]) beobachtet
der Wächter die Stellen, an denen sich Linux-Schadsoftware festsetzen muss. Meldungen gehen als
Desktop-Mitteilung raus (`melden.py`, braucht einen laufenden Mitteilungsdienst) und stehen in
`zustand/waechter.log`; jede nur einmal, danach gilt sie als bekannt.
- **Stündlich:** neue/geänderte Autostarts (`~/.config/autostart`, Nutzer-/Systemdienste,
  `.bashrc`/`.profile`/fish, `environment.d`, `.desktop`-Dateien, Crontab, `authorized_keys`,
  `/etc/ld.so.preload`, `sudoers.d`, `profile.d`, udev-Regeln, `modules-load.d`);
  Programme in `~/.local/bin`, die einen Systembefehl überdecken (ein falsches `sudo` = hoch);
  neue ausführbare Dateien in `~/Downloads`.
- **Täglich:** Paketdateien in `/usr/bin`, `/usr/lib`, `/usr/sbin` mit falscher Prüfsumme
  (`pacman -Qkk`, Gentoo `qcheck`; NixOS: der Store ist schreibgeschützt) und bekannte Lücken
  in installierten Paketen – Arch: eigener Nachbau von arch-audit (security.archlinux.org),
  gemeldet werden behebbare und schwere unbehobene; Gentoo: `glsa-check`.
- Von Hand: `~/.config/quickshell/scripts/py ~/A-Shell/system/waechter.py bericht`.
- Merkliste: `zustand/waechter.json`.

## Bewusst nicht
USBGuard (sperrt jeden neuen USB-Stick – auch den [[Stick]]), `hidepid` für /proc (bricht
polkit/logind), Benutzer-Namensräume aus (bricht Steam, Flatpak, Browser-Sandbox),
`lockdown=` (blockiert den NVIDIA-Treiber), `init_on_free` (spürbar langsamer), ClamAV (RAM).
