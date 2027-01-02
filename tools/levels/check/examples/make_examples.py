#!/usr/bin/env python3
"""Writes three small greybox levels in the v2 format (one per type) and, in bad/, one broken copy per rule. They are fixtures and a
template for authors, NOT the levels of the game. usage: python3 make_examples.py"""
import copy, json, os
HERE = os.path.dirname(os.path.abspath(__file__))

def attack(id, w, tell, act, rec, threats, dashable, answer): return dict(id=id, weight=w, tellS=tell, activeS=act, recoverS=rec, threats=threats, dashable=dashable, answer=answer)
def sec(id, beat, x0, x1, y0, y1, **o): return dict(id=id, beat=beat, x0=x0, x1=x1, y0=y0, y1=y1, **o)
def nl(i, x, y=0): return dict(k='nl', id=f'nl{i}', x=x, idx=i, x0=x - .5, x1=x + .5, y0=y, y1=y + 1.3)
def head(level, typ, act, length, bpm, **o):
    return dict(schema=2, level=level, id=f'L{level:02d}', type=typ, act=act, titleKey=f'level.{level}', bpm=bpm, music=f'act-{act}', lengthKL=length, pitY=-6,
                start=dict(x=1, y=0, facing=1, leader='button'), **o)

def stage():
    n = 560
    L = head(4, 'stage', 2, n, 120, exit=dict(x0=558, x1=560, y0=-1, y1=4, gatedBy='kill:pin'), camera=dict(mode='stage'), hush=dict(mode='dress'),
             gun=dict(id='pin', atS=45, source='tinPickup'), moves=None,
             sections=[sec('hills', 'introduce', 0, 120, -1, 12, dwellS=10), sec('tin', 'develop', 120, 270, -1, 12), sec('tape', 'twist', 270, 400, -1, 12, dwellS=14),
                       sec('rain', 'finale', 400, 490, -1, 12, dwellS=14), sec('quiet', 'lull', 490, 528, -1, 12), sec('pincushion', 'fight', 528, 548, -1, 12)])
    del L['moves']
    E = [dict(k='floor', id='f0', x0=-5, x1=196, y0=-20, y1=0), dict(k='floor', id='f1', x0=198, x1=346, y0=-20, y1=0), dict(k='floor', id='f2', x0=348, x1=n, y0=-20, y1=0)]
    for i, x in enumerate((18, 142, 258, 372, 496)): E.append(nl(i, x))
    E.append(dict(k='ledge', id='saucer', x0=200, x1=203, y0=0, y1=.8))
    for x in range(30, 530, 14):                                             # spools and tins: an object at least every 2 screens
        if any(a - 3 < x < b + 1 for a, b in ((194, 200), (344, 350))) or any(abs(x - q) < 5 for q in (18, 142, 258, 372, 496, 126)): continue
        E.append(dict(k='ledge', id=f'spool{x}', x0=x, x1=x + 2.4, y0=0, y1=1.2 if x % 4 else 1.5))
    E.append(dict(k='pickup', id='tinPickup', gun='pin', respawnS=20, x0=126, x1=128, y0=0, y1=.9))
    rooms = [('roomA', 160, 190), ('roomB', 290, 322), ('roomC', 420, 452)]
    for rid, x0, x1 in rooms:
        w = []
        for wi in range(3):
            ids = []
            for m in range(4):
                i = f'{rid}w{wi}m{m}'; ids.append(i)
                E.append(dict(k='heavy' if wi == 2 and m == 3 else 'usher' if m == 2 else 'dbun', id=i, room=rid, x=(x0 + x1) / 2, y=3 if m == 2 else 0, side=1))
            w.append(ids)
        E += [dict(k='lockRoom', id=rid, x0=x0, x1=x1, y0=0, y1=0, waves=w, minGapS=5), dict(k='roomWall', id=rid + 'L', hidden=True, x0=x0, x1=x0 + .4, y0=0, y1=9), dict(k='roomWall', id=rid + 'R', hidden=True, x0=x1, x1=x1 + .4, y0=0, y1=9)]
    for i, x in enumerate((24, 36, 48, 62, 76, 90, 104, 118, 134, 206, 220, 234, 248, 268, 280, 334, 354, 384, 398, 410, 462, 476)): E.append(dict(k='dbun', id=f'b{i}', x=x + 3.5))
    E += [dict(k='mover', id='tape', x0=340, x1=343, y0=1.6, y1=2, path=[[0, 0], [9, 0]], periodS=4), dict(k='cameo', id='far', who='pincushion', x0=300, x1=320, y0=0, y1=1),
          dict(k='ribbon', id='r1', x=343, y=4), dict(k='ribbon', id='r2', x=130, y=2), dict(k='ribbon', id='r3', x=466, y=7.5, needs='gun:hatpin'), dict(k='cog', id='c0', x=52, y=1.5),
          dict(k='midboss', id='pin', boss='pincushion', x0=538, x1=541, y0=0, y1=3.5), dict(k='bossWall', id='way', x0=550, x1=551, y0=0, y1=9, opensBy='kill:pin')]
    L['entities'] = E
    L['boss'] = dict(id='pincushion', entity='pin', hp=800, weak=['pepper'], resist=['pin'], arena=dict(x0=528, x1=550), freed=dict(gag='curtsey', leaves='way'),
                     phases=[dict(id='p1', share=50, attacks=[attack('fan', 2, .8, .4, 1.2, 3, True, 'jump the low pins'), attack('yoyo', 1, .8, .9, 1.0, 1, False, 'duck')]),
                             dict(id='p2', share=50, turn='body', attacks=[attack('fan', 1, .8, .4, 1.0, 3, True, 'jump'), attack('roll', 2, .9, 1.6, 1.4, 1, False, 'jump over')])])
    return L

def climb():
    L = head(5, 'climb', 2, 11, 132, exit=dict(x0=0, x1=11, y0=62, y1=70, gatedBy='kill:form'), camera=dict(mode='climb', x0=0, x1=10.3), hush=dict(mode='off'), gun=dict(id='thread', atS=45, source='threader'),
             sections=[sec('pegs', 'introduce', 0, 11, -1, 14, dwellS=28), sec('threader', 'develop', 0, 11, 14, 29), sec('feed', 'twist', 0, 11, 29, 43, dwellS=8), sec('stitch', 'finale', 0, 11, 43, 57, dwellS=8), sec('form', 'fight', 0, 11, 57, 62)])
    E = [dict(k='floor', id='f', x0=0, x1=10.3, y0=-4, y1=0), dict(k='wall', id='wl', x0=-1, x1=0, y0=0, y1=70), dict(k='wall', id='wr', x0=10.3, x1=11.3, y0=0, y1=70)]
    y, side, n, lights = 0.0, 0, 0, 0
    landings = [14, 28, 42, 56]
    while y < 54.5:
        y += 1.6; side ^= 1; n += 1
        if any(abs(y - t) < 1.2 for t in landings): continue
        if n == 5: E.append(dict(k='cloth', id='peg', x0=7.2, x1=9.2, y0=y - 1.2, y1=y + 1.2)); y += 1.2; continue
        E.append(dict(k='pad', id=f'p{n}', x0=1.5 if side else 5.8, x1=4.5 if side else 8.8, y0=y - .3, y1=y))
    for i, t in enumerate(landings):
        E.append(dict(k='pad', id=f'land{i}', x0=1, x1=9.3, y0=t - .4, y1=t)); 
        ids = []
        for m in range(11):
            q = f'a{i}m{m}'; ids.append(q); E.append(dict(k='usher' if m % 3 == 2 else 'dbun', id=q, room=f'arena{i}', x=5, y=t + 2.5 if m % 3 == 2 else t))
        E.append(dict(k='arena', id=f'arena{i}', x0=1, x1=9.3, y0=t, y1=t + 4, waves=[ids[:5], ids[5:]], dwellS=30))
    for i, t in enumerate([0] + landings): E.append(nl(i, 7.9 if i else 2, t))
    E += [dict(k='pickup', id='threader', gun='thread', respawnS=20, x0=2, x1=3.4, y0=28, y1=28.8), dict(k='sniper', id='s0', x=9, y=21), dict(k='sniper', id='s1', x=9, y=36),
          dict(k='rope', id='thread0', x=5, y0=31, y1=35), dict(k='ribbon', id='r1', x=5, y=35.5), dict(k='ribbon', id='r2', x=3, y=12), dict(k='ribbon', id='r3', x=9.5, y=49, needs='breakaway'), dict(k='cog', id='c0', x=3, y=3),
          dict(k='pad', id='top', x0=1, x1=9.3, y0=61.6, y1=62), dict(k='ledge', id='lid', x0=0, x1=10.3, y0=59.9, y1=60.2, opensBy='kill:form'), dict(k='pad', id='up1', x0=2, x1=5, y0=57.3, y1=57.6), dict(k='pad', id='up2', x0=6, x1=9, y0=58.9, y1=59.2), dict(k='pad', id='up3', x0=2, x1=5, y0=60.2, y1=60.5),
          dict(k='midboss', id='form', boss='dressform', dormant=True, x0=8.5, x1=10, y0=57, y1=60)]
    L['entities'] = E
    L['boss'] = dict(id='dressform', entity='form', hp=850, weak=['pin'], resist=['pepper'], arena=dict(x0=0, x1=10.3, y0=56, y1=60), freed=dict(gag='curtsey', leaves='lid'),
                     phases=[dict(id='p1', share=50, attacks=[attack('arms', 2, .8, .5, 1.2, 2, False, 'duck'), attack('drop', 1, .8, .6, 1.0, 3, True, 'run')]),
                             dict(id='p2', share=50, turn='body', attacks=[attack('lunge', 2, .8, .5, 1.3, 1, False, 'jump'), attack('drop', 1, .8, .6, 1.0, 3, True, 'run')])])
    return L

def boss():
    L = head(6, 'boss', 2, 40, 150, exit=dict(x0=38, x1=40, y0=-1, y1=4, gatedBy='kill:shears'), camera=dict(mode='fixed', screens=[dict(id='fight', x0=20, y0=-.9)]), hush=dict(mode='off'), sections=[sec('walk', 'introduce', 0, 18, -1, 9), sec('fight', 'fight', 18, 36, -1, 9)],
             entities=[dict(k='floor', id='f', x0=-5, x1=40, y0=-20, y1=0), dict(k='boss', id='shears', boss='snipsnap', x0=27, x1=31, y0=0, y1=4), dict(k='spawner', id='thimbles', what='thimble', respawnS=12, x0=21, x1=22, y0=0, y1=.7),
                       dict(k='bossWall', id='door', x0=36, x1=36.5, y0=0, y1=9, opensBy='kill:shears')])
    L['start']['x'] = 1
    at = lambda *ids: [attack(i, 1, .8, .5, 1.2, 2, d, 'see script') for i, d in ids]
    L['boss'] = dict(id='snipsnap', entity='shears', hp=2600, weak=['thread'], resist=['pin'], arena=dict(x0=18, x1=36), freed=dict(gag='paper kittens', leaves='door'),
                     phases=[dict(id='p1', share=35, attacks=at(('cut', False), ('snip', True))), dict(id='p2', share=35, attacks=at(('wheel', False), ('pincer', True))), dict(id='p3', share=30, attacks=at(('cut', False), ('snip', True)))])
    return L

def find(L, id): return next(e for e in L['entities'] if e.get('id') == id)
def drop(L, *ids): L['entities'] = [e for e in L['entities'] if e.get('id') not in ids]
BAD = {}                                                     # name: (source, expected code, mutation)
def bad(name, src, code):
    def deco(f): BAD[name] = (src, code, f); return f
    return deco
@bad('no_bpm', stage, 'F01')
def _(L): del L['bpm']
@bad('unknown_kind', stage, 'F02')
def _(L): L['entities'].append(dict(k='trampolene', x0=1, x1=2, y0=0, y1=1))
@bad('dangling_ref', stage, 'F03')
def _(L): find(L, 'roomA')['waves'][0].append('ghost')
@bad('lights_out_of_order', stage, 'F04')
def _(L): find(L, 'nl2')['idx'] = 7
@bad('later_move', stage, 'M01')
def _(L): L['moves'] = ['pounce', 'swap', 'dash', 'toss']
@bad('start_over_pit', stage, 'P01')
def _(L): L['start']['x'] = 197
@bad('gap_too_wide', stage, 'P02')
def _(L): find(L, 'f1')['x0'] = 202.5                       # 6.5 KL = 1204 pt, more than jump + dash
@bad('step_too_high', climb, 'P02')
def _(L): drop(L, 'p13', 'p14', 'p15')
@bad('gate_never_opens', stage, 'P02')
def _(L): find(L, 'way')['opensBy'] = 'toss'
@bad('ribbon_in_the_sky', stage, 'P03')
def _(L): find(L, 'r2')['y'] = 9
@bad('boss_skippable', stage, 'B01')
def _(L): find(L, 'way')['y1'] = 1.5
def bridged(always):
    def f():
        L = stage(); find(L, 'f2')['x1'] = 544; find(L, 'way').update(x0=543.4, x1=544, opensBy='auto'); find(L, 'pin').update(x0=537, x1=540)
        L['entities'] += [dict(k='floor', id='far2', x0=553, x1=560, y0=-20, y1=0), dict(k='ledge', id='bridge', x0=544, x1=553, y0=-.4, y1=0, **({} if always else dict(hidden=True, appearsBy='kill:pin')))]
        return L
    return f
@bad('bridge_always_there', bridged(True), 'B01')
def _(L): pass
@bad('no_schema', stage, 'F01')
def _(L): del L['schema']
@bad('softlock_hole', stage, 'S01')
def _(L):
    find(L, 'f0')['x1'] = 107; L['entities'] += [dict(k='floor', id='f0b', x0=109.5, x1=196, y0=-20, y1=0), dict(k='floor', id='hole', x0=107, x1=109.5, y0=-20, y1=-4.4)]
@bad('one_use_key', stage, 'S02')
def _(L): L['entities'] += [dict(k='door', id='dd', x0=480, x1=481, y0=0, y1=9, opensBy='carry:thimble'), dict(k='carry', id='th', what='thimble', x0=470, x1=471, y0=0, y1=.7)]
@bad('light_over_pit', stage, 'C01')
def _(L): find(L, 'nl3').update(x=347, x0=346.5, x1=347.5)
@bad('light_in_enemy', stage, 'C02')
def _(L): find(L, 'b9')['x'] = 142.8
@bad('light_in_hazard', stage, 'C02')
def _(L): L['entities'].append(dict(k='spikes', id='sp', x0=258.8, x1=260, y0=0, y1=.4))
@bad('lights_too_far', stage, 'T01')
def _(L): drop(L, 'nl4'); drop(L, 'nl3')
@bad('light_in_boss_fight', boss, 'T01')
def _(L): L['entities'].append(nl(0, 25))
@bad('two_ribbons', stage, 'R01')
def _(L): drop(L, 'r1')
@bad('wrong_hp', stage, 'B02')
def _(L): L['boss']['hp'] = 2200
@bad('one_attack', stage, 'B03')
def _(L): L['boss']['phases'][0]['attacks'].pop()
@bad('short_tell', stage, 'B04')
def _(L): L['boss']['phases'][0]['attacks'][0]['tellS'] = .4
@bad('no_freed', boss, 'B05')
def _(L): L['boss']['freed'] = {}
@bad('no_twist', stage, 'D01')
def _(L): L['sections'] = [s for s in L['sections'] if s['beat'] != 'twist']
@bad('hush_chases', stage, 'D02')
def _(L): L['hush'] = dict(mode='rise', speedPtS=70)
@bad('wide_shaft', climb, 'D03')
def _(L): L['camera']['x1'] = 14
@bad('no_gun', stage, 'D04')
def _(L): del L['gun']
@bad('two_rooms', stage, 'D05')
def _(L): L['entities'] = [e for e in L['entities'] if not str(e.get('id', '')).startswith('roomB') and e.get('room') != 'roomB']

def main():
    os.makedirs(os.path.join(HERE, 'bad'), exist_ok=True)
    def write(path, L):
        with open(os.path.join(HERE, path), 'w') as f: json.dump(L, f, indent=0)
    for f in (stage, climb, boss): write(f'good_{f.__name__}.json', f())
    write('good_bridge_on_kill.json', bridged(False)())
    for name, (src, code, mut) in BAD.items():
        L = copy.deepcopy(src()); mut(L); write(f'bad/{code}_{name}.json', L)
if __name__ == '__main__': main()
