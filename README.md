# A-Shell

A lean, self-built desktop environment for Wayland: a Hyprland configuration plus a small
shell in QML with [Quickshell](https://quickshell.org). The shell deliberately does only four things:
wallpaper, wallpaper picker, app launcher and power menu.

## Compositors

| | Window animations | Notes |
|---|---|---|
| **Hyprland** | grow from half size, shrink to 80 %, one flowing curve | the reference; everything live |
| **niri** | custom shaders: morph from a circle to a rounded rectangle | screen sharing via the GNOME portal |
| **MangoWC** | zoom in and out | |
| **Sway / SwayFX** | – (Sway has none) | SwayFX: rounded corners, shadows, blur |
| **labwc** | – | stacking; without IPC no window detection for screenshots |
| **Wayfire** | zoom in and out | |

All compositors get the same key bindings (`wm/tasten.txt`). X11 window managers
(dwm, i3, bspwm) don't work: wallpaper and menus are Wayland layer-shell surfaces.

## Installation

Supported: **Arch** (and derivatives), **Gentoo**, **NixOS**.

```sh
./install.sh
```

Run it as a normal user, from a USB stick or a clone. The script asks which compositors
you want, copies the project to `~/A-Shell`, installs the packages and sets up the
configurations:

- **Arch**: `pacman`, anything missing from the AUR (paru/yay or directly with `makepkg`). The shell runs
  from a **frozen runtime** (its own copy of Quickshell, Qt and Python) that a system update
  can't break.
- **Gentoo**: `emerge`, Quickshell and niri from the GURU overlay (the script offers to
  enable it).
- **NixOS**: a module in `/etc/nixos/a-shell/` and, if you want, the entry in
  `configuration.nix` plus `nixos-rebuild switch`. MangoWC is only available as a flake.

Existing configurations are not deleted but renamed to `<name>.vor-a-shell`.
Then start the compositor from a console (`start-hyprland`, `niri-session`, `mango`,
`sway`, `labwc`, `wayfire`) or pick it in the login screen.

Once with sudo (optional): `system/stick-einrichten.sh` installs the udev rule that syncs the
USB stick when it is plugged in.

Firefox/Zen extensions are not shipped in the repo: `verlinken.sh` downloads the ones listed in
`zen/erweiterungen/liste.txt` from addons.mozilla.org.

## Security

`install.sh` offers protection layers (Arch/Gentoo: `sudo system/sicherheit.sh`, NixOS: module):
firewall, kernel hardening, blocked rare kernel modules, boot parameters, stricter sudo/su,
no core dumps, SSH hardening, CPU microcode, optional AppArmor, safer browser
settings. Plus a self-built **watcher** without root that reports new autostarts, programs disguised
as `sudo`, executable downloads, modified system files and known holes in
installed packages. Everything is tuned for gaming (Steam, Proton and NVIDIA keep working),
and can be undone with `system/sicherheit-zurueck.sh`. Details: `Doku/Sicherheit.md`.

## Important keys

| Key | |
|---|---|
| `SUPER+SHIFT+Space` | Launcher |
| `SUPER+SHIFT+W` | Wallpaper |
| `SUPER+SHIFT+P` | Power menu |
| `SUPER+Enter`, `SUPER+W` | Terminal, close window |
| `SUPER+Z` / `SUPER+D` / `SUPER+S` | Zen / Discord / Spotify |
| `ALT+O` / `ALT+H` | own programs: recipes / Code Hub |
| `SUPER+1…0` (+`SHIFT`) | Workspace (take the window along) |

All keys: `Doku/Tastenkürzel.md`. For the compositors other than Hyprland they are in
`wm/tasten.txt`.

## Layout

| Folder | Contents |
|---|---|
| `quickshell/` | the shell (QML) and shared helper scripts in `scripts/` |
| `hypr/` | Hyprland configuration |
| `wm/` | niri, MangoWC, Sway, labwc, Wayfire: templates, `tasten.txt`, `bauen.py` |
| `kitty/` | terminal |
| `installer/` | package lists, NixOS module |
| `portal/` | portal choice per compositor |
| `tresor/` | encrypted folders (`tresor`) |
| `system/` | optional system settings (sudo) |
| `laufzeit/` | frozen Quickshell/Qt/Python (Arch) |
| `Doku/` | detailed documentation (German), readable as an Obsidian vault |

Folder and file names are German and were kept as they are, since scripts refer to them.

## Principles

- **Build it yourself**: what the desktop needs is rebuilt instead of installed as a third-party
  program (list in `Doku/Abhängigkeiten.md`).
- **Update-proof**: the frozen runtime and a watchdog (`scripts/quickshell.sh`) that falls back
  to the last working state when the configuration is broken.
- **Under 1 GB of RAM**: the shell needs about 200 MB
  (`Doku/RAM-Budget.md`).

Start of the docs: `Doku/Start.md`.
