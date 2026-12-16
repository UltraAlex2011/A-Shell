.pragma library
.import "../theme/pal.js" as Pal
// Island data of the themes. Since 12-04 the island has ONE clear shape for all themes (after Caelestia):
// calm surface with soft ears towards the screen edge, workspaces as pills, visualizer with round heads.
// Per theme only colors and font differ (font/fw from theme/schriften.json, schriften/umstellen.py).

// colors per theme: bg surface, solid accent, tx/tx2 text, ndim/nact numbers, fl/fl2 layers, viz visualizer
const T = {
    tokyonight: { bg: "#07080f", font: "Chakra Petch", fw: 500, solid: "#7dcfff", urgent: "#ff007c",
        tx: "#c0caf5", tx2: "#9aa5ce", ndim: "#9aa5ce", nact: "#7dcfff", fl: "#16161e", fl2: "#292e42",
        viz: ["#7dcfff", "#7aa2f7", "#7aa2f7", "#9d7cd8", "#bb9af7", "#c779d0", "#ff007c"] },
    gruvbox: { bg: "#151210", font: "IBM Plex Mono", fw: 500, solid: "#fabd2f", urgent: "#fb4934",
        tx: "#ebdbb2", tx2: "#a89984", ndim: "#a89984", nact: "#fabd2f", fl: "#1d2021", fl2: "#3c3836",
        viz: ["#fe8019", "#fabd2f", "#b8bb26", "#83a598", "#d3869b"] },
    nord: { bg: "#242933", font: "Manrope", fw: 500, solid: "#88c0d0", urgent: "#bf616a",
        tx: "#eceff4", tx2: "#9aa6b8", ndim: "#9aa6b8", nact: "#88c0d0", fl: "#2e3440", fl2: "#3b4252",
        viz: ["#8fbcbb", "#88c0d0", "#81a1c1", "#5e81ac", "#81a1c1", "#88c0d0", "#8fbcbb"] },
    minecraft: { bg: "#101b17", font: "Pixelify Sans", fw: 500, solid: "#6abe30", urgent: "#ff5555",
        tx: "#ffffff", tx2: "#c6c6c6", ndim: "#c6c6c6", nact: "#ffffff", fl: "#1e1e1e", fl2: "#3a3a3a",
        viz: ["#6abe30", "#5d9b3a", "#fcdb4a", "#6abe30", "#4aedd9", "#5d9b3a", "#6abe30"] },
    catppuccin: { bg: "#11111b", font: "Nunito", fw: 600, solid: "#cba6f7", urgent: "#f38ba8",
        tx: "#cdd6f4", tx2: "#a6adc8", ndim: "#a6adc8", nact: "#cba6f7", fl: "#1e1e2e", fl2: "#313244",
        viz: ["#f5c2e7", "#fab387", "#f9e2af", "#a6e3a1", "#89dceb", "#89b4fa", "#cba6f7"] },
    gothic: { bg: "#120b09", font: "Cormorant Garamond", fw: 600, solid: "#c9ced6", urgent: "#d7263d",
        tx: "#e6e9ee", tx2: "#8a8f98", ndim: "#8a8f98", nact: "#e6e9ee", fl: "#0b0809", fl2: "#24262a",
        viz: ["#8a8f98", "#c9ced6", "#c9ced6", "#d7263d", "#c9ced6", "#c9ced6", "#8a8f98"] },
    nothing: { bg: "#0a0a0a", font: "Space Grotesk", fw: 500, solid: "#ffffff", urgent: "#d71921",
        tx: "#ffffff", tx2: "#9a9a9a", ndim: "#9a9a9a", nact: "#ffffff", fl: "#141414", fl2: "#262626",
        viz: ["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff"] },
    matugen: { bg: "#0f0d13", font: "Google Sans Flex", fw: 500, solid: "#d0bcff", urgent: "#f2b8b5",
        tx: "#e6e0e9", tx2: "#cac4d0", ndim: "#cac4d0", nact: "#d0bcff", fl: "#211f26", fl2: "#36343b",
        viz: ["#d0bcff", "#efb8c8", "#d0bcff", "#ccc2dc", "#efb8c8", "#d0bcff", "#efb8c8"] }
};

// The shared shape: dimensions of the header, workspaces (pills), visualizer, clock
const FORM = {
    sq: 0, vw: 4, vk: "round", vslow: 1.2, cw: 54,
    ws: { kind: "pill", sw: 8, sh: 8, aw: 22, ah: 8, gap: 6, pre: 0, mp: 0, mh: 8, mk: "pill" }
};
const EAR_R = 22;                     // radius of the ears (kit/Pane.qml)
const FILL = {}, MARK = {}, BANDS = {}, EAR = {};
for (const id in T) {
    const c = T[id];
    Object.assign(c, FORM, { ring: [[2, c.solid]], clk: { size: 15, color: c.tx, ls: 0.5 } });
    FILL[id] = [[c.solid, 0, 1]];                         // placeholder for cover/avatar
    MARK[id] = { fill: c.solid, r: FORM.ws.mh / 2 };      // aktiver Workspace: Pille im Akzent
    BANDS[id] = [];                                       // no borders anymore
    EAR[id] = { w: EAR_R, p: [] };                        // the surface draws the ears itself
}

// Clean: the same entries as Matugen, but with the Clean color rule (black + main color of the picture).
// There the island's accent (active workspace, ring, visualizer) is the secondary color = wallpaper color,
// the primary accent would be white in Clean.
for (const tb of [FILL, T, MARK, BANDS, EAR]) tb.clean = JSON.parse(JSON.stringify(tb.matugen).replace(/#d0bcff/g, "#ccc2dc"));
// Matugen/Clean: colors follow the wallpaper (theme/pal.js) - reading returns the converted version
for (const tb of [FILL, T, MARK]) { Pal.live(tb, "matugen", "matugen"); Pal.live(tb, "clean", "clean"); }

// look of a workspace slot: occupied = filled layer, empty = fine ring, urgent = warning color
function slot(id, w, act) {
    const c = T[id], urg = w.urgent && !act;
    return { bg: urg ? c.urgent : (w.occ ? c.fl2 : "transparent"), r: FORM.ws.sh / 2,
             inset: w.occ || urg ? 0 : 1.5, insetC: c.fl2, pulse: urg };
}
