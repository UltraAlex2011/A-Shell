#!/usr/bin/env bash
# Install A-Shell - on Arch, Gentoo or NixOS, with the compositor
# (or several), which you choose at startup.
#
#   ./install.sh          (from the USB stick or from ~/A-Shell, as a normal user)
#
# Was passiert:
#   1. Choose compositor(s)
#   2. Copy the project to ~/A-Shell (from the stick) or leave it there
#   3. Packages: pacman/AUR, emerge (GURU) or a NixOS module
#   4. Konfigurationen als Symlinks in ~/.config (verlinken.sh + Kompositor)
# Existing third-party configurations are not deleted, but renamed to
# <name>.vor-a-shell.
set -u

QUELLE="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
ZIEL="$HOME/A-Shell"
. "$QUELLE/installer/pakete.sh"

fett() { printf '\033[1m%s\033[0m\n' "$*"; }
info() { printf '  %s\n' "$*"; }
warn() { printf '\033[33m  ! %s\033[0m\n' "$*"; }
ja() { # $1 = Frage, Vorgabe ja
    local a; read -r -p "  $1 [J/n] " a
    case "$a" in n|N|nein|Nein) return 1 ;; *) return 0 ;; esac
}

[ "$(id -u)" = 0 ] && { echo "Please run as a normal user (sudo is asked for when needed)."; exit 1; }

# ---- Distro ----------------------------------------------------------------
DISTRO=
if [ -r /etc/os-release ]; then
    . /etc/os-release
    for d in $ID ${ID_LIKE:-}; do
        case "$d" in
            arch) DISTRO=arch; break ;;
            gentoo) DISTRO=gentoo; break ;;
            nixos) DISTRO=nixos; break ;;
        esac
    done
fi
[ -z "$DISTRO" ] && { echo "Supported are Arch (and derivatives), Gentoo and NixOS."; exit 1; }

fett "A-Shell - installation on $DISTRO"
echo

# ---- Choose compositor -------------------------------------------------------
NAMEN=(hyprland niri mango sway swayfx labwc wayfire)
TITEL=("Hyprland   - tiling, animations, everything live (the shell's model)"
       "niri       - scrolling columns, own open/close shaders"
       "MangoWC    - dwm-like with tags, zoom animations"
       "Sway       - i3-like, plain, without animations"
       "SwayFX     - Sway with rounded corners, shadows, blur"
       "labwc      - stacking like Openbox"
       "Wayfire    - Zoom-Animationen, Arbeitsflaechen im Raster")
fett "Which compositor do you want to use? (several separated by spaces, e.g. \"1 2\")"
for i in "${!NAMEN[@]}"; do info "$((i + 1))) ${TITEL[$i]}"; done
info "X11 window managers (dwm, i3, bspwm) are left out on purpose: the shell needs Wayland."
WAHL=()
while [ ${#WAHL[@]} -eq 0 ]; do
    read -r -p "  Auswahl: " eingabe
    for n in $eingabe; do
        if [[ "$n" =~ ^[1-7]$ ]]; then WAHL+=("${NAMEN[$((n - 1))]}"); fi
    done
    [ ${#WAHL[@]} -eq 0 ] && warn "Please numbers from 1 to 7."
done
# Sway and SwayFX share ~/.config/sway - SwayFX wins
if [[ " ${WAHL[*]} " == *" swayfx "* ]]; then
    WAHL=($(printf '%s\n' "${WAHL[@]}" | grep -vx sway))
fi
WAHL=($(printf '%s\n' "${WAHL[@]}" | awk '!x[$0]++'))
info "Gewaehlt: ${WAHL[*]}"
echo

# ---- Project to ~/A-Shell ------------------------------------------------
fett "1/3 Projekt"
if [ "$QUELLE" != "$ZIEL" ]; then
    if [ -e "$ZIEL" ] && ! ja "$ZIEL already exists - update it with the state of $QUELLE?"; then
        info "Keeping $ZIEL as it is."
    else
        mkdir -p "$ZIEL"
        # Personal things (state) stay where they are; the frozen
        # runtime only needs Arch
        ausnahmen=(--exclude=./zustand)
        [ "$DISTRO" != arch ] && ausnahmen+=(--exclude=./laufzeit)
        (cd "$QUELLE" && tar cf - "${ausnahmen[@]}" .) | (cd "$ZIEL" && tar xf -) \
            && info "copied to $ZIEL" || { warn "Kopieren fehlgeschlagen"; exit 1; }
    fi
else
    info "already running from $ZIEL"
fi
echo

# ---- Pakete ----------------------------------------------------------------
fett "2/3 Pakete"
liste() { # all packages for base + choice
    { pakete "$DISTRO" basis; for w in "${WAHL[@]}"; do pakete "$DISTRO" "$w"; done; } | tr -s ' \n' '\n' | grep -v '^$' | awk '!x[$0]++'
}

aur_bauen() { # $1 = package - own small AUR path in case there is no helper
    local tmp; tmp="$(mktemp -d)"
    git clone --depth 1 "https://aur.archlinux.org/$1.git" "$tmp/$1" \
        && (cd "$tmp/$1" && makepkg -si --needed --noconfirm) || warn "AUR package $1 not built"
    rm -rf "$tmp"
}

case "$DISTRO" in
arch)
    repo=(); aur=()
    for p in $(liste); do
        if pacman -Si "$p" >/dev/null 2>&1; then repo+=("$p"); else aur+=("$p"); fi
    done
    info "from the repositories: ${repo[*]}"
    [ ${#aur[@]} -gt 0 ] && info "from the AUR: ${aur[*]}"
    if ja "Jetzt installieren (sudo pacman)?"; then
        sudo pacman -S --needed "${repo[@]}" || warn "pacman reported an error"
        if [ ${#aur[@]} -gt 0 ]; then
            if command -v paru >/dev/null; then paru -S --needed "${aur[@]}"
            elif command -v yay >/dev/null; then yay -S --needed "${aur[@]}"
            else
                sudo pacman -S --needed git base-devel
                for p in "${aur[@]}"; do aur_bauen "$p"; done
            fi
        fi
    fi
    ;;
gentoo)
    atome=(); guru=0
    for p in $(liste); do
        case "$p" in guru:*) guru=1; atome+=("${p#guru:}") ;; *) atome+=("$p") ;; esac
    done
    if [ $guru = 1 ] && ! eselect repository list -i 2>/dev/null | grep -q guru; then
        warn "Einige Pakete (Quickshell, niri ...) liegen im GURU-Overlay."
        if ja "GURU einschalten (eselect repository enable guru)?"; then
            sudo emerge --noreplace app-eselect/eselect-repository
            sudo eselect repository enable guru && sudo emaint sync -r guru
        fi
    fi
    info "Pakete: ${atome[*]}"
    ja "Jetzt installieren (sudo emerge)?" && { sudo emerge --ask --noreplace "${atome[@]}" || warn "emerge reported an error"; }
    ;;
nixos)
    info "NixOS: packages come via a module in /etc/nixos/a-shell/"
    if ja "Modul anlegen?"; then
        sudo mkdir -p /etc/nixos/a-shell
        sudo cp "$ZIEL/installer/nixos/a-shell.nix" /etc/nixos/a-shell/a-shell.nix
        printf '[ %s ]\n' "$(printf '"%s" ' "${WAHL[@]}")" | sudo tee /etc/nixos/a-shell/auswahl.nix >/dev/null
        if ja "Schutzschichten einrichten (Firewall, Kernel-Haertung, AppArmor ...)?"; then
            sudo cp "$ZIEL/installer/nixos/sicherheit.nix" /etc/nixos/a-shell/sicherheit.nix
            ja "Steam Remote Play im Heimnetz erlauben?" && steam=true || steam=false
            echo "$steam" | sudo tee /etc/nixos/a-shell/steam-heimnetz.nix >/dev/null
        fi
        if grep -q "a-shell/a-shell.nix" /etc/nixos/configuration.nix 2>/dev/null; then
            info "configuration.nix already includes it"
        elif [ "$(grep -c 'imports *= *\[' /etc/nixos/configuration.nix 2>/dev/null)" = 1 ] \
             && ja "Add it to imports in configuration.nix?"; then
            sudo sed -i 's|imports *= *\[|&\n    ./a-shell/a-shell.nix|' /etc/nixos/configuration.nix
        else
            warn "Please add it to configuration.nix yourself:  imports = [ ./a-shell/a-shell.nix ];"
        fi
        [[ " ${WAHL[*]} " == *" mango "* ]] && warn "MangoWC only exists as a flake - see the comment in a-shell.nix."
        ja "Jetzt sudo nixos-rebuild switch?" && sudo nixos-rebuild switch
    fi
    ;;
esac
echo

# ---- Konfigurationen ---------------------------------------------------------
fett "3/3 Konfigurationen"
verlinke() { # $1 = target in the project, $2 = location
    mkdir -p "$(dirname "$2")"
    if [ -L "$2" ]; then ln -sfn "$1" "$2"
    elif [ -e "$2" ]; then mv "$2" "$2.vor-a-shell" && info "old $2 -> $2.vor-a-shell"; ln -s "$1" "$2"
    else ln -s "$1" "$2"; fi
    info "$2 -> $1"
}
sh "$ZIEL/verlinken.sh" | sed 's/^/  /'
mkdir -p "$HOME/.config/a-shell"
# The frozen runtime is built with Arch; elsewhere the system programs
if [ "$DISTRO" = arch ] && [ -x "$ZIEL/laufzeit/aktuell/bin/quickshell" ]; then
    rm -f "$HOME/.config/a-shell/ohne-laufzeit"
else
    touch "$HOME/.config/a-shell/ohne-laufzeit"
    info "The shell runs with Quickshell/Python from the system"
fi
# Compositors: build the configuration from template + keys; Hyprland is already linked
bauen=()
for w in "${WAHL[@]}"; do [ "$w" != hyprland ] && bauen+=("$w"); done
if [ ${#bauen[@]} -gt 0 ]; then
    "$ZIEL/quickshell/scripts/py" "$ZIEL/wm/bauen.py" "${bauen[@]}" | sed 's/^/  /'
fi
# Portals per compositor (Hyprland takes the system default)
for w in "${WAHL[@]}"; do
    d="$w"; [ "$w" = swayfx ] && d=sway
    [ "$w" != hyprland ] && verlinke "$ZIEL/portal/$d-portals.conf" "$HOME/.config/xdg-desktop-portal/$d-portals.conf"
done
echo

# ---- Sicherheit --------------------------------------------------------------
if [ "$DISTRO" != nixos ]; then
    fett "Sicherheit"
    info "Firewall, kernel hardening, blocked modules, boot parameters, sudo/su, no"
    info "core dumps, SSH, microcode, optionally AppArmor (every layer is explained)."
    ja "Set up the protection layers now (sudo system/sicherheit.sh)?" && sudo "$ZIEL/system/sicherheit.sh"
fi
info "The watchdog (new autostarts, disguised commands, downloads, system files,"
info "security holes) runs hourly/daily from now on - without root."
echo

# ---- Eigene Programme (~/Programme, Werkstatt) -------------------------------
# Rezeptbuch, Entpacker, Code Hub ... are repos of their own. From the stick they come
# from <Stick>/Programme (full clones), otherwise ~/Programme stays as it is.
PROG_QUELLE="$(dirname "$QUELLE")/Programme"
if [ -d "$PROG_QUELLE" ]; then
    fett "Eigene Programme"
    info "Rezeptbuch, Entpacker, Code Hub ... - each in its own window."
    if ja "Fetch the programs into ~/Programme?"; then
        mkdir -p "$HOME/Programme"
        for p in "$PROG_QUELLE"/*/; do
            n="$(basename "$p")"
            if [ -d "$HOME/Programme/$n/.git" ]; then
                git -C "$HOME/Programme/$n" pull -q --ff-only "$p" 2>/dev/null || info "$n: own changes, not overwritten"
            else
                git clone -q "$p" "$HOME/Programme/$n"
            fi
        done
    fi
    echo
fi
[ -x "$HOME/Programme/Werkstatt/werkstatt.py" ] && "$HOME/Programme/Werkstatt/py" "$HOME/Programme/Werkstatt/werkstatt.py" einrichten
if [ -x "$HOME/Programme/CodeHub/install.sh" ] && { command -v claude >/dev/null 2>&1 || [ -x "$HOME/.local/bin/claude" ]; }; then
    fett "Code Hub"
    info "Memory for Claude Code: map per project, notes, sessions, live view"
    info "(ALT+H). Adds hooks, MCP servers and rules to ~/.claude."
    ja "Code Hub einrichten (~/Programme/CodeHub/install.sh)?" && "$HOME/Programme/CodeHub/install.sh"
    echo
fi

fett "Done. Start it from a console with:"
for w in "${WAHL[@]}"; do info "$(startbefehl "$w")"; done
info "(or choose the session on the login screen)"
