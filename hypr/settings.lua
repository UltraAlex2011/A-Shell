-- Settings from the shell's menu (SUPER+SHIFT+E, quickshell/settings): ~/.local/state/quickshell/hypr.json
-- is a flat JSON object; whatever is missing stays as in hyprland.lua. The shell calls after every change
-- `hyprctl eval 'ashell_settings()'`, motion.lua after every theme change (otherwise the theme sets the dimming).

local function read_flat_json(path)
    local f = io.open(path, "r")
    if not f then return {} end
    local s = f:read("a") or ""
    f:close()
    local t = {}
    for k, v in s:gmatch('"([%w_%.]+)"%s*:%s*"([^"]*)"') do t[k] = v end
    for k, v in s:gmatch('"([%w_%.]+)"%s*:%s*([%-%d%.eE]+)') do t[k] = tonumber(v) end
    for k, v in s:gmatch('"([%w_%.]+)"%s*:%s*(%a+)') do
        if v == "true" then t[k] = true elseif v == "false" then t[k] = false end
    end
    return t
end

-- key in the file -> place in hl.config
local MAP = {
    gaps_in          = { "general", "gaps_in" },
    gaps_out         = { "general", "gaps_out" },
    border_size      = { "general", "border_size" },
    rounding         = { "decoration", "rounding" },
    rounding_power   = { "decoration", "rounding_power" },
    active_opacity   = { "decoration", "active_opacity" },
    inactive_opacity = { "decoration", "inactive_opacity" },
    dim_inactive     = { "decoration", "dim_inactive" },
    blur             = { "decoration", "blur", "enabled" },
    blur_size        = { "decoration", "blur", "size" },
    blur_passes      = { "decoration", "blur", "passes" },
    shadow           = { "decoration", "shadow", "enabled" },
    animations       = { "animations", "enabled" },
    kb_layout        = { "input", "kb_layout" },
    follow_mouse     = { "input", "follow_mouse" },
    sensitivity      = { "input", "sensitivity" },
    natural_scroll   = { "input", "touchpad", "natural_scroll" },
}
local INT = { gaps_in = true, gaps_out = true, border_size = true, rounding = true, blur_size = true,
              blur_passes = true, follow_mouse = true }

function ashell_settings()
    local dir = (os.getenv("XDG_STATE_HOME") or ((os.getenv("HOME") or "") .. "/.local/state")) .. "/quickshell"
    local v = read_flat_json(dir .. "/hypr.json")
    local cfg = {}
    for key, path in pairs(MAP) do
        local val = v[key]
        if val ~= nil then
            if INT[key] and type(val) == "number" then val = math.floor(val + 0.5) end
            local node = cfg
            for i = 1, #path - 1 do
                node[path[i]] = node[path[i]] or {}
                node = node[path[i]]
            end
            node[path[#path]] = val
        end
    end
    if next(cfg) then hl.config(cfg) end
end

ashell_settings()
