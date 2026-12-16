# A-Shell: bash im Terminal - Prompt mit Linien, Vervollstaendigung,
# Verlauf. Reines bash (keine Plugins, kein bash-completion-Paket), nur
# Palettenfarben: kitty faerbt beim Themewechsel alles mit.
# Eingebunden aus ~/.bashrc.

# ---- Verlauf: gross, ohne Doppelte, zwischen Terminals geteilt ----------
HISTSIZE=50000
HISTFILESIZE=100000
HISTCONTROL=ignoreboth:erasedups
HISTTIMEFORMAT='%F %T  '
shopt -s histappend cmdhist autocd cdspell dirspell globstar checkwinsize

# ---- Tippen und Ausfuellen ----------------------------------------------
# Tab blaettert durch die Treffer (Shift+Tab zurueck), gross/klein egal.
# Pfeil hoch/runter sucht im Verlauf nach dem, was schon dasteht:
# "git" + hoch = letzter git-Befehl. Strg+R = freie Suche.
bind 'set completion-ignore-case on'
# Nie klingeln (kitty blitzte bei Tab ins Leere / Backspace am Anfang)
bind 'set bell-style none'
bind 'set completion-map-case on'
bind 'set show-all-if-ambiguous on'
bind 'set menu-complete-display-prefix on'
bind 'set colored-stats on'
bind 'set colored-completion-prefix on'
bind 'set visible-stats on'
bind 'set mark-symlinked-directories on'
bind 'set skip-completed-text on'
bind 'TAB: menu-complete'
bind '"\e[Z": menu-complete-backward'
bind '"\e[A": history-search-backward'
bind '"\e[B": history-search-forward'
bind '"\eOA": history-search-backward'
bind '"\eOB": history-search-forward'
# Strg+Pfeil springt wortweise
bind '"\e[1;5C": forward-word'
bind '"\e[1;5D": backward-word'

# Das eigene Fetch auch unter dem gewohnten Namen
alias fastfetch=afetch

# ---- Eigene Vervollstaendigungen ---------------------------------------
_a_worte() { mapfile -t COMPREPLY < <(compgen -W "$1" -- "${COMP_WORDS[COMP_CWORD]}"); }

_a_git_zweige() {
    local d=$PWD
    while [[ $d && ! -e $d/.git ]]; do d=${d%/*}; done
    [[ -d $d/.git/refs/heads ]] || return
    (cd "$d/.git/refs/heads" && find . -type f | sed 's|^\./||')
    [[ -f $d/.git/packed-refs ]] && sed -n 's|.* refs/heads/||p' "$d/.git/packed-refs"
}
_a_git() {
    if (( COMP_CWORD == 1 )); then
        _a_worte "add bisect blame branch checkout cherry-pick clone commit diff fetch grep init log merge mv pull push rebase remote reset restore revert rm show stash status switch tag worktree"
        return
    fi
    case ${COMP_WORDS[1]} in
        checkout|switch|merge|rebase|branch|diff|log|reset|cherry-pick)
            _a_worte "$(_a_git_zweige)"; ((${#COMPREPLY[@]})) || mapfile -t COMPREPLY < <(compgen -f -- "${COMP_WORDS[COMP_CWORD]}") ;;
        push|pull|fetch) _a_worte "origin $(_a_git_zweige)" ;;
        *) mapfile -t COMPREPLY < <(compgen -f -- "${COMP_WORDS[COMP_CWORD]}") ;;
    esac
}
complete -o default -F _a_git git

_a_systemctl() {
    local wort=${COMP_WORDS[COMP_CWORD]} user=
    [[ " ${COMP_WORDS[*]} " == *" --user "* ]] && user=--user
    local verb=""
    for w in "${COMP_WORDS[@]:1:COMP_CWORD-1}"; do [[ $w != -* ]] && { verb=$w; break; }; done
    if [[ -z $verb ]]; then
        _a_worte "start stop restart reload status enable disable mask unmask is-active is-enabled list-units list-unit-files daemon-reload --user --now"
    else
        _a_worte "$(systemctl $user list-unit-files --no-legend --plain 2>/dev/null | cut -d' ' -f1)"
    fi
}
complete -F _a_systemctl systemctl

_a_pacman() {
    local wort=${COMP_WORDS[COMP_CWORD]}
    if [[ $wort == -* ]]; then
        _a_worte "-S -Syu -Ss -Si -R -Rns -Q -Qs -Qi -Ql -Qo -Qdt -U -F"
    elif [[ " ${COMP_WORDS[*]} " == *" -R"* || " ${COMP_WORDS[*]} " == *" -Q"* ]]; then
        mapfile -t COMPREPLY < <(compgen -W "$(ls /var/lib/pacman/local | sed 's/-[^-]*-[^-]*$//')" -- "$wort")
    else
        mapfile -t COMPREPLY < <(compgen -f -- "$wort")
    fi
}
complete -o default -F _a_pacman pacman

_a_ssh() { _a_worte "$(sed -n 's/^[Hh]ost[[:space:]]\+//p' ~/.ssh/config 2>/dev/null | tr ' ' '\n' | grep -v '[*?]')"; }
complete -F _a_ssh ssh scp

complete -c sudo man which type command time
complete -A signal -A job kill
complete -d cd pushd rmdir
complete -A export unset printenv
complete -A helptopic help

# ---- Prompt mit Linien --------------------------------------------------
# Beim ersten Mal die Kopfzeile, danach das Logo mit dem Pfeil darunter,
# der von oben kommt und nach rechts abknickt:
#   ╭─ 󰣇 ultraalex2011   ~/A-Shell   master
#   ╰─❯
#   󰣇
#   ╰─❯
# Ordner und Git-Zweig stehen danach im Fenstertitel. Rot = letzter Befehl
# ist fehlgeschlagen.
_a_kopf=1

_a_zweig() {
    local d=$PWD kopf
    while [[ $d && ! -e $d/.git ]]; do d=${d%/*}; done
    [[ -e $d/.git ]] || return
    if [[ -f $d/.git ]]; then   # Worktree/Submodul: "gitdir: ..."
        local g; read -r _ g < "$d/.git"; [[ $g != /* ]] && g=$d/$g
        read -r kopf < "$g/HEAD" 2>/dev/null
    else
        read -r kopf < "$d/.git/HEAD" 2>/dev/null
    fi
    [[ $kopf == ref:* ]] && printf '%s' "${kopf##*/}" || printf '%s' "${kopf:0:7}"
}

# Gestalt je Theme (Theme aus ~/.local/state/quickshell/theme, bei jedem Prompt neu gelesen):
# Linien oben/unten, Zeichen vor dem Namen, Trenner, Pfeil und die Palettenfarben dazu.
#   _a_stil: oben unten zeichen trenner pfeil  farbe-zeichen farbe-name farbe-ort farbe-zweig
_a_stil() {
    local th=tokyonight
    [[ -r ~/.local/state/quickshell/theme ]] && read -r th < ~/.local/state/quickshell/theme
    case $th in
        gruvbox)    _S=('┌─'  '└─'  'λ'  '::'  'λ'   '1;33' '1;33' '37' '32') ;;
        nord)       _S=('╭╌'  '╰╌'  '󰜗'  '·'   '❯'   '36'   '1;37' '37' '34') ;;
        minecraft)  _S=('▛▀'  '▙▄'  '󰢷'  '▸'   '▶'   '1;32' '1;37' '37' '33') ;;
        catppuccin) _S=('╭─'  '╰─'  '󰄛'  '·'   '❯❯'  '35'   '1;35' '37' '36') ;;
        gothic)     _S=('╔═'  '╚═'  '✠'   '═'   '†'   '1;37' '1;37' '37' '31') ;;
        nothing)    _S=('·'   '·'   '●'   '·'   '—'   '31'   '1;37' '37' '90') ;;
        matugen)    _S=('╭─'  '╰─'  '◆'   '⟡'   '●'   '34'   '1;34' '37' '35') ;;
        *)          _S=('┏━'  '┗━'  '󰣇'  '━'   '▶'   '36'   '1;34' '37' '35') ;;
    esac
}

_a_prompt() {
    local status=$?
    history -a; history -n
    _a_stil
    local L='\[\e[90m\]' R='\[\e[0m\]' F='\[\e[31m\]'
    local Z="\[\e[${_S[5]}m\]" N="\[\e[${_S[6]}m\]" T="\[\e[${_S[7]}m\]" G="\[\e[${_S[8]}m\]"
    local ort=${PWD/#$HOME/\~} zweig
    zweig=$(_a_zweig)
    # Fenstertitel: Ordner (+ Zweig)
    printf '\e]0;%s%s\a' "$ort" "${zweig:+  $zweig}"

    local pfeil=$Z; (( status )) && pfeil=$F
    if (( _a_kopf )); then
        _a_kopf=0
        local teile="${L}${_S[0]}${R} ${Z}${_S[2]}${R} ${N}\u${R} ${L}${_S[3]}${R} ${T}${ort}${R}"
        [[ -n $zweig ]] && teile+=" ${L}${_S[3]}${R} ${G} ${zweig}${R}"
        PS1="\n${teile}\n${L}${_S[1]}${pfeil}${_S[4]}${R} "
    else
        PS1="${Z}${_S[2]}${R}\n${L}${_S[1]}${pfeil}${_S[4]}${R} "
    fi
    PS2="${L}  ${pfeil}·${R} "
}
PROMPT_COMMAND=_a_prompt
