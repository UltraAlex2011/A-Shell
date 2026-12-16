-- Basic settings: so that Neovim feels like a normal editor.
local o = vim.opt

o.number = true
o.relativenumber = false     -- normal line numbers are easier to read
o.cursorline = true
o.signcolumn = "yes"         -- fixed column, text does not jump for git/error signs
o.mouse = "a"                -- Maus klicken, markieren, scrollen
o.mousemodel = "extend"
o.clipboard = "unnamedplus"  -- y/p use the system clipboard (wl-copy)
o.termguicolors = true
o.showmode = false           -- the mode is shown in our own bar
o.laststatus = 3             -- one bar for all windows
o.showtabline = 2
o.cmdheight = 1
o.pumheight = 12
o.scrolloff = 6
o.sidescrolloff = 8
o.wrap = false
o.linebreak = true
o.breakindent = true
o.splitright = true
o.splitbelow = true
o.ignorecase = true
o.smartcase = true
o.inccommand = "split"       -- :%s/.../ shows matches live
o.expandtab = true
o.shiftwidth = 4
o.tabstop = 4
o.smartindent = true
o.undofile = true            -- undo survives closing
o.swapfile = false
o.updatetime = 300
o.timeoutlen = 600
o.confirm = true             -- instead of the "not saved" error there is a question
o.list = true
o.listchars = { tab = "» ", trail = "·", nbsp = "␣" }
o.fillchars = { eob = " ", fold = " ", foldopen = "\u{f0140}", foldclose = "\u{f0142}", foldsep = " ",
                vert = "│", horiz = "─" }
o.shortmess:append("sIcW")   -- no start message, no completion messages
o.completeopt = { "menu", "menuone", "noselect", "popup" }
o.foldlevelstart = 99
o.virtualedit = "block"
o.winborder = "rounded"      -- all floating windows (help, hover) with rounded corners
o.smoothscroll = true

-- Bundled old plugins that have their own replacements here or are not needed
for _, p in ipairs({ "netrw", "netrwPlugin", "tutor_mode_plugin", "gzip", "tarPlugin",
                     "zipPlugin", "2html_plugin", "rplugin" }) do
  vim.g["loaded_" .. p] = 1
end
