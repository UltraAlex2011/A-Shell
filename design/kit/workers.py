#!/usr/bin/env python3
"""Writes the dashboard's value thread for each theme (quickshell/kit/workers/<theme>-dash.js)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
Q = os.path.join(HERE, '..', '..', 'quickshell')
tpl = open(os.path.join(HERE, 'worker.tpl.js')).read()
for th in ('gruvbox', 'tokyonight', 'catppuccin', 'nord', 'gothic', 'nothing', 'minecraft', 'matugen'):
    # self-contained: logic embedded directly (a WorkerScript does not load .pragma libraries)
    logic = open(os.path.join(Q, 'design', th, 'dashboard', 'logic.js'), encoding='utf-8').read().replace('.pragma library', '', 1)
    body = tpl.replace('.import "@LOGIC@" as L\n', '').replace('L.', '')
    open(os.path.join(Q, 'kit', 'workers', th + '-dash.js'), 'w', encoding='utf-8').write('(function () {\n' + logic + '\n' + body + '\n})();\n')
print('ok')
