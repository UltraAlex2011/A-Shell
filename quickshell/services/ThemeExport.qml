// Theme fuer Programme ausserhalb der Shell: schreibt den Namen nach ~/.local/state/quickshell/theme
// (lesen Prompt in shell/a-shell.bash, afetch-Bild in art/art.py und hypr/motion.lua beim Start),
// bindet kitty/themes/<theme>.conf samt Mono-Schrift des Themes ueber ~/.local/state/quickshell/terminal.conf
// ein, setzt die Schriften fuer GTK/Qt-Programme (gsettings) und laesst laufende
// kitty-Fenster neu laden (SIGUSR1). Danach zieht art/art.py sync Anmeldung und
// Bootbild auf das Theme nach.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.theme
import "../island/IslandThemes.js" as IT

Scope {
    id: tt
    function apply() {
        // Programme ausserhalb kennen nur die Basis-Themes; Clean laeuft dort als Matugen in Clean-Farben
        name.setText(Theme.base + "\n");
        // Matugen: kitty-Farben aus dem Wallpaper (theme/Pal.qml) in eine eigene Datei; Neovim folgt jedem Theme
        const live = Theme.base === "matugen";
        let term = kittyCur.text();
        if (live) {
            term = term.replace(/#[0-9a-fA-F]{6}\b/g, h => Pal.c(h)).replace(/^# Terminal im Theme.*\n#.*$/m,
                "# Written by the shell (services/ThemeExport.qml): kitty/themes/matugen.conf in the wallpaper colors");
            kittyLive.setText(term);
        }
        writeNvim(term);
        writePalette();
        conf.setText("# Written by the shell (services/ThemeExport.qml) - do not edit by hand\n"
            + "include " + (live ? kittyLive.path : "~/.config/kitty/themes/" + Theme.base + ".conf") + "\n"
            + "font_family family=\"" + Theme.mono + "\"\n");
        reload.running = true;
        // GTK- und Qt-Programme: Schriften des Themes (theme/schriften.json, ~/.local/share/fonts/a-shell)
        const pt = Theme.fontSet.punkt || 11;
        fontsProc.command = ["sh", "-c", 'command -v gsettings >/dev/null || exit 0; '
            + 'gsettings set org.gnome.desktop.interface font-name "$0 $2"; '
            + 'gsettings set org.gnome.desktop.interface document-font-name "$0 $2"; '
            + 'gsettings set org.gnome.desktop.interface monospace-font-name "$1 $2"', Theme.ui, Theme.mono, String(pt)];
        fontsProc.running = false;
        fontsProc.running = true;
        art.running = false;
        art.running = true;
    }
    FileView {
        id: name
        path: Quickshell.env("HOME") + "/.local/state/quickshell/theme"
        printErrors: false
    }
    FileView {
        id: conf
        path: Quickshell.env("HOME") + "/.local/state/quickshell/terminal.conf"
        printErrors: false
    }
    Process { id: fontsProc }
    // erst nach dem Schreiben neu laden; ohne kitty passiert nichts
    Process { id: reload; command: ["sh", "-c", "sleep 0.1; pkill -USR1 -x kitty; true"] }
    Process {
        id: art
        command: ["sh", "-c", 'exec "$0/scripts/py" "$(readlink -f "$0")/../art/art.py" sync', Quickshell.shellDir]
    }
    Connections { target: Theme; function onSwitched(from, to) { tt.apply(); } }
    // neues Wallpaper im Matugen-Theme: Terminal, Neovim und Bilder ziehen mit
    Connections { target: Pal; function onRevChanged() { if (Theme.base === "matugen") tt.apply(); } }

    FileView { id: palette; path: Quickshell.env("HOME") + "/.local/state/quickshell/palette.json"; printErrors: false }
    // Rollen wie in der Island (Matugen/Clean schon in Wallpaper-Farben umgerechnet), dazu die Schriften
    function writePalette() {
        const c = IT.T[Theme.current] || IT.T[Theme.base];
        if (!c) return;
        palette.setText(JSON.stringify({
            theme: Theme.current, base: Theme.base,
            colors: { bg: c.bg, surface: c.fl, surface2: c.fl2, text: c.tx, muted: c.tx2,
                      accent: c.solid, urgent: c.urgent, spectrum: c.viz },
            fonts: { ui: Theme.ui, weight: Theme.uiWeight, mono: Theme.mono, display: Theme.zier }
        }, null, 1) + "\n");
    }
    FileView { id: kittyCur; path: Quickshell.env("HOME") + "/.config/kitty/themes/" + Theme.base + ".conf"; blockLoading: true; printErrors: false }
    FileView { id: kittyLive; path: Quickshell.env("HOME") + "/.local/state/quickshell/kitty-matugen.conf"; printErrors: false }
    FileView { id: nvimPal; path: Quickshell.env("HOME") + "/.config/nvim/palette.lua"; printErrors: false }
    FileView { id: nvimInit; path: Quickshell.env("HOME") + "/.config/nvim/init.lua"; blockLoading: true; printErrors: false }
    // Neovim (nvim/lua/ash/farben.lua liest palette.lua und faerbt offene Fenster sofort um)
    function writeNvim(term) {
        const k = {};
        for (const line of term.split("\n")) { const m = /^(\w+)\s+(#[0-9a-fA-F]{6})/.exec(line); if (m) k[m[1]] = m[2]; }
        if (!k.background || !k.foreground || !nvimInit.loaded) return;   // ohne Neovim nichts schreiben
        const c = [];
        for (let i = 0; i < 16; i++) c.push('"' + (k["color" + i] || k.foreground) + '"');
        nvimPal.setText("-- Written by the shell (services/ThemeExport.qml) from the terminal theme - do not edit by hand\n"
            + "return {\n  bg = \"" + k.background + "\",\n  surface = \"" + (k.color0 || k.background) + "\",\n"
            + "  surfaceAlt = \"" + (k.color8 || k.background) + "\",\n  text = \"" + k.foreground + "\",\n"
            + "  textMuted = \"" + (k.color7 || k.foreground) + "\",\n  accent = \"" + (k.cursor || k.color4 || k.foreground) + "\",\n"
            + "  c = { " + c.join(", ") + " },\n}\n");
    }
    Component.onCompleted: apply()
}
