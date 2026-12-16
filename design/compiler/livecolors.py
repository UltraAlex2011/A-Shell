"""Matugen: fixed colors of a generated scene go through Dc.col so they follow the wallpaper
(quickshell/theme/pal.js). Only for design/matugen/*; other themes keep fixed values (no bindings).

  livecolors.py <Scene.qml> ...                   convert existing scenes (like regenerating)
  livecolors.py --shader <x.frag> [qsb-path] ...  convert existing shaders and recompile

Shader: fixed color constants (const vec3 X=vec3(r,g,b);) become uniforms uC0..uC11; their base colors are
in <x>.pal.json, design/DesignFx.qml converts and sets them.
"""
import json
import os
import re
import subprocess
import sys

# color: "#rrggbb" / border.color / fillColor / strokeColor / GradientStop { color: ... }
PROP = re.compile(r'\b((?:border\.)?color|fillColor|strokeColor)(\s*:\s*)"(#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?|rgba?\([^")]*\))"')


def applies(path):
    return '/matugen/' in path.replace('\\', '/')


def convert(text):
    return PROP.sub(lambda m: '%s%sDc.col("%s")' % (m.group(1), m.group(2), m.group(3)), text)


CONST = re.compile(r'const vec3 ([A-Za-z_][A-Za-z0-9_]*)\s*=\s*vec3\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)\s*;')
MAX_COLORS = 12


def shader(code):
    """-> (code, ['#rrggbb', ...]): Farbkonstanten als Uniforms uC<i>."""
    found = CONST.findall(code)[:MAX_COLORS]
    if not found:
        return code, []
    cols = ['#%02x%02x%02x' % tuple(round(float(v) * 255) for v in f[1:]) for f in found]
    names = [f[0] for f in found]
    def drop(m):
        return '' if m.group(1) in names else m.group(0)
    code = CONST.sub(drop, code)
    fields = ''.join('    vec3 uC%d;\n' % i for i in range(len(found)))
    code = re.sub(r'(uniform buf \{.*?)(\n\};)', lambda m: m.group(1) + '\n' + fields.rstrip('\n') + m.group(2), code, count=1, flags=re.S)
    defs = ''.join('#define %s uC%d\n' % (n, i) for i, n in enumerate(names))
    code = re.sub(r'(\n\};\n)', lambda m: m.group(1) + defs, code, count=1)
    return code, cols


def shader_file(f, qsb):
    code, cols = shader(open(f).read())
    if not cols:
        return 0
    open(f, 'w').write(code)
    json.dump(cols, open(os.path.splitext(f)[0] + '.pal.json', 'w'))
    r = subprocess.run([qsb, '--glsl', '100es,120,150', '--hlsl', '50', '--msl', '12', '-o', f + '.qsb', f], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[:3000])
    return len(cols)


if __name__ == '__main__':
    if sys.argv[1:2] == ['--shader']:
        args = sys.argv[2:]
        qsb = args.pop() if args and not args[-1].endswith('.frag') else '/usr/lib/qt6/bin/qsb'
        for f in args:
            print(f, shader_file(f, qsb), 'colors')
        raise SystemExit
    for p in sys.argv[1:]:
        src = open(p, encoding='utf-8').read()
        out = convert(src)
        if out != src:
            open(p, 'w', encoding='utf-8').write(out)
        print(p, len(PROP.findall(src)), 'colors')
