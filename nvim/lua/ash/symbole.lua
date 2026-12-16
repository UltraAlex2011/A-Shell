-- File icons from the A-Shell's Nerd Font (Material Design range
-- U+F0000...), without an icon plugin. Written as \u{...} so they do not get lost
-- when copying/editing.
local M = {}

local code   = "\u{f0169}"
local bild   = "\u{f021f}"
local musik  = "\u{f075a}"
local video  = "\u{f022b}"
local archiv = "\u{f05c4}"
local konfig = "\u{f0493}"
local text   = "\u{f0219}"
local shell  = "\u{f018d}"

local endung = {
  lua = "\u{f08b1}", py = "\u{f0320}", sh = shell, bash = shell, zsh = shell, fish = shell,
  qml = "\u{f01a7}", js = "\u{f031e}", ts = "\u{f06e6}", json = "\u{f0626}", jsonc = "\u{f0626}",
  toml = konfig, yaml = konfig, yml = konfig, conf = konfig, cfg = konfig, ini = konfig, kdl = konfig,
  md = "\u{f0354}", txt = text, log = text,
  c = "\u{f0671}", h = "\u{f0671}", cpp = "\u{f0672}", hpp = "\u{f0672}", rs = "\u{f1617}",
  go = "\u{f07d3}", java = "\u{f0b37}", html = "\u{f031d}", css = "\u{f031c}", scss = "\u{f031c}",
  nix = "\u{f1105}", xml = "\u{f05c0}", svg = "\u{f0721}", vim = "\u{f057e}",
  glsl = "\u{f0f42}", frag = "\u{f0f42}", vert = "\u{f0f42}",
  png = bild, jpg = bild, jpeg = bild, gif = bild, webp = bild,
  mp3 = musik, flac = musik, ogg = musik, wav = musik, mp4 = video, mkv = video, webm = video,
  pdf = "\u{f0226}", zip = archiv, gz = archiv, tar = archiv, xz = archiv, zst = archiv,
  ttf = "\u{f0254}", otf = "\u{f0254}", desktop = "\u{f0379}", service = konfig,
  lock = "\u{f033e}", diff = "\u{f08aa}", patch = "\u{f08aa}", csv = "\u{f04eb}", sql = "\u{f01bc}",
}
local namen = {
  [".gitignore"] = "\u{f02a2}", ["LICENSE"] = "\u{f0fc3}", ["PKGBUILD"] = "\u{f08c7}",
  ["Dockerfile"] = "\u{f0868}", ["Makefile"] = konfig,
}

function M.fuer(name, ft)
  if namen[name] then return namen[name] end
  local e = name:match("%.([^.]+)$")
  if e and endung[e:lower()] then return endung[e:lower()] end
  if ft and endung[ft] then return endung[ft] end
  if ft == "help" then return "\u{f02d6}" end
  if ft == "ash_terminal" then return shell end
  if ft and ft ~= "" then return code end
  return "\u{f0214}"
end

M.ordner_zu, M.ordner_auf = "\u{f024b}", "\u{f0770}"

return M
