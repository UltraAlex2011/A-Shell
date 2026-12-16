#!/bin/sh
# Creates the symlinks from the usual places to ~/A-Shell (after restoring
# from a backup or on a new computer).
# Existing real folders are not overwritten, they are reported instead.
A="$(cd "$(dirname "$0")" && pwd)"
verlinke() { # $1 = target inside A-Shell, $2 = location
    mkdir -p "$(dirname "$2")"
    if [ -L "$2" ]; then ln -sfn "$A/$1" "$2"
    elif [ -e "$2" ]; then echo "already taken, please check: $2"; return
    else ln -s "$A/$1" "$2"; fi
    echo "$2 -> $A/$1"
}
verlinke quickshell     "$HOME/.config/quickshell"
verlinke hypr           "$HOME/.config/hypr"
verlinke kitty          "$HOME/.config/kitty"
verlinke nvim           "$HOME/.config/nvim"
verlinke fastfetch      "$HOME/.config/fastfetch"
verlinke fastfetch/afetch "$HOME/.local/bin/afetch"
verlinke turbo/turbo         "$HOME/.local/bin/turbo"
verlinke tresor/tresor       "$HOME/.local/bin/tresor"
# bash: prompt with lines + completion (shell/a-shell.bash)
grep -q 'A-Shell/shell/a-shell.bash' "$HOME/.bashrc" 2>/dev/null ||
    printf '\n[[ -f ~/A-Shell/shell/a-shell.bash ]] && source ~/A-Shell/shell/a-shell.bash\n' >> "$HOME/.bashrc"
# The themes' fonts for every program (kitty, GTK, Qt): each static file on its own, without the
# variable sources (otherwise families show up twice)
mkdir -p "$HOME/.local/share/fonts/a-shell"
find "$HOME/.local/share/fonts/a-shell" -xtype l -delete
for f in "$A"/quickshell/schriften/*.ttf "$A"/quickshell/schriften/statisch/*.ttf; do
    ln -sfn "$f" "$HOME/.local/share/fonts/a-shell/"
done
command -v fc-cache >/dev/null && fc-cache -f "$HOME/.local/share/fonts/a-shell"
verlinke laufzeit       "$HOME/.local/share/quickshell-laufzeit"
verlinke zustand        "$HOME/.local/state/quickshell"

# Own FileChooser portal: the save/open dialog is the shell's own
# file manager (quickshell/scripts/dateiwahl.py).
verlinke portal/dateien.portal        "$HOME/.local/share/xdg-desktop-portal/portals/dateien.portal"
verlinke portal/hyprland-portals.conf "$HOME/.config/xdg-desktop-portal/hyprland-portals.conf"

# Notifications off: no foreign service (dunst) may start via D-Bus.
verlinke system/dbus/org.freedesktop.Notifications.service "$HOME/.local/share/dbus-1/services/org.freedesktop.Notifications.service"

# Zen: own CSS (chrome/) and mod list into every profile. The profile folders
# have random names, hence the loop. Mod settings only if the profile has
# none yet (new profile) - otherwise the ones from Zen itself apply.
for profil in "$HOME"/.config/zen/*/ "$HOME"/.zen/*/; do
    [ -f "$profil/prefs.js" ] || continue
    verlinke zen/chrome          "${profil}chrome"
    verlinke zen/zen-themes.json "${profil}zen-themes.json"
    if ! grep -q '"mod\.' "${profil}prefs.js" "${profil}user.js" 2>/dev/null; then
        cat "$A/zen/mod-einstellungen.js" >> "${profil}user.js"
    fi
    # Don't sync windows: otherwise the tabs of a window closed with SUPER+W
    # (video included) move into the other Zen window and keep playing
    if ! grep -q 'zen\.window-sync\.enabled' "${profil}user.js" 2>/dev/null; then
        echo 'user_pref("zen.window-sync.enabled", false);' >> "${profil}user.js"
    fi
    # New tab = Zen's floating address bar instead of a page
    if ! grep -q 'zen\.urlbar\.replace-newtab' "${profil}user.js" 2>/dev/null; then
        echo 'user_pref("zen.urlbar.replace-newtab", true);' >> "${profil}user.js"
    fi
    # Extensions: download the missing ones (IDs in zen/erweiterungen/liste.txt)
    # straight from addons.mozilla.org into the profile - the repo carries no
    # third-party extension files. On its next start Zen asks once per
    # extension whether to enable it (protection against extensions placed
    # there by others stays on).
    mkdir -p "${profil}extensions"
    grep -v '^#' "$A/zen/erweiterungen/liste.txt" | while read -r id name; do
        [ -n "$id" ] || continue
        xpi="${profil}extensions/$id.xpi"
        [ -e "$xpi" ] && continue
        guid="$(printf %s "$id" | sed 's/{/%7B/; s/}/%7D/')"
        url="$(curl -fsSL "https://addons.mozilla.org/api/v5/addons/addon/$guid/" 2>/dev/null |
            python3 -c 'import json, sys; print(json.load(sys.stdin)["current_version"]["file"]["url"])' 2>/dev/null)"
        if [ -n "$url" ] && curl -fsSL -o "$xpi.part" "$url"; then
            mv "$xpi.part" "$xpi"
            echo "$xpi (downloaded: $name)"
        else
            rm -f "$xpi.part"
            echo "could not download extension: $name ($id)"
        fi
    done
done

# Sync the stick when it is plugged in (the udev rule is created by sudo system/stick-einrichten.sh)
verlinke system/a-shell-stick.service "$HOME/.config/systemd/user/a-shell-stick.service"
# Code Hub including game builds onto the stick every 10 minutes, if it is plugged in
for d in codehub-stick.service codehub-stick.timer; do
    verlinke "system/$d" "$HOME/.config/systemd/user/$d"
done
# Watchdog (system/waechter.py): hourly and daily
for d in waechter@.service waechter-stuendlich.timer waechter-taeglich.timer; do
    verlinke "system/$d" "$HOME/.config/systemd/user/$d"
done
systemctl --user daemon-reload 2>/dev/null
systemctl --user enable --now waechter-stuendlich.timer waechter-taeglich.timer codehub-stick.timer 2>/dev/null

# Service files can't use $HOME - so they are written, not linked.
# The file dialog (portal) and "Show in folder" (FileManager1; this file in
# the home folder takes precedence over Dolphin's/Nautilus' in /usr/share)
# are handled by the shell's own file manager.
mkdir -p "$HOME/.local/share/dbus-1/services"
for name in org.freedesktop.impl.portal.desktop.dateien org.freedesktop.FileManager1; do
    dienst="$HOME/.local/share/dbus-1/services/$name.service"
    printf '[D-BUS Service]\nName=%s\nExec=%s\n' "$name" "$HOME/.config/quickshell/scripts/dateiwahl.sh" > "$dienst"
    echo "$dienst (written)"
done
starter="$HOME/.local/share/applications/dateien.desktop"
cat > "$starter" <<STARTER
[Desktop Entry]
Type=Application
Name=Files
Comment=Browse folders and files
Exec=$HOME/.config/quickshell/scripts/dateien.sh %u
Icon=system-file-manager
Terminal=false
Categories=System;FileManager;
MimeType=inode/directory;
STARTER
echo "$starter (written)"

# Claude app: store the login in the KDE wallet. Without the switch Electron
# finds no keyring under Hyprland; without a created wallet kwalletd6 reports
# "Failed to query default collection" - both mean: log in again on every
# start.
flags="$HOME/.config/claude-desktop-flags.conf"
grep -q 'password-store' "$flags" 2>/dev/null ||
    printf '# Store the login in the KDE wallet (verlinken.sh)\n--password-store=kwallet6\n' >> "$flags"
if command -v busctl >/dev/null && busctl --user status org.freedesktop.secrets >/dev/null 2>&1 &&
   busctl --user call org.freedesktop.secrets /org/freedesktop/secrets \
       org.freedesktop.Secret.Service ReadAlias s default | grep -q '"/"$'; then
    # Creates "kdewallet"; ksecretd asks for a password once - leave it empty
    prompt=$(busctl --user call org.freedesktop.secrets /org/freedesktop/secrets \
        org.freedesktop.Secret.Service CreateCollection 'a{sv}s' \
        1 org.freedesktop.Secret.Collection.Label s kdewallet default | awk '{print $3}' | tr -d '"')
    [ -n "$prompt" ] && [ "$prompt" != "/" ] &&
        busctl --user call org.freedesktop.secrets "$prompt" org.freedesktop.Secret.Prompt Prompt s ""
    echo "Wallet kdewallet: leave the password empty in the window"
fi
