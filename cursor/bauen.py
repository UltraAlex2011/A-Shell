"""Builds real cursor themes in Xcursor format from the design's cursor SVGs
(quelle/<theme>/<rolle>.svg) - without third-party programs:
  1. rasterize: Qt rasterizes every SVG at 24, 32, 48 and 64 px (rastern.qml, needs a
                Wayland session, e.g. the test stand)
  2. write:     own Xcursor writer, names for all programs as links
  3. set up:    ~/.local/share/icons/A-Shell-<Name> points to themes/
    python3 bauen.py rastern | schreiben | einrichten
The finished themes are in the repo (themes/), building is only needed for new SVGs.
"""
import json
import os
import struct
import subprocess
import sys
import zlib

HIER = os.path.dirname(os.path.abspath(__file__))
GROESSEN = (24, 32, 48, 64)
NAMEN = {"tokyonight": "TokyoNight", "gruvbox": "Gruvbox", "nord": "Nord", "minecraft": "Blockwelt",
         "catppuccin": "Catppuccin", "gothic": "Gothic", "nothing": "Nothing", "matugen": "Matugen"}
# role in the design -> file + more names programs look it up by
ALIASE = {
    "default": ["left_ptr", "arrow", "top_left_arrow", "context-menu", "copy", "alias", "cell", "vertical-text", "zoom-in", "zoom-out"],
    "pointer": ["hand2", "hand1", "pointing_hand", "e29285e634086352946a0e7090d73106"],
    "grab": ["openhand", "hand", "dnd-move", "dnd-none"],
    "grabbing": ["closedhand", "dnd-copy", "dnd-link"],
    "text": ["xterm", "ibeam"],
    "crosshair": ["cross", "tcross", "cross_reverse", "diamond_cross"],
    "move": ["all-scroll", "fleur", "size_all"],
    "wait": ["watch"],
    "progress": ["left_ptr_watch", "half-busy", "00000000000000020006000e7e9ffc3f", "08e8e1c95fe2fc01f976f1e063a24ccd"],
    "help": ["question_arrow", "whats_this", "left_ptr_help", "5c6cd98b3f3ebcb1f9c7f1c204630408"],
    "not-allowed": ["crossed_circle", "forbidden", "no-drop", "dnd-no-drop", "circle", "pirate"],
    "ew-resize": ["col-resize", "sb_h_double_arrow", "h_double_arrow", "e-resize", "w-resize", "size_hor", "left_side", "right_side", "split_h"],
    "ns-resize": ["row-resize", "sb_v_double_arrow", "v_double_arrow", "n-resize", "s-resize", "size_ver", "top_side", "bottom_side", "split_v"],
    "nwse-resize": ["nw-resize", "se-resize", "size_fdiag", "bd_double_arrow", "top_left_corner", "bottom_right_corner"],
    "nesw-resize": ["ne-resize", "sw-resize", "size_bdiag", "fd_double_arrow", "top_right_corner", "bottom_left_corner"],
}


def hotspots():
    return json.load(open(os.path.join(HIER, "hotspots.json")))


def rastern():
    jobs = []
    for th in NAMEN:
        os.makedirs(os.path.join(HIER, "bau", th), exist_ok=True)
        for rolle in ALIASE:
            for g in GROESSEN:
                jobs.append([os.path.join(HIER, "quelle", th, rolle + ".svg"),
                             os.path.join(HIER, "bau", th, f"{rolle}-{g}.png"), g])
    qs = os.path.join(HIER, "..", "quickshell", "scripts", "qs")
    env = dict(os.environ, ASH_JOBS=json.dumps(jobs))
    subprocess.run([qs, "-p", os.path.join(HIER, "rastern.qml")], env=env, timeout=300, check=False)
    fehlt = [j[1] for j in jobs if not os.path.exists(j[1])]
    print(f"rasterized: {len(jobs) - len(fehlt)}/{len(jobs)}")
    return not fehlt


def png_lesen(pfad):
    """RGBA-PNG (Farbtyp 6, 8 bit) -> (breite, hoehe, [r, g, b, a, ...])"""
    d = open(pfad, "rb").read()
    i, idat = 8, b""
    while i < len(d):
        n = struct.unpack(">I", d[i:i + 4])[0]
        typ, inhalt = d[i + 4:i + 8], d[i + 8:i + 8 + n]
        i += 12 + n
        if typ == b"IHDR":
            w, h, tiefe, farbe = struct.unpack(">IIBB", inhalt[:10])
            if tiefe != 8 or farbe != 6:
                raise ValueError(f"{pfad}: only RGBA 8 bit, not type {farbe}/{tiefe}")
        elif typ == b"IDAT":
            idat += inhalt
    roh, bpp = zlib.decompress(idat), 4
    zeile, vor, px, p = w * bpp, bytearray(w * bpp), bytearray(), 0
    for _ in range(h):
        f, z = roh[p], bytearray(roh[p + 1:p + 1 + zeile])
        p += 1 + zeile
        for x in range(zeile):
            a = z[x - bpp] if x >= bpp else 0
            b, c = vor[x], (vor[x - bpp] if x >= bpp else 0)
            if f == 1: z[x] = (z[x] + a) & 255
            elif f == 2: z[x] = (z[x] + b) & 255
            elif f == 3: z[x] = (z[x] + ((a + b) >> 1)) & 255
            elif f == 4:
                q = a + b - c
                pa, pb, pc = abs(q - a), abs(q - b), abs(q - c)
                z[x] = (z[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        px += z
        vor = z
    return w, h, px


def xcursor(bilder):
    """images: [(size, width, height, xhot, yhot, rgba)] -> Xcursor file (bytes)"""
    kopf, eintrag, bildkopf = 16, 12, 36
    pos = kopf + eintrag * len(bilder)
    toc, chunks = b"", b""
    for g, w, h, xh, yh, px in bilder:
        toc += struct.pack("<III", 0xFFFD0002, g, pos)
        daten = bytearray()
        for i in range(0, len(px), 4):
            r, gr, b, a = px[i:i + 4]
            # Xcursor erwartet vormultipliziertes ARGB
            daten += struct.pack("<I", (a << 24) | ((r * a // 255) << 16) | ((gr * a // 255) << 8) | (b * a // 255))
        chunk = struct.pack("<IIIIIIIII", bildkopf, 0xFFFD0002, g, 1, w, h, xh, yh, 0) + bytes(daten)
        chunks += chunk
        pos += len(chunk)
    return struct.pack("<4sIII", b"Xcur", kopf, 0x10000, len(bilder)) + toc + chunks


def schreiben():
    hs = hotspots()
    for th, name in NAMEN.items():
        ziel = os.path.join(HIER, "themes", "A-Shell-" + name, "cursors")
        os.makedirs(ziel, exist_ok=True)
        for rolle, aliase in ALIASE.items():
            bilder = []
            for g in GROESSEN:
                w, h, px = png_lesen(os.path.join(HIER, "bau", th, f"{rolle}-{g}.png"))
                f = g / 32
                bilder.append((g, w, h, round(hs[rolle][0] * f), round(hs[rolle][1] * f), px))
            open(os.path.join(ziel, rolle), "wb").write(xcursor(bilder))
            for a in aliase:
                link = os.path.join(ziel, a)
                if os.path.lexists(link):
                    os.remove(link)
                os.symlink(rolle, link)
        with open(os.path.join(HIER, "themes", "A-Shell-" + name, "index.theme"), "w") as f:
            f.write(f"[Icon Theme]\nName=A-Shell {name}\nComment=Cursors of the A-Shell Dashboard Themes design\nInherits=default\n")
        print("geschrieben:", "A-Shell-" + name)


def einrichten():
    icons = os.path.expanduser("~/.local/share/icons")
    os.makedirs(icons, exist_ok=True)
    for name in NAMEN.values():
        link = os.path.join(icons, "A-Shell-" + name)
        if os.path.islink(link):
            os.remove(link)
        if not os.path.exists(link):
            os.symlink(os.path.join(HIER, "themes", "A-Shell-" + name), link)
    print("eingerichtet in", icons)


if __name__ == "__main__":
    schritt = sys.argv[1] if len(sys.argv) > 1 else ""
    {"rastern": rastern, "schreiben": schreiben, "einrichten": einrichten}.get(schritt, lambda: print(__doc__))()
