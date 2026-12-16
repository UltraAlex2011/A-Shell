"""scene.json (capture.js) -> data for the native QML scene (quickshell/design/DesignScene.qml).
  python3 emit.py <capture-ordner> <ziel-ordner>
Writes scene.js (tiles, texts, sprites, chaser lights) and copies the images. Build tool only."""
import json
import os
import re
import shutil
import sys

src, dst = sys.argv[1], sys.argv[2]
S = json.load(open(os.path.join(src, "scene.json")))
os.makedirs(dst, exist_ok=True)
for f in os.listdir(dst):
    if f.endswith(".png") and not f.startswith("fx"):
        os.remove(os.path.join(dst, f))


def r2(v):
    return round(v, 2)


def color(c):
    m = re.match(r"rgba?\(([^)]*)\)", c or "")
    if not m:
        return "#00000000"
    p = [float(x) for x in m.group(1).replace("/", ",").split(",") if x.strip()]
    a = p[3] if len(p) > 3 else 1
    return "#%02x%02x%02x%02x" % (round(a * 255), round(p[0]), round(p[1]), round(p[2]))


# tiles: first wrapper per key, plus the rest (key "")
plates = {}
for p in S["plates"]:
    if p["rect"] and p["key"] not in plates:
        plates[p["key"]] = p
tiles = []
for key, p in plates.items():
    shutil.copy(os.path.join(src, p["file"]), os.path.join(dst, p["file"]))
    tiles.append({"key": key, "x": p["rect"][0], "y": p["rect"][1], "w": p["rect"][2], "h": p["rect"][3], "img": p["file"]})
tile_xy = {t["key"]: (t["x"], t["y"]) for t in tiles}


def org(key):
    return tile_xy.get(key, (0, 0))


anims = {}
for a in S["anims"]:
    anims.setdefault(a["cid"], []).append(a)

sprites, dashes = [], []
sprite_of = {}
for cid, info in S["sprites"].items():
    cid = int(cid)
    al = anims.get(cid, [])
    if not al:
        continue
    key = al[0]["tile"]
    ox, oy = org(key)
    A = [{"kf": a["kf"], "dur": a["dur"], "delay": a["delay"], "iter": a["iter"], "dir": a["dir"], "fill": a["fill"]} for a in al]
    if info.get("dash"):
        d = info["dash"]
        da = [float(x) for x in re.split(r"[ ,]+", d["da"].replace("px", "")) if x and x != "none"]
        m = d["ctm"]
        dashes.append({"tile": key, "d": d["d"], "m": [m[0], m[1], m[2], m[3], m[4] - ox, m[5] - oy], "stroke": color(d["stroke"]),
                       "sw": float(d["sw"].replace("px", "") or 1), "da": da, "cap": d["cap"], "op": float(d["op"] or 1), "a": A})
        continue
    if "file" not in info:
        continue
    if not os.path.exists(os.path.join(dst, info["file"])):
        shutil.copy(os.path.join(src, info["file"]), os.path.join(dst, info["file"]))
    bx = info["box"]
    o = al[0]["origin"].split()
    rx, ry = info["rect"]
    sprites.append({"tile": key, "x": rx - ox, "y": ry - oy, "w": r2(bx[2]), "h": r2(bx[3]), "img": info["file"],
                    "ox": r2(float(o[0].replace("px", "")) + bx[0] - rx), "oy": r2(float(o[1].replace("px", "")) + bx[1] - ry),
                    "bw": bx[2], "bh": bx[3], "op0": info.get("op0", 1), "a": A})
    sprite_of[cid] = len(sprites) - 1

texts = []
seen_hole = {}
for t in S["texts"]:
    r = t["rects"][0]
    fam = t["font"][0].split(",")[0].strip().strip('"').strip("'")
    ls = 0 if t["ls"] in ("normal", "") else float(t["ls"].replace("px", ""))
    key = t["tile"]
    sp = sprite_of.get(t["anim"], -1)
    if sp >= 0:
        ox, oy = sprites[sp]["x"] + org(key)[0], sprites[sp]["y"] + org(key)[1]
    else:
        ox, oy = org(key)
    box = t["box"]
    # visible width: for clipped text it ends at the box
    w = r[2]
    if t["ov"] in ("ellipsis", "clip") and box[2] > 0:
        w = min(w, box[0] + box[2] - r[0])
    sh = t["shadow"] if t["shadow"] != "none" else ""
    txt = t["text"]
    tt = t.get("tt", "none")
    if tt == "uppercase":
        txt = txt.upper()
    elif tt == "lowercase":
        txt = txt.lower()
    elif tt == "capitalize":
        txt = " ".join(x[:1].upper() + x[1:] for x in txt.split(" "))
    vert = 1 if t.get("wm", "").startswith("vertical") else 0
    # key for real data: tile:slot#n (n counts list rows with the same slot)
    hk = ""
    if t["hole"]:
        base = f'{t["tile"]}:{t["hole"]}'
        n = seen_hole.get(base, 0)
        seen_hole[base] = n + 1
        hk = f"{base}#{n}"
    texts.append({"tile": key, "sp": sp, "x": r2(r[0] - ox), "y": r2(r[1] - oy), "w": r2(w), "h": r2(r[3]), "t": txt, "vert": vert, "tt": tt, "k": hk, "hole": t["hole"],
                  "fam": fam, "px": float(t["font"][1].replace("px", "")), "wt": int(t["font"][2]), "ls": ls,
                  "c": color(t["fill"] or t["color"]), "op": t["op"], "el": 1 if t["ov"] == "ellipsis" and w < r[2] - 0.5 else 0, "sh": sh})

# canvases: the first (opaque shader background) lies below everything, the others above
layers = []
for i, c in enumerate(S.get("canvases", [])):
    if c.get("rect") and i == 0:
        shutil.copy(os.path.join(src, c["file"]), os.path.join(dst, c["file"]))
        layers.append({"img": c["file"], "x": c["rect"][0], "y": c["rect"][1], "z": "under" if i == 0 else "over"})
fx = {}
if os.path.exists(os.path.join(dst, "fxbg.frag.qsb")):
    fx = {"bg": "fxbg.frag.qsb", "fx": "fxfx.frag.qsb", "mask": "fxbg-mask.png" if os.path.exists(os.path.join(dst, "fxbg-mask.png")) else ""}
    layers = [l for l in layers if l["z"] != "under"]   # the shader replaces the canvas's still image
out = {"fx": fx, "layers": layers, "w": 2560, "h": 1080, "tiles": tiles, "texts": texts, "sprites": sprites, "dashes": dashes}
with open(os.path.join(dst, "scene.js"), "w") as f:
    f.write("// GENERATED by design/compiler/emit.py from the design - do not edit by hand\n.pragma library\nvar scene = ")
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print("kacheln", len(tiles), "texte", len(texts), "sprites", len(sprites), "lauflichter", len(dashes),
      "kb", os.path.getsize(os.path.join(dst, "scene.js")) // 1024)
