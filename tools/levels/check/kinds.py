"""Kind registry the checker reads. One line per kind; level teams add theirs here (an unknown kind is an error).
cls:  solid | oneway | mover (solid, or oneway=True, that follows `path`) | lift (volume that carries up) | launcher (solid that throws the pair up)
      rope | pegs (gun-made footholds) | zip | hazard | enemy | item | light | room | boss | deco | logic
req:  spec fields that must be present (x0..y1 boxes are checked by `box`)
"""
B = ('x0', 'x1', 'y0', 'y1')
P = ('x', 'y')
def k(cls, req=B, **o): return dict(cls=cls, req=req, **o)

KINDS = {
    # Level 1 export (names of ButtonBobbin/Core/Kinds.swift)
    'floor': k('solid'), 'ledge': k('solid'), 'wall': k('solid'), 'roomWall': k('solid', gate=True),
    'seesaw': k('solid', req=B + ('mate',)), 'teacup': k('solid'), 'teabed': k('solid'), 'raft': k('solid', transient=True),
    'bowl': k('solid', coral=True), 'tin': k('solid', coral=True), 'shaker': k('solid', coral=True, gun=True),
    'swingCup': k('oneway', req=('cx', 'y1', 'phase'), box='swing'),
    'cog': k('item', P), 'ribbon': k('item', P + ('id',)), 'nl': k('light', ('x', 'idx') + B), 'box': k('item', carry=True),
    'dbun': k('enemy', ('x',), hp=12), 'dbunBig': k('enemy', ('x',), hp=300), 'moth': k('enemy', ('trig',), hp=8, air=True),
    'pour': k('hazard', timed=True), 'rollLid': k('hazard', ('spanX0', 'baseY'), box='lid', timed=True), 'flour': k('hazard', P + ('restY',), timed=True, box='none'),
    'dune': k('hazard', timed=True), 'sack': k('boss', hp=750), 'lockRoom': k('room', B + ('waves',)),
    'fx': k('deco'), 'hintSpot': k('logic', B + ('hintId', 'hintKey')), 'sleeper': k('logic', refill=True), 'sackFar': k('deco'),

    # Shared kinds for Levels 2 to 15 (shared.md section 3). Names are the contract; each level's own kinds go below these.
    'pad': k('oneway'), 'crust': k('solid', gate=True), 'page': k('solid', gate=True), 'door': k('solid', gate=True),
    'mover': k('mover', B + ('path', 'periodS')), 'crumble': k('solid', transient=True, req=B + ('holdS', 'respawnS')),
    'spinner': k('solid', req=B + ('beltPtS',)), 'sinkKey': k('solid'), 'launcher': k('launcher', B + ('launchPt',)),
    'lift': k('lift', B), 'rope': k('rope', ('x', 'y0', 'y1')), 'zip': k('zip', ('x0', 'y0', 'x1', 'y1'), noorder=True), 'tightrope': k('oneway', needs='swap'),
    'pegWall': k('pegs', B + ('gun',)), 'cloth': k('solid', cloth=True),
    'force': k('logic', B + ('pxPtS', 'pyPtS')), 'liquid': k('logic', B + ('mode',)), 'dark': k('logic'), 'gravity': k('logic', B + ('mult',)),
    'riser': k('hazard', B + ('speedPtS', 'toY'), timed=True), 'spikes': k('hazard'), 'sweep': k('hazard', B + ('tellS', 'activeS', 'everyS'), timed=True),
    'dropper': k('hazard', B + ('tellS', 'everyS'), timed=True), 'ring': k('hazard', P + ('speedPtS',), timed=True, box='none'), 'roller': k('hazard', B + ('speedPtS',), timed=True),
    'pickup': k('solid', coral=True, gun=True, req=B + ('gun',)), 'carry': k('item', B + ('what',), carry=True), 'spawner': k('logic', B + ('what', 'respawnS'), carry=True),
    'switch': k('logic', B), 'trigger': k('logic', B + ('event',)), 'cameo': k('deco', B + ('who',)), 'arena': k('room', B + ('waves',)),
    'usher': k('enemy', P, hp=8, air=True), 'soldier': k('enemy', ('x',), hp=24), 'silverfish': k('enemy', ('x',), hp=12), 'croc': k('enemy', ('x',), hp=40),
    'heavy': k('enemy', ('x',), hp=300), 'champion': k('enemy', ('x',), hp=300), 'sniper': k('enemy', P, hp=16, air=True),
    'midboss': k('boss', B + ('boss',)), 'boss': k('boss', B + ('boss',)), 'bossWall': k('solid', gate=True),
}

# Blueprint/browser kinds, only so old exports can be read (--legacy).
LEGACY = {
    'moth': k('enemy', (), hp=8, air=True),
    'plate': k('oneway'), 'crack': k('oneway', transient=True), 'rack': k('solid'), 'burnt': k('solid', gate=True), 'sponge': k('solid'), 'bubble': k('lift'), 'bridge': k('solid'),
    'fork': k('hazard', (), timed=True), 'drip': k('hazard', (), timed=True), 'suds': k('hazard', (), timed=True), 'tap': k('logic', ()), 'fling': k('logic', ()), 'jet': k('logic', ()),
    'ladle': k('boss', (), hp=750), 'ladlebg': k('deco', ()), 'glass': k('logic', ()), 'chalk': k('logic', ()), 'peg': k('logic', ()),
    'jar': k('solid', gun=True), 'hazard': k('hazard'), 'target': k('logic'), 'l2bun': k('enemy', ('x',), hp=12), 'ubolt': k('logic', (), noorder=True),
    'pincushion': k('boss', (), hp=800), 'dressform': k('boss', (), hp=850), 'actboss': k('boss', (), hp=2600), 'bossatk': k('logic', ()),
    'usher': k('enemy', (), hp=8, air=True),
}

# Act III (Levels 7 to 9), act3.md
KINDS.update({
    'quack': k('mover', B + ('path', 'periodS')),            # Admiral Quack's back: a mover the pair drives; periodS = there and back at 260 pt/s
    'wick': k('logic', B), 'drip': k('hazard', B + ('tellS', 'activeS', 'everyS'), timed=True),     # relights the match; a drop that only douses it
    'hammer': k('logic', B + ('everyS', 'speedPtS')),        # Water Hammer bulge: sinks every sinkKey it passes by 40 pt, never hurts
    'drumRib': k('mover', B + ('path', 'periodS')),          # the Mangle's paddles: stay level, step 45 degrees
})

# Moves the pair owns when a level STARTS plus those the level teaches. Order is cumulative.
UNLOCK = {1: ['pounce', 'mantle'], 2: ['swap', 'dash', 'tailspin', 'flutter', 'rise', 'kick', 'sponge', 'gun:crossbow'], 3: [], 4: ['zip', 'heavy', 'gun:pin'],
          5: ['scramble', 'rope', 'carrier', 'gun:thread'], 6: [], 7: ['gun:soap'], 8: ['gun:match'], 9: [], 10: ['gun:glass'],
          11: ['toss', 'gun:cork', 'gun:firefly'], 12: [], 13: ['wind', 'gun:hatpin'], 14: ['gun:spring'], 15: []}
ALL_LATER = {m for v in UNLOCK.values() for m in v} | {'breakaway', 'solo'}
def moves_for(level): return [m for n in range(1, level + 1) for m in UNLOCK.get(n, [])] + (['gun:pepper'] if level >= 1 else [])

TYPES = {1: 'stage', 2: 'climb', 0: 'boss'}
ACT_TELL = {1: .8, 2: .8, 3: .65, 4: .5, 5: .5}
ACT_THREATS = {1: 3, 2: 3, 3: 4, 4: 5, 5: 5}
BOSS_HP = {1: 750, 2: 750, 3: 2400, 4: 800, 5: 850, 6: 2600, 7: 850, 8: 900, 9: 3100, 10: 950, 11: 1000, 12: 3400, 13: 1000, 14: 1150, 15: 4500}
ACT_CARRY = {1: 'cube', 2: 'thimble', 3: 'sponge', 4: 'block', 5: 'cork'}
SPLIT = {3: [35, 35, 30], 6: [35, 35, 30], 9: [35, 35, 30], 12: [35, 35, 30], 15: [28, 28, 26, 18]}

# ---- Act II (levels 4 to 6), added by the Act II author. Behaviour: ../act2.md
KINDS.update({
    'sag': k('solid'),                                                       # fabric hill: cloth top that gives 30 pt under the pair, no grip face
    'hedgehog': k('enemy', ('x',), hp=24),                                   # Pin Hedgehog, quills up on the beat
    'tape': k('mover', B + ('path', 'periodS')),                             # tape-measure tongue: waits, runs home once the pair boards, goes back out 3 s after they leave
    'buttonPool': k('logic', B + ('runMult', 'depthPt', 'slidePtS')),        # waist-deep buttons over a solid floor
    'pinRain': k('oneway', req=B + ('order', 'tellS')),                      # a pin that falls, sticks and stays as a stand
    'steamVent': k('hazard', B + ('tellS', 'activeS', 'everyS'), timed=True),
    'feed': k('oneway', req=B + ('stepPt', 'beats')),                        # feed-dog fabric, moves in steps on the beat
    'needle': k('hazard', B + ('tellS', 'activeS', 'everyS'), timed=True), 'stitcher': k('hazard', B + ('tellS', 'activeS', 'everyS'), timed=True),
    'latchCase': k('solid'),                                                 # sealed prop that only a later gun opens (bobbin case, lamp)
    'cutPiece': k('solid', transient=True, req=B + ('group', 'respawnS')),   # piece of the paper floor
    'strip': k('solid', transient=True, req=B + ('group', 'respawnS')),      # pinned fabric strip, L6 phase 3
})

# ---- Act 5 kinds (Levels 13 to 15), see act5.md. Append only.
KINDS.update({
    'flashPad': k('oneway'),                                                  # always solid; drawn fully only in lightning, outline always faint
    'billow': k('mover', B + ('path', 'periodS')),                            # dust-sheet hill whose top breathes
    'horse': k('mover', B + ('path', 'periodS')), 'puddle': k('logic', B), 'sheetBun': k('enemy', ('x',), hp=24),
    'tickGear': k('mover', B + ('path', 'beats')),                            # moves one notch on the tick, dead still between ticks
    'chimeHammer': k('solid', coral=True), 'relic': k('item', P), 'beetle': k('enemy', ('x',), hp=40),
    'teeth': k('hazard', B + ('beats', 'off', 'tellS'), timed=True), 'rewindPad': k('oneway', transient=True), 'coralTarget': k('logic', P),
    'webPatch': k('hazard', timed=True),                                        # the Count's floor webs: appear in play, burn away
    'webStrand': k('oneway', transient=True), 'webDisc': k('oneway', transient=True), 'minuteHand': k('mover', B + ('path', 'beats')), 'friend': k('logic', B + ('who',)),
})
