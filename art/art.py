"""ASCII art of the themes: one source for afetch and the boot image.

Every theme has a calm picture (art/<theme>.txt, sources in QUELLEN.md). It is colored
with a gradient through the theme's palette (kitty/themes/<theme>.conf), from top to bottom
with a slight tilt. Artist initials stay visible, but muted.

    art.py ansi [theme]     # picture for the terminal (palette numbers, kitty recolors it)
    art.py json [theme]     # picture with hex colors (boot image)
    art.py sync             # after a theme change: update login + boot (login/sync, boot/sync)
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.realpath(__file__))
ROOT = os.path.dirname(HERE)
STATE = os.path.expanduser("~/.local/state/quickshell")
THEMES = ("tokyonight", "gruvbox", "nord", "minecraft", "catppuccin", "gothic", "nothing", "matugen")
SIGS = ("jgs", "lf", "ldb", "hjw", "sk", "VK", "mic")   # Kuenstlerkuerzel

# Gradient per theme as palette numbers, top -> bottom
STOPS = {
    "tokyonight": (6, 4, 5, 13),       # Neon: Cyan, Blau, Violett
    "gruvbox":    (11, 10, 14, 12),    # Gelb, Gruen, Aqua, Blau
    "nord":       (15, 14, 6, 4),      # Schnee, Frost, Eis, Tiefe
    "minecraft":  (10, 2, 11, 3),      # Gras, Laub, Sand, Erde
    "catppuccin": (5, 3, 2, 6, 4),     # Pastellbogen
    "gothic":     (15, 7, 13, 9),      # silver to blood
    "nothing":    (15, 3, 7, 5),       # Weiss in Grau
    "matugen":    (12, 4, 5, 13),      # lavender to pink
}
MUTED = 8                              # palette color for initials


def theme_now():
    try:
        with open(os.path.join(STATE, "theme")) as f:
            t = f.read().strip()
        return t if t in THEMES else "tokyonight"
    except OSError:
        return "tokyonight"


def palette(theme):
    """Colors from kitty/themes/<theme>.conf: {0..15: '#rrggbb', 'bg': .., 'fg': ..}."""
    pal = {}
    # Matugen: the wallpaper colors the shell wrote (services/ThemeExport.qml)
    live = os.path.expanduser("~/.local/state/quickshell/kitty-matugen.conf")
    src = live if theme == "matugen" and os.path.exists(live) else os.path.join(ROOT, "kitty", "themes", theme + ".conf")
    with open(src) as f:
        for line in f:
            k, _, v = line.partition(" ")
            v = v.strip()
            if k.startswith("color") and k[5:].isdigit():
                pal[int(k[5:])] = v
            elif k == "background":
                pal["bg"] = v
            elif k == "foreground":
                pal["fg"] = v
    return pal


def look(theme):
    """Colors and font of the theme's island (quickshell/island/IslandThemes.js), for the boot image."""
    import re
    with open(os.path.join(ROOT, "quickshell", "island", "IslandThemes.js"), encoding="utf-8") as f:
        src = f.read()
    m = re.search(r"\n    %s: \{ (bg: .*?)\n    \w+: \{|\n    %s: \{ (bg: .*?)\n\};" % (theme, theme), src, re.S)
    block = (m.group(1) or m.group(2)) if m else ""
    get = lambda k, d: (re.search(r"\b%s: \"?([^\",]+)\"?" % k, block) or [None, d])[1]
    return {"bg": get("bg", "#000000"), "font": get("font", "JetBrains Mono"), "fw": int(get("fw", 400)),
            "sq": int(get("sq", 0)), "solid": get("solid", "#ffffff"), "urgent": get("urgent", "#ff5555"),
            "tx": get("tx", "#ffffff"), "tx2": get("tx2", "#aaaaaa")}


def lines(theme):
    with open(os.path.join(HERE, theme + ".txt"), encoding="utf-8") as f:
        rows = [l.rstrip("\n").rstrip() for l in f]
    while rows and not rows[0]:
        rows.pop(0)
    while rows and not rows[-1]:
        rows.pop()
    return rows


def cells(theme):
    """Per character (char, t, initials): t = 0..1 position in the gradient, None for spaces."""
    rows = lines(theme)
    h, w = len(rows), max(map(len, rows))
    out = []
    for y, row in enumerate(rows):
        sig = next(((row.find(s), len(s)) for s in SIGS if _alone(row, s)), (-1, 0))
        r = []
        for x, ch in enumerate(row.ljust(w)):
            if ch == " ":
                r.append(None)
                continue
            t = 0.8 * y / max(1, h - 1) + 0.2 * x / max(1, w - 1)
            r.append((ch, t, sig[0] <= x < sig[0] + sig[1]))
        out.append(r)
    return out


def _alone(row, s):
    """Initials only when they stand as a word of their own at the edge (not in the middle of the picture)."""
    i = row.find(s)
    if i < 0:
        return False
    before = row[i - 1] if i else " "
    after = row[i + len(s)] if i + len(s) < len(row) else " "
    return not before.isalnum() and not after.isalnum()


def mix(a, b, k):
    a, b = int(a[1:], 16), int(b[1:], 16)
    c = [round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k) for s in (16, 8, 0)]
    return "#%02x%02x%02x" % tuple(c)


def color_at(theme, pal, t):
    stops = [pal[i] for i in STOPS[theme]]
    f = t * (len(stops) - 1)
    i = min(int(f), len(stops) - 2)
    return mix(stops[i], stops[i + 1], f - i)


def ansi(theme):
    """Lines with palette numbers: the gradient in steps, so kitty recolors it on a theme change."""
    stops = STOPS[theme]
    out = []
    for row in cells(theme):
        s, cur = "", None
        for c in row:
            if c is None:
                s += " "
                continue
            ch, t, sig = c
            col = MUTED if sig else stops[min(len(stops) - 1, int(t * len(stops)))]
            if col != cur:
                s += "\033[38;5;%dm" % col
                cur = col
            s += ch
        out.append(s.rstrip() + "\033[0m")
    return out


def data(theme):
    """Picture with hex colors: lines of runs [text, color]; spaces have color None."""
    pal = palette(theme)
    rows = []
    for row in cells(theme):
        runs = []
        for c in row:
            if c is None:
                col, ch = None, " "
            else:
                ch, t, sig = c
                col = pal[MUTED] if sig else color_at(theme, pal, round(t * 24) / 24)
            if runs and runs[-1][1] == col:
                runs[-1][0] += ch
            else:
                runs.append([ch, col])
        while runs and runs[-1][1] is None:
            runs.pop()
        rows.append(runs)
    w = max((sum(len(r[0]) for r in row) for row in rows), default=0)
    return {"theme": theme, "w": w, "h": len(rows), "bg": pal["bg"], "fg": pal["fg"],
            "muted": pal[MUTED], "accent": pal[STOPS[theme][0]], "rows": rows}


def styled(d):
    """Lines as Qt StyledText (for QML): spaces as &nbsp;, colors as <font>."""
    esc = lambda s: s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace(" ", "&nbsp;")
    return ["".join(esc(t) if c is None else '<font color="%s">%s</font>' % (c, esc(t)) for t, c in row)
            or "&nbsp;" for row in d["rows"]]


def export(theme):
    d = data(theme)
    d["styled"] = styled(d)
    return d


def real_home():
    """Login and boot exist only once in the system: a test stand with its own HOME leaves them alone."""
    import pwd
    return os.path.realpath(os.path.expanduser("~")) == os.path.realpath(pwd.getpwuid(os.getuid()).pw_dir)


def sync():
    """After a theme change: update login and boot (if set up)."""
    theme = theme_now()
    for part in ("login", "boot"):
        script = os.path.join(ROOT, part, "sync")
        if os.access(script, os.X_OK):
            subprocess.run([script, theme], check=False)


def main(argv):
    cmd = argv[1] if len(argv) > 1 else "ansi"
    theme = argv[2] if len(argv) > 2 else theme_now()
    if theme not in THEMES:
        sys.exit("unbekanntes Theme: %s (%s)" % (theme, ", ".join(THEMES)))
    if cmd == "ansi":
        print("\n".join(ansi(theme)))
    elif cmd == "json":
        json.dump(export(theme), sys.stdout, ensure_ascii=False)
    elif cmd == "sync":
        sync()
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv)
