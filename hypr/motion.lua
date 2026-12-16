-- Window motion per theme: opening, closing, moving and workspace change get per theme
-- their own springs and styles. On a theme change the shell calls `hyprctl eval 'ashell_motion("<theme>")'`;
-- at startup the config takes the theme from ~/.local/state/quickshell/theme.
-- Springs: mass/stiffness/dampening (critically damped at dampening = 2*sqrt(stiffness*mass)).
-- Closing is always faster than opening; workspaces stay fast (user: "momentum, but really fast").

local P = {
    -- Neon: crisp pop-in with little rebound, workspaces glide with a fade
    tokyonight = { open = "popin 68%",  inS = { 400, 26 }, close = "popin 82%", outSpeed = 3.2,
                   moveS = { 380, 30 }, ws = "slidefade 22%", wsS = { 420, 29 },
                   dim = 0.14 },
    -- Retro: windows slide in from below like a drawer
    gruvbox    = { open = "slide bottom", inS = { 300, 27 }, close = "slide bottom", outSpeed = 3.6,
                   moveS = { 300, 30 }, ws = "slide", wsS = { 420, 30 },
                   dim = 0.12 },
    -- Frost: calm, almost without overshoot, workspaces vertical like falling snow
    nord       = { open = "popin 90%",  inS = { 240, 30 }, close = "popin 94%", outSpeed = 2.6,
                   moveS = { 260, 32 }, ws = "slidefadevert 14%", wsS = { 380, 36 },
                   dim = 0.10 },
    -- Blocks: hard and springy, like a placed block
    minecraft  = { open = "popin 45%",  inS = { 560, 22 }, close = "popin 55%", outSpeed = 4.0,
                   moveS = { 620, 34 }, ws = "slidevert", wsS = { 460, 30 },
                   dim = 0.16 },
    -- Pastel: soft and playful, visible rebound
    catppuccin = { open = "popin 72%",  inS = { 320, 17 }, close = "popin 86%", outSpeed = 3.0,
                   moveS = { 320, 22 }, ws = "slide", wsS = { 400, 24 },
                   dim = 0.10 },
    -- Gothic: windows unfold from a line (gnomed), solemn and lofty
    gothic     = { open = "gnomed",     inS = { 220, 26 }, close = "gnomed",    outSpeed = 2.8,
                   moveS = { 240, 30 }, ws = "slidefade 10%", wsS = { 380, 34 },
                   dim = 0.20 },
    -- Nothing: precise, no overshoot, barely any travel
    nothing    = { open = "popin 94%",  inS = { 460, 43 }, close = "popin 97%", outSpeed = 4.2,
                   moveS = { 500, 45 }, ws = "slidefade 6%", wsS = { 520, 46 },
                   dim = 0.22 },
    -- Material: expressive spring (M3 "expressive"), workspaces slide fully
    matugen    = { open = "popin 78%",  inS = { 360, 21 }, close = "popin 88%", outSpeed = 3.4,
                   moveS = { 380, 26 }, ws = "slide", wsS = { 440, 28 },
                   dim = 0.12 },
}

-- Shell layers that change with the workspace (exhibit wall) glide with the same spring.
-- hyprctl names springs only by name, so style and values are kept here ready for the shell.
local function publish_ws_motion(m)
    local dir = (os.getenv("XDG_STATE_HOME") or ((os.getenv("HOME") or "") .. "/.local/state")) .. "/quickshell"
    local f = io.open(dir .. "/ws-motion.json", "w")
    if not f then return end
    f:write(string.format('{ "style": "%s", "stiffness": %d, "damping": %d, "mass": 1 }\n', m.ws, m.wsS[1], m.wsS[2]))
    f:close()
end

function ashell_motion(theme)
    local m = P[theme] or P.tokyonight
    hl.curve("ashIn",   { type = "spring", mass = 1, stiffness = m.inS[1],   dampening = m.inS[2] })
    hl.curve("ashMove", { type = "spring", mass = 1, stiffness = m.moveS[1], dampening = m.moveS[2] })
    hl.curve("ashOut",  { type = "bezier", points = { {0.23, 1}, {0.32, 1} } })
    hl.curve("ashWs",   { type = "spring", mass = 1, stiffness = m.wsS[1],   dampening = m.wsS[2] })
    hl.animation({ leaf = "windowsIn",     enabled = true, speed = 1, spring = "ashIn",   style = m.open })
    hl.animation({ leaf = "windowsMove",   enabled = true, speed = 1, spring = "ashMove" })
    hl.animation({ leaf = "windowsOut",    enabled = true, speed = m.outSpeed, bezier = "ashOut", style = m.close })
    hl.animation({ leaf = "workspaces",    enabled = true, speed = 1, spring = "ashWs",   style = m.ws })
    hl.animation({ leaf = "workspacesIn",  enabled = true, speed = 1, spring = "ashWs",   style = m.ws })
    hl.animation({ leaf = "workspacesOut", enabled = true, speed = 1, spring = "ashWs",   style = m.ws })
    hl.animation({ leaf = "specialWorkspace", enabled = true, speed = 1, spring = "ashIn", style = "slidevert" })
    -- Window change: the focus moves like a spotlight - inactive windows dim softly
    hl.config({ decoration = { dim_inactive = true, dim_strength = m.dim } })
    hl.animation({ leaf = "fadeDim",    enabled = true, speed = 3.2, bezier = "ashOut" })
    hl.animation({ leaf = "fadeSwitch", enabled = true, speed = 3.2, bezier = "ashOut" })
    publish_ws_motion(m)
    -- Own values from the settings menu also apply after a theme change (settings.lua)
    if ashell_settings then ashell_settings() end
end

local function current_theme()
    local f = io.open((os.getenv("HOME") or "") .. "/.local/state/quickshell/theme", "r")
    if not f then return "tokyonight" end
    local t = (f:read("*l") or ""):gsub("%s+", "")
    f:close()
    return P[t] and t or "tokyonight"
end

ashell_motion(current_theme())
