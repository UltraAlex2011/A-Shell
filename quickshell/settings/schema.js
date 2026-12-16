.pragma library
// Alle Einstellungen der A-Shell an einer Stelle: Bereich, Ablage, Art des Reglers, Grenzen und Vorgabe.
// Die Ablagen sind die Dateien, die die Bauteile selbst lesen (Settings.qml kennt sie); das Menue
// schreibt genau dort hinein, darum wirkt jede Aenderung sofort, ohne dass ein Bauteil davon weiss.
//   store   look fx layer winfx exhibit wall wallfx hypr prefs dateien | theme still
//   type    range (min max step unit, auto = Sonderwert mit autoLabel) | toggle | choice (opts [[wert, Name]]) | text
//   def     Wert, wenn die Datei den Schluessel nicht hat (= Vorgabe des lesenden Bauteils)
//   live    false: wirkt erst beim naechsten Oeffnen des Programms
//   tags    weitere Suchwoerter

const themeOpts = [["tokyonight", "Tokyo Night"], ["gruvbox", "Gruvbox"], ["nord", "Nord"], ["minecraft", "Minecraft"],
                   ["catppuccin", "Catppuccin"], ["gothic", "Gothic"], ["nothing", "Nothing"], ["matugen", "Matugen"], ["clean", "Clean"]];

var cats = [
    { id: "aussehen", name: "Aussehen", hint: "Material and light of the surfaces" },
    { id: "theme", tags: "farbe aussehen", name: "Theme & Effekte", hint: "The shell's world and how lively it is" },
    { id: "island", name: "Island & Lage", hint: "Where the island sits" },
    { id: "wallpaper", name: "Wallpaper", hint: "Picture, slideshow and picture effects" },
    { id: "fenster", name: "Window", hint: "Gaps, corners and effects of the windows" },
    { id: "eingabe", name: "Eingabe", hint: "Keyboard, mouse and scrolling" },
    { id: "dashboard", name: "Dashboard", hint: "Module layer of the middle" },
    { id: "schauwand", name: "Schauwand", hint: "The fixed view on its workspace" },
    { id: "mitteilungen", name: "Mitteilungen", hint: "What may get through" },
    { id: "dateien", name: "Dateien", hint: "The own file manager" },
    { id: "profile", name: "Profile", hint: "Save, load, reset" }
];

var entries = [
    // ---- Aussehen (theme/Look.qml)
    { id: "look.material", tags: "glas transparenz durchsichtig schwarz oled", cat: "aussehen", store: "look", key: "material", type: "choice", def: "schwarz",
      opts: [["schwarz", "Deckend"], ["glas", "Glas"]], name: "Material", hint: "Opaque black or glass that refracts what lies behind it" },
    { id: "look.tint", tags: "dark transparency", cat: "aussehen", store: "look", key: "tint", type: "range", min: 0, max: 1, step: 0.01, pct: true, def: 0.62,
      name: "Abdunklung", hint: "How dark the glass is – readability before see-through" },
    { id: "look.refraction", cat: "aussehen", store: "look", key: "refraction", type: "range", min: 0, max: 2, step: 0.05, def: 1.3,
      name: "Brechung", hint: "How strongly the glass edge bends the picture behind it" },
    { id: "look.frost", tags: "blur frost", cat: "aussehen", store: "look", key: "frost", type: "range", min: 0, max: 2, step: 0.05, def: 0.35,
      name: "Milchglas", hint: "Blur behind the glass" },
    { id: "look.dispersion", cat: "aussehen", store: "look", key: "dispersion", type: "range", min: 0, max: 2, step: 0.05, def: 1,
      name: "Farbsaum", hint: "Rainbow fringe of the refraction" },
    { id: "look.shine", cat: "aussehen", store: "look", key: "shine", type: "range", min: 0, max: 2, step: 0.05, def: 1,
      name: "Glanzlicht", hint: "Reflection at the glass edge" },
    { id: "look.pattern", cat: "aussehen", store: "look", key: "pattern", type: "range", min: 0, max: 2, step: 0.05, def: 0,
      name: "Theme-Muster", hint: "Strength of the theme shader in the glass" },
    { id: "look.shadow", cat: "aussehen", store: "look", key: "shadow", type: "range", min: 0, max: 2, step: 0.05, def: 0,
      name: "Schatten", hint: "Shadow below floating surfaces" },
    { id: "look.fade", cat: "aussehen", store: "look", key: "fade", type: "range", min: 0, max: 0.5, step: 0.01, pct: true, def: 0.1,
      name: "See-through at the bottom", hint: "Opaque surfaces get slightly transparent towards the bottom" },
    { id: "look.edge", tags: "rand linie border kontur", cat: "aussehen", store: "look", key: "edge", type: "range", min: 0, max: 1, step: 0.01, pct: true, def: -1,
      auto: -1, autoLabel: "Theme", name: "Haarlinie", hint: "Line around the island and surfaces – “Theme” takes the theme's default" },

    // ---- Theme & Effekte (theme/Theme.qml, theme/Fx.qml, winfx)
    { id: "theme", cat: "theme", store: "theme", type: "choice", def: "tokyonight", opts: themeOpts, wide: true,
      name: "Theme", hint: "Colors, fonts, motion and wallpaper folder" },
    { id: "fx.level", tags: "animation motion calm less motion", cat: "theme", store: "fx", key: "level", type: "choice", def: 2,
      opts: [[2, "Voll"], [1, "Ruhig"], [0, "Aus"]], name: "Effekte", hint: "Chaser lights, shimmer, shaders – “Off” leaves only soft crossfades (Clean is always off)" },
    { id: "winfx.open", cat: "theme", store: "winfx", key: "open", type: "toggle", def: true,
      name: "Effect on open", hint: "Short effect in the theme's style around new windows" },
    { id: "winfx.close", cat: "theme", store: "winfx", key: "close", type: "toggle", def: true,
      name: "Effect on close", hint: "Short effect when a window goes" },

    // ---- Island & Lage
    { id: "look.gap", tags: "notch float top edge", cat: "island", store: "look", key: "gap", type: "range", min: 0, max: 40, step: 1, unit: "px", def: 0,
      name: "Gap to the top", hint: "0 = docked like a notch, more = floating" },
    { id: "look.below", cat: "island", store: "look", key: "below", type: "range", min: 0, max: 60, step: 1, unit: "px", def: 24,
      name: "Window gap", hint: "Room between the island and the windows below" },

    // ---- Wallpaper (Wallpaper.qml)
    { id: "wall.mitTheme", cat: "wallpaper", store: "wall", key: "mitTheme", type: "toggle", def: true,
      name: "Changes with the theme", hint: "Every theme remembers its picture and brings it along" },
    { id: "wall.diashow", tags: "wechsel slideshow", cat: "wallpaper", store: "wall", key: "diashow", type: "range", min: 0, max: 120, step: 5, unit: "min", def: 0,
      auto: 0, autoLabel: "Aus", name: "Diashow", hint: "A different picture of the theme every so many minutes" },
    { id: "wallfx.fit", cat: "wallpaper", store: "wallfx", key: "fit", type: "choice", def: 0,
      opts: [[0, "Fill"], [1, "Einpassen"], [2, "Mitte"], [3, "Strecken"]], name: "Passung", hint: "Applies to the current picture" },
    { id: "wallfx.dim", cat: "wallpaper", store: "wallfx", key: "dim", type: "range", min: 0, max: 1, step: 0.01, pct: true, def: 0,
      name: "Abdunkeln", hint: "Applies to the current picture" },
    { id: "wallfx.blur", cat: "wallpaper", store: "wallfx", key: "blur", type: "range", min: 0, max: 1, step: 0.01, pct: true, def: 0,
      name: "Blur", hint: "Applies to the current picture" },
    { id: "wallfx.sat", cat: "wallpaper", store: "wallfx", key: "sat", type: "range", min: 0, max: 2, step: 0.01, pct: true, def: 1,
      name: "Saturation", hint: "Applies to the current picture" },
    { id: "wallfx.grain", cat: "wallpaper", store: "wallfx", key: "grain", type: "range", min: 0, max: 1, step: 0.01, pct: true, def: 0,
      name: "Grain", hint: "Applies to the current picture" },
    { id: "wallfx.vig", cat: "wallpaper", store: "wallfx", key: "vig", type: "range", min: 0, max: 1, step: 0.01, pct: true, def: 0,
      name: "Vignette", hint: "Applies to the current picture" },

    // ---- Fenster (hypr/settings.lua liest hypr.json)
    { id: "hypr.gaps_in", tags: "gap gaps", cat: "fenster", store: "hypr", key: "gaps_in", type: "range", min: 0, max: 30, step: 1, unit: "px", def: 5,
      name: "Gap between windows", hint: "Gap between neighboring windows" },
    { id: "hypr.gaps_out", tags: "gap gaps edge", cat: "fenster", store: "hypr", key: "gaps_out", type: "range", min: 0, max: 60, step: 1, unit: "px", def: 20,
      name: "Gap to the edge", hint: "Gap between windows and the screen edge" },
    { id: "hypr.rounding", tags: "rund rundung radius ecke", cat: "fenster", store: "hypr", key: "rounding", type: "range", min: 0, max: 30, step: 1, unit: "px", def: 10,
      name: "Ecken", hint: "Radius of the window corners" },
    { id: "hypr.rounding_power", tags: "rund rundung squircle", cat: "fenster", store: "hypr", key: "rounding_power", type: "range", min: 1, max: 10, step: 0.1, def: 2,
      name: "Eckenform", hint: "2 = circular arc, higher = soft transition like Apple's" },
    { id: "hypr.border_size", tags: "rand linie border", cat: "fenster", store: "hypr", key: "border_size", type: "range", min: 0, max: 6, step: 1, unit: "px", def: 0,
      name: "Rahmen", hint: "Thickness of the window border" },
    { id: "hypr.active_opacity", tags: "transparenz durchsichtig", cat: "fenster", store: "hypr", key: "active_opacity", type: "range", min: 0.5, max: 1, step: 0.01, pct: true, def: 1,
      name: "Active opacity", hint: "Opacity of the focused window" },
    { id: "hypr.inactive_opacity", tags: "transparenz durchsichtig", cat: "fenster", store: "hypr", key: "inactive_opacity", type: "range", min: 0.5, max: 1, step: 0.01, pct: true, def: 1,
      name: "Deckkraft inaktiv", hint: "Opacity of the other windows" },
    { id: "hypr.dim_inactive", tags: "dim focus", cat: "fenster", store: "hypr", key: "dim_inactive", type: "toggle", def: true,
      name: "Inaktive abdunkeln", hint: "The focus moves like a spotlight, strength per theme" },
    { id: "hypr.blur", tags: "blur soft", cat: "fenster", store: "hypr", key: "blur", type: "toggle", def: true,
      name: "Blur", hint: "Blur behind transparent windows" },
    { id: "hypr.blur_size", cat: "fenster", store: "hypr", key: "blur_size", type: "range", min: 1, max: 12, step: 1, def: 3,
      name: "Blur radius", hint: "Larger = softer" },
    { id: "hypr.blur_passes", cat: "fenster", store: "hypr", key: "blur_passes", type: "range", min: 1, max: 4, step: 1, def: 1,
      name: "Blur passes", hint: "More = smoother, costs more graphics power" },
    { id: "hypr.shadow", cat: "fenster", store: "hypr", key: "shadow", type: "toggle", def: false,
      name: "Fensterschatten", hint: "Shadow below windows" },
    { id: "hypr.animations", tags: "animation bewegung feder", cat: "fenster", store: "hypr", key: "animations", type: "toggle", def: true,
      name: "Fensteranimationen", hint: "Spring when opening, closing and switching workspaces" },

    // ---- Eingabe
    { id: "hypr.kb_layout", tags: "tastatur layout sprache qwertz", cat: "eingabe", store: "hypr", key: "kb_layout", type: "text", def: "de,us",
      name: "Tastaturbelegung", hint: "Codes separated by commas, e.g. de,us" },
    { id: "hypr.follow_mouse", tags: "fokus maus zeiger", cat: "eingabe", store: "hypr", key: "follow_mouse", type: "choice", def: 1,
      opts: [[0, "Klick"], [1, "Maus"], [2, "Zeiger frei"], [3, "Getrennt"]],
      name: "Fokus", hint: "Click: only clicking selects · Mouse: window under the pointer · Pointer free / Separate: keyboard stays" },
    { id: "hypr.sensitivity", tags: "maus tempo dpi beschleunigung", cat: "eingabe", store: "hypr", key: "sensitivity", type: "range", min: -1, max: 1, step: 0.05, def: 0,
      name: "Mausempfindlichkeit", hint: "0 = unchanged" },
    { id: "hypr.natural_scroll", tags: "touchpad richtung", cat: "eingabe", store: "hypr", key: "natural_scroll", type: "toggle", def: false,
      name: "Natural scrolling", hint: "Touchpad scrolls like a phone" },
    { id: "prefs.motion.scroll", cat: "eingabe", store: "prefs", key: "motion.scroll", type: "range", min: 0.5, max: 4, step: 0.1, unit: "×", def: 1.6,
      name: "Scrolltempo", hint: "Wie weit Listen pro Raddrehung laufen" },

    // ---- Dashboard (theme/Layer.qml)
    { id: "layer.on", cat: "dashboard", store: "layer", key: "on", type: "toggle", def: true,
      name: "Modul-Ebene", hint: "Moving modules behind the middle tiles" },
    { id: "layer.strength", cat: "dashboard", store: "layer", key: "strength", type: "range", min: 0, max: 1.5, step: 0.05, pct: true, def: 0.6,
      name: "Module strength", hint: "How clearly the modules can be seen" },
    { id: "layer.see", cat: "dashboard", store: "layer", key: "see", type: "range", min: 0, max: 0.9, step: 0.01, pct: true, def: 0.8,
      name: "Tile see-through", hint: "How much of the modules shines through the tiles" },
    // Detailansichten (kit/detail): Kachel mit Enter oder Klick oeffnen
    { id: "prefs.detail.click", tags: "mouse tile open details", cat: "dashboard", store: "prefs", key: "detail.click", type: "toggle", def: true,
      name: "Click opens details", hint: "A click on a tile opens its detail view (Enter always works)" },
    { id: "prefs.detail.speed", tags: "animation tempo details", cat: "dashboard", store: "prefs", key: "detail.speed", type: "range", min: 0.5, max: 2, step: 0.1, unit: "×", def: 1,
      name: "Detail view speed", hint: "How fast frame and content are built up and torn down" },
    { id: "prefs.detail.calm", tags: "animation bewegung ruhig barrierefrei details", cat: "dashboard", store: "prefs", key: "detail.calm", type: "toggle", def: false,
      name: "Details without motion", hint: "Detail views only fade in and out, nothing flies or runs" },
    { id: "prefs.detail.dim", tags: "abdunklung hintergrund details", cat: "dashboard", store: "prefs", key: "detail.dim", type: "range", min: 0.3, max: 1, step: 0.02, pct: true, def: 0.86,
      name: "Dimming behind details", hint: "How much the dashboard recedes behind an open detail view" },
    { id: "prefs.detail.tick", tags: "messung takt aktualisierung details", cat: "dashboard", store: "prefs", key: "detail.tick", type: "range", min: 0.5, max: 4, step: 0.25, unit: "×", def: 1,
      name: "Detail measuring rate", hint: "Larger = measure less often and less computing time" },

    // ---- Schauwand (exhibit/Exhibit.qml)
    { id: "exhibit.workspace", cat: "schauwand", store: "exhibit", key: "workspace", type: "range", min: 1, max: 10, step: 1, def: 2,
      name: "Workspace", hint: "No windows are created on this workspace" },
    { id: "exhibit.city", tags: "wetter stadt", cat: "schauwand", store: "exhibit", key: "city", type: "text", def: "",
      name: "Location for the weather", hint: "Empty = no weather" },
    { id: "exhibit.gray", cat: "schauwand", store: "exhibit", key: "gray", type: "toggle", def: true,
      name: "Graustufen", hint: "Wallpaper and covers in black and white" },
    { id: "exhibit.dim", cat: "schauwand", store: "exhibit", key: "dim", type: "range", min: 0, max: 0.8, step: 0.01, pct: true, def: 0.12,
      name: "Wallpaper abdunkeln", hint: "Behind the fields" },
    { id: "exhibit.opacity", cat: "schauwand", store: "exhibit", key: "opacity", type: "range", min: 0.3, max: 1, step: 0.01, pct: true, def: 0.95,
      name: "Field opacity", hint: "How dense the fields are" },
    { id: "exhibit.textSize", cat: "schauwand", store: "exhibit", key: "textSize", type: "range", min: 12, max: 26, step: 0.5, unit: "px", def: 15,
      name: "Font size", hint: "Line height of the text" },
    { id: "exhibit.interval", cat: "schauwand", store: "exhibit", key: "interval", type: "range", min: 500, max: 10000, step: 250, unit: "ms", def: 2000,
      name: "Measuring rate", hint: "How often CPU, memory and co. are read again" },
    { id: "exhibit.fps", cat: "schauwand", store: "exhibit", key: "fps", type: "range", min: 20, max: 120, step: 5, unit: "fps", def: 60,
      name: "Spectrum frame rate", hint: "Weniger spart Rechenzeit" },
    { id: "exhibit.motion", cat: "schauwand", store: "exhibit", key: "motion", type: "toggle", def: true,
      name: "Bewegung", hint: "Values glide springily – off: they jump, only crossfade" },
    { id: "exhibit.style", cat: "schauwand", store: "exhibit", key: "style", type: "choice", def: "", wide: true,
      opts: [["", "Aktuelles Theme"]].concat(themeOpts.slice(0, 8)), name: "Frame style", hint: "Frames and bars of a fixed theme" },
    { id: "exhibit.glow", cat: "schauwand", store: "exhibit", key: "glow", type: "range", min: 0, max: 2, step: 0.05, pct: true, def: 1,
      name: "Schein", hint: "Glow on frames and bars" },

    // ---- Mitteilungen
    { id: "still", tags: "dnd ruhe benachrichtigung meldung", cat: "mitteilungen", store: "still", type: "toggle", def: false,
      name: "Do not disturb", hint: "Only messages from the shell itself get through" },

    // ---- Dateien (dateien/: settings.json und dateien.json)
    { id: "prefs.dateien.schrift", cat: "dateien", store: "prefs", key: "dateien.schrift", type: "range", min: 0.8, max: 1.6, step: 0.05, pct: true, def: 1,
      name: "Font size", hint: "Size of all text in the file manager" },
    { id: "prefs.dateien.start", cat: "dateien", store: "prefs", key: "dateien.start", type: "text", def: "",
      name: "Startordner", hint: "Empty = home folder", live: false },
    { id: "dateien.modus", cat: "dateien", store: "dateien", key: "modus", type: "choice", def: "liste",
      opts: [["liste", "List"], ["raster", "Raster"]], name: "Ansicht", hint: "Takes effect the next time it opens", live: false },
    { id: "dateien.sortierung", cat: "dateien", store: "dateien", key: "sortierung", type: "choice", def: "name",
      opts: [["name", "Name"], ["datum", "Datum"], ["groesse", "Size"], ["typ", "Typ"]], name: "Sortierung", hint: "Takes effect the next time it opens", live: false },
    { id: "dateien.absteigend", cat: "dateien", store: "dateien", key: "absteigend", type: "toggle", def: false,
      name: "Absteigend", hint: "Takes effect the next time it opens", live: false },
    { id: "dateien.versteckt", cat: "dateien", store: "dateien", key: "versteckt", type: "toggle", def: false,
      name: "Hidden files", hint: "Takes effect the next time it opens", live: false },
    { id: "dateien.vorschau", cat: "dateien", store: "dateien", key: "vorschau", type: "toggle", def: true,
      name: "Vorschau", hint: "Takes effect the next time it opens", live: false },
    { id: "dateien.zoom", cat: "dateien", store: "dateien", key: "zoom", type: "range", min: 0.5, max: 2, step: 0.05, pct: true, def: 1,
      name: "Zoom", hint: "Takes effect the next time it opens", live: false }
];

function inCat(cat) { return entries.filter(e => e.cat === cat); }

// Suche, Gross-/Kleinschreibung egal
function search(q) {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    const catName = {};
    for (const c of cats) catName[c.id] = c.name.toLowerCase();
    // Jedes Wort muss vorkommen (Name, Hinweis, Bereich, Suchwoerter oder interner Name wie "gaps")
    const words = t.split(/\s+/);
    return entries.filter(e => {
        const hay = (e.name + " " + e.hint + " " + catName[e.cat] + " " + (e.tags || "") + " " + e.id).toLowerCase();
        return words.every(w => hay.indexOf(w) >= 0);
    });
}

function catOf(id) { for (const c of cats) if (c.id === id) return c; return cats[0]; }
