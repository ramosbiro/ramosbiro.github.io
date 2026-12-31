#!/usr/bin/env python3
"""Writes historico.js: the commits of each day and the versions of each program, read from the clones next to this folder. historico.py [FOLDER]"""
import datetime, json, os, subprocess, sys
BASE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ROWS = [('TuxKeys', 'tuxkeys', '#f5b417'), ('TuxStyle', 'tuxstyle', '#a24bff'), ('TuxVolt', 'tuxvolt', '#ff6a3d'), ('TuxFiles', 'tuxfiles', '#2f9be8'), ('TuxJoy', 'tuxgrip', '#e0477f'), ('TuxGrid', 'tuxtiles', '#19b89c'), ('Vrumbi', 'vrumbi', '#ff5a1f'), ('Vrumbi Clima', 'vrumbi-clima', '#3f86dd'), ('Vrumbi Treino', 'vrumbi-treino', '#d2452f'), ('Wakedrim', 'wakedrim', '#f0962e'), ('Urnapad', 'urnapad', '#0f9a77')]
DAYS = 17
git = lambda repo, *a: subprocess.run(['git', '-C', os.path.join(BASE, repo), *a], capture_output=True, text=True, check=True).stdout.split('\n')
last = max(datetime.date.fromisoformat(git(r, 'log', 'origin/main', '-1', '--format=%as')[0]) for _, r, _ in ROWS); first = last - datetime.timedelta(DAYS - 1); at = lambda d: (datetime.date.fromisoformat(d) - first).days
rows = []
for name, repo, color in ROWS:
    c = [0] * DAYS
    for d in git(repo, 'log', 'origin/main', '--format=%as'):
        if d and at(d) >= 0: c[at(d)] += 1
    v = [x.split() for x in git(repo, 'for-each-ref', '--sort=creatordate', '--format=%(refname:short) %(creatordate:short)', 'refs/tags') if x]
    rows.append({'n': name, 'k': color, 'c': c, 'v': [[at(d), t.lstrip('v')] for t, d in v if at(d) >= 0]})
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'historico.js'), 'w').write('// Written by historico.py from the public repositories: real numbers\nexport default ' + json.dumps({'first': first.isoformat(), 'days': DAYS, 'rows': rows}, ensure_ascii=False, separators=(',', ':')) + '\n')
print(first, last, sum(sum(r['c']) for r in rows), 'commits', sum(len(r['v']) for r in rows), 'versions')
