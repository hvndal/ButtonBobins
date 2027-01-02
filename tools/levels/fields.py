"""Every field the shipped level files may use (docs/production/acts/SCHEMA.md). tools/levels/normalise.py and the checker refuse others.
A number or a switch that only one kind reads does not need a name here: it goes into that entity's (or attack's) "n"."""

NOTES = 'note why how what rule text'.split()          # for people; the game never reads them

HEADER = '''schema level id type act titleKey bpm music musicWanted lengthKL pitY pitRules start exit camera hush gun pocketPick moves
 sections timing difficulty awards cards lightning light drum tick friends timeline setPieces ending enemyDefs boss entities'''.split()
START = 'x y facing leader'.split()
EXIT = 'x0 x1 y0 y1 gatedBy card'.split()
CAMERA = 'mode x0 x1 screens zones'.split()
SCREEN = 'id phase x0 y0 y1 zoom feetAt'.split()        # always 10.37 x 5.83 KL, more with zoom under 1; y1: follows the pair up to there
ZONE = 'id x0 x1 y0 y1 bottom followY leadPt headroom holdS orbit n'.split()
PIT = 'x0 x1 phase yKL mode putBack safeS'.split()
SECTION = 'id beat x0 x1 y0 y1 dwellS moves gravity carryHeavy'.split()
AWARD = 'id rule'.split()
CARD = 'id kind s textKey art'.split()                 # kind: story (any press after a moment ends it) or capture (it runs its time)
TIMELINE = 'id at atX on event s do steps'.split()

ENTITY = '''k id x y x0 x1 y0 y1 n hidden wall surf skin art fill dress oneWay solid
 opensBy appearsBy inPhase needs reveals ribbon popId mate respawnS hp room wave waves side trig trigAxis band minGapS dwellS keepCleared
 spawnFrom shadowS idx hintId hintKey gun small coral who beat at atS boss dormant wake pool bodies stands stations
 path periodS beats off phase group set waitS restS oneWayS trigger rideable
 tellS activeS everyS dashable answer damage harm constant maxLive max speedPtS toY fallPtS fallS firstAtS gapBeats dropBeats order landsOn
 beltPtS runOnS stepPt dir sagPt launchPt holdS swingS anchor both pluck leader line lane lanes marks
 runMult depthPt slidePtS slideS mode pxPtS pyPtS byAttack plug plugBy
 nap eyesOnly hover facing asleep role aimS attack yMin landing onString state fold heavy needsGun needsBreakaway breakaway hitsEnemies
 cutIn turnsS event diaKL'''.split()

BOSS = '''id entity main scale hp weak resist nameKey cardKey arena freed phases contact coral finish stagger resistGag twinAnger onlyInLight inDark
 lightSources tempo songs shuffle shuffleNote bow camp retry weakEffect'''.split()
ARENA = 'x0 x1 y0 y1 floorY perPhase'.split()
PHASE = '''id share name nameKey beat goal turn floor change changeS finish finishHintKey finishHintAfterS finishCuts target shield ruleBreak
 turnEveryS closes attacks'''.split()
ATTACK = 'id weight tellS tellBeats activeS recoverS threats dashable answer tellLook bells hits hitsDraft mirror n'.split()
HIT = 't0 t1 x0 x1 y0 y1 vx vy force aim floorOf shadowS grow to gapPt from_'.split()

RULES = ('noBells', 'expert')                            # and "event:<name>"
