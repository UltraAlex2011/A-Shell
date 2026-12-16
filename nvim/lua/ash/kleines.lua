-- Small helpers: brackets close themselves, copied text flashes briefly,
-- The cursor is back where it was on opening, files close cleanly.
local M = {}
local k = vim.keymap.set
local au = vim.api.nvim_create_autocmd

-- ---------- Automatische Klammern -------------------------------------------
local paare = { ["("] = ")", ["["] = "]", ["{"] = "}", ['"'] = '"', ["'"] = "'", ["`"] = "`" }
local zu = { [")"] = true, ["]"] = true, ["}"] = true }

local function umfeld()
  local z = vim.api.nvim_get_current_line()
  local c = vim.fn.col(".")
  return z:sub(c - 1, c - 1), z:sub(c, c)
end

for auf, ende in pairs(paare) do
  k("i", auf, function()
    local vor, nach = umfeld()
    if auf == ende then
      if nach == auf then return "<Right>" end               -- jump over the closing character
      if vor:match("[%w\\]") then return auf end              -- don't, \" usw.
    end
    if nach ~= "" and nach:match("[%w]") then return auf end
    return auf .. ende .. "<C-g>U<Left>"
  end, { expr = true, replace_keycodes = true })
end
for ende in pairs(zu) do
  k("i", ende, function()
    local _, nach = umfeld()
    return nach == ende and "<C-g>U<Right>" or ende
  end, { expr = true })
end
k("i", "<BS>", function()
  local vor, nach = umfeld()
  if paare[vor] and paare[vor] == nach then return "<BS><Del>" end
  return "<BS>"
end, { expr = true })

-- Enter between {} / [] / () opens an indented block (called from code.lua)
function M.enter()
  local vor, nach = umfeld()
  if paare[vor] and paare[vor] == nach and zu[nach] then return "<CR><C-o>O" end
  return "<CR>"
end

-- ---------- Close file, window stays ----------------------------------
function M.puffer_schliessen(buf)
  buf = (buf and buf ~= 0) and buf or vim.api.nvim_get_current_buf()
  if vim.bo[buf].modified then
    local w = vim.fn.confirm("Aenderungen in " .. vim.fn.fnamemodify(vim.api.nvim_buf_get_name(buf), ":t")
                             .. " speichern?", "&Ja\n&Nein\n&Abbrechen", 3)
    if w == 1 then vim.api.nvim_buf_call(buf, function() vim.cmd("write") end)
    elseif w ~= 2 then return end
  end
  -- switch to another file in every window with this buffer
  local andere
  for _, b in ipairs(vim.api.nvim_list_bufs()) do
    if b ~= buf and vim.bo[b].buflisted then andere = b end
  end
  for _, w in ipairs(vim.fn.win_findbuf(buf)) do
    vim.api.nvim_win_call(w, function()
      if andere then vim.api.nvim_win_set_buf(w, andere) else vim.cmd("enew") end
    end)
  end
  pcall(vim.api.nvim_buf_delete, buf, { force = true })
  if not andere then pcall(function() require("ash.start").zeigen() end) end
end

-- ---------- Automatiken -------------------------------------------------------
au("TextYankPost", { callback = function() vim.hl.on_yank({ timeout = 180 }) end })

au("BufReadPost", {
  callback = function(a)
    local m = vim.api.nvim_buf_get_mark(a.buf, '"')
    if m[1] > 1 and m[1] <= vim.api.nvim_buf_line_count(a.buf) and vim.bo[a.buf].filetype ~= "gitcommit" then
      pcall(vim.api.nvim_win_set_cursor, 0, m)
    end
  end,
})

-- create missing folders on save
au("BufWritePre", {
  callback = function(a)
    if a.match:match("^%w%w+:[\\/][\\/]") then return end
    vim.fn.mkdir(vim.fn.fnamemodify(vim.uv.fs_realpath(a.match) or a.match, ":p:h"), "p")
  end,
})

-- file changed outside? reload
au({ "FocusGained", "TermClose", "TermLeave" }, { command = "silent! checktime" })

au("VimResized", { command = "tabdo wincmd =" })

-- close help, quickfix list etc. with q
au("FileType", {
  pattern = { "help", "qf", "man", "checkhealth", "lspinfo" },
  callback = function(a)
    vim.bo[a.buf].buflisted = false
    k("n", "q", "<cmd>close<cr>", { buffer = a.buf, silent = true })
  end,
})

-- text files: wrap + spell check
au("FileType", {
  pattern = { "markdown", "text", "gitcommit" },
  callback = function() vim.wo.wrap = true; vim.wo.spell = false end,
})

-- terminal without line numbers
au("TermOpen", {
  callback = function()
    vim.wo.number, vim.wo.relativenumber, vim.wo.signcolumn = false, false, "no"
  end,
})

return M
