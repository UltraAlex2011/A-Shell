-- Status bar at the bottom and tab bar at the top (open files, clickable).
local M = {}

local modi = {
  n = { "NORMAL", "N" }, no = { "NORMAL", "N" }, i = { "SCHREIBEN", "I" }, ic = { "SCHREIBEN", "I" },
  v = { "MARKIEREN", "V" }, V = { "ZEILEN", "V" }, ["\22"] = { "BLOCK", "V" },
  s = { "AUSWAHL", "V" }, S = { "AUSWAHL", "V" }, R = { "ERSETZEN", "R" }, Rv = { "ERSETZEN", "R" },
  c = { "BEFEHL", "C" }, t = { "TERMINAL", "T" }, nt = { "NORMAL", "N" },
}

local function esc(s) return (s:gsub("%%", "%%%%")) end

local function name(buf)
  local n = vim.api.nvim_buf_get_name(buf)
  if n == "" then return "[Neu]" end
  return vim.fn.fnamemodify(n, ":t")
end

local function symbol(buf)
  local ok, ft = pcall(function() return vim.bo[buf].filetype end)
  return require("ash.symbole").fuer(name(buf), ok and ft or "")
end

function M.status()
  local mode = vim.api.nvim_get_mode().mode
  local m = modi[mode] or modi[mode:sub(1, 1)] or { mode, "N" }
  local buf = vim.api.nvim_get_current_buf()
  local teile = {}
  local function add(hl, text) teile[#teile + 1] = "%#" .. hl .. "#" .. text end

  add("AshModus" .. m[2], "  " .. m[1] .. " ")
  add("AshLeisteHell", " " .. symbol(buf) .. " " .. esc(name(buf)))
  if vim.bo.modified then add("AshTabGeaendert", " ●") end
  if vim.bo.readonly or not vim.bo.modifiable then add("AshLeisteFehler", " \u{f033e}") end
  add("AshLeisteHell", " ")

  local git = vim.b.ash_git
  if git and git.zweig then
    add("AshLeisteAkzent", "  \u{f062c} " .. esc(git.zweig))
    if git.neu > 0 then add("AshLeisteGruen", " +" .. git.neu) end
    if git.geaendert > 0 then add("AshLeisteBlau", " ~" .. git.geaendert) end
    if git.weg > 0 then add("AshLeisteFehler", " -" .. git.weg) end
  end

  add("AshLeiste", "%=")

  local d = vim.diagnostic.count(0)
  local S = vim.diagnostic.severity
  if (d[S.ERROR] or 0) > 0 then add("AshLeisteFehler", "\u{f0159} " .. d[S.ERROR] .. " ") end
  if (d[S.WARN] or 0) > 0 then add("AshLeisteWarn", "\u{f0026} " .. d[S.WARN] .. " ") end

  local lsp = {}
  for _, c in ipairs(vim.lsp.get_clients({ bufnr = buf })) do lsp[#lsp + 1] = c.name end
  if #lsp > 0 then add("AshLeisteLeise", "\u{f0169} " .. esc(table.concat(lsp, ",")) .. "  ") end

  if vim.bo.filetype ~= "" then add("AshLeisteLeise", vim.bo.filetype .. "  ") end
  add("AshLeisteHell", " %l:%c ")
  add("AshModus" .. m[2], " %P ")
  return table.concat(teile)
end

-- Tab bar: every loaded file is a tab; click = go there, click on the x = close
function M.tabs()
  local aktuell = vim.api.nvim_get_current_buf()
  local teile = {}
  for _, b in ipairs(vim.api.nvim_list_bufs()) do
    if vim.bo[b].buflisted then
      local aktiv = b == aktuell
      local geaendert = vim.bo[b].modified
      local hl = aktiv and "AshTabAktiv" or "AshTab"
      teile[#teile + 1] = (aktiv and "%#AshTabStrich#▎" or "%#AshTab# ")
        .. "%" .. b .. "@v:lua.require'ash.leiste'.klick@"
        .. "%#" .. hl .. "#" .. symbol(b) .. " " .. esc(name(b)) .. " %X"
        .. (geaendert and ("%#" .. (aktiv and "AshTabGeaendertAktiv" or "AshTabGeaendert") .. "#● ")
            or ("%" .. b .. "@v:lua.require'ash.leiste'.zu@%#" .. hl .. "#󰅖 %X"))
    end
  end
  return table.concat(teile) .. "%#TabLineFill#%="
    .. (vim.fn.tabpagenr("$") > 1 and ("%#AshTab# Tab " .. vim.fn.tabpagenr() .. "/" .. vim.fn.tabpagenr("$") .. " ") or "")
end

function M.klick(b, _, taste)
  if taste == "m" then return M.zu(b) end
  if vim.api.nvim_buf_is_valid(b) then vim.api.nvim_set_current_buf(b) end
end

function M.zu(b) require("ash.kleines").puffer_schliessen(b) end

vim.o.statusline = "%!v:lua.require'ash.leiste'.status()"
vim.o.tabline = "%!v:lua.require'ash.leiste'.tabs()"

vim.api.nvim_create_autocmd({ "DiagnosticChanged", "LspAttach", "LspDetach" }, {
  callback = function() vim.cmd("redrawstatus") end,
})

return M
