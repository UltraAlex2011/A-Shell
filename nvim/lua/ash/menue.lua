-- Key menu: press Space, then a window at the bottom shows all
-- options. Replaces which-key; groups open a submenu.
local M = {}

local ns = vim.api.nvim_create_namespace("ash_menue")

local function zeichnen(eintraege, titel)
  local breite = 0
  for _, e in ipairs(eintraege) do
    breite = math.max(breite, vim.fn.strdisplaywidth(e[2]) + (e.kinder and 2 or 0))
  end
  local spalte = breite + 9
  local spalten = math.max(1, math.floor((vim.o.columns - 4) / spalte))
  local zeilen = math.ceil(#eintraege / spalten)
  spalten = math.ceil(#eintraege / zeilen)

  local text, marken = {}, {}
  for z = 1, zeilen do
    local teile, pos = { " " }, 1
    for s = 1, spalten do
      local e = eintraege[(s - 1) * zeilen + z]
      if e then
        local beschr = e.kinder and ("+" .. e[2]) or e[2]
        local zelle = string.format(" %-3s", e[1]) .. "➜ " .. beschr
        local fuell = spalte - vim.fn.strdisplaywidth(zelle)
        marken[#marken + 1] = { z - 1, pos + 1, pos + 1 + #e[1], "AshMenueTaste" }
        marken[#marken + 1] = { z - 1, pos + 4, pos + 4 + #"➜", "AshMenuePfeil" }
        if e.kinder then
          marken[#marken + 1] = { z - 1, pos + 4 + #"➜ ", pos + 4 + #"➜ " + #beschr, "AshMenueGruppe" }
        end
        teile[#teile + 1] = zelle .. string.rep(" ", math.max(fuell, 1))
        pos = pos + #zelle + math.max(fuell, 1)
      end
    end
    text[z] = table.concat(teile)
  end

  local buf = vim.api.nvim_create_buf(false, true)
  vim.api.nvim_buf_set_lines(buf, 0, -1, false, text)
  for _, m in ipairs(marken) do
    vim.api.nvim_buf_set_extmark(buf, ns, m[1], m[2], { end_col = m[3], hl_group = m[4] })
  end
  local win = vim.api.nvim_open_win(buf, false, {
    relative = "editor", row = vim.o.lines - zeilen - 4, col = 1,
    width = vim.o.columns - 4, height = zeilen, style = "minimal", border = "rounded",
    title = " " .. titel .. " ", title_pos = "left",
    footer = " Esc close · Backspace back ", footer_pos = "right", zindex = 250,
  })
  vim.wo[win].winhighlight = "Normal:NormalFloat"
  vim.cmd("redraw")
  return win, buf
end

-- entries: { { "f", "Find file", action }, { "c", "Code", kinder = {...} } }
function M.zeigen(eintraege, titel, zurueck)
  local win, buf = zeichnen(eintraege, titel)
  local ok, taste = pcall(vim.fn.getcharstr)
  pcall(vim.api.nvim_win_close, win, true)
  pcall(vim.api.nvim_buf_delete, buf, { force = true })
  if not ok or taste == "\27" then return end
  if taste == "\128kb" and zurueck then return zurueck() end
  for _, e in ipairs(eintraege) do
    if e[1] == taste or vim.keycode(e[1]) == taste then
      if e.kinder then
        return M.zeigen(e.kinder, titel .. " › " .. e[2], function() M.zeigen(eintraege, titel, zurueck) end)
      end
      if type(e[3]) == "function" then return e[3]() end
      return vim.api.nvim_feedkeys(vim.keycode(e[3]), "m", false)
    end
  end
end

return M
