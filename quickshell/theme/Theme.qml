pragma Singleton
// Aktuelles Theme der Shell und die Schriften des Designs.
// Die 8 Themes kommen aus dem Design "A-Shell Dashboard Themes"; jedes
// Bauteil haelt seine eigenen Theme-Daten (z. B. island/IslandThemes.js),
// hier steht nur, welches gerade gilt. Gespeichert wird es in
// ~/.local/state/quickshell/theme, damit es einen Neustart uebersteht.
import Quickshell
import Quickshell.Io
import QtQuick

Singleton {
    id: theme

    readonly property var ids: ["tokyonight", "gruvbox", "nord", "minecraft", "catppuccin", "gothic", "nothing", "matugen", "clean"]
    property string current: "tokyonight"
    // Clean ist schlicht: Aufbau, Flaechen und Schriften von Matugen, aber eigene Farbregel (theme/pal.js:
    // schwarz, farbloses Grau, nur die Grundfarbe des Wallpapers als Akzent) und keine Effekte (Fx).
    // base nennt das Theme, dessen Dateien (Skins, Szenen, Shader, Wallpaper-Ordner) gelten.
    readonly property var bases: ({ clean: "matugen" })
    readonly property string base: bases[current] || current
    readonly property bool clean: current === "clean"

    function set(name) {
        if (ids.indexOf(name) < 0)
            return false;
        const from = current;
        current = name;
        store.setText(name + "\n");
        if (from !== name) switched(from, name);
        return true;
    }
    // Wechsel durch den Benutzer (nicht beim Laden des gespeicherten Themes)
    signal switched(string from, string to)

    // Matugen: Farben aus dem Wallpaper (theme/Pal.qml). Hier angebunden, damit Pal vor der ersten
    // Farb-Bindung steht - jede Bindung haengt sich so von Anfang an an neue Wallpaper-Farben.
    Binding { target: Pal; property: "on"; value: theme.base === "matugen" }
    Binding { target: Pal; property: "mode"; value: theme.clean ? "clean" : "matugen" }

    // Cursor des Designs (~/A-Shell/cursor, Xcursor-Themes A-Shell-<Name>)
    readonly property var cursorThemes: ({ tokyonight: "A-Shell-TokyoNight", gruvbox: "A-Shell-Gruvbox", nord: "A-Shell-Nord",
        minecraft: "A-Shell-Blockwelt", catppuccin: "A-Shell-Catppuccin", gothic: "A-Shell-Gothic", nothing: "A-Shell-Nothing", matugen: "A-Shell-Matugen" })
    readonly property int cursorSize: 24
    onCurrentChanged: applyCursor()
    function applyCursor() {
        const c = cursorThemes[current] || cursorThemes[base] || cursorThemes.tokyonight;
        cursorProc.command = ["sh", "-c", "hyprctl setcursor " + c + " " + cursorSize + " >/dev/null 2>&1; "
            + "command -v gsettings >/dev/null && gsettings set org.gnome.desktop.interface cursor-theme " + c
            + " && gsettings set org.gnome.desktop.interface cursor-size " + cursorSize + "; true"];
        cursorProc.running = true;
    }
    Process { id: cursorProc }

    FileView {
        id: store
        path: Quickshell.statePath("theme")
        blockLoading: true
        printErrors: false
        onLoaded: theme.load()
    }
    // Sofort beim Entstehen lesen (blockLoading): wer beim Start das Theme braucht (ThemeExport, WinFx),
    // bekommt das gespeicherte und nicht den Vorgabewert - sonst stand nach jedem Neustart Tokyo Night
    // in Terminal, Prompt, Schriften und Hyprland
    function load() {
        const t = store.text().trim();
        if (ids.indexOf(t) >= 0 && t !== current)
            current = t;
    }
    Component.onCompleted: { load(); applyCursor(); }

    // Schriften je Theme (theme/schriften.json): ui fuer die Oberflaeche, mono fuer Zahlen/Code, zier fuer
    // grosse Uhr und Titel. Die Design-Flaechen tragen die Namen fest (schriften/umstellen.py).
    readonly property var fonts: {
        try { return JSON.parse(fontTable.text()); } catch (e) { return {}; }
    }
    readonly property var fontSet: fonts[current] || fonts[base] || fonts.tokyonight || ({ ui: "sans-serif", gewicht: 500, mono: "monospace", zier: "sans-serif" })
    readonly property string ui: fontSet.ui
    readonly property int uiWeight: fontSet.gewicht || 500
    readonly property string mono: fontSet.mono
    readonly property string zier: fontSet.zier
    FileView { id: fontTable; path: Qt.resolvedUrl("schriften.json"); blockLoading: true; printErrors: false }

    // Schriften liegen im Repo (schriften/, OFL), damit sie auch ohne Internet und ohne Systempakete
    // immer da sind. Variable Schriften nur als feste Einzeldateien je Gewicht (schriften/instanzen.py).
    readonly property var fontFiles: [
        "SpaceMono-Regular.ttf", "SpaceMono-Bold.ttf",
        "ChakraPetch-Light.ttf", "ChakraPetch-Regular.ttf", "ChakraPetch-Medium.ttf", "ChakraPetch-SemiBold.ttf", "ChakraPetch-Bold.ttf",
        "IBMPlexMono-Regular.ttf", "IBMPlexMono-Medium.ttf", "IBMPlexMono-SemiBold.ttf", "IBMPlexMono-Bold.ttf",
        "CourierPrime-Regular.ttf", "CourierPrime-Bold.ttf", "Monocraft-Regular.ttf", "Monocraft-Bold.ttf",
        "statisch/JetBrainsMono-400.ttf", "statisch/JetBrainsMono-700.ttf",          // ASCII-Arts (kit/art)
        "statisch/Cinzel-400.ttf", "statisch/Cinzel-600.ttf", "statisch/Cinzel-700.ttf", "statisch/Cinzel-900.ttf",
        "statisch/Doto-400.ttf", "statisch/Doto-700.ttf", "statisch/Doto-900.ttf",
        "statisch/Orbitron-400.ttf", "statisch/Orbitron-500.ttf", "statisch/Orbitron-600.ttf",
        "statisch/Orbitron-700.ttf", "statisch/Orbitron-800.ttf", "statisch/Orbitron-900.ttf",
        "statisch/NotoSansJP-500.ttf",
        "statisch/FiraCode-400.ttf", "statisch/FiraCode-500.ttf", "statisch/FiraCode-600.ttf", "statisch/FiraCode-700.ttf",
        "statisch/Manrope-400.ttf", "statisch/Manrope-500.ttf", "statisch/Manrope-600.ttf", "statisch/Manrope-700.ttf", "statisch/Manrope-800.ttf",
        "statisch/SourceCodePro-400.ttf", "statisch/SourceCodePro-500.ttf", "statisch/SourceCodePro-600.ttf", "statisch/SourceCodePro-700.ttf",
        "statisch/PixelifySans-400.ttf", "statisch/PixelifySans-500.ttf", "statisch/PixelifySans-600.ttf", "statisch/PixelifySans-700.ttf",
        "statisch/Nunito-400.ttf", "statisch/Nunito-500.ttf", "statisch/Nunito-600.ttf", "statisch/Nunito-700.ttf", "statisch/Nunito-800.ttf",
        "statisch/VictorMono-400.ttf", "statisch/VictorMono-500.ttf", "statisch/VictorMono-600.ttf", "statisch/VictorMono-700.ttf",
        "statisch/CormorantGaramond-400.ttf", "statisch/CormorantGaramond-500.ttf", "statisch/CormorantGaramond-600.ttf", "statisch/CormorantGaramond-700.ttf",
        "statisch/SpaceGrotesk-400.ttf", "statisch/SpaceGrotesk-500.ttf", "statisch/SpaceGrotesk-600.ttf", "statisch/SpaceGrotesk-700.ttf",
        "statisch/GoogleSansFlex-400.ttf", "statisch/GoogleSansFlex-500.ttf", "statisch/GoogleSansFlex-600.ttf", "statisch/GoogleSansFlex-700.ttf",
        "statisch/GoogleSansCode-400.ttf", "statisch/GoogleSansCode-500.ttf", "statisch/GoogleSansCode-600.ttf", "statisch/GoogleSansCode-700.ttf"
    ]
    Instantiator {
        model: theme.fontFiles
        FontLoader {
            required property string modelData
            source: Qt.resolvedUrl("../schriften/" + modelData)
        }
    }
}
