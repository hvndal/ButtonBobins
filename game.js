/* Button & Bobbin browser playtest: engine (throwaway, not the shipping game).
 * Plain classic script. Gameplay numbers: window.BB_TUNING only. Player text: BB_t(key) only.
 * Level content and its kinds (bunny, moth, cup, bowl, tin, count): level1.js via BBENG.
 *
 * Per fixed step (dt = 1/60): inputs merge, edges, speed blend, jump starts (buffer, coyote,
 * wall-kick), flutter/pounce, jump gravity with cut and apex float, trapezoidal move,
 * collisions, entity steps, touches, checkpoints, clear.
 *
 * BB.state().ahead (KL, sorted by x, only within ahead.rangeKL or still under the player):
 *   gap     x = left edge of a missing floor, width = gap width, top = landing height (0)
 *   ledge   a platform, shelf or moving cup; top = its top surface
 *   wall    an upright solid (jar); top = its height; width = thickness
 *   hazard  a live hazard at its current x; top = its top
 *   target  something a thrown object can hit; top = its top
 *   pickup  a cog, ribbon or loose matchbox; top = its top
 */
(function () {
  'use strict';

  var TU = window.BB_TUNING;
  var FPS = TU.physics.fixedHz;
  var DT = 1 / FPS;
  // tuning.json counts every *Frames figure in 60 Hz reference frames (physics.frameRefHz), so a retune of the physics rate
  // never moves a time. rf() turns one into whole fixed steps at the live rate (the identity at 60 Hz).
  var FR = FPS / TU.physics.frameRefHz;
  function rf(n) { return Math.round(n * FR); }
  // The view is height-locked (design v3 size): physics.viewHeightKL tall, so the pair is 23 percent of the screen height on every
  // device, and as wide as the screen's aspect makes it (view.vw KL, set in resize()).
  var VIEW_H = TU.physics.viewHeightKL;
  // Design v3 movement (V2). tuning.json holds design v3 numbers in points (pt) of the 1920 x 1080 frame; the engine's working
  // unit stays the KL, and PT turns a pt figure into KL once, here (1 KL = v3.size.pairHeightPt / body.heightKL = 185.185 pt, so
  // the 5.832 KL view is the 1080 pt height and a pt number is used as written). Every time is whole fixed steps; every speed
  // step is a constant KL/s per step, so a number in tuning.json is exactly what the sim does. A_RATE: 0 to top speed in
  // fullSpeedS. D_RATE: top speed to 0 in stopS. T_RATE: full speed one way to full speed the other in turnS (0 is one
  // step: instant). T_AIR: the same in the air, airTurnS. R_RATE: letting go in the air, top to 0 in airReleaseDecelS.
  var PT = TU.body.heightKL / TU.v3.size.pairHeightPt;      // KL per pt
  var RUN = TU.run.speedPtS * PT;
  var STICK_R = TU.run.stickRadiusPt;
  var STICK = TU.run.runFromPt / STICK_R, STICK_REL = TU.run.runReleaseFromPt / STICK_R;   // plant below, run from here
  var ACCEL_F = Math.max(1, Math.round(TU.run.fullSpeedS * FPS));
  var DECEL_F = Math.max(1, Math.round(TU.run.stopS * FPS));
  var TURN_F = Math.max(1, Math.round(TU.run.turnS * FPS));
  var TURN_AIR_F = Math.max(1, Math.round(TU.run.airTurnS * FPS));
  var AIR_REL_F = Math.max(1, Math.round(TU.run.airReleaseDecelS * FPS));
  var AIR_CTRL = TU.run.airAccelRatio;
  var BOBBIN_MULT = TU.run.bobbinLeadMult;
  var A_RATE = RUN / ACCEL_F, D_RATE = RUN / DECEL_F, T_RATE = 2 * RUN / TURN_F, T_AIR = 2 * RUN / TURN_AIR_F, R_RATE = RUN / AIR_REL_F;
  var SKID_FRAC = TU.run.skidSpeedFrac;
  var G_RISE = TU.jump.gravityRisePtS2 * PT;
  var G_FALL = G_RISE * TU.jump.fallGravityMult;
  var MAX_FALL = TU.jump.fallCapPtS * PT, MAX_FALL_DOWN = TU.jump.fallCapHoldingDownPtS * PT;
  var V0 = TU.jump.launchPtS * PT;
  var FLOAT_VY = TU.jump.halfGravityUnderPtS * PT;
  var FLOAT_MULT = TU.jump.halfGravityMult;
  var CUT = TU.jump.cutFactor;
  var CUT_MIN = Math.round(TU.jump.cutMinHoldS * FPS);
  // Coyote and buffer: controller figures by default, the touch pair after a press from the touch layer (inputSrc).
  var COYOTE_C = Math.round(TU.jump.coyoteS.controller * FPS), COYOTE_T = Math.round(TU.jump.coyoteS.touch * FPS);
  var BUFFER_C = Math.round(TU.jump.bufferS.controller * FPS), BUFFER_T = Math.round(TU.jump.bufferS.touch * FPS);
  var inputSrc = 'controller';
  // Which device the chalk hints speak to (render only; the sim never reads it, and routes do not move it): 'none' until the first
  // real press, then 'touch' or 'controller'. Kept apart from inputSrc so COYOTE and BUFFER stay as they are.
  var hintSrc = 'none';
  function COYOTE() { return inputSrc === 'touch' ? COYOTE_T : COYOTE_C; }
  function BUFFER() { return inputSrc === 'touch' ? BUFFER_T : BUFFER_C; }
  var WK_AWAY = TU.jump.wallKick.awayKLs;
  var WK_LOCK = Math.round(TU.jump.wallKick.lockS * FPS);
  var WK_GRACE = TU.jump.wallKick.graceFramesPx / TU.physics.refPxPerKL;
  var WK_COYOTE = rf(TU.jump.wallKick.wallCoyoteFrames);
  var WK_MIN_H = TU.jump.wallKick.minWallKL;
  var FL_RISE = TU.flutter.riseKL;
  var FL_HOVER = Math.round(TU.flutter.hoverS * FPS);
  var FL_FALL = TU.flutter.hoverFallKLs;
  var FL_PER_AIRTIME = TU.flutter.perAirtime;
  var POUNCE_MIN = TU.pounce.minDownStick;
  var POUNCE_ANGLE = Math.tan(TU.pounce.maxAngleDeg * Math.PI / 180);
  var POUNCE_MIN_DROP = TU.pounce.coneMinDropKL;
  var POUNCE_HANG = rf(TU.pounce.hangFrames);
  var POUNCE_DROP = TU.pounce.dropKLs;
  var BOUNCE = TU.pounce.bounceKL;
  var BOUNCE_HELD = TU.pounce.bounceHeldKL;
  var THROW_V = TU.throw.forwardKLs;
  var THROW_RANGE = TU.throw.rangeKL;
  var CUBE_G = TU.combat.cube.flightGravityPtS2 * (TU.body.heightKL / TU.v3.size.pairHeightPt);   // KL/s2: a thrown cube arcs (PLAYTEST)
  var PICK_MULT = TU.throw.pickupBoxMult;
  var LOB_RAD = TU.throw.lobAngleDeg * Math.PI / 180;
  var SWAP_COOL = Math.round(TU.swap.cooldownS * FPS);
  // Headbutt and Purr (tuning.json headbutt, purr). Every number is in frames, KL or KL/s of the fixed step,
  // so the game-speed and extra-hit assists cannot change them.
  var HB = TU.headbutt, PU = TU.purr;
  // Special dash (design v3): dashPt in dashS whole steps, so the speed is derived from the distance and it covers exactly
  // dashPt; then followPtS easing to run speed over followEaseS (the follow phase, HB_REC steps); the first dodgeWindowS
  // ignore hits; cooldownS between starts.
  var HB_ACTIVE = Math.max(1, Math.round(HB.dashS * FPS));
  var HB_SPEED = HB.dashPt * PT / (HB_ACTIVE * DT);
  var HB_REC = Math.max(1, Math.round(HB.followEaseS * FPS));
  var HB_FOLLOW = HB.followPtS * PT;
  var HB_DODGE = Math.round(HB.dodgeWindowS * FPS);
  var HB_BONK_REC = Math.max(1, Math.round(HB.bonkRecoverS * FPS));
  var HB_REACH = HB.reachKL;
  var HB_PER_AIR = HB.perAirtime;   // Headbutts per airtime, like Flutter's perAirtime
  var HB_SMEAR = rf(HB.smearFrames);
  var HB_SHOVE_V = HB.shoveKLs;
  var HB_SHOVE_F = rf(HB.shoveFrames);
  var HB_REFUSE = rf(HB.refuseFrames);
  var HB_KICK = HB.kickKL;
  var HB_KICK_F = rf(HB.kickFrames);
  var HB_CRUMB_F = rf(HB.crumbFrames);
  // Hit-stop (design v3 Feel, tuning.json hitstop): the table in milliseconds, turned once into whole fixed steps. Everything that
  // freezes the game goes through freeze() below; the budget caps how often (minGapMs apart, perSecondMs in any second).
  var HS = TU.hitstop, HS_STEPS = {};
  for (var hsk in HS.ms) HS_STEPS[hsk] = Math.round(HS.ms[hsk] / 1000 * FPS);
  var HS_GAP = Math.round(HS.budget.minGapMs / 1000 * FPS), HS_CAP = Math.round(HS.budget.perSecondMs / 1000 * FPS);
  var HS_SHAKE = HS.victimShakePt;   // pt, render only
  var TOUCH_AUTO = TU.pounce.touchAuto;
  var POUNCE_STOP = HS_STEPS.pounce;   // the pounce's impact hold: the pair only (the world keeps moving), not a global freeze (PLAYTEST, see tuning.json hitstop.note)
  // The least number of steps from one Headbutt start to the next: the cooldown, never shorter than the dash plus its follow.
  var HB_GAP = Math.max(Math.round(HB.cooldownS * FPS), HB_ACTIVE + HB_REC);
  var PU_STEPS = PU.pips;
  var PU_DMG = PU.damagePerPip;
  var PU_HOLD = Math.round(PU.longPressS * FPS);
  var PU_DASH_F = Math.round(PU.dashDurationS * FPS);
  var PU_SPEED = RUN * PU.dashSpeedMult;
  var PU_EASE = Math.round(PU.dashEaseOutS * FPS);
  var PU_PUSH = PU.hushPushKL;
  var PU_AURA = rf(PU.auraFrames);
  var BELLS = TU.rider.bells, BELLS_ASSIST = TU.rider.assistBells;
  var HIT_GRACE = Math.round(TU.rider.hitGraceS * FPS);
  var BODY_H = TU.body.heightKL;
  var BODY_W = TU.body.widthKL;
  var DUCK_H = BODY_H * TU.body.duckHeightFrac;   // the pickup/trigger reach while ducking (design v3: ducking halves the height)
  // Design v3 Size: the collision box is 70 percent of the drawn width and 85 percent of the drawn height, anchored at the feet (the
  // top 15 percent comes off), and ducking halves that height. It is the HURT box: hit and hurt overlap tests only. Floors, walls,
  // platforms, the camera, the grapple and pickup reach keep BODY_W / BODY_H.
  var HURT_W = BODY_W * TU.body.hitWidthFrac, HURT_H = BODY_H * TU.body.hitHeightFrac;
  var HURT_DUCK_H = HURT_H * TU.body.duckHeightFrac;
  var inTouch = false, touchHurtOk = true;   // set around def.touch: a hit() from a contact the hurt box does not reach is ignored
  var CAM = TU.camera;
  var META = window.BB_LEVEL_META;
  var COG_RING = Math.round(TU.collect.cogRingS * FPS);
  var MAX_FRAME_S = TU.physics.maxFrameS;
  var RIBBONS = TU.collect.ribbonsPerLevel;
  var ITEM_HALF = TU.collect.itemHalfKL;
  var PIT_Y = TU.physics.pitRestartKL;
  var AHEAD_RANGE = TU.ahead.rangeKL;
  var CAPTION_FRAMES = Math.round(TU.ui.captionS * FPS);
  var HINT_FRAMES = Math.round(TU.ui.hintS * FPS);
  // Touch hint variant per desktop hint key (strings in localization; the touch wording is the touch layout's, no swipes).
  var TOUCH_HINT = { 'tutorial.keys_flick': 'tutorial.touch_throw', 'tutorial.keys_cube': 'tutorial.touch_cube', 'tutorial.keys_pounce': 'tutorial.touch_pounce' };
  // The event that ends a touch hint early (render only; the hint fades out over 0.25 s): a flick shot, the cube throw, the pounce bounce.
  var TOUCH_DONE = { flick: 'shot', cube: 'throw', pounce: 'bounce' };
  // A touch device before any press: a coarse pointer (phone or tablet), or ?touch=1 (the same switch as the touch layer).
  function touchPointer() {
    return (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || /[?&]touch=1/.test(location.search);
  }
  var TSTICK = TU.touch.stick;   // the touch stick's ring, dead zone and knob (px)
  var DEADZONE = TU.input.deadzone, DEADZONE_REL = TU.input.deadzoneRelease;
  // Both edges of the stick (the dead zone, the walk-to-run step) are Schmitt triggers: enter at the higher figure, leave
  // only below the lower one. A release figure above its entry figure would make the edge a no-op, so refuse to boot.
  if (!(DEADZONE_REL > 0 && DEADZONE_REL <= DEADZONE)) throw new Error('tuning input.deadzoneRelease must be in (0, input.deadzone]');
  if (!(STICK_REL > 0 && STICK_REL <= STICK)) throw new Error('tuning run.runReleaseFromPt must be in (0, run.runFromPt]');
  var LEASH = TU.hush.maxBehindKL, NL_PUSH = TU.hush.nightLightPushKL;
  var TURN_HOLD_F = Math.round(TU.camera.turnHoldS * FPS);
  var HUSH = TU.hush;
  var SPEEDS = TU.options.gameSpeeds;
  var EPS = 1e-6;
  var WK_CONTACT = TU.jump.wallKick.contactInsetKL;
  var CARRY_GAP = TU.throw.carryGapKL;
  var RESCOOP_F = Math.round(TU.throw.rescoopLockS * FPS);
  var SETDOWN_AHEAD = TU.throw.setDownAheadKL;
  var SETDOWN_MIN_F = Math.round(TU.throw.setDownMinCarryS * FPS);
  var GROUND_FRAC = CAM.groundFromBottomFrac;
  // A first-order ease with time constant tau reaches 95 percent after tau * ln(20).
  var EASE_LOG = Math.log(20);

  var M_LEFT = 1, M_RIGHT = 2, M_UP = 4, M_DOWN = 8, M_JUMP = 16, M_SPECIAL = 32;
  var M_THROW = 64, M_SWAP = 128, M_PAUSE = 256, M_PURR = 512, M_AIMLOCK = 1024;

  var SFX_CAPTION = {
    'kitten-jump': 'caption.sfx.jump', 'throw': 'caption.sfx.throw', 'pounce-land': 'caption.sfx.land',
    'swap-brothers': 'caption.sfx.swap', 'flutter-hover': 'caption.sfx.flutter', 'rider-hit': 'caption.sfx.rider_hit',
    'tumble-fall': 'caption.sfx.tumble', 'cog-pickup': 'caption.sfx.cog', 'night-light-checkpoint': 'caption.sfx.night_light',
    'respawn-night-light': 'caption.sfx.respawn', 'dust-bunny-wheeze': 'caption.sfx.bunny_wheeze',
    'moth-whirr-loop': 'caption.sfx.moth', 'colour-returns': 'caption.sfx.colour', 'lost-ribbon-found': 'caption.sfx.ribbon',
    'old-tock-chime': 'caption.clock', 'hush-wave-loop': 'caption.hush', 'ui-tap': 'caption.sfx.ui_tap',
    'menu-open': 'caption.sfx.menu_open', 'menu-back': 'caption.sfx.menu_back', 'bobbin-happy-chirp': 'caption.sfx.chirp',
    'button-triumph': 'caption.sfx.triumph', 'unlock-door': 'caption.sfx.door',
    'level-clear-jingle': 'caption.sfx.clear',
    'headbutt-dash': 'caption.sfx.headbutt', 'scissor-crunch': 'caption.sfx.smash', 'purr-meter-full': 'caption.sfx.purr_full',
    'purr-dash': 'caption.sfx.purr_dash', 'bobbin-bark': 'caption.sfx.refuse',
    'flick-shot': 'caption.sfx.flick', 'pepper-shot': 'caption.sfx.pepper', 'sneeze-cloud': 'caption.sfx.sneeze',
    'enemy-pop': 'caption.sfx.pop', 'gun-wake': 'caption.sfx.wake', 'cup-ring': 'caption.sfx.ring',
    'crossbow-shot': 'caption.sfx.crossbow', 'peg-lodge': 'caption.sfx.peg', 'jet-sweep': 'caption.sfx.jet', 'splash-bounce': 'caption.sfx.splash',
    'bubble-lift': 'caption.sfx.bubble', 'tile-crack': 'caption.sfx.tile', 'ladle-bell': 'caption.sfx.ladle', 'suds-fling': 'caption.sfx.fling', 'tap-open': 'caption.sfx.tap',
    'toast-mortar': 'caption.sfx.mortar', 'caramel-jam': 'caption.sfx.jam', 'cord-whip': 'caption.sfx.whip', 'burner-on': 'caption.sfx.burner',
    'egg-cup-spring': 'caption.sfx.eggcup', 'crumb-tray': 'caption.sfx.tray', 'toaster-ding': 'caption.sfx.ding',
    'boss-telegraph': 'caption.boss_warning', 'flour-drop': 'caption.sfx.flour', 'dune-rise': 'caption.sfx.dune', 'pour-drip': 'caption.sfx.drip'
  };

  // Level 2 sounds that have no recording yet play the nearest finished one (the event and the caption stay the new id).
  var SFX_FILE = { 'crossbow-shot': 'flick-shot', 'peg-lodge': 'pounce-land', 'jet-sweep': 'hush-wave-loop', 'splash-bounce': 'pounce-land',
    'bubble-lift': 'cup-ring', 'tile-crack': 'scissor-crunch', 'ladle-bell': 'old-tock-chime', 'suds-fling': 'throw', 'tap-open': 'boss-telegraph',
    'toast-mortar': 'throw', 'caramel-jam': 'scissor-crunch', 'cord-whip': 'headbutt-dash', 'burner-on': 'gun-wake', 'egg-cup-spring': 'cup-ring',
    'crumb-tray': 'scissor-crunch', 'toaster-ding': 'old-tock-chime',
    'flour-drop': 'pounce-land', 'dune-rise': 'sneeze-cloud', 'pour-drip': 'cup-ring' };
  // The files Level 1 plays (after SFX_FILE), fetched and decoded at boot; a sound not listed is fetched on first use.
  var PRELOAD_SFX = ['kitten-jump', 'flick-shot', 'pounce-land', 'cog-pickup', 'pepper-shot', 'ui-tap', 'menu-back', 'throw',
    'swap-brothers', 'flutter-hover', 'rider-hit', 'colour-returns', 'lost-ribbon-found', 'night-light-checkpoint',
    'respawn-night-light', 'enemy-pop', 'sneeze-cloud', 'headbutt-dash', 'bobbin-bark', 'scissor-crunch', 'purr-meter-full',
    'purr-dash', 'hush-wave-loop', 'bobbin-happy-chirp', 'old-tock-chime', 'button-triumph', 'dust-bunny-wheeze',
    'moth-whirr-loop', 'gun-wake', 'cup-ring', 'boss-telegraph', 'unlock-door', 'steps-wood-loop'];
  var RAPID_SFX = { 'kitten-jump': true, 'flick-shot': true, 'pepper-shot': true, 'pounce-land': true, 'cog-pickup': true, 'steps-wood-loop': true };
  var VOLUME_KEYS = ['music', 'sfx'];   // options with three states: 0 off, 1 low, 2 full (gains in tuning audio)
  var VOLUME_LABEL = ['settings.off', 'settings.volume_low', 'settings.volume_full'];
  var OPT_KEYS = ['music', 'sfx', 'gameSpeed', 'extraHit', 'autoAim', 'pauseHush', 'outlines', 'reduceFlashing', 'reduceShake',
    'captions', 'leftHanded', 'touchPounce', 'film'];
  var FILM_KEYS = ['off', 'soft', 'full'], FILM_LABEL = ['settings.off', 'settings.film_soft', 'settings.film_full'];
  var OPT_LABEL = { music: 'settings.music', sfx: 'settings.sfx', gameSpeed: 'settings.speed', extraHit: 'settings.extra_hit', autoAim: 'settings.auto_aim',
    pauseHush: 'settings.pause_hush', outlines: 'settings.outlines', reduceFlashing: 'settings.reduce_flash',
    reduceShake: 'settings.reduce_shake', captions: 'settings.sound_captions', leftHanded: 'settings.left_handed',
    touchPounce: 'settings.touch_pounce', film: 'settings.film' };

  function defaultOptions() {
    return { music: 2, sfx: 2, gameSpeed: SPEEDS[0], extraHit: false, autoAim: false, pauseHush: false, outlines: false,
      reduceFlashing: false, reduceShake: false, captions: false, leftHanded: false,
      touchPounce: TU.pounce.touchAuto.onByDefault, film: 'soft' };
  }
  var O = defaultOptions();

  var testMode = false;
  var live = true;
  var EVTS = [];       // BB.events: one array for the page's lifetime, cleared on start
  var TEXTLOG = [];    // BB.textLog: one array for the page's lifetime, cleared on test start
  var textSeen = {};
  var optOpen = false;       // the options overlay is up
  var optReturn = 'title';   // where its Back button returns: 'title', 'menu' or 'pause'
  var ui = 'title';          // the screen while no run exists (S is null): 'title', 'menu', 'levels' or 'help'
  var SV = null;             // the save store (save.js open()): localStorage in a real session, memory in test mode
  var urlUnlockAll = false;  // ?unlock=all: a session override that is never written to the save
  var unlockAll = false;     // the override in force now (test mode takes it from start() opts)
  var optsFromSave = false;  // O holds options read from the real save; a plain test-mode start puts the defaults back
  var shownScreen = null;    // the screen last shown, so focus moves only when the screen changes
  var lastOpts = {};
  // Fail open: if audio.js is missing or did not run, the game plays on without sound effects.
  var SND = window.BB_SND || { init: function () {}, play: function () {}, hold: function () {}, jingle: function () { return false; }, stopJingle: function () {},
    music: function () {}, levels: function () {}, info: function () { return {}; } };
  // Fail open: without film.js the picture is simply unfiltered.
  var FILM = window.BB_FILM || { draw: function () {}, info: function () { return { level: 'off', path: 'off' }; } };
  var audioState = { elTrack: null, track: null, el: null, unlocked: false, sfxCount: 0, pool: {}, resume: null, held: false };
  var K = {};          // kind definitions
  var S = null;        // run state
  var P = null;        // player
  var IN = { mask: 0, axisX: 0, axisY: 0, throwDir: 0 };
  var dom = {};
  var acc = 0;
  var lastNow = 0;
  var pendingMask = 0, pendingDir = -1;
  var dev = { kb: 0, touch: 0, touchAxis: 0, touchAxisY: 0, gp: 0, gpX: 0, gpY: 0 };
  var script = { mask: 0, axisX: null, axisY: null, dir: -1 };
  var HB_LISTEN = [];     // level kinds' Headbutt listeners (E.onHeadbutt), registered once when a level file loads
  var PURR_LISTEN = [];   // and their Purr Dash listeners (E.onPurrDash)
  var touchPtr = {};   // pointerId -> {btn, x0, y0}
  var kbDown = {};
  var rec = null;      // recorded inputs (one entry per fixed step)
  var replay = null;   // input steps being replayed
  var replayIdx = 0;

  // ---------- text ----------
  function T(key) {
    var s = window.BB_t(key);
    if (testMode && !textSeen[s]) { textSeen[s] = true; TEXTLOG.push(s); }
    return s;
  }
  function setLabel(el, key) { if (el) el.textContent = T(key); }

  // Test mode text guard (SPEC: BB.textLog wraps fillText and DOM text writes). Every string that
  // reaches the canvas or DOM text is logged here, so a literal that skips T() shows up in test 18.
  // Digits are exempt: HUD counts are numerals drawn directly, not words.
  function noteText(s) {
    if (!testMode) return;
    s = String(s);
    if (s === '' || /^\d+$/.test(s) || textSeen[s]) return;
    textSeen[s] = true; TEXTLOG.push(s);
  }
  var textGuardInstalled = false;
  function installTextGuard() {
    if (textGuardInstalled) return;
    textGuardInstalled = true;
    var fill = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text) { noteText(text); return fill.apply(this, arguments); };
    var desc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
    Object.defineProperty(Node.prototype, 'textContent', {
      configurable: true, enumerable: desc.enumerable, get: desc.get,
      set: function (v) { noteText(v); return desc.set.call(this, v); }
    });
  }

  // ---------- helpers ----------
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function noop() {}
  function round3(v) { return Math.round(v * 1000) / 1000; }
  function cloneObj(o) { var r = {}; for (var k in o) { if (Object.prototype.hasOwnProperty.call(o, k)) r[k] = o[k]; } return r; }

  function ev(type, data) { EVTS.push({ t: round3(S ? S.simT : 0), type: type, data: data || {} }); }

  // The sound event and its caption, without playback (for a sound that plays through the music element).
  function noteSfx(id) {
    audioState.sfxCount++;
    ev('sfx', { id: id });
    var key = SFX_CAPTION[id];
    if (O.captions && key) {
      ev('caption', { key: key });
      dom.captionText = key;
      dom.captionUntil = S ? S.frame + CAPTION_FRAMES : 0;
    }
  }

  function playSfx(id) {
    noteSfx(id);
    var file = SFX_FILE[id] || id;
    SND.play('sfx/' + file, !!RAPID_SFX[file]);
  }

  function applyVolumes() { SND.levels(TU.audio.music[O.music], TU.audio.sfx[O.sfx]); }

  function preloadAudio() {
    var first = metaRow(1).music, sh = META.shared;
    SND.init(PRELOAD_SFX.map(function (n) { return { name: 'sfx/' + n, rapid: !!RAPID_SFX[n] }; }),
      ['music/' + sh.clear, 'music/' + sh.retry], ['music/' + first, 'music/' + sh.hush]);
  }

  // A one-shot cue has ended: the loop that was waiting for it comes back.
  function trackEnded() {
    if (audioState.resume) { var r = audioState.resume; audioState.resume = null; playTrack(r, true); }
  }
  function ensureMusic() {
    if (audioState.el) return;
    audioState.el = new Audio();
    audioState.el.preservesPitch = true;
    if ('webkitPreservesPitch' in audioState.el) audioState.el.webkitPreservesPitch = true;
    audioState.el.addEventListener('ended', trackEnded);
    SND.music(audioState.el);
  }
  function playTrack(id, loop) {
    ensureMusic();
    var el = audioState.el;
    audioState.track = id;
    SND.stopJingle();
    // A jingle starts at once from its buffer. Under the speed assist it stays on the element, which keeps the pitch.
    if (!loop && !audioState.held && O.gameSpeed === SPEEDS[0] && SND.jingle('music/' + id, trackEnded)) { audioState.elTrack = null; el.pause(); return; }
    audioState.elTrack = id;   // the track the element holds
    el.loop = !!loop;
    el.src = 'assets/music/' + id + '.mp3';
    el.defaultPlaybackRate = O.gameSpeed;
    el.playbackRate = O.gameSpeed;
    el.preservesPitch = true;
    if (!audioState.held) playElement();
  }
  function playElement() {
    try { var p = audioState.el.play(); if (p && p.catch) p.catch(noop); } catch (e) { /* ignore */ }
  }
  // Only while the element holds the current track (not under or after a buffered jingle), and never to replay a finished one.
  function resumeElement() {
    if (audioState.el && audioState.track && audioState.elTrack === audioState.track && !audioState.el.ended) playElement();
  }
  // A paused run holds the music. Every way into and out of the pause ends in showScreen, which calls this.
  function holdAudio() {
    var held = !!S && (S.screen === 'pause' || S.screen === 'options');
    if (held === !!audioState.held) return;
    audioState.held = held;
    if (held) { if (audioState.el) audioState.el.pause(); return; }
    SND.hold(false);
    resumeElement();
  }

  // ---------- entity kinds ----------
  function defineKind(name, def) { K[name] = def; }

  // Solids and hazards take their full box from the level (x0, x1, y0, y1).
  defineKind('floor', { solid: true, style: 'floor' });
  defineKind('ledge', { solid: true, ahead: 'ledge', style: 'ledge' });
  defineKind('wall', { solid: true, ahead: 'wall', style: 'wall' });
  defineKind('hazard', {
    ahead: 'hazard',
    touch: function (e, E) { E.hit(false, 'hazard'); },
    style: 'hazard'
  });
  defineKind('cog', {
    ahead: 'pickup',
    make: function (e) { e.x0 = e.x - ITEM_HALF; e.x1 = e.x + ITEM_HALF; e.y0 = e.y - ITEM_HALF; e.y1 = e.y + ITEM_HALF; },
    touch: function (e, E) {
      if (e.done || e.hidden) return;
      e.done = 1; S.cogs++; e.ringF = COG_RING;
      ev('cog', { count: S.cogs });
      ev('colour-ring', { x: round3(e.x), y: round3(e.y) });
      playSfx('cog-pickup');
      playSfx('colour-returns');
    }
  });
  defineKind('ribbon', {
    ahead: function (e) { return e.gate && !S.flags[e.gate] ? null : 'pickup'; },
    make: function (e) { e.x0 = e.x - ITEM_HALF; e.x1 = e.x + ITEM_HALF; e.y0 = e.y - ITEM_HALF; e.y1 = e.y + ITEM_HALF; },
    touch: function (e, E) {
      if (e.done || e.hidden) return;
      if (e.gate && !S.flags[e.gate]) return;
      e.done = 1; S.ribbons++; e.ringF = COG_RING;
      ev('ribbon', { count: S.ribbons });
      playSfx('lost-ribbon-found');
    }
  });
  defineKind('nl', {
    touch: function (e, E) {
      if (e.lit) return;
      e.lit = 1;
      if (e.idx > S.cpIdx) checkpoint(e);
      // The scale moment (design v3 Rule 3): once per run, at the light a level file marks `scale`. S.scaleDone is a run field, not a
      // flag, so a checkpoint snapshot never carries it and a restart does not play the moment again.
      if (e.scale && !S.scaleDone) { S.scaleDone = true; openCard('scale'); }
    }
  });
  // Loose matchbox: scooped by running into it, carried overhead, thrown, falls, stops on solids.
  defineKind('box', {
    ahead: function (e) { return (e.state === 'loose' || e.state === 'falling') ? 'pickup' : null; },
    make: function (e) { e.state = e.hidden ? 'hidden' : 'loose'; e.vx = 0; e.vy = 0; e.travel = 0; },
    // A sugar cube (e.cube) is lifted by ducking over it; a matchbox is scooped by running into it.
    touch: function (e, E) { if (e.state === 'loose' && P.carry < 0 && S.frame >= P.rescoopUntil && pickupReach(e) && (!e.cube || P.duck)) carry(e); },
    style: 'box'
  });
  defineKind('target', {
    target: true,
    ahead: 'target',
    make: function (e) { e.done = 0; },
    style: 'target'
  });

  function isTarget(t) {
    var td = K[t.k];
    if (!td || !td.target) return false;
    return typeof td.target === 'function' ? !!td.target(t) : true;
  }

  function pickupReach(e) {
    var half = (BODY_W * PICK_MULT) * 0.5;
    return e.x1 > P.x - half && e.x0 < P.x + half && e.y0 < P.y + BODY_H && e.y1 > P.y;
  }

  function carry(e) {
    var idx = S.ents.indexOf(e);
    if (idx < 0 || P.carry >= 0) return;
    e.state = 'carried';
    P.carry = idx;
    P.carryAt = S.frame; P.carryDownRel = false;   // a set-down needs Down let go once since this lift
    ev('scoop', { id: e.id });
  }

  function carriedPlace(e) {
    var w = e.x1 - e.x0, h = e.y1 - e.y0;
    e.x0 = P.x - w * 0.5; e.x1 = P.x + w * 0.5;
    e.y0 = P.y + BODY_H + CARRY_GAP; e.y1 = e.y0 + h;
  }

  // Throw the carried object: dir 0 forward, 1 lob (45 degrees), 2 down (in air).
  function throwCarried(dir) {
    if (P.carry < 0) return;
    var e = S.ents[P.carry];
    P.carry = -1;
    // A throw goes the way the brothers face (SPEC, Movement rule 2: the facing flips on the input frame).
    var fc = P.facing, vx = fc * THROW_V, vy = 0;
    if (dir === 1) { vx = fc * THROW_V * Math.cos(LOB_RAD); vy = THROW_V * Math.sin(LOB_RAD); }
    else if (dir === 2 && !P.grounded) { vx = 0; vy = -THROW_V; }
    if (O.autoAim) {
      var best = null, bd = 1e9;
      for (var i = 0; i < S.ents.length; i++) {
        var t = S.ents[i];
        if (!isTarget(t) || t.done || t.hidden) continue;
        var dx = (t.x0 + t.x1) * 0.5 - e.x0, dy = (t.y0 + t.y1) * 0.5 - e.y0;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (dx * fc > 0 && d < THROW_RANGE && d < bd) { bd = d; best = { dx: dx, dy: dy, d: d }; }
      }
      if (best) { vx = THROW_V * best.dx / best.d; vy = THROW_V * best.dy / best.d; }
    }
    e.state = 'flying'; e.vx = vx; e.vy = vy; e.travel = 0;
    S.fireAt = S.frame + FL_GAP;
    P.rescoopUntil = S.frame + RESCOOP_F;   // no auto-scoop for a moment after a throw (variable-audit, Input conflicts)
    ev('throw', { id: e.id, vx: round3(vx), range: THROW_RANGE });
    playSfx('throw');
  }

  // The hit box height: halved while ducking on the ground (design v3 Size). The standing box (BODY_H) is what the camera, the
  // pickup reach and the drawing use; only the overlap with hazards and pickups reads this.
  function hitHeight() { return P.duck && P.grounded ? HURT_DUCK_H : HURT_H; }
  // The reach that decides whether a touch hook fires at all (pickups, checkpoints, exits, springboards): the full width, and the
  // standing or ducked height of the drawn pair, exactly as before the hurt box was shrunk.
  function touchHeight() { return P.duck && P.grounded ? DUCK_H : BODY_H; }

  // Duck again sets the carried object down (design v3 rule 8): a fresh Down press after Down was let go since the lift, grounded
  // and not running, after setDownMinCarryS. The cube is placed setDownAheadKL in front of the facing (on the pair if a solid is
  // there) and settles on what is below. A Throw on the same step has already cleared the carry, so Throw wins.
  function setDownTick(downNow, downP) {
    if (P.carry < 0) return;
    if (!downNow) { P.carryDownRel = true; return; }
    if (!downP || !P.carryDownRel || !P.duck || !P.grounded || S.frame - P.carryAt < SETDOWN_MIN_F) return;
    var e = S.ents[P.carry], w = e.x1 - e.x0, h = e.y1 - e.y0;
    var cx = P.x + P.facing * SETDOWN_AHEAD;
    for (var i = 0; i < S.ents.length; i++) {
      var s = S.ents[i];
      if (!s.solid || s.hidden || s.oneWay || s.x0 === undefined) continue;
      if (cx + w * 0.5 > s.x0 && cx - w * 0.5 < s.x1 && P.y + h > s.y0 + EPS && P.y < s.y1 - EPS) { cx = P.x; break; }
    }
    e.x0 = cx - w * 0.5; e.x1 = cx + w * 0.5; e.y0 = P.y; e.y1 = P.y + h;
    e.state = 'falling'; e.vx = 0; e.vy = 0;
    P.carry = -1;
    P.rescoopUntil = S.frame + RESCOOP_F;   // not lifted again on the spot
    ev('setdown', { id: e.id });
  }

  function flyStep(e) {
    // Range spent on an earlier step: the object drops from where it stopped (SPEC: range 12 KL).
    if (e.travel >= THROW_RANGE) { e.state = 'falling'; e.vx = 0; e.vy = 0; return; }
    if (e.cube) e.vy = Math.max(e.vy - CUBE_G * DT, -MAX_FALL);   // a flat throw drops onto what is on the ground
    var sx = e.vx * DT, sy = e.vy * DT;
    var stepKL = Math.sqrt(sx * sx + sy * sy), left = THROW_RANGE - e.travel;
    if (stepKL > left) { sx *= left / stepKL; sy *= left / stepKL; }   // the last step ends exactly at range
    e.x0 += sx; e.x1 += sx; e.y0 += sy; e.y1 += sy;
    e.travel += Math.sqrt(sx * sx + sy * sy);
    // enemies: a thrown sugar cube hurls 50 damage and is spent
    if (e.cube) for (var q = 0; q < S.ents.length; q++) {
      var en = S.ents[q];
      if (enemyHit(en, e.x0, e.x1, e.y0, e.y1)) { S.lastHit = { x: (e.x0 + e.x1) * 0.5, y: (e.y0 + e.y1) * 0.5 }; damage(en, CB.cube.damage, 'cube'); e.hidden = true; e.state = 'gone'; ev('cube-spent', { id: e.id }); return; }
    }
    // targets
    for (var i = 0; i < S.ents.length; i++) {
      var t = S.ents[i];
      if (!isTarget(t) || t.done || t.hidden) continue;
      if (e.x1 > t.x0 && e.x0 < t.x1 && e.y1 > t.y0 && e.y0 < t.y1) {
        t.done = 1; onTargetHit(t);
        landThrown(e, e.x0, e.y0); return;
      }
    }
    // floor and solids
    if (e.y0 <= 0 && e.vy <= 0) { e.y1 -= e.y0; e.y0 = 0; landThrown(e, e.x0, 0); return; }
    for (var j = 0; j < S.ents.length; j++) {
      var s = S.ents[j];
      if (!s.solid || s.hidden || s.x0 === undefined) continue;
      if (e.x1 > s.x0 && e.x0 < s.x1 && e.y1 > s.y0 && e.y0 < s.y1 && e.vy <= 0) {
        var h = e.y1 - e.y0;
        e.y0 = s.y1; e.y1 = e.y0 + h;
        landThrown(e, e.x0, e.y0); return;
      }
    }
  }

  function landThrown(e) {
    e.state = 'loose'; e.vx = 0; e.vy = 0;
  }

  // A dropped matchbox (match-safe) falls under gravity until a solid below or the floor.
  function supportBelow(e) {
    var best = 0;
    for (var j = 0; j < S.ents.length; j++) {
      var s = S.ents[j];
      if (!s.solid || s.hidden || s.x0 === undefined) continue;
      if (e.x1 > s.x0 && e.x0 < s.x1 && s.y1 <= e.y0 + EPS && s.y1 > best) best = s.y1;
    }
    return best;
  }
  function fallStep(e) {
    e.vy = Math.max(e.vy - G_FALL * DT, -MAX_FALL);
    var ny0 = e.y0 + e.vy * DT;
    var floorY = supportBelow(e);
    if (ny0 <= floorY) {
      var h = e.y1 - e.y0;
      e.y0 = floorY; e.y1 = floorY + h;
      e.state = 'loose'; e.vy = 0;
    } else {
      e.y1 += ny0 - e.y0; e.y0 = ny0;
    }
  }

  // What a hit on a target does to the level: set its flag, reveal or pop what it names, hide itself. A thrown
  // object (onTargetHit) and a Headbutt smash (smashEnt) share it, so a level file writes the effect once.
  function applyTargetEffects(t) {
    if (t.setFlag) S.flags[t.setFlag] = true;
    if (t.revealId) { var r = byId(t.revealId); if (r) r.hidden = false; }
    if (t.popId) {
      var c = byId(t.popId);
      if (c) {
        var cx = (t.x0 + t.x1) * 0.5, cy = t.popY !== undefined ? t.popY : (t.y0 + t.y1) * 0.5;
        c.x = cx; c.y = cy; c.x0 = cx - ITEM_HALF; c.x1 = cx + ITEM_HALF; c.y0 = cy - ITEM_HALF; c.y1 = cy + ITEM_HALF;
        c.hidden = false; c.done = 0;
      }
    }
    if (t.hideSelf) t.hidden = true;
  }

  function onTargetHit(t) {
    applyTargetEffects(t);
    var td = K[t.k];
    if (td && td.onHit) td.onHit(t, E);
    playSfx('ui-tap');
  }

  function byId(id) {
    for (var i = 0; i < S.ents.length; i++) if (S.ents[i].id === id) return S.ents[i];
    return null;
  }

  // ---------- run lifecycle ----------
  function makeEntities(specs) {
    var out = [];
    for (var i = 0; i < specs.length; i++) {
      var e = cloneObj(specs[i]);
      var def = K[e.k];
      if (!def) throw new Error('unknown kind ' + e.k);
      e.solid = !!def.solid;
      if (def.make) def.make(e);
      out.push(e);
    }
    return out;
  }

  function resetPlayer(x, y) {
    P = {
      x: x, y: y || 0, vx: 0, vy: 0, facing: 1, stick: 0, stickX: 0, moving: false, gaitRun: false, skid: false, skidOn: false, skidPeak: 0, phase: 0, easeF: 0, turnTo: 0, rescoopUntil: 0, grounded: true, lastGroundF: 0, jumpedSince: false,
      airKind: 'none', airF: 0, airtime: 0, apexY: 0, apexT: 0, bufferUntil: -1,
      wallSide: 0, wallTouchF: -999, lockUntil: 0, swapCool: 0, cutDone: false,
      leader: 'button', fluttersLeft: FL_PER_AIRTIME, hbAirLeft: HB_PER_AIR, flut: 0, hoverLeft: 0, pounce: 0, pounceF: 0,
      rider: 'together', dazedUntil: 0, rideEnt: -1, graceUntil: 0, dodgeUntil: 0, planted: false, duck: false, carry: -1, carryAt: 0, carryDownRel: false,
      // Headbutt: ph 0 none, 1 lunge, 3 recover (2 was the hit-stop, now the global freeze). See hbTick.
      hb: { ph: 0, left: 0, rec: 0, age: 0, hits: 0, serial: 0, hold: false, speed: HB_SPEED, dir: 1 },
      refuseF: 0, swapAt: -999, swapFrom: 'button', swapHold: 0,
      // First step a new Headbutt may start (HB_GAP after the last start), in S.frame steps.
      hbNext: 0,
      // True while a pounce's impact was on a surface that reacted to it, until the bounce counts (or not).
      pounceReact: false,
      // The pounce cone: where Down was pressed (the cone's apex) and the last verdict (degrees from straight down, inside or not).
      pounceX0: x, pounceY0: y || 0, pounceDeg: 0, pounceInCone: true,
      // Touch auto-pounce (PLAYTEST): armed by a jump taken from the touch layer, spent by the auto-pounce or by landing.
      touchArm: false,
      // Gun feel and payoffs, all render only (nothing in the sim reads these): the muzzle flash's frame, point and angle,
      // the recoil kick's frame and side, the landing/pounce dust's frame and power, the last footstep's frame.
      muzzleF: -1e9, muzzleX: 0, muzzleY: 0, muzzleDeg: 0, recoilF: -1e9, recoilSide: 1, dustF: -1e9, dustPow: 0, stepF: -1e9
    };
  }

  function snapshot(idx, x, y) {
    var ents = [];
    for (var i = 0; i < S.ents.length; i++) ents.push(cloneObj(S.ents[i]));
    return { idx: idx, x: x, y: y || 0, ents: ents, cogs: S.cogs, ribbons: S.ribbons, flags: cloneObj(S.flags),
      hushX: S.hush.x, hushChase: S.hush.chase, carry: P.carry, leader: P.leader, purr: S.purr.banked,
      gun: S.gun ? { id: S.gun.id } : null,
      wake: S.wake ? { id: S.wake.id, left: S.wake.left, total: S.wake.total, flag: S.wake.flag } : null };   // remaining steps, never an absolute frame: S.frame is not reset by a restart
  }

  function checkpoint(e) {
    S.cpIdx = e.idx;
    // A night-light blows the Hush back to the leash: its front is never nearer than nightLightPushKL behind the light
    // (a front already farther back stays where it is), and the Purr Dash pushes banked so far are spent.
    if (!O.pauseHush) S.hush.x = Math.min(S.hush.x, e.x - NL_PUSH);   // Pause Hush freezes the front where it is
    S.hush.slack = 0;
    // A refill sleeper at the light a level file names (S.L.refillAt: night-light idx to gun id): a pair that has ever held the Pepper Mill
    // gets it full once per run, before the snapshot, so a retry from this light keeps it. Every other light already restores the gun on respawn.
    var rg = S.L.refillAt && S.L.refillAt[e.idx];
    if (rg === 'pepper' && S.millEver && !S.refilled[e.idx]) { S.refilled[e.idx] = true; giveGun(rg); ev('sleeper-refill', { idx: e.idx, gun: rg }); }
    S.cp = snapshot(e.idx, e.x, e.y0 || 0);   // a Climb night-light sits at its landing's height (y0)
    ev('checkpoint', { x: round3(e.x) });
    playSfx('night-light-checkpoint');
  }

  // reason: 'hit' (hazard, Hush, moth, extra hit used up), 'fall' (pit)
  function restoreCheckpoint(reason) {
    var cp = S.cp;
    for (var i = 0; i < S.ents.length; i++) {
      var src = cp.ents[i], dst = S.ents[i];
      if (!src) { S.ents.splice(i, 1); i--; continue; }   // entities spawned after the checkpoint (e.g. boss attacks) have no snapshot entry: drop them
      for (var k in dst) { if (!(k in src)) delete dst[k]; }
      for (var k2 in src) dst[k2] = src[k2];
    }
    S.cogs = cp.cogs; S.ribbons = cp.ribbons; S.flags = cloneObj(cp.flags);
    S.hush.x = cp.hushX; S.hush.chase = cp.hushChase; S.hush.slack = 0;
    S.hissed = false;   // the Hush hiss may sound again after a restart
    // Purr: the banked steps come back as they were at the night-light; a chain in progress and a dash end.
    S.purr.banked = cp.purr; S.purr.chain = 0; S.purr.dashLeft = 0;
    S.kickUntil = 0; S.fx = []; clearFreeze();   // a restart during a freeze starts clean
    S.shakeF = -1e9; S.shakeAmp = 0;   // render only
    S.shots = []; S.clouds = []; S.gun = null; S.fireAt = 0; S.pickF = -1e9;   // pickF: render only, the pickup moment's frame
    if (cp.gun) giveGun(cp.gun.id);   // a refill sleeper at every night-light: a retry never costs the gun
    // A gun still on its way when the light was lit (E.gunLater) keeps the steps it had left, so it lands once at the same moment; the
    // flag that marks the start and the pickup moment are rebased on the running frame. A light lit before the wake restores null: the
    // entities come back asleep and a second wake grants once.
    S.wake = cp.wake ? { id: cp.wake.id, left: cp.wake.left, total: cp.wake.total, flag: cp.wake.flag } : null;
    if (S.wake) { S.pickF = S.frame + S.wake.left; if (S.wake.flag) S.flags[S.wake.flag] = S.frame - (S.wake.total - S.wake.left); }
    // The hit grace window survives the restart, so a Hush or hazard contact cannot repeat on the spot.
    var keepGrace = P ? P.graceUntil : 0;
    resetPlayer(cp.x, cp.y);
    P.graceUntil = keepGrace;
    resetCamera();
    P.carry = cp.carry; P.carryAt = S.frame; P.carryDownRel = false;
    P.leader = cp.leader;
    S.bells = maxBells();
    S.restarts++;
    ev('restart', { reason: reason });
    playSfx('respawn-night-light');
    audioState.resume = S.music.main;
    playTrack(S.music.retry, false);
  }

  // Level lookups. Everything that differs from one level to the next comes from here (levels-meta.js,
  // tuning.json beat.bpmByLevel, the level file), never from a Level 1 constant.
  function metaRow(id) { return META.levels[id - 1] || null; }
  function beatSeconds(id) {
    var bpm = TU.beat.bpmByLevel[String(id)];
    if (!(bpm > 0)) throw new Error('no tempo for level ' + id + ' in tuning.json beat.bpmByLevel');
    return 60 / bpm;
  }
  // Music for one run: the act loop from the meta row, the shared cues from META.shared. A level file may
  // override any of the four with its own `music` object.
  function runMusic(id, L) {
    var row = metaRow(id), sh = META.shared, o = L.music || {};
    return { main: o.main || row.music, chase: o.chase || sh.hush, clear: o.clear || sh.clear, retry: o.retry || sh.retry };
  }
  function levelRegistered(id) { return !!(window.BB_LEVELS && window.BB_LEVELS[id]); }

  function actOne() { return !!S && S.L.id <= 3; }
  function buildRun(levelId, opts) {
    var L = window.BB_LEVELS && window.BB_LEVELS[levelId];
    if (!L) throw new Error('no level ' + levelId);
    // A level file can ask for no chase (hush: {chase: false}); the Hush then only creeps.
    var chases = !(L.hush && L.hush.chase === false);
    S = {
      L: L, screen: 'play', frame: 0, simT: 0, flags: {}, ents: [], cogs: 0, ribbons: 0,
      cogTotal: 0, ribbonTotal: 0, cp: null, cpIdx: -1, spare: 0, restarts: 0, hits: 0,
      hush: { x: -HUSH.startBehindKL, chase: false, slack: 0 },
      chaseX: chases ? L.lengthKL - HUSH.chaseLastKL : Infinity, lengthKL: L.lengthKL, prevMask: 0, prevDown: false,
      slick: 1, slow: 1, sink: 0, lastHit: { x: 0, y: 0 }, card: null, cardQueue: [], exitShown: false, scaleDone: false, millEver: false, wake: null, refilled: {}, expose: {}, pocket: 'flick', lockBlend: 0, pickF: -1e9,
      beatIdx: 0, apexFloat: (opts && opts.apexFloat !== undefined) ? !!opts.apexFloat : TU.jump.apexFloat.enabled,
      cleared: false, hissed: false, beatS: beatSeconds(levelId), music: runMusic(levelId, L),
      purr: { banked: 0, chain: 0, dmg: 0, dashLeft: 0, serial: 0 }, shots: [], clouds: [], gun: null, fireAt: 0, lastThrowP: -999, bells: 0, hbSerial: 0, freeze: 0, freezeKind: '', freezeTotal: 0, fzTicks: 0, fz: false, fzAsk: null, fzLast: -1e9, fzLog: [], fzEdge: 0, fzPrev: 0, fzCount: 0, victim: null, kickUntil: 0, fx: [], hints: {}, hintKey: null, hintUntil: 0,
      // Camera shake, render only (tuning fx.shake): the frame the last shake started and its amplitude in pt.
      shakeF: -1e9, shakeAmp: 0,
      // Which of the moves this level has (level file `moves`, each defaults to on). Level 1 teaches Swap and Flutter only.
      moves: { headbutt: !(L.moves && L.moves.headbutt === false), purr: !(L.moves && L.moves.purr === false) }
    };
    // Level 1's spice-rack ribbon (gate 'spiceRack') needs Bobbin's gap, which opens once Level 2 is cleared in the save.
    if (levelId === 1 && SV && BB_SAVE.isCleared(SV.data, 2)) S.flags.spiceRack = true;
    S.ents = makeEntities(L.entities);
    S.ents.forEach(function (e) {
      if (e.k === 'cog') S.cogTotal++;
      if (e.k === 'ribbon') S.ribbonTotal++;
    });
    // Test mode only: opts.startX begins the run part-way along the level (clamped to the level), so a test can stand
    // in front of what it wants to try without running the whole way. The Hush starts its usual distance behind.
    var sx = (testMode && opts && isFinite(opts.startX)) ? Math.max(0, Math.min(Number(opts.startX), L.lengthKL - 1)) : 0;
    // startY (test mode, a Climb): the height to start at, for a test standing in front of what it wants to try.
    var sy = (testMode && opts && isFinite(opts.startY)) ? Number(opts.startY) : 0;
    resetPlayer(sx, sy);
    S.bells = maxBells();
    S.hush.x = sx - HUSH.startBehindKL;
    if (L.onStart) L.onStart(E);
    // Start lamp: no night-light is lit yet, so the restart point is the level start.
    S.cp = snapshot(-1, sx, sy);
    S.cpIdx = -1;
    resetCamera();
    dom.captionUntil = 0;
    dom.captionText = null;
    acc = 0;
    playTrack(S.music.main, true);
    // Level 1's opening (design v3 "The opening") and its title card with the Pocket pick. Live play only: test mode and every route replay start
    // with no card (a replay's recorded steps begin at step 0), unless a test opts in with BB.start(1, {testMode: true, opening: true}). Seen once,
    // a replay goes straight to the title card (a retry too). Level 3 keeps its own title card, in test mode as before.
    var standing = testMode && opts && isFinite(opts.startX);   // a test standing part-way along skips every card
    loadGroup('level');   // the fidget and victory frames come with the first level started, not with the title
    if (isFinite(S.chaseX)) loadGroup('chase');   // panic frames only for a level with a marked chase
    // The art of what this level holds (a kind's artGroup), its own backdrop, and Act I's muzzle pops.
    S.ents.forEach(function (e) {
      var group = K[e.k] && K[e.k].artGroup;
      if (group) loadGroup(typeof group === 'function' ? group(e) : group);   // a function: one kind, art per skin
    });
    if (L.backdropArt && ART.list[L.backdropArt]) loadGroup(ART.list[L.backdropArt].lazy);
    if (actOne()) loadGroup('fx1');
    if (S.L.opening) {
      loadGroup('opening');
      if ((!testMode || (opts && opts.opening === true)) && !standing) {
        if (BB_SAVE.isSeen(SV.data, 'opening')) openCard({ kind: 'title', first: true });
        else { S.cardQueue.push('title'); openCard({ kind: 'opening', first: true }); }
      }
    } else if (S.L.titleCard && !standing) openCard('title');
  }

  // The clear: ribbon ids come from the ribbons that are done in the entity list right now, so a ribbon lost to a
  // checkpoint rewind does not count. Time is sim time (S.simT), so it follows the game-speed assist. The merge into
  // the save is in save.js recordClear.
  function commitClear() {
    var ids = [];
    for (var i = 0; i < S.ents.length; i++) {
      var e = S.ents[i];
      if (e.k === 'ribbon' && e.done) ids.push(e.id !== undefined ? String(e.id) : '#' + i);
    }
    var res = BB_SAVE.recordClear(SV.data, S.L.id, { cogs: S.cogs, ribbons: ids, timeS: S.simT, hits: S.hits });
    SV.commit();
    return {
      level: S.L.id, cogs: S.cogs, cogTotal: S.cogTotal, ribbons: S.ribbons, ribbonTotal: S.ribbonTotal,
      ribbonIds: ids, timeS: round3(S.simT), hits: S.hits, restarts: S.restarts,
      firstClear: res.firstClear, newBestCogs: res.newBestCogs, newBestTime: res.newBestTime, newRibbons: res.newRibbons,
      nextLevel: nextLevelAfter(S.L.id)
    };
  }

  function resultCopy(r) {
    var c = cloneObj(r);
    c.ribbonIds = r.ribbonIds.slice();
    return c;
  }

  // ---------- moving between screens ----------
  function resetInputs() {
    rec = null; replay = null; replayIdx = 0;
    script = { mask: 0, axisX: null, axisY: null, dir: -1 };
    pendingMask = 0; pendingDir = -1;
    dev.kb = 0; dev.touch = 0; dev.touchAxis = 0; dev.touchAxisY = 0; dev.gp = 0;
    optOpen = false;
    view.airWas = false; view.landF = -999;
    resetAnimMemo();
  }

  function stopMusic() {
    audioState.resume = null;
    audioState.track = null;
    SND.stopJingle();
    if (audioState.el) { try { audioState.el.pause(); } catch (e) { /* ignore */ } }
  }

  // A fresh run of one level from a menu: the same steps as start(), without touching mode or save.
  function beginRun(levelId, keepEvents) {
    if (!keepEvents) EVTS.length = 0;
    resetInputs();
    buildRun(levelId, lastOpts);
    showScreen();
  }

  // Leaves the run for a screen with no run: the level select or the main menu. The music stops.
  function leaveRun(target) {
    S = null; P = null;
    acc = 0;
    stopMusic();
    view.camX = 0;
    dom.captionText = null; dom.captionUntil = 0;
    optOpen = false;
    ui = target;
    showScreen();
  }

  function goUi(target) { ui = target; showScreen(); }

  function tap(id) { playSfx(id || 'ui-tap'); }

  function openOptions() {
    var under = currentScreen();
    optReturn = under === 'pause' ? 'pause' : (under === 'menu' ? 'menu' : 'title');
    if (under === 'pause' && S) S.screen = 'options';
    optOpen = true;
    showScreen();
  }

  function closeOptions() {
    if (!optOpen) return;
    optOpen = false;
    if (optReturn === 'pause' && S && S.screen === 'options') S.screen = 'pause';
    showScreen();
  }

  // Escape steps back out of the screens that have a Back button. In a run it stays the pause key.
  function escapeBack() {
    if (optOpen) { closeOptions(); return true; }
    if (!S && (ui === 'levels' || ui === 'help')) { tap('menu-back'); goUi('menu'); return true; }
    return false;
  }

  // ---------- options and the save ----------
  function applyOptionEffects() {
    if (audioState.el) { audioState.el.defaultPlaybackRate = O.gameSpeed; audioState.el.playbackRate = O.gameSpeed; }
    applyVolumes();
    if (dom.ready) applyLeftHanded();
  }

  // Takes the saved options that are valid (a known key, a boolean, or a speed from tuning). True if any applied.
  function applySavedOptions(src) {
    var any = false;
    for (var i = 0; i < OPT_KEYS.length; i++) {
      var k = OPT_KEYS[i];
      if (!src || !(k in src)) continue;
      if (k === 'gameSpeed') { if (SPEEDS.indexOf(src[k]) >= 0) { O[k] = src[k]; any = true; } }
      else if (VOLUME_KEYS.indexOf(k) >= 0) { if (VOLUME_LABEL[src[k]] !== undefined) { O[k] = src[k]; any = true; } }
      else if (k === 'film') { if (FILM_KEYS.indexOf(src[k]) >= 0) { O[k] = src[k]; any = true; } }
      else if (typeof src[k] === 'boolean') { O[k] = src[k]; any = true; }
    }
    return any;
  }

  function resetOptionsToDefaults() {
    var d = defaultOptions();
    for (var k in d) O[k] = d[k];
  }

  function persistOptions() {
    if (SV && SV.persistent) { SV.data.options = optsCopy(); SV.commit(); }
  }

  // Sim-side API for kinds in level1.js.
  var E = {
    player: function () { return P; },
    frame: function () { return S.frame; },
    t: function () { return S.simT; },
    beatS: function () { return S.beatS; },   // seconds per beat of this level's tempo (tuning beat.bpmByLevel)
    ents: function () { return S.ents; },
    byId: byId,
    reveal: function (id) { var e = byId(id); if (e) e.hidden = false; return e; },
    hide: function (e) { e.hidden = true; },
    flag: function (n) { return !!S.flags[n]; },
    flagVal: function (n) { return S.flags[n]; },
    setFlag: function (n, v) { S.flags[n] = v === undefined ? true : v; },
    sfx: playSfx,
    // A chalk hint (keyboard and controller only; touch has its own tutorial.touch_* strings): shows the catalog key for ui.hintS and
    // fires once per run per id. The seen-set lives on S, outside the checkpoint, so a restart at a night-light does not show it again.
    // Returns true when it was shown. Render only: the sim never reads it.
    hint: function (id, key) {
      if (!S || S.hints[id]) return false;
      var touch = hintSrc === 'touch' || (hintSrc === 'none' && touchPointer());
      if (touch && !TOUCH_HINT[key]) return false;   // no touch variant: show nothing rather than keyboard wording
      var k = touch ? TOUCH_HINT[key] : key;
      if (touch && key === 'tutorial.keys_pounce' && !O.touchPounce) k = 'tutorial.touch_pounce_stick';   // option off: touch pushes the stick down
      S.hints[id] = 1; S.hintKey = k; S.hintUntil = S.frame + HINT_FRAMES; S.hintTouch = touch ? id : null; S.hintT = S.simT;
      ev('hint', { id: id, key: k });
      return true;
    },
    sneezeU: sneezeU,       // 0 outside the sneeze card, then 0 to 1 over it (eased): a boss draws its blast from it
    hazardInk: hazardInk,   // ink width for hazard shapes drawn in level files (Hazard Outlines option)
    inkPx: function (px) { return inkW(px); }, // a width of px screen pixels in KL (draw only), for thin always-on inks
    tuning: TU,
    hit: function (scripted, why, opt) { hit(scripted, why, opt); },
    hits: function () { return S.hits; },
    // Where the last damage landed ({x, y} in KL): a boss reads it for a weak point or a slot. Set just before each damage call.
    lastHit: function () { return S.lastHit; },
    // Slick floor (butter): a kind's step calls E.slick(f) while the pair stands on it; f < 1 scales the ground speed-change
    // rate for that step, so starting, stopping and turning all slide. Reset every step.
    slick: function (f) { if (f < S.slick) S.slick = f; },
    // Soft surface (sugar): a kind's step calls E.slow(f, sinkPt) while the pair stands on it; f < 1 scales the top run speed for that
    // step (the jump is untouched: no surface cuts it below 272 pt), and sinkPt draws the feet that many pt lower (render only: the
    // body, the camera and BB.state().player.y stay where they are). Reset every step.
    slow: function (f, sinkPt) { if (f < S.slow) S.slow = f; if (sinkPt > S.sink) S.sink = sinkPt; },
    // Cards (title with the Pocket pick, freed, cut, act end) freeze the sim and are drawn over it; see openCard.
    card: function (spec) { openCard(spec); },
    // Queue a card to open when the current one ends (a boss's Freed! card, then its sneeze); opens at once if none is up.
    queueCard: function (spec) { if (S.card) S.cardQueue.push(spec); else openCard(spec); },
    // Render-side facts a test reads from BB.state().expose (a far-layer silhouette's fade, say). Never read by the sim.
    expose: function (k, v) { S.expose[k] = v; },
    // Climb hooks (Level 2). launch: send the pair up to a height (KL) from where they are, as a bounce does. option: an assist
    // option by key (pauseHush). event: put an event in BB.events. pos: move the carried pair up by dy (a rising bubble).
    launch: function (hKL) { takeoff(Math.sqrt(2 * G_RISE * hKL), 'bounce'); },
    option: function (k) { return !!O[k]; },
    bells: function () { return S.bells; },
    event: function (type, data) { ev(type, data); },
    jumpApexKL: function () { return V0 * V0 / (2 * G_RISE); },
    carried: function () { return P.carry >= 0 ? S.ents[P.carry] : null; },
    consumeCarried: function () {
      if (P.carry < 0) return;
      var b = S.ents[P.carry];
      b.hidden = true; b.state = 'gone';
      P.carry = -1;
    },
    // Headbutt and Purr (SPEC "Headbutt and Purr"). A kind marks itself smashable (def.smashable, optional
    // def.onSmash and def.smashSfx) or shoveable (def.shove) and the engine does the rest; these two are for a
    // level that wants to hear about every Headbutt or Purr Dash. Register once, when the level file loads.
    // fn({type: 'start' | 'smash' | 'shove' | 'bonk', ent, x, air}, E) and fn({x, durationS}, E).
    onHeadbutt: function (fn) { if (typeof fn === 'function') HB_LISTEN.push(fn); },
    onPurrDash: function (fn) { if (typeof fn === 'function') PURR_LISTEN.push(fn); },
    purr: function () { return purrInfo(); },
    damage: damage, dealt: dealt, giveGun: giveGun, refillGun: refillGun,
    // Ask for a hit-stop (a row of tuning.json hitstop.ms, e.g. 'bossPhase'); victim is the entity that trembles, or none.
    freeze: freeze,
    gun: function () { return S.gun; },
    stalled: function (e) { return (e.stallUntil || 0) > S.frame; },
    solidAt: solidAt,
    // Highest solid top at x that is no higher than lim: the ground a light creature walks on (it climbs small ledges).
    groundAt: function (x, lim) {
      var best = 0;
      for (var i = 0; i < S.ents.length; i++) {
        var s = S.ents[i];
        if (!s.solid || s.hidden || s.x0 === undefined || x < s.x0 || x > s.x1) continue;
        if (s.y1 <= lim && s.y1 > best) best = s.y1;
      }
      return best;
    },
    headbutt: function () { return hbInfo(); },
    // Render-only: level kinds draw their sprite through these (false means draw the placeholder).
    sprite: function (name, box) { return drawSprite(name, box); },
    spriteOk: artOk,
    // The rect a sprite fills when fitted to a box ({x0, x1, y0, y1} in KL), or null when it has not loaded.
    spriteRect: function (name, box) { return spriteRect(name, box); },
    // The same sprite as a flat colour: its shape filled with `color` over `tintA` of its own paint (1 is a flat silhouette, no ink
    // or shading), drawn at alpha `drawA`. Cached offscreen, so nothing reads the screen. False when the sprite has not loaded.
    spriteTint: function (name, box, color, tintA, drawA) { return drawSpriteTint(name, box, color, tintA, drawA); },
    // A sprite stretched to x0, y0, w, H (tinted when a color is given), and the shared sugar cube. Draw only.
    spriteBox: function (name, x0, y0, w, H, color, tintA) { return drawSpriteBox(name, x0, y0, w, H, color, tintA); },
    cube: function (x0, y0, w, h, melt) { paintCube(x0, y0, w, h, melt); },
    // Static art painted once into an offscreen canvas and stamped at x, y. Draw only; see drawBaked.
    baked: function (key, x, y, box, paint) { drawBaked(key, x, y, box, paint); },
    // A tag for BB.state().layout.draws: what this frame painted that a test wants to see (reset every frame).
    noteDraw: function (tag) { LAY.draws.push(String(tag)); },
    // Render only: 'ok' when the pounce now aimed at this entity is inside the cone, 'off' when it is outside, null when it is not the target.
    pounceTell: function (e) { var t = S.pounceTell; return (t && S.ents[t.idx] === e) ? (t.ok ? 'ok' : 'off') : null; },
    // The pickup moment (design v3, gun pickup 100 ms): delayS from now the picture flashes for pickupFlashS and a glow rises on the gun,
    // and until then Bobbin's paws are drawn empty if the gun has not been fired (a level tosses it to him). Render only: the gun is
    // already in hand, the sim neither waits nor freezes.
    pickupMoment: function (delayS) { S.pickF = S.frame + Math.round(Math.max(0, delayS) * FPS); },
    // A gun that is tossed to Bobbin (the wake gag): it is granted when delayS has run out in sim steps (the countdown is in step(), so a
    // card or pause does not tick it), the same moment the picture lands it (it sets the pickup moment too, so the two cannot drift).
    // startFlag, if given, is set to the running frame now and kept relative to the wake over a restart. One wake at a time; a second
    // call while one is pending does nothing. The level's onGunWake(id, E) runs when it lands.
    gunLater: function (id, delayS, startFlag) {
      if (S.wake) return false;
      var n = Math.max(1, Math.round(Math.max(0, delayS) * FPS));
      S.wake = { id: id, left: n, total: n, flag: startFlag || null };
      if (startFlag) S.flags[startFlag] = S.frame;
      S.pickF = S.frame + n;
      return true;
    },
    // Render-only. hudClearKL: the highest world y (KL) a screen-space label may reach so that it stays below the Cogs panel; a kind
    // that draws such a label (the Crackle hit-point bar) holds its top at or under it. noteRect: record a world box as a CSS px
    // rectangle in BB.state().layout.rects[name] for the tests.
    hudClearKL: function () { var hl = hudLayout(); return view.camBottom + (view.h - (hl.bottom + TU.hud.clearGapPx) * view.dpr) / view.sc; },
    noteRect: function (name, x0, y0, x1, y1) {
      var sc = view.sc, d = view.dpr;
      LAY.rects[name] = { x: round3((x0 - view.camX) * sc / d), y: round3((view.h - (y1 - view.camBottom) * sc) / d), w: round3((x1 - x0) * sc / d), h: round3((y1 - y0) * sc / d) };
    }
  };
  window.BBENG = { defineKind: defineKind, E: E };


  // ---------- v3 combat: the flick, guns, EX, damage ----------
  // Design v3 "Arsenal": the flick is endless (4 damage, 7 a second, 1600 pt/s); a gun replaces it until its ammo is out.
  // Hold Throw to fire. Throw with an object in the paws hurls the object. Double-tap Throw with a pip spends it on the
  // gun's EX (the Pepper Mill's Sneeze Cloud, or the flick's sewing-button volley). Damage dealt fills the Purr meter.
  var CB = TU.combat, FLK = CB.flick, PPR = CB.pepper, XB = CB.crossbow;
  var FL_GAP = Math.round(FPS / FLK.perS);
  var PP_GAP = Math.round(FPS / PPR.perS);
  var PP_MAG = Math.round(PPR.magazineS * PPR.perS);   // volleys in a full mill
var XB_GAP = Math.round(FPS / XB.perS);               // Toothpick Crossbow (Level 2): steps between bolts
var XB_MAG = Math.round(XB.magazineS * XB.perS);      // bolts in a full 25 s magazine
  var EX_TAP_F = Math.round(CB.exTapS * FPS);
  var HB_DAMAGE = HB.damage;
  function ptl(n) { return n * PT; }

  function gunMuzzle(sx) { return { x: P.x + (sx || P.facing) * BODY_W * 0.4, y: P.y + BODY_H * 0.5 }; }
  // 8-way aim (design v3 controls, tuning `aim`). The merged stick picks a sector: a push past the dead zone sideways is the
  // horizontal part, a push past aim.minStick (or the Up key) the vertical part. Elevation under snapDeg is flat, within upConeDeg
  // of vertical is straight up or down, anything between is the diagonal. No stick aims along the facing. Down is the duck on the
  // ground, so the down sectors need the pair in the air. The result is {s, rel, sector, deg}: s is the side the shot leaves on
  // (the sign of its x speed, not always the facing: the aim-lock keeps the facing while the stick turns the gun), rel the
  // elevation in radians (up is positive), deg the angle from +x, counterclockwise, in (-180, 180].
  var AIM = TU.aim, AIM_RAD = {};
  for (var ak in AIM.anglesDeg) AIM_RAD[ak] = AIM.anglesDeg[ak] * Math.PI / 180;
  function aimDeg(s, rel) {
    var d = rel * 180 / Math.PI;
    if (Math.abs(d) > 89.999) return d > 0 ? 90 : -90;
    return round3(s > 0 ? d : (d >= 0 ? 180 - d : -180 - d));
  }
  function aimDir() {
    var ax = IN.axisX, ay = (IN.mask & M_UP) ? -1 : IN.axisY;
    var h = Math.abs(ax) > DEADZONE ? (ax > 0 ? 1 : -1) : 0;
    var v = Math.abs(ay) > AIM.minStick ? (ay < 0 ? 1 : -1) : 0;   // 1 up, -1 down
    if (v < 0 && ((AIM.downOnlyAirborne && P.grounded) || ay >= POUNCE_MIN)) v = 0;   // a full Down push is the pounce, not an aim
    var el = h === 0 ? 90 : Math.atan2(Math.abs(ay), Math.abs(ax)) * 180 / Math.PI;   // elevation of the push, degrees
    if (v !== 0 && el < AIM.snapDeg) v = 0;
    var s, rel, key;
    if (v === 0) { s = h || P.facing; rel = 0; key = s === P.facing ? 'fwd' : 'back'; }
    else if (el > 90 - AIM.upConeDeg) { s = P.facing; rel = v > 0 ? AIM_RAD.up : AIM_RAD.down; key = v > 0 ? 'up' : 'down'; }
    else {
      s = h; rel = v > 0 ? AIM_RAD.fwdUp : AIM_RAD.fwdDown;
      key = (s === P.facing ? 'fwd' : 'back') + (v > 0 ? 'Up' : 'Down');
    }
    return { s: s, rel: rel, sector: key, deg: aimDeg(s, rel) };
  }
  // Auto-aim (Options, Auto-aim; on touch also the plant band): the nearest live enemy within aim.auto.rangeKL whose bearing from
  // the muzzle is within coneDeg of the aimed direction takes the shot, at its true bearing. Without one the 8-way aim stands.
  function autoAimOn() { return O.autoAim || (AIM.auto.onTouchPlant && inputSrc === 'touch' && P.planted); }
  function autoAimed(a) {
    var o = gunMuzzle(a.s), dx0 = a.s * Math.cos(a.rel), dy0 = Math.sin(a.rel), best = null, bd = 1e9;
    var cone = Math.cos(AIM.auto.coneDeg * Math.PI / 180);
    for (var i = 0; i < S.ents.length; i++) {
      var t = S.ents[i];
      if (!(t.hp > 0) || t.dead || t.hidden || t.x0 === undefined) continue;
      var dx = (t.x0 + t.x1) * 0.5 - o.x, dy = (t.y0 + t.y1) * 0.5 - o.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 1e-6 || d > AIM.auto.rangeKL || d >= bd) continue;
      if ((dx * dx0 + dy * dy0) / d < cone) continue;
      bd = d; best = { dx: dx, dy: dy };
    }
    if (!best) return a;
    var side = best.dx >= 0 ? 1 : -1, rel = Math.atan2(best.dy, Math.abs(best.dx));
    return { s: side, rel: rel, sector: a.sector, deg: aimDeg(side, rel), auto: true };
  }
  function aimNow() { var a = aimDir(); return autoAimOn() ? autoAimed(a) : a; }
  function spawnShot(kind, aim, speedPt, dmg, lifeS, rPt, relOff) {
    var o = gunMuzzle(aim.s), rel = aim.rel + (relOff || 0);
    var s = { kind: kind, x: o.x, y: o.y, x0: o.x, vx: Math.cos(rel) * aim.s * ptl(speedPt), vy: Math.sin(rel) * ptl(speedPt),
      dmg: dmg, r: ptl(rPt), life: Math.max(1, Math.round(lifeS * FPS)) };
    S.shots.push(s);
    // Muzzle flash (render only, tuning fx.muzzle): where and when the shot left the barrel.
    P.muzzleF = S.frame; P.muzzleX = o.x + Math.cos(rel) * aim.s * 0.3; P.muzzleY = o.y + Math.sin(rel) * 0.3; P.muzzleDeg = aim.deg;
    return s;
  }
  function giveGun(id) {
    var mag = id === 'pepper' ? PP_MAG : (id === 'crossbow' ? XB_MAG : 0);
    if (!mag) return false;
    S.gun = { id: id, ammo: mag, max: mag };
    if (id === 'pepper') S.millEver = true;   // a run field (not a flag, so a restart keeps it): the refill sleeper at the Old Sack's light reads it
    ev('gun', { id: id, ammo: mag });
    return true;
  }
  function refillGun() {
    if (!S.gun) return;
    S.gun.ammo = Math.min(S.gun.max, S.gun.ammo + S.gun.max * (S.gun.id === 'crossbow' ? XB.refillFrac : PPR.refillFrac));
    ev('gun-refill', { ammo: round3(S.gun.ammo) });
  }
  function tryFire() {
    if (P.carry >= 0 || S.frame < S.fireAt || P.hb.ph !== 0 || P.pounce !== 0 || S.purr.dashLeft > 0) return;
    var base = aimNow();
    if (S.gun && S.gun.id === 'crossbow') {
      S.fireAt = S.frame + XB_GAP;
      var bolt = spawnShot('crossbow', base, XB.speedPtS, XB.damage, XB.rangePt / XB.speedPtS, XB.radiusPt);
      bolt.pierce = XB.pierce; bolt.hit = [];
      if (!S.L.unlimitedAmmo) S.gun.ammo -= 1;
      ev('shot', { gun: 'crossbow', ammo: round3(S.gun.ammo) });
      playSfx('crossbow-shot');
      P.recoilF = S.frame; P.recoilSide = base.s;
      if (S.gun.ammo <= 0) { S.gun = null; ev('gun-empty', {}); }
    } else if (S.gun) {
      S.fireAt = S.frame + PP_GAP;
      var n = PPR.pellets, fan = PPR.fanDeg * Math.PI / 180;
      for (var i = 0; i < n; i++) {
        var a = n === 1 ? 0 : (i / (n - 1) - 0.5) * fan;
        spawnShot('pepper', base, PPR.speedPtS, PPR.damage, PPR.rangePt / PPR.speedPtS, PPR.radiusPt, a);
      }
      if (!S.L.unlimitedAmmo) S.gun.ammo -= 1;
      ev('shot', { gun: 'pepper', ammo: round3(S.gun.ammo) });
      playSfx('pepper-shot');
      P.recoilF = S.frame; P.recoilSide = base.s;
      if (S.gun.ammo <= 0) { S.gun = null; ev('gun-empty', {}); }
    } else {
      S.fireAt = S.frame + FL_GAP;
      spawnShot('flick', base, FLK.speedPtS, FLK.damage, FLK.lifeS, FLK.radiusPt);
      ev('shot', { gun: 'flick' });
      playSfx('flick-shot');
      P.recoilF = S.frame; P.recoilSide = base.s;
    }
  }
  function enemyHit(e, x0, x1, y0, y1) {
    return e.hp > 0 && !e.dead && !e.hidden && e.x0 !== undefined && x1 > e.x0 && x0 < e.x1 && y1 > e.y0 && y0 < e.y1;
  }
  // ---------- hit-stop ----------
  // freeze(kind, victim) asks for the freeze of one row of the table (tuning.json hitstop.ms). The asks of one step are merged (the
  // longest wins, so a Salvo hitting five enemies freezes once) and committed when the step ends, where the budget is applied:
  // a freeze is refused when the last one began under minGapMs of sim time ago, or when the freezes of the last second would add
  // up to more than perSecondMs; the exempt kinds (phase breaks) are never refused and are not counted. A freeze pauses the sim:
  // the ticks it lasts do not run a step, so S.frame, S.simT, every timer counted in steps, the recorded input and a replay's
  // input feed all stand still, and the next step is the very one it would have been. victim (an entity, or 'pair') only
  // trembles in the picture. Returns the steps asked for (0: no such row, or a zero row).
  function freeze(kind, victim) {
    if (!S) return 0;
    var n = HS_STEPS[kind] || 0;
    if (n <= 0) return 0;
    if (!S.fzAsk || n > S.fzAsk.n) S.fzAsk = { kind: kind, n: n, victim: victim || null };
    return n;
  }
  function commitFreeze() {
    var a = S.fzAsk;
    if (!a) return;
    S.fzAsk = null;
    if (S.screen !== 'play' || S.card) return;   // a card took the step: nothing queues behind it
    if (HS.budget.exempt.indexOf(a.kind) < 0) {
      if (S.frame - S.fzLast < HS_GAP) return;
      var sum = 0;
      for (var i = S.fzLog.length - 1; i >= 0; i--) {
        if (S.frame - S.fzLog[i].f >= FPS) { S.fzLog.splice(0, i + 1); break; }
        sum += S.fzLog[i].n;
      }
      if (sum + a.n > HS_CAP) return;
      S.fzLast = S.frame; S.fzLog.push({ f: S.frame, n: a.n });
    }
    S.freeze = a.n; S.freezeTotal = a.n; S.freezeKind = a.kind; S.victim = a.victim; S.fzCount++;
    S.fzPrev = dev.kb | dev.touch | dev.gp | script.mask;   // only a button that goes down inside the freeze is a new press after it
    S.fzEdge = 0;
    ev('freeze', { kind: a.kind, steps: a.n });
  }
  function clearFreeze() {
    S.freeze = 0; S.fzAsk = null; S.victim = null; S.fzEdge = 0;   // freezeKind and freezeTotal stay as the last freeze's, for the state hook
  }

  // Damage to anything with hp. opt.noPips keeps EX and dash damage from refilling the meter it was paid from.
  function damage(e, n, why, opt) {
    if (!(e.hp > 0) || e.dead) return 0;
    // Home bonus and weak-gun multipliers: gunMult is per gun id ('pepper', 'crossbow', 'splinter'); pepperMult is Level 1's.
    var gm = e.gunMult && e.gunMult[why];
    if (gm) n *= gm; else if (why === 'pepper' && e.pepperMult) n *= e.pepperMult;
    var real = Math.min(n, e.hp);
    e.hp -= n;
    e.hurtF = 6;
    ev('damage', { id: e.id, n: round3(real), raw: round3(n), hp: round3(Math.max(0, e.hp)), why: why });
    if (!(opt && opt.noPips)) dealt(real);
    var def = K[e.k];
    // Hit-stop: a kill freezes for the kill row, a Headbutt Dash hit for the headbutt row, any other heavy source for heavyHit, and the
    // light ones (the flick, the Pepper Mill) for lightHit, which is none. One freeze per step: the longest ask wins (see freeze()).
    freeze(e.hp <= 0 ? 'kill' : (why === 'headbutt' ? 'headbutt' : (HS.heavyWhy.indexOf(why) >= 0 ? 'heavyHit' : 'lightHit')), e);
    if (e.hp <= 0) {
      e.hp = 0; e.dead = true;
      ev('kill', { id: e.id, kind: e.k });
      playSfx('enemy-pop');
      S.shakeF = S.frame; S.shakeAmp = TU.fx.shake.killPt * (e.k === 'dbunBig' || e.boss ? 3 : 1);   // render only (tuning fx.shake)
      if (def && def.onKill) def.onKill(e, E, why);
    } else if (def && def.onDamage) def.onDamage(e, E, n, why);
    return real;
  }
  function tryEX() {
    if (!S.moves.purr || S.purr.dashLeft > 0 || S.purr.banked < PU.exCostPips || P.carry >= 0) return false;
    S.purr.banked -= PU.exCostPips;
    var ea = aimNow();   // the EX goes where the stick aims, like the shot it replaces
    if (S.gun && S.gun.id === 'crossbow') {
      // Splinter Bolt (design v3): one bolt, 70 damage, pierces everything in its line. It is an EX, so it pays no pips back.
      var sp = spawnShot('splinter', ea, XB.ex.speedPtS, XB.ex.damage, XB.rangePt / XB.ex.speedPtS, XB.radiusPt * 1.4);
      sp.pierce = 999; sp.hit = [];
      ev('ex', { gun: 'crossbow', banked: S.purr.banked });
      playSfx('crossbow-shot');
      P.recoilF = S.frame; P.recoilSide = ea.s;
    } else if (S.gun) {
      var cw = ptl(PPR.cloud.widthPt), ch = ptl(PPR.cloud.heightPt);
      var cx0 = ea.s > 0 ? P.x + BODY_W * 0.4 : P.x - BODY_W * 0.4 - cw;
      var cl = { x0: cx0, x1: cx0 + cw, y0: P.y - ch * 0.15, y1: P.y - ch * 0.15 + ch, until: S.frame + Math.round(PPR.cloud.lifeS * FPS) };
      S.clouds.push(cl);
      var stall = S.frame + Math.round(PPR.cloud.stallS * FPS);
      for (var i = 0; i < S.ents.length; i++) {
        var e = S.ents[i];
        if (e.hp > 0 && !e.dead && !e.hidden && e.x0 !== undefined && enemyHit(e, cl.x0, cl.x1, cl.y0, cl.y1)) {
          S.lastHit = { x: (cl.x0 + cl.x1) * 0.5, y: (cl.y0 + cl.y1) * 0.5 };
          // A kind with onSneezeKnock (the Moth Usher) may take the cloud as a knock instead of damage: it returns true when it did.
          var dk = K[e.k];
          if (PPR.cloud.knocksMoths && dk && dk.onSneezeKnock && dk.onSneezeKnock(e, E)) continue;
          damage(e, PPR.cloud.damage, 'ex', { noPips: true });
          if (!e.dead) e.stallUntil = Math.max(e.stallUntil || 0, stall);   // never shortens a longer stall (the Old Sack's stagger)
        } else if (!e.hidden && e.x0 !== undefined && e.sneezes && e.x1 > cl.x0 && e.x0 < cl.x1 && e.y1 > cl.y0 && e.y0 < cl.y1) {
          var d = K[e.k];
          if (d && d.onSneeze) d.onSneeze(e, E);
        }
      }
      ev('ex', { gun: 'pepper', banked: S.purr.banked });
      playSfx('sneeze-cloud');
      P.recoilF = S.frame; P.recoilSide = ea.s;
    } else {
      var n = FLK.ex.buttons;
      for (var j = 0; j < n; j++) {
        var a = (n === 1 ? 0 : (j / (n - 1) - 0.5)) * FLK.ex.spreadDeg * 2 * Math.PI / 180;
        spawnShot('button', ea, FLK.ex.speedPtS, FLK.ex.damage, FLK.lifeS, FLK.radiusPt, a);
      }
      ev('ex', { gun: 'flick', banked: S.purr.banked });
      playSfx('flick-shot');
      P.recoilF = S.frame; P.recoilSide = ea.s;
    }
    return true;
  }
  // Body attacks: the Headbutt Dash lunge and the Purr Dash hurt what they touch, once per attack.
  function bodyAttackTick() {
    var dashing = S.purr.dashLeft > 0, lunge = P.hb.ph === 1;
    if (!dashing && !lunge) return;
    var serial = dashing ? 'd' + S.purr.serial : 'h' + P.hb.serial;
    var x0 = P.x - HURT_W * 0.5, x1 = P.x + HURT_W * 0.5 + (lunge ? P.facing * ptl(40) : 0);
    if (x1 < x0) { var t = x0; x0 = x1; x1 = t; }
    for (var i = 0; i < S.ents.length; i++) {
      var e = S.ents[i];
      if (!enemyHit(e, x0, x1, P.y, P.y + HURT_H) || e.bodyHit === serial) continue;
      e.bodyHit = serial;
      S.lastHit = { x: P.x + P.facing * BODY_W * 0.5, y: P.y + BODY_H * 0.5 };
      damage(e, dashing ? PU.dashDamage : HB_DAMAGE, dashing ? 'purr-dash' : 'headbutt', { noPips: dashing });
    }
  }
  function solidEntAt(x, y) {
    for (var i = 0; i < S.ents.length; i++) {
      var s = S.ents[i];
      if (!s.solid || s.hidden || s.x0 === undefined || s.oneWay) continue;
      if (x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1) return s;
    }
    return null;
  }
  function solidAt(x, y) { return !!solidEntAt(x, y); }
  // A bolt (Toothpick Crossbow) pierces: s.pierce enemies, each hit once (s.hit holds the ones it has already struck, because
  // it overlaps one enemy for several steps). A solid stops it, and a solid kind with onBolt (sponge, cork) lodges it as a peg.
  function shotsTick() {
    var close = ptl(PPR.closePt), range = ptl(PPR.rangePt);
    for (var i = S.shots.length - 1; i >= 0; i--) {
      var s = S.shots[i];
      s.x += s.vx * DT; s.y += s.vy * DT; s.life--;
      var dead = s.life <= 0 || s.y < -2;
      for (var j = 0; j < S.ents.length && !dead; j++) {
        var e = S.ents[j];
        if (!enemyHit(e, s.x - s.r, s.x + s.r, s.y - s.r, s.y + s.r)) continue;
        if (s.hit && s.hit.indexOf(e) >= 0) continue;
        var n = s.dmg;
        if (s.kind === 'pepper') {
          var d = Math.abs(s.x - s.x0);
          if (d > close) n *= 1 - (1 - PPR.farFrac) * Math.min(1, (d - close) / Math.max(1e-6, range - close));
        }
        S.lastHit = { x: s.x, y: s.y };
        e.nudgeF = S.frame; e.nudgeDx = s.vx >= 0 ? 1 : -1;   // render only: the knockback nudge (tuning fx.knock)
        damage(e, n, s.kind === 'button' ? 'ex' : s.kind, { noPips: s.kind === 'button' || s.kind === 'splinter' });
        if (s.hit) s.hit.push(e);
        s.pierce = (s.pierce || 1) - 1;
        if (s.pierce <= 0) dead = true;
      }
      if (!dead) {
        var se = solidEntAt(s.x, s.y);
        if (se) {
          dead = true;
          var sd = K[se.k];
          if (sd && sd.onBolt && (s.kind === 'crossbow' || s.kind === 'splinter')) sd.onBolt(se, s, E);
        }
      }
      if (dead) S.shots.splice(i, 1);
    }
    for (var c = S.clouds.length - 1; c >= 0; c--) if (S.clouds[c].until <= S.frame) S.clouds.splice(c, 1);
  }

  // ---------- hits and bells ----------
  // Design v3 health: three silver bells on Bobbin's scarf (four with the Extra hit assist). A hit knocks one off and gives
  // HIT_GRACE (1.2 s) of safety; the dash's dodge window and a Purr Dash's safe time also ignore hits. The last bell gone
  // restarts at the last night-light. (The old tumble and dazed rider is gone; Bobbin Breakaway is not built.)
  function maxBells() { return O.extraHit ? BELLS_ASSIST : BELLS; }
  function safeNow() { return P.graceUntil > S.frame || P.dodgeUntil > S.frame; }
  // opt.ignoreDodge: a hit the Headbutt Dash's 0.10 s dodge window cannot slip (the Ladle's jet: jump it, the dash cannot pass).
  // The 1.2 s safety after a hit still protects.
  function hit(scripted, why, opt) {
    void scripted;
    if (inTouch && !touchHurtOk) return;   // the contact reaches the pickup box but not the hurt box: a graze
    if (opt && opt.ignoreDodge ? P.graceUntil > S.frame : safeNow()) return;
    S.hits++;
    P.graceUntil = S.frame + HIT_GRACE;
    S.bells--;
    ev('hit', { why: why || '', bells: S.bells, action: S.bells > 0 ? 'bell' : 'restart' });
    S.shakeF = S.frame; S.shakeAmp = TU.fx.shake.hurtPt;   // render only (tuning fx.shake)
    if (S.bells > 0) { playSfx('rider-hit'); freeze('hurt', 'pair'); return; }
    restoreCheckpoint('hit');
  }

  // ---------- player physics ----------
  // Flutter: Bobbin only (he must be the leader). One per airtime.
  function tryFlutter() {
    if (P.leader !== 'bobbin') return false;
    if (P.fluttersLeft <= 0 || P.grounded || P.pounce !== 0) return false;
    P.fluttersLeft -= 1;
    P.flut = 1;
    P.vy = Math.sqrt(2 * G_RISE * FL_RISE);
    ev('flutter', {});
    playSfx('flutter-hover');
    purrAction('flutter');
    return true;
  }

  function doSwap() {
    if (S.frame < P.swapCool) return;
    P.swapFrom = P.leader;
    P.leader = P.leader === 'button' ? 'bobbin' : 'button';
    P.swapAt = S.frame;
    P.swapCool = S.frame + SWAP_COOL;
    if (P.leader !== 'button') cancelHeadbutt();   // Bobbin cannot headbutt: a lunge in progress ends where it is
    playSfx('swap-brothers');
  }

  // ---------- Headbutt (Button leading only) ----------
  // Phases (P.hb.ph): 1 lunge, 3 recover, 0 none (a hit-stop is a global freeze, see freeze()). It launches on its first frame with no wind-up
  // (audit "Takeoff response"). The lunge runs HB_ACTIVE moving steps at HB_SPEED, so its distance is
  // HB_SPEED * HB_ACTIVE * DT. A smash freezes the whole game for the headbutt row of the hit-stop table (no step runs, so
  // the lunge frames do not count down); the recover is HB_REC steps, during which no new Headbutt can start. All of it is
  // counted in fixed steps, so the game-speed and extra-hit assists leave every number as it is.
  function hbNotify(type, ent) {
    for (var i = 0; i < HB_LISTEN.length; i++) HB_LISTEN[i]({ type: type, ent: ent || null, x: P.x, air: !P.grounded }, E);
  }

  function cancelHeadbutt() {
    var h = P.hb;
    h.ph = 0; h.left = 0; h.rec = 0; h.hold = false;
  }

  function startHeadbutt() {
    var h = P.hb;
    S.hbSerial++;
    h.ph = 1; h.left = HB_ACTIVE; h.rec = 0; h.age = 0; h.hits = 0; h.serial = S.hbSerial;
    h.hold = !P.grounded && !!HB.holdHeightInAir;
    // The next Headbutt may start HB_GAP steps from this one. Nothing that ends this Headbutt early (a Swap, a pounce,
    // a wall-kick, a bonk) gives the time back.
    P.hbNext = S.frame + HB_GAP;
    // The first HB_DODGE steps ignore hits (design v3 dodge window).
    P.dodgeUntil = Math.max(P.dodgeUntil, S.frame + HB_DODGE);
    // During a Purr Dash the lunge is no faster than the dash: the pair never beats the audit's 1.6x speed cap.
    h.speed = HB_SPEED;
    P.flut = 0;
    if (h.hold) P.vy = 0;
    // Full lunge speed on the first step: no ramp, so the distance is exactly speed times frames.
    // The lunge goes the way the brothers face and ignores the stick until it ends (SPEC, Movement rule 8).
    P.lockUntil = 0; P.easeF = 0;
    h.dir = P.facing;
    P.vx = h.dir * h.speed;
    ev('headbutt', { x: round3(P.x), air: !P.grounded });
    playSfx('headbutt-dash');
    hbNotify('start', null);
  }

  // Bobbin leads and the special is pressed on the ground: there is nothing for him to do, so say so, visibly.
  function refuseHeadbutt() {
    P.refuseF = HB_REFUSE;
    ev('headbutt-refused', { reason: 'bobbin' });
    playSfx('bobbin-bark');
  }

  // The special button: the leader decides the move.
  function special() {
    if (P.pounce !== 0) return;
    if (P.leader === 'button') {
      // A level without the Headbutt (Level 1) gives Button nothing to do here, and says nothing about it.
      if (!S.moves.headbutt) return;
      if (P.hb.ph !== 0) return;
      // Too soon after the last Headbutt: nothing happens, and the air allowance below is not spent.
      if (S.frame < P.hbNext) return;
      // Airborne, a Headbutt is spent like a Flutter: HB_PER_AIR per airtime, refreshed where Flutter is (landing,
      // a jump, wall-kick, bounce). Otherwise it could be chained across any pit. A press while spent does nothing.
      if (!P.grounded) { if (P.hbAirLeft <= 0) return; P.hbAirLeft--; }
      startHeadbutt();
      return;
    }
    if (!P.grounded) tryFlutter();
    // A level without the Headbutt (Level 1) teaches no Headbutt, so Bobbin is not refused for one either: the press on
    // the ground does nothing there, exactly as before the move existed.
    else if (S.moves.headbutt) refuseHeadbutt();
  }

  // Start of a step: moves the Headbutt through its phases.
  function hbTick() {
    var h = P.hb;
    if (h.ph === 0) return;
    h.age++;
    // The dash is over: the follow phase carries followPtS and eases it to run speed over HB_REC steps (moveToward's ease).
    if (h.ph === 1 && h.left <= 0) { h.ph = 3; h.rec = HB_REC; P.vx = h.dir * HB_FOLLOW; P.easeF = HB_REC; }
    if (h.ph === 3) { if (h.rec <= 0) h.ph = 0; else h.rec--; }
  }

  // Before this step's move: what is in front of the head breaks (a smashable) or slides away (a shoveable). A
  // smashed solid is hidden first, so it no longer blocks the lunge.
  function hbZone() {
    var h = P.hb, front = P.x + h.dir * BODY_W * 0.5, reach = Math.max(HB_REACH, h.speed * DT);
    for (var i = 0; i < S.ents.length; i++) {
      var e = S.ents[i];
      if (e.hidden || e.x0 === undefined) continue;
      var def = K[e.k];
      if (!def || (!def.smashable && !def.shove)) continue;
      if (!(P.y + BODY_H > e.y0 + EPS && P.y < e.y1 - EPS)) continue;
      // What is in front of the head, the way the lunge goes: to the right, or mirrored to the left.
      if (h.dir > 0 ? !(e.x1 > front - EPS && e.x0 < front + reach) : !(e.x0 < front + EPS && e.x1 > front - reach)) continue;
      if (def.smashable && (typeof def.smashable !== 'function' || def.smashable(e))) smashEnt(e, def);
      else if (def.shove && e.shoveSer !== h.serial) shoveEnt(e);
    }
  }

  function smashEnt(e, def) {
    var h = P.hb, cx = (e.x0 + e.x1) * 0.5, cy = (e.y0 + e.y1) * 0.5;
    e.smashed = 1; e.hidden = true;
    applyTargetEffects(e);
    h.hits++;
    freeze('headbutt', e);   // the hit-stop row: the crumbs fly and the crust trembles while the game holds
    ev('smash', { id: e.id, kind: e.k, x: round3(cx), air: !P.grounded });
    if (def.onSmash) def.onSmash(e, E);
    playSfx(def.smashSfx || 'scissor-crunch');
    if (!O.reduceShake) S.kickUntil = S.frame + HB_KICK_F;
    S.fx.push({ k: 'crumb', x: cx, y: cy, w: e.x1 - e.x0, h: e.y1 - e.y0, f0: S.frame });
    if (!P.grounded) purrAction('headbutt');
    hbNotify('smash', e);
  }

  function shoveEnt(e) {
    e.shoveSer = P.hb.serial; e.shoveLeft = HB_SHOVE_F;
    e.shoveDir = P.hb.dir;   // it slides the way the head was going: away from the player, left or right
    ev('shove', { id: e.id, kind: e.k, x: round3((e.x0 + e.x1) * 0.5), air: !P.grounded });
    playSfx('pounce-land');
    if (!P.grounded) purrAction('headbutt');
    hbNotify('shove', e);
  }

  // A shoved object starts at HB_SHOVE_V and slows to a stop over HB_SHOVE_F steps (a straight-line ease), stopping
  // early at a solid on the side it is travelling toward. It slides the way the Headbutt went (e.shoveDir, 1 right or
  // -1 left) and carries whatever stands on it (e.dx, signed).
  function shoveStep(e) {
    var dir = e.shoveDir || 1;
    var d = HB_SHOVE_V * (e.shoveLeft / HB_SHOVE_F) * DT;   // the distance this step, never negative
    for (var j = 0; j < S.ents.length; j++) {
      var s = S.ents[j];
      if (s === e || !s.solid || s.hidden || s.x0 === undefined) continue;
      if (!(e.y1 > s.y0 + EPS && e.y0 < s.y1 - EPS)) continue;
      if (dir > 0) {
        if (s.x0 >= e.x1 - EPS && s.x0 < e.x1 + d) { d = Math.max(0, s.x0 - e.x1); e.shoveLeft = 1; }
      } else if (s.x1 <= e.x0 + EPS && s.x1 > e.x0 - d) { d = Math.max(0, e.x0 - s.x1); e.shoveLeft = 1; }
    }
    d *= dir;
    e.x0 += d; e.x1 += d;
    if (e.x !== undefined) e.x += d;
    e.dx = d;
    e.shoveLeft--;
  }

  // A solid that cannot be smashed stops the lunge: a short stumble (the recover) and no hit-stop.
  function hbBonk(s) {
    var h = P.hb;
    h.ph = 3; h.rec = Math.max(0, HB_BONK_REC - 1); h.hold = false;
    P.vx = 0;
    ev('headbutt-bonk', { id: s.id, kind: s.k, x: round3(P.x) });
    playSfx('pounce-land');
    hbNotify('bonk', s);
  }

  // Steps still to wait: 0 means the next press starts a Headbutt (the step counter is that of the step just run).
  function hbCooldown() { return Math.max(0, P.hbNext - S.frame - 1); }

  function hbInfo() {
    var h = P.hb;
    return { phase: ['none', 'lunge', 'retired', 'recover'][h.ph], frame: h.ph === 0 ? 0 : h.age, hits: h.hits,
      lungeLeft: h.ph === 0 ? 0 : Math.max(0, h.left), refuseFrames: P.refuseF,
      cooldownFrames: hbCooldown() };
  }

  // ---------- Purr ----------
  // Purr meter (design v3): PU_STEPS pips. One pip per PU_DMG damage dealt (E.dealt) and one per coral pounce (a pounce on a
  // surface that reacts to it). The old air-action chain (wall-kick, Flutter, Headbutt hits) no longer fills it, so
  // purrAction ignores every action but the pounce. EX costs exCostPips, the Purr Dash all PU_STEPS.
  function addPip(why) {
    var p = S.purr;
    if (!S.moves.purr || p.dashLeft > 0 || p.banked >= PU_STEPS) return;
    p.banked++;
    ev('purr', { why: why, chain: 0, banked: p.banked, value: round3(p.banked / PU_STEPS), step: true });
    if (p.banked >= PU_STEPS) { ev('purr-full', {}); playSfx('purr-meter-full'); }
  }
  function purrAction(why) { if (why === 'pounce') { addPip(why); refillGun(); } }
  function purrBreak(why) { void why; }
  function dealt(n) {
    var p = S.purr;
    p.dmg += n;
    while (p.dmg >= PU_DMG) { p.dmg -= PU_DMG; addPip('damage'); }
  }

  // The dash blows the Hush front back, takes the pair to PU_SPEED for PU_DASH_F steps, then eases back over PU_EASE.
  // If a Swap was pressed as part of the same gesture (a long press, or Swap then Special), it is taken back so the
  // leader is the one it was before.
  function startPurrDash() {
    var p = S.purr;
    if (P.swapHold > 0 && P.swapAt >= S.frame - P.swapHold + 1 && P.swapAt < S.frame) {
      P.leader = P.swapFrom; P.swapCool = 0;
      // Taking the Swap back is a Swap like any other: if Bobbin becomes the leader again, a Headbutt that Button started
      // in between ends where it is (Bobbin cannot headbutt), exactly as in doSwap. Without this the lunge, hit-stop and
      // recover would run on with Bobbin leading.
      if (P.leader !== 'button') cancelHeadbutt();
    }
    var hushFrom = S.hush.x;
    // A lunge already running (Special, then the dash a step later) comes down to the dash speed at once, and so does the
    // speed still easing off a lunge: the pair never goes faster than the dash while it lasts.
    if (P.hb.speed > PU_SPEED) P.hb.speed = PU_SPEED;
    if (Math.abs(P.vx) > PU_SPEED) P.vx = (P.vx < 0 ? -1 : 1) * PU_SPEED;
    // The dash goes the way the brothers face when it starts and cannot be turned (SPEC, Movement rule 11).
    P.easeF = 0;
    p.banked = 0; p.chain = 0; p.dashLeft = PU_DASH_F; p.serial++;
    P.dodgeUntil = Math.max(P.dodgeUntil, S.frame + Math.round(PU.dashSafeS * FPS));   // 1.0 s safe
    S.hush.x -= PU_PUSH;
    S.hush.slack += PU_PUSH;   // the leash gives way by as much, or it would pull the front straight back
    ev('purr-dash', { x: round3(P.x), pushKL: PU_PUSH, hushFrom: round3(hushFrom), hushX: round3(S.hush.x), durationS: PU.dashDurationS });
    playSfx('purr-dash');
    for (var i = 0; i < PURR_LISTEN.length; i++) PURR_LISTEN[i]({ x: P.x, durationS: PU.dashDurationS }, E);
  }

  function purrTick() {
    var p = S.purr;
    if (p.dashLeft <= 0) return;
    p.dashLeft--;
    if (p.dashLeft <= 0) { P.easeF = PU_EASE; ev('purr-dash-end', {}); }   // speed eases back over 0.4 s (audit)
  }

  function purrInfo() {
    var p = S.purr, dashing = p.dashLeft > 0;
    return { value: round3(dashing ? p.dashLeft / PU_DASH_F : p.banked / PU_STEPS), steps: PU_STEPS, banked: p.banked,
      chain: p.chain, full: p.banked >= PU_STEPS, dashing: dashing, dashLeftS: round3(p.dashLeft * DT),
      dashFramesLeft: p.dashLeft };
  }

  function takeoff(v, kind) {
    P.vy = v;
    P.grounded = false;
    P.airKind = kind;
    P.airF = 0;
    P.cutDone = false;
    P.apexY = P.y;
    P.apexT = 0;
    P.jumpedSince = true;
    P.bufferUntil = -1;
    P.flut = 0;
    P.touchArm = kind === 'jump' && touchAutoOn();
    P.fluttersLeft = FL_PER_AIRTIME;
    P.hbAirLeft = HB_PER_AIR;
  }

  function landed() {
    var fallKLs = -P.vy;   // render only: how fast the pair was falling, for the landing dust (tuning fx.dust)
    P.grounded = true;
    P.vy = 0;
    if (fallKLs > TU.fx.dust.minFallKLs) { P.dustF = S.frame; P.dustPow = Math.min(1, fallKLs / TU.fx.dust.fullFallKLs); }
    P.airKind = 'none';
    P.touchArm = false;
    P.fluttersLeft = FL_PER_AIRTIME;
    P.hbAirLeft = HB_PER_AIR;
    P.flut = 0;
    P.jumpedSince = false;
    P.lastGroundF = S.frame;
    purrBreak('land');
  }

  // The pounce cone: the angle from straight down between the pounce's start (where Down was pressed) and a landing at (x, feetY).
  // Inside when it is at most maxAngleDeg (the boundary counts), or when the drop is under coneMinDropKL (too short to judge).
  function pounceCone(x, feetY) {
    var dx = Math.abs(x - P.pounceX0), dy = P.pounceY0 - feetY;
    var deg = dy > 1e-9 ? Math.atan2(dx, dy) * 180 / Math.PI : (dx > 1e-9 ? 90 : 0);
    return { deg: deg, drop: dy, inCone: dy < POUNCE_MIN_DROP || dx <= dy * POUNCE_ANGLE + 1e-9 };
  }
  // The live tell (render only, nothing in the sim reads it): while the pounce hangs or drops, the solid below the feet and whether a
  // landing there would count if the pair stopped moving sideways now; held through the hit-stop, cleared when the bounce starts.
  function updatePounceTell() {
    if (P.pounce === 3 && S.pounceTell) return;
    S.pounceTell = null;
    if (P.pounce !== 1 && P.pounce !== 2) return;
    var best = -1e9, idx = -1, solids = S.ents;
    for (var j = 0; j < solids.length; j++) {
      var s2 = solids[j];
      if (!s2.solid || s2.hidden || s2.x0 === undefined || !solidOverlapX(s2)) continue;
      if (P.y >= s2.y1 - EPS && s2.y1 > best) { best = s2.y1; idx = j; }
    }
    if (idx >= 0) S.pounceTell = { idx: idx, ok: pounceCone(P.x, best).inCone };
  }
  // Touch auto-pounce (PLAYTEST, tuning pounce.touchAuto): on the touch layer, with the option on, a jump counts as the pounce input on the
  // way down when the solid right under the feet is a coral surface that still answers (its kind has onPounce, and its coral() says it is
  // ready) and its top is at least minDropKL below the feet. Keyboard and controller never auto-pounce (they push Down).
  function touchAutoOn() { return !!O.touchPounce && inputSrc === 'touch'; }
  function coralBelow() {
    var best = -1e9, hit = null, solids = S.ents;
    for (var j = 0; j < solids.length; j++) {
      var s2 = solids[j];
      if (!s2.solid || s2.hidden || s2.x0 === undefined || !solidOverlapX(s2)) continue;
      if (P.y >= s2.y1 - EPS && s2.y1 > best) { best = s2.y1; hit = s2; }
    }
    if (!hit || P.y - hit.y1 < TOUCH_AUTO.minDropKL) return null;
    var kd = hit.k && K[hit.k];
    return (kd && kd.onPounce && (!kd.coral || kd.coral(hit))) ? hit : null;
  }
  function touchPounceNow(throwHeld) {
    if (!P.touchArm || !touchAutoOn()) return false;
    if (P.grounded || P.pounce !== 0 || P.vy >= 0 || P.hb.ph !== 0 || P.flut !== 0 || S.purr.dashLeft > 0) return false;
    if (throwHeld && P.carry >= 0) return false;
    if (!coralBelow()) return false;
    P.touchArm = false;
    ev('auto-pounce', {});
    return true;
  }
  function solidOverlapX(s) { return P.x + BODY_W * 0.5 > s.x0 + EPS && P.x - BODY_W * 0.5 < s.x1 - EPS; }

  // One step of horizontal speed toward vt (signed KL/s). The size of the step depends on what the move is: speeding up,
  // slowing down, turning round, or the Purr Dash easing out. All are constants per step (see the top of this file), so
  // time to top speed, stop distance and turn-around are exact. In the air only speeding up and turning are scaled by
  // airControlRatio; slowing down (letting go, or going from a run to a walk) bleeds at the air-release rate.
  function moveToward(vx, vt) {
    var grounded = P.grounded, rate;
    var st = vt === 0 ? 0 : (vt < 0 ? -1 : 1);
    var sameWay = st === 0 || vx === 0 || (vx < 0) === (vt < 0);
    // A turn is one move at the turn rate from the old way to the new top speed, straight through zero: turnTo remembers
    // that it is under way, so the step that lands exactly on zero does not fall back to the (slower) start-up rate.
    if (!sameWay) P.turnTo = st;
    else if (P.turnTo !== st) P.turnTo = 0;
    if (P.easeF > 0 && sameWay && Math.abs(vx) > Math.abs(vt) + EPS) rate = (Math.abs(vx) - Math.abs(vt)) / P.easeF;
    else if (vt === 0) rate = grounded ? D_RATE : R_RATE;
    else if (P.turnTo !== 0) rate = grounded ? T_RATE : T_AIR;
    else if (Math.abs(vt) > Math.abs(vx)) rate = grounded ? A_RATE : A_RATE * AIR_CTRL;
    else rate = grounded ? D_RATE : R_RATE;
    if (P.easeF > 0) P.easeF--;
    if (grounded && S.slick < 1) rate *= S.slick;
    var d = vt - vx, out;
    if (d > rate) out = vx + rate;
    else if (d < -rate) out = vx - rate;
    else { out = vt; P.turnTo = 0; }
    return out;
  }

  // The stick, read once at the start of a step, before any press is handled (so a throw or a Headbutt on the same step
  // goes the way the stick points). A dead zone (input.deadzone), then walk below the threshold and run from it. Both
  // edges are Schmitt triggers on the raw merged axis (P.moving, P.gaitRun are per-player state): motion starts above
  // input.deadzone and stops only below input.deadzoneRelease; run starts at run.stickThreshold and ends only below
  // run.stickReleaseThreshold. So a stick resting on an edge cannot flip the target speed on noise (the camera is locked
  // to the player, so that would judder the whole picture). The step between walk and run is still a step, not a blend.
  // Keyboard and d-pad are digital (1.0), so they always run. No input stands still. The facing is the sign of the stick
  // while it is moving and is kept when it lets go (SPEC, Movement rules 1 and 2). It is not changed during a Headbutt
  // (lunge, hit-stop and recover), a wall-kick lock or a Purr Dash.
  function readStick() {
    var ax = IN.axisX, m = Math.abs(ax);
    P.moving = P.moving ? m >= DEADZONE_REL : m > DEADZONE;
    P.gaitRun = P.moving && (P.gaitRun ? m >= STICK_REL : m >= STICK);
    P.stickX = P.moving ? ax : 0;
    P.planted = P.moving && !P.gaitRun;
    P.duck = P.grounded && IN.axisY > 0.5 && P.hb.ph === 0 && P.pounce === 0 && !P.gaitRun;
    P.stick = Math.abs(P.stickX);
    if (P.stickX !== 0 && P.hb.ph === 0 && P.lockUntil <= S.frame && S.purr.dashLeft <= 0 && !(IN.mask & M_AIMLOCK)) P.facing = P.stickX > 0 ? 1 : -1;
  }

  function stepPlayer(jumpP, jumpH, specP, throwHeld, swapP, downP, swapH, purrP) {
    var f = S.frame;
    var solids = S.ents;

    // ride moving platforms
    if (P.grounded && P.rideEnt >= 0) {
      var rd = solids[P.rideEnt];
      if (rd && rd.dx) P.x += rd.dx;
      if (rd && rd.dy) P.y += rd.dy;   // a rising bubble carries the pair up (the kind sets dy each step)
    }

    if (P.refuseF > 0) P.refuseF--;

    // Purr Dash, once the meter is full: the Purr button, Swap and Special together (on the same step, or Special
    // pressed while Swap is already held), or Swap held for the long-press time. It comes before Swap and Special so
    // that the chord is the dash and nothing else. The chord is Special PRESSED while Swap is HELD: a Swap pressed on
    // the same step is held on that step, so both-on-one-step is covered. Special pressed a step or more before Swap
    // has already done its move by then (nothing can take a Flutter back), so that order is not a chord and the Swap
    // is a plain Swap; the Purr button and the long press are the sure ways.
    P.swapHold = swapH ? P.swapHold + 1 : 0;
    if (S.moves.purr && S.purr.banked >= PU_STEPS && S.purr.dashLeft <= 0) {
      var chord = specP && swapH;
      if (purrP || chord || (swapH && P.swapHold === PU_HOLD)) {
        startPurrDash();
        if (chord) { swapP = false; specP = false; }
      }
    }

    if (swapP) doSwap();
    if (specP) special();

    // Headbutt phases. A hit-stop step is spent standing still: only a buffered jump is kept.
    hbTick();

    var sx = P.stickX;
    var vt;
    if (P.hb.ph === 1) {
      vt = P.hb.dir * P.hb.speed;
    } else if (S.purr.dashLeft > 0) {
      // The dash runs at 1.6 times top speed the way the brothers face. Holding back brakes to top speed, never below it,
      // and never reverses.
      vt = P.facing * PU_SPEED;
      if (sx !== 0 && (sx > 0) !== (P.facing > 0)) vt = P.facing * RUN;
    } else {
      // Plant (the stick between the dead zone and the run threshold) stands still and only aims; past it the pair runs.
      // Bobbin leading is 0.9x.
      vt = sx === 0 || !P.gaitRun ? 0 : (sx > 0 ? 1 : -1) * RUN * (P.leader === 'bobbin' ? BOBBIN_MULT : 1) * S.slow;   // S.slow: a soft surface (E.slow)
    }

    // jump starts: buffer on the ground, coyote after a ledge, wall-kick against a wall
    if (jumpP) P.bufferUntil = f + BUFFER();
    if (P.grounded) {
      if (f <= P.bufferUntil) { takeoff(V0, 'jump'); playSfx('kitten-jump'); }
    } else if (jumpP && !P.jumpedSince && (f - P.lastGroundF) <= COYOTE()) {
      takeoff(V0, 'jump'); playSfx('kitten-jump');
    } else if (jumpP && P.wallSide !== 0 && (f - P.wallTouchF) <= WK_COYOTE) {
      var away = -P.wallSide * WK_AWAY;
      takeoff(V0, 'jump');
      P.vx = away;
      P.facing = away > 0 ? 1 : -1;   // the facing flips away on the kick frame (SPEC, Movement rule 5)
      P.lockUntil = f + WK_LOCK;
      P.fluttersLeft = FL_PER_AIRTIME;
      P.hbAirLeft = HB_PER_AIR;
      cancelHeadbutt();
      playSfx('kitten-jump');
      purrAction('wallkick');
    }

    // pounce: airborne Down past the stick threshold, with no throw held (or, on touch, the auto-pounce over a coral surface)
    if (!downP && touchPounceNow(throwHeld)) downP = true;
    if (downP && !P.grounded && P.pounce === 0 && !(throwHeld && P.carry >= 0)) {   // Throw held only blocks it when an object is in the paws (a throw down)
      P.pounce = 1; P.pounceF = POUNCE_HANG; P.flut = 0;
      P.pounceX0 = P.x; P.pounceY0 = P.y;
      cancelHeadbutt();
    }

    // Headbutt: smash or shove what is in front of the head, before the move so a smashed solid cannot block it.
    if (P.hb.ph === 1) hbZone();

    // horizontal speed and move
    var vxOld = P.vx;
    if (P.hb.ph === 1) P.vx = vt;                   // the lunge is at full speed from its first step
    else if (P.lockUntil <= f) P.vx = moveToward(P.vx, vt);   // the wall-kick lock holds the speed it started with
    var dxStep = (vxOld + P.vx) * 0.5 * DT;
    P.x += dxStep;
    // Footsteps (audio only, tuning fx.step): grounded and moving fast enough, one step sound per cadence. SND.play direct,
    // no event: an sfx event's rounded t would fall off the 1/HZ grid test 12 walks.
    if (P.grounded && P.pounce === 0 && P.hb.ph === 0 && Math.abs(P.vx) > TU.fx.step.minVxKLs && S.frame - P.stepF >= TU.fx.step.everyFrames) {
      P.stepF = S.frame;
      SND.play('sfx/' + TU.fx.step.sound, true);
    }
    // Render-only memo: the stride phase for the run frames, and a skid (slowing or turning on the ground from at least
    // skidSpeedFrac of top speed).
    var av = Math.abs(P.vx), avOld = Math.abs(vxOld);
    P.phase += av * DT * 12 / RUN;
    if (av < avOld - EPS || vxOld * P.vx < 0) { if (!P.skidOn) { P.skidOn = true; P.skidPeak = avOld; } }
    else { P.skidOn = false; P.skidPeak = av; }
    P.skid = P.grounded && P.skidOn && P.hb.ph === 0 && S.purr.dashLeft <= 0 && P.skidPeak >= SKID_FRAC * RUN - EPS;

    // horizontal push-out against solids the body overlaps
    var prevX = P.x - dxStep, bonked = null;
    for (var i = 0; i < solids.length; i++) {
      var s = solids[i];
      if (!s.solid || s.hidden || s.x0 === undefined || s.oneWay) continue;   // a one-way pad (Climb) is passed through from the side and below
      if (!(P.y + BODY_H > s.y0 + EPS && P.y < s.y1 - EPS)) continue;
      if (!solidOverlapX(s)) continue;
      // Pushed out of a solid's near side: the speed into it is gone (so a wall reads as standing, not as running on the spot).
      var sk = K[s.k];
      if (prevX + BODY_W * 0.5 <= s.x0 + EPS) {
        P.x = s.x0 - BODY_W * 0.5;
        if (P.vx > 0) P.vx = 0;
        // A shoveable solid never bonks the lunge (SPEC "Headbutt"): it is the thing being shoved. The lunge is faster
        // than a shoved object, so the head catches it up; the push-out above holds the player behind it and the lunge
        // runs its full steps. Only a solid that is neither smashable nor shoveable ends the lunge.
        if (!bonked && !(sk && sk.shove) && P.hb.ph === 1 && P.hb.dir > 0) bonked = s;
      } else if (prevX - BODY_W * 0.5 >= s.x1 - EPS) {
        P.x = s.x1 + BODY_W * 0.5;
        if (P.vx < 0) P.vx = 0;
        if (!bonked && !(sk && sk.shove) && P.hb.ph === 1 && P.hb.dir < 0) bonked = s;
      }
    }
    // The level starts at x 0: there is nothing to walk back into.
    if (P.x < BODY_W * 0.5) { P.x = BODY_W * 0.5; if (P.vx < 0) P.vx = 0; }
    // A lunge step is spent; a solid that stopped it ends the lunge.
    if (P.hb.ph === 1) { P.hb.left--; if (bonked) hbBonk(bonked); }

    // air frame count: the takeoff step is air frame 1
    if (!P.grounded) P.airF++;

    // vertical
    var vy0 = P.vy, vy1 = 0, dy = 0;
    if (P.hb.ph === 1 && P.hb.hold) {           // an air Headbutt goes straight: no gravity for the lunge
      vy0 = 0; vy1 = 0; dy = 0;
    } else if (P.pounce === 1) {                // hang
      P.pounceF--;
      vy0 = 0; vy1 = 0;
      if (P.pounceF <= 0) P.pounce = 2;
    } else if (P.pounce === 2) {                // drop
      vy1 = -POUNCE_DROP;
      dy = (vy0 + vy1) * 0.5 * DT;
    } else if (P.pounce === 3) {                // hitstop on impact, then the bounce
      P.pounceF--;
      vy0 = 0; vy1 = 0;
      if (P.pounceF <= 0) {
        P.pounce = 0;
        var h = jumpH ? BOUNCE_HELD : BOUNCE;
        takeoff(Math.sqrt(2 * G_RISE * h), 'bounce');
        ev('bounce', { height: h });
        P.dustF = S.frame; P.dustPow = 1;   // the pounce burst, render only (tuning fx.dust)
        if (P.pounceReact) purrAction('pounce');
        P.pounceReact = false;
        // Lift off on this very step, like a jump takeoff: gravity acts from the takeoff speed. (With dy left at 0 the
        // ground check below landed the player again at once, so a floor pounce never actually bounced.)
        vy0 = P.vy;
        vy1 = Math.max(vy0 - G_RISE * DT, -MAX_FALL);
        dy = (vy0 + vy1) * 0.5 * DT;
      }
    } else if (P.flut === 2) {                  // flutter hover, falling at FL_FALL
      vy1 = -FL_FALL;
      P.hoverLeft--;
      if (P.hoverLeft <= 0) P.flut = 0;
      dy = (vy0 + vy1) * 0.5 * DT;
    } else if (!P.grounded) {
      // variable jump: cut on release after the minimum hold, while still rising
      if (P.airKind === 'jump' && !P.cutDone && !jumpH && P.airF > CUT_MIN && vy0 > 0) {
        vy0 *= CUT; P.cutDone = true;
      }
      var g;
      if (P.flut === 1 && vy0 > 0) g = G_RISE;
      else if (vy0 < 0) g = G_FALL;
      else if (P.airKind === 'jump' && jumpH && Math.abs(vy0) < FLOAT_VY && S.apexFloat) g = G_RISE * FLOAT_MULT;
      else g = G_RISE;
      vy1 = Math.max(vy0 - g * DT, -(IN.axisY > 0.5 ? MAX_FALL_DOWN : MAX_FALL));
      if (P.flut === 1 && vy1 <= 0) { P.flut = 2; P.hoverLeft = FL_HOVER; vy1 = -FL_FALL; }
      dy = (vy0 + vy1) * 0.5 * DT;
    }
    P.vy = vy1;

    var prevFeet = P.y, newFeet = prevFeet + dy;
    var landIdx = -1;
    if (dy <= 0) {
      var best = -1e9;
      for (var j = 0; j < solids.length; j++) {
        var s2 = solids[j];
        if (!s2.solid || s2.hidden || s2.x0 === undefined || !solidOverlapX(s2)) continue;
        if (prevFeet >= s2.y1 - EPS && newFeet <= s2.y1 + EPS && s2.y1 > best) { best = s2.y1; landIdx = j; }
      }
      P.y = landIdx >= 0 ? best : newFeet;
    } else {
      var head = P.y + BODY_H, newHead = head + dy, ceil = 1e9, bonk = false;
      for (var k = 0; k < solids.length; k++) {
        var s3 = solids[k];
        if (!s3.solid || s3.hidden || s3.x0 === undefined || s3.oneWay || !solidOverlapX(s3)) continue;
        if (head <= s3.y0 + EPS && newHead >= s3.y0 - EPS && s3.y0 < ceil) { ceil = s3.y0; bonk = true; }
      }
      if (bonk) { P.y = ceil - BODY_H; P.vy = 0; } else P.y = newFeet;
    }

    if (landIdx >= 0) {
      if (P.pounce === 2) {
        // pounce impact: feet on the surface, hitstop, then the bounce (still airborne)
        P.pounce = 3; P.pounceF = POUNCE_STOP; P.vy = 0;
        var ls = solids[landIdx];
        // Only a surface that answers the pounce (its kind has onPounce, and it did not return false) lets the bounce carry
        // the Purr chain on. Any other surface, the floor first of all, is touching down: the chain ends here, and the bounce
        // that follows does not count.
        // The cone (design rule 7): from the Down press to the feet on the surface, 30 degrees off straight down at most. A pounce
        // outside it is only a landing: onPounce is not called, so no wake, no crack, no pip and no refill; the bounce still happens.
        var cone = pounceCone(P.x, P.y);
        P.pounceDeg = cone.deg; P.pounceInCone = cone.inCone;
        P.pounceReact = cone.inCone && !!(ls.k && K[ls.k] && K[ls.k].onPounce && K[ls.k].onPounce(ls, E) !== false);
        S.pounceTell = { idx: landIdx, ok: cone.inCone };
        ev('pounce', { deg: round3(cone.deg), drop: round3(cone.drop), inCone: cone.inCone, react: P.pounceReact, id: ls.id });
        if (!P.pounceReact) purrBreak('land');
        playSfx('pounce-land');
      } else if (P.pounce === 0) {
        if (!P.grounded) {
          landed();
          P.airtime = P.airF * DT;
        }
        P.rideEnt = landIdx;
      }
    } else if (P.grounded && P.pounce !== 3) {
      // still standing on something?
      var sup = -1;
      for (var m = 0; m < solids.length; m++) {
        var s4 = solids[m];
        if (!s4.solid || s4.hidden || s4.x0 === undefined || !solidOverlapX(s4)) continue;
        if (Math.abs(s4.y1 - P.y) < 1e-4) { sup = m; break; }
      }
      if (sup >= 0) P.rideEnt = sup;
      else { P.grounded = false; P.rideEnt = -1; P.airKind = 'fall'; P.airF = 0; P.vy = 0; }
    }

    if (!P.grounded) {
      P.airtime = P.airF * DT;
      if (P.y > P.apexY) { P.apexY = P.y; P.apexT = P.airF * DT; }
    }

    // wall contact (for wall-kick)
    P.wallSide = 0;
    for (var w = 0; w < solids.length; w++) {
      var sw = solids[w];
      if (!sw.solid || sw.hidden || !sw.wall || sw.x0 === undefined) continue;
      if (sw.y1 - sw.y0 < WK_MIN_H) continue;
      if (!(P.y + WK_CONTACT < sw.y1 && P.y + BODY_H - WK_CONTACT > sw.y0)) continue;
      if (Math.abs(P.x + BODY_W * 0.5 - sw.x0) <= WK_GRACE + EPS) { P.wallSide = 1; P.wallTouchF = f; break; }
      if (Math.abs(P.x - BODY_W * 0.5 - sw.x1) <= WK_GRACE + EPS) { P.wallSide = -1; P.wallTouchF = f; break; }
    }
    if (P.grounded) P.lastGroundF = f;
  }

  // ---------- entity updates ----------
  function updateEntities() {
    for (var i = 0; i < S.ents.length; i++) {
      var e = S.ents[i];
      if (e.hidden) continue;
      var def = K[e.k];
      if (def && def.step) def.step(e, E);
      if (e.k === 'box') {
        if (e.state === 'flying') flyStep(e);
        else if (e.state === 'carried') carriedPlace(e);
        else if (e.state === 'falling') fallStep(e);
      }
      if (e.k === 'cog' || e.k === 'ribbon') { if (e.ringF > 0) e.ringF--; }
      if (e.hurtF > 0) e.hurtF--;
      if (e.shoveLeft > 0) shoveStep(e);
      else if (e.dx && e.shoveSer !== undefined) e.dx = 0;
    }
  }

  function touchEntities() {
    var px0 = P.x - BODY_W * 0.5, px1 = P.x + BODY_W * 0.5, py0 = P.y, py1 = P.y + touchHeight();
    var hx0 = P.x - HURT_W * 0.5, hx1 = P.x + HURT_W * 0.5, hy1 = P.y + hitHeight();
    for (var i = 0; i < S.ents.length; i++) {
      var e = S.ents[i];
      if (e.hidden || e.x0 === undefined) continue;
      var def = K[e.k];
      if (!def || !def.touch) continue;
      if (px1 > e.x0 && px0 < e.x1 && py1 > e.y0 && py0 < e.y1) {
        touchHurtOk = hx1 > e.x0 && hx0 < e.x1 && hy1 > e.y0 && py0 < e.y1;
        inTouch = true;
        try { def.touch(e, E); } finally { inTouch = false; touchHurtOk = true; }
      }
    }
  }

  // Hush: creeps from the left at hush.creepKLs, on a leash of hush.maxBehindKL, faster (chaseKLs) in a marked chase, frozen by pauseHush.
  function updateHush() {
    if (S.L.hush && S.L.hush.off) return;   // Level 2 climbs: the fog is the rising suds (an entity), not a front from the left
    if (!S.hush.chase && P.x >= S.chaseX) {
      S.hush.chase = true;
      S.hush.x = Math.max(S.hush.x, P.x - HUSH.chaseGapKL);
      playTrack(S.music.chase || S.music.main, true);
    }
    if (!O.pauseHush) {
      // A Stage never lets the Hush creep (design v3: the Hush chases only in marked chases); the leash still drags the front along.
      if (!(S.L.hush && S.L.hush.creep === false)) S.hush.x += (S.hush.chase ? HUSH.chaseKLs : HUSH.creepKLs) * DT;
      // The leash: the front is never more than maxBehindKL behind the player (plus the Purr Dash pushes banked since
      // the last night-light), so standing still is punished the same way anywhere in the level. Pause Hush freezes the
      // creep and the leash together.
      var near = P.x - (LEASH + S.hush.slack);
      if (S.hush.x < near) S.hush.x = near;
    }
    // Hiss: a sound cue only. It sounds once when the chase starts and once when the Hush gets close.
    if (!S.hissed && (S.hush.chase || P.x - S.hush.x <= HUSH.hissWithinKL)) {
      S.hissed = true;
      playSfx('hush-wave-loop');
    }
    if (S.hush.x >= P.x - HURT_W * 0.5) hit(false, 'hush');
  }

  function updateRider() {
    if (P.rider !== 'dazed') return;
    if (S.frame < P.dazedUntil) return;
    var beat = Math.floor(S.simT / S.beatS);
    if (beat !== S.beatIdx) {
      S.beatIdx = beat;
      P.rider = 'together';
      playSfx('bobbin-happy-chirp');
    }
  }

  // ---------- inputs ----------
  // Each fixed step: one mask, one stick X, one stick Y (positive = down), one throw direction.
  function mergeInputs() {
    pollGamepad();
    if (replay) {
      var entry = replay.steps[replayIdx];
      replayIdx++;
      if (entry) {
        IN.mask = entry[0]; IN.axisX = entry[1] / 1000; IN.axisY = entry[2] / 1000; IN.throwDir = entry[3];
        pendingMask = 0; pendingDir = -1;
        return;
      }
      // The log has ended: held inputs clear (SPEC, Test hook).
      replay = null;
      script = { mask: 0, axisX: null, axisY: null, dir: -1 };
    }
    // Down is never taken from a button bit: it comes from the stick value (pounce, throw down).
    var mask = (dev.kb | dev.touch | dev.gp | script.mask | pendingMask | S.fzEdge) & ~M_DOWN;   // fzEdge: a button tapped and let go inside a freeze
    S.fzEdge = 0;
    // Each device is one entry in the max-magnitude merge. Digital Left/Right (and Down) are their own
    // entries, so a stick value given alongside them does not hide them.
    var scriptDigX = ((script.mask & M_RIGHT) ? 1 : 0) - ((script.mask & M_LEFT) ? 1 : 0);
    var kbAxX = ((dev.kb & M_RIGHT) ? 1 : 0) - ((dev.kb & M_LEFT) ? 1 : 0);
    var axX = 0, axY = 0, c;
    var cx = [dev.touchAxis, dev.gpX, script.axisX !== null ? script.axisX : 0, scriptDigX, kbAxX];
    for (c = 0; c < cx.length; c++) if (Math.abs(cx[c]) > Math.abs(axX)) axX = cx[c];
    var scriptDigY = (script.mask & M_DOWN) ? 1 : 0;
    var cy = [dev.gpY, dev.touchAxisY, script.axisY !== null ? script.axisY : 0, scriptDigY, (dev.kb & M_DOWN) ? 1 : 0];
    for (c = 0; c < cy.length; c++) if (Math.abs(cy[c]) > Math.abs(axY)) axY = cy[c];
    // Left and Right are set by any push past the dead zone; walk and run is decided from the stick value itself.
    if (axX > DEADZONE) mask |= M_RIGHT; else if (axX < -DEADZONE) mask |= M_LEFT;
    if (axY >= POUNCE_MIN) mask |= M_DOWN;
    // ArrowUp is Up; it jumps too unless X is held (X + Up is the lob).
    if ((mask & M_UP) && !(mask & M_THROW)) mask |= M_JUMP;
    var stickUp = axY <= -POUNCE_MIN;   // the stick pushed up when Throw is pressed is the lob, as ArrowUp is
    var dir = pendingDir >= 0 ? pendingDir : (((mask & M_UP) || stickUp) ? 1 : ((mask & M_DOWN) ? 2 : 0));
    if (script.dir >= 0 && (script.mask & M_THROW)) dir = script.dir;
    IN.mask = mask; IN.axisX = axX; IN.axisY = axY; IN.throwDir = dir;
    if (rec) rec.push([mask, Math.round(axX * 1000), Math.round(axY * 1000), dir]);
    pendingMask = 0; pendingDir = -1;
  }

  function setScriptMask(obj) {
    if (replay) return;   // a replay equals its log: script input is ignored while it runs
    var bits = [['left', M_LEFT], ['right', M_RIGHT], ['up', M_UP], ['down', M_DOWN], ['jump', M_JUMP],
      ['special', M_SPECIAL], ['throwBtn', M_THROW], ['swap', M_SWAP], ['pause', M_PAUSE], ['purr', M_PURR], ['aimLock', M_AIMLOCK]];
    for (var i = 0; i < bits.length; i++) {
      if (obj[bits[i][0]] !== undefined) {
        if (obj[bits[i][0]]) script.mask |= bits[i][1]; else script.mask &= ~bits[i][1];
      }
    }
    if (obj.axisX !== undefined) script.axisX = obj.axisX;
    else if (obj.left !== undefined || obj.right !== undefined) script.axisX = null;
    if (obj.axisY !== undefined) script.axisY = obj.axisY;
    else if (obj.down !== undefined) script.axisY = null;
    if (obj.throwDir !== undefined) script.dir = obj.throwDir;
  }

  // ---------- step ----------
  function screenPauseToggle() {
    if (S.screen === 'play') { S.screen = 'pause'; ev('pause', { on: true }); showScreen(); }
    else if (S.screen === 'pause') { S.screen = 'play'; ev('pause', { on: false }); showScreen(); }
  }

  // The page is hidden or loses focus, or a touch device turns to portrait: a running level pauses itself and lets go of
  // every held control. Never in test mode, so tests and route replays are untouched.
  function autoPause() {
    if (testMode || gate.up || !S || S.screen !== 'play') return;
    for (var id in touchPtr) delete touchPtr[id];
    kbDown = {};
    dev.kb = 0; dev.touch = 0; dev.touchAxis = 0; dev.touchAxisY = 0; dev.gp = 0; dev.gpX = 0; dev.gpY = 0;
    pendingMask = 0; pendingDir = -1;
    if (dom.stickRing) dom.stickRing.hidden = true;
    if (S.card) S.card.tap = false;   // a tap made just before the pause does not skip the opening on resume
    SND.hold(true);
    screenPauseToggle();
  }
  function isTouchDevice() { return navigator.maxTouchPoints > 0 || /[?&]touch=1/.test(location.search); }

  // ---------- cards (Level 3) ----------
  // A card is a full-screen overlay on the sim clock: it freezes the run (the step only counts the card's frames and reads
  // its input from the normal input mask, so a test or a recorded route drives it with ordinary presses). Kinds: 'title'
  // (the boss name card with the Pocket pick), 'freed' (the boss is freed), 'cut' (the Mother's-tail beat, a placeholder
  // card), 'act' (the end of Act I; the unlock paywall is a later milestone), 'scale' (the night-light scale moment: no text, no press,
  // it ends itself after scaleMoment.holdS). All text is catalog keys.
  var CRK = TU.combat.crackle;
  var CARD_FREED_F = Math.round(CRK.cards.freedS * FPS), CARD_CUT_F = Math.round(CRK.cards.cutS * FPS), CARD_MIN_F = Math.round(CRK.cards.minPressS * FPS);
  var CAM_LOCK_BLEND = DT / CRK.camLockEaseS;
  // The opening (design v3 Level 1, tuning.json "opening"): kind 'opening' is a self-ending card of six painted beats (opening.js) over the frozen
  // run. Any press (or a tap on the screen) after OP_SKIP_F steps skips it; it ends itself after OP_LEN_F. Either way it is saved as seen.
  var OP = TU.opening;
  var OP_BEAT_F = OP.beatsS.map(function (x) { return Math.round(x * FPS); });
  var OP_LEN_F = OP_BEAT_F.reduce(function (a, b) { return a + b; }, 0);
  var OP_SKIP_F = Math.round(OP.skipAfterS * FPS), OP_IRIS_F = Math.round(OP.irisInS * FPS), OP_FADE_F = Math.round(OP.fadeS * FPS);
  var OP_LETTER_F = Math.round(OP.letterS * FPS), OP_DIP_F = Math.round(OP.cutDipS * FPS);
  var OP_CAP_W = 0.62;   // the caption's widest share of the screen: clear of the touch buttons on the right
  var OP_KEYS = ['opening.tiptoe', 'opening.dare', 'opening.shrink', 'opening.key', 'opening.hush', 'opening.steam'];
  function openingBeat(f) {
    var i = 0, a = 0;
    while (i < OP_BEAT_F.length - 1 && f >= a + OP_BEAT_F[i]) { a += OP_BEAT_F[i]; i++; }
    return { i: i, start: a, u: Math.min(1, (f - a) / OP_BEAT_F[i]) };
  }
  // Sounds on the beats: Old Tock's chime on the dare, a pop with each squash-and-pop, a chirp for Mrs. Brewster.
  function openingCues(c, b) {
    if (b.i !== c.beat) { c.beat = b.i; if (b.i === 1) playSfx('old-tock-chime'); else if (b.i === 5) playSfx('bobbin-happy-chirp'); }
    if (b.i === 2) { var pp = window.BB_OPENING.POPS; while (c.pops < pp.length && b.u >= pp[c.pops]) { playSfx('enemy-pop'); c.pops++; } }
  }
  // Seen once, either way (a full viewing or a skip): the save keeps it so a replay skips at once.
  function finishOpening(skipped) {
    BB_SAVE.markSeen(SV.data, 'opening');
    SV.commit();
    ev('opening-end', { skipped: !!skipped, f: S.card ? S.card.f : 0 });
  }
  // The scale moment (design v3 Rule 3): a card of kind 'scale' lasts holdS, ends itself and draws no panel. The camera pulls back
  // (view.zoom 1 to zoomFar) over easeS, holds, and comes back over easeS. Reduce shake: no ease, the pulled-back view is a cut.
  var SCALE = TU.scaleMoment;
  var SCALE_F = Math.round(SCALE.holdS * FPS), SCALE_EASE_F = Math.round(SCALE.easeS * FPS);
  function scaleZoom(f) {
    if (O.reduceShake) return f < SCALE_F ? SCALE.zoom : 1;
    var u = Math.min(f, SCALE_F - f) / SCALE_EASE_F;
    if (u >= 1) return SCALE.zoom;
    if (u <= 0) return 1;
    return 1 + (SCALE.zoom - 1) * u * u * (3 - 2 * u);
  }
  function pocketOptions() {
    var out = ['flick'];
    var d = SV ? SV.data : BB_SAVE.defaults();
    if (testMode || BB_SAVE.isCleared(d, 1)) out.push('pepper');
    if (testMode || BB_SAVE.isCleared(d, 2)) out.push('crossbow');
    return out;
  }
  // spec: a card kind, or {kind, who, pic} for a card about one boss: who is the catalog key of the name line, pic the level kind
  // whose drawFreed(g, cx, cy, size, f, E) paints the picture (the freed boss, redrawn in colour). The queue holds specs.
  function openCard(spec) {
    if (!S) return;
    var kind = typeof spec === 'string' ? spec : spec.kind;
    clearFreeze();
    S.card = { kind: kind, f: 0, sel: 0, opts: kind === 'title' ? pocketOptions() : null, who: typeof spec === 'string' ? null : (spec.who || null), pic: typeof spec === 'string' ? null : (spec.pic || null),
      first: typeof spec !== 'string' && !!spec.first,   // the first card of a run: the iris (or the fade) opens it
      beat: -1, pops: 0, tap: false, band: false };
    if (kind === 'scale') view.zoom = scaleZoom(0);
    ev('card', { kind: kind });
    if (kind === 'sneeze') playSfx('sneeze-cloud');
  }
  function endCard() {
    var c = S.card;
    S.card = null;
    if (c.kind === 'scale') view.zoom = 1;
    ev('card-end', { kind: c.kind });
    if (S.cardQueue.length) openCard(S.cardQueue.shift());
    else if (c.kind === 'sneeze') finishClear();   // the sneeze carries the pair out: the level is cleared when it ends
  }
  // The Old Sack's sneeze (design v3 L1: "Freed, he sneezes you down to the sink"): a self-ending card, the sim frozen, the picture drawn by
  // drawWorld with the pair carried off to the right (render only). SNEEZE_F steps; sneezeU gives 0 to 1 over them, eased.
  var SNEEZE_F = Math.round(TU.combat.sack.sneeze.s * FPS);
  function sneezeU() { var c = S && S.card; if (!c || c.kind !== 'sneeze') return 0; var u = Math.min(1, c.f / SNEEZE_F); return u * u * (3 - 2 * u); }
  function cardStep(pressed) {
    var c = S.card;
    c.f++;
    var ok = (pressed & (M_JUMP | M_THROW | M_SPECIAL)) !== 0 && c.f >= CARD_MIN_F;
    if (c.kind === 'scale') {
      if (c.f >= SCALE_F) endCard(); else view.zoom = scaleZoom(c.f);
    } else if (c.kind === 'opening') {
      openingCues(c, openingBeat(c.f));
      var anyIn = pressed !== 0 || c.tap;   // any input: a key, a button, a stick push or a tap on the screen
      c.tap = false;
      if (anyIn && c.f >= OP_SKIP_F) { finishOpening(true); endCard(); }
      else if (c.f >= OP_LEN_F) { finishOpening(false); endCard(); }
    } else if (c.kind === 'title') {
      if (c.f === OP_LETTER_F && S.L.titleKeys && S.L.titleKeys.letter) { c.band = true; playSfx('button-triumph'); }   // the band hit as the lettering lands
      if (pressed & M_LEFT) c.sel = (c.sel + c.opts.length - 1) % c.opts.length;
      if (pressed & M_RIGHT) c.sel = (c.sel + 1) % c.opts.length;
      if (ok) {
        S.pocket = c.opts[c.sel];
        if (S.pocket !== 'flick') giveGun(S.pocket);
        S.cp = snapshot(-1, P.x, P.y);   // the start point remembers the Pocket
        ev('pocket', { id: S.pocket });
        endCard();
      }
    } else if (c.kind === 'freed') {
      if (c.f >= CARD_FREED_F) endCard();
    } else if (c.kind === 'sneeze') {
      if (c.f >= SNEEZE_F) endCard();
    } else if (c.kind === 'cut') {
      if (c.f >= CARD_CUT_F || ok) endCard();
    } else if (ok) endCard();   // act: waits for a press
  }

  // The camera's left edge held at a level's world x (flag camLockX; false or unset follows the pair). With the optional flag camLockX1
  // (the room's right end) the frame is not pinned but kept inside the room: it follows the pair between camLockX and camLockX1 and never
  // shows past either (a lock-room wider than the view, Level 1). A room no wider than the view reads the same as the plain lock.
  function camLockStep(snap) {
    var lk = S.flags.camLockX, on = typeof lk === 'number', hi = S.flags.camLockX1;
    if (snap) S.lockBlend = on ? 1 : 0;
    else S.lockBlend = clamp(S.lockBlend + (on ? CAM_LOCK_BLEND : -CAM_LOCK_BLEND), 0, 1);
    if (S.lockBlend > 0) {
      var b = S.lockBlend * S.lockBlend * (3 - 2 * S.lockBlend);
      var tgt = view.camX;
      if (on) tgt = typeof hi === 'number' ? clamp(view.camX, lk, Math.max(lk, hi - view.vw)) : lk;
      view.camX += (tgt - view.camX) * b;
    }
  }

  // One tick of the fixed clock. Most ticks run one step. A tick inside a freeze (S.freeze) is a frozen tick: it runs no step (S.fz is
  // true after it), polls the pad and keeps the buttons that went down, and the next step carries them as a press.
  function step() {
    stepTick();
    if (S && S.fzAsk) commitFreeze();
  }
  function stepTick() {
    if (!S || !S.screen) return;
    S.fz = false;
    if (S.screen === 'pause' || S.screen === 'options') {
      mergeInputs();
      var pp = (IN.mask & M_PAUSE) && !(S.prevMask & M_PAUSE);
      S.prevMask = IN.mask;
      if (pp && S.screen === 'pause') screenPauseToggle();
      return;
    }
    if (S.screen !== 'play') { mergeInputs(); S.prevMask = IN.mask; return; }

    if (S.freeze > 0 && !S.card) {
      S.freeze--; S.fz = true; S.fzTicks++;
      if (!replay) {
        pollGamepad();
        var held = dev.kb | dev.touch | dev.gp | script.mask;
        S.fzEdge |= held & ~S.fzPrev; S.fzPrev = held;
      }
      if (S.freeze === 0) S.victim = null;
      return;
    }

    mergeInputs();
    var mask = IN.mask;
    var pressed = mask & ~S.prevMask;
    S.prevMask = mask;
    if (pressed & M_PAUSE) { screenPauseToggle(); return; }
    if (S.card) { cardStep(pressed); return; }

    S.frame++;
    S.simT = S.frame * DT;
    if (S.wake && --S.wake.left <= 0) {   // the toss lands (E.gunLater): the grant is here, not at the pounce
      var wk = S.wake; S.wake = null;
      giveGun(wk.id);
      ev('gun-wake-land', { id: wk.id });
      freeze('pickup');
      if (S.L.onGunWake) S.L.onGunWake(wk.id, E);
    }

    var jumpP = (pressed & M_JUMP) !== 0;
    var jumpH = (mask & M_JUMP) !== 0;
    var specP = (pressed & M_SPECIAL) !== 0;
    var throwP = (pressed & M_THROW) !== 0;
    var throwHeld = (mask & M_THROW) !== 0;
    var swapP = (pressed & M_SWAP) !== 0;
    var swapH = (mask & M_SWAP) !== 0;
    var purrP = (pressed & M_PURR) !== 0;
    var downNow = (mask & M_DOWN) !== 0;
    var downP = downNow && !S.prevDown;
    S.prevDown = downNow;

    S.slick = 1; S.slow = 1; S.sink = 0;
    readStick();
    if (throwP && P.carry >= 0) throwCarried(IN.throwDir);
    else if (throwP) {
      if (S.frame - S.lastThrowP <= EX_TAP_F && tryEX()) S.lastThrowP = -999; else S.lastThrowP = S.frame;
    }
    setDownTick(downNow, downP);
    if (throwHeld) tryFire();

    updateEntities();
    if (S.fx.length) S.fx = S.fx.filter(function (c) { return S.frame - c.f0 < HB_CRUMB_F; });
    purrTick();
    stepPlayer(jumpP, jumpH, specP, throwHeld, swapP, downP, swapH, purrP);
    if (P.carry >= 0) carriedPlace(S.ents[P.carry]);
    bodyAttackTick();
    shotsTick();
    updateHush();
    touchEntities();
    updateRider();
    updateCamera();

    if (P.pounce === 3 && P.pounceF <= 0) P.pounce = 0;
    updatePounceTell();

    if (P.y < PIT_Y) {
      restoreCheckpoint('fall');
    } else if (!S.cleared && P.x >= S.lengthKL && P.y >= (S.L.clearMinY !== undefined ? S.L.clearMinY : -1e9)) {   // a Climb also asks for a height (clearMinY), so the floor cannot reach the exit
      if (S.L.exitCards && !S.exitShown) {   // the cut and the act-end card play first, then this same test passes
        S.exitShown = true; S.cardQueue = S.L.exitCards.slice(1); openCard(S.L.exitCards[0]);
        return;
      }
      finishClear();
    }
    if (S.L.onStep) S.L.onStep(E);
  }

  // The level is done: the result is committed to the save and the clear card comes up. By walking out at the level's end, or when a
  // boss's sneeze card ends (Level 1).
  function finishClear() {
    if (S.cleared) return;
    S.cleared = true;
    S.result = commitClear();
    S.screen = 'clear';
    ev('clear', {});
    playTrack(S.music.clear, false);
    noteSfx('level-clear-jingle');   // J1 plays as the music track above; this is its sound event
    showScreen();
  }

  // n executed steps: the frozen ticks of a hit-stop in front of a step are run with it and do not count (BB.tick counts raw ticks).
  function advanceSteps(n) {
    for (var i = 0; i < n; i++) {
      if (S && S.screen === 'clear') view.clearF++;   // the results card's dance runs on the fixed step
      if (!S || (S.screen !== 'play' && S.screen !== 'pause' && S.screen !== 'options')) break;
      do { step(); } while (S && S.fz && S.screen === 'play');
    }
  }
  function advanceTicks(n) {
    for (var i = 0; i < n; i++) {
      if (!S || (S.screen !== 'play' && S.screen !== 'pause' && S.screen !== 'options')) break;
      step();
    }
  }

  function runAccumulator() {
    if (!S || S.screen !== 'play') { acc = 0; return; }
    while (acc >= 1 - 1e-9) {
      acc -= 1;
      step();
      if (!S || S.screen !== 'play') { acc = 0; break; }
    }
  }

  // ---------- state for tests ----------
  // What lies ahead of the player: the way the brothers face, within ahead.rangeKL. Facing right it is everything from
  // the player's x to the right, nearest first (the order of the level); facing left it is everything to the left,
  // nearest first. Each row's x is its left edge either way.
  function aheadList() {
    var out = [];
    var px = P.x, dir = P.facing;
    var lim = dir > 0 ? px + AHEAD_RANGE : px - AHEAD_RANGE;
    var floors = [];
    for (var i = 0; i < S.ents.length; i++) {
      var e = S.ents[i];
      if (e.hidden || e.done || e.x0 === undefined) continue;
      var def = K[e.k];
      if (e.k === 'floor' || (def && def.floorLike)) { floors.push(e); continue; }
      var kind = def && def.ahead ? (typeof def.ahead === 'function' ? def.ahead(e) : def.ahead) : null;
      if (!kind) continue;
      if (dir > 0 ? (e.x0 > lim || e.x1 < px) : (e.x1 < lim || e.x0 > px)) continue;
      out.push({ x: round3(e.x0), kind: kind, width: round3(e.x1 - e.x0), top: round3(e.y1) });
    }
    floors.sort(function (a, b) { return a.x0 - b.x0; });
    for (var j = 0; j + 1 < floors.length; j++) {
      var gx0 = floors[j].x1, gx1 = floors[j + 1].x0;
      if (!(gx1 - gx0 > EPS)) continue;
      if (dir > 0 ? (gx0 <= lim && gx1 >= px) : (gx1 >= lim && gx0 <= px)) out.push({ x: round3(gx0), kind: 'gap', width: round3(gx1 - gx0), top: 0 });
    }
    if (dir > 0) out.sort(function (a, b) { return a.x - b.x; });
    else out.sort(function (a, b) { return (b.x + b.width) - (a.x + a.width); });
    return out;
  }

  function cardCopy(c) {
    var r = { kind: c.kind, frame: c.f, sel: c.sel, options: c.opts ? c.opts.slice() : null, who: c.who, pic: c.pic };
    if (c.kind === 'opening') { var b = openingBeat(c.f); r.beat = b.i; r.beatU = round3(b.u); r.lengthFrames = OP_LEN_F; r.skipFrames = OP_SKIP_F; }
    if (c.first) r.transition = O.reduceFlashing ? 'fade' : 'iris';   // how the card opens: the iris on the pair, or under Reduce flashing a fade
    return r;
  }
  function stateObj() {
    var inp = { left: !!(IN.mask & M_LEFT), right: !!(IN.mask & M_RIGHT), up: !!(IN.mask & M_UP), down: !!(IN.mask & M_DOWN),
      jump: !!(IN.mask & M_JUMP), special: !!(IN.mask & M_SPECIAL), throwBtn: !!(IN.mask & M_THROW), swap: !!(IN.mask & M_SWAP),
      pause: !!(IN.mask & M_PAUSE), purr: !!(IN.mask & M_PURR), aimLock: !!(IN.mask & M_AIMLOCK), axisX: IN.axisX, axisY: IN.axisY };
    if (!S) return { t: 0, screen: optOpen ? 'options' : ui, level: { id: null, length: 0 }, player: null, hush: null,
      cogs: 0, ribbons: 0, checkpoint: null, hits: 0, held: null, thrown: [], options: optsCopy(), events: EVTS,
      ahead: [], input: inp, cleared: false, results: null, purr: null, camera: null, card: null, pocket: null };
    var held = null;
    if (P.carry >= 0) { var hb = S.ents[P.carry]; held = { id: hb.id, kind: hb.k }; }
    var thrown = [];
    for (var i = 0; i < S.ents.length; i++) {
      var e = S.ents[i];
      if (e.k === 'box' && e.state === 'flying' && !e.hidden) {
        thrown.push({ id: e.id, kind: e.k, x: round3((e.x0 + e.x1) * 0.5), y: round3((e.y0 + e.y1) * 0.5),
          vx: round3(e.vx), vy: round3(e.vy), distance: round3(e.travel) });
      }
    }
    return {
      t: round3(S.simT),
      screen: optOpen ? 'options' : S.screen,
      level: { id: S.L.id, length: S.lengthKL, moves: { headbutt: S.moves.headbutt, purr: S.moves.purr } },
      player: {
        x: round3(P.x), y: round3(P.y), vx: round3(P.vx), vy: round3(P.vy), grounded: P.grounded,
        airtime: round3(P.airtime), leader: P.leader, together: P.rider === 'together', fluttersLeft: P.fluttersLeft, headbuttsLeft: P.hbAirLeft,
        dazed: P.rider !== 'together', apexY: round3(P.apexY), apexT: round3(P.apexT),
        facing: P.facing < 0 ? 'left' : 'right', dir: P.facing,
        aimDeg: aimNow().deg, aimSector: aimDir().sector, aimLock: (IN.mask & M_AIMLOCK) !== 0, aimAuto: !!aimNow().auto,
        gait: P.stick === 0 ? 'idle' : (P.gaitRun ? 'run' : 'plant'), planted: P.planted, duck: P.duck, stick: round3(P.stick), skid: P.skid,
        bells: S.bells, maxBells: maxBells(), safe: safeNow(), dodge: P.dodgeUntil > S.frame,
        width: BODY_W, height: BODY_H, hitHeight: hitHeight(), hurtWidth: HURT_W, sinkPt: S.sink, pounce: P.pounce, flutter: P.flut,
        pounceDeg: round3(P.pounceDeg), pounceInCone: P.pounceInCone,
        pounceTell: S.pounceTell && S.ents[S.pounceTell.idx] ? { id: S.ents[S.pounceTell.idx].id, ok: S.pounceTell.ok } : null,
        action: P.pounce !== 0 ? 'pounce' : (P.hb.ph !== 0 ? 'headbutt' : (P.flut !== 0 ? 'flutter' : 'none')),
        headbutt: hbInfo()
      },
      // Hit-stop: left is the frozen ticks still to run, kind and total those of the latest freeze, count the freezes so far and ticks the
      // frozen ticks so far; frozen is true when the last tick was one. A frozen tick runs no step, so t and every counter stand still.
      freeze: { left: S.freeze, kind: S.freezeKind, total: S.freezeTotal, count: S.fzCount, ticks: S.fzTicks, frozen: S.fz },
      purr: purrInfo(),
      gun: S.gun ? { id: S.gun.id, ammo: round3(S.gun.ammo), max: S.gun.max, frac: round3(S.gun.ammo / S.gun.max) } : null,
      shots: S.shots.length,
      hush: { x: round3(S.hush.x), active: S.hush.chase, gap: round3(P.x - S.hush.x), slack: round3(S.hush.slack) },
      camera: { x: round3(view.camX), lead: round3(view.lead), facing: view.camFacing > 0 ? 'right' : 'left',
        aheadKL: round3((view.camFacing > 0 ? 1 - view.lead : view.lead) * view.vw),
        viewW: round3(view.vw), viewH: round3(VIEW_H), bottom: round3(view.camBottom), zoom: round3(view.zoom || 1),
        lockX: typeof S.flags.camLockX === 'number' ? S.flags.camLockX : null, lockX1: typeof S.flags.camLockX1 === 'number' ? S.flags.camLockX1 : null, lockBlend: round3(S.lockBlend || 0),
        pairHeightFrac: round3(BODY_H / VIEW_H), floorFrac: round3(-view.camBottom / VIEW_H) },
      cogs: S.cogs,
      ribbons: S.ribbons,
      cogTotal: S.cogTotal,
      ribbonTotal: S.ribbonTotal,
      checkpoint: { idx: S.cpIdx, x: S.cp ? round3(S.cp.x) : 0 },
      wake: S.wake ? S.wake.left : null,   // steps left before a tossed gun lands (E.gunLater), null when none is on its way
      hits: S.hits,
      restarts: S.restarts,
      held: held,
      thrown: thrown,
      options: optsCopy(),
      events: EVTS,
      ahead: aheadList(),
      input: inp,
      cleared: S.cleared,
      card: S.card ? cardCopy(S.card) : null,
      expose: cloneObj(S.expose),
      layout: layoutCopy(),
      pocket: S.pocket,
      results: (S.screen === 'clear' && S.result) ? resultCopy(S.result) : null
    };
  }

  // Where the last frame put things, in CSS px. cardLabels: the card's option labels, their measured width and their box.
  function layoutCopy() {
    var r = { cardLabels: LAY.cardLabels.map(cloneObj), rects: {}, order: LAY.order.slice(), dresserEdges: LAY.dresserEdges, draws: LAY.draws.slice() };
    for (var k in LAY.rects) r.rects[k] = cloneObj(LAY.rects[k]);
    if (S && S.screen !== 'title') { var hl = hudLayout(); r.rects.hud = { x: hl.x, y: hl.top, w: hl.w, h: hl.h, short: hl.short }; }   // the Cogs panel, always live
    return r;
  }

  function optsCopy() { var r = {}; for (var i = 0; i < OPT_KEYS.length; i++) r[OPT_KEYS[i]] = O[OPT_KEYS[i]]; return r; }

  // ---------- rendering ----------
  var cv = null, g = null;
  // Render-side layout memo for BB.state().layout (SPEC "Test hook"): rectangles in CSS px, filled while drawing, so a test reads
  // where things were put without reading pixels. Nothing in the sim reads it.
  var LAY = { cardLabels: [], rects: {}, order: [], dresserEdges: false, draws: [] };   // order: what the last frame drew, in order ('world', 'hud', 'overlay:<kind>', 'hud-text', 'card')
  // lead: where the player stands across the view, as a fraction of its width from the LEFT edge. camFacing is the
  // facing the camera is framed for (it follows the player's facing after turnHoldS); leadS is the time the current ease takes.
  var view = { safe: { t: 0, r: 0, b: 0, l: 0 }, sc: 1, camX: 0, camBottom: 0, w: 1, h: 1, dpr: 1, lead: 1 - CAM.leadAheadFrac, vh: VIEW_H, vw: VIEW_H * 16 / 9,
    camFacing: 1, faceHold: 0, leadS: CAM.leadEaseS, chaseWas: false, zoom: 1,
    airWas: false, landF: -999,     // render-only memo: the last landing frame, for the landing crouch
    airF: 0, landAmp: 1, takeF: -999, faceSign: 0, faceF: -999, lastF: 0,   // sprite life memo (SPEC "Sprite life"): the air start, landing squash weight, takeoff, facing change, last frame seen
    blink: [{ at: 0, n: 0 }, { at: 0, n: 0 }] };   // blink timers, [Bobbin, Button], in sim seconds

  // ---------- art: sliced sprites (art.js manifest) ----------
  // Images load once, at script start. Nothing reads pixel data, so file:// is fine. A failed image is
  // counted and skipped. The onerror handler adds no message of its own, but Chromium logs every failed
  // image load as a console error (net::ERR_FILE_NOT_FOUND), so a build that ships art.js without
  // assets/art/ fails Test 1 (zero console errors). Its kind keeps the placeholder shape.
  // Object rows of the images that have a slab of counter tiles baked under them: only these top rows are drawn (checked by eye).
  var SPRITE_CROP = { cup: 106, saucer: 64, shaker: 124, spoon: 76, fork: 120, rolling_pin: 76 };
  var LOAD = TU.loading;
  // The loading gate (SPEC, Loading): up until every sprite and sound has settled. The sim never waits for it in test mode.
  var gate = { up: true, booted: false, settled: false, retrying: false, retried: false, waitTap: false, poll: 0, since: 0 };
  var ART = { list: {}, total: 0, done: 0, resolve: null, ready: null };
  ART.ready = new Promise(function (res) { ART.resolve = res; });
  (function loadArt() {
    var man = window.BB_ART_MANIFEST || {};
    var names = Object.keys(man).filter(function (n) { return !man[n].lazy; });   // lazy groups load when a level needs them
    Object.keys(man).forEach(function (n) { if (man[n].lazy) ART.list[n] = artEntry(n, man[n]); });
    ART.total = names.length;
    if (!names.length) { ART.resolve(); return; }
    function settle() { ART.done++; if (ART.done >= ART.total) ART.resolve(); gateCheck(); }
    names.forEach(function (name) {
      var a = ART.list[name] = artEntry(name, man[name]);
      loadImage(a, settle);
    });
  })();
  // h is the drawn source height. A pack frame also carries ref (source pixels per body height), ax and ay (its anchor column and
  // foot line), so every frame draws at one scale; lazy names the group that loads it.
  function artEntry(name, m) {
    return { img: new Image(), src: m.src, w: m.w, h: SPRITE_CROP[name] || m.h, ref: m.ref, ax: m.ax, ay: m.ay, box: m.box, lazy: m.lazy, ok: false };
  }
  // A lazy group ('level': any level's extra poses, 'opening': Level 1's opening, and the art of one enemy, boss or backdrop), asked for once when a level
  // that uses it starts; the title gate never waits for it.
  var ART_GROUPS = {};
  function loadGroup(group) {
    if (!ART_GROUPS[group]) {
      ART_GROUPS[group] = Promise.all(Object.keys(ART.list).filter(function (n) { return ART.list[n].lazy === group; }).map(function (n) {
        return new Promise(function (res) { loadImage(ART.list[n], res); });
      }));
    }
    return ART_GROUPS[group];
  }
  // One sprite: retried with a cache-busting query, and given up on after the timeout. done() is called exactly once.
  // A picture that arrives later still draws.
  // The timeout runs from the last file (picture or sound) to arrive, so a slow link is not mistaken for a dead one.
  function stalledMs() { return performance.now() - (window.BB_PROGRESS_AT || 0); }
  function loadImage(a, done) {
    var asked = performance.now(), tries = 0, ended = false, timer = setTimeout(late, LOAD.timeoutS * 1000);
    function late() {
      var left = LOAD.timeoutS * 1000 - Math.min(stalledMs(), performance.now() - asked);
      if (left > 0) timer = setTimeout(late, left); else end();
    }
    function end() { if (ended) return; ended = true; clearTimeout(timer); done(); }
    a.img.onload = function () {
      a.ok = a.img.naturalWidth > 0;
      window.BB_PROGRESS_AT = performance.now();
      if (a.img.decode) a.img.decode().catch(function () {});   // warm-up only: never waited for
      if (ended || (gate && gate.retrying)) { BAKED = {}; if (dom.ready) applyTouchArt(); }
      end();
    };
    a.img.onerror = function () {
      if (!ended && tries < LOAD.retries) a.img.src = a.src + '?retry=' + (++tries); else end();
    };
    a.img.src = a.img.getAttribute('src') ? a.src + '?retry=again' : a.src;
  }
  function artOk(name) { var a = ART.list[name]; return !!(a && a.ok); }

  // Draws sprite a with its left edge at x, its bottom at y0 and its height H (KL). The world transform
  // flips y, so the image is flipped back here to stand upright. Returns the drawn width in KL.
  function blit(a, x, y0, H) {
    var k = H / a.h;
    g.save();
    g.translate(x, y0);
    g.scale(k, -k);
    g.drawImage(a.img, 0, 0, a.w, a.h, 0, -a.h, a.w, a.h);
    g.restore();
    return a.w * k;
  }

  // The rect a sprite fills on a box, or null. A pack frame (ref) keeps one scale for every pose, its anchor on the box's centre and
  // its strip's foot line on the box's bottom; any other sprite is fitted to the box height, bottom-centre.
  function fitRect(a, box) {
    var H = box.y1 - box.y0, cx = (box.x0 + box.x1) * 0.5;
    if (!(H > 0)) return null;
    if (a.ref) {
      var k = (a.box ? H : BODY_H) / a.ref;   // a box frame fills the box it is drawn on; a kitten frame keeps the body's scale
      return { x0: cx - a.ax * k, x1: cx + (a.w - a.ax) * k, y0: box.y0 + a.ay * k, y1: box.y0 + (a.ay + a.h) * k };
    }
    var W = a.w * H / a.h;
    return { x0: cx - W * 0.5, x1: cx + W * 0.5, y0: box.y0, y1: box.y1 };
  }
  function spriteRect(name, box) {
    var a = ART.list[name];
    return a && a.ok ? fitRect(a, box) : null;
  }
  // Returns false (caller draws its placeholder) when the sprite has not loaded.
  function drawSprite(name, box) {
    var r = spriteRect(name, box);
    if (!r) return false;
    blit(ART.list[name], r.x0, r.y0, r.y1 - r.y0);
    return true;
  }

  // A sprite as a flat colour: an offscreen copy of its shape filled with `color` over tintA of its own paint (source-atop keeps the
  // alpha mask). Drawing an image onto a canvas is allowed from file://; nothing here reads pixels back.
  var TINTED = {};
  function tintedArt(name, color, tintA) {
    var a = ART.list[name];
    if (!a || !a.ok) return null;
    var key = name + '|' + color + '|' + tintA, t = TINTED[key];
    if (!t) {
      var c = document.createElement('canvas');
      c.width = a.w; c.height = a.h;
      var cg = c.getContext('2d');
      cg.drawImage(a.img, 0, 0);
      cg.globalCompositeOperation = 'source-atop';
      cg.globalAlpha = tintA;
      cg.fillStyle = color;
      cg.fillRect(0, 0, a.w, a.h);
      t = TINTED[key] = { img: c, w: a.w, h: a.h, ref: a.ref, ax: a.ax, ay: a.ay, box: a.box, ok: true };
    }
    return t;
  }
  function drawSpriteTint(name, box, color, tintA, drawA) {
    var t = tintedArt(name, color, tintA), r = t && fitRect(t, box);
    if (!r) return false;
    g.save();
    if (drawA < 1) g.globalAlpha = Math.max(0, drawA);
    blit(t, r.x0, r.y0, r.y1 - r.y0);
    g.restore();
    return true;
  }

  // Static art is painted once per screen size into an offscreen canvas. paint(cg) draws in KL (Y up) around 0, 0, inside box
  // {x0, y0, w, h}; the engine's own context is cg meanwhile, so E.spriteBox and E.spriteTint paint into it too. Painted straight
  // to the screen until every sprite has settled.
  var BAKED = {}, bakedPx = 0;
  function bake(key, box, paint) {
    var px = view.sc, b = BAKED[key];
    if (px !== bakedPx) { bakedPx = px; BAKED = {}; b = null; }
    if (b) return b;
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(box.w * px)); c.height = Math.max(1, Math.ceil(box.h * px));
    var screen = g;
    g = c.getContext('2d');
    g.setTransform(px, 0, 0, -px, -box.x0 * px, c.height + box.y0 * px);
    paint(g);
    g = screen;
    return (BAKED[key] = c);
  }
  function drawBaked(key, x, y, box, paint) {
    if (ART.done < ART.total) { g.save(); g.translate(x, y); paint(g); g.restore(); return; }
    var c = bake(key, box, paint), m = g.getTransform(), left = x + box.x0, top = y + box.y0 + c.height / bakedPx;
    g.save();
    if (!m.b && !m.c && Math.abs(m.a - bakedPx) < 1e-6) {   // no zoom or tilt: a 1:1 stamp on whole pixels
      g.setTransform(1, 0, 0, 1, Math.round(m.a * left + m.e), Math.round(m.d * top + m.f));
    } else { g.translate(left, top); g.scale(1 / bakedPx, -1 / bakedPx); }
    g.drawImage(c, 0, 0);
    g.restore();
  }

  // A sprite stretched to the box x0, y0, w, H (KL), tinted by tintA of color when a color is given. Draw only.
  function drawSpriteBox(name, x0, y0, w, H, color, tintA) {
    var a = color ? tintedArt(name, color, tintA) : ART.list[name];
    if (!a || !a.ok) return false;
    g.save(); g.translate(x0, y0 + H); g.scale(1, -1);
    g.drawImage(a.img, 0, 0, a.w, a.h, 0, 0, w, H);
    g.restore();
    return true;
  }

  // One sugar cube for the raft and the cube that is carried: warm cream (never pure white), a front face with rounded corners, a top
  // and a side face, and a few speckles. melt 0 to 1 turns it pale aqua as it dissolves.
  var CUBE_FACES = [['#f6e7c4', 246, 231, 196], ['#fcf2d8', 252, 242, 216], ['#ddc69c', 221, 198, 156]];
  function paintCube(x0, y0, w, h, melt) {
    if (melt) { paintCubeFaces(x0, y0, w, h, melt); return; }
    drawBaked('cube:' + w.toFixed(3) + ':' + h.toFixed(3), x0, y0, { x0: -0.1, y0: -0.1, w: w + 0.2, h: h + 0.2 }, function () { paintCubeFaces(0, 0, w, h, 0); });
  }
  function paintCubeFaces(x0, y0, w, h, u) {
    var d = Math.min(w, h) * 0.18, fw = w - d, fh = h - d, r = Math.min(w, h) * 0.14;
    function col(i) { var c = CUBE_FACES[i]; return u > 0 ? 'rgb(' + [c[1] + (191 - c[1]) * u, c[2] + (232 - c[2]) * u, c[3] + (238 - c[3]) * u].map(Math.round).join(',') + ')' : c[0]; }
    function face(i, pts) {
      g.fillStyle = col(i); g.beginPath(); g.moveTo(pts[0], pts[1]);
      for (var k = 2; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]);
      g.closePath(); g.fill(); g.stroke();
    }
    g.save();
    g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.05); g.lineJoin = 'round';
    face(1, [x0, y0 + fh, x0 + d, y0 + h, x0 + w, y0 + h, x0 + fw, y0 + fh]);
    face(2, [x0 + fw, y0, x0 + w, y0 + d, x0 + w, y0 + h, x0 + fw, y0 + fh]);
    g.fillStyle = col(0); g.beginPath();
    g.moveTo(x0 + r, y0); g.lineTo(x0 + fw - r, y0); g.quadraticCurveTo(x0 + fw, y0, x0 + fw, y0 + r);
    g.lineTo(x0 + fw, y0 + fh - r); g.quadraticCurveTo(x0 + fw, y0 + fh, x0 + fw - r, y0 + fh);
    g.lineTo(x0 + r, y0 + fh); g.quadraticCurveTo(x0, y0 + fh, x0, y0 + fh - r);
    g.lineTo(x0, y0 + r); g.quadraticCurveTo(x0, y0, x0 + r, y0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#c9a86f';
    var sp = [0.22, 0.7, 0.6, 0.8, 0.45, 0.45, 0.75, 0.3, 0.3, 0.22];
    for (var i = 0; i < sp.length; i += 2) { g.beginPath(); g.arc(x0 + fw * sp[i], y0 + fh * sp[i + 1], Math.min(w, h) * 0.035, 0, Math.PI * 2); g.fill(); }
    g.restore();
  }

  // Floor: counter_strip is tiled with its top edge on the walking surface (y1), at a fixed height on screen.
  // Tiles are world-aligned so they do not slide with the camera, and clipped to the floor's own span.
  // Deliberate deviation from the box fit (review R2): the floor box runs from y -20 to 0, so a fit to
  // the box would draw a 20 KL counter. The strip is FLOOR_ART_KL high instead.
  // The world x range on screen: the view, or the wider range the scale moment's pull-back shows (zoom 1 gives exactly camX to camX + vw).
  function viewL() { var z = view.zoom; return z === 1 ? view.camX : view.camX + view.vw * 0.5 * (1 - 1 / z); }
  function viewR() { var z = view.zoom; return z === 1 ? view.camX + view.vw : view.camX + view.vw * 0.5 * (1 + 1 / z); }
  var FLOOR_ART_KL = 1.0;
  function drawFloorArt(e) {
    var a = ART.list.counter_strip;
    if (!a || !a.ok) return false;
    // The strip's rounded end columns are cut off and tiles overlap by a pixel, so no seam shows between them.
    var H = FLOOR_ART_KL, sx = 5, sw = a.w - 10, tw = sw * H / a.h, y0 = e.y1 - H, lap = inkW(1);
    var xs = Math.max(e.x0, viewL() - tw), xe = Math.min(e.x1, viewR() + tw);
    g.save();
    g.beginPath(); g.rect(e.x0, y0, e.x1 - e.x0, H); g.clip();
    for (var x = Math.floor(xs / tw) * tw; x < xe; x += tw) {
      g.save(); g.translate(x, y0 + H); g.scale(1, -1);
      g.drawImage(a.img, sx, 0, sw, a.h, 0, 0, tw + lap, H);
      g.restore();
    }
    g.restore();
    return true;
  }

  // A ledge is one wooden plank (shelf_short's plank band as a 3-slice, one thickness and one art scale everywhere, top on y1) over a
  // flat inked panel with end posts that fills the rest of its solid box, with a shade strip under the plank. Nothing overhangs x0 or x1.
  var PLANK = { y: 1, h: 42, l: 1, cap: 19, mid: 20, midW: 295, r: 315 };   // source px of shelf_short.png
  function drawLedge(e) {
    var D = TU.render.ledge, w = e.x1 - e.x0, ph = Math.min(D.plankKL, e.y1 - e.y0), top = e.y1 - ph, h = top - e.y0;
    g.save();
    g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.05);
    if (h > 0) {
      var pw = Math.min(D.postKL, w * 0.3), inset = pw * 0.35;
      g.fillStyle = '#7a4a3a'; g.fillRect(e.x0 + inset, e.y0, w - inset * 2, h); g.strokeRect(e.x0 + inset, e.y0, w - inset * 2, h);
      g.fillStyle = '#4f2e2c'; g.fillRect(e.x0 + inset, top - Math.min(0.12, h), w - inset * 2, Math.min(0.12, h));   // the plank's shade
      g.fillStyle = '#b97e52';
      for (var i = 0; i < 2; i++) {
        var px = i ? e.x1 - pw - 0.03 : e.x0 + 0.03;
        g.fillRect(px, e.y0, pw, h); g.strokeRect(px, e.y0, pw, h);
      }
    }
    var a = ART.list.shelf_short;
    if (a && a.ok) {
      var k = D.plankKL / PLANK.h, cw = Math.min(PLANK.cap * k, w * 0.5), mw = PLANK.midW * k;
      g.translate(e.x0, e.y1); g.scale(1, -1);   // image rows run down from the top of the plank
      g.drawImage(a.img, PLANK.l, PLANK.y, PLANK.cap, PLANK.h, 0, 0, cw, ph);
      for (var x = cw; x < w - cw - EPS; x += mw) {
        var dw = Math.min(mw, w - cw - x);
        g.drawImage(a.img, PLANK.mid, PLANK.y, dw / k, PLANK.h, x, 0, dw + Math.min(inkW(1), w - cw - x - dw), ph);
      }
      g.drawImage(a.img, PLANK.r, PLANK.y, PLANK.cap, PLANK.h, w - cw, 0, cw, ph);
    } else {
      g.fillStyle = '#c28f54'; g.fillRect(e.x0, top, w, ph); g.strokeRect(e.x0, top, w, ph);
    }
    g.restore();
  }

  // Contact shadows (draw only). shadowUnder is a twin of E.groundAt that the sim never calls: the highest solid top at or just under
  // the feet, with no floor at y 0 assumed (the tea bed lies below it). A shadow is painted right after the surface it lies on, so
  // later things cover it and no surface does. It is clipped to the span of that surface and any top of the same height that abuts it.
  // The seesaw has its own (its plank tilts inside its box).
  var SHADOWED = { dbun: 1, moth: 1, box: 1, shaker: 1, tin: 1, bowl: 1, target: 1, rollLid: 1 };
  function contactShadows() {
    var by = {}, D = TU.render.shadow;
    function cast(tag, cx, feet, w, self) {
      var best = -1, top = -1e9;
      for (var i = 0; i < S.ents.length; i++) {
        var s = S.ents[i];
        if (!s.solid || s.hidden || i === self || s.x0 === undefined || cx < s.x0 || cx > s.x1) continue;
        if (s.y1 <= feet + 0.05 && s.y1 > top) { top = s.y1; best = i; }
      }
      if (best < 0 || S.ents[best].k === 'seesaw') return;
      var k = 1 - Math.max(0, feet - top) / D.fadeKL;
      if (k <= 0) return;
      var h = { tag: tag, x: cx, y: top, rx: w * 0.5 * (D.minScale + (1 - D.minScale) * k), a: D.alpha * k };
      var at = spanShadow(h, best);
      (by[at] = by[at] || []).push(h);
    }
    // Gives h its clip span x0..x1 and returns the entity to paint it after: the last drawn one of the span that the ellipse reaches.
    function spanShadow(h, best) {
      var b = S.ents[best], x0 = b.x0, x1 = b.x1, at = best, grew = true, i, s;
      function level(s) { return s.solid && !s.hidden && s.x0 !== undefined && Math.abs(s.y1 - h.y) < EPS; }
      while (grew) {
        grew = false;
        for (i = 0; i < S.ents.length; i++) {
          s = S.ents[i];
          if (level(s) && s.x0 <= x1 + EPS && s.x1 >= x0 - EPS && (s.x0 < x0 - EPS || s.x1 > x1 + EPS)) { x0 = Math.min(x0, s.x0); x1 = Math.max(x1, s.x1); grew = true; }
        }
      }
      for (i = best + 1; i < S.ents.length; i++) {
        s = S.ents[i];
        if (level(s) && s.k !== 'seesaw' && s.x0 >= x0 - EPS && s.x1 <= x1 + EPS && s.x0 < h.x + h.rx && s.x1 > h.x - h.rx) at = i;
      }
      h.x0 = x0; h.x1 = x1;
      return at;
    }
    for (var j = 0; j < S.ents.length; j++) {
      var e = S.ents[j];
      if (!SHADOWED[e.k] || e.hidden || e.dead || e.x0 === undefined || j === P.carry) continue;
      if (e.x1 < viewL() - 2 || e.x0 > viewR() + 2) continue;
      cast(e.id, (e.x0 + e.x1) * 0.5, e.y0, e.k === 'dbun' ? D.bunnyKL : (e.x1 - e.x0) * D.propScale, j);
    }
    if (!(sneezeU() > 0)) cast('pair', P.x, P.y, D.pairKL, -1);   // the sneeze carries only the picture off, so the shadow goes
    return by;
  }
  function paintShadows(list) {
    var D = TU.render.shadow;
    g.save();
    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      g.fillStyle = 'rgba(28,26,43,' + h.a.toFixed(3) + ')';
      var cut = h.x - h.rx < h.x0 || h.x + h.rx > h.x1;
      if (cut) { g.save(); g.beginPath(); g.rect(h.x0, h.y - h.rx, h.x1 - h.x0, h.rx * 2); g.clip(); }
      g.beginPath(); g.ellipse(h.x, h.y, h.rx, h.rx * D.squash, 0, 0, Math.PI * 2); g.fill();
      if (cut) g.restore();
      LAY.draws.push('shadow:' + h.tag + ':' + h.y.toFixed(2) + ':' + h.rx.toFixed(3) + ':' + h.a.toFixed(3));
    }
    g.restore();
  }

  // Cogs spin on screen: cog and cog_edge alternate four times a second (a render-only frame choice).
  var COG_SPIN_FRAMES = Math.round(FPS / 4);

  // Backdrop: bg_window fills the view, mirrored on alternate tiles and scrolled at half the camera speed.
  // The gradient stays as the fallback until the window art has loaded.
  var BG_PARALLAX = 0.5;
  // A level file can hold the window back (L.backdropFade {clearX}: none while the view's right edge is at or left of clearX, full after
  // that, never part-faded) so its own opaque backdrop (Level 1's cutlery drawer) covers the rest. Other levels always draw it.
  function backdropAlpha() {
    var bf = S && S.L && S.L.backdropFade;
    return !bf || viewR() > bf.clearX ? 1 : 0;
  }
  // The backdrop tiles (the window and its mirror image, or a level's own wall tiles) at screen size, rebuilt only when that size or
  // the level changes, so a frame stamps them 1:1. One pixel wider than the tile, which covers the whole-pixel rounding.
  var TILES = { key: '' };
  // A level with L.backdropPanel {kind(i, wKL), paint(cg, kind, img, tw, th, pxPerKL, floorY)} paints its own wall: kind names the
  // tile (a name starting 'panel' is wall with no window) and paint draws it, screen px.
  function backdropTile(kind, a, pn, tw, th, own) {
    var key = Math.ceil(tw) + '|' + th + '|' + (pn ? S.L.id : own);
    if (TILES.key !== key) TILES = { key: key };
    if (TILES[kind]) return TILES[kind];
    var c = document.createElement('canvas');
    c.width = Math.ceil(tw) + 1; c.height = th;
    var cg = c.getContext('2d');
    if (pn) pn.paint(cg, kind, a.img, tw, th, view.sc, th * (1 - GROUND_FRAC));
    else if (kind === 'mirror') { cg.translate(tw + 1, 0); cg.scale(-1, 1); cg.drawImage(a.img, 0, 0, tw + 1, th); }
    else cg.drawImage(a.img, 0, 0, tw + 1, th);
    if (own) { cg.setTransform(1, 0, 0, 1, 0, 0); cg.fillStyle = 'rgba(40,28,58,' + TU.render.art.backdropVeil + ')'; cg.fillRect(0, 0, c.width, th); }   // quieter than anything touchable
    return (TILES[kind] = c);
  }
  function drawWindowBackdrop() {
    // A level's own painted wall (L.backdropArt) once it has loaded; the window until then and everywhere else.
    var own = S && S.screen !== 'title' && S.L.backdropArt && artOk(S.L.backdropArt) ? S.L.backdropArt : '';
    var a = ART.list[own || 'bg_window'];
    var al = backdropAlpha();
    LAY.draws.push('window:' + al.toFixed(2));   // for the drawer test
    if (!a || !a.ok || al <= 0) return;
    var th = view.h, tw = a.w * th / a.h, wKL = tw / view.sc, L = S && S.L, pn = L && L.backdropPanel;
    var off = -view.camX * view.sc * BG_PARALLAX;
    for (var i = Math.floor(-off / tw); off + i * tw < view.w; i++) {
      var x = Math.round(off + i * tw), kind = pn ? pn.kind(i, wKL, view.vw) : (i & 1 ? 'mirror' : 'window');
      if (kind.indexOf('panel') === 0) LAY.draws.push('panel');
      g.drawImage(backdropTile(kind, a, pn, tw, th, own), x, 0);
      // What a level fixes to its wall (L.paintWallTile(g, E, {i, kind, wKL, X})): KL units, y up, the origin at the tile's left edge
      // on the resting floor line, so it never slides against the wall. X is the world x the tile's centre is anchored to.
      if (L && L.paintWallTile) {
        g.save();
        g.setTransform(view.sc, 0, 0, -view.sc, x, th * (1 - GROUND_FRAC));
        L.paintWallTile(g, E, { i: i, kind: kind, wKL: wKL, X: (2 * i + 1) * wKL - view.vw / 2 });
        g.restore();
      }
    }
  }

  // A level file's own painted backdrop (L.paintBackdrop(g, E, v), v the visible x range and the frame's bottom and top), in world
  // units under the world transform, after the window and before any entity: painted and line-free, never touched. Render only.
  function drawLevelBackdrop() {
    if (!S || !P || !S.L.paintBackdrop) return;
    g.save();
    beginWorld();
    S.L.paintBackdrop(g, E, { x0: viewL(), x1: viewR(), y0: view.camBottom, y1: view.camBottom + view.vh });
    g.restore();
  }

  // Rider pose from read-only state and the sim clock. Order matters: a tumble and a wall-kick override the rest.
  var RUN_POSES = ['rider_run_1', 'rider_run_2', 'rider_run_3', 'rider_run_4'];
  var PANIC_POSES = ['rider_panic_2', 'rider_panic_3', 'rider_panic_4'];
  var IDLE_LOOP = ['rider_idle_1', 'rider_idle_4', 'rider_idle_1', 'rider_idle_4', 'rider_idle_1', 'rider_idle_4', 'rider_idle_1', 'rider_idle_3'];
  var LAND_FRAMES = Math.round(0.2 * FPS);     // the crouch shows for 0.2 s after touchdown
  var THROW_POSE_S = 0.25;                     // the throw frames show for 0.25 s after a release
  function cycle(list, t, frameS) { return list[Math.floor(t / frameS) % list.length]; }
  function idlePose(stillS) {
    if (O.reduceShake) return IDLE_LOOP[0];
    var fid = (stillS - AN.fidgetAfterS) % AN.fidgetEveryS;   // now and then: a look, a stretch, a yawn, the thimble
    if (fid >= 0 && fid < 4 * AN.fidgetFrameS) return 'rider_fidget_' + (1 + Math.floor(fid / AN.fidgetFrameS));
    return cycle(IDLE_LOOP, stillS, AN.idleFrameS);
  }
  function riderPose() {
    var f = S.frame;
    for (var h = EVTS.length - 1; h >= 0 && EVTS[h].t >= S.simT - AN.hurtPoseS; h--) {
      if (EVTS[h].type === 'hit' && EVTS[h].data.action === 'bell') return 'rider_hurt_1';   // a bell lost: the pair is knocked back
    }
    if (!P.grounded && P.lockUntil > f) return 'rider_jump_2';
    if (P.flut) return cycle(['bobbin_flutter', 'bobbin_flutter_2'], S.simT, AN.flutterFrameS);
    for (var i = EVTS.length - 1; i >= 0 && EVTS[i].t >= S.simT - THROW_POSE_S; i--) {
      if (EVTS[i].type === 'throw') return S.simT - EVTS[i].t < THROW_POSE_S * 0.5 ? 'rider_throw_2' : 'rider_throw_3';
    }
    if (P.hb.ph === 1) return 'rider_dash_' + (1 + Math.min(2, Math.floor(P.hb.age / Math.round(AN.dashFrameS * FPS))));
    if (P.pounce) return 'rider_dash_3';   // stand-in: the pack's pair dive has a second Button head, its pounce strip is Button without Bobbin
    var walking = Math.abs(P.vx) >= EPS;
    if (P.carry >= 0) return walking ? (Math.floor(P.phase / 2) % 2 ? 'button_carry_4' : 'button_carry_3') : 'button_carry_1';
    if (!P.grounded) return P.vy > 0 ? 'rider_jump_2' : 'rider_jump_3';
    if (f - view.landF < LAND_FRAMES) return 'rider_jump_1';
    if (S.purr.dashLeft > 0) return 'rider_dash_3';
    if (P.skid) return 'rider_skid';
    // Standing: the run frame the pair stopped on holds for idleEaseS, then the idle bounce and its fidget.
    if (!walking) {
      var still = f - view.moveF - AN_IDLE_F;
      return still < 0 ? (view.runPose || RUN_POSES[0]) : idlePose(Math.min(still, f) * DT);   // a fresh run counts from its start
    }
    if (S.hush.chase) return PANIC_POSES[Math.floor(P.phase) % PANIC_POSES.length];
    return RUN_POSES[Math.floor(P.phase) % 4];
  }
  // A lazy pose that has not arrived yet draws as its plain stand-in; the sim and the pose tag do not care.
  function artPose(pose) {
    if (artOk(pose)) return pose;
    return pose.indexOf('panic') >= 0 ? RUN_POSES[0] : (pose.indexOf('fidget') >= 0 ? IDLE_LOOP[0] : pose);
  }

  // ---------- sprite life: render only (SPEC "Sprite life") ----------
  // Squash, stretch, breath, lean, the facing flip, blinks and the scarf tail are drawn about the feet from the sim state and the
  // fixed-step clock (S.frame, S.simT). Nothing here writes to P or the world, uses real time or a random number, and the sim never
  // reads it, so a replay is the same with or without it. Reduce shake turns the motion off; Reduce flashing turns the blink off.
  var AN = TU.render.anim;
  var AN_LAND_F = Math.max(1, Math.round(AN.squashLandS * FPS));
  var AN_TAKE_F = Math.max(1, Math.round(AN.stretchTakeS * FPS));
  var AN_TURN_F = Math.max(1, Math.round(AN.turnS * FPS));
  var AN_BLINK_SEED = [1.7, 6.3];
  var AN_IDLE_F = Math.max(1, Math.round(AN.idleEaseS * FPS));
  var AN_SETTLE_F = Math.max(1, Math.round(AN.settleS * FPS));
  var AN_VY_REF = Math.sqrt(2 * G_RISE * FL_RISE);   // the jump's launch speed, the scale for the air stretch
  function animRnd(n, seed) { var x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); }
  function blinkGap(who, n) { return AN.blinkMinS + (AN.blinkMaxS - AN.blinkMinS) * animRnd(n, AN_BLINK_SEED[who]); }
  function resetAnimMemo() {
    if (!AN) return;   // resetInputs can run before this block is set up
    view.moveF = -999; view.clearF = 0; view.runPose = null; view.airF = 0; view.landAmp = 1; view.takeF = -999; view.faceSign = 0; view.faceF = -999; view.lastF = 0;
    for (var w = 0; w < 2; w++) { view.blink[w].n = 0; view.blink[w].at = blinkGap(w, 0); }
  }
  // Landing and takeoff memo: runs once per rendered frame, after the camera. Touchdown is an air-to-ground edge.
  function noteLanding() {
    if (!P) return;
    var f = S.frame;
    if (f < view.lastF) resetAnimMemo();   // a restart put the clock back
    view.lastF = f;
    if (P.grounded && Math.abs(P.vx) >= EPS) { view.moveF = f; view.runPose = RUN_POSES[Math.floor(P.phase) % 4]; }
    if (!P.grounded) {
      if (!view.airWas) { view.airF = f; view.takeF = P.vy > 0 ? f : -999; }   // a jump stretches; walking off a ledge does not
      view.airWas = true;
    } else if (view.airWas) {
      view.airWas = false; view.landF = f;
      view.landAmp = Math.max(0.4, Math.min(1, (f - view.airF) / (0.3 * FPS)));   // a short hop squashes less than a fall
    }
    var fs = P.facing >= 0 ? 1 : -1;
    if (view.faceSign === 0) view.faceSign = fs;
    else if (fs !== view.faceSign) { view.faceSign = fs; view.faceF = f; }
    var t = S.simT;
    for (var w = 0; w < 2; w++) {
      var b = view.blink[w];
      while (t >= b.at + AN.blinkLenS) { b.n++; b.at = b.at + AN.blinkLenS + blinkGap(w, b.n); }
    }
  }
  function blinkClosed(who) {
    if (O.reduceFlashing) return false;
    var b = view.blink[who], t = S.simT;
    return t >= b.at && t < b.at + AN.blinkLenS;
  }
  // The squash about the feet: { x, y } scale. Exactly 1 and 1 under Reduce shake.
  function animSquash() {
    var r = { x: 1, y: 1 };
    if (O.reduceShake || !P) return r;
    var f = S.frame;
    if (P.grounded) {
      var ls = f - view.landF;
      if (ls >= 0 && ls < AN_LAND_F) {
        var e = 1 - ls / AN_LAND_F, k = view.landAmp * e * e;   // eases out: full squash on touchdown, back to 1 over squashLandS
        r.y = 1 + (AN.squashLandY - 1) * k; r.x = 1 + (AN.squashLandX - 1) * k;
      } else if (Math.abs(P.vx) < EPS && P.hb.ph === 0) {
        r.y = 1 + AN.breathAmp * Math.sin(2 * Math.PI * S.simT / AN.breathPeriodS);   // breathing while the pair stands
        var su = (f - view.moveF - AN_IDLE_F) / AN_SETTLE_F;   // the settle after a stop: a short dip and back, as the pose eases in
        if (su >= 0 && su < 1) { LAY.draws.push('idle:settle'); var sv = Math.sin(Math.PI * su); r.y -= AN.settleY * sv; r.x += AN.settleY * 0.6 * sv; }
      }
      if (P.carry >= 0) r.y *= 1.03;   // reaching up with the load
    } else {
      var air = 1 + AN.airStretchY * Math.min(1, Math.abs(P.vy) / AN_VY_REF), ts = f - view.takeF;
      if (ts >= 0 && ts < AN_TAKE_F) { var u = 1 - ts / AN_TAKE_F; air = Math.max(air, 1 + (AN.stretchTakeY - 1) * u); r.x = 1 + (AN.stretchTakeX - 1) * u; }
      r.y = air;
      if (r.x === 1) r.x = 1 - (air - 1) * 0.5;
    }
    return r;
  }
  // The facing flip as an x scale: the facing sign, squashed through turnMinX for turnS (1 to turnMinX to -1). The sim's P.facing is untouched.
  function animTurnX() {
    var s = P.facing >= 0 ? 1 : -1;
    if (O.reduceShake) return s;
    var e = (S.frame - view.faceF) / AN_TURN_F;
    if (!(e >= 0 && e < 1)) return s;
    var m = AN.turnMinX;
    return e < 0.5 ? -s * (1 - (1 - m) * 2 * e) : s * (m + (1 - m) * (2 * e - 1));
  }
  // The forward lean in radians for the ground gait (0 standing, leanWalkDeg at a walk, leanRunDeg at a run). 0 under Reduce shake.
  function animLean() {
    if (O.reduceShake || !P.grounded || P.rider !== 'together') return 0;
    var a = Math.min(1, Math.abs(P.vx) / RUN), d = a <= 0.5 ? AN.leanWalkDeg * a / 0.5 : AN.leanWalkDeg + (AN.leanRunDeg - AN.leanWalkDeg) * (a - 0.5) / 0.5;
    return d * Math.PI / 180;
  }

  function resize() {
    if (!cv) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = Math.max(1, Math.floor(window.innerWidth)), h = Math.max(1, Math.floor(window.innerHeight));
    cv.width = Math.floor(w * dpr); cv.height = Math.floor(h * dpr);
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    view.w = cv.width; view.h = cv.height;
    view.sc = cv.height / VIEW_H;
    view.dpr = dpr;
    view.vh = VIEW_H;
    view.vw = cv.width / view.sc;
    var css = window.getComputedStyle(document.documentElement);   // the safe-area insets (index.html :root), CSS px
    ['t', 'r', 'b', 'l'].forEach(function (k) { view.safe[k] = parseFloat(css.getPropertyValue('--sa' + k)) || 0; });
    applyTouchLayout();   // the short-view rule depends on the window height
    if (h >= w && isTouchDevice()) autoPause();   // portrait: the rotate prompt covers the run
  }

  // The camera leads in the facing direction: leadAheadFrac of the view lies ahead of the player (SPEC, Camera). Facing
  // right the player stands 1 - leadAheadFrac from the left edge, facing left leadAheadFrac from it. A marked chase holds
  // the 50/50 frame and ignores the facing.
  // A Climb level file sets camera: {climb: true}; the numbers are tuning camera.climb (PLAYTEST: the v3 spec has no Climb camera).
  function climbCam() { return S.L.camera && S.L.camera.climb ? CAM.climb : null; }
  function camTargetLead() {
    var cc = climbCam();
    if (cc) return cc.lead;   // a fixed frame: the shaft is narrow and wall-jumps would otherwise swing the pan
    if (S.hush.chase) return CAM.chaseLead;
    return view.camFacing > 0 ? 1 - CAM.leadAheadFrac : CAM.leadAheadFrac;
  }

  // A new run or a restart puts the frame where it belongs at once: no pan from the old position.
  function resetCamera() {
    view.camFacing = P.facing; view.faceHold = 0; view.chaseWas = !!S.hush.chase; view.leadS = CAM.leadEaseS;
    view.lead = camTargetLead();
    view.camX = P.x - view.lead * view.vw;
    camLockStep(true);
    // The floor line is where it belongs from the first frame (no ease down from zero).
    var base0 = -GROUND_FRAC * view.vh, top0 = base0 + (1 - CAM.vertFreeFrac) * view.vh;
    view.camBottom = P.y + BODY_H > top0 ? P.y + BODY_H - (1 - CAM.vertFreeFrac) * view.vh : base0;
    var cc = climbCam();
    if (cc) view.camBottom = Math.max(base0, P.y - cc.feetFrac * view.vh);
  }

  // Runs in the fixed step, so the frame follows the game-speed assist and a test reads the same camera every time.
  function updateCamera() {
    if (!S || !P) return;
    // The lead mirrors only once the new facing has been held turnHoldS (so quick taps back do not swing the frame), then
    // pans over turnPanS. Standing still keeps the last facing's lead.
    if (P.facing === view.camFacing) view.faceHold = 0;
    else if (++view.faceHold >= TURN_HOLD_F) { view.camFacing = P.facing; view.faceHold = 0; view.leadS = CAM.turnPanS; }
    var chase = !!S.hush.chase;
    if (chase !== view.chaseWas) { view.chaseWas = chase; view.leadS = CAM.leadEaseS; }
    var target = camTargetLead();
    var k = 1 - Math.exp(-DT * EASE_LOG / Math.max(EPS, view.leadS));
    view.lead += (target - view.lead) * k;
    view.camX = P.x - view.lead * view.vw;
    camLockStep(false);
    var base = -GROUND_FRAC * view.vh;
    var want = base;
    var topLimit = base + (1 - CAM.vertFreeFrac) * view.vh;
    if (P.y + BODY_H > topLimit) want = P.y + BODY_H - (1 - CAM.vertFreeFrac) * view.vh;
    var cc = climbCam();
    if (cc) {
      // Climb: the feet stay between feetFrac and feetMaxFrac of the view height; the frame follows up and down, never below the floor line.
      want = view.camBottom;
      if (P.y - view.camBottom < cc.feetFrac * view.vh) want = P.y - cc.feetFrac * view.vh;
      else if (P.y - view.camBottom > cc.feetMaxFrac * view.vh) want = P.y - cc.feetMaxFrac * view.vh;
      want = Math.max(base, want);
    }
    var kv = 1 - Math.exp(-DT * EASE_LOG / Math.max(EPS, CAM.vertSnapS));
    view.camBottom += (want - view.camBottom) * kv;
  }

  // The scale moment's draw zoom (view.zoom, 1 outside it) is about the floor line at the bottom centre of the view.
  function zoomX(sx) { var z = view.zoom; return z === 1 ? sx : view.w * 0.5 + (sx - view.w * 0.5) * z; }
  function zoomY(sy) { var z = view.zoom; return z === 1 ? sy : view.h * (1 - GROUND_FRAC) + (sy - view.h * (1 - GROUND_FRAC)) * z; }
  function wx(x) { return zoomX((x - view.camX) * view.sc); }
  function wy(y) { return zoomY(view.h - (y - view.camBottom) * view.sc); }

  function drawBackground() {
    var gr = g.createLinearGradient(0, 0, 0, view.h);
    gr.addColorStop(0, '#e9c2b4');
    gr.addColorStop(0.55, '#d79c98');
    gr.addColorStop(1, '#b57c84');
    g.fillStyle = gr;
    g.fillRect(0, 0, view.w, view.h);
    drawWindowBackdrop();
    drawLevelBackdrop();
    drawDresserEdges();
  }

  // The scale moment's "whole dresser": silhouettes of the dresser's uprights, top cornice and a shelf rail, drawn only while the view
  // is pulled back (zoom under 0.9). They are laid out for the fully pulled-back view and scale with the zoom about the floor line, so
  // at 0.9 they are still off the edges and slide in as the camera pulls back. The look (warm wood fill, top-lit edge, inner shadow and
  // a deep-plum painted edge band, so they read against the night window and never as ink) is in render.dresser in tuning.json. The
  // fade is by zoom only; nothing pulses or moves, so Reduce flashing and Reduce shake draw the same. Render only.
  function drawDresserEdges() {
    var z = view.zoom;
    LAY.dresserEdges = false;
    if (!(z < 0.9) || !S || S.screen === 'title') return;
    LAY.dresserEdges = true;
    var D = TU.render.dresser;
    var fade = Math.max(0, Math.min(1, (0.9 - z) / (0.9 - SCALE.zoom)));   // 0 at zoom 0.9, 1 at the moment's far zoom
    var s = z / SCALE.zoom, w = view.w, h = view.h, cx = w * 0.5, py = h * (1 - GROUND_FRAC);
    var X = function (u) { return cx + (u * w - cx) * s; }, Y = function (v) { return py + (v * h - py) * s; };
    var uw = X(0.05) - X(0);                                                 // an upright's width (drawn)
    var band = Math.min(Math.max(D.minPx, view.sc * D.outlinePx * z), uw * 0.25);   // the edge band, px
    var rgba = function (c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a * fade).toFixed(3) + ')'; };
    var top = Y(0), bottom = h * 2, cornB = Y(0.07), railT = Y(0.40), railB = Y(0.43);
    var upL = [X(0), top, X(0.05) - X(0), bottom - top], upR = [X(0.95), top, X(1) - X(0.95), bottom - top];
    var corn = [X(0), top, X(1) - X(0), cornB - top], rail = [X(0.05), railT, X(0.95) - X(0.05), railB - railT];
    LAY.draws.push('dresser:' + fade.toFixed(2) + ':' + band.toFixed(1));   // for the test
    g.save();
    // 1. The warm wood: the uprights and the cornice in one path, then the rail a shade softer than them.
    g.beginPath();
    [upL, upR, corn].forEach(function (r) { g.rect(r[0], r[1], r[2], r[3]); });
    g.fillStyle = rgba(D.woodRGB, D.fillAlpha); g.fill();
    g.fillStyle = rgba(D.woodRGB, D.fillAlpha * D.railFactor);
    g.fillRect(rail[0], rail[1], rail[2], rail[3]);
    // 2. The top-lit edge: a strip along the top of the cornice and the outer side of each upright.
    g.fillStyle = rgba(D.litRGB, D.litAlpha);
    g.fillRect(corn[0], corn[1], corn[2], band);
    g.fillRect(upL[0], upL[1], band, upL[3]);
    g.fillRect(upR[0] + upR[2] - band, upR[1], band, upR[3]);
    // 3. The inner shadow: two bands' width on the inside of each upright and under the cornice, behind the plum edge.
    g.fillStyle = rgba(D.shadowRGB, D.shadowAlpha);
    g.fillRect(upL[0] + upL[2] - 2 * band, cornB, 2 * band, upL[3]);
    g.fillRect(upR[0], cornB, 2 * band, upR[3]);
    g.fillRect(upL[0] + upL[2], cornB - 2 * band, corn[2] - upL[2] - upR[2], 2 * band);
    // 4. The painted plum edge on the inside of each upright, under the cornice, and on the rail's top and bottom.
    g.fillStyle = rgba(D.plumRGB, D.edgeAlpha);
    g.fillRect(upL[0] + upL[2] - band, cornB, band, upL[3]);
    g.fillRect(upR[0], cornB, band, upR[3]);
    g.fillRect(upL[0] + upL[2], cornB - band, corn[2] - upL[2] - upR[2], band);
    g.fillStyle = rgba(D.plumRGB, D.edgeAlpha * D.railFactor);
    g.fillRect(rail[0], rail[1], rail[2], band);
    g.fillRect(rail[0], rail[1] + rail[3] - band, rail[2], band);
    g.restore();
  }

  function inkW(px) { return px / view.sc; }

  // Victim tremble (design v3 Feel: 'During the freeze the target trembles, not the attacker. 6 px decaying to 0; sideways on the ground,
  // vertical in the air'). Render only: the offset in KL for what the freeze is about (an entity, or 'pair' when the pair was hurt), or
  // null. It runs on the freeze's own ticks (S.frame stands still), flips sign every tick and is off under Reduce shake.
  function victimShake(v) {
    if (!S || S.freeze <= 0 || S.victim !== v || O.reduceShake) return null;
    var amp = ptl(HS_SHAKE) * (S.freeze / S.freezeTotal) * (S.freeze % 2 ? 1 : -1);
    var air = v === 'pair' ? !P.grounded : Math.abs(v.vy || 0) > 0.05;
    LAY.draws.push('victimShake:' + (air ? 'y' : 'x'));
    return air ? { x: 0, y: amp } : { x: amp, y: 0 };
  }

  // Puts the world transform on the canvas (the caller saves and restores): KL units, Y up, with the smash kick and the Glass warp.
  function beginWorld() {
    var sc = view.sc;
    // Smash kick: the picture jolts sideways for a few steps, shrinking. Not drawn under Reduce shake (never set then).
    var kick = 0;
    if (S.kickUntil > S.frame) { var kl = S.kickUntil - S.frame; kick = (Math.floor(kl / FR) % 2 ? 1 : -1) * HB_KICK * kl / HB_KICK_F; }
    // Scale moment: the whole picture scales about the floor line at the bottom centre (the HUD is drawn after, unscaled).
    var z = view.zoom, cx = view.w * 0.5, py = view.h * (1 - GROUND_FRAC);
    g.setTransform(sc * z, 0, 0, -sc * z, cx * (1 - z) - (view.camX + kick) * sc * z, py * (1 - z) + z * (view.h + view.camBottom * sc));
    // Camera shake (tuning fx.shake): a decaying wobble in device px on a hit or a kill. Render only, off under Reduce shake.
    if (!O.reduceShake && S.frame - S.shakeF < TU.fx.shake.frames) {
      var sa = ptl(S.shakeAmp) * (1 - (S.frame - S.shakeF) / TU.fx.shake.frames);
      g.translate(Math.sin(S.frame * 1.7) * sa, Math.cos(S.frame * 2.3) * sa * 0.6);
      LAY.draws.push('shake:' + sa.toFixed(2));
    }
    // Inside the Glass (Level 2, SIMPLE VERSION): render-only scale about the pair for about 3 s. It never touches the sim, and it is
    // off under Reduce shake so a player who asked for calm gets a still room.
    var warp = (S.flags.warp && !O.reduceShake) ? S.flags.warp : 0;
    if (warp) { var wsc = 1 + TU.combat.l2.glass.zoom * warp; g.translate(P.x, P.y + 1); g.scale(wsc, wsc); g.translate(-P.x, -(P.y + 1)); }
  }

  // Kinds with an overlay hook are drawn here, after the Cogs panel and before any card, so the panel never hides them: a part
  // the player must reach (the Level 3 knots) stays visible under the HUD. Render only.
  function drawOverlays() {
    if (!S || S.screen === 'title') return;
    g.save();
    beginWorld();
    for (var i = 0; i < S.ents.length; i++) {
      var e = S.ents[i], def = K[e.k];
      if (!def || !def.overlay || e.hidden || e.x0 === undefined) continue;
      if (e.x1 < viewL() - 2 || e.x0 > viewR() + 2) continue;
      if (LAY.order.indexOf('overlay:' + e.k) < 0) LAY.order.push('overlay:' + e.k);
      def.overlay(g, e, E, view);
    }
    g.restore();
  }

  function drawWorld() {
    if (!S) return;
    LAY.order.push('world');
    g.save();
    beginWorld();
    var shadows = contactShadows();
    for (var i = 0; i < S.ents.length; i++) {
      var e = S.ents[i];
      if (e.hidden || e.x0 === undefined) continue;
      if (e.x1 < viewL() - 2 || e.x0 > viewR() + 2) continue;
      var def = K[e.k];
      var vs = victimShake(e);
      // Knockback nudge (tuning fx.knock): a hit enemy slides away from the shot's travel, decaying; off under Reduce shake.
      var ng = (!O.reduceShake && e.nudgeF !== undefined && S.frame - e.nudgeF < TU.fx.knock.frames) ? 1 - (S.frame - e.nudgeF) / TU.fx.knock.frames : 0;
      if (ng > 0) { LAY.draws.push('knock:' + ng.toFixed(2)); g.save(); g.translate(e.nudgeDx * ng * TU.fx.knock.distKL, 0); }
      if (vs) { g.save(); g.translate(vs.x, vs.y); }
      if (def && def.draw) def.draw(g, e, E, view); else drawKindDefault(e);
      if (vs) g.restore();
      if (ng > 0) g.restore();
      if (shadows[i]) paintShadows(shadows[i]);
    }
    if (P.carry >= 0) drawKindDefault(S.ents[P.carry]);
    drawCrumbs();
    drawPurrAura();
    // Refusal: Bobbin wobbles (not under Reduce shake) and an ink "no" mark shows over him.
    var wobbled = P.refuseF > 0 && !O.reduceShake;
    if (wobbled) { g.save(); g.translate(Math.sin(P.refuseF * 1.7) * 0.08 * (P.refuseF / HB_REFUSE), 0); }
    // The sneeze (Level 1): the sim is frozen, the picture carries the pair off to the right in an arc. Render only.
    var snU = sneezeU();
    if (snU > 0) { g.save(); g.translate(snU * TU.combat.sack.sneeze.carryKL, Math.sin(snU * Math.PI) * 1.4 + snU * 1.2); }
    var pvs = victimShake('pair');
    if (pvs) { g.save(); g.translate(pvs.x, pvs.y); }
    drawPlayer();
    if (pvs) g.restore();
    if (snU > 0) g.restore();
    if (wobbled) g.restore();
    drawRefuseMark();
    drawCombat();
    drawFx();
    g.restore();
    drawHush();
  }

  // Gun feel and payoffs, drawn in world space: the muzzle flash star where the last shot left the barrel (tuning fx.muzzle)
  // and the landing or pounce dust at the pair's feet (tuning fx.dust, off under Reduce shake). Render only.
  function drawFx() {
    var mf = TU.fx.muzzle, mAge = S.frame - P.muzzleF;
    if (mAge >= 0 && mAge < mf.frames) {
      var mu = 1 - mAge / mf.frames, mr = mf.radiusKL * (0.55 + 0.45 * mu);
      var pop = mAge < mf.frames / 2 ? 'muzzle_2' : 'muzzle_1';   // the pack's burst, then its puff
      g.save();
      g.translate(P.muzzleX, P.muzzleY); g.rotate(P.muzzleDeg * Math.PI / 180);
      if (actOne() && drawSprite(pop, { x0: -mr, x1: mr, y0: -mr, y1: mr })) { g.restore(); LAY.draws.push('muzzle:' + mu.toFixed(2)); }
      else {
      g.globalAlpha = mu; g.fillStyle = '#ffe9a8'; g.strokeStyle = '#1c1a2b'; g.lineWidth = 0.025; g.lineJoin = 'round';
      g.beginPath();
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4, rr = i % 2 === 0 ? mr : mr * 0.38;
        var px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath(); g.fill(); g.stroke();
      g.restore();
      LAY.draws.push('muzzle:' + mu.toFixed(2));
      }
    }
    var df = TU.fx.dust, dAge = S.frame - P.dustF;
    if (dAge >= 0 && dAge < df.frames && !O.reduceShake) {
      var du = 1 - dAge / df.frames, n = df.puffs, pw2 = 0.25 + 0.75 * (P.dustPow || 0);
      g.fillStyle = '#d9c9a8'; g.strokeStyle = '#1c1a2b'; g.lineWidth = 0.02;
      for (var j = 0; j < n; j++) {
        var an = (j / n) * Math.PI * 2 + dAge * 0.35, rr2 = (0.12 + 0.55 * (1 - du)) * pw2 + 0.06;
        var dx = P.x + Math.cos(an) * rr2, dy = P.y + 0.05 + Math.abs(Math.sin(an)) * rr2 * 0.45;
        g.globalAlpha = du * 0.85;
        g.beginPath(); g.arc(dx, dy, 0.05 + 0.06 * (1 - du) * pw2, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      g.globalAlpha = 1;
      LAY.draws.push('dust:' + du.toFixed(2));
    }
  }


  // Where the gun sits: in Bobbin's paws, a little ahead of his chest. The pickup glow uses the same point.
  function gunPaws() { return { x: P.x + P.facing * 0.4, y: P.y + BODY_H * 0.62 }; }

  // Draw only: the frame the held gun's ammo last changed (and which gun it was), so the ammo pips show for 1.5 s after a shot,
  // a pickup or a refill and then tuck away. It reads state and writes nothing the simulation looks at.
  var gunSeen = { id: null, ammo: -1, f: -1e9 };

  // The held gun, inked, in Bobbin's paws: a small pepper mill (a rounded barrel with a cap and a crank dot) for the Pepper Mill,
  // a stubby crossbow for the Crossbow. It faces the way the pair faces and tilts with the aim while Throw is held. Ammo is a short
  // row of pips under it, shown only while the ammo has just changed.
  function drawHeldGun(lw) {
    var fc = P.facing, pw = gunPaws(), gun = S.gun;
    if (gunSeen.id !== gun.id || gunSeen.ammo !== gun.ammo || S.frame < gunSeen.f) gunSeen = { id: gun.id, ammo: gun.ammo, f: S.frame };
    var tilt = 0;
    if (IN.mask & M_THROW) { var am = aimNow(); tilt = am.rel * (am.s === fc ? 1 : 0.6); }
    // Recoil (tuning fx.recoil): the gun kicks back along the side the shot left on, settling over a few frames.
    var rk = S.frame - P.recoilF, rkN = (!O.reduceShake && rk >= 0 && rk < TU.fx.recoil.frames) ? 1 - rk / TU.fx.recoil.frames : 0;
    if (rkN > 0) LAY.draws.push('recoil:' + rkN.toFixed(2));
    g.save();
    g.translate(pw.x - fc * rkN * TU.fx.recoil.distKL, pw.y); g.scale(fc * 1.3, 1.3); g.rotate(tilt);
    g.strokeStyle = '#1c1a2b'; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round';
    if (gun.id === 'crossbow') {
      g.fillStyle = '#8a5a34';
      g.beginPath(); g.rect(-0.2, -0.05, 0.5, 0.1); g.fill(); g.stroke();                  // the stock
      g.fillStyle = '#e8c98c';
      g.beginPath(); g.moveTo(0.12, -0.2); g.quadraticCurveTo(0.26, 0, 0.12, 0.2); g.stroke(); // the bow arm
      g.fillStyle = '#e0664f'; g.beginPath(); g.arc(0.3, 0, 0.04, 0, Math.PI * 2); g.fill(); g.stroke();
    } else {
      g.fillStyle = '#8a5a34';                                                             // the barrel: wider at the back, narrow at the muzzle
      g.beginPath(); g.moveTo(-0.17, -0.1); g.lineTo(0.22, -0.07); g.lineTo(0.22, 0.07); g.lineTo(-0.17, 0.1); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#c9a36a';                                                             // the cap at the back
      g.beginPath(); g.ellipse(-0.19, 0, 0.06, 0.12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#5a3a2a';                                                             // the muzzle
      g.beginPath(); g.rect(0.22, -0.075, 0.07, 0.15); g.fill(); g.stroke();
      g.fillStyle = '#f3d27a';                                                             // the crank dot on top
      g.beginPath(); g.moveTo(-0.05, 0.09); g.lineTo(-0.05, 0.19); g.stroke();
      g.beginPath(); g.arc(-0.05, 0.2, 0.04, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.restore();
    var age = S.frame - gunSeen.f, showF = Math.round(1.5 * FPS);
    if (age >= 0 && age < showF) {
      var n = Math.min(gun.max, 8), on = Math.ceil(gun.ammo / gun.max * n - 1e-6), pitch = 0.16, x0 = pw.x - (n - 1) * pitch * 0.5, y = pw.y - 0.36;
      g.globalAlpha = Math.min(1, (showF - age) / Math.round(0.3 * FPS));
      g.lineWidth = lw * 0.8; g.strokeStyle = '#1c1a2b';
      for (var i = 0; i < n; i++) {
        g.fillStyle = i < on ? '#f3d27a' : '#5b5a6e';
        g.beginPath(); g.arc(x0 + i * pitch, y, 0.045, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      g.globalAlpha = 1;
      LAY.draws.push('gunPips');
    }
    LAY.draws.push('gunHeld');
  }

  // Combat drawing (KL units, Y up): shots, the Sneeze Cloud, the gun and its ammo on Bobbin, the bells on his scarf,
  // and a thin hit-point bar on an enemy that has been hurt.
  function drawCombat() {
    var lw = inkW(view.sc * 0.05);
    for (var i = 0; i < S.shots.length; i++) {
      var s = S.shots[i];
      g.lineWidth = lw; g.strokeStyle = '#1c1a2b';
      if (s.kind === 'crossbow' || s.kind === 'splinter') {   // a toothpick: a long inked stick with a bright tip, pointing along its flight
        var ang = Math.atan2(s.vy, s.vx), len = s.kind === 'splinter' ? 0.9 : 0.6;
        g.save(); g.translate(s.x, s.y); g.rotate(ang);
        g.fillStyle = s.kind === 'splinter' ? '#f3d27a' : '#e8c98c';
        g.beginPath(); g.rect(-len, -0.045, len, 0.09); g.fill(); g.stroke();
        g.fillStyle = '#e0664f'; g.beginPath(); g.moveTo(0, -0.07); g.lineTo(0.14, 0); g.lineTo(0, 0.07); g.closePath(); g.fill(); g.stroke();
        g.restore();
        continue;
      }
      g.fillStyle = s.kind === 'pepper' ? '#5a3a2a' : (s.kind === 'button' ? '#f3d27a' : '#ffe9c4');
      g.beginPath(); g.arc(s.x, s.y, Math.max(s.r, 0.07) * (s.kind === 'flick' ? 1.1 : 1), 0, Math.PI * 2); g.fill(); g.stroke();
    }
    for (var c = 0; c < S.clouds.length; c++) {
      var cl = S.clouds[c], k = Math.max(0, (cl.until - S.frame) / Math.max(1, Math.round(PPR.cloud.lifeS * FPS)));
      g.globalAlpha = 0.35 + 0.5 * k; g.fillStyle = '#d9b98a'; g.strokeStyle = '#1c1a2b'; g.lineWidth = lw;
      var cx = (cl.x0 + cl.x1) * 0.5, cy = (cl.y0 + cl.y1) * 0.5, rr = (cl.x1 - cl.x0) * 0.25;
      for (var n = 0; n < 5; n++) {
        var a = n * 1.26 + S.frame * 0.05;
        g.beginPath(); g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9, rr * 0.8, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      g.globalAlpha = 1;
    }
    for (var j = 0; j < S.ents.length; j++) {
      var e = S.ents[j];
      if (e.hidden || e.dead || !(e.hp > 0) || e.maxHp === undefined || e.hp >= e.maxHp || e.x0 === undefined) continue;
      // 0.12 KL bar in a 0.2 KL ink frame; warm amber fill, and a cream cap at the left end so the bar does not rely on colour alone.
      var bw = Math.max(0.8, Math.min(3, (e.x1 - e.x0))), bx = (e.x0 + e.x1) * 0.5 - bw * 0.5, by = e.y1 + 0.12, bh = 0.12, capW = 0.06;
      g.fillStyle = '#1c1a2b'; g.fillRect(bx - 0.04, by - 0.04, bw + 0.08, bh + 0.08);
      g.fillStyle = '#f2b233'; g.fillRect(bx, by, bw * e.hp / e.maxHp, bh);
      g.fillStyle = '#fff6e0'; g.fillRect(bx, by, capW, bh);
      LAY.draws.push('enemyBar');
    }
    // Bobbin's bells on his scarf, and the gun in his paws.
    var fc = P.facing, bx0 = P.x - fc * 0.32, by0 = P.y + BODY_H * 0.74;
    for (var b = 0; b < S.bells; b++) {
      var bxx = bx0 + (b - (S.bells - 1) / 2) * 0.17;
      g.fillStyle = '#d7dde6'; g.strokeStyle = '#1c1a2b'; g.lineWidth = lw;
      g.beginPath(); g.arc(bxx, by0, 0.065, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    // A gun that is being tossed to him (E.pickupMoment) is not in his paws yet; once he has fired it, it is.
    if (S.gun && !(S.frame < S.pickF && S.gun.ammo >= S.gun.max)) drawHeldGun(lw);
    // Aim tick (draw only): while Throw is held and the aim is off the straight line ahead, a short inked chevron points where
    // the shot will go, so a backward or diagonal aim reads. It is drawn from the same aim the shot uses and writes nothing.
    if ((IN.mask & M_THROW) && P.carry < 0) {
      var am = aimNow();
      if (am.sector !== 'fwd' || am.auto) {
        var mz = gunMuzzle(am.s), ar = am.rel, ux = am.s * Math.cos(ar), uy = Math.sin(ar);
        g.strokeStyle = '#1c1a2b'; g.lineWidth = lw * 1.6; g.lineCap = 'round';
        g.beginPath(); g.moveTo(mz.x + ux * 0.55, mz.y + uy * 0.55); g.lineTo(mz.x + ux * 0.95, mz.y + uy * 0.95); g.stroke();
        g.strokeStyle = '#f4d58a'; g.lineWidth = lw * 0.8;
        g.beginPath(); g.moveTo(mz.x + ux * 0.55, mz.y + uy * 0.55); g.lineTo(mz.x + ux * 0.95, mz.y + uy * 0.95); g.stroke();
        g.lineCap = 'butt';
        LAY.draws.push('aimTick');
      }
    }
  }

  // The pickup moment (design v3: gun pickup 100 ms): a flash of the whole picture for pickupFlashS (not under Reduce flashing) and a
  // warm glow on the gun that fades over pickupGlowS. Drawn over the world, under the HUD. It never freezes or moves anything.
  function drawPickupMoment() {
    if (!S || !P || !(S.pickF > -1e8)) return;
    var D = TU.level1.dress, age = S.frame - S.pickF;
    var flashF = Math.round(D.pickupFlashS * FPS), glowF = Math.max(flashF, Math.round(D.pickupGlowS * FPS));
    if (age < 0 || age >= glowF) return;
    g.save();
    beginWorld();
    var k = 1 - age / glowF, gp = gunPaws(), gx = gp.x, gy = gp.y;
    var gr = g.createRadialGradient(gx, gy, 0.05, gx, gy, 1.2);
    gr.addColorStop(0, 'rgba(255,226,140,' + (0.6 * k) + ')'); gr.addColorStop(1, 'rgba(255,226,140,0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(gx, gy, 1.2, 0, Math.PI * 2); g.fill();
    g.restore();
    LAY.draws.push('gunGlow');
    if (age < flashF && !O.reduceFlashing) {
      g.fillStyle = 'rgba(255,244,214,' + (D.pickupFlashAlpha * (1 - age / flashF)) + ')';
      g.fillRect(0, 0, view.w, view.h);
      LAY.draws.push('pickupFlash');
    }
  }

  // Hazard outlines: thicker ink around hazards when the option is on (KL units, like every line here).
  function hazardInk() { return O.outlines ? 0.16 : 0.08; }

  // A hazard is a row of spikes on a heavy ink base, so its shape marks it, not only its coral fill.
  function drawHazard(e) {
    var w = e.x1 - e.x0, n = Math.max(2, Math.round(w / 0.3));
    g.fillStyle = '#e0664f'; g.strokeStyle = '#1c1a2b'; g.lineWidth = hazardInk();
    g.beginPath(); g.moveTo(e.x0, e.y0);
    for (var i = 0; i < n; i++) {
      g.lineTo(e.x0 + w * (i + 0.5) / n, e.y1);
      g.lineTo(e.x0 + w * (i + 1) / n, e.y0);
    }
    g.closePath(); g.fill(); g.stroke();
  }

  // A plain wall (Level 1's end gate) is a tall dresser door, inked and flat: a frame, a column of inset panels and brass knobs.
  function drawDresserDoor(e) {
    var w = e.x1 - e.x0, h = e.y1 - e.y0, n = Math.max(1, Math.round(h / 1.6)), ph = h / n;
    g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.09);
    g.fillStyle = '#a9714f'; g.fillRect(e.x0, e.y0, w, h); g.strokeRect(e.x0, e.y0, w, h);
    g.lineWidth = inkW(view.sc * 0.05);
    for (var i = 0; i < n; i++) {
      var y = e.y0 + ph * i;
      g.fillStyle = '#c4895f'; g.fillRect(e.x0 + w * 0.14, y + ph * 0.1, w * 0.72, ph * 0.8); g.strokeRect(e.x0 + w * 0.14, y + ph * 0.1, w * 0.72, ph * 0.8);
      g.fillStyle = '#e8b95a'; g.beginPath(); g.arc(e.x0 + w * 0.3, y + ph * 0.5, Math.min(0.11, w * 0.14), 0, Math.PI * 2); g.fill(); g.stroke();
    }
  }

  function drawKindDefault(e) {
    if (e.k === 'floor') {
      // Drawn from its collision box: the walking surface is the top edge at y1, with an ink line.
      // Dark cabinet teal under the counter strip, with a darker kickboard band along its foot.
      g.fillStyle = '#21494f'; g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.07);
      g.fillRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0);
      g.fillStyle = '#142c33'; g.fillRect(e.x0, e.y1 - FLOOR_ART_KL - 0.3, e.x1 - e.x0, 0.3);
      drawFloorArt(e);
      if (S.L.paintFloor) S.L.paintFloor(g, e, E, { x0: viewL(), x1: viewR() });   // Level 1's drawer front, under the ink line
      g.beginPath(); g.moveTo(e.x0, e.y1); g.lineTo(e.x1, e.y1); g.stroke();
    } else if (e.k === 'ledge') {
      if (!(e.art && S.L.paintLedge && S.L.paintLedge(g, e, E))) drawLedge(e);
    } else if (e.k === 'wall') {
      drawDresserDoor(e);
      LAY.draws.push('door');
    } else if (e.k === 'hazard') {
      drawHazard(e);
    } else if (e.k === 'cog') {
      if (e.done) return;
      drawPickupPop(e, Math.floor(S.frame / COG_SPIN_FRAMES) % 2 ? 'cog_edge' : 'cog', function () { drawCog(e.x, e.y); });
    } else if (e.k === 'ribbon') {
      if (e.done) return;
      if (e.gate && !S.flags[e.gate]) return;
      drawPickupPop(e, 'ribbon', function () {
        g.fillStyle = '#ff7a6b'; g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.07);
        g.beginPath(); g.moveTo(e.x - 0.35, e.y - 0.25); g.lineTo(e.x + 0.35, e.y - 0.25);
        g.lineTo(e.x + 0.2, e.y + 0.1); g.lineTo(e.x + 0.35, e.y + 0.4); g.lineTo(e.x - 0.35, e.y + 0.4); g.lineTo(e.x - 0.2, e.y + 0.1);
        g.closePath(); g.fill(); g.stroke();
      });
    } else if (e.k === 'nl') {
      if (drawSprite(e.lit ? 'nightlight_lit' : 'nightlight_off', e)) return;
      g.fillStyle = e.lit ? '#ffd27a' : '#c9a98a'; g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.07);
      var nly = e.y0 || 0;   // a Climb night-light stands on its landing
      g.fillRect(e.x - 0.18, nly, 0.36, 0.7); g.strokeRect(e.x - 0.18, nly, 0.36, 0.7);
      g.beginPath(); g.arc(e.x, nly + 0.9, 0.2, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (e.k === 'box' && e.cube) {
      paintCube(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0, 0);
      LAY.draws.push('cube:painted');
    } else if (e.k === 'box') {
      if (drawSprite('matchbox', e)) return;
      g.fillStyle = '#c8443a'; g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.07);
      g.fillRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0); g.strokeRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0);
    } else if (e.k === 'target') {
      if (drawSprite('spoon', e)) return;
      g.fillStyle = '#f3d27a'; g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.07);
      g.fillRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0); g.strokeRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0);
    }
  }

  // Cogs and ribbons pop off the painted wall (render.pickupPop): a soft gold halo, an ink rim and a warm cream rim round the sprite's
  // own shape, a slow bob and a now-and-then glint. Draw only: the box never moves. Reduce shake and Reduce flashing hold it still; Reduce
  // flashing also drops the glint. Sizes come from the box, so the two cog frames keep one halo.
  var PP = TU.render.pickupPop;
  var PP_RING = [[1, 0], [0.71, 0.71], [0, 1], [-0.71, 0.71], [-1, 0], [-0.71, -0.71], [0, -1], [0.71, -0.71]];
  function popHalo(c, x, y, r) {
    for (var h = 0; h < 2; h++) {
      c.fillStyle = 'rgba(255,214,120,' + PP.haloAlpha * (h + 1) / 2 + ')';
      c.beginPath(); c.arc(x, y, r + PP.haloKL * (1 - h * 0.5), 0, Math.PI * 2); c.fill();
    }
  }
  // Halo, both rims and the sprite never change, so they are baked once per sprite into one padded canvas and drawn as one image a
  // frame. Baked at the screen's pixels per KL, rounded up to 8; a resize that changes that drops the whole cache.
  var POPS = {}, popPx = 0;
  function popBake(name, H) {
    var a = ART.list[name];
    if (!a || !a.ok || !(H > 0)) return null;
    var px = Math.ceil(view.sc / 8) * 8;
    if (px !== popPx) { popPx = px; POPS = {}; }
    var key = name + '|' + H.toFixed(3), b = POPS[key];
    if (b) return b;
    var W = a.w * H / a.h, rim = PP.rimKL + PP.inkKL, halo = H * 0.5 + PP.haloKL;
    var hw = Math.max(W * 0.5 + rim, halo), hh = Math.max(H * 0.5 + rim, halo);
    var c = document.createElement('canvas');
    c.width = Math.ceil(2 * hw * px); c.height = Math.ceil(2 * hh * px);
    var cg = c.getContext('2d');
    cg.scale(c.width / (2 * hw), c.height / (2 * hh)); cg.translate(hw, hh);
    popHalo(cg, 0, 0, H * 0.5);
    [['#1c1a2b', rim], ['#ffe6a8', PP.rimKL]].forEach(function (ring) {
      var t = tintedArt(name, ring[0], 1);
      for (var k = 0; k < PP_RING.length; k++) cg.drawImage(t.img, PP_RING[k][0] * ring[1] - W * 0.5, PP_RING[k][1] * ring[1] - H * 0.5, W, H);
    });
    cg.drawImage(a.img, -W * 0.5, -H * 0.5, W, H);
    return (POPS[key] = { img: c, hw: hw, hh: hh });
  }
  function drawPickupPop(e, name, fallback) {
    var cx = (e.x0 + e.x1) * 0.5, cy = (e.y0 + e.y1) * 0.5, H = e.y1 - e.y0, r = H * 0.5;
    var still = O.reduceShake || O.reduceFlashing;
    var bob = still ? 0 : PP.bobKL * Math.sin(2 * Math.PI * S.frame / (PP.bobS * FPS) + e.x);
    g.save();
    g.translate(0, bob);
    var b = popBake(name, H);
    if (b) {
      g.save(); g.translate(cx, cy); g.scale(1, -1);   // the world is y up
      g.drawImage(b.img, -b.hw, -b.hh, 2 * b.hw, 2 * b.hh);
      g.restore();
    } else { popHalo(g, cx, cy, r); fallback(); }
    var every = Math.round(PP.glintEveryS * FPS), len = Math.round(PP.glintS * FPS);
    var age = (S.frame + Math.round(Math.abs(e.x) * 7)) % every;
    if (!O.reduceFlashing && age < len) {
      var gr = PP.glintKL * Math.sin(Math.PI * (age + 0.5) / len), gx = cx + r * 0.6, gy = cy + r * 0.6, w = gr * 0.25;
      g.fillStyle = '#fff1c4'; g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.025);
      g.beginPath(); g.moveTo(gx + gr, gy); g.lineTo(gx + w, gy + w); g.lineTo(gx, gy + gr); g.lineTo(gx - w, gy + w);
      g.lineTo(gx - gr, gy); g.lineTo(gx - w, gy - w); g.lineTo(gx, gy - gr); g.lineTo(gx + w, gy - w);
      g.closePath(); g.stroke(); g.fill();
    }
    g.restore();
    LAY.draws.push('pop:' + e.id + ':' + bob.toFixed(3));
  }

  function drawCog(x, y) {
    g.fillStyle = '#d9a441'; g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.07);
    g.beginPath(); g.arc(x, y, 0.3, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#1c1a2b';
    g.beginPath(); g.arc(x, y, 0.09, 0, Math.PI * 2); g.fill();
  }

  // Smash crumbs: flat-coloured chunks with an ink edge that fly out and fall. Render-only; the colour is the
  // crust's gold, never grey or pure white. Their list is pruned each step.
  function drawCrumbs() {
    for (var i = 0; i < S.fx.length; i++) {
      var c = S.fx[i], age = S.frame - c.f0;
      if (age < 0 || age >= HB_CRUMB_F) continue;
      var u = age / HB_CRUMB_F;
      g.fillStyle = '#e9b949'; g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.05);
      for (var k = 0; k < 7; k++) {
        var a = (k + 0.5) * Math.PI / 7;                         // fan upward and sideways
        var sp = 1.2 + (k % 3) * 0.5;
        var px = c.x + Math.cos(a) * sp * u * 1.6 + (k % 2 ? 1 : -1) * 0.2;
        var py = c.y + Math.sin(a) * sp * u * 1.6 - 2.2 * u * u * 3;
        var sz = 0.16 + 0.04 * (k % 3);
        g.beginPath(); g.moveTo(px - sz, py - sz * 0.6); g.lineTo(px + sz, py - sz); g.lineTo(px + sz * 0.7, py + sz); g.lineTo(px - sz * 0.8, py + sz * 0.6);
        g.closePath(); g.fill(); g.stroke();
      }
    }
  }

  // Purr glow on the pair: a soft warm gold radial gradient that grows in the meter's steps. It stays faint (render.purrAura)
  // until the meter is full or a dash runs; a dash adds speed streaks. The pulse is held still under Reduce flashing.
  function drawPurrAura() {
    var p = S.purr, dashing = p.dashLeft > 0;
    if (!S.moves.purr || (!dashing && p.banked <= 0)) return;
    var lvl = dashing ? PU_STEPS : p.banked;
    var pulse = O.reduceFlashing ? 0.5 : 0.5 + 0.5 * Math.sin(S.frame * Math.PI * 2 / PU_AURA);
    var cx = P.x - 0.1, cy = P.y + BODY_H * 0.5;
    var r = 0.8 + 0.3 * lvl + (dashing ? 0.3 : 0.1 * pulse);
    var a = lvl < PU_STEPS ? TU.render.purrAura.notFullAlpha : 0.16 + 0.1 * lvl + (dashing ? 0.1 : 0.06 * pulse);
    LAY.draws.push('purrAura:' + a.toFixed(2));
    var gr = g.createRadialGradient(cx, cy, 0.1, cx, cy, r);
    gr.addColorStop(0, 'rgba(255,210,122,' + a + ')'); gr.addColorStop(1, 'rgba(255,210,122,0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    if (!dashing) return;
    // Streaks behind, ink-edged gold bars; their length is fixed so a dash reads the same every frame.
    g.lineCap = 'round';
    for (var i = 0; i < 4; i++) {
      var yy = P.y + 0.25 + i * 0.32, len = (1.6 + (i % 2) * 0.8) * P.facing, x1 = P.x - P.facing * (0.6 + (i % 2) * 0.3);
      g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.14);
      g.beginPath(); g.moveTo(x1, yy); g.lineTo(x1 - len, yy); g.stroke();
      g.strokeStyle = '#ffd27a'; g.lineWidth = inkW(view.sc * 0.07);
      g.beginPath(); g.moveTo(x1, yy); g.lineTo(x1 - len, yy); g.stroke();
    }
    g.lineCap = 'butt';
  }

  // The refusal mark: a ring with a slash through it, cream with a heavy ink line, so it reads by shape alone.
  function drawRefuseMark() {
    if (P.refuseF <= 0) return;
    var x = P.x - 0.3, y = P.y + BODY_H + 0.55, r = 0.34;
    g.fillStyle = '#fff0d6'; g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.1);
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x - r * 0.7, y + r * 0.7); g.lineTo(x + r * 0.7, y - r * 0.7); g.stroke();
  }

  // Solo poses show one kitten's sprite. While the pair is together, the kitten a pose leaves out is drawn
  // first, behind the pose, each from its own box, so both stay on screen (review V-2). A dazed pair is not
  // together, so the tumble poses are not listed here.
  var SOLO_POSE = {
    bobbin_flutter: { who: 'bobbin', partner: 'button_hang' },
    bobbin_flutter_2: { who: 'bobbin', partner: 'button_hang' },
    button_carry_1: { who: 'button', partner: 'bobbin_stand' },
    button_carry_3: { who: 'button', partner: 'bobbin_stand' },
    button_carry_4: { who: 'button', partner: 'bobbin_stand' }
  };
  var BOBBIN_BOX_H = 1.0;   // Bobbin's own box, in KL: his placeholder reaches 1.0 (the thimble top)

  // Where each sprite's eyes and scarf knot are, as fractions of the sprite rect (x from the left, y from the bottom; the art faces right).
  // Measured on the cut frames. bob / btn: eye centres (only where they are open: these blink); er / ber: Bobbin's and Button's eye half
  // width and half height; knot: the coral scarf knot; head: Bobbin's head, for the lead halo where there is no blink.
  var LIFE = {
    rider_run_1: { bob: [[0.55, 0.725], [0.634, 0.725]], btn: [[0.807, 0.42], [0.881, 0.42]], knot: [0.36, 0.63] },
    rider_run_2: { bob: [[0.556, 0.708], [0.639, 0.708]], btn: [[0.8, 0.415], [0.875, 0.415]], knot: [0.34, 0.625] },
    rider_run_3: { bob: [[0.567, 0.71], [0.642, 0.71]], btn: [[0.821, 0.378], [0.891, 0.378]], knot: [0.37, 0.62] },
    rider_run_4: { bob: [[0.514, 0.70], [0.589, 0.70]], btn: [[0.813, 0.376], [0.884, 0.376]], knot: [0.34, 0.585] },
    rider_idle_1: { bob: [[0.474, 0.734], [0.57, 0.734]], btn: [[0.78, 0.485], [0.864, 0.485]], knot: [0.32, 0.62] },
    rider_idle_3: { bob: [[0.40, 0.77], [0.507, 0.77]], btn: [[0.737, 0.535], [0.833, 0.535]], knot: [0.245, 0.65] },
    rider_idle_4: { bob: [[0.46, 0.732], [0.553, 0.732]], btn: [[0.775, 0.47], [0.85, 0.47]], knot: [0.305, 0.60] },
    rider_jump_1: { bob: [[0.518, 0.706], [0.595, 0.706]], btn: [[0.776, 0.43], [0.857, 0.43]], knot: [0.34, 0.59] },
    rider_jump_2: { head: [0.58, 0.76] }, rider_jump_3: { head: [0.62, 0.63] }, rider_skid: { head: [0.53, 0.70] },
    rider_dash_1: { head: [0.54, 0.70] }, rider_dash_2: { head: [0.55, 0.70] }, rider_dash_3: { head: [0.62, 0.68] },
    rider_throw_2: { head: [0.50, 0.73] }, rider_throw_3: { head: [0.47, 0.73] },
    rider_panic_2: { head: [0.48, 0.74] }, rider_panic_3: { head: [0.47, 0.72] }, rider_panic_4: { head: [0.50, 0.72] },
    rider_fidget_1: { head: [0.48, 0.74] }, rider_fidget_2: { head: [0.48, 0.74] }, rider_fidget_3: { head: [0.48, 0.74] }, rider_fidget_4: { head: [0.48, 0.74] },
    bobbin_flutter: { bob: [[0.636, 0.604], [0.758, 0.604]], er: [0.036, 0.048] }
  };
  var BTN_EYE = [0.027, 0.042], BOB_EYE = [0.028, 0.042];
  var INK = '#1c1a2b', CORAL = '#ff7a6b';

  // A closed eye: a fur-coloured oval over the open eye and an inked lid line.
  function lid(rect, c, er, fill) {
    var rw = rect.x1 - rect.x0, rh = rect.y1 - rect.y0, x = rect.x0 + c[0] * rw, y = rect.y0 + c[1] * rh, rx = er[0] * rw, ry = er[1] * rh;
    g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.lineWidth = inkW(view.sc * 0.018); g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - rx * 0.9, y + ry * 0.15); g.quadraticCurveTo(x, y - ry * 0.9, x + rx * 0.9, y + ry * 0.15); g.stroke();
    g.lineCap = 'butt';
  }

  // Bobbin's coral scarf tail: a tapering inked ribbon from the knot, streaming behind (the art faces right, so behind is -x). It swings
  // on a sine, lies flatter and runs longer the faster he goes. Under Reduce shake it hangs still.
  function mixHex(a, b, t) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), o = 0;
    for (var sh = 16; sh >= 0; sh -= 8) o |= Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t) << sh;
    return '#' + ('000000' + o.toString(16)).slice(-6);
  }
  function scarfTail(rect, knot, idle) {
    var rw = rect.x1 - rect.x0, rh = rect.y1 - rect.y0, bx = rect.x0 + knot[0] * rw, by = rect.y0 + knot[1] * rh;
    var a = Math.min(1, Math.abs(P.vx) / RUN), still = O.reduceShake;
    var sway = still ? 0 : AN.tailSwayRad * Math.sin(2 * Math.PI * S.simT / AN.tailPeriodS);
    if (idle && !still) {   // standing: a slow flick every tailFlickPeriodS on top of the sway
      var fd = (S.simT % AN.tailFlickPeriodS) / AN.tailFlickS;
      if (fd < 1) { sway += AN.tailFlickRad * Math.sin(Math.PI * fd); LAY.draws.push('idle:tail'); }
    }
    var th = 0.55 * (1 - (still ? 0 : a)) + sway, L = AN.scarfLenKL * (1 + (still ? 0 : AN.scarfLag * a));
    var dx = -Math.cos(th), dy = -Math.sin(th), px = -dy, py = dx, N = 5, up = [], dn = [];
    for (var i = 0; i <= N; i++) {
      var u = i / N, w = 0.042 * (1 - u) + 0.008, wave = still ? 0 : Math.sin(2 * Math.PI * S.simT / AN.tailPeriodS * 1.3 - u * 4) * 0.03 * u;
      var cx = bx + dx * L * u + px * wave, cy = by + dy * L * u + py * wave;
      up.push([cx + px * w, cy + py * w]); dn.push([cx - px * w, cy - py * w]);
    }
    // After a Swap the scarf takes the new leader's chip colour (gold for Bobbin, green for Button) and eases back to coral: the change
    // reads on the standing pair, which has no leader art. Draw only.
    var tAge = S.frame - P.swapAt, tLen = Math.round(AN.swapTintS * FPS), fill = CORAL, tw = 1;
    if (tAge >= 0 && tAge < tLen) {
      var tu = tAge / tLen, tk = tu < 0.5 ? 1 : 1 - (tu - 0.5) / 0.5;
      fill = mixHex(CORAL, P.leader === 'bobbin' ? '#ffd24a' : '#3f9a55', tk); tw = 1 + 0.5 * tk;
      LAY.draws.push('tint:' + P.leader);
    }
    g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = inkW(view.sc * 0.025 * tw); g.lineJoin = 'round';
    g.beginPath(); g.moveTo(up[0][0], up[0][1]);
    for (var j = 1; j <= N; j++) g.lineTo(up[j][0], up[j][1]);
    for (var k = N; k >= 0; k--) g.lineTo(dn[k][0], dn[k][1]);
    g.closePath(); g.fill(); g.stroke(); g.lineJoin = 'miter';
    LAY.draws.push('scarf');
  }

  // Life drawn over a pair or Bobbin sprite already fitted to `box`: his blink, Button's blink (own timers) and the scarf tail.
  function lifeOverlay(pose, box, withButton) {
    var li = LIFE[pose], rect = li ? spriteRect(pose, box) : null;
    if (!rect) return;
    if (li.bob && blinkClosed(0)) { var er = li.er || BOB_EYE; lid(rect, li.bob[0], er, '#f5e8c6'); lid(rect, li.bob[1], er, '#f5e8c6'); LAY.draws.push('blink:bobbin'); }
    if (withButton && li.btn && blinkClosed(1)) { lid(rect, li.btn[0], BTN_EYE, '#f0d9aa'); lid(rect, li.btn[1], BTN_EYE, '#f0d9aa'); LAY.draws.push('blink:button'); }
    if (li.knot) scarfTail(rect, li.knot, pose.indexOf('rider_idle') === 0);
  }

  // Carrying: Bobbin's arms reach from beside the thimble up to the cube overhead. Drawn over the body, untransformed (the cube is not squashed).
  function drawCarryArms() {
    if (P.carry < 0 || !S.ents[P.carry] || (artOk('button_carry_1') && riderPose().indexOf('button_carry') === 0)) return;
    var e = S.ents[P.carry], top = e.y0, y0 = P.y + BODY_H * 0.74, lw = inkW(view.sc * 0.2);
    g.lineCap = 'round';
    for (var s = -1; s <= 1; s += 2) {
      var x0 = P.x + s * 0.3, x1 = P.x + s * Math.min(0.34, (e.x1 - e.x0) * 0.4);
      g.strokeStyle = INK; g.lineWidth = lw * 1.0; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, top); g.stroke();
      g.strokeStyle = '#f5e8c6'; g.lineWidth = lw * 0.55; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, top); g.stroke();
      g.fillStyle = '#f5e8c6'; g.strokeStyle = INK; g.lineWidth = inkW(view.sc * 0.03);
      g.beginPath(); g.ellipse(x1, top + 0.01, 0.085, 0.07, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.lineCap = 'butt';
    LAY.draws.push('carry:arms');
  }

  // The leader chip: for swapChipS after a Swap, a small inked disc floats over the pair's heads. Coral with a thimble for Bobbin, green
  // with a bell for Button (a shape as well as a colour). It fades out and rises a little; under Reduce shake it does not rise.
  function drawSwapChip() {
    var age = S.frame - P.swapAt, len = Math.round(AN.swapChipS * FPS);
    if (!(age >= 0 && age < len)) return;
    var u = age / len, bob = P.leader === 'bobbin', x = P.x, y = P.y + BODY_H + (P.carry >= 0 ? 0.9 : 0.45) + (O.reduceShake ? 0 : 0.25 * u), r = 0.24;
    g.save(); g.globalAlpha = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4;
    g.fillStyle = bob ? CORAL : '#2e6b3f'; g.strokeStyle = INK; g.lineWidth = inkW(view.sc * 0.035);
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
    if (bob) {
      g.fillStyle = '#d7d2c4'; g.beginPath(); g.moveTo(x - 0.11, y - 0.08); g.lineTo(x - 0.08, y + 0.1); g.quadraticCurveTo(x, y + 0.16, x + 0.08, y + 0.1); g.lineTo(x + 0.11, y - 0.08); g.closePath(); g.fill(); g.stroke();
    } else {
      g.fillStyle = '#e9b949'; g.beginPath(); g.arc(x, y - 0.01, 0.09, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - 0.08, y - 0.03); g.lineTo(x + 0.08, y - 0.03); g.stroke();
    }
    g.restore();
    LAY.draws.push('chip:' + P.leader);
  }

  // The sprites and placeholders are drawn facing right; facing left mirrors them about the player's x. The picture is squashed, tipped
  // and flipped about the feet (animSquash, animLean, animTurnX), render only: P, the hit box and the camera do not move.
  function drawPlayer() {
    // A soft surface (sugar) sinks the feet: the picture goes down by S.sink pt, the body, camera and state stay put.
    var sunk = S && S.sink > 0;
    if (sunk) { g.save(); g.translate(0, -S.sink * PT); }
    var sq = animSquash(), tx = animTurnX(), lean = animLean();
    var plain = sq.x === 1 && sq.y === 1 && lean === 0 && tx === 1;
    g.save();
    if (!plain) {
      g.translate(P.x, P.y); g.scale(tx * sq.x, sq.y); if (lean) g.rotate(-lean); g.translate(-P.x, -P.y);
    }
    drawPlayerBody();
    g.restore();
    LAY.draws.push('anim:' + sq.x.toFixed(3) + ':' + sq.y.toFixed(3) + ':' + tx.toFixed(2) + ':' + lean.toFixed(3));
    drawCarryArms();
    drawSwapChip();
    if (sunk) g.restore();
    // The hurt box (70 x 85 percent, feet anchored; half again while ducking), shown with the Hazard Outlines option. Draw only.
    if (O.outlines) {
      g.save(); g.setLineDash([inkW(8), inkW(5)]);
      g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(5); g.strokeRect(P.x - HURT_W * 0.5, P.y, HURT_W, hitHeight());
      g.strokeStyle = '#ff7a66'; g.lineWidth = inkW(2.5); g.strokeRect(P.x - HURT_W * 0.5, P.y, HURT_W, hitHeight()); g.restore();
      LAY.draws.push('hurtbox');
    }
  }

  function drawPlayerBody() {
    var lw = inkW(view.sc * 0.09);
    var x = P.x, y = P.y;
    var bobbinX = P.rider === 'together' ? x - 0.32 : x - 1.3;
    var bobbinY = y;
    // Headbutt smear: for the first HB_SMEAR steps of a lunge, ink speed lines trail the pair.
    if (P.hb.ph === 1 && P.hb.age <= HB_SMEAR) {
      g.lineCap = 'round'; g.strokeStyle = '#1c1a2b'; g.lineWidth = inkW(view.sc * 0.08);
      for (var sm = 0; sm < 3; sm++) { g.beginPath(); g.moveTo(x - 0.7, y + 0.35 + sm * 0.4); g.lineTo(x - 1.9 - sm * 0.2, y + 0.35 + sm * 0.4); g.stroke(); }
      g.lineCap = 'butt';
    }
    // Reduce flashing: the dazed bob (a flicker) is not drawn.
    if (P.rider === 'dazed' && !O.reduceFlashing) bobbinY = y + (S.frame % DAZED_BOB_FRAMES < DAZED_BOB_FRAMES / 2 ? DAZED_BOB : 0);
    // Each kitten's own box, used by the solo sprites: Bobbin's placeholder extent, and Button's (centre bx).
    var bx = P.leader === 'button' ? x + 0.08 : x - 0.1;
    var bobbinBox = { x0: bobbinX - 0.32, x1: bobbinX + 0.32, y0: bobbinY, y1: bobbinY + BOBBIN_BOX_H };
    var buttonBox = { x0: bx - 0.42, x1: bx + 0.42, y0: y, y1: y + BODY_H };
    var bodyBox = { x0: x - BODY_W * 0.5, x1: x + BODY_W * 0.5, y0: y, y1: y + BODY_H };
    // Rider pose: one sprite for the pair, fitted to the body box (bottom-centre on P.x, P.y). If it is drawn,
    // the placeholders are skipped, except Bobbin's when dazed: he has no solo art, so his shape stays.
    var pose = riderPose();
    LAY.draws.push('pose:' + pose);
    pose = artPose(pose);
    // Bobbin leading: the pair sprite family carries the movement (run frames, landing squash) exactly as for Button, since Bobbin rides
    // on his back and there is no separate Bobbin-leading cycle. Who leads is shown by a warm halo behind Bobbin's head and thimble (plus
    // the swap chip at the Swap). Solo sprites stay for the solo actions only (flutter, wall-kick, dazed). Draw only.
    if (P.rider === 'together' && P.leader === 'bobbin' && LIFE[pose] && pose.indexOf('rider_') === 0) {
      var hr = spriteRect(pose, bodyBox);
      if (hr) {
        var hc = LIFE[pose].bob, hd = hc ? [(hc[0][0] + hc[1][0]) * 0.5, (hc[0][1] + hc[1][1]) * 0.5] : LIFE[pose].head;
        var hx = hr.x0 + hd[0] * (hr.x1 - hr.x0), hy = hr.y0 + (hd[1] + 0.06) * (hr.y1 - hr.y0);
        var pulse = O.reduceFlashing ? 0 : AN.leadHaloPulse * Math.sin(2 * Math.PI * S.simT / AN.leadHaloPeriodS);
        var ha = AN.leadHaloAlpha * (1 + pulse), hrad = AN.leadHaloKL;
        var gr = g.createRadialGradient(hx, hy, hrad * 0.15, hx, hy, hrad);
        gr.addColorStop(0, 'rgba(255,236,190,' + ha.toFixed(3) + ')'); gr.addColorStop(0.5, 'rgba(255,170,130,' + (ha * 0.62).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,150,120,0)');
        g.save(); g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, hrad, 0, Math.PI * 2); g.fill(); g.restore();
        LAY.draws.push('lead:bobbin');
      }
    }
    var solo = P.rider === 'together' ? SOLO_POSE[pose] : null;
    if (solo && artOk(pose) && artOk(solo.partner)) {
      if (pose.indexOf('bobbin_flutter') === 0) { bobbinBox.y0 += AN.flutterLiftKL; bobbinBox.y1 += AN.flutterLiftKL; }   // Button hangs below him
      var soloBox = solo.who === 'bobbin' ? bobbinBox : buttonBox;
      drawSprite(solo.partner, solo.who === 'bobbin' ? buttonBox : bobbinBox);   // partner first, behind
      drawSprite(pose, soloBox);
      if (solo.who === 'bobbin') lifeOverlay(pose, soloBox, false);
      return;
    }
    var art = drawSprite(pose, bodyBox);
    if (art) { lifeOverlay(pose, bodyBox, true); return; }
    // Bobbin (creamy white, thick ink outline, coral scarf, warm silver thimble)
    g.lineWidth = lw * 1.4;
    if (P.flut) { g.fillStyle = '#f8e9ff'; g.strokeStyle = '#1c1a2b'; g.beginPath();
      g.ellipse(bobbinX - 0.25, bobbinY + 0.8, 0.28, 0.14, -0.6, 0, Math.PI * 2); g.fill(); g.stroke(); }
    g.fillStyle = '#fbf1dc'; g.strokeStyle = '#1c1a2b';
    g.beginPath(); g.ellipse(bobbinX, bobbinY + 0.45, 0.32, 0.3, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = CORAL;
    g.fillRect(bobbinX - 0.3, bobbinY + 0.5, 0.6, 0.1);
    g.fillStyle = '#d7d2c4';
    g.beginPath(); g.arc(bobbinX, bobbinY + 0.85, 0.16, 0, Math.PI * 2); g.fill(); g.stroke();
    // Button (ginger body, cream muzzle and belly, charcoal paws, forest-green bandana, gold bell)
    var bx = P.leader === 'button' ? x + 0.08 : x - 0.1;
    g.lineWidth = lw;
    g.fillStyle = '#e8772e'; g.strokeStyle = '#1c1a2b';
    g.beginPath(); g.ellipse(bx, y + 0.5, 0.42, 0.36, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(bx + 0.12, y + 1.02, 0.3, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(bx - 0.05, y + 1.26); g.lineTo(bx + 0.02, y + 1.52); g.lineTo(bx + 0.14, y + 1.25); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff0d6';
    g.beginPath(); g.ellipse(bx + 0.32, y + 0.95, 0.16, 0.12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(bx, y + 0.5, 0.22, 0.2, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2e6b3f';
    g.fillRect(bx - 0.36, y + 0.82, 0.62, 0.1);
    g.fillStyle = '#e9b949';
    g.beginPath(); g.arc(bx + 0.02, y + 0.76, 0.07, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#2b2836';
    g.beginPath(); g.ellipse(bx - 0.18, y + 0.06, 0.13, 0.07, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(bx + 0.2, y + 0.06, 0.13, 0.07, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  function drawHush() {
    if (!S || (S.L.hush && S.L.hush.off)) return;
    var edge = wx(S.hush.x);
    if (edge <= 0) return;
    var edgeX = Math.min(view.w, edge);
    var offs = HUSH.bandOffsetsKL, alphas = HUSH.bandAlphas;
    for (var i = 0; i < alphas.length; i++) {
      var bx = Math.max(0, edgeX - offs[i] * view.sc);
      g.fillStyle = 'rgba(128,136,150,' + alphas[i] + ')';
      g.fillRect(0, 0, bx, view.h);
    }
    g.fillStyle = '#7f8796';
    g.beginPath(); g.moveTo(edgeX, 0); g.lineTo(edgeX + 6, view.h * 0.25); g.lineTo(edgeX - 4, view.h * 0.5);
    g.lineTo(edgeX + 5, view.h * 0.75); g.lineTo(edgeX, view.h); g.lineTo(edgeX - 12, view.h); g.lineTo(edgeX - 12, 0); g.closePath(); g.fill();
  }

  // "a / b": the numerals are drawn directly and the slash is a stroke, so the separator is a shape, not text.
  // Cream text with a thin ink outline, so it reads over a knot drawn across the panel.
  function hudText(s, x, y) {
    g.save(); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#1c1a2b';
    g.strokeText(s, x, y); g.restore();
    g.fillText(s, x, y);
  }
  function drawCount(a, b, xRight, y) {
    g.textAlign = 'right';
    hudText(String(b), xRight, y);
    var xs = xRight - g.measureText(String(b)).width - 8;
    g.save(); g.strokeStyle = '#fff6e0'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(xs - 3, y + 17); g.lineTo(xs + 3, y + 1); g.stroke(); g.restore();
    hudText(String(a), xs - 8, y);
    g.textAlign = 'left';
  }

  // The Cogs panel's frame in CSS px: top centre, clear of the swap and pause corners in both handednesses. A view shorter than
  // tuning hud.shortViewBelowPx takes the short layout (tuning hud.short) so the panel ends above the Level 1 lid band and bells.
  function hudLayout() {
    var k = view.dpr, W = view.w / k, H = view.h / k, purr = !!(S && S.moves.purr), HU = TU.hud;
    var lay = { purr: purr, short: H < HU.shortViewBelowPx };
    if (lay.short) {
      var SH = HU.short;
      lay.bw = Math.min(SH.widthMaxPx, W * SH.widthFrac); lay.by = SH.textTopPx; lay.top = SH.topPx; lay.h = SH.heightPx;
    } else {
      lay.bw = Math.min(200, W * 0.3); lay.by = 8; lay.top = 2; lay.h = purr ? 92 : 68;   // the Purr meter row is left out where the level has no Purr Dash
    }
    lay.by += view.safe.t; lay.top += view.safe.t;
    lay.bx = Math.round((W - lay.bw) / 2);
    lay.x = lay.bx - 8; lay.w = lay.bw + 16; lay.bottom = lay.top + lay.h;
    return lay;
  }

  // The chalk hint (Level 1, keyboard and controller): a slate panel with the catalog string lettered in dusty chalk on one line (the font
  // shrinks to fit, never below 12 px, because every drawn string must be a whole catalog value) and a wobbly chalk underline. The text is
  // the catalog key through T, never a literal. It fades in and out over 0.15 and 0.25 s (no flashing). Render only.
  // Touch hints (S.hintTouch) may wrap to two lines within ui.hintTouchMaxWFrac of the view, centred; keyboard and controller hints stay on one line.
  function wrapHint(txt, maxW) {
    var sep = txt.indexOf(' ') >= 0 ? ' ' : '', parts = sep ? txt.split(' ') : txt.split(''), out = [], cur = '';
    for (var i = 0; i < parts.length; i++) {
      var t = cur ? cur + sep + parts[i] : parts[i];
      if (cur && g.measureText(t).width > maxW) { out.push(cur); cur = parts[i]; } else cur = t;
    }
    if (cur) out.push(cur);
    return out;
  }

  function hintDoneByPlay() {
    var want = TOUCH_DONE[S.hintTouch];
    for (var i = EVTS.length - 1; i >= 0 && EVTS[i].t >= S.hintT - 0.001; i--) if (EVTS[i].type === want) return true;
    return false;
  }

  function drawChalkHint(W, top) {
    var txt = T(S.hintKey), left = S.hintUntil - S.frame, age = HINT_FRAMES - left;
    var a = Math.max(0, Math.min(1, left / (0.25 * FPS), (age + 1) / (0.15 * FPS)));
    var touch = !!S.hintTouch, maxW = W * (touch ? TU.ui.hintTouchMaxWFrac : 0.94), padX = 16, padY = 8, px0 = 20, fs = px0, lines = [txt];
    g.save();
    g.textAlign = 'center'; g.textBaseline = 'top';
    for (; ; fs--) {
      g.font = 'bold ' + fs + 'px "Chalkboard SE", "Comic Sans MS", Trebuchet MS, sans-serif';
      lines = touch ? wrapHint(txt, maxW - 2 * padX) : [txt];
      var fits = touch ? lines.length <= 2 : g.measureText(txt).width <= maxW - 2 * padX;
      if (fits || fs <= 12) break;
    }
    var lh = Math.round(fs * 1.3), tw = 0, r = 10;
    for (var li = 0; li < lines.length; li++) tw = Math.max(tw, g.measureText(lines[li]).width);
    var pw = tw + 2 * padX, ph = lines.length * lh + 2 * padY + 4, px = W * 0.5 - pw / 2;
    g.globalAlpha = a * 0.82; g.fillStyle = '#26324f';
    g.beginPath(); g.moveTo(px + r, top); g.lineTo(px + pw - r, top); g.quadraticCurveTo(px + pw, top, px + pw, top + r); g.lineTo(px + pw, top + ph - r);
    g.quadraticCurveTo(px + pw, top + ph, px + pw - r, top + ph); g.lineTo(px + r, top + ph); g.quadraticCurveTo(px, top + ph, px, top + ph - r);
    g.lineTo(px, top + r); g.quadraticCurveTo(px, top, px + r, top); g.closePath(); g.fill();
    g.strokeStyle = '#d8c9a3'; g.lineWidth = 2; g.stroke();   // a chalked edge
    var ty = top + padY;
    g.fillStyle = '#f7f1e0';
    for (var lj = 0; lj < lines.length; lj++) {
      g.globalAlpha = a * 0.35; g.fillText(lines[lj], W * 0.5 + 1, ty + lj * lh + 1);   // the dust under the letters
      g.globalAlpha = a * 0.92; g.fillText(lines[lj], W * 0.5, ty + lj * lh);
    }
    var uy = ty + lines.length * lh + 1;
    g.globalAlpha = a * 0.6; g.strokeStyle = '#f7f1e0'; g.lineWidth = 2; g.beginPath(); g.moveTo(px + 14, uy);
    g.bezierCurveTo(px + pw * 0.3, uy + 2, px + pw * 0.6, uy - 2, px + pw - 14, uy + 1); g.stroke();
    LAY.rects['hint'] = { x: px, y: top, w: pw, h: ph };
    g.restore();
  }

  function drawHud() {
    if (!S || S.screen === 'title') return;
    LAY.order.push('hud');
    // Laid out in CSS pixels and scaled by the device pixel ratio, so the text is the same size on every phone.
    var k = view.dpr, W = view.w / k;
    var hl = hudLayout(), SH = TU.hud.short, bw = hl.bw, bx = hl.bx, by = hl.by;
    g.save();
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = 'rgba(31,42,77,0.9)';
    g.fillRect(hl.x, hl.top, hl.w, hl.h);
    g.fillStyle = '#fff6e0';
    g.font = 'bold 18px Trebuchet MS, sans-serif';
    g.textBaseline = 'top';
    g.textAlign = 'left';
    var frac = S.cogTotal ? S.cogs / S.cogTotal : 0;
    var barY = hl.short ? by + SH.barDyPx : by + 26, barH = hl.short ? SH.barHeightPx : 12;
    g.fillStyle = '#2c3e6b'; g.fillRect(bx, barY, bw, barH);
    g.fillStyle = '#d9a441'; g.fillRect(bx, barY, bw * clamp(frac, 0, 1), barH);
    g.strokeStyle = '#1c1a2b'; g.lineWidth = 2; g.strokeRect(bx, barY, bw, barH);
    // ribbons as slots: lit when found, ink-blue when not
    var rPitch = hl.short ? SH.ribbonPitchPx : 30, rowY = hl.short ? by + SH.rowDyPx : by + 52;
    for (var r = 0; r < RIBBONS; r++) {
      var rx = bx + r * rPitch + 12, ry = rowY;
      g.fillStyle = r < S.ribbons ? '#ff7a6b' : '#2c3e6b';
      g.strokeStyle = '#1c1a2b'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(rx - 9, ry - 6); g.lineTo(rx + 9, ry - 6); g.lineTo(rx + 5, ry); g.lineTo(rx + 9, ry + 6);
      g.lineTo(rx - 9, ry + 6); g.lineTo(rx - 5, ry); g.closePath(); g.fill(); g.stroke();
    }
    if (S.moves.purr) {
      if (hl.short) {
        // beside the ribbons: the pips close up on a narrow panel, leaving at least purrBarMinPx for the dash bar
        var pl = SH.purrLeftPx, pw = bw - pl, pitch = Math.min(26, (pw - 12 - SH.purrBarMinPx) / PU_STEPS);
        drawPurrMeter(bx + pl, rowY, pw, pitch);
      } else drawPurrMeter(bx, by + 74, bw, 26);
    }
    // sound captions (captions option): text from the catalog key, under the HUD
    if (O.captions && dom.captionText && S.frame < dom.captionUntil) {
      var txt = T(dom.captionText);
      g.font = 'bold 20px Trebuchet MS, sans-serif';
      g.textAlign = 'center';
      var cw = g.measureText(txt).width + 24, cy = hl.short ? hl.bottom + 8 : by + 94;
      g.fillStyle = 'rgba(20,32,74,0.85)';
      g.fillRect(W * 0.5 - cw / 2, cy, cw, 30);
      g.fillStyle = '#fff6e0';
      g.fillText(txt, W * 0.5, cy + 5);
    }
    // chalk hint (keyboard and controller, once per run): under the caption row, centred
    // A touch hint ends early when its move happens (the throw or the pounce bounce since it was shown): it fades out over 0.25 s.
    if (S.hintKey && S.frame < S.hintUntil && S.hintTouch && hintDoneByPlay()) S.hintUntil = Math.min(S.hintUntil, S.frame + Math.round(0.25 * FPS));
    if (S.hintKey && S.frame < S.hintUntil) drawChalkHint(W, (hl.short ? hl.bottom + 8 : by + 94) + 38);
    g.restore();
    // cog ring (device pixels, in step with the world)
    for (var i = 0; i < S.ents.length; i++) {
      var e = S.ents[i];
      if ((e.k === 'cog' || e.k === 'ribbon') && e.ringF > 0) {
        // Reduce flashing: the ring holds its full size instead of pulsing outward.
        var rr = O.reduceFlashing ? 1 : (COG_RING - e.ringF) / COG_RING;
        var sx = wx(e.x), sy = wy(e.y);
        g.strokeStyle = '#ffd27a'; g.lineWidth = 3 + 4 * (1 - rr);
        g.beginPath(); g.arc(sx, sy, (0.5 + rr * 2.5) * view.w / 300, 0, Math.PI * 2); g.stroke();
      }
    }
  }

  // The Cogs panel's text, a second pass after drawOverlays so a knot drawn over the panel never hides a word.
  function drawHudText() {
    if (!S || S.screen === 'title') return;
    LAY.order.push('hud-text');
    var k = view.dpr, hl = hudLayout(), SH = TU.hud.short, bw = hl.bw, bx = hl.bx, by = hl.by;
    g.save();
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = '#fff6e0';
    g.font = 'bold 18px Trebuchet MS, sans-serif';
    g.textBaseline = 'top';
    g.textAlign = 'left';
    var lbl = T('hud.cogs');
    hudText(lbl, bx, by);
    LAY.rects['hud-label'] = { x: bx, y: by, w: g.measureText(lbl).width, h: 18 };
    drawCount(S.cogs, S.cogTotal, bx + bw, by);
    drawCount(S.ribbons, S.ribbonTotal, hl.short ? bx + SH.ribbonCountRightPx : bx + bw, hl.short ? by + SH.countDyPx : by + 40);
    g.restore();
  }

  // Purr meter: one pip per step (gold when banked, with an inner dot for a chain part-way to the next step), and during
  // a dash a bar that drains. No text: the pips and the bar are shapes. A full meter pulses (still under Reduce flashing).
  function drawPurrMeter(x, y, w, pitch) {
    var p = S.purr, dashing = p.dashLeft > 0, full = p.banked >= PU_STEPS;
    g.strokeStyle = '#1c1a2b'; g.lineWidth = 2;
    for (var i = 0; i < PU_STEPS; i++) {
      var cx = x + 12 + i * pitch, on = dashing || i < p.banked;
      var pr = 8 + ((full && !dashing && !O.reduceFlashing && Math.floor(S.frame / (PU_AURA / 2)) % 2) ? 1.5 : 0);
      g.fillStyle = on ? '#ffd27a' : '#2c3e6b';
      g.beginPath(); g.arc(cx, y, pr, 0, Math.PI * 2); g.fill(); g.stroke();
      if (!on && i === p.banked && p.chain > 0) {
        g.fillStyle = '#ffd27a';
        g.beginPath(); g.arc(cx, y, 4, 0, Math.PI * 2); g.fill();
      }
    }
    if (dashing) {
      var bx0 = x + 12 + PU_STEPS * pitch, bw0 = w - (bx0 - x);
      g.fillStyle = '#2c3e6b'; g.fillRect(bx0, y - 5, bw0, 10);
      g.fillStyle = '#ffd27a'; g.fillRect(bx0, y - 5, bw0 * clamp(p.dashLeft / PU_DASH_F, 0, 1), 10);
      g.strokeRect(bx0, y - 5, bw0, 10);
    }
  }

  function drawTxt(key, x, y) {
    var s = T(key);
    g.fillText(s, x, y);
  }

  // The special button names the move the leader would make now; the Purr button glows when the meter is full.
  var specialKey = null;
  function refreshTouchLabels() {
    if (!dom.ready || !P) return;
    var k = P.leader === 'button' ? 'move.headbutt' : 'move.flutter';
    if (k !== specialKey) { specialKey = k; setLabel(dom.btnSpecial, k); }
    // A move the level does not have is not offered: no Headbutt button while Button leads in Level 1, no Purr button.
    // All four discs are always shown (design v3). A move the level does not have leaves its disc inert and dashed.
    dom.btnSpecial.classList.toggle('off', P.leader === 'button' && !S.moves.headbutt);
    dom.btnSpecial.classList.toggle('cooling', P.leader === 'button' && S.moves.headbutt && hbCooldown() > 0);
    // Purr Dash has no disc of its own: the Swap disc rings when the meter is full (hold it to dash) and while the dash runs.
    dom.btnSwap.classList.toggle('ready', S.moves.purr && S.purr.banked >= PU_STEPS);
    dom.btnSwap.classList.toggle('on', S.purr.dashLeft > 0);
  }

  // The card overlay. Laid out in CSS pixels like the HUD. Ink-blue panel, cream text, a drawn marker (not colour alone)
  // on the chosen Pocket option.
  var POCKET_KEY = { flick: 'gun.flick', pepper: 'gun.pepper', crossbow: 'gun.crossbow' };
  // The largest bold size, no bigger than px, at which the text is at most maxW wide (Trebuchet MS bold, as the cards use).
  function fitFontPx(text, px, maxW) {
    g.font = 'bold ' + px + 'px Trebuchet MS, sans-serif';
    var w = g.measureText(text).width;
    return w > maxW ? Math.max(8, Math.floor(px * maxW / w * 10) / 10) : px;
  }

  function drawCard() {
    var c = S && S.card;
    if (!c || c.kind === 'scale' || c.kind === 'sneeze') return;   // the scale moment is the world seen from farther away, the sneeze is the world with the pair blown off: no panel, no text
    LAY.order.push('card');
    var k = view.dpr, W = view.w / k, H = view.h / k;
    g.save();
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = c.kind === 'cut' ? 'rgba(20,20,34,0.94)' : 'rgba(31,42,77,0.82)';
    g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round';
    var big = Math.max(20, Math.min(46, W * 0.045)), mid = Math.max(14, big * 0.5);
    var cx = W / 2, y = H * 0.2;
    g.strokeStyle = '#1c1a2b';
    LAY.cardLabels.length = 0;
    if (c.kind === 'opening') {
      drawOpening(c, W, H, big, mid);
    } else if (c.kind === 'cut') {
      // A grey stripe creeping along a tail: the Hush, so grey is allowed here (placeholder card).
      var run = Math.min(1, c.f / Math.max(1, CARD_CUT_F * 0.8)), tw = W * 0.6;
      g.fillStyle = '#d98f4e'; g.fillRect(cx - tw / 2, H * 0.42, tw, 26);
      g.fillStyle = '#7f8796'; g.fillRect(cx - tw / 2, H * 0.42, tw * run, 26);
      g.lineWidth = 3; g.strokeRect(cx - tw / 2, H * 0.42, tw, 26);
      g.fillStyle = '#fff6e0'; g.font = 'bold ' + mid * 1.3 + 'px Trebuchet MS, sans-serif';
      g.fillText(T('cut.stripe'), cx, H * 0.66);
    } else if (c.kind === 'title') {
      // The card's two lines come from the level (L.titleKeys {num, name, letter}); a level with none keeps Level 3's. With letter, the name letters
      // itself over letterS on an ink band that lands with a hit (design v3 "Title cards letter themselves over 1.2 s with a band hit").
      var tk = S.L.titleKeys || { num: 'level.3', name: 'card.crackle' };
      g.fillStyle = '#fff6e0'; g.font = 'bold ' + mid + 'px Trebuchet MS, sans-serif';
      g.fillText(T(tk.num), cx, H * 0.1);
      var nm = T(tk.name), np = fitFontPx(nm, big, W * 0.94);
      g.font = 'bold ' + np + 'px Trebuchet MS, sans-serif';
      g.lineWidth = 6;
      if (tk.letter) {
        var lu = Math.min(1, c.f / OP_LETTER_F), chars = Array.from(nm), shown = chars.slice(0, Math.floor(chars.length * lu)).join('');
        var bump = (c.band && !O.reduceFlashing && c.f - OP_LETTER_F < OP_DIP_F * 1.5) ? 1.14 : 1;
        var bandW = O.reduceFlashing ? W : W * Math.min(1, c.f / (OP_LETTER_F * 0.25)), bh2 = np * 1.7 * bump;
        g.fillStyle = 'rgba(20,16,36,0.9)'; g.fillRect(0, y - bh2 / 2, bandW, bh2);
        g.fillStyle = '#f0c24a'; g.fillRect(0, y - bh2 / 2 - 4, bandW, 4); g.fillRect(0, y + bh2 / 2, bandW, 4);
        var fw = g.measureText(nm).width;
        g.textAlign = 'left'; g.fillStyle = '#fff6e0';
        g.strokeText(shown, cx - fw / 2, y); g.fillText(shown, cx - fw / 2, y);
        g.textAlign = 'center';
      } else { g.strokeText(nm, cx, y); g.fillText(nm, cx, y); }
      g.fillStyle = '#fff6e0'; g.font = 'bold ' + mid * 1.2 + 'px Trebuchet MS, sans-serif';
      g.fillText(T('pocket.title'), cx, H * 0.4);
      var n = c.opts.length, bw = Math.min(210, W / (n + 0.6)), gap = bw * 0.12, x0 = cx - (n * bw + (n - 1) * gap) / 2, by = H * 0.5, bh = H * 0.2;
      for (var i = 0; i < n; i++) {
        var bx = x0 + i * (bw + gap), on = i === c.sel;
        g.fillStyle = on ? '#ffd27a' : '#2c3e6b';
        g.fillRect(bx, by, bw, bh);
        g.lineWidth = on ? 6 : 3; g.strokeStyle = '#1c1a2b'; g.strokeRect(bx, by, bw, bh);
        g.fillStyle = on ? '#1c1a2b' : '#fff6e0';
        var lbl = T(POCKET_KEY[c.opts[i]]), lp = fitFontPx(lbl, mid, bw - 12);   // shrink to the box, never wrap: the text stays one catalog string
        g.font = 'bold ' + lp + 'px Trebuchet MS, sans-serif';
        g.fillText(lbl, bx + bw / 2, by + bh / 2);
        LAY.cardLabels[i] = { key: POCKET_KEY[c.opts[i]], w: round3(g.measureText(lbl).width), boxW: round3(bw), px: round3(lp) };
        if (on) {   // the marker: a triangle above the chosen box
          g.fillStyle = '#ffd27a'; g.beginPath(); g.moveTo(bx + bw / 2, by - 4); g.lineTo(bx + bw / 2 - 12, by - 22); g.lineTo(bx + bw / 2 + 12, by - 22); g.closePath(); g.fill(); g.stroke();
        }
      }
      g.fillStyle = '#fff6e0'; g.font = mid + 'px Trebuchet MS, sans-serif';
      g.fillText(T('title.press_to_start'), cx, H * 0.86);
    } else if (c.kind === 'freed') {
      // With a picture (a level kind's drawFreed: the boss redrawn in colour, smiling, the web torn off) the title rides high and the name low.
      var pk = c.pic && K[c.pic], yT = pk && pk.drawFreed ? H * 0.17 : H * 0.4, yN = pk && pk.drawFreed ? H * 0.88 : H * 0.6;
      if (pk && pk.drawFreed) pk.drawFreed(g, cx, H * 0.54, Math.min(W * 0.34, H * 0.52), c.f, E);
      g.fillStyle = '#fff6e0'; g.font = 'bold ' + big * 1.6 + 'px Trebuchet MS, sans-serif';
      g.lineWidth = 7; g.strokeStyle = '#1c1a2b'; g.strokeText(T('card.freed'), cx, yT); g.fillText(T('card.freed'), cx, yT);
      g.font = 'bold ' + mid * 1.4 + 'px Trebuchet MS, sans-serif';
      g.fillText(T(c.who || 'char.crackle'), cx, yN);
    } else {
      g.fillStyle = '#fff6e0'; g.font = 'bold ' + big + 'px Trebuchet MS, sans-serif';
      g.lineWidth = 6; g.strokeText(T('unlock.title'), cx, H * 0.3); g.fillText(T('unlock.title'), cx, H * 0.3);
      g.font = mid * 1.2 + 'px Trebuchet MS, sans-serif';
      g.fillText(T('unlock.body'), cx, H * 0.5);
      g.font = 'bold ' + mid + 'px Trebuchet MS, sans-serif';
      g.fillText(T('menu.continue'), cx, H * 0.78);
    }
    if (c.first && c.f < OP_IRIS_F) drawIris(c, W, H);
    g.restore();
  }

  // A sprite from the art manifest, bottom-centred at (cx, bottom), h tall, squashed by (sx, sy); false if it has not loaded (opening.js draws a blob).
  function openSprite(name, cx, bottom, h, sx, sy) {
    var a = ART.list[name];
    if (!a || !a.ok) return false;
    var k = h / (a.ref || a.h), ax = a.ref ? a.ax : a.w / 2, ay = a.ay || 0;   // h is the body height for a kitten frame, the figure's own for a box frame
    g.save(); g.translate(cx, bottom); g.scale(sx || 1, sy || 1);
    g.drawImage(a.img, 0, 0, a.w, a.h, -ax * k, -(a.h + ay) * k, a.w * k, a.h * k); g.restore();
    return true;
  }

  // The opening: opening.js paints the beat, then the caption strip (a catalog string, shrunk to fit one line, never wrapped) and, once skipping is
  // allowed, the skip hint. A dip to ink marks each cut (not under Reduce flashing).
  function drawOpening(c, W, H, big, mid) {
    var b = openingBeat(c.f), still = O.reduceFlashing;
    LAY.draws.push('opening:beat' + b.i);
    c.focus = window.BB_OPENING.paint(g, W, H, b.i, b.u, { t: c.f * DT, still: still, sprite: openSprite });
    var capPx = Math.max(14, Math.min(26, W * 0.03)), key = OP_KEYS[b.i], txt = T(key), px = fitFontPx(txt, capPx, W * OP_CAP_W);
    g.font = 'bold ' + px + 'px Trebuchet MS, sans-serif';
    var tw = g.measureText(txt).width, bh = px * 1.7, by = H * 0.985 - bh;
    g.fillStyle = 'rgba(20,16,36,0.8)'; g.fillRect(W / 2 - tw / 2 - px, by, tw + px * 2, bh);
    g.fillStyle = '#fff6e0'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, W / 2, by + bh / 2);
    LAY.cardLabels[0] = { key: key, w: round3(tw), boxW: round3(W * OP_CAP_W), px: round3(px), nominalPx: round3(capPx) };
    if (c.f >= OP_SKIP_F) {
      var hint = T('opening.skip_hint'), hp = fitFontPx(hint, Math.max(12, capPx * 0.7), W * 0.3);
      g.font = 'bold ' + hp + 'px Trebuchet MS, sans-serif';
      var hw = g.measureText(hint).width;
      g.fillStyle = 'rgba(20,16,36,0.7)'; g.fillRect(W / 2 - hw / 2 - hp * 0.6, hp * 0.5, hw + hp * 1.2, hp * 1.8);   // top middle: the corners hold Pause and the full-screen button
      g.fillStyle = '#fff6e0'; g.fillText(hint, W / 2, hp * 1.4);
      LAY.cardLabels[1] = { key: 'opening.skip_hint', w: round3(hw), boxW: round3(W * 0.3), px: round3(hp), nominalPx: round3(Math.max(12, capPx * 0.7)) };
    }
    if (!still && b.i > 0 && c.f - b.start < OP_DIP_F) {
      g.fillStyle = 'rgba(20,16,36,' + (0.9 * (1 - (c.f - b.start) / OP_DIP_F)).toFixed(3) + ')'; g.fillRect(0, 0, W, H);
    }
  }

  // The first card of a run opens on the pair: a black screen with a round hole that grows from the pair over irisInS (not from the screen's
  // middle), or under Reduce flashing a plain fade over fadeS, with no hole and nothing moving.
  function drawIris(c, W, H) {
    var u = c.f / OP_IRIS_F;
    if (O.reduceFlashing) {
      var fu = Math.min(1, c.f / OP_FADE_F);
      g.fillStyle = 'rgba(8,8,20,' + (1 - fu).toFixed(3) + ')'; g.fillRect(0, 0, W, H);
      LAY.draws.push('opening:fade');
      return;
    }
    var k = view.dpr, fx = W * 0.5, fy = H * 0.7;
    if (c.kind === 'opening' && c.focus) { fx = c.focus.x; fy = c.focus.y; }
    else if (P) { fx = (P.x - view.camX) * view.sc / k; fy = (view.h + view.camBottom * view.sc - (P.y + 0.8) * view.sc) / k; }
    var R = Math.sqrt(W * W + H * H) * u * u * (3 - 2 * u);
    g.beginPath(); g.rect(0, 0, W, H); g.arc(fx, fy, R, 0, Math.PI * 2, true);
    g.fillStyle = 'rgb(8,8,20)'; g.fill('evenodd');
    LAY.draws.push('opening:iris');
  }

  function renderFrame() {
    if (!cv) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (S) refreshTouchLabels();
    LAY.draws = [];   // what this frame drew that a test wants to see (E.noteDraw tags and the engine's own)
    drawBackground();
    LAY.rects = {}; LAY.order = [];
    if (S) {
      noteLanding();
      if (S.screen === 'clear') drawClearArt();
      drawWorld();
      drawPickupMoment();
      drawHud();
      drawOverlays();
      drawHudText();
      drawCard();
    }
    drawFilm();
  }

  // The film filter over the finished frame (film.js). Off in test mode and under automation unless a test asks for it, so screenshots stay
  // stable. The grain follows the sim clock; only the screens with no run use the page clock.
  var filmForce = null;
  function drawFilm() {
    var level = gate.up ? 'off' : (filmForce || ((testMode || navigator.webdriver) ? 'off' : O.film));
    FILM.draw(cv, level, S ? S.simT : performance.now() / 1000, { freeze: O.reduceFlashing, still: O.reduceShake, force: !!filmForce });
  }

  // ---------- screens and DOM ----------
  // The screen the player sees: the options overlay, a run screen (play, pause, clear) or, with no run, ui.
  function currentScreen() {
    if (optOpen) return 'options';
    return S ? S.screen : ui;
  }

  function focusEl(el) { try { if (el && !el.hidden) el.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }

  // The primary button of a screen takes focus when the screen changes, so Enter works from the keyboard.
  function focusPrimary(cur) {
    if (cur === 'title') focusEl(dom.btnStart);
    else if (cur === 'menu') focusEl(dom.btnPlay);
    else if (cur === 'levels') focusEl(dom.nextCard || dom.btnLevelsBack);
    else if (cur === 'help') focusEl(dom.btnHelpBack);
    else if (cur === 'clear') focusEl(dom.btnNext.hidden ? dom.btnContinue : dom.btnNext);
  }

  // btn-options and btn-levels are each one element, moved to the panel of the screen that shows them.
  function placeShared(under) {
    if (under === 'title' && dom.optsBtn.parentNode !== dom.titlePanel) dom.titlePanel.appendChild(dom.optsBtn);
    if (under === 'menu' && dom.optsBtn.parentNode !== dom.menuPanel) dom.menuPanel.appendChild(dom.optsBtn);
    if (under === 'pause') {
      if (dom.optsBtn.parentNode !== dom.pausePanel || dom.btnLevels.parentNode !== dom.pausePanel) {
        dom.pausePanel.appendChild(dom.optsBtn);
        dom.pausePanel.appendChild(dom.btnLevels);
      }
      setLabel(dom.btnLevels, 'pause.map');
    }
    if (under === 'clear') {
      if (dom.btnLevels.parentNode !== dom.clearActions) dom.clearActions.insertBefore(dom.btnLevels, dom.btnRetry);
      setLabel(dom.btnLevels, 'menu.level_select');
    }
  }

  function showScreen() {
    if (!dom.ready) return;
    holdAudio();
    if (gate.up) {   // the loading screen is all there is
      [dom.title, dom.menu, dom.levels, dom.help, dom.options, dom.pause, dom.clear, dom.touch].forEach(function (e) { e.hidden = true; });
      return;
    }
    var cur = currentScreen();
    var under = cur === 'options' ? optReturn : cur;
    dom.title.hidden = cur !== 'title';
    dom.menu.hidden = cur !== 'menu';
    dom.levels.hidden = cur !== 'levels';
    dom.help.hidden = cur !== 'help';
    dom.options.hidden = cur !== 'options';
    dom.pause.hidden = cur !== 'pause';
    dom.clear.hidden = cur !== 'clear';
    dom.touch.hidden = !(isTouchDevice() && (cur === 'play' || cur === 'pause'));
    placeShared(under);
    if (cur === 'clear') refreshClear();
    if (cur === 'options') refreshOptions();
    if (cur === 'levels') refreshLevels();
    if (cur !== shownScreen) { shownScreen = cur; focusPrimary(cur); }
  }

  // The pair dancing on the results card: a picture only (aria-hidden), one frame per victoryFrameS of fixed steps; Reduce flashing holds it.
  function drawClearArt() {
    var c = document.getElementById('clear-art');
    if (!c) return;
    var n = O.reduceFlashing ? 0 : Math.floor(view.clearF * DT / AN.victoryFrameS) % 4, name = 'rider_victory_' + (n + 1), a = ART.list[name];
    c.hidden = !(a && a.ok);
    if (c.hidden || c.getAttribute('data-frame') === name) return;
    c.setAttribute('data-frame', name);
    var cg = c.getContext('2d'), k = c.height / 400;   // 400 source pixels: the tallest dance frame and a little air
    cg.clearRect(0, 0, c.width, c.height);
    cg.drawImage(a.img, c.width / 2 - a.ax * k, c.height - (a.ay + a.h) * k - 4, a.w * k, a.h * k);
  }

  function refreshClear() {
    var r = S.result;
    if (!r) return;
    drawClearArt();
    var mrow = metaRow(S.L.id);   // a test-only level (id 99) has no row and no title
    if (mrow) setLabel(dom.clearLevel, mrow.titleKey);
    dom.clearBar.style.width = (S.cogTotal ? (100 * S.cogs / S.cogTotal) : 0) + '%';
    dom.clearCogsNum.textContent = S.cogs;
    dom.clearCogsTotal.textContent = S.cogTotal;
    dom.clearRibbonsNum.textContent = S.ribbons;
    dom.clearRibbonsTotal.textContent = S.ribbonTotal;
    for (var i = 0; i < dom.clearSlots.length; i++) dom.clearSlots[i].className = 'slot' + (i < S.ribbons ? ' on' : '');
    // Time is shown as digits with a drawn colon, so no character of it is text that skips the catalog.
    var secs = Math.floor(r.timeS);
    dom.clearMin.textContent = String(Math.floor(secs / 60));
    dom.clearSec.textContent = (secs % 60 < 10 ? '0' : '') + (secs % 60);
    dom.clearHits.textContent = r.hits;
    dom.clearBest.hidden = !(r.newBestCogs || r.newBestTime);
    dom.goldReel.hidden = !(S.cogs >= S.cogTotal && S.restarts === 0);
    // The next level (when one is built and open) replaces Continue; Continue then goes back to the menu.
    dom.btnNext.hidden = !r.nextLevel;
    dom.btnContinue.hidden = !!r.nextLevel;
  }

  // ---------- level rows, unlock, Play ----------
  function isBuilt(id) { var m = metaRow(id); return !!(m && m.built && levelRegistered(id)); }

  // One row per level for the select screen and for BB.levels(). state: 'soon' (not built), 'locked' (built,
  // the level before it is not cleared) or 'open'.
  function levelRows() {
    var data = SV ? SV.data : BB_SAVE.defaults();
    return META.levels.map(function (m) {
      var r = BB_SAVE.row(data, m.id);
      var built = isBuilt(m.id);
      var unlocked = BB_SAVE.isUnlocked(data, m.id, unlockAll);
      return {
        id: m.id, act: m.act, titleKey: m.titleKey, music: m.music, boss: m.boss, bpm: m.bpm, lengthKL: m.lengthKL,
        built: built, unlocked: unlocked, playable: built && unlocked,
        state: !built ? 'soon' : (unlocked ? 'open' : 'locked'),
        cleared: !!(r && r.cleared), bestCogs: r ? r.bestCogs : 0, ribbons: r ? r.ribbons.slice() : [],
        bestTimeS: r ? r.bestTimeS : null, hits: r ? r.hits : null
      };
    });
  }

  function isPlayable(id) {
    return !!(id >= 1 && id <= META.levels.length && isBuilt(id) && BB_SAVE.isUnlocked(SV.data, id, unlockAll));
  }

  // The first built, open level that is not cleared yet; 0 when there is none.
  function firstPlayLevel() {
    var rows = levelRows();
    for (var i = 0; i < rows.length; i++) if (rows[i].state === 'open' && !rows[i].cleared) return rows[i].id;
    return 0;
  }

  // The level after id, when it is built and open (a clear has just been saved, so it is open if built).
  function nextLevelAfter(id) { return isPlayable(id + 1) ? id + 1 : 0; }

  function mk(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function levelCard(r) {
    var b = mk('button', 'lv');
    b.setAttribute('data-testid', 'btn-level-' + r.id);
    b.setAttribute('data-level', r.id);
    b.setAttribute('data-state', r.state);
    b.setAttribute('data-cleared', r.cleared ? '1' : '0');
    b.setAttribute('data-best-cogs', r.bestCogs);
    b.setAttribute('data-ribbons', r.ribbons.length);
    b.disabled = r.state !== 'open';
    var top = mk('span', 'lv-top');
    top.appendChild(mk('span', 'lv-num', String(r.id)));
    top.appendChild(mk('span', 'lv-title', T(r.titleKey)));
    b.appendChild(top);
    var meta = mk('span', 'lv-meta');
    var note = '';
    if (r.state === 'soon') {
      meta.appendChild(mk('span', 'lv-note', T('levels.soon')));
      note = T('levels.soon');
    } else if (r.state === 'locked') {
      meta.appendChild(mk('span', 'lock'));
      meta.appendChild(mk('span', 'lv-note', T('levels.locked')));
      note = T('levels.locked');
    } else {
      if (r.cleared) {
        meta.appendChild(mk('span', 'tick'));
        var cog = mk('span', 'cogico'); cog.setAttribute('title', T('results.cogs'));
        meta.appendChild(cog);
        meta.appendChild(mk('span', 'lv-cogs', String(r.bestCogs)));
        note = T('levels.cleared');
      }
      for (var i = 0; i < RIBBONS; i++) meta.appendChild(mk('span', 'slot mini' + (i < r.ribbons.length ? ' on' : '')));
    }
    b.appendChild(meta);
    b.setAttribute('aria-label', T(r.titleKey) + (note ? ' ' + note : ''));
    return b;
  }

  // Centres the list on a card (the next level to play) without scrolling the page.
  function scrollListTo(card) {
    var list = dom.levelsList;
    if (!card || !list) return;
    var cr = card.getBoundingClientRect(), lr = list.getBoundingClientRect();
    list.scrollTop += (cr.top - lr.top) - (lr.height - cr.height) / 2;
  }

  function refreshLevels() {
    var list = dom.levelsList;
    list.innerHTML = '';
    dom.nextCard = null;
    var rows = levelRows();
    var nextId = firstPlayLevel();
    list.appendChild(mk('div', 'roof'));
    for (var a = META.acts.length; a >= 1; a--) {
      var act = META.acts[a - 1];
      var sec = mk('section', 'act-row');
      sec.setAttribute('data-act', a);
      var head = mk('div', 'act-head');
      head.appendChild(mk('span', 'act-label', T(act.labelKey)));
      head.appendChild(mk('span', 'act-name', T(act.titleKey)));
      sec.appendChild(head);
      var rooms = mk('div', 'act-rooms');
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].act !== a) continue;
        var card = levelCard(rows[i]);
        if (rows[i].id === nextId) dom.nextCard = card;
        rooms.appendChild(card);
      }
      sec.appendChild(rooms);
      list.appendChild(sec);
    }
    list.appendChild(mk('div', 'foundation'));
    if (!dom.nextCard) {
      // Nothing left to play: centre on the highest open level.
      for (var j = rows.length - 1; j >= 0; j--) {
        if (rows[j].state === 'open') { dom.nextCard = list.querySelector('[data-level="' + rows[j].id + '"]'); break; }
      }
    }
    scrollListTo(dom.nextCard);
  }

  function optionLabelValue(k) {
    if (k === 'gameSpeed') {
      // The label comes from the speed itself, so a changed tuning value shows its own percentage.
      // A speed with no catalog key throws in T(), as a missing string must.
      return T('settings.speed_' + Math.round(O.gameSpeed * 100));
    }
    if (VOLUME_KEYS.indexOf(k) >= 0) return T(VOLUME_LABEL[O[k]]);
    if (k === 'film') return T(FILM_LABEL[FILM_KEYS.indexOf(O.film)]);
    return O[k] ? T('settings.on') : T('settings.off');
  }

  function refreshOptions() {
    if (!dom.optList) return;
    dom.optList.innerHTML = '';
    dom.audioList.innerHTML = '';
    for (var i = 0; i < OPT_KEYS.length; i++) {
      var k = OPT_KEYS[i];
      var b = document.createElement('button');
      b.className = 'opt';
      b.setAttribute('data-opt', k);
      b.setAttribute('data-testid', 'opt-' + k);
      var a = document.createElement('span'); a.className = 'opt-label'; a.textContent = T(OPT_LABEL[k]);
      var v = document.createElement('span'); v.className = 'opt-value'; v.textContent = optionLabelValue(k);
      b.appendChild(a); b.appendChild(v);
      (VOLUME_KEYS.indexOf(k) >= 0 ? dom.audioList : dom.optList).appendChild(b);
    }
    dom.optBack.textContent = T('menu.back');
    dom.optsTitle.textContent = T('menu.settings');
    dom.assistTitle.textContent = T('settings.assist');
  }

  function cycleOption(k) {
    if (k === 'gameSpeed') {
      var idx = SPEEDS.indexOf(O.gameSpeed);
      O.gameSpeed = SPEEDS[(idx + 1) % SPEEDS.length];
      if (audioState.el) { audioState.el.defaultPlaybackRate = O.gameSpeed; audioState.el.playbackRate = O.gameSpeed; }
    } else if (VOLUME_KEYS.indexOf(k) >= 0) {
      O[k] = (O[k] + 1) % VOLUME_LABEL.length;
      applyVolumes();
    } else if (k === 'film') {
      O.film = FILM_KEYS[(FILM_KEYS.indexOf(O.film) + 1) % FILM_KEYS.length];
    } else if (k === 'leftHanded') {
      O.leftHanded = !O.leftHanded;
      applyLeftHanded();
    } else {
      O[k] = !O[k];
    }
    playSfx('ui-tap');
    optsFromSave = false;
    persistOptions();
    if (dom.options && !dom.options.hidden) refreshOptions();
  }

  function applyLeftHanded() { dom.touch.classList.toggle('lefty', !!O.leftHanded); applyTouchLayout(); }

  // The four discs sit in an arc around the right thumb (numbers: tuning touch.buttons, CSS px). The left-handed layout mirrors
  // every offset to the left edge. Every disc is drawn at one flat opacity.
  function applyTouchLayout() {
    if (!dom.touch) return;
    var TB = TU.touch.buttons, left = !!O.leftHanded, side = left ? 'left' : 'right', other = left ? 'right' : 'left';
    // A short landscape view (tuning touch.short) pulls the discs in: size and offsets times the scale, no disc under minDiscPx.
    var TS = TU.touch.short, short = window.innerHeight < TS.belowViewHeightPx, sc = short ? TS.scale : 1;
    var inSide = left ? view.safe.l : view.safe.r, inOther = left ? view.safe.r : view.safe.l;   // the disc edge, and the stick's
    dom.touch.classList.toggle('small', short);
    var DC = TU.touch.declutter, discs = [['jump', dom.btnJump], ['throw', dom.btnThrow], ['special', dom.btnSpecial], ['swap', dom.btnSwap]].map(function (p) {
      var b = TB[p[0]], size = short ? Math.max(TS.minDiscPx, b.sizePx * sc) : b.sizePx;
      return { el: p[1], cx: b.centerRight * sc, cy: b.centerBottom * sc, size: size };   // centre distances from the corner edges
    });
    resolveDiscOverlap(discs, TS.minDiscPx, DC.nudgeMaxPx);
    discs.forEach(function (d) {
      var el = d.el, half = d.size / 2;
      el.style.width = el.style.height = d.size + 'px';
      el.style[side] = (d.cx - half + inSide) + 'px'; el.style[other] = 'auto';
      el.style.bottom = (d.cy - half + view.safe.b) + 'px';
      el.style.opacity = String(TU.touch.opacity);
      el.style.fontSize = short ? TS.labelPx + 'px' : '';
    });
    dom.touch.style.setProperty('--disc-inert', String(DC.inertOpacity));
    var pz = TU.touch.pause;
    dom.btnPause.style.width = dom.btnPause.style.height = pz.sizePx + 'px';
    dom.btnPause.style[left ? 'right' : 'left'] = (pz.inset + inOther) + 'px'; dom.btnPause.style[left ? 'left' : 'right'] = 'auto';
    dom.btnPause.style.top = (pz.inset + view.safe.t) + 'px';
    dom.touchLeft.style.width = 'calc(' + (TU.touch.stick.zoneWidthFrac * 100) + '% + ' + inOther + 'px)';   // the notch side adds no stick room
  }

  // Layout only: if any two discs overlap, first pull one of the pair toward the corner (along the bottom edge, the side edge or the
  // diagonal, whichever opens the biggest gap) by at most nudgeMax px in all, then shrink the pair (never below minPx). A disc's tap
  // area is its drawn box, so nothing here goes under minPx. With the tuned numbers no pair overlaps at 1280x600 or 844x390, so this
  // is a guard for odd sizes. Pickups, cogs and level geometry are never touched.
  function resolveDiscOverlap(d, minPx, nudgeMax) {
    function gap(a, b) { return Math.sqrt((a.cx - b.cx) * (a.cx - b.cx) + (a.cy - b.cy) * (a.cy - b.cy)) - (a.size + b.size) / 2; }
    var DIRS = [[1, 0], [0, 1], [0.7071, 0.7071]], i, j, k, m, n, a, b, best, trial, step, need, ra, rb, tot, sh;
    for (i = 0; i < d.length; i++) d[i].moved = 0;
    for (i = 0; i < d.length; i++) for (j = i + 1; j < d.length; j++) {
      a = d[i]; b = d[j];
      if (gap(a, b) >= 0) continue;
      best = null;
      for (m = 0; m < 2; m++) for (k = 0; k < DIRS.length; k++) {
        n = m ? b : a;
        step = Math.min(-gap(a, b) + 0.01, nudgeMax - n.moved);
        if (step <= 0) continue;
        trial = { n: n, cx: Math.max(n.size / 2, n.cx - DIRS[k][0] * step), cy: Math.max(n.size / 2, n.cy - DIRS[k][1] * step) };
        trial.used = Math.max(n.cx - trial.cx, n.cy - trial.cy);
        var ox = n.cx, oy = n.cy; n.cx = trial.cx; n.cy = trial.cy; trial.g = gap(a, b); n.cx = ox; n.cy = oy;
        if (!best || trial.g > best.g) best = trial;
      }
      if (best && best.g > gap(a, b)) { best.n.cx = best.cx; best.n.cy = best.cy; best.n.moved += Math.max(best.used, 0); }
      if (gap(a, b) < 0) {
        need = -gap(a, b);
        ra = Math.max(0, (a.size - minPx) / 2); rb = Math.max(0, (b.size - minPx) / 2); tot = ra + rb; sh = Math.min(need, tot);
        if (tot > 0) { a.size -= 2 * sh * ra / tot; b.size -= 2 * sh * rb / tot; }
      }
    }
  }

  // Touch discs: the paw disc on Jump and the swap disc on Swap. Only the background changes; the size,
  // the border width (kept, transparent) and the tap area stay as they are. Other buttons keep their fill.
  function applyTouchArt() {
    var man = window.BB_ART_MANIFEST || {};
    [[dom.btnJump, 'btn_paw'], [dom.btnSwap, 'btn_swap']].forEach(function (p) {
      var el = p[0], name = p[1];
      if (!el || !artOk(name)) return;
      var st = el.style;
      st.backgroundImage = 'url("' + man[name].src + '")';
      st.backgroundSize = 'contain';
      st.backgroundRepeat = 'no-repeat';
      st.backgroundPosition = 'center';
      st.backgroundColor = 'transparent';
      st.borderColor = 'transparent';
      // The label sits over the disc's icon: cream with an ink halo keeps it readable on both discs.
      st.color = '#fff6e0';
      st.textShadow = '0 0 3px #1c1a2b, 0 0 3px #1c1a2b, 0 0 2px #1c1a2b';
    });
  }

  // ---------- touch ----------
  // Design v3 controls: a floating stick on the left (its ring appears where the thumb lands) and exactly four discs in an
  // arc on the right: Jump, Throw, Special, Swap. Pause is a small HUD control, not a disc. There are no swipes, and a drag
  // on the right half does nothing. The stick reads both axes: X is walk and run, Down in the air is the pounce, and Up or
  // Down when Throw is pressed is the lob or the drop.
  function bindTouch() {
    function anyHeld(btn) { for (var k in touchPtr) if (touchPtr[k].btn === btn) return true; return false; }
    function stop(ev2) { if (ev2.cancelable) ev2.preventDefault(); }
    function btnDown(btn) { return function (ev2) {
      stop(ev2);
      touchPtr[ev2.pointerId] = { btn: btn };
      inputSrc = 'touch'; hintSrc = 'touch';
      if (btn === 'jump') { dev.touch |= M_JUMP; pendingMask |= M_JUMP; }
      if (btn === 'special') { dev.touch |= M_SPECIAL; pendingMask |= M_SPECIAL; }
      if (btn === 'swap') { dev.touch |= M_SWAP; pendingMask |= M_SWAP; }   // held too: a long press on Swap is the Purr Dash
      if (btn === 'throw') pendingMask |= M_THROW;
      if (btn === 'pause') pendingMask |= M_PAUSE;
    }; }
    function btnUp(ev2) {
      var t = touchPtr[ev2.pointerId];
      if (!t) return;
      delete touchPtr[ev2.pointerId];
      if (t.btn === 'jump' && !anyHeld('jump')) dev.touch &= ~M_JUMP;
      if (t.btn === 'special' && !anyHeld('special')) dev.touch &= ~M_SPECIAL;
      if (t.btn === 'swap' && !anyHeld('swap')) dev.touch &= ~M_SWAP;
    }
    [['jump', dom.btnJump], ['special', dom.btnSpecial], ['throw', dom.btnThrow], ['swap', dom.btnSwap], ['pause', dom.btnPause]].forEach(function (p) {
      p[1].addEventListener('pointerdown', btnDown(p[0]));
      p[1].addEventListener('pointerup', btnUp);
      p[1].addEventListener('pointercancel', btnUp);
    });
    // The floating stick. The origin is where the thumb lands; the axis is the push divided by the ring radius.
    var lt = dom.touchLeft;
    function showStick(on, x, y) {
      if (!dom.stickRing) return;
      dom.stickRing.hidden = !on;
      if (on) { dom.stickRing.style.left = x + 'px'; dom.stickRing.style.top = y + 'px'; moveKnob(0, 0); }
    }
    function moveKnob(dx, dy) { if (dom.stickKnob) dom.stickKnob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }
    function axisOf(d) { return Math.abs(d) < TSTICK.deadPx ? 0 : clamp(d / TSTICK.ringRadiusPx, -1, 1); }
    lt.addEventListener('pointerdown', function (e2) {
      stop(e2);
      touchPtr[e2.pointerId] = { btn: 'move', x0: e2.clientX, y0: e2.clientY };
      inputSrc = 'touch'; hintSrc = 'touch';
      dev.touchAxis = 0; dev.touchAxisY = 0;
      showStick(true, e2.clientX, e2.clientY);
    });
    lt.addEventListener('pointermove', function (e2) {
      var t = touchPtr[e2.pointerId]; if (!t || t.btn !== 'move') return;
      var dx = e2.clientX - t.x0, dy = e2.clientY - t.y0;
      dev.touchAxis = axisOf(dx); dev.touchAxisY = axisOf(dy);
      // The knob follows the thumb but stays inside the ring.
      var m = Math.sqrt(dx * dx + dy * dy), k = m > TSTICK.ringRadiusPx ? TSTICK.ringRadiusPx / m : 1;
      moveKnob(dx * k, dy * k);
    });
    var endMove = function (e2) {
      var t = touchPtr[e2.pointerId];
      if (t && t.btn === 'move') { delete touchPtr[e2.pointerId]; dev.touchAxis = 0; dev.touchAxisY = 0; showStick(false); }
    };
    lt.addEventListener('pointerup', endMove); lt.addEventListener('pointercancel', endMove);
  }

  // ---------- gamepad and keyboard ----------
  // ArrowUp is Up only; mergeInputs adds the jump unless X is held.
  var KEYMAP = {
    ArrowLeft: M_LEFT, ArrowRight: M_RIGHT, ArrowUp: M_UP, ArrowDown: M_DOWN,
    Space: M_JUMP, KeyW: M_JUMP, KeyZ: M_SPECIAL, KeyE: M_SPECIAL, KeyX: M_THROW, KeyJ: M_THROW,
    KeyQ: M_SWAP, ShiftLeft: M_SWAP, ShiftRight: M_SWAP, Escape: M_PAUSE, KeyP: M_PAUSE,
    KeyC: M_PURR, KeyK: M_PURR
  };
  KEYMAP[AIM.lock.key] = M_AIMLOCK;   // the aim-lock key (tuning aim.lock.key; KeyV)

  // A sandboxed frame may refuse the Gamepad API: no pads then, never a dead loop.
  function readPads() {
    try { return (navigator.getGamepads && navigator.getGamepads()) || []; } catch (e) { return []; }
  }

  function pollGamepad() {
    var pads = readPads();
    var m = 0, x = 0, y = 0;
    for (var i = 0; i < pads.length; i++) {
      var p = pads[i];
      if (!p) continue;
      var b = p.buttons || [];
      if (b[0] && b[0].pressed) m |= M_JUMP;
      if (b[1] && b[1].pressed) m |= M_SPECIAL;
      if (b[2] && b[2].pressed) m |= M_THROW;
      if (b[4] && b[4].pressed) m |= M_PURR;     // left shoulder: Purr Dash on a single button (audit: allow it beside the chord)
      if (b[5] && b[5].pressed) m |= M_SWAP;
      var lk = b[AIM.lock.padButton];   // LT is analogue on most pads: pressed past padThreshold counts as held
      if (lk && (lk.pressed || lk.value > AIM.lock.padThreshold)) m |= M_AIMLOCK;
      if (b[9] && b[9].pressed) m |= M_PAUSE;
      var ax = p.axes && p.axes.length > 0 ? p.axes[0] : 0;
      var ay = p.axes && p.axes.length > 1 ? p.axes[1] : 0;
      // X goes through raw: the dead zone and its release (hysteresis) are applied once, in readStick, which needs to see
      // the stick sitting between the two figures. A stateless cut here would hide exactly that band.
      if (Math.abs(ax) > Math.abs(x)) x = ax;
      if (Math.abs(ay) > DEADZONE && Math.abs(ay) > Math.abs(y)) y = ay;
    }
    dev.gp = m; dev.gpX = x; dev.gpY = y;
    if (m || Math.abs(x) > DEADZONE || Math.abs(y) > DEADZONE) { inputSrc = 'controller'; hintSrc = 'controller'; }
  }

  // ---------- gamepad on the menus ----------
  // Runs once per drawn frame, apart from the in-level poll: it reads the pad itself and only focuses and clicks the buttons of the
  // screen on show. A, B and Start act on release, and only if the press began on that screen, so a button held as a screen
  // comes up does nothing there, and the press that starts or resumes a run is let go before the run reads it.
  var PN = TU.ui.padNav;
  var padUi = { el: null, held: {}, on: {}, dir: '', stick: '', next: 0, i: 0, opt: null };
  function setPadNav(on) { document.body.classList.toggle('padnav', on); }
  function padFocus(b) {
    focusEl(b);
    try { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* ignore */ }
  }
  // The nearest button that way. Left and right stay on the row; up and down favour the same column.
  function padNeighbour(list, from, dir) {
    var a = from.getBoundingClientRect(), best = null, bestD = Infinity;
    for (var i = 0; i < list.length; i++) {
      if (list[i] === from) continue;
      var r = list[i].getBoundingClientRect();
      var dx = (r.left + r.right - a.left - a.right) / 2, dy = (r.top + r.bottom - a.top - a.bottom) / 2;
      var d;
      if (dir === 'left' || dir === 'right') {
        if (r.top >= a.bottom || r.bottom <= a.top || (dir === 'left' ? dx >= 0 : dx <= 0)) continue;
        d = Math.abs(dx);
      } else {
        if (dir === 'up' ? r.bottom > a.top + 2 : r.top < a.bottom - 2) continue;
        d = Math.abs(dy) * 4 + Math.abs(dx);
      }
      if (d < bestD) { bestD = d; best = list[i]; }
    }
    return best;
  }
  function menuPadTick(now) {
    var pads = readPads(), down = {}, dpad = '', ax = 0, ay = 0, any = false, i, p;
    for (i = 0; i < pads.length; i++) {
      p = pads[i];
      if (!p) continue;
      any = true;
      var b = p.buttons || [], on = function (n) { return !!(b[n] && b[n].pressed); };
      if (on(0)) down[0] = true;
      if (on(1)) down[1] = true;
      if (on(9)) down[9] = true;
      if (on(12)) dpad = 'up'; else if (on(13)) dpad = 'down'; else if (on(14)) dpad = 'left'; else if (on(15)) dpad = 'right';
      var x = (p.axes && p.axes[0]) || 0, y = (p.axes && p.axes[1]) || 0;
      if (Math.abs(x) > Math.abs(ax)) ax = x;
      if (Math.abs(y) > Math.abs(ay)) ay = y;
    }
    var mag = Math.max(Math.abs(ax), Math.abs(ay));
    if (mag < PN.stickOff) padUi.stick = '';
    else if (mag >= PN.stickOn) padUi.stick = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? 'left' : 'right') : (ay < 0 ? 'up' : 'down');
    var dir = dpad || padUi.stick;

    var scr = document.querySelector('.screen:not([hidden])');
    var settled = scr === padUi.el;
    var move = '', released = {};
    if (dir !== padUi.dir) { padUi.dir = dir; move = dir; padUi.next = now + PN.repeatDelayS * 1000; }
    else if (dir && now >= padUi.next) { move = dir; padUi.next = now + PN.repeatEveryS * 1000; }
    [0, 1, 9].forEach(function (n) {
      if (down[n] && !padUi.held[n]) { padUi.on[n] = settled ? scr : null; if (scr) setPadNav(true); }
      else if (!down[n] && padUi.held[n] && any && scr && padUi.on[n] === scr) released[n] = true;
      padUi.held[n] = !!down[n];
    });
    // A direction already held as a screen comes up (a run to the right into the results) does not repeat there.
    if (!settled) { padUi.el = scr; padUi.i = 0; padUi.opt = null; padUi.next = Infinity; return; }
    if (!scr) return;
    if (move) { setPadNav(true); inputSrc = 'controller'; hintSrc = 'controller'; }
    if (!document.body.classList.contains('padnav')) return;   // mouse and keyboard users keep their focus
    var list = Array.prototype.filter.call(scr.querySelectorAll('button'), function (n) { return !n.disabled && n.getClientRects().length > 0; });
    if (!list.length) return;
    var cur = document.activeElement;
    if (list.indexOf(cur) < 0) {
      // The options rows are rebuilt on every change, so the row is found again by its name.
      cur = (padUi.opt && scr.querySelector('[data-opt="' + padUi.opt + '"]')) || list[Math.min(padUi.i, list.length - 1)];
      padFocus(cur);
      move = '';
    }
    if (move) {
      var to = padNeighbour(list, cur, move);
      if (to) { cur = to; padFocus(to); }
    }
    padUi.i = list.indexOf(cur);
    padUi.opt = cur.getAttribute('data-opt');
    if (released[0]) cur.click();
    else if (released[1]) {
      if (!escapeBack() && S && S.screen === 'pause') dom.btnResume.click();
    } else if (released[9] && (scr === dom.title || scr === dom.clear || scr.id === 'screen-loading')) list[0].click();
    // Start on the pause screen is the run's own pause button (stepTick), so it is left alone here.
  }

  function bindKeys() {
    window.addEventListener('keydown', function (e) {
      setPadNav(false);
      if (!cv || gate.up) return;
      inputSrc = 'controller'; hintSrc = 'controller';
      if (!audioState.unlocked) unlockAudio();
      if (e.code === 'Escape' && escapeBack()) { e.preventDefault(); return; }
      var m = KEYMAP[e.code];
      if (m === undefined) {
        // Enter on the title goes on to the menu (a focused button handles Enter itself).
        if (e.code === 'Enter' && !S && ui === 'title' && !optOpen && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) {
          // preventDefault: goUi moves focus to btn-play, and without it the same Enter would click that button.
          e.preventDefault();
          goUi('menu');
        }
        return;
      }
      e.preventDefault();
      if (!e.repeat) kbDown[e.code] = true;
      dev.kb = recomputeKb();
    });
    window.addEventListener('keyup', function (e) {
      if (KEYMAP[e.code] === undefined) return;
      kbDown[e.code] = false;
      dev.kb = recomputeKb();
    });
    window.addEventListener('blur', function () { kbDown = {}; dev.kb = 0; autoPause(); });
    window.addEventListener('pagehide', autoPause);
    document.addEventListener('visibilitychange', function () { if (document.hidden) autoPause(); });
    window.addEventListener('touchend', unlockAudio, true);   // iOS starts audio on the release, not the press
    window.addEventListener('pointerdown', function (e3) {
      setPadNav(false);
      if (!audioState.unlocked) unlockAudio();
      // A tap anywhere skips the opening (once it has been up skipAfterS; cardStep decides). The pause button does not count,
      // nor does a tap on the pause or options screen (Resume).
      if (S && S.screen === 'play' && S.card && S.card.kind === 'opening' && !(dom.btnPause && dom.btnPause.contains && dom.btnPause.contains(e3.target))) S.card.tap = true;
    }, true);   // capture: the touch layer stops its own events from bubbling
  }

  function recomputeKb() {
    var m = 0;
    for (var c in kbDown) if (kbDown[c] && KEYMAP[c] !== undefined) m |= KEYMAP[c];
    return m;
  }

  function unlockAudio() {
    audioState.unlocked = true;
    if (!audioState.held) resumeElement();
  }

  // ---------- loading gate ----------
  function el(id) { return document.getElementById(id); }
  function gateCheck() {
    if (!gate || !gate.up || !gate.booted || gate.settled || gate.retrying) return;
    var al = SND.load || { total: 0, done: 0, failed: 0 };
    var total = ART.total + al.total, done = ART.done + al.done;
    el('load-bar').style.width = (total ? 100 * done / total : 100) + '%';
    if (done < total) {
      // The backstop: nothing has arrived for longer than any one file is given.
      if (Math.min(stalledMs(), performance.now() - gate.since) > (LOAD.timeoutS + 1) * 1000) gateSettled();
      return;
    }
    // A refused fetch (sandboxed page) is not a failure to report: those sounds play on elements. Only one miss among hits is.
    if (!gate.retried && (missingArt().length || (al.failed && al.reachable))) gateFailed();
    else gateSettled();
  }
  function missingArt() { return Object.keys(ART.list).filter(function (n) { return !ART.list[n].ok && !ART.list[n].lazy; }); }
  // Offers one retry. After it the game goes on whatever is still missing: placeholders and silence, never a locked door.
  function gateFailed() {
    gate.settled = true;
    if (window.BB_LOADFAIL) return;
    setLabel(el('load-msg'), 'load.failed');
    var b = el('btn-load-retry');
    setLabel(b, 'load.retry');
    b.onclick = function () {
      el('load-panel').hidden = true;
      gate.retried = true; gate.retrying = true; gate.settled = false;
      var left = missingArt(), waiting = left.length + 1;
      function one() { if (--waiting === 0) { gate.retrying = false; gateSettled(); } }
      left.forEach(function (n) { loadImage(ART.list[n], one); });
      if (SND.retry) SND.retry().then(one); else one();
    };
    el('load-panel').hidden = false;
    focusEl(b);
  }
  function gateSettled() {
    if (!gate.up || window.BB_LOADFAIL) return;
    gate.settled = true;
    if (!gate.waitTap) { gateOpen(); return; }
    // A ?level=N link: one tap before the level runs.
    var b = el('btn-load-start');
    setLabel(b, 'title.press_to_start');
    b.onclick = function () { unlockAudio(); gateOpen(); };
    el('load-track').hidden = true; el('load-panel').hidden = true;
    b.hidden = false;
    focusEl(b);
  }
  function gateOpen() {
    if (!gate.up) return;
    gate.up = false;
    clearInterval(gate.poll);
    var box = el('screen-loading');
    if (box) box.hidden = true;
    shownScreen = null;   // so the screen under it takes focus now
    showScreen();
  }

  // ---------- public API ----------
  function start(levelId, opts) {
    testMode = !!(opts && opts.testMode);
    live = testMode ? false : true;
    if (testMode) { TEXTLOG.length = 0; textSeen = {}; installTextGuard(); }
    EVTS.length = 0;
    lastOpts = opts || {};
    audioState.sfxCount = 0;
    // Save: a real session reads and writes localStorage. Test mode keeps a fresh save in memory and never
    // touches the real one, unless the test passes save:true.
    var persistent = testMode ? !!(opts && opts.save) : true;
    SV = BB_SAVE.open(persistent);
    unlockAll = testMode ? !!(opts && opts.unlockAll) : urlUnlockAll;
    if (persistent) {
      if (applySavedOptions(SV.data.options)) { optsFromSave = true; applyOptionEffects(); }
    } else if (optsFromSave) {
      // Options that came from the real save do not leak into a test; options a test set itself stay.
      resetOptionsToDefaults(); optsFromSave = false; applyOptionEffects();
    }
    resetInputs();
    optReturn = 'title';
    if (testMode) T('app.name');
    buildRun(levelId || 1, lastOpts);
    dom.captionUntil = 0;
    dom.captionText = null;
    applyStaticText();
    if (testMode) gateOpen();
    showScreen();
    return stateObj();
  }

  function applyStaticText() {
    if (!dom.ready) return;
    setLabel(dom.appName, 'app.name');
    setLabel(dom.appSub, 'app.subtitle');
    setLabel(dom.btnStart, 'title.press_to_start');
    setLabel(dom.btnResume, 'pause.resume');
    setLabel(dom.btnRestart, 'pause.restart');
    setLabel(dom.pauseTitle, 'pause.title');
    setLabel(dom.optsBtn, 'pause.settings');
    setLabel(dom.clearTitle, 'results.title');
    setLabel(dom.menuName, 'app.name');
    setLabel(dom.btnPlay, 'menu.play');
    setLabel(dom.btnLevelsMenu, 'menu.level_select');
    setLabel(dom.btnHelp, 'menu.help');
    setLabel(dom.levelsTitle, 'menu.level_select');
    setLabel(dom.btnLevelsBack, 'menu.back');
    setLabel(dom.helpTitle, 'menu.help');
    setLabel(dom.helpGoal, 'help.goal');
    setLabel(dom.helpKbH, 'help.keyboard');
    setLabel(dom.helpTouchH, 'help.touch');
    setLabel(dom.helpPadH, 'help.gamepad');
    // The control lists are one catalog value each, set whole (the lines break by CSS pre-line).
    setLabel(dom.helpKb, 'help.keyboard.body');
    setLabel(dom.helpTouch, 'help.touch.body');
    setLabel(dom.helpPad, 'help.gamepad.body');
    setLabel(dom.btnHelpBack, 'menu.back');
    setLabel(dom.clearCogsLabel, 'results.cogs');
    setLabel(dom.clearTimeLabel, 'results.time');
    setLabel(dom.clearHitsLabel, 'results.hits');
    setLabel(dom.clearBest, 'results.new_best');
    setLabel(dom.btnNext, 'results.next');
    setLabel(dom.btnRetry, 'results.retry');
    setLabel(dom.clearRibbonsLabel, 'results.ribbons');
    setLabel(dom.goldReel, 'results.gold_reel');
    setLabel(dom.btnContinue, 'menu.continue');
    setLabel(dom.btnJump, 'move.jump');
    specialKey = null;
    setLabel(dom.btnSpecial, 'move.headbutt');
    setLabel(dom.btnThrow, 'move.throw');
    setLabel(dom.btnSwap, 'move.swap');
    setLabel(dom.btnPause, 'touch.pause');
    setLabel(dom.rotate, 'rotate.prompt');
    setLabel(dom.optBack, 'menu.back');
    document.title = T('app.name');
  }

  var api = {
    // Test mode only: a copy of one entity by id (its fields: hp, state, x0..y1, flags the kind keeps), or null.
    ent: function (id) { var e = (testMode && S) ? byId(id) : null; return e ? cloneObj(e) : null; },
    // Test mode only: put a gun in paws ('crossbow' or 'pepper'), and set fields on one entity (a test sets up a fight without
    // playing the whole level: hp, hidden, a timer). Both are no-ops outside test mode.
    giveGun: function (id) { return (testMode && S) ? giveGun(id) : false; },
    // Test mode only: set the Purr pips banked (0 to the meter size), so a test has an EX in hand without earning it. A no-op outside test mode.
    givePips: function (n) { if (!(testMode && S && S.moves.purr)) return false; S.purr.banked = Math.max(0, Math.min(PU_STEPS, n | 0)); return true; },
    // Test mode only: send the pair back to the last night-light as a lost life does (restoreCheckpoint), so a test can read what a retry puts back.
    // Test mode only: light a night-light where the pair stands (the snapshot a restart returns to), so a test can restart in the middle of a wake.
    checkpointHere: function () { if (!(testMode && S && P)) return false; S.cp = snapshot(Math.max(0, S.cpIdx), P.x, P.y); return true; },
    restartAtCheckpoint: function () { if (!(testMode && S && S.cp)) return false; restoreCheckpoint('hit'); return true; },
    // Test mode only: put the pair at (x, y) with horizontal speed vx (KL/s), airborne when y is above the floor under it, vy 0. Used to aim a pounce.
    placePlayer: function (x, y, vx) { if (!(testMode && S && P)) return false; P.x = x; P.y = y; P.vx = vx || 0; P.vy = 0; P.grounded = false; P.rideEnt = -1; P.airKind = 'fall'; P.airF = 1; return true; },
    poke: function (id, patch) { var e = (testMode && S) ? byId(id) : null; if (!e) return false; for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) e[k] = patch[k]; return true; },
    // Test mode only: the ids of every entity of a kind (or all), so a test can count kills and landings.
    entIds: function (kind) { var out = []; if (testMode && S) for (var i = 0; i < S.ents.length; i++) if ((!kind || S.ents[i].k === kind) && S.ents[i].id !== undefined) out.push(S.ents[i].id); return out; },
    tuning: TU,
    textLog: TEXTLOG,
    events: EVTS,
    start: function (levelId, opts) { return start(levelId, opts); },
    advance: function (n) { advanceSteps(n | 0); return stateObj(); },
    // Raw ticks of the fixed clock, frozen ones (hit-stop) included: advance(n) runs n steps, tick(n) runs n ticks.
    tick: function (n) { advanceTicks(n | 0); return stateObj(); },
    tickSeconds: function (s) {
      if (!S) return stateObj();
      acc += s * FPS * O.gameSpeed + EPS;
      if (S.screen === 'play') runAccumulator(); else acc = 0;
      return stateObj();
    },
    setInput: function (obj) { setScriptMask(obj || {}); return stateObj(); },
    // Test mode only: pretend the last press came from the touch layer ('touch') or a keyboard or controller ('controller'), the way a real
    // press sets it (coyote and buffer figures, the plant-band auto aim, the touch auto-pounce). A no-op outside test mode.
    setInputSource: function (src) { if (!testMode || (src !== 'touch' && src !== 'controller')) return false; inputSrc = src; hintSrc = src; return true; },
    state: function () { return stateObj(); },
    // The film filter (film.js). force: 'off', 'soft' or 'full' overrides the option (it is off in test mode and under automation), null lifts
    // the override. Returns which path drew the last frame.
    film: function (force) {
      if (force !== undefined) { filmForce = FILM_KEYS.indexOf(force) >= 0 ? force : null; renderFrame(); }
      return FILM.info();
    },
    options: function (obj) {
      if (obj) {
        for (var k in obj) {
          if (OPT_KEYS.indexOf(k) < 0) continue;
          if (VOLUME_KEYS.indexOf(k) >= 0) { if (VOLUME_LABEL[obj[k]] !== undefined) O[k] = obj[k]; }
          else if (k === 'film') { if (FILM_KEYS.indexOf(obj[k]) >= 0) O[k] = obj[k]; }
          else O[k] = (k === 'gameSpeed') ? obj[k] : !!obj[k];
        }
        applyOptionEffects();
        optsFromSave = false;   // the test owns these options now
        persistOptions();
      }
      return optsCopy();
    },
    // One row per level, 1 to 15: its metadata, whether it is built, open or locked, and its saved record.
    levels: function () { return levelRows(); },
    // The save (SPEC, Save). get() is a copy of the JSON object; reset() clears levels and stored options.
    save: {
      get: function () { return BB_SAVE.copy(SV ? SV.data : BB_SAVE.defaults()); },
      reset: function () {
        if (SV) SV.reset();
        if (dom.ready && currentScreen() === 'levels') showScreen();
        return BB_SAVE.copy(SV ? SV.data : BB_SAVE.defaults());
      }
    },
    tuningFrozen: true,
    // Read-only view of every entity with hit points and the loose objects, for tests and the route bot.
    world: function () {
      if (!S) return null;
      var out = [];
      for (var i = 0; i < S.ents.length; i++) {
        var e = S.ents[i];
        out.push({ id: e.id, k: e.k, x0: e.x0, x1: e.x1, y0: e.y0, y1: e.y1, hp: e.hp, maxHp: e.maxHp, dead: !!e.dead, hidden: !!e.hidden, state: e.state, stalled: (e.stallUntil || 0) > S.frame });
      }
      return { ents: out, shots: S.shots.map(function (s) { return { kind: s.kind, x: round3(s.x), y: round3(s.y), vx: round3(s.vx), vy: round3(s.vy), dmg: s.dmg }; }), clouds: S.clouds.length, frame: S.frame };
    },
    // Resolves when every sprite in art.js has loaded or failed (a failed one keeps its placeholder).
    artReady: function () { return ART.ready.then(function () { return Promise.all(Object.keys(ART_GROUPS).map(loadGroup)); }); },
    live: function (on) { live = !!on; return live; },
    audio: function () {
      var r = SND.info();
      r.elementPaused = audioState.el ? audioState.el.paused : true;
      r.music = audioState.track; r.playbackRate = audioState.el ? audioState.el.playbackRate : O.gameSpeed; r.sfxCount = audioState.sfxCount;
      return r;
    },
    recordInputs: function (on) { rec = on ? [] : null; return !!on; },
    recordedLog: function () {
      var steps = rec ? rec.slice() : [];
      return { v: 2, fps: FPS, frames: steps.length, steps: steps };
    },
    // Installs the log. The steps run later, one log entry per fixed step, through advance(), tickSeconds()
    // or the live loop (SPEC, Test hook). Replay starts from the current run.
    replayInputs: function (log) {
      if (!log || !log.steps || !S) return stateObj();
      // A log recorded at another rate (log.fps) is held step for step: each entry covers FPS / log.fps fixed steps, so
      // a press lasts as long in seconds as it did when it was recorded.
      var steps = log.steps, rep = log.fps && log.fps !== FPS ? Math.max(1, Math.round(FPS / log.fps)) : 1;
      if (rep > 1) { steps = []; for (var ri = 0; ri < log.steps.length; ri++) for (var rj = 0; rj < rep; rj++) steps.push(log.steps[ri]); }
      replay = { steps: steps };
      replayIdx = 0;
      acc = 0;
      return stateObj();
    }
  };

  // ---------- boot ----------
  function boot() {
    cv = document.getElementById('game');
    g = cv.getContext('2d');
    dom.title = document.getElementById('screen-title');
    dom.menu = document.getElementById('screen-menu');
    dom.levels = document.getElementById('screen-levels');
    dom.help = document.getElementById('screen-help');
    dom.options = document.getElementById('screen-options');
    dom.pause = document.getElementById('screen-pause');
    dom.clear = document.getElementById('screen-clear');
    dom.touch = document.getElementById('touch-layer');
    dom.touchLeft = document.getElementById('touch-left');
    dom.stickRing = document.getElementById('stick-ring');
    dom.stickKnob = document.getElementById('stick-knob');
    dom.btnJump = document.getElementById('btn-jump');
    dom.btnSpecial = document.getElementById('btn-special');
    dom.btnThrow = document.getElementById('btn-throw');
    dom.btnSwap = document.getElementById('btn-swap');
    dom.btnPause = document.getElementById('btn-pause');
    dom.btnStart = document.getElementById('btn-start');
    dom.btnResume = document.getElementById('btn-resume');
    dom.btnRestart = document.getElementById('btn-restart');
    dom.btnContinue = document.getElementById('btn-continue');
    dom.btnNext = document.getElementById('btn-next');
    dom.btnRetry = document.getElementById('btn-retry');
    dom.btnLevels = document.getElementById('btn-levels');
    dom.btnPlay = document.getElementById('btn-play');
    dom.btnLevelsMenu = document.getElementById('btn-levels-menu');
    dom.btnHelp = document.getElementById('btn-help');
    dom.btnLevelsBack = document.getElementById('btn-levels-back');
    dom.btnHelpBack = document.getElementById('btn-help-back');
    dom.levelsList = document.getElementById('levels-list');
    dom.menuName = document.getElementById('menu-name');
    dom.menuPanel = document.getElementById('menu-panel');
    dom.levelsTitle = document.getElementById('levels-title');
    dom.helpTitle = document.getElementById('help-title');
    dom.helpGoal = document.getElementById('help-goal');
    dom.helpKbH = document.getElementById('help-kb-h');
    dom.helpTouchH = document.getElementById('help-touch-h');
    dom.helpPadH = document.getElementById('help-pad-h');
    dom.helpKb = document.getElementById('help-kb');
    dom.helpTouch = document.getElementById('help-touch');
    dom.helpPad = document.getElementById('help-pad');
    dom.clearActions = document.getElementById('clear-actions');
    dom.clearTimeLabel = document.getElementById('clear-time-label');
    dom.clearHitsLabel = document.getElementById('clear-hits-label');
    dom.clearMin = document.getElementById('clear-min');
    dom.clearSec = document.getElementById('clear-sec');
    dom.clearHits = document.getElementById('clear-hits');
    dom.clearBest = document.getElementById('clear-best');
    dom.nextCard = null;
    dom.optsBtn = document.getElementById('btn-options');
    dom.optBack = document.getElementById('btn-options-back');
    dom.optList = document.getElementById('opt-list');
    dom.audioList = document.getElementById('audio-list');
    dom.optsTitle = document.getElementById('opts-title');
    dom.assistTitle = document.getElementById('assist-title');
    dom.titlePanel = document.getElementById('title-panel');
    dom.pausePanel = document.getElementById('pause-panel');
    dom.appName = document.getElementById('app-name');
    dom.appSub = document.getElementById('app-sub');
    dom.pauseTitle = document.getElementById('pause-title');
    dom.clearTitle = document.getElementById('clear-title');
    dom.clearLevel = document.getElementById('clear-level');
    dom.clearCogsLabel = document.getElementById('clear-cogs-label');
    dom.clearRibbonsLabel = document.getElementById('clear-ribbons-label');
    dom.clearCogsNum = document.getElementById('clear-cogs-num');
    dom.clearCogsTotal = document.getElementById('clear-cogs-total');
    dom.clearRibbonsNum = document.getElementById('clear-ribbons-num');
    dom.clearRibbonsTotal = document.getElementById('clear-ribbons-total');
    dom.clearBar = document.getElementById('clear-bar');
    dom.goldReel = document.getElementById('gold-reel');
    dom.clearSlots = [document.getElementById('slot-0'), document.getElementById('slot-1'), document.getElementById('slot-2')];
    dom.rotate = document.getElementById('rotate-prompt');
    dom.ready = true;
    ART.ready.then(applyTouchArt);
    dom.captionText = null; dom.captionUntil = 0;

    applyStaticText();
    applyTouchLayout();
    bindTouch();
    bindKeys();
    // Title, main menu, level select, how to play.
    dom.btnStart.addEventListener('click', function () { unlockAudio(); tap(); goUi('menu'); });
    dom.btnPlay.addEventListener('click', function () {
      tap();
      var id = firstPlayLevel();
      if (id) beginRun(id); else goUi('levels');
    });
    dom.btnLevelsMenu.addEventListener('click', function () { tap(); goUi('levels'); });
    dom.btnHelp.addEventListener('click', function () { tap(); goUi('help'); });
    dom.btnLevelsBack.addEventListener('click', function () { tap('menu-back'); goUi('menu'); });
    dom.btnHelpBack.addEventListener('click', function () { tap('menu-back'); goUi('menu'); });
    dom.levelsList.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== dom.levelsList && !(t.getAttribute && t.getAttribute('data-level'))) t = t.parentNode;
      if (!t || t === dom.levelsList || t.disabled) return;
      var id = parseInt(t.getAttribute('data-level'), 10);
      if (!isPlayable(id)) return;
      tap();
      beginRun(id);
    });
    // Pause.
    dom.btnResume.addEventListener('click', function () { if (S && S.screen === 'pause') screenPauseToggle(); });
    dom.btnRestart.addEventListener('click', function () {
      if (!S) return;
      ev('restart', { reason: 'menu' });
      buildRun(S.L.id, lastOpts);
      showScreen();
    });
    // The level card: Next level, Continue (no next level: back to the main menu), Level select, Retry.
    dom.btnNext.addEventListener('click', function () {
      if (!S || !S.result || !S.result.nextLevel) return;
      tap(); beginRun(S.result.nextLevel);
    });
    dom.btnContinue.addEventListener('click', function () { if (S) { tap(); leaveRun('menu'); } });
    dom.btnLevels.addEventListener('click', function () { if (S) { tap(); leaveRun('levels'); } });
    dom.btnRetry.addEventListener('click', function () { if (S) { tap(); beginRun(S.L.id); } });
    dom.optsBtn.addEventListener('click', openOptions);
    dom.optBack.addEventListener('click', closeOptions);
    [dom.audioList, dom.optList].forEach(function (list) {
      list.addEventListener('click', function (e) {
        var t = e.target;
        while (t && t !== list && !t.getAttribute('data-opt')) t = t.parentNode;
        if (t && t.getAttribute && t.getAttribute('data-opt')) cycleOption(t.getAttribute('data-opt'));
      });
    });

    // The real save, and the URL parameters (SPEC, Save). ?reset=1 clears the save; ?unlock=all opens every built
    // level for this visit only; ?level=N goes straight into level N when it is built and open, otherwise the
    // title shows as usual.
    var qp = new URLSearchParams(location.search);
    SV = BB_SAVE.open(true);
    if (qp.get('reset') === '1') {
      SV.reset();
      // So a reload does not clear the save a second time. Not every file:// page may rewrite its URL.
      try { qp.delete('reset'); var qs = qp.toString(); history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) { /* ignore */ }
    }
    urlUnlockAll = qp.get('unlock') === 'all';
    unlockAll = urlUnlockAll;
    if (applySavedOptions(SV.data.options)) optsFromSave = true;
    applyVolumes();
    preloadAudio();

    resize();
    window.addEventListener('resize', function () { resize(); });
    dom.touch.classList.toggle('lefty', !!O.leftHanded);
    var rawLevel = qp.get('level');
    var wantLevel = /^\d{1,2}$/.test(rawLevel || '') ? parseInt(rawLevel, 10) : 0;
    if (wantLevel >= 1 && isPlayable(wantLevel)) { gate.waitTap = true; beginRun(wantLevel); }
    else showScreen();
    gate.booted = true;
    window.BB_BOOTED = true;
    if (!window.BB_LOADFAIL) el('load-panel').hidden = true;
    // The sounds have no per-file event, so the gate looks.
    gate.since = performance.now();
    gate.poll = setInterval(gateCheck, 100);
    el('load-track').hidden = false;
    gateCheck();
    lastNow = performance.now();
    function frame(now) {
      var dtReal = Math.min(MAX_FRAME_S, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      if (gate.up) { /* held until the loading screen is gone */ }
      else if (live && S && S.screen === 'play') { acc += dtReal * FPS * O.gameSpeed; runAccumulator(); }
      // A paused run still steps once per frame, so P or Esc (read in mergeInputs) can end the pause.
      else if (live && S && S.screen === 'pause') step();
      else if (live && S && S.screen === 'clear') view.clearF += dtReal * FPS;   // only the results card's dance keeps time
      try { menuPadTick(now); } catch (e) { console.error(e); }
      try { renderFrame(); } catch (e) { console.error(e); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  window.BB = api;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
