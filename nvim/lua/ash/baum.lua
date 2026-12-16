-- File tree on the left (replaces netrw/neo-tree). Enter/click opens, a creates,
-- r renames, d deletes (trash), . shows hidden files, ? help.
local M = {}
local sym = require("ash.symbole")
local ns = vim.api.nvim_create_namespace("ash_baum")

local zustand = { wurzel = nil, offen = {}, versteckt = false, zeilen = {}, buf = nil }
local BREITE = 34
local ausblenden = { [".git"] = true, ["node_modules"] = true, ["__pycache__"] = true }

local function fenster()
  for _, w in ipairs(vim.api.nvim_tabpage_list_wins(0)) do
    if zustand.buf and vim.api.nvim_win_get_buf(w) == zustand.buf then return w end
  end
end

local function liste(pfad)
  local ordner, dateien = {}, {}
  for name, typ in vim.fs.dir(pfad) do
    if (zustand.versteckt or name:sub(1, 1) ~= ".") and not ausblenden[name] then
      if typ == "link" then
        local st = vim.uv.fs_stat(pfad .. "/" .. name)
        typ = st and st.type or "file"
      end
      table.insert(typ == "directory" and ordner or dateien, name)
    end
  end
  local function sort(a, b) return a:lower() < b:lower() end
  table.sort(ordner, sort)
  table.sort(dateien, sort)
  return ordner, dateien
end

function M.zeichnen()
  local buf = zustand.buf
  if not (buf and vim.api.nvim_buf_is_valid(buf)) then return end
  local text, eintraege, marken = {}, {}, {}
  local aktuell = vim.api.nvim_buf_get_name(vim.fn.bufnr("#") > 0 and vim.fn.bufnr("#") or 0)
  if zustand.ziel then aktuell = zustand.ziel end

  local kopf = " 󰉋 " .. vim.fn.fnamemodify(zustand.wurzel, ":~")
  text[1] = kopf
  eintraege[1] = { pfad = vim.fs.dirname(zustand.wurzel), ordner = true, hoch = true }
  marken[#marken + 1] = { 0, 0, #kopf, "AshBaumKopf" }

  local function ast(pfad, tiefe)
    local ordner, dateien = liste(pfad)
    for _, n in ipairs(ordner) do
      local p = pfad .. "/" .. n
      local auf = zustand.offen[p]
      local einr = string.rep("  ", tiefe)
      local z = " " .. einr .. (auf and sym.ordner_auf or sym.ordner_zu) .. " " .. n
      text[#text + 1] = z
      eintraege[#text] = { pfad = p, ordner = true }
      marken[#marken + 1] = { #text - 1, 0, #z, "AshBaumOrdner" }
      if auf then ast(p, tiefe + 1) end
    end
    for _, n in ipairs(dateien) do
      local p = pfad .. "/" .. n
      local einr = string.rep("  ", tiefe)
      local icon = sym.fuer(n, "")
      local z = " " .. einr .. icon .. " " .. n
      text[#text + 1] = z
      eintraege[#text] = { pfad = p }
      local hl = n:sub(1, 1) == "." and "AshBaumVersteckt" or (p == aktuell and "AshBaumOffen" or "AshBaumDatei")
      marken[#marken + 1] = { #text - 1, 1 + #einr, 1 + #einr + #icon, "AshAkzent" }
      marken[#marken + 1] = { #text - 1, 1 + #einr + #icon, #z, hl }
    end
  end
  ast(zustand.wurzel, 0)

  vim.bo[buf].modifiable = true
  vim.api.nvim_buf_set_lines(buf, 0, -1, false, text)
  vim.bo[buf].modifiable = false
  vim.api.nvim_buf_clear_namespace(buf, ns, 0, -1)
  for _, m in ipairs(marken) do
    pcall(vim.api.nvim_buf_set_extmark, buf, ns, m[1], m[2], { end_col = m[3], hl_group = m[4] })
  end
  zustand.zeilen = eintraege
end

local function unter_cursor()
  return zustand.zeilen[vim.api.nvim_win_get_cursor(0)[1]]
end

local function zu_zeile(pfad)
  local w = fenster()
  if not w then return end
  for i, e in pairs(zustand.zeilen) do
    if e.pfad == pfad and not e.hoch then return vim.api.nvim_win_set_cursor(w, { i, 0 }) end
  end
end

-- open the file in the window to the right of the tree
local function oeffne_datei(pfad, wie)
  local ziel
  for _, w in ipairs(vim.api.nvim_tabpage_list_wins(0)) do
    local b = vim.api.nvim_win_get_buf(w)
    if b ~= zustand.buf and vim.api.nvim_win_get_config(w).relative == "" and vim.bo[b].buftype == "" then
      ziel = w
      break
    end
  end
  if ziel then vim.api.nvim_set_current_win(ziel) else vim.cmd("botright vsplit") end
  vim.cmd((wie or "edit") .. " " .. vim.fn.fnameescape(pfad))
end

local function oeffnen_oder_klappen(wie)
  local e = unter_cursor()
  if not e then return end
  if e.hoch then
    zustand.wurzel = e.pfad
  elseif e.ordner then
    zustand.offen[e.pfad] = not zustand.offen[e.pfad] or nil
  else
    return oeffne_datei(e.pfad, wie)
  end
  M.zeichnen()
end

local function zuklappen()
  local e = unter_cursor()
  if not e or e.hoch then return end
  if e.ordner and zustand.offen[e.pfad] then
    zustand.offen[e.pfad] = nil
  else
    local eltern = vim.fs.dirname(e.pfad)
    if eltern == zustand.wurzel then return end
    zustand.offen[eltern] = nil
    M.zeichnen()
    return zu_zeile(eltern)
  end
  M.zeichnen()
end

local function ordner_von(e)
  if not e or e.hoch then return zustand.wurzel end
  return e.ordner and e.pfad or vim.fs.dirname(e.pfad)
end

local function anlegen()
  local ort = ordner_von(unter_cursor())
  vim.ui.input({ prompt = "Neu in " .. vim.fn.fnamemodify(ort, ":~") .. "/ (folder with / at the end): " }, function(n)
    if not n or n == "" then return end
    local p = ort .. "/" .. n
    if n:sub(-1) == "/" then
      vim.fn.mkdir(p, "p")
    else
      vim.fn.mkdir(vim.fs.dirname(p), "p")
      if not vim.uv.fs_stat(p) then vim.fn.writefile({}, p) end
    end
    zustand.offen[ort] = true
    M.zeichnen()
    zu_zeile((p:gsub("/$", "")))
  end)
end

local function umbenennen()
  local e = unter_cursor()
  if not e or e.hoch then return end
  vim.ui.input({ prompt = "Neuer Name: ", default = vim.fs.basename(e.pfad) }, function(n)
    if not n or n == "" then return end
    local neu = vim.fs.dirname(e.pfad) .. "/" .. n
    local ok, fehler = os.rename(e.pfad, neu)
    if not ok then return vim.notify(fehler, vim.log.levels.ERROR) end
    local b = vim.fn.bufnr(e.pfad)
    if b > 0 then vim.api.nvim_buf_set_name(b, neu); vim.api.nvim_buf_call(b, function() vim.cmd("silent! write!") end) end
    M.zeichnen()
    zu_zeile(neu)
  end)
end

-- delete = into the trash (~/.local/share/Trash, freedesktop format)
local function papierkorb(pfad)
  local korb = (vim.env.XDG_DATA_HOME or (vim.env.HOME .. "/.local/share")) .. "/Trash"
  vim.fn.mkdir(korb .. "/files", "p")
  vim.fn.mkdir(korb .. "/info", "p")
  local name, i = vim.fs.basename(pfad), 1
  while vim.uv.fs_stat(korb .. "/files/" .. name) do
    i = i + 1
    name = vim.fs.basename(pfad) .. "." .. i
  end
  local ok, fehler = os.rename(pfad, korb .. "/files/" .. name)
  if not ok then return nil, fehler end
  vim.fn.writefile({ "[Trash Info]", "Path=" .. pfad, "DeletionDate=" .. os.date("%Y-%m-%dT%H:%M:%S") },
                   korb .. "/info/" .. name .. ".trashinfo")
  return true
end

local function loeschen()
  local e = unter_cursor()
  if not e or e.hoch then return end
  if vim.fn.confirm("Move to trash: " .. vim.fs.basename(e.pfad) .. "?", "&Ja\n&Nein", 2) ~= 1 then return end
  local ok, fehler = papierkorb(e.pfad)
  if not ok then return vim.notify(fehler, vim.log.levels.ERROR) end
  local b = vim.fn.bufnr(e.pfad)
  if b > 0 then pcall(vim.api.nvim_buf_delete, b, { force = true }) end
  M.zeichnen()
end

local hilfe = {
  "Enter / l / double click  open, folder open/closed",
  "h                        collapse folder",
  "v / s                    open split right / below",
  "a                        new file (folder: name/)",
  "r                        umbenennen",
  "d                        move to trash",
  "y                        Pfad kopieren",
  "-                        one level up",
  "C                        folder as new root",
  ".                        hidden files on/off",
  "R                        reload",
  "q                        close",
}

local function puffer()
  if zustand.buf and vim.api.nvim_buf_is_valid(zustand.buf) then return zustand.buf end
  local b = vim.api.nvim_create_buf(false, true)
  vim.bo[b].filetype = "ash_baum"
  vim.bo[b].bufhidden = "hide"
  vim.api.nvim_buf_set_name(b, "Dateibaum")
  zustand.buf = b
  local function t(taste, fn) vim.keymap.set("n", taste, fn, { buffer = b, nowait = true, silent = true }) end
  t("<CR>", oeffnen_oder_klappen)
  t("l", oeffnen_oder_klappen)
  t("o", oeffnen_oder_klappen)
  t("<2-LeftMouse>", oeffnen_oder_klappen)
  t("v", function() oeffnen_oder_klappen("vsplit") end)
  t("s", function() oeffnen_oder_klappen("split") end)
  t("h", zuklappen)
  t("a", anlegen)
  t("r", umbenennen)
  t("d", loeschen)
  t("y", function()
    local e = unter_cursor()
    if e then vim.fn.setreg("+", e.pfad); vim.notify("Kopiert: " .. e.pfad) end
  end)
  t("-", function() zustand.wurzel = vim.fs.dirname(zustand.wurzel); M.zeichnen() end)
  t("C", function()
    local e = unter_cursor()
    if e and e.ordner then zustand.wurzel = e.pfad; M.zeichnen() end
  end)
  t(".", function() zustand.versteckt = not zustand.versteckt; M.zeichnen() end)
  t("R", M.zeichnen)
  t("q", M.schliessen)
  t("?", function() vim.notify(table.concat(hilfe, "\n"), vim.log.levels.INFO, { title = "Dateibaum" }) end)
  return b
end

function M.schliessen()
  local w = fenster()
  if w and #vim.api.nvim_tabpage_list_wins(0) > 1 then vim.api.nvim_win_close(w, true) end
end

function M.oeffnen(wurzel)
  local datei = vim.api.nvim_buf_get_name(0)
  zustand.ziel = vim.bo.buftype == "" and datei ~= "" and datei or nil
  zustand.wurzel = vim.fs.normalize(wurzel or zustand.wurzel or vim.fn.getcwd())
  -- unfold the folder of the open file so it is visible
  if zustand.ziel and vim.startswith(zustand.ziel, zustand.wurzel .. "/") then
    local d = vim.fs.dirname(zustand.ziel)
    while d ~= zustand.wurzel and #d > #zustand.wurzel do
      zustand.offen[d] = true
      d = vim.fs.dirname(d)
    end
  end
  local b = puffer()
  local w = fenster()
  if not w then
    vim.cmd("topleft vertical " .. BREITE .. "split")
    w = vim.api.nvim_get_current_win()
    vim.api.nvim_win_set_buf(w, b)
  end
  vim.api.nvim_set_current_win(w)
  local wo = vim.wo[w]
  wo.number, wo.relativenumber, wo.signcolumn, wo.foldcolumn = false, false, "no", "0"
  wo.wrap, wo.list, wo.spell, wo.cursorline, wo.winfixwidth = false, false, false, true, true
  wo.statuscolumn = ""
  wo.winhighlight = "Normal:AshBaum,NormalNC:AshBaum,EndOfBuffer:AshBaum,CursorLine:AshSucheAuswahl"
  M.zeichnen()
  if zustand.ziel then zu_zeile(zustand.ziel) end
end

function M.umschalten()
  if fenster() then M.schliessen() else M.oeffnen() end
end

-- "nvim folder/" starts with the tree instead of an empty page
vim.api.nvim_create_autocmd("VimEnter", {
  callback = function()
    local arg = vim.fn.argv(0)
    if vim.fn.argc() == 1 and vim.fn.isdirectory(arg) == 1 then
      local b = vim.api.nvim_get_current_buf()
      vim.cmd.cd(vim.fn.fnameescape(arg))
      M.oeffnen(vim.fn.getcwd())
      vim.cmd("wincmd l")
      vim.cmd("enew")
      pcall(vim.api.nvim_buf_delete, b, { force = true })
      vim.cmd("wincmd h")
    end
  end,
})

-- tree as the last window? Then close the editor (as you would expect)
vim.api.nvim_create_autocmd("QuitPre", {
  callback = function()
    local w = fenster()
    if not w or vim.api.nvim_get_current_win() == w then return end
    local andere = 0
    for _, x in ipairs(vim.api.nvim_tabpage_list_wins(0)) do
      if x ~= w and vim.api.nvim_win_get_config(x).relative == "" then andere = andere + 1 end
    end
    if andere == 1 then vim.api.nvim_win_close(w, true) end
  end,
})

-- reload when files are saved or focus comes back
vim.api.nvim_create_autocmd({ "BufWritePost", "FocusGained", "BufEnter" }, {
  callback = function(a)
    if a.buf ~= zustand.buf and fenster() then
      local n = vim.api.nvim_buf_get_name(a.buf)
      if vim.bo[a.buf].buftype == "" and n ~= "" then zustand.ziel = n end
      M.zeichnen()
    end
  end,
})

return M
