/* Button & Bobbin browser playtest: level metadata (throwaway, not the shipping game).
 * Plain classic script. HAND-WRITTEN data: one row per level, 1 to 15, in house order.
 * Loads after tuning.js and strings.js, before game.js.
 *
 * This file holds no gameplay logic and no player-facing text. A title is a catalog KEY (level.N,
 * act.N, act.N.label), resolved through BB_t when a screen is drawn.
 *
 * Row fields
 *   id        1 to 15
 *   act       1 to 5 (levels 1-3, 4-6, 7-9, 10-12, 13-15)
 *   titleKey  catalog key of the level title
 *   music     the act's main loop, as a file name without extension in assets/music/ (docs/art-and-audio.md)
 *   boss      true on levels 3, 6, 9, 12 and 15 (the act's last level)
 *   bossMusic the boss cue for those levels (docs/art-and-audio.md M6, M9 to M12), else null
 *   bpm       starting tempo. NOT written here: it is read from tuning.json beat.bpmByLevel (it drives the
 *             teacup swing and the rider's remount on the beat, so it is a gameplay number). One source.
 *   lengthKL  level length in KL once the level is built, else null. Must equal the level file's own length
 *             (a test checks it).
 *   built     true once the level file exists and registers window.BB_LEVELS[id]. A row marked built whose
 *             level file is missing is treated as not built, so a stub can never open a dead door.
 *
 * Shared music (not per level): clear jingle J1, retry jingle J2, the Hush ambience M7.
 *
 * Only four music files are converted to MP3 so far (act-i-kitchen-foxtrot and the three shared cues).
 * The other names below are the files tools/convert_audio.sh must produce when those levels are built.
 * Act V has no loop of its own in the docs; the Count Cobweb's Tango stands in for levels 13 and 14.
 */
(function () {
  'use strict';

  var TU = window.BB_TUNING;
  var BPM = TU.beat.bpmByLevel;

  var ACT_LOOP = {
    1: 'act-i-kitchen-foxtrot',
    2: 'act-ii-sewing-room-rag',
    3: 'act-iii-waterworks-jug-band',
    4: 'act-iv-parlour-stride',
    5: 'act-v-count-cobwebs-tango'
  };
  var BOSS_CUE = {
    3: 'boss-ol-crackle',
    6: 'boss-snip-and-snap',
    9: 'boss-the-mangle',
    12: 'boss-maestro-vox',
    15: 'act-v-count-cobwebs-tango'
  };
  // Levels with a file today. Flip a flag when the level file lands and registers its id.
  var BUILT = { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 9: true, 10: true, 11: true, 12: true, 13: true, 14: true, 15: true };
  var LENGTH_KL = { 1: 540, 2: 218, 3: 340, 4: 560, 5: 240, 6: 360, 7: 560, 8: 250, 9: 360, 10: 560, 11: 260, 12: 360, 13: 560, 14: 280, 15: 380 };

  var levels = [];
  for (var id = 1; id <= 15; id++) {
    var act = Math.ceil(id / 3);
    levels.push({
      id: id,
      act: act,
      titleKey: 'level.' + id,
      music: ACT_LOOP[act],
      boss: BOSS_CUE[id] !== undefined,
      bossMusic: BOSS_CUE[id] || null,
      bpm: BPM[String(id)],
      lengthKL: LENGTH_KL[id] !== undefined ? LENGTH_KL[id] : null,
      built: !!BUILT[id]
    });
  }

  var acts = [];
  for (var a = 1; a <= 5; a++) acts.push({ id: a, titleKey: 'act.' + a, labelKey: 'act.' + a + '.label' });

  window.BB_LEVEL_META = {
    version: 1,
    shared: { clear: 'level-clear-jingle', retry: 'retry-jingle', hush: 'the-hush-ambient-loop' },
    acts: acts,
    levels: levels
  };
})();
