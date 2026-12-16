-- Code help only with what Neovim can do by itself: Treesitter highlighting,
-- language servers (vim.lsp), completion while typing, error display.
-- Language servers are only started if the program is on the system.

-- Highlighting: Treesitter where Neovim brings a parser, otherwise classic syntax
vim.api.nvim_create_autocmd("FileType", {
  callback = function(a)
    if vim.bo[a.buf].buftype ~= "" then return end
    if pcall(vim.treesitter.start, a.buf) then
      vim.wo.foldmethod = "expr"
      vim.wo.foldexpr = "v:lua.vim.treesitter.foldexpr()"
    end
  end,
})

-- Fehleranzeige
vim.diagnostic.config({
  severity_sort = true,
  underline = true,
  update_in_insert = false,
  virtual_text = { spacing = 2, prefix = "●", source = "if_many" },
  float = { border = "rounded", source = "if_many", header = "" },
  signs = { text = {
    [vim.diagnostic.severity.ERROR] = "\u{f0159}", [vim.diagnostic.severity.WARN] = "\u{f0026}",
    [vim.diagnostic.severity.INFO] = "\u{f02fc}", [vim.diagnostic.severity.HINT] = "󰌵",
  } },
})

-- Sprachserver: Name -> Befehl, Dateitypen, Projektmarker
local server = {
  qmlls = { cmd = { "qmlls6" }, alt = { "qmlls", "/usr/lib/qt6/bin/qmlls" }, filetypes = { "qml", "qmljs" },
            root_markers = { "shell.qml", ".qmlls.ini", ".git" } },
  lua_ls = { cmd = { "lua-language-server" }, filetypes = { "lua" }, root_markers = { ".luarc.json", ".git" },
             settings = { Lua = { runtime = { version = "LuaJIT" }, diagnostics = { globals = { "vim" } },
                                  workspace = { checkThirdParty = false, library = { vim.env.VIMRUNTIME } },
                                  telemetry = { enable = false } } } },
  pyright = { cmd = { "pyright-langserver", "--stdio" }, alt = { "basedpyright-langserver" },
              filetypes = { "python" }, root_markers = { "pyproject.toml", "setup.py", ".git" } },
  clangd = { cmd = { "clangd" }, filetypes = { "c", "cpp" }, root_markers = { "compile_commands.json", ".git" } },
  bashls = { cmd = { "bash-language-server", "start" }, filetypes = { "sh", "bash" }, root_markers = { ".git" } },
  rust_analyzer = { cmd = { "rust-analyzer" }, filetypes = { "rust" }, root_markers = { "Cargo.toml", ".git" } },
  gopls = { cmd = { "gopls" }, filetypes = { "go" }, root_markers = { "go.mod", ".git" } },
  nixd = { cmd = { "nixd" }, alt = { "nil" }, filetypes = { "nix" }, root_markers = { "flake.nix", ".git" } },
  ts_ls = { cmd = { "typescript-language-server", "--stdio" },
            filetypes = { "javascript", "typescript", "javascriptreact", "typescriptreact" },
            root_markers = { "package.json", "tsconfig.json", ".git" } },
}

for name, s in pairs(server) do
  local prog = s.cmd[1]
  if vim.fn.executable(prog) ~= 1 then
    for _, a in ipairs(s.alt or {}) do
      if vim.fn.executable(a) == 1 then prog = a; break end
    end
  end
  if vim.fn.executable(prog) == 1 then
    s.cmd[1] = prog
    s.alt = nil
    vim.lsp.config(name, s)
    vim.lsp.enable(name)
  end
end

-- On attach: completion while typing, mark spots
vim.api.nvim_create_autocmd("LspAttach", {
  callback = function(a)
    local c = vim.lsp.get_client_by_id(a.data.client_id)
    if not c then return end
    if c:supports_method("textDocument/completion") then
      vim.lsp.completion.enable(true, c.id, a.buf, { autotrigger = true })
    end
    if c:supports_method("textDocument/documentHighlight") then
      local g = vim.api.nvim_create_augroup("ash_lsp_markieren_" .. a.buf, { clear = true })
      vim.api.nvim_create_autocmd({ "CursorHold" }, { buffer = a.buf, group = g, callback = vim.lsp.buf.document_highlight })
      vim.api.nvim_create_autocmd({ "CursorMoved", "InsertEnter" }, { buffer = a.buf, group = g,
                                                                      callback = vim.lsp.buf.clear_references })
    end
    vim.keymap.set("n", "K", vim.lsp.buf.hover, { buffer = a.buf, desc = "Info" })
    vim.keymap.set("n", "gd", vim.lsp.buf.definition, { buffer = a.buf, desc = "Definition" })
  end,
})

-- completion also without a language server: words from open files
-- (after 3 letters). Enter takes, Tab/Shift+Tab pages, Ctrl+Space calls it.
local k = vim.keymap.set
k("i", "<Tab>", function()
  if vim.fn.pumvisible() == 1 then return "<C-n>" end
  return "<Tab>"
end, { expr = true })
k("i", "<S-Tab>", function() return vim.fn.pumvisible() == 1 and "<C-p>" or "<S-Tab>" end, { expr = true })
k("i", "<CR>", function()
  if vim.fn.pumvisible() == 1 and vim.fn.complete_info({ "selected" }).selected ~= -1 then return "<C-y>" end
  return require("ash.kleines").enter()
end, { expr = true })
k("i", "<C-Space>", function()
  if next(vim.lsp.get_clients({ bufnr = 0 })) then vim.lsp.completion.get() else
    vim.api.nvim_feedkeys(vim.keycode("<C-n>"), "n", false)
  end
end)

vim.api.nvim_create_autocmd("TextChangedI", {
  callback = function(a)
    if vim.fn.pumvisible() == 1 or vim.bo[a.buf].buftype ~= "" then return end
    if next(vim.lsp.get_clients({ bufnr = a.buf, method = "textDocument/completion" })) then return end
    local vorher = vim.api.nvim_get_current_line():sub(1, vim.fn.col(".") - 1)
    if vorher:match("[%w_]+$") and #vorher:match("[%w_]+$") == 3 then
      vim.api.nvim_feedkeys(vim.keycode("<C-n>"), "n", false)
    end
  end,
})
vim.opt.complete = { ".", "w", "b" }
