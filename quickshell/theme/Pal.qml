pragma Singleton
// Matugen-Theme: Palette aus dem Wallpaper. Die Farben des Bildes liefert der ColorQuantizer der
// eingefrorenen Laufzeit (kein matugen, kein Python, kein Netz); theme/pal.js rechnet daraus die Rollen
// und jede Design-Farbe um. Das Ergebnis liegt in ~/.local/state/quickshell/matugen.json: Beim Start
// gilt sofort der letzte Stand, gerechnet wird nur bei neuem Bild. Der Quantizer ist nur geladen,
// solange er rechnet. Faellt etwas aus, bleibt der letzte gute Stand (oder die Grundpalette).
import Quickshell
import Quickshell.Io
import QtQuick
import "pal.js" as P

Singleton {
    id: pal
    property int rev: 0                  // neuer Stand: alle Farb-Bindungen rechnen nach
    property bool on: false              // Matugen oder Clean ist das aktuelle Theme (setzt Theme.qml)
    property string mode: "matugen"      // Farbregel (pal.js): "matugen" oder "clean"
    onModeChanged: { P.reset(); rev++; }
    property var roles: null

    readonly property string state: Quickshell.env("HOME") + "/.local/state/quickshell"
    readonly property string image: wallFile.text().trim()
    readonly property bool still: /\.(png|jpe?g|webp|bmp|gif|tiff?|avif|jxl)$/i.test(image)

    Component.onCompleted: {
        P.attach(pal);
        try {
            const c = JSON.parse(cacheFile.text() || "{}");
            // Aeltere Staende (ohne Hauptfarbe m) gelten sofort, werden aber neu gerechnet
            if (c.roles && c.v >= 1 && c.v <= 4) { apply(c.roles); done = c.v === 4 ? (c.image || "") : ""; }
        } catch (e) {}
    }
    function apply(r) { roles = r; P.set(r); rev++; }
    property string done: ""             // Bild, aus dem der aktuelle Stand stammt

    FileView { id: wallFile; path: pal.state + "/wallpaper"; watchChanges: true; onFileChanged: reload(); printErrors: false; blockLoading: true }
    FileView { id: cacheFile; path: pal.state + "/matugen.json"; blockLoading: true; printErrors: false }

    // Nur rechnen, wenn das Bild neu ist (ein Video behaelt den letzten Stand)
    readonly property bool needed: still && image !== "" && image !== done
    LazyLoader {
        active: pal.needed
        ColorQuantizer {
            source: "file://" + pal.image.split("/").map(encodeURIComponent).join("/")
            depth: 6                     // 64 Farben: jede steht fuer gleich viele Pixel (feiner = weniger gemittelt)
            rescaleSize: 128
            onColorsChanged: {
                if (!colors || colors.length === 0) return;
                const list = [];
                for (let i = 0; i < colors.length; i++) list.push([colors[i].r, colors[i].g, colors[i].b]);
                const r = P.roles(list);
                if (!r) return;
                const img = pal.image;
                pal.apply(r);
                pal.done = img;
                cacheFile.setText(JSON.stringify({ v: 4, image: img, roles: r }));
            }
        }
    }

    // Umrechnen fuer QML-Stellen ausserhalb der Design-Szenen: Farbtext rein, Farbtext raus
    function c(s) { rev; mode; return on ? P.str(s) : s; }
    function deep(o, m) { rev; mode; return P.deep(o, m); }
    // Theme-Liste (kit/skins/themes.json): der Matugen-Eintrag mit den Wallpaper-Farben
    function themeList(text) { rev; return P.themeList(text); }
}
