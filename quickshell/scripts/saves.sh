#!/bin/sh
# Profile der Einstellungen (settings/Settings.qml): jedes Profil ist eine JSON-Datei in einem eigenen
# Git-Repo, das sich im Hintergrund mit GitHub abgleicht (privates Repo a-shell-saves). Ohne Netz bleibt
# alles lokal und wird beim naechsten Abgleich nachgeholt. Braucht nur sh und git.
#
#   saves.sh list               alle Profile als JSON-Liste [{file, data}], neuestes zuerst
#   saves.sh save NAME JSON     Profil anlegen, eintragen, abgleichen
#   saves.sh delete DATEI       Profil loeschen, abgleichen
#   saves.sh sync               mit GitHub abgleichen (holen, dann hochladen)
#
# Ort: ${XDG_DATA_HOME:-~/.local/share}/a-shell/saves; Stand des Abgleichs in .../a-shell/saves-sync.json.
# Gegenstelle: $A_SHELL_SAVES_REMOTE, sonst neben dem GitHub-Repo der A-Shell (…/a-shell-saves.git).
set -u
DATA="${XDG_DATA_HOME:-$HOME/.local/share}/a-shell"
DIR="$DATA/saves"
STATUS="$DATA/saves-sync.json"
HIER=$(dirname "$(realpath "$0")")

remote() {
    [ -n "${A_SHELL_SAVES_REMOTE:-}" ] && { echo "$A_SHELL_SAVES_REMOTE"; return; }
    u=$(git -C "$HIER" remote get-url origin 2>/dev/null) || return 1
    echo "$u" | sed 's#/A-Shell\(\.git\)\{0,1\}$#/a-shell-saves.git#'
}
# Befehl mit Zeitgrenze, falls es `timeout` gibt (haengendes Netz darf nichts blockieren)
frist() { if command -v timeout >/dev/null 2>&1; then timeout "$@"; else shift; "$@"; fi; }

# git mit Ersatz-Identitaet, falls auf diesem Rechner keine eingetragen ist. Als eigenes Programm
# aufrufbar (nicht als Funktion), damit `timeout` es ausfuehren kann.
ident() { [ -n "$(git -C "$DIR" config user.email 2>/dev/null)" ] || echo "-c user.name=A-Shell -c user.email=a-shell@localhost"; }
g() { git -C "$DIR" $(ident) "$@"; }
# Alles Liegengebliebene eintragen (ein frueherer Commit kann gescheitert sein)
commit_all() {
    g add -A >/dev/null 2>&1
    g diff --cached --quiet 2>/dev/null || g commit -q -m "$1" >/dev/null 2>&1
}

status() {
    mkdir -p "$DATA"
    printf '{"state":"%s","at":"%s","msg":"%s"}\n' "$1" "$(date +%H:%M)" "$2" >"$STATUS.tmp" && mv "$STATUS.tmp" "$STATUS"
}

init() {
    command -v git >/dev/null 2>&1 || { mkdir -p "$DIR"; status lokal "git missing – profiles stay on this computer"; return 1; }
    [ -d "$DIR/.git" ] && return 0
    r=$(remote)
    # Neuer Rechner: vorhandene Profile von GitHub holen
    if [ -n "$r" ] && [ ! -e "$DIR" ] && frist 10 git ls-remote --exit-code "$r" >/dev/null 2>&1; then
        frist 30 git clone -q "$r" "$DIR" 2>/dev/null && return 0
    fi
    mkdir -p "$DIR"
    git -C "$DIR" init -q -b main
    [ -n "$r" ] && git -C "$DIR" remote add origin "$r"
    return 0
}

sync() {
    init || return 0
    # Nur ein Abgleich zur selben Zeit
    mkdir "$DATA/.saves-lock" 2>/dev/null || return 0
    trap 'rmdir "$DATA/.saves-lock" 2>/dev/null' EXIT INT TERM
    if ! git -C "$DIR" remote get-url origin >/dev/null 2>&1; then
        status lokal "Keine Gegenstelle eingetragen"
        return 0
    fi
    status laeuft ""
    commit_all "Profile nachgetragen"
    if frist 20 git -C "$DIR" ls-remote --exit-code origin main >/dev/null 2>&1; then
        frist 30 git -C "$DIR" $(ident) pull -q --rebase origin main >/dev/null 2>&1 || {
            # Konflikt (zwei Rechner aendern dasselbe Profil) oder nur kein Netz/Zugang?
            if [ -d "$DIR/.git/rebase-merge" ] || [ -d "$DIR/.git/rebase-apply" ]; then
                git -C "$DIR" rebase --abort >/dev/null 2>&1
                status fehler "Sync with GitHub is stuck – everything is safe locally"
            else
                status offline "GitHub unreachable – will catch up next time"
            fi
            return 0
        }
    fi
    if git -C "$DIR" rev-parse -q --verify HEAD >/dev/null 2>&1; then
        if frist 30 git -C "$DIR" push -q -u origin main >/dev/null 2>&1; then
            status ok ""
        else
            status offline "GitHub unreachable – will catch up next time"
        fi
    else
        status leer ""
    fi
}

# Abgleich abgekoppelt starten, damit die Shell nicht wartet
sync_bg() {
    if command -v setsid >/dev/null 2>&1; then setsid "$0" sync >/dev/null 2>&1 </dev/null &
    else nohup "$0" sync >/dev/null 2>&1 </dev/null & fi
}

case "${1:-}" in
list)
    init
    printf '['
    first=1
    for f in $(ls -t "$DIR"/*.json 2>/dev/null); do
        [ -s "$f" ] || continue
        [ $first = 1 ] || printf ','
        first=0
        printf '{"file":"%s","data":' "$(basename "$f")"
        cat "$f"
        printf '}'
    done
    printf ']\n'
    ;;
save)
    [ $# -ge 3 ] || exit 2
    init
    slug=$(printf '%s' "$2" | sed 's/[äÄ]/ae/g; s/[öÖ]/oe/g; s/[üÜ]/ue/g; s/ß/ss/g' | tr 'A-Z' 'a-z' | tr -cs 'a-z0-9' '-' | sed 's/^-//; s/-$//' | cut -c1-40)
    f="$(date +%Y%m%d-%H%M%S)${slug:+-$slug}.json"
    printf '%s\n' "$3" >"$DIR/$f"
    if [ -d "$DIR/.git" ]; then
        commit_all "Profil: $2"
        sync_bg
    fi
    ;;
delete)
    [ $# -ge 2 ] || exit 2
    f=$(basename "$2")
    case "$f" in *.json) ;; *) exit 2 ;; esac
    [ -e "$DIR/$f" ] || exit 0
    if [ -d "$DIR/.git" ] && git -C "$DIR" ls-files --error-unmatch -- "$f" >/dev/null 2>&1; then
        g rm -q -- "$f" >/dev/null 2>&1 && commit_all "Profile deleted: $f"
        sync_bg
    else
        rm -f -- "$DIR/$f"
    fi
    ;;
sync)
    sync
    ;;
*)
    sed -n '2,12p' "$0"
    exit 2
    ;;
esac
