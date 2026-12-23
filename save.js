/* Button & Bobbin browser playtest: save store (throwaway, not the shipping game).
 * Plain classic script, no DOM, no engine access. It mirrors the future Swift SaveStore
 * (docs/ARCHITECTURE.md, ButtonBobbin/Save/) so the rules port one to one. See docs/BROWSER-TO-SWIFT.md.
 *
 * localStorage key `bb.save.v1`, one JSON object:
 *   { "version": 1,
 *     "levels": { "<n>": { "cleared": bool, "bestCogs": int, "ribbons": ["r1", ...], "bestTimeS": number|null, "hits": int|null } },
 *     "options": { gameSpeed, extraHit, autoAim, pauseHush, outlines, reduceFlashing, reduceShake, captions, leftHanded, music, sfx } }
 *     (An old save may still hold `oneThumb`. The save file keeps unknown keys; game.js reads only its OPT_KEYS and writes only those, so the key is dropped on the next save, see test 57.)
 *   A level row exists only once that level has been cleared. Rows are keyed by the level number as a string.
 *
 * Merge rule on every clear (a replay can never make a record worse):
 *   cleared    sticky: once true it stays true
 *   bestCogs   the larger of old and new
 *   ribbons    the union of ribbon ids ever found (ids are the level file's own, for example "r1")
 *   bestTimeS  the smaller of old and new (sim seconds, 3 decimals)
 *   hits       the smaller of old and new
 *
 * Unlock rule: level 1 is always open; level N opens once level N-1 is cleared. One at a time, in order.
 *
 * Loading never throws. A missing, unparsable or foreign-version save becomes the defaults. A storage that
 * throws (private mode, quota, blocked) falls back to memory for the page's lifetime.
 */
(function () {
  'use strict';

  var KEY = 'bb.save.v1';
  var VERSION = 1;

  function levelCount() {
    var m = window.BB_LEVEL_META;
    return (m && m.levels && m.levels.length) || 15;
  }

  // seen: one-off story beats the player has watched ({opening: bool}); it lives in the same object, no version bump, so an old save without it loads as not seen.
  function defaults() { return { version: VERSION, levels: {}, options: {}, seen: { opening: false } }; }

  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function cleanCount(v) { return (typeof v === 'number' && isFinite(v) && v >= 0) ? Math.floor(v) : 0; }
  function cleanCountOrNull(v) { return (typeof v === 'number' && isFinite(v) && v >= 0) ? Math.floor(v) : null; }
  function cleanTime(v) { return (typeof v === 'number' && isFinite(v) && v > 0) ? Math.round(v * 1000) / 1000 : null; }
  function cleanIds(v) {
    var out = [];
    if (!Array.isArray(v)) return out;
    for (var i = 0; i < v.length; i++) {
      if (typeof v[i] === 'string' && v[i] && out.indexOf(v[i]) < 0) out.push(v[i]);
    }
    return out.sort();
  }

  function cleanRow(r) {
    if (!isObj(r)) return null;
    return {
      cleared: r.cleared === true,
      bestCogs: cleanCount(r.bestCogs),
      ribbons: cleanIds(r.ribbons),
      bestTimeS: cleanTime(r.bestTimeS),
      hits: cleanCountOrNull(r.hits)
    };
  }

  // Options keep only booleans and numbers. The engine decides which keys and values it accepts.
  function cleanOptions(o) {
    var out = {};
    if (!isObj(o)) return out;
    for (var k in o) {
      if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
      if (typeof o[k] === 'boolean' || (typeof o[k] === 'number' && isFinite(o[k]))) out[k] = o[k];
    }
    return out;
  }

  function sanitize(raw) {
    var d = defaults();
    if (!isObj(raw) || raw.version !== VERSION) return d;
    if (isObj(raw.levels)) {
      var n = levelCount();
      for (var i = 1; i <= n; i++) {
        var row = cleanRow(raw.levels[String(i)]);
        if (row) d.levels[String(i)] = row;
      }
    }
    d.options = cleanOptions(raw.options);
    d.seen = { opening: isObj(raw.seen) && raw.seen.opening === true };
    return d;
  }

  function parse(text) {
    if (typeof text !== 'string' || !text) return defaults();
    try { return sanitize(JSON.parse(text)); } catch (e) { return defaults(); }
  }

  function copy(save) { return JSON.parse(JSON.stringify(save)); }

  function row(save, n) { return save.levels[String(n)] || null; }

  function isSeen(save, what) { return !!(save && isObj(save.seen) && save.seen[what] === true); }
  function markSeen(save, what) { if (!isObj(save.seen)) save.seen = { opening: false }; if (what === 'opening') save.seen.opening = true; }

  function isCleared(save, n) { var r = row(save, n); return !!(r && r.cleared); }

  // Level 1 is open; level N is open once N-1 is cleared. `all` is the ?unlock=all session override.
  function isUnlocked(save, n, all) {
    if (all) return true;
    if (n <= 1) return true;
    return isCleared(save, n - 1);
  }

  // result: { cogs, ribbons: [ids], timeS, hits }. Returns what improved, for the "new best" line.
  function recordClear(save, n, result) {
    var key = String(n);
    var old = save.levels[key] || null;
    var cogs = cleanCount(result.cogs), time = cleanTime(result.timeS), hits = cleanCountOrNull(result.hits);
    var ids = cleanIds(result.ribbons);
    var res = {
      firstClear: !(old && old.cleared),
      newBestCogs: !!old && cogs > old.bestCogs,
      newBestTime: !!old && time !== null && (old.bestTimeS === null || time < old.bestTimeS),
      newRibbons: 0
    };
    var merged = {
      cleared: true,
      bestCogs: Math.max(old ? old.bestCogs : 0, cogs),
      ribbons: cleanIds((old ? old.ribbons : []).concat(ids)),
      bestTimeS: (old && old.bestTimeS !== null) ? (time !== null ? Math.min(old.bestTimeS, time) : old.bestTimeS) : time,
      hits: (old && old.hits !== null) ? (hits !== null ? Math.min(old.hits, hits) : old.hits) : hits
    };
    res.newRibbons = merged.ribbons.length - (old ? old.ribbons.length : 0);
    save.levels[key] = merged;
    return res;
  }

  // ---------- storage ----------
  function storageOk() {
    try {
      var s = window.localStorage;
      if (!s) return false;
      var probe = KEY + '.probe';
      s.setItem(probe, '1'); s.removeItem(probe);
      return true;
    } catch (e) { return false; }
  }

  // open(persistent): a store whose data lives in `data`. Persistent stores read and write localStorage;
  // the others (test mode) never touch it. `persistent` reports what was really obtained.
  function open(persistent) {
    var useStorage = !!persistent && storageOk();
    var st = { persistent: useStorage, data: defaults(), failed: !!persistent && !useStorage };
    if (useStorage) {
      try { st.data = parse(window.localStorage.getItem(KEY)); } catch (e) { st.data = defaults(); st.failed = true; }
    }
    st.commit = function () {
      if (!st.persistent) return true;
      try { window.localStorage.setItem(KEY, JSON.stringify(st.data)); return true; } catch (e) { st.failed = true; return false; }
    };
    st.reset = function () {
      st.data = defaults();
      if (st.persistent) { try { window.localStorage.removeItem(KEY); } catch (e) { st.failed = true; } }
      return st.data;
    };
    return st;
  }

  window.BB_SAVE = {
    KEY: KEY, VERSION: VERSION,
    defaults: defaults, sanitize: sanitize, parse: parse, copy: copy,
    row: row, isSeen: isSeen, markSeen: markSeen, isCleared: isCleared, isUnlocked: isUnlocked, recordClear: recordClear, open: open
  };
})();
