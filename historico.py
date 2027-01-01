#!/usr/bin/env python3
"""Writes historico.js: the commits of each week and the versions of each program, read from the clones next to this folder. historico.py [FOLDER]
The private repositories are listed outside this one, in ~/.config/ramosbiro/historico.json: only the number of commits of their author goes out, never a name or a message."""
import datetime, json, os, re, subprocess, sys
BASE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ROWS = [('TuxKeys', 'tuxkeys', '#f5b417'), ('TuxStyle', 'tuxstyle', '#a24bff'), ('TuxVolt', 'tuxvolt', '#ff6a3d'), ('TuxFiles', 'tuxfiles', '#2f9be8'), ('TuxJoy', 'tuxgrip', '#e0477f'), ('TuxGrid', 'tuxtiles', '#19b89c'), ('Vrumbi', 'vrumbi', '#ff5a1f'), ('Vrumbi Clima', 'vrumbi-clima', '#3f86dd'), ('Vrumbi Treino', 'vrumbi-treino', '#d2452f'), ('Wakedrim', 'wakedrim', '#f0962e'), ('Urnapad', 'urnapad', '#0f9a77')]
WEEKS = 18
with open(os.path.expanduser('~/.config/ramosbiro/historico.json')) as file: PRIVATE = json.load(file)
def git(repo, *a): return [x for x in subprocess.run(['git', '-C', os.path.join(BASE, os.path.expanduser(repo)), *a], capture_output=True, text=True, check=True).stdout.split('\n') if x]
def mine(repos):
    """The days of the commits of the author, each commit once even when it lives in more than one branch."""
    seen = set()
    for repo in repos:
        for x in git(repo, 'log', '--all', '--no-merges', '--format=%as%x09%ae%x09%at %s'):
            day, mail, what = x.split('\t', 2)
            if re.search(PRIVATE['author'], mail): seen.add((day, what))
    return [d for d, _ in seen]
day = datetime.date.fromisoformat; last = max(day(git(r, 'log', 'origin/main', '-1', '--format=%as')[0]) for _, r, _ in ROWS)
first = last - datetime.timedelta(last.weekday() + 7 * (WEEKS - 1)); at = lambda d: (day(d) - first).days // 7
def count(days):
    c = [0] * WEEKS
    for d in days:
        if 0 <= at(d) < WEEKS: c[at(d)] += 1
    return c
def releases(all):
    """[week, the last version of it, how many there were]"""
    return [[w, [v for x, v in all if x == w][-1], sum(x == w for x, _ in all)] for w in sorted({x for x, _ in all})]
rows = [{'n': ['Sistemas do setor público', 'Public-sector systems'], 'k': '#8195b0', 'c': count(mine(PRIVATE['public_sector'])), 'v': []}]
for name, repo, color in ROWS:
    tags = [x.split() for x in git(PRIVATE['tags'].get(repo, repo), 'for-each-ref', '--sort=creatordate', '--format=%(refname:short) %(creatordate:short)', 'refs/tags')]
    rows.append({'n': name, 'k': color, 'c': count(git(repo, 'log', 'origin/main', '--format=%as') + mine(PRIVATE['with'].get(repo, []))), 'v': releases([(at(d), t.lstrip('v')) for t, d in tags if at(d) >= 0 and re.match(r'v?\d', t)])})
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'historico.js'), 'w').write('// Written by historico.py from the repositories: real numbers\nexport default ' + json.dumps({'first': first.isoformat(), 'weeks': WEEKS, 'rows': rows}, ensure_ascii=False, separators=(',', ':')) + '\n')
print(first, last, sum(sum(r['c']) for r in rows), 'commits', sum(v[2] for r in rows for v in r['v']), 'versions', 'empty weeks:', [i for i in range(WEEKS) if not any(r['c'][i] for r in rows)])
for r in rows: print(str(r['n'])[:28].ljust(28), r['c'], sum(v[2] for v in r['v']))
