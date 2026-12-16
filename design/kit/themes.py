#!/usr/bin/env python3
"""Writes quickshell/kit/skins/themes.json for the theme switcher from the design's theme data
(const TH in <Theme>Themes.dc.html): base colors, color roles with hex code and purpose, terminal colors,
20-color palette, profile, contrast statistics, color wheel, contrast table and fonts. Standard library only."""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "design", "quellen", "TokyoNightThemes.dc.html")
DST = os.path.join(ROOT, "quickshell", "kit", "skins", "themes.json")
IDS = {"tokyo": "tokyonight", "blockwelt": "minecraft"}      # Design-Id -> Shell-Id


def font(spec):
    """'Orbitron 700' -> ('Orbitron', 700); without weight 400."""
    name, _, w = spec.rpartition(" ")
    return (name, int(w)) if w.isdigit() else (spec, 400)


def main():
    s = open(SRC, encoding="utf-8").read()
    i = s.find("const TH = ")
    if i < 0:
        sys.exit("const TH not found: " + SRC)
    th, _ = json.JSONDecoder().raw_decode(s[i + len("const TH = "):])
    out = []
    for t in th:
        fl = t["fontL"]
        h, b, m, nn = font(fl["h"]), font(fl["b"]), font(fl["m"]), font(fl["n"])
        out.append({
            "id": IDS.get(t["id"], t["id"]), "name": t["name"], "sub": t["sub"],
            "c": {k: t[k] for k in ("bg", "card", "line", "tx", "hi", "dim", "acc", "acc2", "warn")},
            "roles": [{"n": r[0], "hex": r[1], "use": r[2], "cr": r[3]} for r in t["roles"]],
            "termL": [{"n": r[0], "hex": r[1], "use": r[2]} for r in t["termL"]],
            "term": t["term"], "x20": t.get("x20", []), "info": t["info"], "stat": t["stat"],
            # color wheel: all colors with names (the shell computes the position from the color); contrast: [role, [[value, level] per surface]]
            "wheel": [{"n": w[0], "hex": w[1]} for w in t.get("wheel", [])],
            "cm": [{"n": c[0], "v": [{"r": x[0], "lv": x[1]} for x in c[1]]} for c in t.get("cm", [])],
            "font": {"h": h[0], "hw": h[1], "b": b[0], "bw": b[1], "n": nn[0], "nw": nn[1], "m": m[0]},
            "r": t.get("r", 8),
        })
    with open(DST, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(DST, len(out), "Themes")


if __name__ == "__main__":
    main()
