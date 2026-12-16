-- Quick search (replaces telescope/fzf): input at the top, results on the left, preview
-- on the right. Fuzzy search via vim.fn.matchfuzzypos (built into Neovim).
-- Textsuche nimmt rg oder grep, wenn da - sonst sucht sie selbst in Lua.
local M = {}
local ns = vim.api.nvim_create_namespace("ash_suche")
local sym = require("ash.symbole")

local MAX_ANZEIGE = 300

-- ---------- Quellen ---------------------------------------------------------

local ignorieren = { [".git"] = true, node_modules = true, __pycache__ = true, [".cache"] = true,
                     target = true, build = true, laufzeit = true }

local function dateien_lua(wurzel)
  local aus, grenze = {}, 30000
  local function lauf(ordner, rel)
    for name, typ in vim.fs.dir(ordner) do
      if #aus >= grenze then return end
      if name:sub(1, 1) ~= "." or name == ".config" then
        local p = rel == "" and name or (rel .. "/" .. name)
        if typ == "directory" then
          if not ignorieren[name] then lauf(ordner .. "/" .. name, p) end
        elseif typ == "file" or typ == "link" then
          aus[#aus + 1] = p
        end
      end
    end
  end
  lauf(wurzel, "")
  return aus
end

local function dateien_liste()
  local wurzel = vim.fn.getcwd()
  if vim.fn.executable("git") == 1 then
    local r = vim.system({ "git", "ls-files", "--cached", "--others", "--exclude-standard" },
                         { cwd = wurzel, text = true }):wait()
    if r.code == 0 and r.stdout ~= "" then
      local aus = {}
      for z in r.stdout:gmatch("[^\n]+") do
        if vim.uv.fs_stat(z) then aus[#aus + 1] = z end
      end
      return aus
    end
  end
  return dateien_lua(wurzel)
end

-- entry: { text = display, pfad = file, zeile = number? }
local function als_eintraege(pfade)
  local aus = {}
  for i, p in ipairs(pfade) do aus[i] = { text = p, pfad = p } end
  return aus
end

-- ---------- Window ---------------------------------------------------------

local S -- current state, only one search at a time

local function schliessen()
  if not S then return end
  local s = S
  S = nil
  if s.timer then s.timer:stop(); s.timer:close() end
  if s.job then pcall(function() s.job:kill(15) end) end
  for _, w in ipairs({ s.w_ein, s.w_liste, s.w_vor }) do pcall(vim.api.nvim_win_close, w, true) end
  for _, b in ipairs({ s.b_ein, s.b_liste, s.b_vor }) do pcall(vim.api.nvim_buf_delete, b, { force = true }) end
  vim.cmd("stopinsert")
  if vim.api.nvim_win_is_valid(s.vorher) then vim.api.nvim_set_current_win(s.vorher) end
end

local function vorschau()
  local s = S
  if not s or not s.w_vor then return end
  local e = s.treffer[s.wahl]
  local b = s.b_vor
  vim.api.nvim_buf_clear_namespace(b, ns, 0, -1)
  if not e or not e.pfad then
    vim.api.nvim_buf_set_lines(b, 0, -1, false, {})
    return
  end
  local zeilen = {}
  local pb = vim.fn.bufnr(e.pfad)
  if pb > 0 and vim.api.nvim_buf_is_loaded(pb) then
    zeilen = vim.api.nvim_buf_get_lines(pb, 0, 2000, false)
  else
    local f = io.open(e.pfad, "rb")
    if f then
      local inhalt = f:read(200000) or ""
      f:close()
      if inhalt:find("\0", 1, true) then
        zeilen = { "", "   (Binaerdatei)" }
      else
        zeilen = vim.split(inhalt, "\n", { plain = true })
      end
    end
  end
  vim.api.nvim_buf_set_lines(b, 0, -1, false, zeilen)
  local ft = vim.filetype.match({ filename = e.pfad }) or ""
  if vim.bo[b].filetype ~= ft then
    vim.bo[b].filetype = ft
    if not pcall(vim.treesitter.start, b) then vim.bo[b].syntax = ft end
  end
  vim.api.nvim_win_set_config(s.w_vor, { title = " " .. vim.fs.basename(e.pfad) .. " ", title_pos = "center" })
  local z = math.min(e.zeile or 1, math.max(#zeilen, 1))
  if e.zeile then
    vim.api.nvim_buf_set_extmark(b, ns, z - 1, 0, { line_hl_group = "AshSucheAuswahl" })
  end
  vim.api.nvim_win_call(s.w_vor, function()
    vim.api.nvim_win_set_cursor(s.w_vor, { z, 0 })
    vim.cmd("normal! zz")
  end)
end

local function liste_zeichnen()
  local s = S
  if not s then return end
  local b = s.b_liste
  local text, marken = {}, {}
  for i, e in ipairs(s.treffer) do
    if i > MAX_ANZEIGE then break end
    local icon = e.pfad and sym.fuer(vim.fs.basename(e.pfad), "") or "•"
    local vorn = "  " .. icon .. " "
    text[i] = vorn .. e.text
    marken[#marken + 1] = { i - 1, 2, #vorn, "AshAkzent" }
    -- Ordneranteil leise, Dateiname normal
    local ordner = e.pfad and not e.zeile and e.text:match("^(.*/)") or nil
    if ordner then marken[#marken + 1] = { i - 1, #vorn, #vorn + #ordner, "AshSuchePfad" } end
    if e.zeile then
      local kopf = e.text:match("^[^:]+:%d+:")
      if kopf then marken[#marken + 1] = { i - 1, #vorn, #vorn + #kopf, "AshSuchePfad" } end
    end
    for _, pos in ipairs(e.pos or {}) do
      local bi = vim.fn.byteidx(e.text, pos)
      local bj = vim.fn.byteidx(e.text, pos + 1)
      if bi >= 0 and bj > bi then marken[#marken + 1] = { i - 1, #vorn + bi, #vorn + bj, "AshSucheTreffer" } end
    end
  end
  if #text == 0 then text = { "", "   nothing found" } end
  vim.api.nvim_buf_set_lines(b, 0, -1, false, text)
  vim.api.nvim_buf_clear_namespace(b, ns, 0, -1)
  for _, m in ipairs(marken) do
    pcall(vim.api.nvim_buf_set_extmark, b, ns, m[1], m[2], { end_col = m[3], hl_group = m[4] })
  end
  if s.treffer[s.wahl] then
    vim.api.nvim_buf_set_extmark(b, ns, s.wahl - 1, 0, {
      line_hl_group = "AshSucheAuswahl", virt_text = { { "▍", "AshAkzent" } }, virt_text_pos = "overlay",
    })
    vim.api.nvim_win_set_cursor(s.w_liste, { s.wahl, 0 })
  end
  local n = #s.treffer
  vim.api.nvim_win_set_config(s.w_ein, {
    footer = " " .. (n > 0 and (s.wahl .. "/" .. n) or "0") .. (s.gesamt and (" von " .. s.gesamt) or "") .. " ",
    footer_pos = "right",
  })
  vorschau()
end

local function filtern()
  local s = S
  if not s then return end
  local q = vim.api.nvim_buf_get_lines(s.b_ein, 0, 1, false)[1] or ""
  if q == s.letzte and not s.live then return end
  s.letzte = q
  if s.live then return s.live(q) end
  if q == "" then
    s.treffer = {}
    for i = 1, math.min(#s.alle, MAX_ANZEIGE) do s.treffer[i] = s.alle[i] end
  else
    local r = vim.fn.matchfuzzypos(s.alle, q, { key = "text", limit = MAX_ANZEIGE })
    s.treffer = r[1]
    for i, e in ipairs(s.treffer) do e.pos = r[2][i] end
  end
  s.wahl = 1
  liste_zeichnen()
end

local function bewegen(d)
  local s = S
  if not s or #s.treffer == 0 then return end
  s.wahl = (s.wahl - 1 + d) % math.min(#s.treffer, MAX_ANZEIGE) + 1
  liste_zeichnen()
end

local function waehlen(wie)
  local s = S
  if not s then return end
  filtern()   -- in case Enter came faster than the last change
  local e = s.treffer[s.wahl]
  local aktion = s.aktion
  schliessen()
  if not e then return end
  if aktion then return aktion(e) end
  -- do not open in the file tree
  if vim.bo.filetype == "ash_baum" then vim.cmd("wincmd l") end
  if e.puffer then
    vim.api.nvim_set_current_buf(e.puffer)
  else
    vim.cmd((wie or "edit") .. " " .. vim.fn.fnameescape(e.pfad))
  end
  if e.zeile then
    pcall(vim.api.nvim_win_set_cursor, 0, { e.zeile, (e.spalte or 1) - 1 })
    vim.cmd("normal! zz")
  end
end

-- opts: titel, eintraege | live(q, fertig), aktion(e)
function M.oeffnen(opts)
  if S then schliessen() end
  local breite = math.min(vim.o.columns - 4, math.max(80, math.floor(vim.o.columns * 0.85)))
  local hoehe = math.min(vim.o.lines - 6, math.max(14, math.floor(vim.o.lines * 0.75)))
  local links = math.floor(breite * (breite > 120 and 0.45 or 1)) - 2
  local zeile = math.floor((vim.o.lines - hoehe) / 2) - 1
  local spalte = math.floor((vim.o.columns - breite) / 2)
  local mit_vorschau = breite > 120

  local s = { vorher = vim.api.nvim_get_current_win(), alle = opts.eintraege or {}, treffer = {}, wahl = 1,
              aktion = opts.aktion }
  S = s
  s.b_ein = vim.api.nvim_create_buf(false, true)
  s.b_liste = vim.api.nvim_create_buf(false, true)
  s.w_ein = vim.api.nvim_open_win(s.b_ein, true, {
    relative = "editor", row = zeile, col = spalte, width = links, height = 1,
    border = "rounded", style = "minimal", title = " " .. opts.titel .. " ", title_pos = "left", zindex = 200,
  })
  s.w_liste = vim.api.nvim_open_win(s.b_liste, false, {
    relative = "editor", row = zeile + 3, col = spalte, width = links, height = hoehe - 3,
    border = "rounded", style = "minimal", focusable = false, zindex = 200,
  })
  if mit_vorschau then
    s.b_vor = vim.api.nvim_create_buf(false, true)
    s.w_vor = vim.api.nvim_open_win(s.b_vor, false, {
      relative = "editor", row = zeile, col = spalte + links + 2, width = breite - links - 2, height = hoehe,
      border = "rounded", style = "minimal", focusable = false, zindex = 200,
    })
    vim.wo[s.w_vor].number = true
    vim.wo[s.w_vor].cursorline = false
  end
  vim.wo[s.w_ein].statuscolumn = "%#AshAkzent# \u{f0349}  "
  vim.wo[s.w_liste].cursorline = false
  for _, w in ipairs({ s.w_ein, s.w_liste, s.w_vor }) do
    vim.wo[w].winhighlight = "Normal:NormalFloat,FloatBorder:FloatBorder"
  end

  local function t(taste, fn)
    vim.keymap.set({ "i", "n" }, taste, fn, { buffer = s.b_ein, nowait = true })
  end
  t("<CR>", function() waehlen() end)
  t("<C-v>", function() waehlen("vsplit") end)
  t("<C-x>", function() waehlen("split") end)
  t("<Esc>", schliessen)
  t("<C-c>", schliessen)
  for _, x in ipairs({ "<Down>", "<C-j>", "<C-n>", "<Tab>" }) do t(x, function() bewegen(1) end) end
  for _, x in ipairs({ "<Up>", "<C-k>", "<C-p>", "<S-Tab>" }) do t(x, function() bewegen(-1) end) end
  t("<ScrollWheelDown>", function() bewegen(1) end)
  t("<ScrollWheelUp>", function() bewegen(-1) end)
  -- every change of the input right away (TextChangedI would only come in a typing pause)
  vim.api.nvim_buf_attach(s.b_ein, false, { on_lines = function()
    vim.schedule(function() if S == s then filtern() end end)
  end })
  vim.api.nvim_create_autocmd("WinLeave", { buffer = s.b_ein, once = true, callback = function()
    vim.schedule(schliessen)
  end })
  s.live = opts.live
  vim.cmd("startinsert")
  filtern()
end

-- ---------- Die einzelnen Suchen ---------------------------------------------

function M.dateien()
  M.oeffnen({ titel = "Find file", eintraege = als_eintraege(dateien_liste()) })
end

function M.zuletzt()
  local aus, cwd = {}, vim.fn.getcwd() .. "/"
  for _, p in ipairs(vim.v.oldfiles) do
    if vim.uv.fs_stat(p) and not p:find("/%.git/") then
      local text = vim.startswith(p, cwd) and p:sub(#cwd + 1) or vim.fn.fnamemodify(p, ":~")
      aus[#aus + 1] = { text = text, pfad = p }
    end
  end
  M.oeffnen({ titel = "Zuletzt offen", eintraege = aus })
end

function M.puffer()
  local aus = {}
  for _, b in ipairs(vim.api.nvim_list_bufs()) do
    if vim.bo[b].buflisted then
      local n = vim.api.nvim_buf_get_name(b)
      aus[#aus + 1] = { text = (n ~= "" and vim.fn.fnamemodify(n, ":~:.") or "[Neu]")
                          .. (vim.bo[b].modified and " ●" or ""), pfad = n ~= "" and n or nil, puffer = b }
    end
  end
  M.oeffnen({ titel = "Open files", eintraege = aus })
end

function M.fehler()
  local aus = {}
  local namen = { "Error", "Warnung", "Info", "Hint" }
  for _, d in ipairs(vim.diagnostic.get()) do
    local p = vim.api.nvim_buf_get_name(d.bufnr)
    aus[#aus + 1] = {
      text = vim.fn.fnamemodify(p, ":~:.") .. ":" .. (d.lnum + 1) .. ": " .. namen[d.severity] .. ": "
        .. d.message:gsub("\n", " "),
      pfad = p, zeile = d.lnum + 1, spalte = d.col + 1,
    }
  end
  M.oeffnen({ titel = "Errors and warnings", eintraege = aus })
end

-- Live text search: every input restarts rg/grep (with a short delay)
local function grep_befehl(q)
  if vim.fn.executable("rg") == 1 then
    return { "rg", "--vimgrep", "--smart-case", "--max-columns=300", "--fixed-strings", "--", q }
  elseif vim.fn.executable("grep") == 1 then
    return { "grep", "-rniIF", "--exclude-dir=.git", "--exclude-dir=node_modules", "--", q, "." }
  end
end

local function grep_lua(q)
  local aus, klein = {}, q:lower()
  for _, p in ipairs(dateien_liste()) do
    local f = io.open(p, "rb")
    if f then
      local inhalt = f:read(1000000) or ""
      f:close()
      if not inhalt:find("\0", 1, true) then
        local n = 0
        for z in (inhalt .. "\n"):gmatch("([^\n]*)\n") do
          n = n + 1
          local sp = z:lower():find(klein, 1, true)
          if sp then aus[#aus + 1] = p .. ":" .. n .. ":" .. sp .. ":" .. z end
          if #aus >= 2000 then return aus end
        end
      end
    end
  end
  return aus
end

local function grep_zeilen(zeilen, q)
  local aus = {}
  for _, z in ipairs(zeilen) do
    local p, l, c, rest = z:match("^(.-):(%d+):(%d+):(.*)$")
    if not p then p, l, rest = z:match("^(.-):(%d+):(.*)$") end
    if p then
      p = p:gsub("^%./", "")
      rest = vim.trim(rest)
      local text = p .. ":" .. l .. ": " .. rest
      local pos, klein = {}, text:lower()
      local a = klein:find(q:lower(), #p + #l + 3, true)
      if a then
        local ca = vim.fn.charidx(text, a - 1)
        for i = 0, vim.fn.strchars(q) - 1 do pos[#pos + 1] = ca + i end
      end
      aus[#aus + 1] = { text = text, pfad = p, zeile = tonumber(l), spalte = tonumber(c) or 1, pos = pos }
      if #aus >= MAX_ANZEIGE then break end
    end
  end
  return aus
end

function M.text(vorgabe)
  M.oeffnen({
    titel = "Text in files",
    live = function(q)
      local s = S
      if s.timer then s.timer:stop() else s.timer = vim.uv.new_timer() end
      if s.job then pcall(function() s.job:kill(15) end); s.job = nil end
      if #q < 2 then
        s.treffer, s.wahl = {}, 1
        return liste_zeichnen()
      end
      s.timer:start(120, 0, vim.schedule_wrap(function()
        if S ~= s then return end
        local befehl = grep_befehl(q)
        if not befehl then
          s.treffer, s.wahl = grep_zeilen(grep_lua(q), q), 1
          return liste_zeichnen()
        end
        s.job = vim.system(befehl, { text = true, cwd = vim.fn.getcwd() }, function(r)
          vim.schedule(function()
            if S ~= s then return end
            s.job = nil
            s.treffer = grep_zeilen(vim.split(r.stdout or "", "\n", { trimempty = true }), q)
            s.wahl = 1
            liste_zeichnen()
          end)
        end)
      end))
    end,
  })
  if vorgabe and S then
    vim.api.nvim_buf_set_lines(S.b_ein, 0, -1, false, { vorgabe })
    vim.cmd("startinsert!")
  end
end

return M
