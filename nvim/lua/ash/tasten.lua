-- Key bindings. Everything important is behind the Space key (the menu shows it),
-- plus the usual shortcuts from other editors (Ctrl+S, Ctrl+Z, Ctrl+P ...).
local k = vim.keymap.set
local function lazy(mod, fn, ...)
  local args = { ... }
  return function() require(mod)[fn](unpack(args)) end
end
local lsp = vim.lsp.buf

-- menu behind the Space key
local menue = {
  { "e", "Dateibaum", lazy("ash.baum", "umschalten") },
  { "f", "Find file", lazy("ash.suche", "dateien") },
  { "g", "Text in files", lazy("ash.suche", "text") },
  { "r", "Zuletzt offen", lazy("ash.suche", "zuletzt") },
  { "b", "Open files", lazy("ash.suche", "puffer") },
  { "n", "New file", "<cmd>enew<cr>" },
  { "s", "Speichern", "<cmd>write<cr>" },
  { "q", "Close file", lazy("ash.kleines", "puffer_schliessen") },
  { "Q", "Alles beenden", "<cmd>confirm qall<cr>" },
  { "t", "Terminal", lazy("ash.terminal", "umschalten") },
  { "h", "Spickzettel", lazy("ash.start", "spickzettel") },
  { "c", "Code", kinder = {
    { "d", "Zur Definition", lsp.definition },
    { "r", "Umbenennen", lsp.rename },
    { "a", "Aktionen / Schnellhilfe", lsp.code_action },
    { "f", "Formatieren", function() lsp.format({ async = true }) end },
    { "i", "Info under cursor", lsp.hover },
    { "u", "Wo benutzt?", lsp.references },
    { "e", "All errors", lazy("ash.suche", "fehler") },
    { "l", "Errors in this line", vim.diagnostic.open_float },
  } },
  { "w", "Window", kinder = {
    { "v", "Rechts teilen", "<cmd>vsplit<cr>" },
    { "s", "Unten teilen", "<cmd>split<cr>" },
    { "c", "Close window", "<cmd>close<cr>" },
    { "o", "Only this window", "<cmd>only<cr>" },
    { "=", "Equal size", "<C-w>=" },
  } },
  { "o", "Optionen", kinder = {
    { "w", "Line wrap on/off", function() vim.wo.wrap = not vim.wo.wrap end },
    { "n", "Relative Nummern", function() vim.wo.relativenumber = not vim.wo.relativenumber end },
    { "s", "Rechtschreibung", function() vim.wo.spell = not vim.wo.spell; vim.bo.spelllang = "de,en" end },
    { "h", "Inlay-Hinweise", function() vim.lsp.inlay_hint.enable(not vim.lsp.inlay_hint.is_enabled()) end },
    { "k", "Open configuration", lazy("ash.baum", "open", vim.fn.stdpath("config")) },
  } },
  { "G", "Git", kinder = {
    { "d", "Aenderung zeigen", lazy("ash.git", "vorschau") },
    { "n", "Naechste Aenderung", lazy("ash.git", "springen", 1) },
    { "p", "Vorige Aenderung", lazy("ash.git", "springen", -1) },
    { "u", "Aenderung verwerfen", lazy("ash.git", "verwerfen") },
  } },
}
k("n", "<leader>", function() require("ash.menue").zeigen(menue, "Leertaste") end, { desc = "Menue" })
k("x", "<leader>", function()
  require("ash.menue").zeigen({
    { "c", "Comment on/off", "gc" },
    { "s", "Sortieren", ":sort<cr>" },
    { "a", "Code-Aktion", lsp.code_action },
  }, "Auswahl")
end)

-- Wie in anderen Editoren
k({ "n", "i", "x" }, "<C-s>", "<cmd>write<cr><esc>", { desc = "Speichern" })
k({ "n", "i" }, "<C-z>", "<cmd>undo<cr>", { desc = "Rueckgaengig" })
k("n", "<C-p>", lazy("ash.suche", "dateien"), { desc = "Find file" })
k("n", "<C-e>", lazy("ash.baum", "umschalten"), { desc = "Dateibaum" })
k({ "n", "t" }, "<C-t>", lazy("ash.terminal", "umschalten"), { desc = "Terminal" })
k("n", "<C-/>", "gcc", { remap = true, desc = "Kommentar" })
k("x", "<C-/>", "gc", { remap = true, desc = "Kommentar" })
k("n", "<C-_>", "gcc", { remap = true })
k("x", "<C-_>", "gc", { remap = true })
k("n", "<F2>", lsp.rename, { desc = "Umbenennen" })
k("n", "<F12>", lsp.definition, { desc = "Definition" })

-- switch open files like tabs
k("n", "<Tab>", "<cmd>bnext<cr>", { desc = "Next file" })
k("n", "<S-Tab>", "<cmd>bprevious<cr>", { desc = "Previous file" })

-- windows with Ctrl+Arrow/hjkl
for t, r in pairs({ h = "h", j = "j", k = "k", l = "l", Left = "h", Down = "j", Up = "k", Right = "l" }) do
  k("n", "<C-" .. t .. ">", "<C-w>" .. r)
end

-- move lines with Alt+j/k or Alt+Arrow
for _, t in ipairs({ { "j", "Down", "+1" }, { "k", "Up", "-2" } }) do
  for _, taste in ipairs({ "<A-" .. t[1] .. ">", "<A-" .. t[2] .. ">" }) do
    k("n", taste, "<cmd>m .".. t[3] .. "<cr>==")
    k("i", taste, "<esc><cmd>m .".. t[3] .. "<cr>==gi")
  end
end
k("x", "<A-j>", ":m '>+1<cr>gv=gv", { silent = true })
k("x", "<A-k>", ":m '<-2<cr>gv=gv", { silent = true })
k("x", "<A-Down>", ":m '>+1<cr>gv=gv", { silent = true })
k("x", "<A-Up>", ":m '<-2<cr>gv=gv", { silent = true })

-- Kleinigkeiten
k("n", "<Esc>", "<cmd>nohlsearch<cr><esc>")
k("x", "<", "<gv")
k("x", ">", ">gv")
k("n", "j", "v:count == 0 ? 'gj' : 'j'", { expr = true })   -- umgebrochene Zeilen einzeln
k("n", "k", "v:count == 0 ? 'gk' : 'k'", { expr = true })
k("x", "p", '"_dP')                                       -- pasting over a selection keeps the clipboard
k("t", "<Esc><Esc>", "<C-\\><C-n>", { desc = "Terminal: Normalmodus" })
k("n", "]d", function() vim.diagnostic.jump({ count = 1, float = true }) end)
k("n", "[d", function() vim.diagnostic.jump({ count = -1, float = true }) end)
