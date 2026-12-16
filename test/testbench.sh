#!/bin/sh
# Pruefstand: die A-Shell in einer unsichtbaren Kopie des Systems testen.
#
#   testbench.sh start        Kopie anlegen, verschachteltes Hyprland unsichtbar
#                             starten (Regel "testbench-hidden" in hyprland.lua:
#                             special:testbench, nie Fokus, zeichnet weiter),
#                             darin die Shell
#   testbench.sh shot DATEI   Bildschirmfoto der Kopie (PNG)
#   testbench.sh ipc ...      qs ipc call ... an die Shell der Kopie
#   testbench.sh run BEFEHL   Befehl in der Kopie ausfuehren
#   testbench.sh log          Log der Shell der Kopie
#   testbench.sh stop         alles beenden
#
# Abgeschottet: eigenes HOME (Kopie von ~/.local/state/quickshell und der
# Konfigordner, Code per Symlink aus dem Repo), eigener Laufzeitordner,
# eigener D-Bus (keine Mitteilungen, MPRIS, Tray-Konflikte mit der echten
# Shell), kein Ton, kein Xwayland. HYPRLAND_NO_SD_VARS: das Hyprland der
# Kopie meldet seine Umgebung nicht an systemd/D-Bus der Sitzung - sonst
# loescht es beim Beenden WAYLAND_DISPLAY/DISPLAY der echten Sitzung.
set -e
# TESTBENCH_ID=x: eigener Pruefstand neben anderen (mehrere Sitzungen gleichzeitig stoeren sich sonst)
ID="${TESTBENCH_ID:+-$TESTBENCH_ID}"
BASE="${XDG_CACHE_HOME:-$HOME/.cache}/a-shell-testbench$ID"
RUN="/tmp/asb$ID-$(id -u)"       # kurz: Unix-Sockets duerfen nur ~100 Zeichen haben
TH="$BASE/home"
QS="$HOME/.config/quickshell/scripts/qs"
REPO="$(cd "$(dirname "$0")/.." && pwd)"

innen() {
    sig=$(ls "$RUN/hypr" 2>/dev/null | head -1)
    env HOME="$TH" XDG_RUNTIME_DIR="$RUN" WAYLAND_DISPLAY=wayland-1 HYPRLAND_INSTANCE_SIGNATURE="$sig" \
        DBUS_SESSION_BUS_ADDRESS="$(cat "$RUN/dbus" 2>/dev/null)" \
        PULSE_SERVER=unix:/nonexistent PIPEWIRE_REMOTE=testbench-ohne-ton XDG_CONFIG_HOME="$TH/.config" \
        XDG_STATE_HOME="$TH/.local/state" XDG_CACHE_HOME="$TH/.cache" "$@"
}

kopie() {
    rm -rf "$TH"
    mkdir -p "$TH/.config" "$TH/.local/state" "$TH/.cache"
    ln -s "$REPO/quickshell" "$TH/.config/quickshell"
    # Konfigordner als Kopie: was die Kopie hineinschreibt, trifft nie die
    # echten Dateien
    for d in fastfetch kitty fontconfig gtk-3.0 gtk-4.0 qt6ct rofi btop; do
        [ -e "$HOME/.config/$d" ] && cp -aL "$HOME/.config/$d" "$TH/.config/$d"
    done
    # Aus ~/.local/share nur, was gelesen wird: eingefrorene Laufzeit,
    # Schriften, Symbole, Programmliste
    mkdir -p "$TH/.local/share"
    for d in quickshell-laufzeit fonts icons applications; do
        [ -e "$HOME/.local/share/$d" ] && ln -s "$HOME/.local/share/$d" "$TH/.local/share/$d"
    done
    # Wallpaper-Ordner (nur gelesen)
    [ -e "$HOME/Pictures" ] && ln -s "$HOME/Pictures" "$TH/Pictures"
    # Zustand als echte Kopie: die Kopie darf ihn veraendern, das Original nie.
    # -L: ~/.local/state/quickshell und ~/.config/kitty sind selbst Symlinks
    mkdir -p "$TH/.local/state/quickshell"
    for f in "$HOME/.local/state/quickshell/"* "$HOME/.local/state/quickshell/".[!.]*; do
        [ -e "$f" ] || continue
        cp -aL "$f" "$TH/.local/state/quickshell/"
    done
    rm -f "$TH/.local/state/quickshell/"*.lock "$TH/.local/state/quickshell/"*.log
    # Bildschirm wie der Hauptbildschirm
    mon=$(hyprctl monitors -j | "$HOME/.config/quickshell/scripts/py" -c \
        'import json,sys; m=max(json.load(sys.stdin), key=lambda m: m["width"]*m["height"]); print("%dx%d" % (m["width"], m["height"]))')
    cat > "$BASE/hyprland.lua" <<C
hl.monitor({ output = "", mode = "$mon", position = "0x0", scale = "1" })
hl.config({
  misc = { disable_hyprland_logo = true, disable_splash_rendering = true },
  xwayland = { enabled = false },
  animations = { enabled = false },
  decoration = { blur = { enabled = true, size = 3, passes = 1, vibrancy = 0.1696 } },
})
C
    # Layer-Regeln der Shell (Blur unter dem Glas) aus der echten Konfiguration
    grep -h '^hl.layer_rule' "$REPO/hypr/hyprland.lua" >> "$BASE/hyprland.lua"
}

# Wache: bleibt die echte Sitzung unberuehrt? Sonst sofort abbrechen und
# die Sitzungsvariablen wiederherstellen.
sitzung() { systemctl --user show-environment 2>/dev/null | grep -E '^(WAYLAND_DISPLAY|DISPLAY|HYPRLAND_INSTANCE_SIGNATURE)='; }
echte_shell() {
    for p in $(pgrep -f "quickshell-laufzeit/.*/bin/quickshell -p"); do
        tr '\0' ' ' < "/proc/$p/cmdline" 2>/dev/null | grep -q a-shell-testbench || { echo "$p"; return; }
    done
}
wache() {
    soll="$(sitzung)"; shell="$(echte_shell)"
    while [ -S "$RUN/wayland-1" ]; do
        sleep 2
        if [ "$(sitzung)" != "$soll" ] || [ "$(echte_shell)" != "$shell" ]; then
            echo "$(date +%T) echte Sitzung veraendert - Pruefstand abgebrochen" >> "$BASE/wache.log"
            "$0" stop
            # shellcheck disable=SC2046
            env $(echo "$soll" | tr '\n' ' ') sh -c 'systemctl --user import-environment WAYLAND_DISPLAY DISPLAY HYPRLAND_INSTANCE_SIGNATURE;
                dbus-update-activation-environment --systemd WAYLAND_DISPLAY DISPLAY HYPRLAND_INSTANCE_SIGNATURE'
            break
        fi
    done
}

case "${1:-}" in
start)
    "$0" stop >/dev/null 2>&1 || true
    mkdir -p "$BASE" "$RUN"; chmod 700 "$RUN"
    kopie
    # eigener D-Bus fuer alles in der Kopie
    dbus-daemon --session --fork --print-address=1 --print-pid=3 3>"$RUN/dbus.pid" >"$RUN/dbus"
    hyprctl eval "hl.exec_cmd('env HYPRLAND_NO_SD_VARS=1 HYPRLAND_NO_SD_NOTIFY=1 HYPRLAND_NO_CRASHREPORTER=1 HOME=$TH XDG_RUNTIME_DIR=$RUN WAYLAND_DISPLAY=$XDG_RUNTIME_DIR/$WAYLAND_DISPLAY DBUS_SESSION_BUS_ADDRESS=$(cat "$RUN/dbus") Hyprland -c $BASE/hyprland.lua')" >/dev/null
    i=0; while [ ! -S "$RUN/wayland-1" ] && [ $i -lt 50 ]; do sleep 0.2; i=$((i+1)); done
    [ -S "$RUN/wayland-1" ] || { echo "Hyprland of the copy does not start" >&2; exit 1; }
    sleep 1
    innen sh -c "nohup '$QS' >'$BASE/shell.log' 2>&1 &"
    sleep 4
    ( wache ) >/dev/null 2>&1 &
    echo "Test stand running ($mon)"
    ;;
shot)
    innen grim "${2:-$BASE/shot.png}"
    ;;
ipc)
    shift; innen "$QS" ipc call "$@"
    ;;
run)
    shift; innen "$@"
    ;;
log)
    cat "$BASE/shell.log"
    ;;
stop)
    pkill -f "Hyprland -c $BASE/hyprland.lua" 2>/dev/null || true
    [ -f "$RUN/dbus.pid" ] && kill "$(cat "$RUN/dbus.pid")" 2>/dev/null || true
    sleep 0.5
    pkill -f "XDG_RUNTIME_DIR=$RUN" 2>/dev/null || true
    rm -rf "$RUN"
    ;;
*)
    sed -n '2,20p' "$0"; exit 1
    ;;
esac
