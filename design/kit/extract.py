#!/usr/bin/env python3
"""Build data for the native dashboard building blocks (quickshell/kit/skins/<theme>.json).
Source: template tree (tree.json) and browser measurement (measure.json) of one of the design's dashboards,
stored in design/quellen/_mess. Positions come from the measurement (exactly as in the browser, also for
flex layouts), colors/fonts from the computed styles, slots ({{x}}) from the template.
Data only, no HTML at runtime. Build tool only.
  extract.py <design.dc.html> <_mess/Name> <out.json>"""
import json, re, sys
import islandstyle

src = open(sys.argv[1], encoding='utf-8').read()
tree = json.load(open(sys.argv[2] + '.tree.json'))
meas = json.load(open(sys.argv[2] + '.json'))
HOLE = re.compile(r'^\{\{\s*([\w.]+)\s*\}\}$')


def const(name, default=None):
    m = re.search(r'^const %s = (.*?);$' % name, src, re.M)
    try:
        return json.loads(m.group(1)) if m else default
    except ValueError:
        return default


def css(style):
    o = {}
    for d in (style or '').split(';'):
        if ':' in d:
            k, v = d.split(':', 1)
            o[k.strip().lower()] = v.strip()
    return o


def px(v):
    m = re.match(r'\s*(-?[\d.]+)', v or '')
    return float(m.group(1)) if m else 0.0


def hole(v):
    m = HOLE.match((v or '').strip())
    return m.group(1) if m else None


def holein(v):
    m = re.match(r'^\{\{\s*([\w.]+)\s*\}\}(px)?$', (v or '').strip())
    return m.group(1) if m else None


def font(f):
    m = re.match(r"\s*(?:(italic)\s+)?(?:(\d{3}|bold)\s+)?([\d.]+)px(?:/[\d.]+px)?\s+'?\"?([^',\"]+)", f or '')
    if not m:
        return None
    return {'w': 700 if m.group(2) == 'bold' else int(m.group(2) or 400), 'size': float(m.group(3)), 'fam': m.group(4).strip()}


def cfont(cs):
    return font('%s %s %s' % (cs.get('fontWeight', '400'), cs.get('fontSize', '11px'), cs.get('fontFamily', 'JetBrains Mono')))


def rgba(c):
    """computed color; None if transparent"""
    m = re.match(r'rgba?\(([^)]*)\)', c or '')
    if not m:
        return c if c and c not in ('transparent', 'none') else None
    p = [float(x) for x in re.split(r'[\s,/]+', m.group(1)) if x]
    if len(p) > 3 and p[3] <= 0:
        return None
    return c


def M(n, k=0):
    ms = meas.get(str(n))
    return ms[k] if ms and len(ms) > k else None


HEAD_ICONS = {'M9 5h10v10M19 5L6 18', 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7', 'M5 5h14v14H5z'}


def path_spec(node, ox, oy, sc):
    a, st = node['a'], css(node['a'].get('style'))
    cs = (M(node['n']) or {}).get('cs', {})
    p = {'x': ox, 'y': oy, 's': sc}
    if node['tag'] == 'circle':
        vals = [a.get('cx', '0'), a.get('cy', '0'), a.get('r', '0')]
        if any(hole(v) for v in vals):
            p['circ'] = [hole(v) or float(v) for v in vals]       # circle with values from the logic
        else:
            cx, cy, r = (float(v) for v in vals)
            p['d'] = 'M%g %ga%g %g 0 1 0 %g 0a%g %g 0 1 0 %g 0Z' % (cx - r, cy, r, r, 2 * r, r, r, -2 * r)
    else:
        d = a.get('d', '')
        if hole(d): p['dk'] = hole(d)
        else: p['d'] = d
    for prop in ('fill', 'stroke'):
        v = st.get(prop, a.get(prop))
        if hole(v):
            p[prop + 'k'] = hole(v)
        else:
            c = cs.get(prop) or v or ('#000' if prop == 'fill' else 'none')
            p[prop] = 'none' if c.startswith('url') else c
    p['sw'] = px(cs.get('strokeWidth') or st.get('stroke-width') or '1')
    p['cap'] = cs.get('strokeLinecap', st.get('stroke-linecap', 'butt'))
    p['join'] = cs.get('strokeLinejoin', st.get('stroke-linejoin', 'miter'))
    p['rule'] = cs.get('fillRule', st.get('fill-rule', 'nonzero'))
    op = float(cs.get('opacity', st.get('opacity', 1)) or 1)
    if op < 1: p['op'] = op
    da = cs.get('strokeDasharray', 'none')
    if da and da != 'none': p['dash'] = [px(x) for x in re.split(r'[\s,]+', da) if x]
    return p


def rect_spec(st, cs, base):
    bg = rgba(cs.get('backgroundColor'))
    bws = [px(cs.get('border%sWidth' % s)) if cs.get('borderTopStyle', 'none') != 'none' else 0 for s in ('Top', 'Right', 'Bottom', 'Left')]
    bgh = hole(st.get('background')) or hole(st.get('background-color'))
    bdh = None
    if '{{' in st.get('border', ''):
        mm = re.search(r'\{\{\s*([\w.]+)\s*\}\}', st['border'])
        bdh = mm.group(1) if mm else None
    if not (bg or bgh or any(bws) or bdh):
        return None
    r = dict(base, rad=px(cs.get('borderTopLeftRadius')))
    if bgh: r['bgk'] = bgh
    elif bg: r['bg'] = bg
    if any(bws) or bdh:
        r['bw'] = max(bws) if any(bws) else 1
        if bdh: r['bck'] = bdh
        else: r['bc'] = rgba(cs.get('borderTopColor')) or 'transparent'
        if len(set(bws)) > 1: r['sides'] = bws
    return r


def walk(node, T, out, svgo=None, sc=1.0):
    """T = position of the tile on the page; svgo = origin of the surrounding SVG (tile coordinates)."""
    for c in node.get('c', []):
        if c['t'] == 'for':
            item = {'paths': [], 'texts': [], 'rects': [], 'buttons': []}
            walk_list(c, T, item)
            # visible slots: as many entries as the design measured (the rest is outside the visible area)
            occs = [len(e['occ']) for arr in item.values() for e in arr if isinstance(e, dict) and 'occ' in e]
            out['lists'].append({'list': hole(c['list']), 'as': c['as'], 'items': item, 'slots': max(occs) if occs else None})
            continue
        if c['t'] == 'if':
            walk(c, T, out, svgo, sc)
            continue
        if c['t'] != 'el':
            continue
        tag, a = c['tag'], c['a']
        st = css(a.get('style'))
        if tag in ('clipPath', 'defs', 'radialGradient', 'linearGradient', 'stop', 'pattern', 'symbol', 'title'):
            continue
        if tag == 'g' and 'glas' in a.get('class', ''):
            out['glass'] = True
            continue
        if svgo is not None:
            if tag == 'use':      # wallpaper preview (placeholder in the design) -> real image in the shell
                href = (a.get('href') or a.get('xlink:href') or '').lstrip('#')
                out.setdefault('images', []).append({'x': svgo[0], 'y': svgo[1], 'w': svgo[2], 'h': svgo[3], 'refk': hole(href), 'ref': None if hole(href) else href})
            if tag in ('path', 'circle'):
                ps = path_spec(c, svgo[0], svgo[1], sc)
                # open icon in the tile header (arrow, double arrow, square): rejected by the user (2026-12-09)
                if not (ps.get('d') in HEAD_ICONS and ps['y'] < 20 and ps['x'] > 150 and ps['s'] <= 0.5):
                    out['paths'].append(ps)
            elif tag == 'g':
                walk(c, T, out, svgo, sc)
            continue
        m = M(c['n'])
        if not m or 'r' not in m or m['cs'].get('display') == 'none':
            continue
        cs = m['cs']
        x, y, w, h = m['r'][0] - T[0], m['r'][1] - T[1], m['r'][2], m['r'][3]
        if tag == 'svg':
            vb = a.get('viewBox')
            s = 1.0
            if vb:
                vw = float(vb.split()[2])
                s = w / vw if vw else 1.0
            walk(c, T, out, (x, y, w, h), s)
            continue
        if tag == 'textarea':
            out['inputs'].append({'x': x, 'y': y, 'w': w, 'h': h, 'font': cfont(cs), 'color': cs.get('color'),
                                  'valuek': hole(a.get('value')), 'changek': hole(a.get('onChange'))})
            continue
        if tag == 'button' and hole(a.get('onClick')):
            if w >= out['W'] * 0.98 and h >= out['H'] * 0.98:
                out['click'] = hole(a.get('onClick'))
            else:
                out['buttons'].append({'x': x, 'y': y, 'w': w, 'h': h, 'click': hole(a.get('onClick')), 'pressedk': hole(a.get('aria-pressed'))})
        r = rect_spec(st, cs, {'x': x, 'y': y, 'w': w, 'h': h})
        if r:
            out['rects'].append(r)
        txt = ''.join(x_['v'] for x_ in c['c'] if x_['t'] == 'tx').strip()
        if txt:
            tr = m.get('tr') or m['r']
            t = {'x': x, 'w': w, 'y': tr[1] - T[1], 'h': tr[3], 'tx': tr[0] - T[0], 'font': cfont(cs),
                 'color': cs.get('color'), 'align': cs.get('textAlign', 'left'), 'ls': px(cs.get('letterSpacing'))}
            if hole(st.get('color')): t['colork'] = hole(st.get('color'))
            if cs.get('textTransform') == 'uppercase': t['upper'] = True
            if hole(txt): t['key'] = hole(txt)
            elif '{{' in txt: t['tpl'] = txt
            else: t['text'] = txt
            out['texts'].append(t)
        walk(c, T, out, None, 1.0)


def walk_list(node, T, item):
    """List entries: position from the slots (left: {{r.x}}px ...), otherwise from measuring the first entry."""
    for c in node.get('c', []):
        if c['t'] in ('if', 'for'):
            walk_list(c, T, item)
            continue
        if c['t'] != 'el':
            continue
        a, st, tag = c['a'], css(c['a'].get('style')), c['tag']
        m = M(c['n'])
        cs = (m or {}).get('cs', {})
        dyn = {}
        for prop, key in (('left', 'xk'), ('top', 'yk'), ('width', 'wk'), ('height', 'hk'), ('font', 'fk'), ('text-align', 'ak'), ('line-height', 'lhk')):
            hk = holein(st.get(prop))
            if hk: dyn[key] = hk
        has = m and 'r' in m
        base = {'x': 0 if 'xk' in dyn or not has else m['r'][0] - T[0], 'y': 0 if 'yk' in dyn or not has else m['r'][1] - T[1],
                'w': m['r'][2] if has else px(st.get('width')), 'h': m['r'][3] if has else px(st.get('height'))}
        # position of every entry from the measurement (flex/grid in the design) when it does not come from the values
        if has and 'xk' not in dyn and 'yk' not in dyn:
            occ = [[o['r'][0] - T[0], o['r'][1] - T[1]] for o in meas.get(str(c['n']), []) if 'r' in o]
            if len(occ) > 1 and any(abs(o[0] - occ[0][0]) > 0.5 or abs(o[1] - occ[0][1]) > 0.5 for o in occ):
                base['occ'] = occ
        geo = {k: v for k, v in dyn.items() if k in ('xk', 'yk', 'wk', 'hk')}
        if tag == 'svg':
            for p in c['c']:
                if p['t'] == 'el' and p['tag'] == 'use':
                    href = (p['a'].get('href') or '').lstrip('#')
                    item.setdefault('images', []).append(dict(base, refk=hole(href), **{k: v for k, v in geo.items() if k in ('xk', 'yk', 'wk', 'hk')}))
                if p['t'] == 'el' and p['tag'] in ('path', 'circle'):
                    ps = path_spec(p, base['x'], base['y'], 1.0)
                    ps.update({k: v for k, v in geo.items() if k in ('xk', 'yk')})
                    item['paths'].append(ps)
            continue
        if tag == 'button' and hole(a.get('onClick')):
            item['buttons'].append(dict(base, click=hole(a.get('onClick')), pressedk=hole(a.get('aria-pressed')), **geo))
        r = rect_spec(st, cs, dict(base, **geo)) if cs else None
        if r:
            item['rects'].append(r)
        txt = ''.join(x_['v'] for x_ in c['c'] if x_['t'] == 'tx').strip()
        if txt:
            if 'occ' in base:
                trs = [o.get('tr') or o.get('r') for o in meas.get(str(c['n']), []) if 'r' in o]
                base['tocc'] = [[q[0] - T[0], q[1] - T[1]] for q in trs if q]
            t = dict(base, lh=px(st.get('line-height')) or base['h'], font=font(st.get('font')) or cfont(cs), color=cs.get('color') or st.get('color', '#fff'),
                     align=st.get('text-align') or cs.get('textAlign', 'left'), list=True, **dyn)
            if hole(st.get('color')): t['colork'] = hole(st.get('color'))
            if hole(txt): t['key'] = hole(txt)
            elif '{{' in txt: t['tpl'] = txt
            else: t['text'] = txt
            item['texts'].append(t)
        walk_list(c, T, item)


def find(node, k):
    for c in node.get('c', []):
        if c.get('t') == 'el' and '{{iqT_%s}}' % k in c['a'].get('style', ''):
            return c
        r = find(c, k)
        if r:
            return r
    return None


SCREEN = len(sys.argv) > 4 and sys.argv[4] == 'screen'
if SCREEN:
    # Screen surface (themes, wallpaper, launcher, lock): content = everything in sWrap; the mock
    # desktop (terminal text, bar, windows behind) and the design's body/border/island are dropped,
    # the shell does those itself (island body, spring).
    def sw(n):
        for c in n.get('c', []):
            if c.get('t') == 'el' and c['a'].get('style', '').strip() in ('{{sWrap}}',):
                return c
            r = sw(c)
            if r:
                return r
    wrap = sw(tree)
    cfg = const('CFG', {})
    fr = {'paths': [], 'texts': [], 'lists': [], 'rects': [], 'buttons': [], 'inputs': [], 'click': None, 'W': 2560, 'H': 1080}
    walk(wrap, [0, 0, 2560, 1080], fr)
    fr['rect'] = [0, 0, 2560, 1080]
    TW, TH = cfg.get('TW', 2528), cfg.get('TH', 1048)
    skin = {'cfg': {k: cfg.get(k) for k in ('acc', 'con', 'hi', 'tx', 'dim', 'pbg', 'pcard', 'themeName')}, 'kind': cfg.get('kind'), 'panel': [(2560 - TW) / 2, (1080 - TH) / 2, TW, TH, cfg.get('R', 16)], 'frame': fr, 'tiles': {}, 'order': [], 'rect': {}}
    json.dump(skin, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False)
    print(sys.argv[1].split('/')[-1], 'surface', cfg.get('kind'), 'Pfade', len(fr['paths']), 'Texte', len(fr['texts']), 'Listen', len(fr['lists']), 'surfaces', len(fr['rects']), 'Knoepfe', len(fr['buttons']))
    sys.exit(0)

order = const('DW_ORDER', [])
tiles = {}
for k in order:
    node = find(tree, k)
    m = M(node['n']) if node else None
    if not m:
        continue
    T = m['r']
    out = {'paths': [], 'texts': [], 'lists': [], 'rects': [], 'buttons': [], 'inputs': [], 'click': None, 'W': T[2], 'H': T[3]}
    walk(node, T, out)
    out['rect'] = const('DW_RECT', {}).get(k, T)
    tiles[k] = out

# frame decoration (everything in the dashboard except the island surface, canvases, tiles and tabs), tile position = page
def wrapnode(n):
    for c in n.get('c', []):
        if c.get('t') == 'el' and '{{iqWrap}}' in c['a'].get('style', ''):
            return c
        r = wrapnode(c)
        if r:
            return r
frame = None
wr = wrapnode(tree)
if wr:
    keep = []
    for c in wr['c']:
        js = json.dumps(c)
        if c['t'] == 'if' or (c['t'] == 'el' and c['tag'] == 'canvas') or 'iqT_' in js:
            continue
        keep.append(c)
    frame = {'paths': [], 'texts': [], 'lists': [], 'rects': [], 'buttons': [], 'inputs': [], 'click': None, 'W': 2560, 'H': 1080}
    walk({'c': keep}, [0, 0, 2560, 1080], frame)
    frame['rect'] = [0, 0, 2560, 1080]

mi = re.search(r'<sc-if value="\{\{insel\}\}"[^>]*>\s*<div[^>]*style="([^"]*)"', src)
ist = css(mi.group(1)) if mi else {}
skin = {
    'insel': [px(ist.get('left')), px(ist.get('top')), px(ist.get('width')), px(ist.get('height')), px((ist.get('border-radius') or '0 0 44px').split()[-1])] if mi else [660, 0, 1240, 760, 44],
    'dsk': const('DSK', {}), 'rect': const('DW_RECT', {}), 'box': const('DW_BOX', {}), 'name': const('DW_NAME', {}), 'order': order,
    'tiles': tiles,
    'frame': frame,
}
skin = islandstyle.apply(skin, __import__('os').path.splitext(__import__('os').path.basename(sys.argv[3]))[0])[0]   # Island-Stil
json.dump(skin, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False)
print(sys.argv[1].split('/')[-1], 'Kacheln', len(tiles), 'Pfade', sum(len(t['paths']) for t in tiles.values()),
      'Texte', sum(len(t['texts']) for t in tiles.values()), 'surfaces', sum(len(t['rects']) for t in tiles.values()),
      'Rahmen', frame and (len(frame['paths']), len(frame['texts']), len(frame['lists'])))
