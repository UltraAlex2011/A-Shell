#!/usr/bin/env python3
"""Island style for the dashboard skins: hides everything in the frame that draws the island's surface
a second time (outline of the island including chaser-light copies, big background shapes around it)
and the clock of the header (tbZeit; that is where the real island sits in the dashboard).
extract.py calls apply() before writing; without arguments the script processes all existing
Skins in quickshell/kit/skins/. Nur Standardbibliothek."""
import glob
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SKINS = os.path.join(ROOT, "quickshell", "kit", "skins")
NUM = re.compile(r"-?\d+\.?\d*")


def _nums(d):
    return [float(v) for v in NUM.findall(d or "")]


def is_edge(path, insel, tol=3.0):
    """Path traces the island's edge: touches its left, right and bottom edge."""
    x, y, w, h = insel[:4]
    d = path.get("d") or ""
    n = _nums(d)
    near = lambda v: any(abs(a - v) <= tol for a in n)
    starts = [float(v) for v in re.findall(r"M\s*(-?\d+\.?\d*)", d)]      # a subpath starts at the left edge
    return any(abs(a - x) <= tol for a in starts) and near(x + w) and near(y + h)


def covers(nums, ox, oy, W, H, tol=6.0):
    """Numbers of a path reach (with offset) all four edges of the tile: card shell."""
    nx = lambda v: any(abs(a + ox - v) <= tol for a in nums)
    ny = lambda v: any(abs(a + oy - v) <= tol for a in nums)
    return nx(0) and nx(W) and ny(0) and ny(H)


CMD = re.compile(r"([MmLlHhVvCcSsQqTtAaZz])|(-?\d*\.?\d+(?:e-?\d+)?)")


def bbox(d):
    """Extent of an SVG path (M L H V C S Q T A Z, absolute and relative; curves via their points)."""
    xs, ys, cx, cy, sx, sy, cmd, args = [], [], 0.0, 0.0, 0.0, 0.0, "M", []
    need = {"M": 2, "L": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "T": 2, "A": 7, "Z": 0}
    def run(c, a):
        nonlocal cx, cy, sx, sy
        rel, C = c.islower(), c.upper()
        if C == "Z":
            cx, cy = sx, sy; return
        if C == "H":
            cx = cx + a[0] if rel else a[0]
        elif C == "V":
            cy = cy + a[0] if rel else a[0]
        else:
            pts = [(a[i], a[i + 1]) for i in range(0, len(a) - 1, 2)] if C != "A" else [(a[5], a[6])]
            for (px, py) in pts:
                xs.append(cx + px if rel else px); ys.append(cy + py if rel else py)
            ex, ey = pts[-1]
            cx, cy = (cx + ex, cy + ey) if rel else (ex, ey)
            if C == "M":
                sx, sy = cx, cy
        xs.append(cx); ys.append(cy)
    for m in CMD.finditer(d or ""):
        if m.group(1):
            if m.group(1) in "Zz":
                run("Z", []); cmd = "L"; continue
            cmd = m.group(1); args = []
        else:
            args.append(float(m.group(2)))
            n = need[cmd.upper()]
            if n and len(args) == n:
                run(cmd, args); args = []
                if cmd in "Mm":
                    cmd = "l" if cmd == "m" else "L"
    return (min(xs), min(ys), max(xs), max(ys)) if xs else None


def mark_backdrop(spec, share=0.55):
    """Large plain fill areas of the content (dark inner panels): they would cover island black and the
    cards' backgrounds."""
    W, H, n = spec.get("W", 0) or 1, spec.get("H", 0) or 1, 0
    for p in spec.get("paths", []):
        if p.get("hide") or p.get("dk") or p.get("fillk") or (p.get("fill") in (None, "none")) or (p.get("stroke") not in (None, "none")):
            continue
        b = bbox(p.get("d"))
        if b and (b[2] - b[0]) * (b[3] - b[1]) * (float(p.get("s") or 1) ** 2) >= share * W * H:
            p["hide"] = True; n += 1
    for r in spec.get("rects", []):
        if r.get("hide") or any(r.get(k) for k in ("xk", "yk", "wk", "hk", "bgk")) or not r.get("bg") or r.get("bg") == "transparent":
            continue
        try:
            w, h = float(r.get("w") or 0), float(r.get("h") or 0)
        except (TypeError, ValueError):
            continue
        if w * h >= share * W * H and not float(r.get("bw") or 0):
            r["hide"] = True; n += 1
    return n


def mark_chrome(spec):
    """hide a tile's card surface, border and glowing edges (they cover the whole tile);
    the island card (kit/IslandCard.qml) draws them. The content (title bars, lines, values) stays."""
    W, H, n = spec.get("W", 0), spec.get("H", 0), 0
    for p in spec.get("paths", []):
        if p.get("dk") or p.get("circ"):
            continue
        if covers(_nums(p.get("d")), float(p.get("x") or 0), float(p.get("y") or 0), W, H):
            p["hide"] = True; n += 1
    for r in spec.get("rects", []):
        try:
            x, y, w, h = (float(r.get(k) or 0) for k in ("x", "y", "w", "h"))
        except (TypeError, ValueError):
            continue
        if not any(r.get(k) for k in ("xk", "yk", "wk", "hk")) and x <= 6 and y <= 6 and w >= W - 12 and h >= H - 12:
            r["hide"] = True; n += 1
    return n


FXRECT = re.compile(r"if\(p\.x>(-?[\d.]+)&&p\.x<(-?[\d.]+)&&p\.y>(-?[\d.]+)&&p\.y<(-?[\d.]+)\)")


def fx_rects(theme):
    """Surfaces in which the design shader (fxbg, function dash) draws moving patterns in tiles."""
    f = os.path.join(ROOT, "quickshell", "design", theme, "dashboard", "fxbg.frag")
    if not os.path.exists(f):
        return []
    src = open(f, encoding="utf-8").read()
    i = src.find("bool dash(")
    if i < 0:
        return []
    body = src[i:src.find("\n}", i)]
    return [[float(a), float(c), float(b) - float(a), float(d) - float(c)] for a, b, c, d in FXRECT.findall(body)]


TABS = ["Dashboard", "Musik", "Wetter", "Audio", "Gaming"]
TABX = [870, 990, 1450, 1570, 1690]      # two left, three right of the island (center 1280)


def header_beside_island(fr, ins):
    """The island stays at the top of the dashboard: the tabs (text + button tbPick0..4) stand left and
    right of it instead of running through it; the bracket frame around the old tab row is dropped."""
    n = 0
    for t in fr.get("texts", []):
        if t.get("text") in TABS and float(t.get("y") or 99) < 40:
            t["x"] = t["tx"] = TABX[TABS.index(t["text"])]; n += 1
    for r in fr.get("rects", []):                  # the tabs' background/border (active, pointing) moves along
        k = str(r.get("bgk") or "")
        if k.startswith("tbBg") and k[4:].isdigit() and int(k[4:]) < len(TABX):
            r["x"] = TABX[int(k[4:])]; n += 1
    for b in fr.get("buttons", []):
        k = str(b.get("click") or "")
        if k.startswith("tbPick") and k[6:].isdigit() and int(k[6:]) < len(TABX):
            b["x"] = TABX[int(k[6:])]; n += 1
    for p in fr.get("paths", []):
        b = bbox(p.get("d"))
        if b and not p.get("hide") and b[1] >= 0 and b[3] <= 50 and b[0] > 1000 and b[2] < 1560 and b[2] - b[0] > 300:
            p["hide"] = True; n += 1
        # fill of the header bar across the whole island width: the header is island black
        elif b and not p.get("hide") and p.get("fill") not in (None, "none") and b[1] >= -5 and b[3] <= 110 and b[2] - b[0] > 0.8 * ins[2]:
            p["hide"] = True; n += 1
    return n


def hide_outside(fr, ins):
    """Everything from the design's frame that is not fully inside the dashboard surface (old outer frame,
    decoration beside and below it) goes away: the dashboard is the surface plus the wing widgets.
    DashSurface clips parts whose position comes from the logic to the surface at runtime."""
    x, y, w, h = ins[:4]
    inside = lambda a, b, c, d: a >= x - 4 and c <= x + w + 4 and b >= y - 20 and d <= y + h + 4
    n = 0
    for p in fr.get("paths", []):
        if p.get("hide") or p.get("dk") or not p.get("d"):
            continue
        b = bbox(p["d"])
        if not b:
            continue
        sc, ox, oy = float(p.get("s") or 1), float(p.get("x") or 0), float(p.get("y") or 0)
        if not inside(b[0] * sc + ox, b[1] * sc + oy, b[2] * sc + ox, b[3] * sc + oy):
            p["hide"] = True; n += 1
    for key in ("rects", "texts", "buttons", "inputs"):
        for e in fr.get(key, []):
            if e.get("hide") or e.get("xk") or e.get("yk"):
                continue
            try:
                ex, ey, ew, eh = (float(e.get(k) or 0) for k in ("x", "y", "w", "h"))
            except (TypeError, ValueError):
                continue
            if not inside(ex, ey, ex + ew, ey + eh):
                e["hide"] = True; n += 1
    return n


def apply(skin, theme=None):
    ins = skin.get("insel") or [660, 0, 1240, 760, 44]
    fr = skin.get("frame")
    if not fr:
        return skin, 0, 0
    # only mark (hide), never delete: order and number of the elements stay as the logic knows them
    dp = dt = 0
    for p in fr.get("paths", []):
        if is_edge(p, ins):
            p["hide"] = True; dp += 1
    for t in fr.get("texts", []):
        if t.get("key") == "tbZeit":
            t["hide"] = True; dt += 1
    dp += header_beside_island(fr, ins)
    dp += hide_outside(fr, ins)
    for spec in skin.get("tiles", {}).values():
        dp += mark_chrome(spec) + mark_backdrop(spec)
    if theme:
        skin["fxRects"] = fx_rects(theme)
    return skin, dp, dt


def main():
    for f in sorted(glob.glob(os.path.join(SKINS, "*.json"))):
        skin = json.load(open(f, encoding="utf-8"))
        if "insel" not in skin:
            continue
        skin, dp, dt = apply(skin, os.path.splitext(os.path.basename(f))[0])
        json.dump(skin, open(f, "w", encoding="utf-8"), ensure_ascii=False)
        print(os.path.basename(f), "Pfade -", dp, "Texte -", dt)


if __name__ == "__main__":
    main()
