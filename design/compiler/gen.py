#!/usr/bin/env python3
"""Builds a native QML scene from the template tree (tree.py) and the browser measurement (measure.js).
Every element of the design becomes a real QML element; slots ({{x}}) become bindings to the values
of the design logic (root.v) that logic.py brings over to QML. No images, no HTML.
  gen.py <tree.json> <measure.json> <Scene.qml>"""
import json, re, sys
import livecolors

HOLE = re.compile(r'\{\{+(.*?)\}\}+', re.S)
tree = json.load(open(sys.argv[1]))
meas = json.load(open(sys.argv[2]))
GRAD = {}      # id -> radialGradient-Knoten
KEYS = set()   # values of the logic that the scene needs (each its own property: only what changed is recomputed)
CLIPS = {}     # id -> clipPath-Knoten
out = []
stats = {'el': 0, 'skip': 0, 'path': 0, 'text': 0, 'dyn': 0}


def q(s):
    return json.dumps(s, ensure_ascii=False)


def f(v):
    v = round(float(v), 3)
    return str(int(v)) if v == int(v) else str(v)


def pxv(s):
    m = re.match(r'\s*(-?[\d.]+)', s or '')
    return float(m.group(1)) if m else 0.0


def expr(path, scope):
    path = path.strip().strip('{}').strip()   # Tippfehler im Design: {{{{x}}}} meint {{x}}
    if path in ('true', 'false'):
        return path
    if re.fullmatch(r'-?[\d.]+', path):
        return path
    head, *rest = path.split('.')
    if head not in scope:
        KEYS.add(head)
    base = scope.get(head, 'root.k_' + head)
    for r in rest:
        base += '?.' + r
    return base


def tmpl(s, scope):
    """Text with slots -> JS expression (or None if static)."""
    if '{{' not in s:
        return None
    parts, pos = [], 0
    for m in HOLE.finditer(s):
        if m.start() > pos:
            parts.append(q(s[pos:m.start()]))
        parts.append('Dc.s(%s)' % expr(m.group(1), scope))
        pos = m.end()
    if pos < len(s):
        parts.append(q(s[pos:]))
    return ' + '.join(parts)


def only_hole(s, scope):
    m = HOLE.fullmatch(s.strip())
    return expr(m.group(1), scope) if m else None


def decls(style):
    """Stil-Attribut -> [(eigenschaft, wert)], ganze Luecken als ('*', wert)."""
    res = []
    for d in style.split(';'):
        d = d.strip()
        if not d:
            continue
        if d.startswith('{{') and ':' not in d.replace('{{', '').replace('}}', '').split('}}')[0]:
            res.append(('*', d))
            continue
        i = d.find(':')
        if i < 0:
            res.append(('*', d))
        else:
            res.append((d[:i].strip().lower(), d[i + 1:].strip()))
    return res


def css_color(c):
    ms = re.match(r'color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*/\s*([\d.e-]+))?\)', c or '')
    if ms:   # Ergebnis von color-mix() im Browser
        r_, g_, b_ = (max(0, min(255, round(float(ms.group(i)) * 255))) for i in (1, 2, 3))
        c = 'rgba(%d, %d, %d, %s)' % (r_, g_, b_, ms.group(4) or '1')
    m = re.match(r'rgba?\(([^)]*)\)', c or '')
    if not m:
        return None if c in (None, '', 'none', 'transparent') else c
    p = [float(x) for x in re.split(r'[\s,/]+', m.group(1)) if x]
    a = p[3] if len(p) > 3 else 1.0
    if a <= 0:
        return None
    return '#%02x%02x%02x%02x' % (round(a * 255), round(p[0]), round(p[1]), round(p[2])) if a < 1 else '#%02x%02x%02x' % tuple(round(x) for x in p[:3])


def mul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(4)) for j in range(4)] for i in range(4)]


def tr4(x, y, z=0.0):
    return [[1, 0, 0, x], [0, 1, 0, y], [0, 0, 1, z], [0, 0, 0, 1]]


def m4(m):
    return 'Matrix4x4 { matrix: Qt.matrix4x4(%s) }' % ', '.join(f(m[i][j]) for i in range(4) for j in range(4))


PERSP = {}   # element no. -> perspective the parent element gives its children (CSS perspective)


def matrix_of(cs, w, h, n=None):
    t = cs.get('transform', 'none')
    o = (cs.get('transformOrigin') or '0px 0px').split()
    ox, oy = pxv(o[0]), pxv(o[1]) if len(o) > 1 else 0
    m3 = re.match(r'matrix3d\(([^)]*)\)', t or '')
    pp = PERSP.get(n)
    if m3 or pp:
        # 3D as in the browser: origin, matrix (column-wise), before that the parent element's perspective
        v = [float(x) for x in m3.group(1).split(',')] if m3 else None
        M = [[v[j * 4 + i] for j in range(4)] for i in range(4)] if v else None
        if not M:
            mm = re.match(r'matrix\(([^)]*)\)', t or '')
            if mm:
                a, b, c, d, e, ff = [float(x) for x in mm.group(1).split(',')]
                M = [[a, c, 0, e], [b, d, 0, ff], [0, 0, 1, 0], [0, 0, 0, 1]]
            else:
                M = tr4(0, 0)
        R = mul(mul(tr4(ox, oy), M), tr4(-ox, -oy))
        if pp:
            d, px_, py_ = pp
            P = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, -1 / d, 1]]
            R = mul(mul(mul(tr4(px_, py_), P), tr4(-px_, -py_)), R)
        return m4(R)
    if not t or t == 'none':
        return None
    m = re.match(r'matrix\(([^)]*)\)', t)
    if not m:
        return None
    a, b, c, d, e, ff = [float(x) for x in m.group(1).split(',')]
    if (a, b, c, d, e, ff) == (1, 0, 0, 1, 0, 0):
        return None
    o = (cs.get('transformOrigin') or '0px 0px').split()
    ox, oy = pxv(o[0]), pxv(o[1]) if len(o) > 1 else 0
    # T(o) * M * T(-o)
    tx = e + ox - a * ox - c * oy
    ty = ff + oy - b * ox - d * oy
    return 'Matrix4x4 { matrix: Qt.matrix4x4(%s, %s, 0, %s, %s, %s, 0, %s, 0, 0, 1, 0, 0, 0, 0, 1) }' % (f(a), f(c), f(tx), f(b), f(d), f(ty))


def emit(line, ind):
    out.append('    ' * ind + line)


def inst(n):
    return meas.get(str(n))


def per_occ(vals):
    """equal values -> constant, otherwise list by index"""
    if all(v == vals[0] for v in vals):
        return f(vals[0])
    return '[%s][index] ?? %s' % (', '.join(f(v) for v in vals), f(vals[0]))


def children(node, ind, scope, svg=False):
    run = []

    def flush():
        if run:
            shape(run, ind, scope)
            run.clear()
    for c in node['c']:
        if svg and c['t'] == 'el' and c['tag'] in ('path', 'circle', 'rect', 'ellipse', 'line', 'polygon', 'polyline'):
            if inst(c['n']):
                run.append(c)
            continue
        flush()
        if c['t'] == 'el':
            element(c, ind, scope, svg)
        elif c['t'] == 'for':
            lst = only_hole(c['list'], scope)
            v = 'l%d' % len(out)
            emit('Repeater {', ind)
            emit('model: Dc.n(%s)' % lst, ind + 1)
            emit('Item {', ind + 1)
            emit('id: %s_i' % v, ind + 2)
            emit('required property int index', ind + 2)
            emit('property var %s: Dc.at(%s, index)' % (v, lst), ind + 2)
            emit('width: parent ? parent.width : 0; height: parent ? parent.height : 0', ind + 2)
            sc = dict(scope)
            sc[c['as']] = v
            children(c, ind + 2, sc, svg)
            emit('}', ind + 1)
            emit('}', ind)
        elif c['t'] == 'if':
            e = only_hole(c['v'], scope)
            emit('Item {', ind)
            emit('visible: !!(%s)' % e, ind + 1)
            emit('width: parent ? parent.width : 0; height: parent ? parent.height : 0', ind + 1)
            children(c, ind + 1, scope, svg)
            emit('}', ind)
    flush()


def circle_path(at):
    cx, cy, r = float(at.get('cx', 0)), float(at.get('cy', 0)), float(at.get('r', 0))
    return 'M%s %sa%s %s 0 1 0 %s 0a%s %s 0 1 0 %s 0Z' % (f(cx - r), f(cy), f(r), f(r), f(2 * r), f(r), f(r), f(-2 * r))


CAP = {'butt': 'ShapePath.FlatCap', 'round': 'ShapePath.RoundCap', 'square': 'ShapePath.SquareCap'}
JOIN = {'miter': 'ShapePath.MiterJoin', 'round': 'ShapePath.RoundJoin', 'bevel': 'ShapePath.BevelJoin'}


def shape(nodes, ind, scope):
    emit('Shape {', ind)
    emit('preferredRendererType: Shape.CurveRenderer', ind + 1)
    for c in nodes:
        m = inst(c['n'])[0]
        cs, at = m['cs'], m.get('at', {})
        a = c['a']
        dyn = dict((k, v) for k, v in decls(a.get('style', '')) if '{{' in v)
        op = float(cs.get('opacity', 1))
        stats['path'] += 1
        emit('ShapePath {', ind + 1)
        # Fuellung
        fill = cs.get('fill', 'none')
        fo = float(cs.get('fillOpacity', 1)) * op
        gm = re.match(r'url\("?#([^")]+)"?\)', fill)
        if 'fill' in dyn:
            emit('fillColor: Dc.col(%s, %s)' % (tmpl(dyn['fill'], scope), f(fo)), ind + 2)
        elif gm and gm.group(1) in GRAD and m.get('bb'):
            radial(GRAD[gm.group(1)], m['bb'], fo, ind + 2)
        elif gm and gm.group(1) in LGRAD and m.get('bb'):
            linear(LGRAD[gm.group(1)], m['bb'], fo, ind + 2)
        elif gm:
            emit('fillColor: %s' % pattern_color(gm.group(1), fo), ind + 2)
        else:
            col = css_color(fill) if fill != 'none' else None
            emit('fillColor: %s' % ('Dc.col(%s, %s)' % (q(fill), f(fo)) if col else '"transparent"'), ind + 2)
        emit('fillRule: %s' % ('ShapePath.OddEvenFill' if cs.get('fillRule') == 'evenodd' else 'ShapePath.WindingFill'), ind + 2)
        # Strich
        stroke = cs.get('stroke', 'none')
        so = float(cs.get('strokeOpacity', 1)) * op
        sw = pxv(cs.get('strokeWidth', '1'))
        if 'stroke' in dyn:
            emit('strokeColor: Dc.col(%s, %s)' % (tmpl(dyn['stroke'], scope), f(so)), ind + 2)
            emit('strokeWidth: %s' % f(sw), ind + 2)
        elif stroke not in ('none', '') and css_color(stroke):
            emit('strokeColor: Dc.col(%s, %s)' % (q(stroke), f(so)), ind + 2)
            emit('strokeWidth: %s' % f(sw), ind + 2)
        else:
            emit('strokeColor: "transparent"; strokeWidth: -1', ind + 2)
        emit('capStyle: %s; joinStyle: %s' % (CAP.get(cs.get('strokeLinecap'), CAP['butt']), JOIN.get(cs.get('strokeLinejoin'), JOIN['miter'])), ind + 2)
        if cs.get('strokeLinejoin') == 'miter':
            emit('miterLimit: %s' % f(float(cs.get('strokeMiterlimit', 4))), ind + 2)
        da = cs.get('strokeDasharray', 'none')
        if da not in ('none', '') and sw > 0:
            pat = [pxv(x) / sw for x in re.split(r'[\s,]+', da) if x]
            if len(pat) % 2:
                pat += pat
            emit('strokeStyle: ShapePath.DashLine; dashPattern: [%s]' % ', '.join(f(x) for x in pat), ind + 2)
            if 'stroke-dashoffset' in dyn:
                emit('dashOffset: Dc.px(%s) / %s' % (tmpl(dyn['stroke-dashoffset'], scope), f(sw)), ind + 2)
            else:
                emit('dashOffset: %s' % f(pxv(cs.get('strokeDashoffset', '0')) / sw), ind + 2)
        # Form
        if c['tag'] == 'circle':
            d = circle_path(at)
            emit('PathSvg { path: %s }' % q(d), ind + 2)
        elif c['tag'] == 'rect':
            x, y, w, h = (float(at.get(k, 0)) for k in ('x', 'y', 'width', 'height'))
            emit('PathSvg { path: %s }' % q('M%s %sh%sv%sh%sZ' % (f(x), f(y), f(w), f(h), f(-w))), ind + 2)
        else:
            dd = c['a'].get('d', '')
            e = tmpl(dd, scope)
            if e:
                stats['dyn'] += 1
                emit('PathSvg { path: %s }' % e, ind + 2)
            else:
                emit('PathSvg { path: %s }' % q(at.get('d', dd)), ind + 2)
        emit('}', ind + 1)
    emit('}', ind)


def radial(g, bb, op, ind):
    a = g['a']
    cx, cy, r = float(a.get('cx', 0.5)), float(a.get('cy', 0.5)), float(a.get('r', 0.5))
    fx, fy = float(a.get('fx', cx)), float(a.get('fy', cy))
    x, y, w, h = bb
    rr = r * (w + h) / 2
    emit('fillGradient: RadialGradient {', ind)
    emit('centerX: %s; centerY: %s; centerRadius: %s; focalX: %s; focalY: %s' % (f(x + cx * w), f(y + cy * h), f(rr), f(x + fx * w), f(y + fy * h)), ind + 1)
    for s in g['c']:
        if s['t'] == 'el' and s['tag'] == 'stop':
            sa = s['a']
            c = sa.get('stop-color', '#000')
            so = float(sa.get('stop-opacity', 1)) * op
            emit('GradientStop { position: %s; color: Dc.col(%s, %s) }' % (f(float(sa.get('offset', 0))), q(c), f(so)), ind + 1)
    emit('}', ind)


LGRAD = {}


def linear(g, bb, op, ind):
    a = g['a']
    x, y, w, h = bb
    user = a.get('gradientUnits') == 'userSpaceOnUse'
    P = lambda k, d: float(str(a.get(k, d)).rstrip('%')) / (100 if str(a.get(k, d)).endswith('%') else 1)
    x1, y1, x2, y2 = P('x1', 0), P('y1', 0), P('x2', 1), P('y2', 0)
    if not user:
        x1, x2, y1, y2 = x + x1 * w, x + x2 * w, y + y1 * h, y + y2 * h
    emit('fillGradient: LinearGradient {', ind)
    emit('x1: %s; y1: %s; x2: %s; y2: %s' % (f(x1), f(y1), f(x2), f(y2)), ind + 1)
    for s_ in g['c']:
        if s_['t'] == 'el' and s_['tag'] == 'stop':
            sa = s_['a']
            off = sa.get('offset', '0')
            off = float(off.rstrip('%')) / 100 if off.endswith('%') else float(off)
            emit('GradientStop { position: %s; color: Dc.col(%s, %s) }' % (f(off), q(sa.get('stop-color', '#000')), f(float(sa.get('stop-opacity', 1)) * op)), ind + 1)
    emit('}', ind)


PATS = {}


def pattern_color(pid, op):
    # <pattern> (e.g. Blockwelt surfaces): for now the pattern's first fill color, until pattern tiles are native
    p = PATS.get(pid) or LGRAD.get(pid) or GRAD.get(pid)
    if p:
        for x in p['c']:
            if x['t'] == 'el':
                c = x['a'].get('fill') or x['a'].get('stop-color')
                if not c:
                    m = re.search(r'fill:\s*([^;]+)', x['a'].get('style', ''))
                    c = m.group(1).strip() if m else None
                if c and '{{' not in c and not c.startswith('url'):
                    return 'Dc.col(%s, %s)' % (q(c), f(op))
    return '"transparent"'


def collect(node):
    for c in node.get('c', []):
        if c['t'] == 'el' and c['tag'] == 'radialGradient':
            GRAD[c['a'].get('id')] = c
        if c['t'] == 'el' and c['tag'] == 'pattern':
            PATS[c['a'].get('id')] = c
        if c['t'] == 'el' and c['tag'] == 'linearGradient':
            LGRAD[c['a'].get('id')] = c
        if c['t'] == 'el' and c['tag'] == 'clipPath':
            CLIPS[c['a'].get('id')] = c
        collect(c)


def element(c, ind, scope, svg):
    tag = c['tag']
    if tag in ('defs', 'clipPath', 'radialGradient', 'linearGradient', 'stop', 'dc-import', 'script', 'style', 'symbol', 'pattern'):
        return
    if tag == 'use':   # preview of a wallpaper (placeholder in the design) -> real image from the bridge
        h = tmpl(c['a'].get('href', ''), scope) or q(c['a'].get('href', ''))
        emit('Image { width: parent.width; height: parent.height; fillMode: Image.PreserveAspectCrop; asynchronous: true; smooth: true; mipmap: true; sourceSize.width: 640; source: root.wpSrc(%s) }' % h, ind)
        return
    ms = inst(c['n'])
    if not ms:
        stats['skip'] += 1
        emit('// nicht vermessen: <%s> %d' % (tag, c['n']), ind)
        return
    stats['el'] += 1
    m = ms[0]
    cs, a = m['cs'], c['a']
    dl = decls(a.get('style', ''))
    dyn = dict((k, v) for k, v in dl if '{{' in v and k != '*')
    whole = [v for k, v in dl if k == '*']
    if svg:   # <g> innerhalb von SVG
        if tag != 'g':
            emit('// nicht unterstuetzt: <%s>' % tag, ind)
            return
        emit('Item {', ind)
        emit('width: parent ? parent.width : 0; height: parent ? parent.height : 0', ind + 1)
        op = float(cs.get('opacity', 1))
        if op < 1:
            emit('opacity: %s' % f(op), ind + 1)
        mt = matrix_of(cs, 0, 0, c['n'])
        if mt:
            emit('transform: %s' % mt, ind + 1)
        cp = re.match(r'url\("?#([^")]+)"?\)', cs.get('clipPath', ''))
        if cp and cp.group(1) in CLIPS:
            clipmask(CLIPS[cp.group(1)], ind + 1)
        children(c, ind + 1, scope, True)
        emit('}', ind)
        return
    if cs.get('display') == 'none' and not any(k == 'display' for k in dyn) and not whole:
        return
    if tag == 'canvas':   # the design's shader canvases -> native shader (DcHost provides it)
        which = 'fxBg' if 'fxbg' in a.get('class', '') else 'fxFx' if 'fxFx' in a.get('ref', '') else 'fxWin'
        emit('Loader { x: %s; y: %s; width: %s; height: %s; sourceComponent: root.%s }' % (f(m['rel'][0]), f(m['rel'][1]), f(m['r'][2]), f(m['r'][3]), which), ind)
        return
    if cs.get('perspective') not in (None, 'none'):
        po = (cs.get('perspectiveOrigin') or '50% 50%').split()
        pv = (pxv(cs['perspective']), pxv(po[0]) - 0, pxv(po[1]) if len(po) > 1 else 0)
        for ch in c['c']:
            if ch['t'] == 'el':
                # origin of the perspective in the child's coordinates
                cm = inst(ch['n'])
                cr = cm[0].get('rel', [0, 0]) if cm else [0, 0]
                PERSP[ch['n']] = (pv[0], pv[1] - cr[0], pv[2] - cr[1])
    rel = [mm['rel'] for mm in ms]
    r = m['r']
    bg = css_color(cs.get('backgroundColor'))
    bw = [pxv(cs.get('border%sWidth' % s)) if cs.get('borderTopStyle') != 'none' else 0 for s in ('Top', 'Right', 'Bottom', 'Left')]
    rad = [pxv(cs.get('border%sRadius' % s)) for s in ('TopLeft', 'TopRight', 'BottomRight', 'BottomLeft')]
    if c['n'] == 0:
        bg = None   # root = desktop of the draft: stays transparent, you see the real desktop
    is_rect = bool(bg) or 'background' in dyn or 'background-color' in dyn or any(bw) or 'border' in dyn
    kind = 'Rectangle' if is_rect else 'Item'
    if tag == 'svg':
        kind = 'Item'
    emit('%s {' % kind, ind)
    I = ind + 1
    # Lage
    def geo(prop, css_key, idx):
        base = per_occ([x[idx] for x in rel]) if idx < 2 else f(r[idx])
        if css_key in dyn:
            e = tmpl(dyn[css_key], scope)
            emit('%s: %s + Dc.px(%s) - %s' % (prop, base, e, f(pxv(cs.get(css_key)))), I)
        elif whole:
            emit('%s: _s[%s] !== undefined ? %s + Dc.px(_s[%s]) - %s : %s' % (prop, q(css_key), base, q(css_key), f(pxv(cs.get(css_key))), base), I)
        else:
            emit('%s: %s' % (prop, base), I)
    if whole:
        emit('id: e%d' % c['n'], I)
        emit('property var _s: Dc.css(%s)' % ' + ";" + '.join(tmpl(w, scope) for w in whole), I)
    geo('x', 'left', 0)
    geo('y', 'top', 1)
    geo('width', 'width', 2)
    geo('height', 'height', 3)
    # Sichtbarkeit, Deckkraft, Transform
    vis = []
    if 'display' in dyn:
        vis.append('(%s) !== "none"' % tmpl(dyn['display'], scope))
    if whole:
        vis.append('_s.display !== "none"')
    if cs.get('visibility') == 'hidden':
        vis.append('false')
    if vis:
        emit('visible: %s' % ' && '.join(vis), I)
    op = float(cs.get('opacity', 1))
    if 'opacity' in dyn:
        emit('opacity: Dc.px(%s)' % tmpl(dyn['opacity'], scope), I)
    elif whole:
        emit('opacity: _s.opacity !== undefined ? Dc.px(_s.opacity) : %s' % f(op), I)
    elif op < 1:
        emit('opacity: %s' % f(op), I)
    if 'transform' in dyn or whole:
        te = tmpl(dyn['transform'], scope) if 'transform' in dyn else 'e%d._s.transform' % c['n']
        oe = q(dyn.get('transform-origin', cs.get('transformOrigin', '50% 50%'))) if not whole else 'e%d._s["transform-origin"] || %s' % (c['n'], q(cs.get('transformOrigin', '50% 50%')))
        emit('transform: Matrix4x4 { matrix: Dc.mat(%s, %s, %s, %s) }' % (te, oe, f(r[2]), f(r[3])), I)
    else:
        mt = matrix_of(cs, r[2], r[3], c['n'])
        if mt:
            emit('transform: %s' % mt, I)
    if whole:
        k = 'e%d' % c['n']
        emit('layer.enabled: !!%s._s["clip-path"]' % k, I)
        emit('layer.effect: MultiEffect { maskEnabled: true; maskThresholdMin: 0.5; maskSpreadAtMin: 1.0; maskSource: %s_m }' % k, I)
        emit('Item { id: %s_m; visible: false; layer.enabled: !!%s._s["clip-path"]; width: parent.width; height: parent.height; property var c: Dc.inset(%s._s["clip-path"], width, height)' % (k, k, k), I)
        emit('    Rectangle { x: parent.c.x; y: parent.c.y; width: parent.c.w; height: parent.c.h; topLeftRadius: parent.c.r[0]; topRightRadius: parent.c.r[1]; bottomRightRadius: parent.c.r[2]; bottomLeftRadius: parent.c.r[3]; color: "white"; antialiasing: true } }', I)
    if cs.get('overflow') == 'hidden' and tag != 'svg' or (tag == 'svg' and cs.get('overflow') == 'hidden'):
        emit('clip: true', I)
    try:
        z = int(cs.get('zIndex'))
        emit('z: %d' % z, I)
    except (TypeError, ValueError):
        pass
    if is_rect:
        if 'background' in dyn or 'background-color' in dyn:
            emit('color: Dc.col(%s)' % tmpl(dyn.get('background', dyn.get('background-color')), scope), I)
        else:
            emit('color: %s' % q(bg or 'transparent'), I)
        if len(set(rad)) == 1:
            if rad[0]:
                emit('radius: %s' % f(rad[0]), I)
        else:
            emit('topLeftRadius: %s; topRightRadius: %s; bottomRightRadius: %s; bottomLeftRadius: %s' % tuple(f(x) for x in rad), I)
        if 'border' in dyn:
            bm = tmpl(dyn['border'], scope)
            emit('border.width: Dc.px(%s); border.color: Dc.col((%s).split(" ").slice(2).join(" "))' % (bm, bm), I)
        elif any(bw) and len(set(bw)) == 1:
            emit('border.width: %s; border.color: %s' % (f(bw[0]), q(css_color(cs.get('borderTopColor')) or 'transparent')), I)
        elif any(bw):
            for side, w in zip(('Top', 'Right', 'Bottom', 'Left'), bw):
                if not w:
                    continue
                geo_s = {'Top': 'x: 0; y: 0; width: parent.width; height: %s', 'Bottom': 'x: 0; y: parent.height - %s; width: parent.width; height: %s',
                         'Left': 'x: 0; y: 0; height: parent.height; width: %s', 'Right': 'x: parent.width - %s; y: 0; height: parent.height; width: %s'}[side]
                emit('Rectangle { %s; color: %s }' % (geo_s.replace('%s', f(w)), q(css_color(cs.get('border%sColor' % side)) or 'transparent')), I)
    # SVG-Wurzel: viewBox
    if tag == 'svg':
        vb = (m.get('at') or {}).get('viewBox') or a.get('viewBox')
        emit('Item {', I)
        if vb:
            vx, vy, vw, vh = [float(x) for x in vb.replace(',', ' ').split()]
            sx, sy = r[2] / vw if vw else 1, r[3] / vh if vh else 1
            emit('width: %s; height: %s' % (f(vw), f(vh)), I + 1)
            emit('transform: Matrix4x4 { matrix: Qt.matrix4x4(%s, 0, 0, %s, 0, %s, 0, %s, 0, 0, 1, 0, 0, 0, 0, 1) }' % (f(sx), f(-vx * sx), f(sy), f(-vy * sy)), I + 1)
        else:
            emit('width: parent.width; height: parent.height', I + 1)
        children(c, I + 1, scope, True)
        emit('}', I)
    else:
        text(c, m, ms, cs, dyn, I, scope)
        children(c, I, scope, False)
    # Bedienung
    oc = a.get('onClick')
    if oc and c['n'] != 0:
        emit('MouseArea {', I)
        emit('anchors.fill: parent; cursorShape: Qt.PointingHandCursor', I + 1)
        emit('onClicked: (m) => { const p = mapToItem(root, m.x, m.y); root.press(%s, p.x, p.y) }' % only_hole(oc, scope), I + 1)
        emit('}', I)
    if tag == 'textarea':
        emit('TextEdit { anchors.fill: parent; anchors.margins: %s; wrapMode: TextEdit.Wrap; color: %s; font.family: %s; font.pointSize: %s * 0.75; text: Dc.s(%s); onTextChanged: root.change(%s, text) }' % (
            f(pxv(cs.get('paddingLeft'))), q(css_color(cs.get('color')) or '#fff'), q(fam(cs)), f(pxv(cs.get('fontSize'))),
            only_hole(a.get('value', ''), scope) or '""', only_hole(a.get('onChange', ''), scope) or 'null'), I)
    emit('}', ind)


def fam(cs):
    return (cs.get('fontFamily') or '').split(',')[0].strip().strip('"\'')


def text(c, m, ms, cs, dyn, I, scope):
    txt = [x for x in c['c'] if x['t'] == 'tx']
    if not txt:
        return
    raw = ''.join(x['v'] for x in txt)
    e = tmpl(raw, scope)
    stats['text'] += 1
    r = m['r']
    tr = m.get('tr')
    al = cs.get('textAlign', 'start')
    pl, pr = pxv(cs.get('paddingLeft')), pxv(cs.get('paddingRight'))
    emit('Text {', I)
    J = I + 1
    emit('text: %s' % (e if e else q(m.get('txt', raw).strip('\n'))), J)
    if al in ('center', 'right', 'end'):
        emit('x: %s; width: parent.width - %s' % (f(pl), f(pl + pr)), J)
        emit('horizontalAlignment: %s' % ('Text.AlignHCenter' if al == 'center' else 'Text.AlignRight'), J)
    elif tr:
        emit('x: %s' % f(tr[0] - r[0]), J)
    else:
        emit('x: %s' % f(pl), J)
    lhp = cs.get('lineHeight', 'normal')
    if tr:
        emit('y: %s' % f(tr[1] - r[1]), J)
    elif lhp.endswith('px'):
        # text was empty when measured: center it in the line height like CSS
        emit('y: %s; height: %s; verticalAlignment: Text.AlignVCenter' % (f(pxv(cs.get('paddingTop'))), f(pxv(lhp))), J)
    else:
        emit('y: %s' % f(pxv(cs.get('paddingTop'))), J)
    if tr and m.get('lines', 1) > 1 and cs.get('whiteSpace') not in ('pre', 'nowrap'):
        if al not in ('center', 'right', 'end'):
            emit('width: parent.width - %s' % f(pl + pr), J)
        emit('wrapMode: Text.Wrap', J)
        lh = cs.get('lineHeight')
        if lh and lh.endswith('px'):
            emit('lineHeightMode: Text.FixedHeight; lineHeight: %s' % f(pxv(lh)), J)
    if 'font' in dyn:
        fe = tmpl(dyn['font'], scope)
        emit('font.family: Dc.font(%s).fam; font.pointSize: Dc.font(%s).size * 0.75; font.weight: Dc.font(%s).w' % (fe, fe, fe), J)
    else:
        fs_ = pxv(cs.get('fontSize'))
        size = 'font.pixelSize: %d' % fs_ if fs_ == int(fs_) else 'font.pointSize: %s' % f(fs_ * 0.75)   # fractions only above points (96 dpi)
        emit('font.family: %s; %s; font.weight: %s' % (q(fam(cs)), size, cs.get('fontWeight', '400')), J)
    ls = cs.get('letterSpacing', 'normal')
    if ls not in ('normal', '0px'):
        emit('font.letterSpacing: %s' % f(pxv(ls)), J)
    if cs.get('fontStyle') == 'italic':
        emit('font.italic: true', J)
    tt = cs.get('textTransform')
    if tt in ('uppercase', 'lowercase'):
        emit('font.capitalization: %s' % ('Font.AllUppercase' if tt == 'uppercase' else 'Font.AllLowercase'), J)
    if 'color' in dyn:
        emit('color: Dc.col(%s)' % tmpl(dyn['color'], scope), J)
    else:
        emit('color: %s' % q(css_color(cs.get('color')) or 'transparent'), J)
    if e and al not in ('center', 'right', 'end') and cs.get('textOverflow') != 'ellipsis' and cs.get('whiteSpace') in ('nowrap', 'pre') and r[2] > 0:
        # real values can be longer than the draft text: shorten softly instead of running into the neighbor
        emit('width: Math.max(implicitWidth > parent.width - x - %s ? parent.width - x - %s : implicitWidth, 0); elide: Text.ElideRight' % (f(pr), f(pr)), J)
    if cs.get('textOverflow') == 'ellipsis':
        if not (al in ('center', 'right', 'end') or (tr and m.get('lines', 1) > 1 and cs.get('whiteSpace') not in ('pre', 'nowrap'))):
            emit('width: parent.width - %s' % f(pl + pr), J)
        emit('elide: Text.ElideRight', J)
    emit('renderType: Text.NativeRendering', J)
    emit('}', I)


def clipmask(cp, ind):
    # clip to any SVG shape: layer with a soft mask (edges smoothed)
    d = ''.join((x['a'].get('d', '') if x['tag'] == 'path' else '') for x in cp['c'] if x['t'] == 'el')
    if not d:
        return
    k = 'cm%d' % len(out)
    emit('layer.enabled: true; layer.smooth: true', ind)
    emit('layer.effect: MultiEffect { maskEnabled: true; maskThresholdMin: 0.0; maskSpreadAtMin: 0.0; maskSource: %s }' % k, ind)
    emit('Shape { id: %s; visible: false; layer.enabled: true; width: parent.width; height: parent.height; preferredRendererType: Shape.CurveRenderer; ShapePath { fillColor: "white"; strokeWidth: -1; strokeColor: "transparent"; PathSvg { path: %s } } }' % (k, q(d)), ind)


root = tree
collect(root)
emit('// GENERATED by design/compiler/gen.py from the Claude design - do not edit by hand.', 0)
emit('import QtQuick', 0)
emit('import QtQuick.Shapes', 0)
emit('import QtQuick.Effects', 0)
emit('import "../../Dc.js" as Dc', 0)
emit('', 0)
emit('Item {', 0)
emit('id: root', 1)
emit('property var v: ({})', 1)
emit('@KEYS@', 1)
emit('signal press(var fn, real x, real y)', 1)
emit('signal change(var fn, string value)', 1)
emit('property Component fxBg: null', 1)
emit('property Component fxFx: null', 1)
emit('property Component fxWin: null', 1)
emit('property var wpSrc: (ref) => ""', 1)
emit('width: 2560; height: 1080', 1)
children(root, 1, {}, False)
emit('}', 0)
i = out.index('    @KEYS@')
out[i] = '\n'.join('    property var k_%s' % k for k in sorted(KEYS))
text = '\n'.join(out) + '\n'
if livecolors.applies(sys.argv[3]):
    text = livecolors.convert(text)
open(sys.argv[3], 'w', encoding='utf-8').write(text)
print(stats, 'lines', len(out))
