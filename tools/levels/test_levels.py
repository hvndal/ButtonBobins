#!/usr/bin/env python3
"""Everything about the level files that runs without the game: python3 tools/levels/test_levels.py [--fast: without the twelve full checks]"""
import copy, glob, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
sys.dont_write_bytecode = True
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/check']
import normalise as N
bad = 0
def ok(name, good, more=''):
    global bad; bad += not good; print('ok  ' if good else 'FAIL', name, '' if good else more)

for n in range(4, 16): ok(f'Level {n}: two runs of the script give the same file', N.text(N.normalise(n)) == N.text(N.normalise(n)))
ok('the shipped files use known fields only and are in the shipped layout', N.main(['--check']) == 0)
L = json.load(open(N.shipped(4)))
for where, put in (('header', lambda L: L), ('entity', lambda L: L['entities'][0]), ('attack', lambda L: L['boss']['phases'][0]['attacks'][0]), ('screen', lambda L: L['camera']['screens'][0]), ('arena', lambda L: L['boss']['arena'])):
    M = copy.deepcopy(L); put(M)['wobble'] = 1; ok(f'an unknown field in the {where} is caught', any('wobble' in q for q in N.unknown(M)))
for n in range(4, 16):
    L = json.load(open(N.shipped(n))); ids = [p['id'] for p in L['boss']['phases']]; names = {e['id'] for e in L['entities']}
    lost = [q for e in L['entities'] for q in e.get('inPhase', []) if q not in ids] + [s['phase'] for s in L['camera']['screens'] if s.get('phase', ids[0]) not in ids]
    lost += [e['opensBy'] for e in L['entities'] if str(e.get('opensBy', '')).startswith('phaseEnd:') and e['opensBy'][9:] not in ids] + [q for q in (L['boss']['entity'], L['exit']['gatedBy'][5:]) if q not in names]
    lost += [L['boss']['freed']['leaves']] if L['boss']['freed']['leaves'] not in names else []
    ok(f'Level {n}: every phase, boss and way out it names is there', not lost, lost)
with open(H + '/../../localization/strings-en.json', encoding='utf-8') as f: words = {r['key'] for r in json.load(f)}
def keys(v):
    if isinstance(v, dict):
        for q, x in v.items():
            if q.endswith('Key') and isinstance(x, str): yield x
            else: yield from keys(x)
    elif isinstance(v, list):
        for x in v: yield from keys(x)
for n in range(4, 16):
    L = json.load(open(N.shipped(n))); lost = [q for q in set(keys(L)) if q not in words]; ok(f'Level {n}: every text it names is in the strings', not lost, lost)
if '--fast' not in sys.argv:
    with ThreadPoolExecutor(4) as ex: rows = list(ex.map(lambda n: subprocess.run([sys.executable, H + '/check/check_level.py', N.shipped(n)], capture_output=True, text=True), range(4, 16)))
    for n, r in zip(range(4, 16), rows): ok(f'Level {n}: check_level.py 0 errors', r.returncode == 0, r.stdout)
print('all good' if not bad else f'{bad} failed'); sys.exit(bool(bad))
