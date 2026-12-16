"""Marks the tile wrappers (data-tile) and elements with data slots (data-h = slot names)
in the design template (.dc.html), so capture.js finds them again in the finished DOM.
  python3 prep.py <in.dc.html> <out.dc.html>
Build tool only: runs before capture.js, never at shell runtime."""
import re
import sys

src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding="utf-8").read()
a = s.index("</helmet>")
b = s.index('<script type="text/x-dc"')
tpl = s[a:b]
TAG = re.compile(r"<([a-zA-Z][\w-]*)\b([^>]*)>")


def mark(m):
    tag, attrs = m.group(1), m.group(2)
    if tag in ("sc-for", "sc-if", "dc-import"):
        return m.group(0)
    extra = ""
    t = re.search(r"\{\{\s*(iqT_\w+)\s*\}\}", attrs)
    if t:
        extra += f' data-tile="{t.group(1)[4:]}"'
    st = re.search(r'style="([^"]*)"', attrs)
    holes = re.findall(r"\{\{\s*([\w.]+)\s*\}\}", (st.group(1) if st else ""))
    d = re.search(r'\sd="\{\{\s*([\w.]+)\s*\}\}"', attrs)
    if d:
        holes.append("d:" + d.group(1))
    holes = [h for h in holes if not h.startswith("iqT_")]
    if holes:
        extra += f' data-h="{" ".join(holes)}"'
    return f"<{tag}{attrs}{extra}>" if not attrs.endswith("/") else f"<{tag}{attrs[:-1]}{extra}/>"


tpl = TAG.sub(mark, tpl)
# text slots: {{x}} directly as text -> wrap in <span data-t="x"> (the runtime leaves attributes alone)
tpl = re.sub(r">([^<>]*?)\{\{\s*([\w.]+)\s*\}\}", lambda m: f'>{m.group(1)}<span data-t="{m.group(2)}">{{{{{m.group(2)}}}}}</span>', tpl)
open(dst, "w", encoding="utf-8").write(s[:a] + tpl + s[b:])
print("tiles", tpl.count("data-tile="), "data-h", tpl.count("data-h="), "data-t", tpl.count("data-t="))
