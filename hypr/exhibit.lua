-- Exhibit wall (quickshell/exhibit): no windows are created on its workspace.
-- New windows, or windows moved there, land on the next workspace.
-- If you are looking at the exhibit wall yourself, the view jumps along,
-- so the new window does not open invisibly; otherwise it happens quietly.
--
-- Which workspace it is is stored in ~/.local/state/quickshell/exhibit.json
-- ("workspace"), the same file the shell reads. It is read on
-- every event, so a change applies without reloading.

local file = (os.getenv("XDG_STATE_HOME") or (os.getenv("HOME") .. "/.local/state")) .. "/quickshell/exhibit.json"

local function exhibit_ws()
    local f = io.open(file, "r")
    if not f then return 2 end
    local s = f:read("*a") or ""
    f:close()
    return tonumber(s:match('"workspace"%s*:%s*(%d+)')) or 2
end

local function evict(w)
    if not w or not w.workspace or w.workspace.special then return end
    local ws = exhibit_ws()
    if w.workspace.id ~= ws then return end
    local active = hl.get_active_workspace()
    local follow = active ~= nil and active.id == ws
    hl.dispatch(hl.dsp.window.move({ workspace = ws + 1, window = "address:" .. w.address, follow = false }))
    if follow then hl.dispatch(hl.dsp.focus({ workspace = ws + 1 })) end
end

local function evict_all()
    for _, w in ipairs(hl.get_windows()) do evict(w) end
end

hl.on("window.open", evict)
hl.on("window.move_to_workspace", function(w) evict(w) end)
hl.on("hyprland.start", evict_all)
hl.on("config.reloaded", evict_all)
