#!/usr/bin/env python3
"""Takes the template of a design canvas apart into a tree (tree.json) and writes a
version for measuring in the browser (every element with data-n, all sc-if open).
  tree.py <design.dc.html> <out-dir>"""
import json, re, sys

VOID = {'input', 'br', 'img', 'meta', 'link', 'hr', 'source', 'wbr'}
TAG = re.compile(r'<(/?)([A-Za-z][\w-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*(/?)>')
ATTR = re.compile(r'([^\s=>/]+)(?:="([^"]*)")?')


def parse(t):
    root = {'t': 'root', 'c': []}
    stack, pos, n, out = [root], 0, 0, []
    for m in TAG.finditer(t):
        if m.start() > pos:
            txt = t[pos:m.start()]
            if txt.strip():
                stack[-1]['c'].append({'t': 'tx', 'v': txt})
            out.append(txt)
        pos = m.end()
        close, tag, attrs, selfc = m.group(1), m.group(2), m.group(3), m.group(4)
        if close:
            while len(stack) > 1:
                top = stack.pop()
                if top.get('tag') == tag:
                    break
            out.append(m.group(0))
            continue
        a = {k: (v if v is not None else '') for k, v in ATTR.findall(attrs)}
        if tag == 'sc-for':
            node = {'t': 'for', 'list': a['list'], 'as': a['as'], 'c': [], 'tag': tag}
            out.append(m.group(0))
        elif tag == 'sc-if':
            node = {'t': 'if', 'v': a['value'], 'c': [], 'tag': tag}
            out.append('<sc-if value="{{ true }}">')
        else:
            node = {'t': 'el', 'tag': tag, 'a': a, 'c': [], 'n': n}
            out.append('<%s data-n="%d"%s%s>' % (tag, n, attrs, selfc and '/'))
            n += 1
        stack[-1]['c'].append(node)
        if not selfc and tag.lower() not in VOID:
            stack.append(node)
    out.append(t[pos:])
    return root, ''.join(out), n


src = open(sys.argv[1], encoding='utf-8').read()
a = src.index('</helmet>') + len('</helmet>')
b = src.index('<script type="text/x-dc"')
root, marked, n = parse(src[a:b])
json.dump(root, open(sys.argv[2] + '/tree.json', 'w'), ensure_ascii=False)
open(sys.argv[2] + '/measure.dc.html', 'w', encoding='utf-8').write(src[:a] + marked + src[b:])
print('elements', n)
