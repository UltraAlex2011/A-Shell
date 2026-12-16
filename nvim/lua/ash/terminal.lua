-- Floating terminal (Ctrl+T or Space t). Keeps running when it is closed.
local M = {}
local buf, win

function M.umschalten()
  if win and vim.api.nvim_win_is_valid(win) then
    vim.api.nvim_win_close(win, true)
    win = nil
    return
  end
  local neu = not (buf and vim.api.nvim_buf_is_valid(buf))
  if neu then buf = vim.api.nvim_create_buf(false, true) end
  local b = math.floor(vim.o.columns * 0.8)
  local h = math.floor(vim.o.lines * 0.7)
  win = vim.api.nvim_open_win(buf, true, {
    relative = "editor", width = b, height = h, row = math.floor((vim.o.lines - h) / 2) - 1,
    col = math.floor((vim.o.columns - b) / 2), style = "minimal", border = "rounded",
    title = " \u{f018d} Terminal ", title_pos = "center", footer = " Strg+T verstecken · Esc Esc Textmodus ",
    footer_pos = "right",
  })
  vim.wo[win].winhighlight = "Normal:Normal,FloatBorder:FloatBorder"
  if neu then
    vim.fn.jobstart({ vim.o.shell }, {
      term = true,
      on_exit = function()
        vim.schedule(function()
          if win and vim.api.nvim_win_is_valid(win) then vim.api.nvim_win_close(win, true) end
          if buf and vim.api.nvim_buf_is_valid(buf) then vim.api.nvim_buf_delete(buf, { force = true }) end
          buf, win = nil, nil
        end)
      end,
    })
    vim.bo[buf].filetype = "ash_terminal"
  end
  vim.cmd("startinsert")
end

return M
