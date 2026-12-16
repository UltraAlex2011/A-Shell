-- Git marks in the margin (replaces gitsigns): compares the buffer - also
-- unsaved - with the state in the git index. Only needs the git program;
-- if it is missing, simply nothing happens.
local M = {}
local ns = vim.api.nvim_create_namespace("ash_git")
local vergleich = vim.text and vim.text.diff or vim.diff
local basis = {}   -- buf -> { zeilen = {...}, zweig = "main" }

local function git(args, cwd, fertig)
  if vim.fn.executable("git") ~= 1 then return end
  vim.system(vim.list_extend({ "git" }, args), { cwd = cwd, text = true }, function(r)
    vim.schedule(function() fertig(r.code == 0 and r.stdout or nil) end)
  end)
end

local function zeichnen(buf)
  local b = basis[buf]
  if not b or not vim.api.nvim_buf_is_valid(buf) then return end
  vim.api.nvim_buf_clear_namespace(buf, ns, 0, -1)
  local jetzt = table.concat(vim.api.nvim_buf_get_lines(buf, 0, -1, false), "\n") .. "\n"
  local stuecke = vergleich(b.text, jetzt, { result_type = "indices", algorithm = "histogram" }) or {}
  local neu, geaendert, weg = 0, 0, 0
  local n = vim.api.nvim_buf_line_count(buf)
  for _, h in ipairs(stuecke) do
    local _, alt_n, start, anz = h[1], h[2], h[3], h[4]
    local zeichen, hl
    if alt_n == 0 then zeichen, hl, neu = "▎", "AshGitNeu", neu + anz
    elseif anz == 0 then zeichen, hl, weg = "▁", "AshGitWeg", weg + alt_n
    else zeichen, hl, geaendert = "▎", "AshGitGeaendert", geaendert + anz end
    local von = anz == 0 and math.max(start, 1) or start
    local bis = anz == 0 and von or start + anz - 1
    for z = von, math.min(bis, n) do
      vim.api.nvim_buf_set_extmark(buf, ns, z - 1, 0, { sign_text = zeichen, sign_hl_group = hl, priority = 5 })
    end
  end
  b.stuecke = stuecke
  vim.b[buf].ash_git = { zweig = b.zweig, neu = neu, geaendert = geaendert, weg = weg }
end

local function laden(buf)
  local pfad = vim.api.nvim_buf_get_name(buf)
  if pfad == "" or vim.bo[buf].buftype ~= "" or not vim.uv.fs_stat(pfad) then return end
  local ordner = vim.fs.dirname(pfad)
  git({ "rev-parse", "--show-toplevel", "--abbrev-ref", "HEAD" }, ordner, function(aus)
    if not aus then basis[buf] = nil; return end
    local wurzel, zweig = aus:match("([^\n]+)\n([^\n]+)")
    local rel = pfad:sub(#wurzel + 2)
    git({ "show", ":" .. rel }, wurzel, function(inhalt)
      if not vim.api.nvim_buf_is_valid(buf) then return end
      -- not in git yet: everything is new
      basis[buf] = { text = inhalt or "", zweig = zweig, wurzel = wurzel }
      zeichnen(buf)
    end)
  end)
end

local warten = {}
vim.api.nvim_create_autocmd({ "BufReadPost", "BufWritePost", "FocusGained", "BufNewFile" }, {
  callback = function(a) laden(a.buf) end,
})
vim.api.nvim_create_autocmd({ "TextChanged", "TextChangedI" }, {
  callback = function(a)
    if not basis[a.buf] or warten[a.buf] then return end
    warten[a.buf] = true
    vim.defer_fn(function() warten[a.buf] = nil; zeichnen(a.buf) end, 200)
  end,
})
vim.api.nvim_create_autocmd("BufWipeout", { callback = function(a) basis[a.buf] = nil end })

local function stueck_hier()
  local b = basis[vim.api.nvim_get_current_buf()]
  if not b or not b.stuecke then return end
  local z = vim.api.nvim_win_get_cursor(0)[1]
  for _, h in ipairs(b.stuecke) do
    local von = h[4] == 0 and math.max(h[3], 1) or h[3]
    local bis = h[4] == 0 and von or h[3] + h[4] - 1
    if z >= von and z <= bis then return h, b end
  end
end

function M.springen(richtung)
  local b = basis[vim.api.nvim_get_current_buf()]
  if not b or not b.stuecke or #b.stuecke == 0 then return vim.notify("Keine Aenderungen") end
  local z = vim.api.nvim_win_get_cursor(0)[1]
  local liste = b.stuecke
  local ziel
  if richtung > 0 then
    for _, h in ipairs(liste) do if math.max(h[3], 1) > z then ziel = h; break end end
    ziel = ziel or liste[1]
  else
    for i = #liste, 1, -1 do if math.max(liste[i][3], 1) < z then ziel = liste[i]; break end end
    ziel = ziel or liste[#liste]
  end
  vim.api.nvim_win_set_cursor(0, { math.max(ziel[3], 1), 0 })
end

function M.vorschau()
  local h, b = stueck_hier()
  if not h then return vim.notify("Nothing changed here") end
  local alt = vim.split(b.text, "\n", { plain = true })
  local aus = {}
  for i = h[1], h[1] + h[2] - 1 do aus[#aus + 1] = "- " .. (alt[i] or "") end
  for _, l in ipairs(vim.api.nvim_buf_get_lines(0, h[3] - 1, h[3] - 1 + h[4], false)) do aus[#aus + 1] = "+ " .. l end
  vim.lsp.util.open_floating_preview(aus, "diff", { border = "rounded", title = " Aenderung " })
end

function M.verwerfen()
  local h, b = stueck_hier()
  if not h then return vim.notify("Nothing changed here") end
  local alt = vim.split(b.text, "\n", { plain = true })
  local ersatz = {}
  for i = h[1], h[1] + h[2] - 1 do ersatz[#ersatz + 1] = alt[i] end
  local von = h[4] == 0 and h[3] or h[3] - 1
  vim.api.nvim_buf_set_lines(0, von, von + h[4], false, ersatz)
end

return M
