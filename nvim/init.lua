-- A-Shell Neovim: own configuration without plugins and without downloads.
-- Everything is in lua/ash/, description in Doku/Bauteile/Neovim.md.
-- Every part loads on its own (pcall): if one breaks, the editor stays usable.
vim.g.mapleader = " "
vim.g.maplocalleader = " "

for _, teil in ipairs({ "optionen", "farben", "leiste", "tasten", "baum", "suche",
                        "terminal", "code", "git", "kleines", "start" }) do
  local ok, fehler = pcall(require, "ash." .. teil)
  if not ok then
    vim.schedule(function()
      vim.notify("ash." .. teil .. ": " .. tostring(fehler), vim.log.levels.ERROR)
    end)
  end
end
