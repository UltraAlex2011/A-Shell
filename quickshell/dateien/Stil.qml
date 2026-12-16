pragma Singleton
import QtQuick
import Quickshell
import Quickshell.Io

// colors and shapes of the main shell (Theme.qml writes them to
// theme-colors.json). If the theme changes, the window follows immediately.
Singleton {
    id: stil

    property var c: ({})

    // hint of the button under the mouse, shown by the status bar
    property string hinweis: ""

    readonly property color bg: c.bg || "#131313"
    readonly property color surface: c.surface || "#1d1d1d"
    readonly property color accent: c.accent || "#b69a53"
    readonly property color ink: c.text || "#ececec"
    readonly property color muted: c.textMuted || "#adadad"
    // glass exactly like the notch; without an export a semi-transparent surface
    readonly property color glass: c.glass || Qt.rgba(surface.r, surface.g, surface.b, 0.55)
    readonly property color line: c.line || Qt.rgba(accent.r, accent.g, accent.b, 0.35)
    readonly property int lineWidth: c.lineWidth || 1
    readonly property int radius: c.radius !== undefined ? c.radius : 14
    readonly property int innerRadius: Math.max(0, Math.round(radius * 0.6))
    readonly property bool pixel: !!c.pixel
    readonly property bool minimal: !!c.minimal
    readonly property string font: c.font || "Adwaita Sans"
    readonly property string mono: c.mono || "JetBrainsMono Nerd Font"
    readonly property string glyphs: "JetBrainsMono Nerd Font"

    // surfaces on the glass: dark wells and light veils
    readonly property color trough: Qt.rgba(0, 0, 0, minimal ? 0.35 : 0.22)
    readonly property color hover: Qt.rgba(1, 1, 1, 0.06)
    readonly property color sel: Qt.rgba(accent.r, accent.g, accent.b, 0.26)
    readonly property color selLine: Qt.rgba(accent.r, accent.g, accent.b, 0.7)
    // name of selected files: accent color, on a dark background slightly
    // brightened so it stays readable on the accent highlight
    readonly property color selText: accent.hslLightness < 0.62 ? Qt.lighter(accent, 1.35) : accent
    readonly property color faint: Qt.rgba(muted.r, muted.g, muted.b, 0.25)
    readonly property color hot: "#e08f8f"
    // opaque surface for menus and dialogs (readable above everything)
    readonly property color solid: Qt.rgba(bg.r, bg.g, bg.b, 0.96)

    function fs(px) {
        const v = px * (e["dateien.schrift"] || 1);
        // pixel font only sharp in whole steps of 8 (like Theme.fs)
        return pixel ? Math.max(8, Math.round(v / 8) * 8) : Math.round(v);
    }

    // the shell's settings (Settings > Files), read only
    property var e: ({})
    FileView {
        path: Quickshell.env("HOME") + "/.local/state/quickshell/settings.json"
        // blocking: the start folder must be known when opening
        blockLoading: true
        watchChanges: true
        printErrors: false
        onFileChanged: reload()
        onLoaded: { try { stil.e = JSON.parse(text()); } catch (err) {} }
    }

    FileView {
        path: Quickshell.env("HOME") + "/.local/state/quickshell/theme-colors.json"
        watchChanges: true
        onFileChanged: reload()
        onLoaded: {
            try { const d = JSON.parse(text()); stil.c = Object.assign({}, d, (d.bereiche || {})["dateien"] || {}); } catch (e) {}
        }
    }
}
