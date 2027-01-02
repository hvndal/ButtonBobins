#!/usr/bin/env python3
"""Turns the four acts' level scripts (docs/production/acts/levelNN.json) into the one format the game ships.

  python3 tools/levels/normalise.py            write ButtonBobbin/Resources/LevelN/levelN.json for Levels 4 to 15 (only while a file is missing)
  python3 tools/levels/normalise.py --force    write them all again: this throws away later edits of the shipped files
  python3 tools/levels/normalise.py --check    nothing is written: every shipped file must use known fields only and be in the shipped layout

The shipped files are the source from now on: edit them, run --check and tools/levels/check/check_level.py. This script is kept to show where
they came from. Format: docs/production/acts/SCHEMA.md. Field names: fields.py."""
import json, os, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../..')
sys.path[:0] = [HERE, os.path.join(HERE, 'check')]
import fields as F
from kinds import moves_for
SRC = os.path.join(ROOT, 'docs/production/acts'); KL = 1.35 / 250
SCREEN_W = 10.37

def shipped(n): return os.path.join(ROOT, f'ButtonBobbin/Resources/Level{n}/level{n}.json')
def r(v): return round(v, 3) + 0.0 if isinstance(v, float) else v
def kl(pt): return round(pt * KL, 3)

# ---------------------------------------------------------------- what the consistency pass decided (BUILD.md section 6)

def fix_7(L):
    """F1: the whole Captain fits the screen. Arena 417.83 to 428.2, no zoom, two sponges."""
    A = L['boss']['arena']; A.update(x0=417.83, x1=428.2)
    box = dict(arenaL=(417.4, 417.83), loofah=(423.4, 428.0), sponge4=(419.0, 421.4), sponge5=(425.0, 427.4))
    L['entities'] = [e for e in L['entities'] if e.get('id') != 'sponge3']
    for e in L['entities']:
        if e.get('id') in box: e['x0'], e['x1'] = box[e['id']]
        if e.get('id') == 'loofah': e['wake'].update(x0=419.0, x1=421.0)
    for z in L['camera']['zones']:
        if z['id'] == 'arena': z.clear(); z.update(id='arena', x0=417.83, x1=428.2, fixed=True)

def fix_13(L):
    """F6: 60 enemies, six Ushers fewer."""
    gone = {'roomAw1m1', 'roomBw1m2', 'roomCw1m2', 'roomCw1m3', 'u2', 'u4'}
    L['entities'] = [e for e in L['entities'] if e.get('id') not in gone]
    for e in L['entities']:
        if 'waves' in e: e['waves'] = [[q for q in w if q not in gone] for w in e['waves']]

FIX = {7: fix_7, 13: fix_13}
DEEDS = {(9, 'r3'): 'event:eelBitesCrank', (12, 'r3'): 'event:blockDownHorn', (15, 'r3'): 'event:allFriends'}

# ---------------------------------------------------------------- one name for one thing

def screens(L):
    """Pinned pictures, always 10.37 x 5.83 KL. The view stays on one while the pair is inside it (and its phase runs)."""
    n, C, A = L['level'], L['camera'], L['boss']['arena']; out = []; ph = [p['id'] for p in L['boss']['phases']]
    zones = []
    for z in C.pop('zones', []):
        if z.get('fixed') or z.get('mode') == 'fixed' or 'lockX' in z:
            out.append(dict(id=z['id'], x0=z.get('lockX', z.get('x0')), y0=z.get('lockY', z.get('y0', -0.9))))
        elif 'while' in z or z.get('mode') == 'stage': pass                   # landing arenas lock the height by themselves; outside a screen the view follows
        else:
            if z.pop('follow', None) == 'y': z['followY'] = True
            if 'lockY' in z: z['bottom'] = z.pop('lockY')
            if z['id'] == 'dip': z['bottom'] = z.pop('y0')
            if z['id'] == 'coil': z['n'] = {q: z.pop(q) for q in ('stepS', 'warnS', 'moveS', 'reducedMotion')}
            zones.append(z)
    if C['mode'] == 'climb':
        mid = (C['x0'] + C['x1'] - SCREEN_W) / 2
        out = [dict(id='fight', x0=r(mid), y0=r(A['y0'] - 0.9))]
    for s in C.pop('screens', []):
        s = {q: v for q, v in s.items() if q not in ('mode', 'note')}; s.setdefault('id', s.get('phase', 'fight')); out.append(s)
    for p, (x, y) in C.pop('perPhase', {}).items(): out.append(dict(id=p, x0=x, y0=y))
    if C['mode'] == 'fixed' and not out: out = [dict(id='fight', x0=C['x0'], y0=C['y0'], **({'zoom': r(C['zoom'])} if 'zoom' in C else {}))]
    for s in out:
        if s.get('x0') is None: s['x0'] = A['x0']
    for q in ('y0', 'zoom', 'w', 'h', 'note'): C.pop(q, None)
    if C['mode'] == 'fixed': C.pop('x0', None); C.pop('x1', None)
    C['screens'] = out
    if zones: C['zones'] = zones
    bad = [s for s in out if 'phase' in s and s['phase'] not in ph]
    assert not bad, bad

def awards(L):
    out = []
    given = L.pop('ribbonsAwarded', []) + L.pop('awards', [])
    if L['level'] == 15: given = [dict(id='r1', rule='no bells lost'), dict(id='r2', rule='expert'), dict(id='r3', rule='deed', how='all four friends answer within one phase')]
    for a in given:
        if 'entity' in a: continue                                                                # this one is placed in the level
        said = (a.get('rule') or a.get('award') or a.get('earn')).lower().replace(' ', '')
        rule = 'noBells' if said.startswith('nobells') else 'expert' if said.startswith('expert') else DEEDS[(L['level'], a['id'])]
        out.append({q: v for q, v in dict(id=a['id'], rule=rule, how=a.get('how')).items() if v is not None})
    if out: L['awards'] = out
    notes = L.pop('ribbonNotes', {})
    for e in L['entities']:
        if e['k'] == 'ribbon' and e['id'] in notes: e.setdefault('how', notes[e['id']])

COMMON = {'bossHp', 'bossHpMult', 'bossCheckpoint', 'restart', 'bells', 'resist', 'resistMult', 'scrambleS', 'tellS'}   # tuning.json "difficulty", the same for every level
def difficulty(L):
    """F8: the rules every boss shares are in tuning.json. Here stays what only this level changes."""
    D = L.pop('difficulty', {})
    S = L.get('story')
    if isinstance(S, dict): D = {'story': L.pop('story')['storyDifficulty']}
    out = {}
    for name, d in D.items():
        d = {q: v for q, v in d.items() if q not in COMMON and q != 'flashRim'} if name != 'x' else d
        if 'flashRim' in D[name]: d['flashRim'] = D[name]['flashRim']
        if d: out[name] = d
    L['difficulty'] = {'story': {}, **out}

def story(L):
    """Story beats of every act are one list: timeline. They run beside play; only cards stop it."""
    if isinstance(L.get('story'), list):
        L['timeline'] = [dict(id=b['event'].split('.')[-1], at=b['at'], event=b['event'], s=b['s'], do=b['what']) for b in L.pop('story')]

def phases_of(L):
    ids = [p['id'] for p in L['boss']['phases']]
    def one(v):
        if isinstance(v, str) and v in ids: return v
        v = int(str(v).lstrip('p')); return ids[v - 1]
    return ids, lambda v: [one(q) for q in (v if isinstance(v, list) else [v])]

def entities(L):
    ids, names = phases_of(L)
    for e in L['entities']:
        if 'wonStays' in e: e['keepCleared'] = e.pop('wonStays')
        for q in ('phases', 'phaseId'):
            if q in e: e['inPhase'] = e.pop(q)
        by = e.get('appearsBy', '')
        if by == 'phase:3finish': e['appearsBy'] = 'event:finish'
        elif by.startswith('phase:'): e['inPhase'] = [int(e.pop('appearsBy')[6:])]
        if 'inPhase' in e: e['inPhase'] = names(e['inPhase'])
        if 'cutIn' in e: e['cutIn'] = names(e['cutIn'])
        if 'onPhaseEnd' in e: e['opensBy'] = 'phaseEnd:' + names(e.pop('onPhaseEnd'))[0]
        if isinstance(e.get('stands'), dict): e['stands'] = {names(q)[0]: v for q, v in e['stands'].items()}
        if e['k'] == 'heavy' and 'hp' in e: e['k'] = 'champion'                                    # F7: 300 stays the meaning of heavy
        if e.get('n') == {}: del e['n']
    for z in L.get('pitRules', []):
        z['putBack'] = 'lastGround'                                                                # the last steady stand, whatever it was called
    P = [dict(x0=L['boss']['arena']['x0'], x1=L['boss']['arena']['x1'], phase=p['id'], yKL=p['pit']['yKL'], mode='bell', putBack=p.pop('pit')['returnTo'], safeS=1.2)
         for p in L['boss']['phases'] if 'pit' in p]
    if P: L['pitRules'] = L.get('pitRules', []) + P

# ---------------------------------------------------------------- where an attack hurts

def box(t0, t1, x0, x1, y0, y1, vx=0, vy=0, **o):
    return dict(t0=r(t0), t1=r(t1), x0=r(x0), x1=r(x1), y0=r(y0), y1=r(y1), vx=r(vx), vy=r(vy), **o)

def hits_of(a, n):
    """Moves the numbers an act wrote about an attack into timed boxes. What it cannot know it leaves to the boss package: hitsDraft."""
    act, draft = a['activeS'], True
    if 'hits' in a: return a['hits'], False
    h, out = a.pop('hit', None), []
    if h and h.get('shape') == 'round':
        w, hh, v = kl(h['w']), kl(h['h']), kl(n['speedPtS']); out = [box(0, act, -w / 2, w / 2, 0, hh, v, 0, aim='boss')]
    elif h: out = [box(0, act, 0, 2.5, kl(h['y0']), kl(h['y1']), aim='boss')]
    elif 'lanes' in n and n['lanes'] and isinstance(n['lanes'][0], list): out = [box(0, act, 0, 2.5, kl(y0), kl(y1), aim='boss') for y0, y1 in n['lanes']]
    elif n.get('shape') in ('wave', 'high'):
        v, w = n['speedPtS'], kl(n['widthPt']); y0, y1 = (kl(q) for q in n['heightPt']); go = min(act, n['reachPt'] / v); start = n.get('ringAtS', 0)
        for i in range(n.get('passes', 1)):
            t = start + i * n.get('passGapS', 0)
            out.append(box(t, min(act, t + go), 0, w, y0, y1, kl(v) * (-1 if i % 2 else 1), 0, aim='boss', **({'floorOf': 'pair'} if n.get('aim') == 'feet' else {})))
        draft = bool({'hops', 'path', 'hides', 'fakes'} & set(n))
    elif n.get('shape') == 'cuts':
        for i, c in enumerate(n['cuts']): y0, y1 = (kl(q) for q in n[c + 'Pt']); out.append(box(i * n['gapS'], i * n['gapS'] + n['cutS'], 0, kl(n['reachPt']), y0, y1, aim='boss'))
        draft = False
    elif n.get('shape') == 'shadow': w = kl(n['shadowPt']) / 2; out = [box(0, act, -w, w, 0, 1.35, aim='pair', floorOf='pair', shadowS=a['tellS'])]; draft = False
    elif 'heightPt' in n and isinstance(n['heightPt'], (int, float)) and 'lengthPt' in n: out = [box(0, act, 0, kl(n['lengthPt']), 0, kl(n['heightPt']), aim='boss')]
    return out, draft

def attack(a):
    n = a.pop('n', {})
    if 'pose' in a: a['tellLook'] = a.pop('pose')
    if 'bells' in n: a['bells'] = n.pop('bells')
    for q in list(a):
        if q not in F.ATTACK + F.NOTES and q not in ('hit',): n[q] = a.pop(q)
    a['hits'], draft = hits_of(a, n)
    if draft: a['hitsDraft'] = True
    if n: a['n'] = n

def boss(L):
    B, n = L['boss'], L['level']; A = B['arena']
    for q in ('hpStory', 'finish') if B.get('finish') is None else ('hpStory',): B.pop(q, None)
    B.pop('titleKey', None)
    B.setdefault('nameKey', {10: 'char.tempo', 11: 'char.jack', 12: 'char.vox', 13: 'char.duel', 14: 'char.pendulum', 15: 'char.cobweb'}.get(n))
    card = {6: 'card.snipsnap', 9: 'card.mangle', 10: 'card.tempo', 11: 'card.jack', 12: 'card.vox', 13: 'card.duel', 14: 'card.pendulum', 15: 'card.cobweb'}.get(n)
    if card: B['cardKey'] = card                                                             # the others are announced by their name only
    B['main'] = n % 3 == 0; B.setdefault('scale', 1.0)
    for q in ('lockX',): A.pop(q, None)
    floor = A.get('floorY', A.get('y0', 0)); A['floorY'] = floor; A.setdefault('y0', floor); A.setdefault('y1', r(floor + 5.5))
    if 'charm' in B['freed']: B['freed']['charm'] = {'looseScrew': 'screw', 'tuningFork': 'tuningfork'}.get(B['freed']['charm'], B['freed']['charm'])    # text: charm.<it>
    ids, names = phases_of(L)
    for o, q in ((A, 'perPhase'), (B.get('tempo', {}), None)):
        if q and q in o: o[q] = {names(k)[0]: v for k, v in o[q].items()}
    for p in B['phases']:
        if 'setChangeS' in p: p['changeS'] = p.pop('setChangeS')
        for a in p['attacks']: attack(a)
    for i, p in enumerate(B['phases']):
        if i: p.setdefault('changeS', 2.5)

CARDS = {6: [dict(id='mother', kind='story', s=4, textKey='cut.hip')], 9: [dict(id='mother', kind='story', s=4, textKey='cut.back')],
         12: [dict(id='mother', kind='story', s=4, textKey='cut.music')],
         13: [dict(id='capture', kind='capture', s=4, textKey='story.13.bow'), dict(id='mother', kind='story', s=4, textKey='cut.ears')]}
def header(L):
    if L['level'] in CARDS: L['cards'] = CARDS[L['level']]; L['exit']['card'] = 'mother'
    n = L['level']
    L.setdefault('moves', [m for m in moves_for(n)])
    if L.pop('pocket', None) or (L.get('gun') or {}).get('id') == 'pocket' or L.get('pocketPick'): L['pocketPick'] = True
    L.pop('ammo', None)
    if (L.get('gun') or {}).get('id') == 'pocket': del L['gun']
    L['exit']['gatedBy'] = 'kill:' + L['boss']['entity']
    for p in L['boss']['phases']:
        if n == 12: p['nameKey'] = 'phase.vox.' + p['id'][1:]

def normalise(n):
    with open(f'{SRC}/level{n:02d}.json') as f: L = json.load(f)
    FIX.get(n, lambda L: None)(L)
    screens(L); awards(L); difficulty(L); story(L); entities(L); boss(L); header(L)
    return L

# ---------------------------------------------------------------- writing and checking

def unknown(L):
    """Every field that fields.py does not name."""
    out = []
    def see(o, ok, where):
        for q in o:
            if q not in ok and q not in F.NOTES: out.append(f'{where}.{q}')
    see(L, F.HEADER, 'level'); see(L['start'], F.START, 'start'); see(L['exit'], F.EXIT, 'exit'); see(L['camera'], F.CAMERA, 'camera')
    for name, ok in (('pitRules', F.PIT), ('sections', F.SECTION), ('awards', F.AWARD), ('cards', F.CARD), ('timeline', F.TIMELINE)):
        for o in L.get(name, []): see(o, ok, name)
    for s in L['camera'].get('screens', []): see(s, F.SCREEN, 'camera.screens')
    for z in L['camera'].get('zones', []): see(z, F.ZONE, 'camera.zones')
    for a in L.get('awards', []):
        if a['rule'] not in F.RULES and not a['rule'].startswith('event:'): out.append(f'awards rule "{a["rule"]}"')
    for e in L['entities']: see(e, F.ENTITY, f'{e.get("k")} {e.get("id", "")}')
    B = L['boss']; see(B, F.BOSS, 'boss'); see(B['arena'], F.ARENA, 'boss.arena')
    for p in B['phases']:
        see(p, F.PHASE, f'boss.{p["id"]}')
        for a in p['attacks']:
            see(a, F.ATTACK, f'boss.{p["id"]}.{a["id"]}')
            for h in a.get('hits', []): see(h, F.HIT, f'boss.{p["id"]}.{a["id"]}.hits')
    return out

def text(L):
    """One line for each header field, phase, attack and entity, so that a change shows as a small diff."""
    one = lambda v: json.dumps(v, ensure_ascii=False, separators=(', ', ': '))
    lines = []
    for q in sorted(L, key=F.HEADER.index):
        v = L[q]
        if q in ('entities', 'sections', 'timeline', 'setPieces'): lines.append(f'"{q}": [\n  ' + ',\n  '.join(one(e) for e in v) + ']')
        elif q == 'boss':
            head = {k: x for k, x in v.items() if k != 'phases'}; ph = []
            for p in v['phases']: ph.append('  ' + one({k: x for k, x in p.items() if k != 'attacks'})[:-1] + ', "attacks": [\n    ' + ',\n    '.join(one(a) for a in p['attacks']) + ']}')
            lines.append('"boss": ' + one(head)[:-1] + ', "phases": [\n' + ',\n'.join(ph) + ']}')
        else: lines.append(f'"{q}": {one(v)}')
    return '{\n' + ',\n'.join(lines) + '\n}\n'

def main(argv):
    bad = 0
    for n in range(4, 16):
        path = shipped(n)
        if '--check' in argv:
            with open(path) as f: raw = f.read()
            L = json.loads(raw)
            if raw != text(L): print(f'Level {n}: not in the shipped layout (run {os.path.basename(__file__)} --tidy)'); bad = 1
        elif '--tidy' in argv:
            with open(path) as f: L = json.load(f)
        elif os.path.exists(path) and '--force' not in argv: print(f'Level {n}: is there, left alone'); continue
        else: L = normalise(n)
        wrong = unknown(L)
        if wrong: print(f'Level {n}: unknown fields: ' + ', '.join(sorted(set(wrong)))); bad = 1; continue
        if '--check' not in argv:
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, 'w') as f: f.write(text(L))
            print(f'Level {n}: written')
    return bad

if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
