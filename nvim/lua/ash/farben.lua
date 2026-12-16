-- Color scheme "a-shell". The palette comes from palette.lua if it exists;
-- otherwise the built-in one applies. Open Neovims recolor immediately on a change.
local M = {}

local wurzel = vim.fn.stdpath("config")
local datei = wurzel .. "/palette.lua"

-- Built-in palette (dark, blue accent) - the same keys as the shell's
M.standard = {
  bg = "#14161c", surface = "#1d2029", surfaceAlt = "#2a2e3a",
  text = "#dde1ea", textMuted = "#8a90a0", accent = "#8fb3ff",
  c = { "#1d2029", "#f07884", "#9bd48c", "#e8c882", "#8fb3ff", "#c9a2f0", "#7fd4d0", "#c8ccd6",
        "#454b5c", "#ff95a0", "#b4e8a5", "#f5dba0", "#b0caff", "#dcbcff", "#9ee8e4", "#eef0f5" },
}

local function hex(f) return tonumber(f:sub(2, 3), 16), tonumber(f:sub(4, 5), 16), tonumber(f:sub(6, 7), 16) end

-- put a with share t over b (0 = only b, 1 = only a)
function M.mischen(a, b, t)
  local r1, g1, b1 = hex(a)
  local r2, g2, b2 = hex(b)
  local function k(x, y) return math.floor(x * t + y * (1 - t) + 0.5) end
  return string.format("#%02x%02x%02x", k(r1, r2), k(g1, g2), k(b1, b2))
end

function M.saettigung(f)
  local r, g, b = hex(f)
  local hi, lo = math.max(r, g, b), math.min(r, g, b)
  return hi == 0 and 0 or (hi - lo) / hi
end

function M.palette()
  local ok, p = pcall(dofile, datei)
  if not ok or type(p) ~= "table" then return M.standard end
  for k, v in pairs(M.standard) do
    if p[k] == nil then p[k] = v end
  end
  return p
end

function M.anwenden()
  local p = M.palette()
  M.p = p
  local c, bg, fl, fl2, tx, mu, ak = p.c, p.bg, p.surface, p.surfaceAlt, p.text, p.textMuted, p.accent
  local rot, gruen, gelb, blau, lila, cyan = c[2], c[3], c[4], c[5], c[6], c[7]
  local m = M.mischen
  -- Signal colors (error, warning, git) must stay distinguishable:
  -- with gray themes they come from the built-in palette
  local function signal(i)
    return M.saettigung(c[i]) < 0.2 and M.standard.c[i] or c[i]
  end
  local s_rot, s_gruen, s_gelb, s_blau = signal(2), signal(3), signal(4), signal(5)

  vim.cmd("hi clear")
  vim.g.colors_name = "a-shell"
  local h = function(g, w) vim.api.nvim_set_hl(0, g, w) end

  local gruppen = {
    -- Editor
    Normal = { fg = tx, bg = bg }, NormalNC = { fg = tx, bg = bg },
    NormalFloat = { fg = tx, bg = fl }, FloatBorder = { fg = m(ak, fl, 0.6), bg = fl },
    FloatTitle = { fg = bg, bg = ak, bold = true }, FloatFooter = { fg = mu, bg = fl },
    Cursor = { fg = bg, bg = ak }, CursorLine = { bg = m(fl, bg, 0.7) }, CursorColumn = { link = "CursorLine" },
    LineNr = { fg = m(mu, bg, 0.55) }, CursorLineNr = { fg = ak, bold = true },
    SignColumn = { bg = bg }, FoldColumn = { fg = mu, bg = bg }, Folded = { fg = mu, bg = fl },
    ColorColumn = { bg = fl }, NonText = { fg = m(mu, bg, 0.35) }, Whitespace = { fg = m(mu, bg, 0.35) },
    EndOfBuffer = { fg = bg }, Conceal = { fg = mu },
    Visual = { bg = m(ak, bg, 0.25) }, VisualNOS = { link = "Visual" },
    Search = { fg = bg, bg = m(gelb, bg, 0.85) }, IncSearch = { fg = bg, bg = ak, bold = true },
    CurSearch = { link = "IncSearch" }, Substitute = { fg = bg, bg = rot },
    MatchParen = { fg = ak, bg = fl2, bold = true },
    WinSeparator = { fg = fl2, bg = bg }, VertSplit = { link = "WinSeparator" },
    Pmenu = { fg = tx, bg = fl }, PmenuSel = { fg = bg, bg = ak, bold = true },
    PmenuSbar = { bg = fl }, PmenuThumb = { bg = fl2 }, PmenuKind = { fg = lila, bg = fl },
    PmenuExtra = { fg = mu, bg = fl }, PmenuMatch = { fg = ak, bold = true }, PmenuMatchSel = { fg = bg, bold = true },
    WildMenu = { link = "PmenuSel" },
    StatusLine = { fg = tx, bg = fl }, StatusLineNC = { fg = mu, bg = fl },
    TabLine = { fg = mu, bg = fl }, TabLineFill = { bg = fl }, TabLineSel = { fg = tx, bg = bg, bold = true },
    WinBar = { fg = mu, bg = bg }, WinBarNC = { fg = mu, bg = bg },
    Title = { fg = ak, bold = true }, Directory = { fg = ak },
    ErrorMsg = { fg = s_rot, bold = true }, WarningMsg = { fg = s_gelb }, MoreMsg = { fg = s_gruen }, Question = { fg = ak },
    ModeMsg = { fg = tx, bold = true }, QuickFixLine = { bg = fl2 },
    SpellBad = { sp = rot, undercurl = true }, SpellCap = { sp = gelb, undercurl = true },
    SpellRare = { sp = lila, undercurl = true }, SpellLocal = { sp = cyan, undercurl = true },
    DiffAdd = { bg = m(s_gruen, bg, 0.18) }, DiffDelete = { fg = m(s_rot, bg, 0.6), bg = m(s_rot, bg, 0.14) },
    DiffChange = { bg = m(s_blau, bg, 0.14) }, DiffText = { bg = m(s_blau, bg, 0.32) },
    Added = { fg = s_gruen }, Changed = { fg = s_blau }, Removed = { fg = s_rot },

    -- Syntax
    Comment = { fg = m(mu, bg, 0.85), italic = true },
    Constant = { fg = gelb }, String = { fg = gruen }, Character = { fg = gruen },
    Number = { fg = gelb }, Boolean = { fg = gelb, bold = true }, Float = { fg = gelb },
    Identifier = { fg = tx }, Function = { fg = ak },
    Statement = { fg = lila }, Keyword = { fg = lila, italic = true }, Conditional = { fg = lila },
    Repeat = { fg = lila }, Label = { fg = cyan }, Operator = { fg = m(cyan, tx, 0.6) }, Exception = { fg = rot },
    PreProc = { fg = rot }, Include = { fg = lila }, Define = { fg = lila }, Macro = { fg = rot },
    Type = { fg = cyan }, StorageClass = { fg = lila }, Structure = { fg = cyan }, Typedef = { fg = cyan },
    Special = { fg = blau }, SpecialChar = { fg = m(gelb, rot, 0.5) }, Delimiter = { fg = m(mu, tx, 0.6) },
    Tag = { fg = ak }, Underlined = { underline = true }, Todo = { fg = bg, bg = gelb, bold = true },
    Error = { fg = rot }, Bold = { bold = true }, Italic = { italic = true },

    -- Treesitter
    ["@variable"] = { fg = tx }, ["@variable.builtin"] = { fg = rot, italic = true },
    ["@variable.parameter"] = { fg = m(gelb, tx, 0.45) }, ["@variable.member"] = { fg = m(cyan, tx, 0.6) },
    ["@property"] = { fg = m(cyan, tx, 0.6) }, ["@constant.builtin"] = { fg = gelb, bold = true },
    ["@module"] = { fg = cyan }, ["@string.escape"] = { fg = cyan }, ["@string.regexp"] = { fg = cyan },
    ["@string.special.url"] = { fg = ak, underline = true },
    ["@function.builtin"] = { fg = cyan }, ["@function.call"] = { fg = ak },
    ["@function.method.call"] = { fg = ak }, ["@constructor"] = { fg = cyan },
    ["@keyword.function"] = { fg = lila, italic = true }, ["@keyword.return"] = { fg = lila, bold = true },
    ["@keyword.import"] = { fg = lila }, ["@punctuation.bracket"] = { fg = m(mu, tx, 0.7) },
    ["@punctuation.delimiter"] = { fg = m(mu, tx, 0.7) }, ["@tag"] = { fg = ak },
    ["@tag.attribute"] = { fg = cyan, italic = true }, ["@tag.delimiter"] = { fg = mu },
    ["@markup.heading"] = { fg = ak, bold = true }, ["@markup.heading.1"] = { fg = ak, bold = true },
    ["@markup.heading.2"] = { fg = lila, bold = true }, ["@markup.heading.3"] = { fg = cyan, bold = true },
    ["@markup.strong"] = { bold = true }, ["@markup.italic"] = { italic = true },
    ["@markup.link"] = { fg = ak }, ["@markup.link.url"] = { fg = mu, underline = true },
    ["@markup.raw"] = { fg = gruen }, ["@markup.list"] = { fg = ak }, ["@markup.quote"] = { fg = mu, italic = true },
    ["@comment.todo"] = { link = "Todo" }, ["@comment.note"] = { fg = bg, bg = blau, bold = true },
    ["@comment.warning"] = { fg = bg, bg = gelb, bold = true }, ["@comment.error"] = { fg = bg, bg = rot, bold = true },
    ["@lsp.type.parameter"] = { link = "@variable.parameter" }, ["@lsp.type.property"] = { link = "@property" },
    ["@lsp.mod.deprecated"] = { strikethrough = true },

    -- Diagnose
    DiagnosticError = { fg = s_rot }, DiagnosticWarn = { fg = s_gelb }, DiagnosticInfo = { fg = s_blau },
    DiagnosticHint = { fg = cyan }, DiagnosticOk = { fg = s_gruen },
    DiagnosticVirtualTextError = { fg = s_rot, bg = m(s_rot, bg, 0.1) },
    DiagnosticVirtualTextWarn = { fg = s_gelb, bg = m(s_gelb, bg, 0.1) },
    DiagnosticVirtualTextInfo = { fg = s_blau, bg = m(s_blau, bg, 0.1) },
    DiagnosticVirtualTextHint = { fg = cyan, bg = m(cyan, bg, 0.1) },
    DiagnosticUnderlineError = { sp = s_rot, undercurl = true }, DiagnosticUnderlineWarn = { sp = s_gelb, undercurl = true },
    DiagnosticUnderlineInfo = { sp = s_blau, undercurl = true }, DiagnosticUnderlineHint = { sp = cyan, undercurl = true },
    LspReferenceText = { bg = fl2 }, LspReferenceRead = { bg = fl2 }, LspReferenceWrite = { bg = fl2, underline = true },
    LspInlayHint = { fg = m(mu, bg, 0.7), italic = true }, LspSignatureActiveParameter = { fg = ak, bold = true },

    -- own parts (bar, tree, search, start, menu, git)
    AshAkzent = { fg = ak }, AshLeise = { fg = mu }, AshText = { fg = tx },
    AshModusN = { fg = bg, bg = ak, bold = true }, AshModusI = { fg = bg, bg = gruen, bold = true },
    AshModusV = { fg = bg, bg = lila, bold = true }, AshModusR = { fg = bg, bg = rot, bold = true },
    AshModusC = { fg = bg, bg = gelb, bold = true }, AshModusT = { fg = bg, bg = cyan, bold = true },
    AshLeiste = { fg = tx, bg = fl }, AshLeisteLeise = { fg = mu, bg = fl }, AshLeisteAkzent = { fg = ak, bg = fl },
    AshLeisteFehler = { fg = s_rot, bg = fl }, AshLeisteWarn = { fg = s_gelb, bg = fl },
    AshLeisteGruen = { fg = s_gruen, bg = fl }, AshLeisteBlau = { fg = s_blau, bg = fl },
    AshLeisteHell = { fg = tx, bg = fl2 }, AshLeisteHellLeise = { fg = mu, bg = fl2 },
    AshTab = { fg = mu, bg = fl }, AshTabAktiv = { fg = tx, bg = bg, bold = true },
    AshTabStrich = { fg = ak, bg = bg }, AshTabGeaendert = { fg = s_gelb, bg = fl },
    AshTabGeaendertAktiv = { fg = s_gelb, bg = bg },
    AshBaum = { fg = tx, bg = m(fl, bg, 0.5) }, AshBaumOrdner = { fg = ak, bold = true },
    AshBaumDatei = { fg = tx }, AshBaumLinie = { fg = m(mu, bg, 0.4) }, AshBaumKopf = { fg = mu, bold = true },
    AshBaumVersteckt = { fg = mu }, AshBaumOffen = { fg = gruen },
    AshSucheTreffer = { fg = ak, bold = true }, AshSucheAuswahl = { bg = m(ak, fl, 0.22) },
    AshSuchePfad = { fg = mu },
    AshStartLogo = { fg = ak, bold = true }, AshStartLogo2 = { fg = m(ak, bg, 0.55) },
    AshStartTaste = { fg = bg, bg = ak, bold = true }, AshStartText = { fg = tx }, AshStartLeise = { fg = mu },
    AshMenueTaste = { fg = ak, bold = true }, AshMenueGruppe = { fg = lila, bold = true },
    AshMenuePfeil = { fg = m(mu, fl, 0.6) },
    AshGitNeu = { fg = s_gruen }, AshGitGeaendert = { fg = s_blau }, AshGitWeg = { fg = s_rot },
  }
  for g, w in pairs(gruppen) do h(g, w) end

  for i = 1, 16 do vim.g["terminal_color_" .. (i - 1)] = c[i] end
  vim.api.nvim_exec_autocmds("User", { pattern = "AshFarben", modeline = false })
end

-- watch the palette file: the shell rewrites it on a theme change
local waechter
local function beobachten()
  if waechter then return end
  waechter = vim.uv.new_fs_event()
  if not waechter then return end
  local warte
  waechter:start(wurzel, {}, function(_, name)
    if name ~= "palette.lua" then return end
    if warte then return end
    warte = true
    vim.defer_fn(function()
      warte = false
      if vim.g.colors_name == "a-shell" then M.anwenden() end
    end, 150)
  end)
end

M.anwenden()
beobachten()

return M
