# Neovim (eigener Editor-Aufbau)

Ersetzt LazyVim (am 30.09.2026 gelöscht, samt lazy.nvim, Mason und 30 Plugins).
Eigene Konfiguration **ohne Plugins und ohne Downloads**: alles nutzt nur, was Neovim
(≥ 0.11) selbst mitbringt. Liegt in `nvim/`, Symlink `~/.config/nvim` (aus `verlinken.sh`).
Start ≈ 17 ms, RAM wie nacktes Neovim (≈ 30–40 MB je Fenster), siehe [[RAM-Budget]].

## Bedienung
- **Leertaste** öffnet unten ein Menü mit allem (Nachbau von which-key): Dateibaum `e`,
  Datei suchen `f`, Text in Dateien `g`, zuletzt offen `r`, offene Dateien `b`, speichern `s`,
  Datei schließen `q`, Terminal `t`, Spickzettel `h`, Gruppen Code `c`, Fenster `w`,
  Optionen `o`, Git `G`. Rücktaste = eine Ebene zurück, Esc = zu.
- **Wie andere Editoren**: Strg+S speichern, Strg+Z rückgängig, Strg+P Datei suchen,
  Strg+E Baum, Strg+T Terminal, Strg+/ Kommentar, Tab/Shift+Tab offene Dateien,
  Alt+↑/↓ Zeile verschieben, Strg+Pfeil Fenster, F2 umbenennen, F12 Definition. Maus überall an,
  `y`/`p` gehen in die System-Zwischenablage.
- **Spickzettel** (Leertaste h): Modi, Alltag, wichtigste Vim-Befehle, Code-Tasten.

## Teile (`nvim/lua/ash/`)
| Datei | Aufgabe | ersetzt |
|---|---|---|
| `optionen.lua` | Grundeinstellungen, alte Runtime-Plugins (netrw …) aus | – |
| `farben.lua` + `colors/a-shell.lua` | Farbschema aus der Theme-Palette, live | tokyonight/catppuccin |
| `leiste.lua` | Statusleiste (Modus, Datei, Git, Fehler, LSP) + klickbare Datei-Tabs | lualine, bufferline |
| `menue.lua`, `tasten.lua` | Leertasten-Menü, alle Tasten | which-key |
| `baum.lua` | Dateibaum links, Löschen in den Papierkorb (Freedesktop-Format) | neo-tree/netrw |
| `suche.lua` | Schnellsuche mit Vorschau: Dateien, Text, zuletzt, offene, Fehler | telescope/snacks-picker |
| `code.lua` | Treesitter-Färbung, LSP über `vim.lsp.config`, Vervollständigung | lspconfig, mason, blink.cmp |
| `git.lua` | Git-Zeichen am Rand (auch ungespeichert, `vim.text.diff` gegen den Index) | gitsigns |
| `terminal.lua` | schwebendes Terminal, läuft versteckt weiter | toggleterm |
| `kleines.lua` | Auto-Klammern, Kopier-Blinken, Cursor merken, Ordner beim Speichern anlegen | mini.pairs u. a. |
| `start.lua` | Startseite (NVIM-Logo, Knöpfe, zuletzt offen) + Spickzettel | snacks-dashboard |
| `symbole.lua` | Datei-Symbole aus der Nerd-Schrift der Shell | mini.icons |

## Farben
- `app-farben.py` schreibt bei jedem Theme-Wechsel `nvim/palette.lua` (6 Rollen + 16 Terminalfarben,
  nicht im Repo). `farben.lua` beobachtet den Ordner (`vim.uv` fs_event) → offene Neovims färben
  sich sofort um. Schalter „App-Theming › nvim“ aus = Datei weg = eingebaute Palette.
- Syntax nimmt die Theme-Farben; **Signalfarben** (Fehler, Warnung, Git, Diff) nehmen bei grauen
  Themes (Sättigung < 0,2) die eingebaute bunte Palette, sonst wären Fehler nicht zu sehen.

## Sprachserver
Nur wenn das Programm schon auf dem System liegt (nichts wird geladen): qmlls (Qt6, für die
Shell), lua-language-server, pyright/basedpyright, clangd, bash-language-server, rust-analyzer,
gopls, nixd/nil, typescript-language-server. Ohne Server: Wortvorschläge aus offenen Dateien
nach 3 Buchstaben.

## Fallen
- Treesitter nur für die mitgelieferten Parser (c, lua, vim, vimdoc, markdown, query); alles andere
  klassische Syntax. Die alten, von nvim-treesitter geladenen Parser sind mit gelöscht.
- Nerd-Symbole im Quelltext immer als `\u{f0…}` schreiben: rohe Zeichen aus dem BMP-Privatbereich
  gingen beim Schreiben verloren (leere Strings).
- Suche: Eingabe über `nvim_buf_attach` statt `TextChangedI` (das kommt erst in Tipp-Pausen, Enter
  nach schnellem Tippen/Einfügen nahm sonst alte Treffer); vor Enter wird noch einmal gefiltert.
- Headless-Tests: `startinsert` greift ohne UI nicht, `-c`-Befehle laufen vor `VimEnter`.
- Jeder Teil wird in `init.lua` per `pcall` geladen – ein kaputter Teil legt den Editor nicht lahm.
