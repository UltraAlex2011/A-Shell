#!/usr/bin/env python3
"""Mask for the shader overlay (FX_FX) in the shell: in the design it covers the whole
canvas, but in the shell the real desktop is outside. So only where the dashboard
is: island mask (mask-image of the background canvas) plus all tiles (DW_RECT).
  fxmask.py <design.dc.html> <fxbg-mask.png> <fxfx-mask.png>"""
import json, re, sys
from PIL import Image, ImageDraw

src = open(sys.argv[1], encoding='utf-8').read()
rects = json.loads(re.search(r'const DW_RECT = (\{.*?\});', src).group(1))
m = Image.open(sys.argv[2]).convert('RGBA')
a = m.getchannel('A')
d = ImageDraw.Draw(a)
for x, y, w, h in rects.values():
    d.rounded_rectangle([x, y, x + w - 1, y + h - 1], radius=6, fill=255)
out = Image.new('RGBA', m.size, (255, 255, 255, 0))
out.putalpha(a)
out.save(sys.argv[3])
print(len(rects), 'Kacheln')
