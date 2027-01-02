#!/usr/bin/env python3
"""One tiny room per mechanic: the far ledge must be reachable WITH it and not WITHOUT it. Also the edges of the jump tables."""
import os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_level as c
MV = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'moves.json'); P = 1 / c.PT
def room(level, ents, gap, dy, **o):
    """Start ledge x 0..6 KL at y 0, goal ledge `gap` pt further and `dy` pt higher, a pit between."""
    g0 = 6 + gap * P
    L = dict(level=level, lengthKL=g0 + 6, start=dict(x=1, y=0), exit=dict(x0=g0, x1=g0 + 6, y0=dy * P - .1, y1=dy * P + 3), entities=[dict(k='floor', id='a', x0=0, x1=6, y0=-9, y1=0), dict(k='ledge', id='b', x0=g0, x1=g0 + 6, y0=dy * P - .3, y1=dy * P)] + ents, **o)
    rep, info = c.run_checks(L, True, MV); c.CACHE.clear()
    bad = [r for r in rep.rows if r[1] in ('F01', 'F02', 'F03')]; assert not bad, bad
    return not any(r[1] == 'P02' for r in rep.rows)
b = lambda k, x0, x1, y0, y1, **o: dict(k=k, id=k + str(x0), x0=6 + x0 * P, x1=6 + x1 * P, y0=y0 * P, y1=y1 * P, **o)
only = lambda *m: dict(id='s', x0=-1, x1=99, y0=-9, y1=99, moves=list(m))
T = [
    ('jump 370 wide', room(1, [], 370, 0), True), ('jump 395 wide', room(1, [], 395, 0), False),
    ('jump 335 high', room(1, [], 0, 335), True), ('jump 345 high', room(1, [], 0, 345), False),
    ('dash 740 wide', room(2, [], 740, 0), True), ('760 wide', room(2, [], 760, 0), False), ('no dash in Level 1', room(1, [], 600, 0), False),
    ('rise 550 high', room(2, [], 0, 550), True), ('570 high', room(2, [], 0, 570), False),
    ('launcher 900', room(4, [b('launcher', 100, 400, -20, 0, launchPt=900)], 500, 850), True), ('no launcher', room(4, [b('pad', 100, 400, -20, 0)], 500, 850), False),
    ('rope 1000', room(5, [dict(k='rope', id='r', x=6 + 250 * P, y0=100 * P, y1=1000 * P)], 500, 950), True), ('rope before Level 5', room(4, [dict(k='rope', id='r', x=6 + 250 * P, y0=100 * P, y1=1000 * P)], 500, 950), False),
    ('cloth 1000 high', room(5, [b('cloth', 300, 420, 0, 1000)], 420, 1000), True), ('cloth 1200 high is too long a climb', room(5, [b('cloth', 300, 420, 0, 1200)], 420, 1200), False), ('cloth 1000 before Level 5', room(4, [b('cloth', 300, 420, 0, 1000)], 420, 1000), False), ('one grip wall 640 high', room(2, [b('wall', 300, 420, 0, 640, wall=True)], 420, 640), True),
    ('chimney 500 wide', room(2, [b('wall', 150, 200, 600, 1400, wall=True), b('wall', 700, 760, 0, 1400, wall=True), b('pad', 200, 700, -20, 0)], 760, 1400), True),
    ('same walls, no grip', room(2, [b('wall', 150, 200, 600, 1400), b('wall', 700, 760, 0, 1400), b('pad', 200, 700, -20, 0)], 760, 1400), False),
    ('lift', room(2, [b('lift', 100, 300, 0, 1200)], 500, 1100), True), ('zip', room(4, [dict(k='zip', id='z', x0=5, y0=420 * P, x1=6 + 2200 * P, y1=300 * P)], 2100, -100), True),
    ('mover', room(4, [b('mover', 200, 500, -40, 0, path=[[0, 0], [1500 * P, 0]], periodS=6)], 2200, 0), True), ('no mover', room(4, [], 2200, 0), False),
    ('pegs need the gun', room(4, [b('pegWall', 200, 400, 0, 1200, gun='pin')], 500, 1100), True), ('pegs of a later gun', room(4, [b('pegWall', 200, 400, 0, 1200, gun='match')], 500, 1100), False),
    ('gravity 0.7: 470 high', room(1, [], 0, 470, sections=[dict(id='g', x0=-1, x1=99, y0=-9, y1=99, gravity=.7)]), True), ('gravity 1.3: 300 high', room(1, [], 0, 300, sections=[dict(id='g', x0=-1, x1=99, y0=-9, y1=99, gravity=1.3)]), False),
    ('low gap 170, Tail-Spin', room(2, [b('wall', -400, -200, 170, 1500)], 100, 0), True), ('low gap 170 in Level 1', room(1, [b('wall', -400, -200, 170, 1500)], 100, 0), False), ('gap 140', room(2, [b('wall', -400, -200, 140, 1500)], 100, 0), False),
    ('crust', room(2, [b('crust', -300, -200, 0, 1500)], 100, 0), True), ('crust in Level 1', room(1, [b('crust', -300, -200, 0, 1500)], 100, 0), False),
    ('heavy carry 290', room(4, [], 290, 0, sections=[dict(id='h', x0=-1, x1=99, y0=-9, y1=99, carryHeavy=True)]), True), ('heavy carry 320', room(4, [], 320, 0, sections=[dict(id='h', x0=-1, x1=99, y0=-9, y1=99, carryHeavy=True)]), False),
    ('solo 400', room(14, [], 400, 0, sections=[only('solo')]), True), ('pair 400', room(14, [], 400, 0, sections=[only('pounce')]), False),
    ('one grip wall 550, no Rise', room(2, [b('wall', 300, 420, 0, 550, wall=True)], 420, 550, sections=[only('kick')]), True), ('one grip wall 700', room(2, [b('wall', 300, 420, 0, 700, wall=True)], 420, 700, sections=[only('kick')]), False),
]
for h in range(560, 690, 10):
    if not room(2, [b('wall', 300, 420, 0, h, wall=True)], 420, h, sections=[only('kick')]): print('info one grip wall, jump + one kick: budget limit just under', h); break
bad = 0
for name, got, want in T: bad += got != want; print('ok  ' if got == want else 'FAIL', name, 'reachable' if got else 'not reachable')
print(f'{len(T) - bad}/{len(T)}'); sys.exit(bool(bad))
