-- Hyprland: based on Hyprland's template, plus screens,
-- Keyboard, the shell's menus and the file manager (~/.config/quickshell).

------------------
---- MONITORS ----
------------------

-- Every unknown screen: highest refresh rate, added on the right
hl.monitor({ output = "",     mode = "highrr",        position = "auto",     scale = "1" })
hl.monitor({ output = "DP-3", mode = "2560x1440@165", position = "0x0",      scale = "1" })
hl.monitor({ output = "DP-2", mode = "1920x1200@60",  position = "2560x120", scale = "1" })


-------------------
---- AUTOSTART ----
-------------------

local HOME = os.getenv("HOME")
local SKRIPTE = HOME .. "/.config/quickshell/scripts/"

hl.on("hyprland.start", function ()
  hl.exec_cmd("systemctl --user start hyprpolkitagent")
  -- Shell: wallpaper, launcher, power menu; restarts after a crash
  hl.exec_cmd(SKRIPTE .. "start.sh")
  -- Games (Wine/Proton, X11) start on the main monitor
  hl.exec_cmd(HOME .. "/A-Shell/system/hauptmonitor/start.sh DP-3")
  -- Proton games without Wine's white replacement tray at the top left
  hl.exec_cmd(HOME .. "/A-Shell/system/spiele/ohne-tray.sh")
  -- RAM im Leerlauf einmal pro Start messen (Budget 1 GB fuers ganze System)
  hl.exec_cmd(HOME .. "/A-Shell/system/leerlauf/messen.sh")
end)


-------------------------------
---- ENVIRONMENT VARIABLES ----
-------------------------------

-- Cursors of the design (~/A-Shell/cursor); the shell sets the matching theme
-- via hyprctl setcursor on start and on every theme change
hl.env("XCURSOR_THEME", "A-Shell-TokyoNight")
hl.env("XCURSOR_SIZE", "24")
hl.env("HYPRCURSOR_SIZE", "24")

-- Own launchers (~/.local/bin: tresor, turbo, afetch) also for programs
-- from the launcher
local pfad = os.getenv("PATH") or "/usr/local/bin:/usr/bin"
if not (":" .. pfad .. ":"):find(":" .. HOME .. "/.local/bin:", 1, true) then
  hl.env("PATH", HOME .. "/.local/bin:" .. pfad)
end

-- Dark: Qt reads the GTK settings too, GTK_THEME for programs
-- that do not ask the portal
hl.env("QT_QPA_PLATFORMTHEME", "gtk3")
hl.env("GTK_THEME", "Adwaita:dark")


-----------------------
---- LOOK AND FEEL ----
-----------------------

hl.config({
    general = {
        gaps_in     = 5,
        gaps_out    = 20,
        -- No border and no shadow: windows are separated by gaps and dimming.
        border_size = 0,
        resize_on_border = false,
        allow_tearing    = false,
        layout           = "dwindle",
    },

    decoration = {
        rounding       = 10,
        rounding_power = 2,
        active_opacity   = 1.0,
        inactive_opacity = 1.0,
        shadow = { enabled = false },
        blur = {
            enabled  = true,
            size     = 3,
            passes   = 1,
            vibrancy = 0.1696,
        },
    },

    animations = {
        enabled = true,
    },
})

hl.curve("easeOutQuint",   { type = "bezier", points = { {0.23, 1},    {0.32, 1}    } })
hl.curve("easeInOutCubic", { type = "bezier", points = { {0.65, 0.05}, {0.36, 1}    } })
hl.curve("linear",         { type = "bezier", points = { {0, 0},       {1, 1}       } })
hl.curve("almostLinear",   { type = "bezier", points = { {0.5, 0.5},   {0.75, 1}    } })
hl.curve("quick",          { type = "bezier", points = { {0.15, 0},    {0.1, 1}     } })

hl.animation({ leaf = "global",        enabled = true, speed = 10,   bezier = "default" })
hl.animation({ leaf = "windows",       enabled = true, speed = 4.79, bezier = "easeOutQuint" })
hl.animation({ leaf = "windowsIn",     enabled = true, speed = 4.1,  bezier = "easeOutQuint", style = "popin 87%" })
hl.animation({ leaf = "windowsOut",    enabled = true, speed = 1.49, bezier = "linear",       style = "popin 87%" })
hl.animation({ leaf = "fadeIn",        enabled = true, speed = 1.73, bezier = "almostLinear" })
hl.animation({ leaf = "fadeOut",       enabled = true, speed = 1.46, bezier = "almostLinear" })
hl.animation({ leaf = "fade",          enabled = true, speed = 3.03, bezier = "quick" })
hl.animation({ leaf = "layers",        enabled = true, speed = 3.81, bezier = "easeOutQuint" })
hl.animation({ leaf = "layersIn",      enabled = true, speed = 4,    bezier = "easeOutQuint", style = "fade" })
hl.animation({ leaf = "layersOut",     enabled = true, speed = 1.5,  bezier = "linear",       style = "fade" })
hl.animation({ leaf = "fadeLayersIn",  enabled = true, speed = 1.79, bezier = "almostLinear" })
hl.animation({ leaf = "fadeLayersOut", enabled = true, speed = 1.39, bezier = "almostLinear" })
-- Workspace change: slides in the direction of the change and springs back minimally.
-- Spring instead of bezier (Hyprland 0.55+): very stiff (there after ~150 ms), damping
-- just below critical (overshoot ~5 %)
hl.curve("wsFeder", { type = "spring", mass = 1, stiffness = 420, dampening = 29 })
hl.animation({ leaf = "workspaces",    enabled = true, speed = 1, spring = "wsFeder", style = "slide" })
hl.animation({ leaf = "workspacesIn",  enabled = true, speed = 1, spring = "wsFeder", style = "slide" })
hl.animation({ leaf = "workspacesOut", enabled = true, speed = 1, spring = "wsFeder", style = "slide" })
hl.animation({ leaf = "zoomFactor",    enabled = true, speed = 7,    bezier = "quick" })
-- Open/close/move/workspaces per theme (motion.lua; the shell switches on a theme change).
-- If the file is missing, the values above stay.
pcall(require, "motion")
-- Values from the shell's settings menu (hypr.json) on top of everything before
pcall(require, "settings")

-- Exhibit wall (quickshell/exhibit): no windows are created on its workspace (exhibit.lua).
pcall(require, "exhibit")
-- The shell's effect layer for window open/close/switch: appears without its own layer animation
hl.layer_rule({ match = { namespace = "a-shell-winfx" }, no_anim = true })
-- Exhibit wall: moves by itself like a workspace (quickshell/exhibit), without layer fade-in on top
hl.layer_rule({ match = { namespace = "a-shell:exhibit" }, no_anim = true })

hl.config({
    dwindle = { preserve_split = true },
    master  = { new_status = "master" },
    misc = {
        -- The shell draws the wallpaper; black below it
        force_default_wallpaper = 0,
        disable_hyprland_logo   = true,
    },
})


---------------
---- INPUT ----
---------------

hl.config({
    input = {
        kb_layout    = "de,us",
        follow_mouse = 1,
        sensitivity  = 0,
        touchpad = { natural_scroll = false },
    },
})

hl.gesture({ fingers = 3, direction = "horizontal", action = "workspace" })


---------------------
---- KEYBINDINGS ----
---------------------

local mainMod = "SUPER"

hl.bind(mainMod .. " + RETURN", hl.dsp.exec_cmd("kitty"))
hl.bind(mainMod .. " + SPACE",  hl.dsp.exec_cmd("rofi -show drun"))
-- SUPER+W closes the window; if a detail view of the dashboard is open (the shell reports it as
-- ASHELL_DETAIL), the key closes that first - like a window (scripts/schliessen.sh)
ASHELL_DETAIL = false
hl.bind(mainMod .. " + W", function()
  if ASHELL_DETAIL then hl.dispatch(hl.dsp.exec_cmd(SKRIPTE .. "schliessen.sh"))
  else hl.dispatch(hl.dsp.window.close()) end
end)
hl.bind(mainMod .. " + V", hl.dsp.window.float({ action = "toggle" }))
hl.bind(mainMod .. " + P", hl.dsp.window.pseudo())
hl.bind(mainMod .. " + F", hl.dsp.window.fullscreen({ mode = "fullscreen", action = "toggle" }))

-- Everything without a mouse: arrows focus, with SHIFT move, with ALT swap, with CTRL resize
local schritt = { left = { -40, 0 }, right = { 40, 0 }, up = { 0, -40 }, down = { 0, 40 } }
for _, r in ipairs({ "left", "right", "up", "down" }) do
    hl.bind(mainMod .. " + " .. r,           hl.dsp.focus({ direction = r }))
    hl.bind(mainMod .. " + SHIFT + " .. r,   hl.dsp.window.move({ direction = r }))
    hl.bind(mainMod .. " + ALT + " .. r,     hl.dsp.window.swap({ direction = r }))
    hl.bind(mainMod .. " + CTRL + " .. r,    hl.dsp.window.resize({ x = schritt[r][1], y = schritt[r][2], relative = true }), { repeating = true })
end
-- Cycle through windows as usual; the selected one comes to the front
hl.bind("ALT + TAB",          hl.dsp.window.cycle_next({ next = true }))
hl.bind("ALT + SHIFT + TAB",  hl.dsp.window.cycle_next({ next = false }))
-- Workspaces forward and back (like SUPER + mouse wheel)
hl.bind(mainMod .. " + TAB",         hl.dsp.focus({ workspace = "e+1" }))
hl.bind(mainMod .. " + SHIFT + TAB", hl.dsp.focus({ workspace = "e-1" }))
hl.bind(mainMod .. " + M", hl.dsp.window.fullscreen({ mode = "maximized", action = "toggle" }))
hl.bind(mainMod .. " + C", hl.dsp.window.center())
hl.bind(mainMod .. " + J", hl.dsp.layout("togglesplit"))
-- Stash workspace: put windows aside and bring them back
hl.bind(mainMod .. " + minus",         hl.dsp.workspace.toggle_special("ablage"))
hl.bind(mainMod .. " + SHIFT + minus", hl.dsp.window.move({ workspace = "special:ablage" }))

-- Workspaces 1-10 (key 0 = 10), with SHIFT the window goes there
for i = 1, 10 do
    local key = i % 10
    hl.bind(mainMod .. " + " .. key,         hl.dsp.focus({ workspace = i }))
    hl.bind(mainMod .. " + SHIFT + " .. key, hl.dsp.window.move({ workspace = i }))
end

hl.bind(mainMod .. " + mouse_down", hl.dsp.focus({ workspace = "e+1" }))
hl.bind(mainMod .. " + mouse_up",   hl.dsp.focus({ workspace = "e-1" }))
hl.bind(mainMod .. " + mouse:272", hl.dsp.window.drag(),   { mouse = true })
hl.bind(mainMod .. " + mouse:273", hl.dsp.window.resize(), { mouse = true })

-- Volume and media
hl.bind("XF86AudioRaiseVolume", hl.dsp.exec_cmd("wpctl set-volume -l 1 @DEFAULT_AUDIO_SINK@ 5%+"), { locked = true, repeating = true })
hl.bind("XF86AudioLowerVolume", hl.dsp.exec_cmd("wpctl set-volume @DEFAULT_AUDIO_SINK@ 5%-"),      { locked = true, repeating = true })
hl.bind("XF86AudioMute",        hl.dsp.exec_cmd("wpctl set-mute @DEFAULT_AUDIO_SINK@ toggle"),     { locked = true })
hl.bind("XF86AudioMicMute",     hl.dsp.exec_cmd("wpctl set-mute @DEFAULT_AUDIO_SOURCE@ toggle"),   { locked = true })
hl.bind("XF86AudioNext",  hl.dsp.exec_cmd(SKRIPTE .. "medien.sh Next"),      { locked = true })
hl.bind("XF86AudioPause", hl.dsp.exec_cmd(SKRIPTE .. "medien.sh PlayPause"), { locked = true })
hl.bind("XF86AudioPlay",  hl.dsp.exec_cmd(SKRIPTE .. "medien.sh PlayPause"), { locked = true })
hl.bind("XF86AudioPrev",  hl.dsp.exec_cmd(SKRIPTE .. "medien.sh Previous"),  { locked = true })

-- Shell
hl.bind(mainMod .. " + SHIFT + SPACE", hl.dsp.exec_cmd(SKRIPTE .. "ipc.sh launcher toggle"))
hl.bind(mainMod .. " + SHIFT + P",     hl.dsp.exec_cmd(SKRIPTE .. "ipc.sh session toggle"))
hl.bind(mainMod .. " + SHIFT + W",     hl.dsp.exec_cmd(SKRIPTE .. "ipc.sh wallpaper toggle"))
hl.bind(mainMod .. " + SHIFT + D",     hl.dsp.exec_cmd(SKRIPTE .. "ipc.sh dashboard toggle"))
hl.bind(mainMod .. " + SHIFT + E",     hl.dsp.exec_cmd(SKRIPTE .. "ipc.sh settings toggle"))
-- Dateimanager (quickshell/dateien)
hl.bind("ALT + N", hl.dsp.exec_cmd(SKRIPTE .. "dateien.sh"))

-- The shortcuts of early shell parts stay assigned. The targets were removed on
-- 2026-10-29; as long as they do not exist, pressing does
-- nothing, if they come back (same IPC target), the keys work again.
for _, k in ipairs({
  { mainMod .. " + SHIFT + G",       "gaming toggle" },
  { mainMod .. " + SHIFT + T",       "theme toggle" },
  { mainMod .. " + SHIFT + S",       "shot auswahl" },
  { "SHIFT + Print",                 "shot bildschirm" },
  { "ALT + Print",                   "shot fenster" },
  { mainMod .. " + SHIFT + R",       "rec toggle" },
  { mainMod .. " + SHIFT + ALT + R", "rec bildschirm" },
  { mainMod .. " + SHIFT + N",       "notifs toggle" },
  { mainMod .. " + SHIFT + K",       "kontrolle toggle" },
  { mainMod .. " + SHIFT + V",       "launcher clip" },
  { mainMod .. " + SHIFT + L",       "lock lock" },
  { "ALT + A",                       "atelier toggle" },
  { "ALT + M",                       "stopify toggle" },
  { "ALT + B",                       "lexicon toggle" },
  { "ALT + Q",                       "notes toggle" },
  { "ALT + I",                       "speed toggle" },
  { "ALT + C",                       "claude toggle" },
  { "ALT + numbersign",              "snake toggle" },
}) do
  hl.bind(k[1], hl.dsp.exec_cmd(SKRIPTE .. "ipc.sh " .. k[2]))
end

-- Apps
hl.bind(mainMod .. " + Z", hl.dsp.exec_cmd("zen-browser"))
hl.bind(mainMod .. " + D", hl.dsp.exec_cmd("discord"))
hl.bind(mainMod .. " + S", hl.dsp.exec_cmd("spotify-launcher"))

-- Own programs from ~/Programme: key from their programm.json ("taste"),
-- their start.sh is started
for json in io.popen("ls -d " .. HOME .. "/Programme/*/programm.json 2>/dev/null"):lines() do
  local f = io.open(json)
  local taste = f and f:read("a"):match('"taste"%s*:%s*"([^"]+)"')
  if f then f:close() end
  local start = json:gsub("programm%.json$", "start.sh")
  local da = io.open(start)
  if da then da:close() end
  if taste and da then
    hl.bind(taste:gsub("%+", " + "), hl.dsp.exec_cmd(start))
  end
end


--------------------------------
---- WINDOWS AND WORKSPACES ----
--------------------------------

hl.window_rule({
    name  = "suppress-maximize-events",
    match = { class = ".*" },
    suppress_event = "maximize",
})

hl.window_rule({
    -- Fix some dragging issues with XWayland
    name  = "fix-xwayland-drags",
    match = { class = "^$", title = "^$", xwayland = true, float = true, fullscreen = false, pin = false },
    no_focus = true,
})

hl.window_rule({
    name  = "move-hyprland-run",
    match = { class = "hyprland-run" },
    move  = "20 monitor_h-120",
    float = true,
})

-- File dialog of the own portal (dateien/wahl.qml): floating and centered.
-- The three titles are fixed so this rule applies.
hl.window_rule({
    name  = "float-quickshell-dateiwahl",
    match = { class = "^org\\.quickshell$", title = "^(Choose file|Save as|Choose folder)$" },
    float  = true,
    center = true,
    size   = "1020 640",
})

-- Test stand (test/testbench.sh): nested Hyprland for testing the
-- shell, invisible on special:testbench, without focus, keeps drawing
hl.window_rule({
    name  = "testbench-hidden",
    match = { class = "^aquamarine$" },
    workspace = "special:testbench silent",
    float = true,
    size  = "2560 1440",
    render_unfocused = true,
    no_initial_focus = true,
})
