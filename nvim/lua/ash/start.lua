-- Start screen (for "nvim" without a file) and cheat sheet (Space h).
local M = {}
local ns = vim.api.nvim_create_namespace("ash_start")

local logo = {
  "███╗   ██╗██╗   ██╗██╗███╗   ███╗",
  "████╗  ██║██║   ██║██║████╗ ████║",
  "██╔██╗ ██║██║   ██║██║██╔████╔██║",
  "██║╚██╗██║╚██╗ ██╔╝██║██║╚██╔╝██║",
  "██║ ╚████║ ╚████╔╝ ██║██║ ╚═╝ ██║",
  "╚═╝  ╚═══╝  ╚═══╝  ╚═╝╚═╝     ╚═╝",
}

local knoepfe = {
  { "f", "󰈞", "Find file", function() require("ash.suche").dateien() end },
  { "r", "󰋚", "Zuletzt offen", function() require("ash.suche").zuletzt() end },
  { "g", "󰊄", "Text in files", function() require("ash.suche").text() end },
  { "e", "󰙅", "Dateibaum", function() require("ash.baum").oeffnen() end },
  { "n", "󰝒", "New file", function() vim.cmd("enew") end },
  { "k", "\u{f0493}", "Konfiguration", function()
      vim.cmd.cd(vim.fn.stdpath("config"))
      require("ash.baum").oeffnen(vim.fn.stdpath("config"))
    end },
  { "h", "󰋖", "Spickzettel", function() M.spickzettel() end },
  { "q", "󰩈", "Beenden", function() vim.cmd("qall") end },
}

local function zuletzt(n)
  local aus = {}
  for _, p in ipairs(vim.v.oldfiles) do
    if #aus >= n then break end
    if vim.uv.fs_stat(p) and not p:find("/%.git/") and not p:find("^/tmp/") then aus[#aus + 1] = p end
  end
  return aus
end

function M.zeigen()
  local buf = vim.api.nvim_get_current_buf()
  if vim.api.nvim_buf_get_name(buf) ~= "" or vim.bo[buf].modified then
    buf = vim.api.nvim_create_buf(false, true)
    vim.api.nvim_set_current_buf(buf)
  end
  vim.bo[buf].buftype = "nofile"
  vim.bo[buf].bufhidden = "wipe"
  vim.bo[buf].buflisted = false
  vim.bo[buf].filetype = "ash_start"
  local w = vim.api.nvim_get_current_win()
  local wo = vim.wo[w]
  wo.number, wo.relativenumber, wo.cursorline, wo.signcolumn, wo.list = false, false, false, "no", false
  wo.foldcolumn, wo.statuscolumn, wo.wrap = "0", "", false

  local breite = vim.api.nvim_win_get_width(w)
  local zeilen, marken, ziele = {}, {}, {}
  local function mitte(text) return math.max(0, math.floor((breite - vim.fn.strdisplaywidth(text)) / 2)) end
  local function zeile(text, hl_fn)
    local einr = mitte(text)
    zeilen[#zeilen + 1] = string.rep(" ", einr) .. text
    if hl_fn then hl_fn(#zeilen - 1, einr) end
  end

  local rahmen = "[╔╗╚╝═║]"
  for _, l in ipairs(logo) do
    zeile(l, function(z, einr)
      local pos = 1
      while pos <= #l do
        local ch = l:match("^[%z\1-\127\194-\244][\128-\191]*", pos)
        local hl = ch:match(rahmen) and "AshStartLogo2" or "AshStartLogo"
        marken[#marken + 1] = { z, einr + pos - 1, einr + pos - 1 + #ch, hl }
        pos = pos + #ch
      end
    end)
  end
  zeile("")
  zeile("A-Shell editor · without plugins", function(z, e) marken[#marken + 1] = { z, e, -1, "AshStartLeise" } end)
  zeile("")
  zeile("")

  local knopf_breite = 34
  for _, kn in ipairs(knoepfe) do
    local links = kn[2] .. "  " .. kn[3]
    local fuell = knopf_breite - vim.fn.strdisplaywidth(links) - 3
    local text = links .. string.rep(" ", fuell) .. " " .. kn[1] .. " "
    zeile(text, function(z, e)
      marken[#marken + 1] = { z, e, e + #kn[2], "AshAkzent" }
      marken[#marken + 1] = { z, e + #kn[2], e + #links, "AshStartText" }
      marken[#marken + 1] = { z, e + #text - #kn[1] - 2, e + #text, "AshStartTaste" }
      ziele[z + 1] = kn[4]
    end)
    zeile("")
  end

  local letzte = zuletzt(5)
  if #letzte > 0 then
    zeile("")
    zeile("Zuletzt", function(z, e) marken[#marken + 1] = { z, e, -1, "AshStartLeise" } end)
    zeile("")
    for i, p in ipairs(letzte) do
      local n = vim.fn.fnamemodify(p, ":~")
      if vim.fn.strdisplaywidth(n) > knopf_breite - 4 then n = "…" .. n:sub(-(knopf_breite - 6)) end
      local text = n .. string.rep(" ", knopf_breite - vim.fn.strdisplaywidth(n) - 3) .. " " .. i .. " "
      zeile(text, function(z, e)
        marken[#marken + 1] = { z, e, e + #text - 3, "AshStartLeise" }
        marken[#marken + 1] = { z, e + #text - 3, e + #text, "AshMenueTaste" }
        ziele[z + 1] = function() vim.cmd.edit(vim.fn.fnameescape(p)) end
      end)
      vim.keymap.set("n", tostring(i), function() vim.cmd.edit(vim.fn.fnameescape(p)) end,
                     { buffer = buf, nowait = true, silent = true })
    end
  end

  -- senkrecht mittig
  local oben = math.max(0, math.floor((vim.api.nvim_win_get_height(w) - #zeilen) / 2) - 1)
  local leer = {}
  for i = 1, oben do leer[i] = "" end
  vim.bo[buf].modifiable = true
  vim.api.nvim_buf_set_lines(buf, 0, -1, false, vim.list_extend(leer, zeilen))
  vim.bo[buf].modifiable = false
  vim.api.nvim_buf_clear_namespace(buf, ns, 0, -1)
  for _, m in ipairs(marken) do
    pcall(vim.api.nvim_buf_set_extmark, buf, ns, m[1] + oben, m[2],
          { end_col = m[3] >= 0 and m[3] or nil, end_row = m[3] < 0 and m[1] + oben + 1 or nil, hl_group = m[4] })
  end

  local function t(taste, fn) vim.keymap.set("n", taste, fn, { buffer = buf, nowait = true, silent = true }) end
  for _, kn in ipairs(knoepfe) do t(kn[1], kn[4]) end
  local function klick()
    local fn = ziele[vim.api.nvim_win_get_cursor(0)[1] - oben]
    if fn then fn() end
  end
  t("<CR>", klick)
  t("<LeftRelease>", klick)

  -- cursor on the first button
  local erste = math.huge
  for z in pairs(ziele) do erste = math.min(erste, z) end
  if erste < math.huge then pcall(vim.api.nvim_win_set_cursor, w, { erste + oben, 0 }) end

  vim.api.nvim_create_autocmd({ "VimResized", "WinResized" }, {
    buffer = buf, once = true,
    callback = function() vim.schedule(function()
      if vim.api.nvim_get_current_buf() == buf then M.zeigen() end
    end) end,
  })
end

-- cheat sheet: sections with { key, meaning }, set in two columns
local zettel = {
  { "Die drei Modi", {
    { "Esc", "Normal: bewegen, Befehle" }, { "i", "Schreiben: Text tippen" },
    { "v", "Select (or drag the mouse)" }, { "V", "ganze Zeilen markieren" } } },
  { "Alltag", {
    { "Strg+S", "speichern" }, { "Strg+Z", "undo (Ctrl+R redo)" },
    { "Strg+P", "Find file" }, { "Strg+E", "Dateibaum" },
    { "Strg+T", "Terminal" }, { "Strg+/", "Comment on/off" },
    { "Tab", "next open file" }, { "Shift+Tab", "previous open file" },
    { "Alt+↑/↓", "Move line" }, { "Strg+Pfeil", "Switch window" },
    { "Leertaste", "Menu with everything else" }, { "Leer q", "Close file" } } },
  { "Bearbeiten im Normalmodus", {
    { "dd", "Cut line" }, { "yy", "Copy line" },
    { "p", "einfuegen" }, { "u", "rueckgaengig" },
    { ".", "letzte Aenderung wiederholen" }, { "/", "suchen (n = weiter)" },
    { "*", "Search word under cursor" }, { "o / O", "new line below / above" },
    { "A", "ans Zeilenende schreiben" }, { "gg / G", "Start / end of file" },
    { "w / b", "Word forward / back" }, { "0 / $", "Zeilenanfang / -ende" } } },
  { "Code (with language server)", {
    { "K", "Info about the word" }, { "gd / F12", "Go to definition" },
    { "F2", "umbenennen" }, { "]d / [d", "next / previous error" },
    { "Tab", "Vorschlaege blaettern" }, { "Enter", "Vorschlag nehmen" },
    { "Strg+Leer", "Vorschlaege aufrufen" }, { "Leer c", "all code commands" } } },
}

function M.spickzettel()
  local TASTE, SPALTE = 11, 42
  local zeilen, marken = {}, {}
  for _, abschnitt in ipairs(zettel) do
    if #zeilen > 0 then zeilen[#zeilen + 1] = "" end
    zeilen[#zeilen + 1] = "  " .. abschnitt[1]
    marken[#marken + 1] = { #zeilen - 1, 2, -1, "Title" }
    local e = abschnitt[2]
    for i = 1, #e, 2 do
      local z, teile = #zeilen, { "  " }
      for j = i, math.min(i + 1, #e) do
        local start = #table.concat(teile)
        local taste = e[j][1] .. string.rep(" ", TASTE - vim.fn.strdisplaywidth(e[j][1]))
        local zelle = taste .. e[j][2]
        marken[#marken + 1] = { z, start, start + #e[j][1], "AshMenueTaste" }
        teile[#teile + 1] = zelle .. string.rep(" ", math.max(1, SPALTE - vim.fn.strdisplaywidth(zelle)))
      end
      zeilen[#zeilen + 1] = table.concat(teile)
    end
  end
  zeilen[#zeilen + 1] = ""
  zeilen[#zeilen + 1] = "  Space h shows this sheet · q or Esc closes"
  marken[#marken + 1] = { #zeilen - 1, 2, -1, "AshLeise" }

  local buf = vim.api.nvim_create_buf(false, true)
  vim.api.nvim_buf_set_lines(buf, 0, -1, false, zeilen)
  vim.bo[buf].modifiable = false
  for _, m in ipairs(marken) do
    vim.api.nvim_buf_set_extmark(buf, ns, m[1], m[2], {
      end_col = m[3] >= 0 and m[3] or nil, end_row = m[3] < 0 and m[1] + 1 or nil, hl_group = m[4] })
  end
  local breite = math.min(2 + 2 * SPALTE, vim.o.columns - 4)
  local hoehe = math.min(#zeilen, vim.o.lines - 4)
  local w = vim.api.nvim_open_win(buf, true, {
    relative = "editor", width = breite, height = hoehe, row = math.floor((vim.o.lines - hoehe) / 2) - 1,
    col = math.floor((vim.o.columns - breite) / 2), style = "minimal", border = "rounded",
    title = " 󰋖 Spickzettel ", title_pos = "center",
  })
  vim.wo[w].winhighlight = "Normal:NormalFloat"
  for _, taste in ipairs({ "q", "<Esc>" }) do
    vim.keymap.set("n", taste, "<cmd>close<cr>", { buffer = buf, nowait = true })
  end
end

vim.api.nvim_create_autocmd("VimEnter", {
  callback = function()
    if vim.fn.argc() == 0 and vim.api.nvim_buf_get_name(0) == "" and vim.fn.line2byte("$") == -1 then
      M.zeigen()
    end
  end,
})

return M
