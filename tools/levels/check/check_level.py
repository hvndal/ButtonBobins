#!/usr/bin/env python3
"""Playability checker for a Button & Bobbin level JSON (format: docs/production/acts/SCHEMA.md; field names: ../fields.py).

  python3 check_level.py LEVEL.json [--legacy] [--moves moves.json] [--json] [--dump]

Exit code 0 = no errors (warnings allowed), 1 = errors, 2 = unreadable. Units in the file are KL, reports are in KL; the planner works in pt.
How it decides: it slides the flight paths that the Swift simulation recorded (moves.json, measured from ButtonBobbin/Core by Tests/BBCoreTests/MovesTests.swift) from every standable
surface through the level's solids. "budget" paths take off with the body centre on the surface and land with the centre on the surface
(148 pt of forgiveness unused, no coyote, no mantle): that is what the main path may ask. "loose" paths add the half body at both ends and the mantle:
they find places the player can get INTO. A place reachable loosely that cannot reach the exit on budget is a softlock.
What it cannot see (timing windows, enemies blocking, bosses beatable, moving hazards) is reported as WARN "needs route proof":
only a recorded route through the real simulation proves those."""
import json, math, os, sys, heapq
from collections import defaultdict
sys.dont_write_bytecode = True
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')]
from kinds import *

PT = 250 / 1.35                     # pt per KL
W, H = 148.15, 250.0                # body box
HALF = W / 2
SIDE_KINDS = ('solid', 'mover', 'launcher')
RUN = 520.0
E = 0.5

class Report:
    def __init__(s): s.rows = []
    def err(s, code, msg): s.add('ERROR', code, msg)
    def warn(s, code, msg): s.add('WARN', code, msg)
    def add(s, sev, code, msg):
        if (sev, code, msg) not in s.rows: s.rows.append((sev, code, msg))
    def n(s, sev): return sum(r[0] == sev for r in s.rows)

# ---------------------------------------------------------------- 1. fields

def num(v): return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)

HEAD = {'schema': int, 'level': int, 'id': str, 'type': str, 'act': int, 'titleKey': str, 'bpm': (int, float), 'music': str, 'lengthKL': (int, float),
        'start': dict, 'exit': dict, 'camera': dict, 'hush': dict, 'sections': list, 'entities': list}

def check_fields(L, rep, legacy):
    if not isinstance(L.get('entities'), list) or not num(L.get('lengthKL')):
        rep.err('F01', 'entities (list) and lengthKL (number) are required'); return
    if not legacy:
        for key, ty in HEAD.items():
            if key not in L or not isinstance(L[key], ty) or isinstance(L[key], bool): rep.err('F01', f'header field "{key}" missing or of the wrong type')
        n = L.get('level')
        if isinstance(n, int) and n in range(1, 16):
            want = TYPES[n % 3]
            if L.get('type') != want: rep.err('F01', f'level {n} is a {want}, not "{L.get("type")}"')
            if L.get('act') != (n + 2) // 3: rep.err('F01', f'level {n} is in act {(n + 2) // 3}')
        for o, keys in (('start', ('x', 'y')), ('exit', B)):
            for q in keys:
                if not num((L.get(o) or {}).get(q)): rep.err('F01', f'{o}.{q} missing')
        for i, s in enumerate(L.get('sections') or []):
            for q in ('id', 'beat', 'x0', 'x1', 'y0', 'y1'):
                if q not in s: rep.err('F01', f'sections[{i}].{q} missing')
            if s.get('beat') not in ('introduce', 'develop', 'twist', 'finale', 'fight', 'lull'): rep.err('F01', f'sections[{i}].beat unknown: {s.get("beat")}')
        from normalise import unknown
        try: strange = unknown(L)
        except (KeyError, TypeError): strange = []                # a part is missing: its own rule says so
        for q in sorted(set(strange)): rep.err('F05', f'unknown field {q}: name it in tools/levels/fields.py, or put it into "n"')
    table = dict(KINDS, **(LEGACY if legacy else {}))
    ids = {}
    for i, e in enumerate(L['entities']):
        kind = e.get('k'); tag = f'entities[{i}] {kind} {e.get("id", "")}'.strip()
        if kind not in table: rep.err('F02', f'{tag}: unknown kind (add it to kinds.py and Core)'); continue
        for q in table[kind]['req']:
            if q not in e: rep.err('F02', f'{tag}: field "{q}" missing')
            elif q in B + P and not num(e[q]): rep.err('F02', f'{tag}: "{q}" is not a number')
        if not table[kind].get('noorder') and all(num(e.get(q)) for q in B) and (e['x0'] >= e['x1'] or e['y0'] > e['y1']): rep.err('F02', f'{tag}: box is inside out')
        if e.get('id'):
            if e['id'] in ids: rep.err('F03', f'duplicate id "{e["id"]}"')
            ids[e['id']] = i
    def ref(e, name, v):
        for q in (v if isinstance(v, list) else [v]):
            if isinstance(q, list): ref(e, name, q)
            elif q and q not in ids: rep.err('F03', f'{e.get("k")} {e.get("id", "")}: {name} points to "{q}", which does not exist')
    for e in L['entities']:
        for q in ('mate', 'reveals', 'ribbon', 'popId', 'room', 'waves'): 
            if q in e: ref(e, q, e[q])
        for q in ('opensBy', 'appearsBy'):
            if ':' in str(e.get(q, '')) and e[q].split(':')[0] in ('kill', 'room', 'switch', 'pounce'): ref(e, q, e[q].split(':', 1)[1])
    idx = [e.get('idx') for e in L['entities'] if e.get('k') == 'nl']
    if idx != sorted(set(idx), key=lambda v: (v is None, v)) or (idx and idx[0] != 0): rep.err('F04', f'night-light idx must run 0,1,2... in file order, got {idx}')
    return table

# ---------------------------------------------------------------- 2. world

class Box:
    __slots__ = ('x0', 'x1', 'y0', 'y1', 'e', 'oneway', 'cloth', 'grip', 'gate', 'node', 'launch', 'need', 'name', 'group')
    def __init__(s, x0, x1, y0, y1, e, **o):
        s.x0, s.x1, s.y0, s.y1, s.e = x0, x1, y0, y1, e
        s.oneway = s.cloth = s.grip = False; s.gate = s.need = s.launch = s.group = None
        for a, b in o.items(): setattr(s, a, b)
        s.name = f'{e["k"]} {e.get("id", "")}'.strip()

def build(L, table, tuning_cup=(2.4, .5, .8)):
    """Every solid the pair can touch, in pt. Hidden things are left out until something shows them (appearsBy / reveals)."""
    E_ = L['entities']
    shown = {}
    for e in E_:
        for r in e.get('reveals', []): shown[r] = 'pounce:' + e.get('id', '?')
    boxes, other = [], []
    for e in E_:
        kd = table.get(e.get('k'))
        if not kd: continue
        cls = kd['cls']
        if kd.get('box') == 'swing':
            w, h, amp = tuning_cup; c = e['cx']
            for d in (-amp, 0, amp): boxes.append(Box(*(v * PT for v in (c + d - w / 2, c + d + w / 2, e['y1'] - h, e['y1'])), e, oneway=True, group=id(e)))
            continue
        if cls in ('solid', 'oneway', 'mover', 'launcher') and all(num(e.get(q)) for q in B):
            appears = e.get('appearsBy') or shown.get(e.get('id'))
            if e.get('hidden') and not appears: continue
            o = dict(oneway=cls == 'oneway' or bool(e.get('oneWay')), cloth=bool(kd.get('cloth')) or e.get('surf') == 'cloth', grip=bool(e.get('wall')) or bool(kd.get('cloth')),
                     need=e.get('needs') or kd.get('needs'), launch=e.get('launchPt') if cls == 'launcher' else None)
            b = [e[q] * PT for q in B]
            if cls == 'mover':
                path = e.get('path') or [[0, 0]]
                pts = []
                for (ax, ay), (bx, by) in zip(path, path[1:] or path):
                    n = max(1, int(math.hypot(bx - ax, by - ay) * PT // 300))
                    pts += [(ax + (bx - ax) * i / n, ay + (by - ay) * i / n) for i in range(n + 1)]
                for dx, dy in pts: boxes.append(Box(b[0] + dx * PT, b[1] + dx * PT, b[2] + dy * PT, b[3] + dy * PT, e, **dict(o, oneway=True), group=id(e)))
                continue
            bx = Box(*b, e, **o)
            if e.get('id') == 'gate' and 'opensBy' not in e: e['opensBy'] = 'boss'      # Level 1 and 2 exports name it so
            if kd.get('gate') or e.get('opensBy'):
                bx.gate = ('opens', e.get('opensBy') or ('dash' if e['k'] in ('crust', 'page', 'burnt') else 'never'))
            if e.get('hidden'): bx.gate = ('appears', appears)
            boxes.append(bx)
        else: other.append(e)
    return boxes, other

class Node:
    __slots__ = ('b', 'a', 'z', 'y', 'name', 'kind', 'key')
    def __init__(s, b, a, z, y, kind='top'): s.b, s.a, s.z, s.y, s.kind = b, a, z, y, kind; s.name = f'{b.name if b else kind} x {a / PT:.1f}..{z / PT:.1f} y {y / PT:.2f}'

class World:
    """Solids for one state of the gates, cut into walkable pieces (nodes)."""
    CELL = 400
    def __init__(s, boxes, other, moves_at, pitY, open_):
        s.pit = pitY * PT; s.moves_at = moves_at
        s.boxes = [b for b in boxes if not b.gate or (b.gate[0] == 'opens' and id(b.e) not in open_) or (b.gate[0] == 'appears' and id(b.e) in open_)]
        s.grid = defaultdict(list)
        for b in s.boxes:
            for c in range(int(b.x0 // s.CELL) - 1, int(b.x1 // s.CELL) + 2): s.grid[c].append(b)
        s.nodes = []; s.bytop = defaultdict(list)
        for b in s.boxes:
            cut = []
            for o in s.near_range(b.x0, b.x1):
                if o is b or o.oneway: continue
                if o.y1 > b.y1 + E and o.y0 < b.y1 + H - E and o.x1 > b.x0 - HALF and o.x0 < b.x1 + HALF: cut.append((o.x0 - HALF, o.x1 + HALF, o.y0 - b.y1))
            a = b.x0; parts = []
            for c0, c1, clear in sorted(cut):
                if c0 > a: parts.append((a, min(c0, b.x1)))
                a = max(a, c1)
            if a < b.x1: parts.append((a, b.x1))
            if b.x1 - b.x0 < 1: parts = []
            for p0, p1 in parts:
                n = Node(b, p0, p1, b.y1); s.nodes.append(n); s.bytop[id(b)].append(n)
        s.ropes = []
        for e in other:
            if e['k'] == 'rope': n = Node(None, e['x'] * PT, e['x'] * PT, e['y1'] * PT, 'rope'); n.b = Box(e['x'] * PT, e['x'] * PT, e['y0'] * PT, e['y1'] * PT, e); s.ropes.append(n)
            if e['k'] in ('lift', 'pegWall'):
                n = Node(None, e['x0'] * PT, e['x1'] * PT, e['y1'] * PT, e['k']); n.b = Box(*(e[q] * PT for q in B), e, need='gun:' + e['gun'] if e['k'] == 'pegWall' else None); s.ropes.append(n)
            if e['k'] == 'zip': n = Node(None, e['x1'] * PT, e['x1'] * PT, e['y1'] * PT, 'zip'); n.b = Box(min(e['x0'], e['x1']) * PT, max(e['x0'], e['x1']) * PT, e['y0'] * PT, e['y1'] * PT, e); s.ropes.append(n)
        s.nodes += s.ropes
        s.byname = {n.name: n for n in s.nodes}
        s.hazards = [[e[q] * PT for q in B] for e in other if e['k'] in ('spikes', 'hazard') and all(num(e.get(q)) for q in B)]
        s.walls = {}
    def near(s, x): return s.grid.get(int(x // s.CELL), ())
    def near_range(s, a, z):
        seen = {}
        for c in range(int(a // s.CELL), int(z // s.CELL) + 1):
            for b in s.grid.get(c, ()): seen[id(b)] = b
        return seen.values()
    def node_at(s, b, x, loose):
        for n in s.bytop.get(id(b), ()):
            if n.a - (HALF if loose else 0) - E <= x <= n.z + (HALF if loose else 0) + E: return n
        return None
    def standing(s, x, y, tol=40):
        best = None
        for n in s.nodes:
            if n.kind == 'top' and n.a - HALF <= x <= n.z + HALF and n.y <= y + tol and (best is None or n.y > best.y): best = n
        return best

def sweep(w, x, y, arc, sg, loose, hits, frm=None):
    """Follow one recorded path. Returns ('land', node, x) | ('pit',) | None. hits collects grip faces, ropes and triggers touched."""
    p, top = arc['p'], arc['top']; n = len(p) // 2; i = 1; px = py = 0.0; t = 0; up = {id(frm)}
    lastdx, lastdy = p[-2] - p[-4], -31.7                       # past the recording: fall at the 1900 cap
    while True:
        if i < n: dx, dy = (p[2 * i] - px) * sg, p[2 * i + 1] - py; px, py = p[2 * i], p[2 * i + 1]
        else: dx, dy = lastdx * sg, lastdy
        i += 1; t += 1
        nx = x + dx; face = None; near = w.near(nx)
        for b in near:
            if b.oneway or not (y + H > b.y0 + E and y < b.y1 - E): continue
            if nx + HALF > b.x0 + E and nx - HALF < b.x1 - E:
                if x + HALF <= b.x0 + E: nx = b.x0 - HALF; face = (b, 1)
                elif x - HALF >= b.x1 - E: nx = b.x1 + HALF; face = (b, -1)
        x = nx
        if face:
            up.add(id(face[0]))
            if face[0].grip or face[0].cloth:                       # keep the highest touch
                q = (id(face[0]), face[1])
                if q not in hits or hits[q][2] < y: hits[q] = (face[0], face[1], y)
        if loose and face and dy <= 0 and 0 < face[0].y1 - y <= 70:
            m = w.node_at(face[0], x + face[1] * HALF * 1.5, True)
            if m: return ('land', m, x, t)
        for r in w.ropes:
            b = r.b
            if b.x0 - 90 <= x <= b.x1 + 90 and y + H > b.y0 and y < b.y1:
                if r.kind == 'zip':
                    if abs(x - r.b.e['x0'] * PT) > 120 or abs(y + H - r.b.e['y0'] * PT) > 120: continue
                hits.setdefault(('r', id(r)), (r, 0, y))
        if dy <= 0:
            best = None
            for b in near:
                if b.y1 <= y + E and b.y1 >= y + dy - E and x + HALF > b.x0 + E and x - HALF < b.x1 - E and (best is None or b.y1 > best.y1): best = b
            if best is not None:
                if t < 3 and abs(best.y1 - y) < E and dy == 0: continue
                m = w.node_at(best, x, loose or id(best) in up)     # stepping up over a face: half the body on top is a landing
                return ('land', m, x, t) if m else None
            y += dy
        else:
            ceil = None
            for b in near:
                if not b.oneway and y + H <= b.y0 + E and y + dy + H >= b.y0 - E and x + HALF > b.x0 + E and x - HALF < b.x1 - E and (ceil is None or b.y0 < ceil): ceil = b.y0
            if ceil is not None:
                y = ceil - H
                if i < top: i = top; px, py = p[2 * (top - 1)], p[2 * (top - 1) + 1]
            else: y += dy
        if not loose:
            for h in w.hazards:
                if x + 52 > h[0] and x - 52 < h[1] and y + 212 > h[2] and y < h[3]: return None
        if y < w.pit: return ('pit',)
        if t > 1500: return None

def allowed(need, mv): return all(m in mv for m in need)

CACHE = {}
def edges(w, n, A, loose):
    """Landings from one node, remembered between passes as long as the gates around it are in the same state."""
    lo, hi = n.b.x0 - 1500, n.b.x1 + 1500
    key = (n.name, loose, id(A), w.moves_at, tuple(b.name for b in w.boxes if b.gate and b.x0 < hi and b.x1 > lo))
    if key not in CACHE: CACHE[key] = [(m.b if m.kind == 'top' else m.name, x, t, xf) for m, x, t, xf in find_edges(w, n, A, loose)]
    out = ((w.byname.get(m) if isinstance(m, str) else w.node_at(m, x, True), x, t, xf) for m, x, t, xf in CACHE[key])
    return [r for r in out if r[0] and r[0] is not n]

def find_edges(w, n, A, loose):
    """Landings from one node: [(node, x, seconds, xfrom)], falls to the pit ignored."""
    out = []
    def fire(x, y, arcs, mv, depth, t0, xf):
        for a in arcs:
            if not allowed(a['needs'], mv): continue
            for sg in (1, -1):
                if a['still'] and sg < 0: continue
                hits = {}
                r = sweep(w, x, y, a, sg, loose, hits)
                if r and r[0] == 'land' and r[1] is not n: out.append((r[1], r[2], t0 + r[3] / 60, xf))
                for key, (b, side, hy) in hits.items():
                    if key[0] == 'r':
                        if b is not n and allowed([b.b.need] if b.b.need else [], mv) and (b.kind != 'rope' or 'rope' in mv) and (b.kind != 'zip' or 'zip' in mv): out.append((b, b.a, t0 + .4, xf))
                    elif depth and (key not in touched or touched[key][2] < hy): touched[key] = (b, side, hy, mv, t0, xf)
    def wall(b, side, hy, mv, t0, xf):
        """A grip or cloth face was touched: climb it (scramble) and kick off it. Two facing grips 420..560 apart climb to the shorter top."""
        x = b.x0 - HALF if side > 0 else b.x1 + HALF
        ups = [(hy, 0)]
        if b.cloth and 'scramble' in mv:
            reach = 384 if loose else 288                        # 1.6 s, 1.2 s asked at most
            topy = min(hy + reach, b.y1 + 5); ups += [(hy + d, d / 240) for d in range(96, int(topy - hy), 96)] + [(topy, (topy - hy) / 240)]
            if hy + reach >= b.y1:
                m = w.node_at(b, x + side * HALF * 1.2, True)
                if m: out.append((m, max(m.a, min(m.z, x + side * HALF)), t0 + (b.y1 - hy) / 240 + .2, xf))
        if 'kick' not in mv or not b.grip: 
            for u, dt in ups[1:]: fire(x, u, A['jumpoff'], mv, 0, t0 + dt, xf)
            return
        for o in w.near(x - side * 400):                         # chimney
            if o is not b and o.grip and not o.oneway and o.y1 > hy and o.y0 < hy + H:
                gap = (b.x0 - o.x1) if side > 0 else (o.x0 - b.x1)
                if (420 if not loose else W + 40) - 1 <= gap <= (560 if not loose else 640) + 1:
                    t_ = min(b.y1, o.y1); ups += [(y, (y - hy) / 350) for y in range(int(hy) + 150, int(t_), 150)] + [(max(hy, t_ - 20), max(0, t_ - hy) / 350)]
        for u, dt in ups:
            for a in A['kick']:
                hits = {}
                r = sweep(w, x, u, a, -side, loose, hits, b)
                if r and r[0] == 'land' and r[1] is not n: out.append((r[1], r[2], t0 + dt + r[3] / 60, xf))
    touched = {}
    if n.kind in ('rope', 'lift', 'pegWall'):
        mv = w.moves_at(n.a, (n.b.y0 + n.y) / 2)
        y = n.b.y0
        while True:
            y = min(y, n.y)
            for x in {n.a, n.z}:
                fire(x, max(n.b.y0, y - H * .5), A['jumpoff'] if n.kind == 'rope' else A['free'], mv, 0, (y - n.b.y0) / 280, n.a)
            if y >= n.y: break
            y += 100
        return out
    if n.kind == 'zip': fire(n.a, n.y - H, A['zipoff'], w.moves_at(n.a, n.y), 0, 1.0, n.a); return out
    a, z = (n.a - HALF + 2, n.z + HALF - 2) if loose else (n.a, n.z)
    # do not take off inside a wall when loose
    if loose:
        for b in w.near_range(a - W, z + W):
            if not b.oneway and b is not n.b and b.y1 > n.y + E and b.y0 < n.y + H - E:
                if b.x0 >= n.z - E: z = min(z, b.x0 - HALF)
                if b.x1 <= n.a + E: a = max(a, b.x1 + HALF)
    xs = {a, z, (a + z) / 2, a + (z - a) * .2, a + (z - a) * .8} if z - a > 150 else {a, z}
    if z - a > 1100:
        for b in w.near_range(a - 1100, z + 1100):
            if b is n.b or b.y1 > n.y + 1200: continue
            for q in (b.x0, b.x1):
                for d in (-480, -330, -200, -90, 0, 90, 200, 330, 480): xs.add(q + d)
        for r in w.ropes:
            for d in (-300, -120, 0, 120, 300): xs.add(r.b.x0 + d); xs.add(r.b.x1 + d)
        x = a
        while x < z: xs.add(x); x += 1200
    xs = sorted(v for v in xs if a <= v <= z)
    last = -1e9
    for x in xs:
        if x - last < 60 and x not in (a, z): continue
        last = x
        mv = w.moves_at(x, n.y)
        arcs = A['heavy'] if 'heavyNow' in mv else A['grav'](mv) if any(m.startswith('g') and m[1:2].isdigit() for m in mv) else A['solo'] if 'solo' in mv else A['ground'] + (A['skip'] if loose else [])
        fire(x, n.y, arcs, mv, 1, 0, x)
        if n.b.launch: fire(x, n.y, A['launch'](n.b.launch), mv, 1, 0, x)
        if n.b.e.get('surf') == 'sponge': fire(x, n.y, A['launch'](476), mv, 1, 0, x)
        if KINDS.get(n.b.e['k'], {}).get('coral') and 'pounce' in mv: fire(x, n.y, A['launch'](380), mv, 1, 0, x)
    for q in list(touched.values()): wall(*q)
    for m in w.nodes:                                            # walk across touching tops, ride movers, slip low gaps
        if m is n or m.kind != 'top': continue
        if n.b.group and m.b.group == n.b.group: out.append((m, max(m.a, min(m.z, n.a)), .5, n.a)); continue
        if abs(m.y - n.y) < 3 and min(m.z, n.z) + (E if m.b is not n.b else -1) >= max(m.a, n.a): out.append((m, max(m.a, min(m.z, n.z)), 0, n.z if m.a >= n.z - E else n.a))
        elif m.b is n.b and 'tailspin' in w.moves_at(n.a, n.y):
            g0, g1 = (n.z, m.a) if m.a >= n.z else (m.z, n.a)
            over = [o for o in w.near_range(g0, g1) if not o.oneway and o.y1 > n.y + E and o.y0 < n.y + H - E and o.x1 + HALF > g0 + E and o.x0 - HALF < g1 - E]
            if over and all(o.y0 - n.y >= 160 - E for o in over): out.append((m, m.a if m.a >= n.z else m.z, .5, n.z if m.a >= n.z else n.a))
    return out

def explore(w, start, sx, A, loose):
    """Dijkstra over nodes. dist[node] = (seconds, x on arrival). adj keeps every edge found."""
    dist = {start: (0.0, sx)}; q = [(0.0, 0, start)]; c = 1; adj = {}; seen = set()
    while q:
        d, _, n = heapq.heappop(q)
        if n in seen: continue
        seen.add(n); adj[n] = es = edges(w, n, A, loose); x0 = dist[n][1]
        for m, x, t, xf in es:
            nd = d + abs(xf - x0) / RUN + t
            if m not in dist or nd < dist[m][0] - 1e-9: dist[m] = (nd, x); heapq.heappush(q, (nd, c, m)); c += 1
    return dist, adj

def load_arcs(path):
    with open(path) as f: M = json.load(f)
    def pack(a, ids=None):
        p = [float(v) for v in a['p']]; ys = p[1::2]
        return dict(id=a['id'], needs=[q for q in a['needs'] if q not in ('launch', 'kick', 'pounce', 'sponge', 'heavy') and not q.startswith('g0') and not q.startswith('g1')], p=p, top=ys.index(max(ys)) + 1, still=abs(p[-2]) < 30)
    G = defaultdict(list)
    for a in M['arcs']:
        h = a['id'].split('.')[0]
        if h in ('pounce', 'sponge'): continue
        if h == 'g0' or h == 'g1': G[a['id'][:4]].append(pack(a))
        elif h.startswith('launch'): G[h].append(pack(a))
        else: G[h].append(pack(a))
    hs = sorted(int(k_[6:]) for k_ in G if k_.startswith('launch'))
    thin = lambda v: [a for a in v if a['id'].split('.x')[-1] in ('0', '24', '54', '999')]
    for h in ('dash', 'flutter', 'rise'): G[h] = thin(G[h])
    ground = G['jump'] + G['walkoff'] + G['dash'] + G['flutter'] + G['rise']
    def launch(h):
        """the recorded launch at or below h, stretched to h"""
        lo = max([v for v in hs if v <= h + 1] or [hs[0]]); f = h / lo
        out = []
        for a in G[f'launch{lo}']:
            p = list(a['p'])
            for i in range(1, len(p), 2): p[i] = p[i] * f if p[i] > 0 else p[i]
            out.append(dict(a, p=p))
        return out
    return dict(ground=ground, skip=G['skip'], solo=G['solo'] + G['walkoff'] + G['dash'] + G['rise'], heavy=G['heavy'] + G['walkoff'], grav=lambda mv: G['g0.7'] if 'g0.7' in mv else G['g1.3'],
                launch=launch, kick=G['kick'], jumpoff=launch(250) + G['walkoff'], free=G['jump'] + G['walkoff'], zipoff=G['walkoff'] + launch(250)), M

_easy = []
def EASY(A):
    """The same paths shrunk to the main-path limits."""
    if _easy: return _easy[0]
    F = {'jump': (.80, .89), 'dash': (.82, .89), 'flutter': (.82, .875), 'rise': (.82, .896), 'solo': (.80, .89), 'heavy': (.80, .89), 'g0': (.80, .89), 'g1': (.83, .92)}
    def shrink(v):
        out = []
        for a in v:
            fx, fy = F.get(a['id'].split('.')[0], (.9, .9)); p = list(a['p'])
            for i in range(0, len(p), 2):
                p[i] *= fx
                if p[i + 1] > 0: p[i + 1] *= fy
            out.append(dict(a, p=p))
        return out
    _easy.append({q: (shrink(v) if isinstance(v, list) else v) for q, v in A.items()})
    _easy[0]['grav'] = lambda mv, g=A['grav']: shrink(g(mv)); _easy[0]['launch'] = lambda h, g=A['launch']: shrink(g(h))
    return _easy[0]

# ---------------------------------------------------------------- 3. checks

def run_checks(L, legacy, moves_path):
    rep = Report(); info = {}
    table = check_fields(L, rep, legacy)
    if not table or rep.n('ERROR'): return rep, info
    lvl = L.get('level') or L.get('_level') or 1
    base = set((None if legacy else L.get('moves')) or moves_for(lvl))
    extra = base - set(moves_for(lvl)) - {'solo'}
    if extra: rep.err('M01', f'moves not taught by level {lvl}: {sorted(extra)}')
    secs = L.get('sections') or []
    def moves_at(x, y):
        for s in secs:
            if 'moves' in s or 'gravity' in s or s.get('carryHeavy'):
                if s['x0'] * PT <= x <= s['x1'] * PT and s['y0'] * PT - 1 <= y <= s['y1'] * PT + 1:
                    mv = set(s.get('moves', base))
                    if 'gravity' in s: mv.add(f'g{s["gravity"]}')
                    if s.get('carryHeavy'): mv.add('heavyNow')
                    return mv
        return base
    for s in secs:
        if s.get('gravity') not in (None, .7, 1, 1.3): rep.err('M02', f'section {s["id"]}: gravity {s["gravity"]} has no measured jump table (0.7, 1, 1.3)')
        for m in s.get('moves', []):
            if m not in ALL_LATER | {'gun:pepper'}: rep.err('M01', f'section {s["id"]}: unknown move "{m}"')
    A, M = load_arcs(moves_path)
    boxes, other = build(L, table)
    ents = L['entities']; byid = {e['id']: e for e in ents if e.get('id')}
    start = L.get('start') or {'x': .5, 'y': 0}; pit = L.get('pitY', -6.0)

    # gates open when what opens them is reachable
    def centre(e):
        if 'x0' not in e and 'y' not in e: return e.get('x', e.get('trig', 0)) * PT, 40
        if num(e.get('x')) and 'x0' not in e: return e['x'] * PT, e.get('y', 0) * PT
        return (e['x0'] + e['x1']) / 2 * PT, e['y0'] * PT
    def reachable_item(e, dist, adj_w, mv_extra=0):
        """Is a point within a full jump above, or beside, a surface we can stand on?"""
        if e.get('k') == 'ribbon' and any(c.get('ribbon') == e.get('id') for c in ents):
            c = next(c for c in ents if c.get('ribbon') == e['id']); return any(n.b and n.b.e is c for n in dist)
        x, y = (e['x'] * PT, e['y'] * PT) if 'y' in e and 'x' in e else centre(e)
        for n in dist:
            if n.kind != 'top':
                if n.b.x0 - 200 <= x <= n.b.x1 + 200 and n.b.y0 - 100 <= y <= n.b.y1 + 400: return True
                continue
            mv = moves_at(x, y); up = 340 + H + 60 + (120 if 'flutter' in mv else 0) * 1 + (100 if 'rise' in mv else 0)
            if KINDS.get(n.b.e['k'], {}).get('coral'): up = max(up, 380 + H + 60)
            if n.b.launch: up = max(up, n.b.launch + H + 60)
            dx = max(n.a - x, x - n.z, 0)
            if dx <= (640 if 'dash' in mv else 350) and -900 <= y - n.y <= up - dx * .6: return True
        return False
    def cond(c, dist, w, opened):
        kind, _, arg = c.partition(':')
        if kind in ('kill', 'pounce', 'switch', 'room'):
            e = byid.get(arg); return bool(e) and (reachable_item(e, dist, w) or any(n.b and n.b.e is e for n in dist))
        if kind in ('boss', 'auto', 'phaseEnd'): return True if kind != 'boss' else any(reachable_item(e, dist, w) for e in ents if table[e['k']]['cls'] == 'boss')
        if kind == 'gun': return c in base
        if kind == 'carry': return any(table[e['k']].get('carry') and (e.get('what') or ('cube' if e.get('cube') else '')) == arg and reachable_item(e, dist, w) for e in ents)
        return c in base
    gates = [b for b in boxes if b.gate]
    bossish = lambda c: c.startswith('boss') or (c.startswith('kill:') and table[byid[c[5:]]['k']]['cls'] == 'boss')
    def solve(loose, hold=lambda b: False, A=A):
        open_ = set()
        while True:
            w = World(boxes, other, moves_at, pit, open_)
            sx, sy = start['x'] * PT, start['y'] * PT
            s = w.standing(sx, sy)
            if not s: return w, {}, {}, open_
            dist, adj = explore(w, s, sx, A, loose)
            new = {id(b.e) for b in gates if id(b.e) not in open_ and not hold(b) and cond(b.gate[1], dist, w, open_)}
            if not new: return w, dist, adj, open_
            open_ |= new
    def at_exit(n):
        if L.get('exit'):
            X = [L['exit'][q] * PT for q in B]
            return n.kind == 'top' and n.a - HALF <= X[1] and n.z + HALF >= X[0] and X[2] - 40 <= n.y <= X[3]
        return n.kind == 'top' and n.z >= L['lengthKL'] * PT - 200 and n.y >= L.get('clearMinY', -2) * PT - 40

    w, dist, adj, opened = solve(False)
    if not dist: rep.err('P01', f'nothing to stand on at the start x {start["x"]}, y {start["y"]}'); return rep, info
    exits = [n for n in dist if at_exit(n)]
    if not exits:
        far = max(dist, key=lambda n: (n.y if L.get('type') == 'climb' else n.z))
        rep.err('P02', f'exit cannot be reached on budget; the furthest surface reached is {far.name}')
        shut = [b.name + ' opensBy ' + b.gate[1] for b in gates if id(b.e) not in opened and b.gate[0] == 'opens' and not b.e.get('hidden')]
        if shut: rep.err('P02', 'gates that never open: ' + ', '.join(shut[:6]))
    info['surfaces'] = len(w.nodes); info['reached'] = len(dist)

    # the main path should ask less than the table (shared.md 1.2, "What a level may ask")
    if exits:
        _, de, _, _ = solve(False, A=EASY(A))
        if not any(at_exit(n) for n in de):
            far = [n for n in dist if n not in de and not any(n.name == m.name for m in de) and n.kind == 'top']
            rep.warn('P04', 'the way to the exit asks more than the main-path limits (gap 300, step 300; dash 620; Flutter 400; Rise 500); first hard surface: ' + (min(far, key=lambda n: dist[n][0]).name if far else '?'))

    # the boss or mid-boss holds the exit
    bosses = [e for e in ents if table[e['k']]['cls'] == 'boss']
    if exits and not (legacy and not bosses):
        if not bosses: rep.err('B01', 'no boss or mid-boss entity: every level ends with one')
        else:
            _, d2, _, _ = solve(True, hold=lambda b: bossish(b.gate[1]))
            if any(at_exit(n) for n in d2): rep.err('B01', f'the exit can be reached with {bosses[0].get("id", bosses[0]["k"])} alive: gate it (opensBy "kill:<boss id>")')

    # softlocks: everything you can fall into must lead on, or be a pit
    wl, dl, _, ol = solve(True)
    if exits:
        wb = World(boxes, other, moves_at, pit, ol)
        good = {}
        rev = defaultdict(set); every = {}
        todo = [n for n in wb.nodes if any(n.name == m.name for m in dl)]
        while todo:
            n = todo.pop()
            if n in every: continue
            every[n] = True
            for m, *_ in edges(wb, n, A, False): rev[m].add(n); todo.append(m)
        ok = {n for n in every if at_exit(n)}; q = list(ok)
        while q:
            for m in rev[q.pop()]:
                if m not in ok: ok.add(m); q.append(m)
        for n in every:
            if n not in ok and n.kind == 'top' and n.z - n.a > 1: rep.err('S01', f'softlock: the pair can get onto {n.name} and cannot get on to the exit from there (no pit either)')
    # consumables behind a gate have to come back
    lights = sorted((e for e in ents if e['k'] == 'nl'), key=lambda e: e['idx'])
    for b in gates:
        c = b.gate[1]
        if c.startswith('carry:') and not any((e.get('what') == c[6:] or (c == 'carry:cube' and e.get('cube'))) and num(e.get('respawnS')) for e in ents):
            rep.err('S02', f'{b.name} needs {c}: no source of it with respawnS, so wasting it is a softlock')
        if c.startswith('gun:') and not any(e.get('gun') == c[4:] and num(e.get('respawnS')) for e in ents): rep.err('S02', f'{b.name} needs {c}: no pickup or sleeper of that gun with respawnS in the level')
    for e in ents:
        if e['k'] == 'pegWall' and not any(q.get('gun') == e['gun'] and q is not e and num(q.get('respawnS')) for q in ents): rep.err('S02', f'pegWall {e.get("id", "")} needs the {e["gun"]} gun: no pickup of it with respawnS (a player may walk past the gun)')

    # items
    for e in ents:
        if e.get('hidden') and e['k'] != 'ribbon': continue
        if e['k'] in ('cog', 'ribbon', 'nl', 'pickup'):
            if reachable_item(e, dist, w): continue
            need = e.get('needs')
            if e['k'] == 'ribbon' and need: continue
            (rep.warn if e['k'] == 'cog' else rep.err)('P03', f'{e["k"]} {e.get("id", "")} at x {centre(e)[0] / PT:.1f}, y {centre(e)[1] / PT:.1f} looks out of reach')
    rib = [e for e in ents if e['k'] == 'ribbon']
    given = len([a for a in L.get('awards', []) if not any(e['id'] == a['id'] for e in rib)])
    if len(rib) + given != 3: (rep.warn if legacy or lvl % 3 == 0 else rep.err)('R01', f'{len(rib) + given} ribbons, the design has 3 per level (boss ribbons for "no bells lost" and "Expert" are awarded, not placed)')
    for e in rib:
        if e.get('needs') and e['needs'] not in ALL_LATER: rep.err('R01', f'ribbon {e["id"]}: unknown needs "{e["needs"]}"')
        if e.get('needs') and e['needs'] in ALL_LATER and e['needs'] not in base and e['needs'] != 'breakaway' and not e['needs'].startswith('gun:') and reachable_item(e, dl, wl): rep.warn('R02', f'ribbon {e["id"]} needs {e["needs"]} but looks reachable without it')

    # spawn safety: start and every night-light
    spots = [('start', start['x'], start['y'])] + [(f'night-light {e["idx"]}', e['x'], e['y0']) for e in lights]
    for name, x, y in spots:
        X, Y = x * PT, y * PT
        g = w.standing(X, Y, 2)
        if not g or abs(g.y - Y) > 20: rep.err('C01', f'{name}: no ground under the pair at x {x}, y {y}')
        elif not (g.a - 1 <= X <= g.z + 1): rep.err('C01', f'{name}: the pair would appear inside a wall or half over an edge at x {x}')
        if g and g.b.e['k'] in ('mover', 'crumble', 'raft', 'launcher', 'spinner'): rep.err('C01', f'{name}: stands on a {g.b.e["k"]}, which may not be there on a restart')
        for e in ents:
            cls = table[e['k']]['cls']
            if cls == 'hazard' and e['k'] != 'riser':
                b = [e.get(q) for q in B]
                if e['k'] == 'rollLid': b = [e['spanX0'], e['spanX0'] + 9.7, e['baseY'], e['baseY'] + 2.2]
                if all(num(v) for v in b) and b[0] - 1.6 < x < b[1] + 1.6 and b[2] - .5 < y + 1.35 and b[3] + .5 > y and not e.get('hidden') and e['k'] != 'dune': rep.err('C02', f'{name}: {e["k"]} {e.get("id", "")} can hit the pair within 300 pt of the restart spot')
            if cls == 'enemy' and not e.get('room') and not e.get('wave') and not e.get('burp') and e['k'] != 'moth' and not e.get('hidden'):
                ex, ey = e.get('x', 1e9), e.get('y', y)
                if abs(ex - x) < 3.2 and abs(ey - y) < 3: rep.err('C02', f'{name}: enemy {e["k"]} {e.get("id", "")} is {abs(ex - x):.1f} KL away (min 3.2 = 600 pt)')
            if cls == 'room' and e['x0'] - .5 < x < e['x0'] + 4.7 and abs(e['y0'] - y) < 2: rep.err('C02', f'{name}: lies in the doorway of room {e.get("id", "")}, which locks on restart')
            if cls == 'boss' and not e.get('dormant') and e.get('x0') is not None and e['x0'] - 5 < x < e.get('x1', e['x0']) + 5 and abs(e['y0'] - y) < 3: rep.err('C02', f'{name}: inside the reach of {e.get("id", e["k"])} (move the light, or dormant:true with a wake box)')
        if g and exits and name != 'start' and not any(g.name == n.name for n in dist): rep.err('C01', f'{name}: stands on a surface the main path does not reach')

    # checkpoints 45 to 75 s apart
    if lvl % 3 == 0: 
        if lights and L.get('type') == 'boss' and any(s.get('beat') == 'fight' and any(s['x0'] < e['x'] < s['x1'] for e in lights) for s in secs): rep.err('T01', 'no night-light inside a Regular boss fight')
    elif exits:
        meas = (L.get('timing') or {}).get('checkpointS')
        def when(x, y):
            g = w.standing(x * PT, y * PT, 60)
            g = next((n for n in dist if g and n.name == g.name), None)
            return None if g is None else dist[g][0] + abs(x * PT - dist[g][1]) / RUN
        fight = [s for s in secs if s.get('beat') == 'fight']
        ends = [('start', start['x'], start['y'])] + [(f'light {e["idx"]}', e['x'], e['y0']) for e in lights]
        ts = [when(x, y) for _, x, y in ends]
        boss = bosses[0] if bosses else None
        bx, by = ((boss.get('x0', boss.get('x')), boss.get('y0', 0)) if boss and num(boss.get('x0', boss.get('x'))) else (L['lengthKL'], L.get('clearMinY', 0)))
        ts.append(when(min(bx - .5, L['lengthKL']), by) if boss else dist[min(exits, key=lambda n: dist[n][0])][0]); ends.append(('the boss' if boss else 'the exit', bx, by))
        climb = L.get('type') == 'climb'
        def dwell(a, b):
            """Time the travel does not show: rooms 18 s net (measured on Level 1), heavies, declared dwellS."""
            t = 0; lo, hi = sorted((a[2], b[2])) if climb else sorted((a[1], b[1]))
            inside = lambda e: lo - .01 <= (e.get('y0', e.get('y', 0)) if climb else (e.get('x0', e.get('x', 0)))) < hi
            for e in ents:
                if table[e['k']]['cls'] == 'room' and inside(e): t += e.get('dwellS', 18)
                if table[e['k']]['cls'] == 'enemy' and not e.get('room') and e.get('hp', table[e['k']].get('hp', 0)) >= 100 and inside(e): t += e.get('hp', 300) / 28
            for s in secs:
                s0, s1 = (s['y0'], s['y1']) if climb else (s['x0'], s['x1'])
                if s.get('dwellS') and s.get('beat') != 'fight' and s1 > s0: t += s['dwellS'] * max(0, min(hi, s1) - max(lo, s0)) / (s1 - s0)
            return t
        rows = []
        for i in range(1, len(ends)):
            if ts[i] is None or ts[i - 1] is None: continue
            if meas and i - 1 < len(meas): est, src = meas[i - 1] - (meas[i - 2] if i > 1 else 0), 'measured'
            else:
                go = ts[i] - ts[i - 1]
                if climb: go = max(go, (ends[i][2] - ends[i - 1][2]) * PT / 130)      # design-v3: steady climbing averages 130 pt/s
                est, src = go + dwell(ends[i - 1], ends[i]), 'estimate'
            rows.append((ends[i - 1][0], ends[i][0], round(est, 1), src))
            if i == 1 and est < 45: continue                     # the first light may come early (it teaches)
            last = i == len(ends) - 1
            m = f'{ends[i - 1][0]} to {ends[i][0]}: {est:.0f} s of play ({src}), must be 45 to 75'
            lo, hi = (45, 75) if src == 'measured' else (40, 80)
            if est > hi or (est < lo and not last): rep.err('T01', m)
            elif (est > 75 or est < 45) and not last: rep.warn('T01', m)
        info['checkpoints'] = rows
        if not lights: rep.err('T01', 'no night-lights')
        if lights and ts[-1] is not None and exits: info['clearS'] = round(sum(r[2] for r in rows), 0)

    if not legacy: design_checks(L, rep, table, lvl, secs, bosses, ents, lights)
    # honesty: what this tool did not prove
    seen = sorted({e['k'] for e in ents if table[e['k']].get('timed') or table[e['k']]['cls'] in ('mover', 'launcher', 'lift', 'zip', 'pegs') or table[e['k']].get('transient') or e['k'] in ('force', 'dark', 'liquid')})
    if seen: rep.warn('V01', 'needs route proof (timing not modelled): ' + ', '.join(seen))
    if any(not e.get('hidden') and table[e['k']]['cls'] == 'boss' for e in ents): rep.warn('V01', 'needs route proof: the fight itself')
    return rep, info

def design_checks(L, rep, table, lvl, secs, bosses, ents, lights):
    act = (lvl + 2) // 3; typ = L['type']
    beats = [s['beat'] for s in secs]
    for b in ('introduce', 'develop', 'twist', 'finale') if typ != 'boss' else (): 
        if b not in beats: rep.err('D01', f'no "{b}" section: the script has four steps of play')
    if 'fight' not in beats: rep.err('D01', 'no "fight" section')
    h = L['hush'].get('mode')
    if h not in ('off', 'dress', 'rise'): rep.err('D02', f'hush.mode "{h}" unknown (off, dress, rise)')
    if h == 'rise' and lvl not in (2, 8): rep.err('D02', 'the Hush rises only in Levels 2 and 8')
    if h == 'rise' and L['hush'].get('speedPtS') != 70: rep.err('D02', 'the rising Hush is 70 pt a second')
    if L['camera'].get('mode') not in ('stage', 'climb', 'fixed'): rep.err('D03', 'camera.mode must be stage, climb or fixed')
    if L['camera'].get('mode') == 'climb' and not 1500 <= (L['camera'].get('x1', 0) - L['camera'].get('x0', 0)) * PT <= 1925: rep.err('D03', 'a Climb shaft is 1500 to 1920 pt wide (camera.x0..x1, 8.1 to 10.37 KL)')
    if typ != 'boss':
        g = L.get('gun') or {}
        if not g.get('id') or not num(g.get('atS')): rep.err('D04', 'gun.id and gun.atS are required in a Stage or Climb')
        elif typ == 'stage' and not 40 <= g['atS'] <= 62: rep.warn('D04', f'the gun arrives at {g["atS"]} s, the design says 45 s (60 in Level 1)')
        if g.get('id') and not any(table[e['k']].get('gun') for e in ents): rep.err('D04', 'no gun pickup entity')
        rooms = [e for e in ents if table[e['k']]['cls'] == 'room']; want = 4 if typ == 'climb' else 2 if lvl == 1 else 3
        if len(rooms) != want: rep.err('D05', f'{len(rooms)} lock-rooms or landing arenas, the design has {want}')
        for r in rooms:
            if not (2 if typ == 'climb' else 3) <= len(r['waves']) <= 3: rep.err('D05', f'room {r.get("id")}: {len(r["waves"])} waves')
        foes = [e for e in ents if table[e['k']]['cls'] == 'enemy']; n = len(foes) ; lo, hi = (50, 60) if typ == 'stage' else (40, 55)
        if not lo - 5 <= n <= hi + 8: rep.warn('D06', f'{n} enemies, the design has {lo} to {hi} kills')
        if typ == 'stage':
            xs = sorted([e.get('x0', e.get('x', 0)) for e in ents if table[e['k']]['cls'] in ('enemy', 'hazard', 'boss') and not e.get('room')] + [v for r in rooms for v in (r['x0'], r['x1'])] + [L['start']['x']])
            lull = [(s['x0'], s['x1']) for s in secs if s['beat'] == 'lull']
            for a, b in zip(xs, xs[1:]):
                if (b - a) * PT / RUN > 12 and not any(l0 - 1 <= b and l1 + 1 >= a for l0, l1 in lull) and not any(r['x0'] <= a < r['x1'] for r in rooms): rep.warn('D06', f'no threat for {(b - a) * PT / RUN:.0f} s between x {a:.0f} and {b:.0f} (12 s at most outside a lull)')
            things = sorted(v for e in ents if e['k'] not in ('floor', 'cog', 'fx', 'hintSpot', 'cameo', 'dark', 'force') and num(e.get('x0')) for v in (e['x0'], e['x1']))
            for a, b in zip(things, things[1:]):
                if (b - a) * PT > 3840: rep.warn('D07', f'flat stretch of {(b - a) * PT / 1920:.1f} screens from x {a:.0f} (2 at most)')
    B_ = L.get('boss')
    if not B_: rep.err('B02', 'boss block missing'); return
    hp = B_.get('hp')
    if hp != BOSS_HP[lvl]: rep.err('B02', f'boss.hp {hp}, design-v3 says {BOSS_HP[lvl]}')
    ph = B_.get('phases') or []
    shares = [p.get('share') for p in ph]; want = SPLIT.get(lvl, [50, 50])
    if shares != want: rep.err('B02', f'phase shares {shares}, design-v3 says {want}')
    for p in ph:
        at = p.get('attacks') or []
        if not at: rep.err('B03', f'phase {p.get("id")}: no attacks'); continue
        for a in at:
            for q in ('id', 'weight', 'tellS', 'activeS', 'recoverS', 'threats', 'dashable', 'answer'):
                if q not in a: rep.err('B03', f'{p.get("id")}.{a.get("id")}: field "{q}" missing')
            if num(a.get('tellS')) and a['tellS'] < ACT_TELL[act]: rep.err('B04', f'{p.get("id")}.{a["id"]}: tell {a["tellS"]} s, act {act} needs {ACT_TELL[act]}')
            if num(a.get('threats')) and a['threats'] > ACT_THREATS[act]: rep.err('B04', f'{p.get("id")}.{a["id"]}: {a["threats"]} threats at once, at most {ACT_THREATS[act]}')
            for h in a.get('hits', []):
                if not (num(h.get('t0')) and num(h.get('t1')) and h['t1'] > h['t0']) or ('force' not in h and not all(num(h.get(q)) for q in B)) or ('x0' in h and (h['x0'] >= h['x1'] or h['y0'] >= h['y1'])): rep.err('B06', f'{p.get("id")}.{a["id"]}: a hit box needs t0 < t1 and a box that is not inside out: {h}')
            if 'hits' in a and (a.get('hitsDraft') or not a['hits']): rep.warn('B07', f'{p.get("id")}.{a["id"]}: where it hurts is not final (the boss package finishes "hits" and removes hitsDraft)')
        if not any(a.get('dashable') is False for a in at): rep.err('B04', f'phase {p.get("id")}: every attack can be dashed through, one must not')
        if len(at) < 2: rep.err('B03', f'phase {p.get("id")}: one attack cannot avoid three in a row')
        if not any(num(a.get('recoverS')) and 1 <= a['recoverS'] <= 1.5 for a in at): rep.err('B04', f'phase {p.get("id")}: no 1 to 1.5 s recovery with the coral spot open')
    for q in ('weak', 'resist', 'freed', 'arena'): 
        if q not in B_: rep.err('B02', f'boss.{q} missing')
    f = B_.get('freed') or {}
    for q in ('gag', 'leaves'):
        if q not in f: rep.err('B05', f'boss.freed.{q} missing (what the freed boss does, and the thing it leaves that opens the exit)')
    if typ == 'boss' and not any(table[e['k']].get('carry') for e in ents): rep.err('B05', f'no act carryable in the arena (act {act}: {ACT_CARRY[act]}, a new one 12 s after use)')

def main(argv):
    flags = [a for a in argv if a.startswith('--')]; files = [a for a in argv if not a.startswith('--')]
    here = os.path.dirname(os.path.abspath(__file__)); mp = os.path.join(here, 'moves.json')
    if '--moves' in argv: mp = files.pop()
    if not files: print(__doc__); return 2
    bad = 0
    for f in files:
        try:
            with open(f) as fh: L = json.load(fh)
        except (OSError, ValueError) as ex: print(f'{f}: {ex}'); bad = 2; continue
        legacy = '--legacy' in flags
        if legacy and L.get('entities') and 'spec' in L['entities'][0]:      # blueprint dump
            L = dict(L.get('fields') or {}, _level=L['level'], type={2: 'climb'}.get(L['level'] % 3, 'stage'), entities=[dict(e['spec'], k=e['kind'], **({'id': e['id']} if e.get('id') else {})) for e in L['entities']])
        rep, info = run_checks(L, legacy, mp)
        if '--json' in flags: print(json.dumps({'file': f, 'rows': rep.rows, 'info': info}))
        else:
            print(f'{f}: {rep.n("ERROR")} errors, {rep.n("WARN")} warnings' + (' (legacy: header and design checks skipped)' if legacy else ''))
            for r in sorted(rep.rows): print('  %-5s %s  %s' % r)
            for k_, v in info.items(): print(f'  info  {k_}: {v}')
        bad = bad or (1 if rep.n('ERROR') else 0)
    return bad

if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
