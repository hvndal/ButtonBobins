#!/usr/bin/env python3
"""Proves the checker: the shipped Level 1 and the four good fixtures pass, every planted fault is found by its own rule, and the
browser's Levels 4 and 5 are caught with their known fault (the exit does not wait for the mid-boss)."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(H, '../../..'); BP = ROOT + '/docs/production/blueprint/levels'
def run(f, *a): return json.loads(subprocess.run([sys.executable, H + '/check_level.py', '--json', *a, f], capture_output=True, text=True).stdout)
subprocess.run([sys.executable, H + '/examples/make_examples.py'], check=True)
jobs = [(f'{H}/examples/good_{t}.json', None, ()) for t in ('stage', 'climb', 'boss', 'bridge_on_kill')]
jobs += [(f'{H}/examples/bad/{f}', f[:3], ()) for f in sorted(os.listdir(H + '/examples/bad')) if f.endswith('.json')]
for p, want, a in ((ROOT + '/ButtonBobbin/Resources/Level1/level1.json', None, ('--legacy',)), (BP + '/level04.json', 'B01', ('--legacy',)), (BP + '/level05.json', 'B01', ('--legacy',))):
    assert os.path.exists(p), p; jobs.append((p, want, a))
def one(j):
    codes = sorted({r[1] for r in run(j[0], *j[2])['rows'] if r[0] == 'ERROR'})
    return (not codes if j[1] is None else j[1] in codes), codes
bad = 0
with ThreadPoolExecutor(4) as ex:
    for j, (ok, codes) in zip(jobs, ex.map(one, jobs)):
        bad += not ok; print('ok  ' if ok else 'FAIL', os.path.relpath(j[0], H), 'want', j[1] or 'no errors', 'got', codes)
print(f'{len(jobs) - bad}/{len(jobs)}'); sys.exit(bool(bad))
