// A-Shell: Wallpaper, Dynamic Island, Dashboard, Theme- und Wallpaper-Wechsler (nativ aus dem Design),
// Programmstarter und Power-Menue.
// Hyprland ruft die Menues ueber scripts/ipc.sh auf (SUPER+SHIFT+SPACE,
// SUPER+SHIFT+P, SUPER+SHIFT+W, SUPER+SHIFT+E Einstellungen), gestartet wird die Shell von scripts/start.sh.
import Quickshell
import Quickshell.Io
import Quickshell.Services.Notifications
import QtQuick
import qs.island
import qs.dashboard
import qs.theme
import qs.design
import qs.services
import qs.settings
import "kit" as Kit
import "winfx" as WinFxLayer
import "exhibit" as ExhibitLayer

ShellRoot {
    id: shell

    // Immer nur ein Menue offen

    // Mitteilungen: die Shell belegt den Dienst (sonst springt dunst ein);
    // die letzte Meldung zeigt die Island im Panel "Mitteilung".
    // "Nicht stoeren" (Dashboard-Schalter STILL, scripts/system.sh still): nur Meldungen der Shell selbst kommen durch
    NotificationServer {
        imageSupported: true
        onNotification: n => { if (!still.on || n.appName === "A-Shell") island.lastNotif = { summary: n.summary, body: n.body, image: n.image }; }
    }
    FileView {
        id: still
        readonly property bool on: text().trim() === "1"
        path: (Quickshell.env("XDG_STATE_HOME") || Quickshell.env("HOME") + "/.local/state") + "/a-shell/still"
        watchChanges: true
        printErrors: false
        onFileChanged: reload()
    }

    Island { id: island }
    Dashboard { id: dashboard; island: island; onLockRequested: lockscreen.lock() }

    Wallpaper { id: wallpaper }
    // Schauwand: Workspace 2 als feste Ansicht ohne Fenster (exhibit/)
    ExhibitLayer.Exhibit { wallpaper: wallpaper }
    // Effekte zu Fenster-Oeffnen/-Schliessen/-Wechsel je Theme
    WinFxLayer.WinFx {}
    // Theme fuer Terminal (kitty, Prompt, afetch-Motiv) und Hyprland nach aussen geben
    ThemeExport {}
    LockScreen { id: lockscreen; wallpaper: wallpaper }
    Kit.LauncherPanel { id: launcher; island: island }
    Kit.PowerPanel { id: power; island: island }
    // Theme- und Wallpaper-Wechsler aus dem Design (nativ, ziehen aus der Island auf)
    Kit.ThemeStrip { id: themes; island: island }
    Kit.WallStrip { id: walls; island: island; wallpaper: wallpaper }
    // Einstellungen: alles an einer Stelle, Profile auf GitHub (settings/, kit/SettingsPanel.qml)
    Kit.SettingsPanel { id: settingsPanel; island: island }
    Binding { target: Settings; property: "wallpaper"; value: wallpaper }

    IpcHandler {
        target: "launcher"
        function toggle(): void { launcher.toggle(); }
        // Launcher mit Suchtext oeffnen (z. B. "15 % von 80", "10 km in mi", "> htop")
        function search(q: string): void { launcher.suchen(q); }
    }

    IpcHandler {
        target: "session"
        function toggle(): void { power.toggle(); }
    }

    IpcHandler {
        target: "wallpaper"
        function toggle(): void { walls.toggle(); }
        // Wallpaper-Wechsler direkt in einer Ansicht der Vorschau oeffnen (0 Schreibtisch ... 5 Island)
        function view(n: int): void { walls.view = Math.max(0, Math.min(5, n)); if (!walls.open) walls.show(); }
    }

    IpcHandler {
        target: "island"
        function cycle(): void { island.cycle(); }
        function show(mode: string): void { island.setMode(mode); }
        function toggle(mode: string): void { island.toggle(mode); }
    }

    IpcHandler {
        target: "lock"
        function lock(): void { lockscreen.lock(); }
        function unlock(): void { lockscreen.unlock(); }
    }
    IpcHandler {
        target: "settings"
        function toggle(): void { settingsPanel.toggle(); }
        // Bereich direkt oeffnen (0 Aussehen ... 10 Profile)
        function view(n: int): void { settingsPanel.cat = Math.max(0, Math.min(10, n)); if (!settingsPanel.open) settingsPanel.show(); }
        // Ganzer Stand als JSON (Pflege von settings/standard.json)
        function search(q: string): void { settingsPanel.find(q); }
        function snapshot(): string { return Settings.standardText(); }
        function reset(): bool { return settingsPanel.resetAll(); }
        function save(name: string): void { Settings.save(name); }
        // Einzelne Einstellung (ids: settings/schema.js), z. B. set hypr.gaps_in 10
        function set(id: string, value: string): bool { return Settings.setById(id, value); }
        function get(id: string): string { return Settings.getById(id); }
    }
    IpcHandler {
        target: "dashboard"
        function toggle(): void { dashboard.toggle(); }
        function detail(k: string): void { dashboard.detail(k); }
        function closeDetail(): bool { return dashboard.closeDetail(); }
    }

    // Material und Lage der Flaechen (theme/Look.qml): gap, material, tint, refraction, frost, dispersion, shadow
    IpcHandler {
        target: "look"
        function set(key: string, value: string): bool { return Look.set(key, value); }
        function get(key: string): string { return String(Look.opt[key]); }
    }

    IpcHandler {
        target: "theme"
        function toggle(): void { themes.toggle(); }
        // Theme-Wechsler direkt in einer Ansicht oeffnen (0 Uebersicht ... 5 Schrift) / ein Theme ansehen
        function view(n: int): void { themes.view = Math.max(0, Math.min(5, n)); if (!themes.open) themes.show(); }
        function pick(id: string): void { const i = themes.list.findIndex(t => t.id === id); if (i >= 0) themes.sel = i; }
        function set(name: string): bool { return Theme.set(name); }
        function get(): string { return Theme.current; }
    }
}
