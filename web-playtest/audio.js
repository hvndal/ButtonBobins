/*
 * Web Audio layer (SPEC, Audio). Sound only: the sim never reads anything here, and game.js records the sfx event before it
 * calls play(). It fails open: a sound with no decoded buffer (no AudioContext, fetch refused, decode error, timeout, context
 * not running) plays on a pooled Audio element instead.
 */
(function () {
  'use strict';
  var TA = window.BB_TUNING.audio;
  var AC = window.AudioContext || window.webkitAudioContext;
  // fetch from file:// is refused with a console error, so it is not tried there. Every other refusal is caught when it happens.
  var LOCAL = location.protocol === 'file:';
  var ctx = null, sfxGain = null, musicGain = null;
  var vol = { music: TA.music[2], sfx: TA.sfx[2] };
  var buffers = {}, pools = {}, waiting = [];   // waiting: elements still to be played once inside a gesture
  var musicEl = null, routed = false, fetched = false;
  var held = false;   // an auto-paused run: the context stays suspended until the run resumes
  var jingleSrc = null, resumeAt = -1e9, jitterN = 0, started = 0;
  // The preload counter the loading screen reads. reachable: a fetch has worked, so a miss is worth a retry.
  var load = { total: 0, done: 0, failed: 0, reachable: false, ready: null };
  var missed = [], RETRIES = window.BB_TUNING.loading.retries;

  function noop() {}
  function url(name) { return 'assets/' + name + '.mp3'; }
  function quiet(p) { if (p && p.catch) p.catch(noop); }

  function connect() {
    if (ctx) return;
    try {
      ctx = new AC();
      sfxGain = ctx.createGain(); sfxGain.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.connect(ctx.destination);
      ctx.onstatechange = route;
      setLevels(vol.music, vol.sfx);
    } catch (e) { ctx = null; }
  }

  // The music element goes through musicGain (iOS ignores element.volume). Only once the context runs and a fetch has worked:
  // an element from an opaque or refused origin would be silent there, and it can never be taken out again.
  function route() {
    if (routed || !musicEl || !ctx || ctx.state !== 'running' || !fetched || window.origin === 'null') return;
    try { ctx.createMediaElementSource(musicEl).connect(musicGain); routed = true; } catch (e) { return; }
    applyMusic();
  }

  function applyMusic() {
    if (!musicEl) return;
    try { musicEl.volume = routed ? 1 : vol.music; } catch (e) { /* ignore */ }
    musicEl.muted = !routed && vol.music === 0;
  }

  function setLevels(music, sfx) {
    vol.music = music; vol.sfx = sfx;
    if (musicGain) musicGain.gain.value = music;
    if (sfxGain) sfxGain.gain.value = sfx;
    applyMusic();
  }

  function pool(name, voices) {
    var p = pools[name];
    if (p) return p;
    p = pools[name] = { list: [], next: 0 };
    for (var i = 0; i < voices; i++) {
      var a;
      try { a = new Audio(); a.preload = 'auto'; a.src = url(name); } catch (e) { break; }
      a.gen = 0;
      p.list.push(a); waiting.push(a);
    }
    return p;
  }

  // Plays and pauses each new element inside a user gesture, so iOS lets it play later from the game loop.
  function prime() {
    var list = waiting; waiting = [];
    list.forEach(function (a) {
      var gen = a.gen;
      if (!a.paused) return;   // already sounding, so already allowed
      function after(ok) {
        if (a.gen !== gen) return;   // a real sound has taken the element
        if (ok) { a.pause(); try { a.currentTime = 0; } catch (e) { /* ignore */ } } else waiting.push(a);
        a.muted = false;
      }
      try {
        a.muted = true;
        var p = a.play();
        if (p && p.then) p.then(function () { after(true); }, function () { after(false); }); else after(true);
      } catch (e) { after(false); }
    });
  }

  function gesture(e) {
    if (ctx && !held && ctx.state !== 'running') {
      resumeAt = performance.now();
      try {
        quiet(ctx.resume().then(route));
        var s = ctx.createBufferSource();   // a silent buffer started in the gesture: the old iOS unlock
        s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0);
      } catch (err) { /* ignore */ }
    }
    route();
    // A finger going down is not an activation on iOS; its release is.
    if (!(e.type === 'pointerdown' && e.pointerType !== 'mouse')) prime();
  }
  ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'].forEach(function (t) { window.addEventListener(t, gesture, true); });

  function wake() { if (ctx && !held && ctx.state !== 'running' && !document.hidden) { try { quiet(ctx.resume().then(route)); } catch (e) { /* ignore */ } } }
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('pageshow', wake);

  function hold(on) {
    held = on;
    if (!on) wake(); else if (ctx) { resumeAt = -1e9; try { quiet(ctx.suspend()); } catch (e) { /* ignore */ } }
  }

  // Running, or asked to resume a moment ago inside a gesture (the source then starts as the context does).
  function usable() { return !!ctx && (ctx.state === 'running' || performance.now() - resumeAt < TA.resumeGraceMs); }

  function source(name, out, rate) {
    var s = ctx.createBufferSource();
    s.buffer = buffers[name];
    s.playbackRate.value = rate;
    s.connect(out);
    s.start(0);
    started++;
    return s;
  }

  // One sound effect. rapid: a sound that repeats fast gets pitch jitter and, on elements, more than one voice.
  function play(name, rapid) {
    if (!vol.sfx) return;
    if (buffers[name] && usable()) {
      // A golden-ratio sequence, not Math.random: nothing random enters the page.
      var rate = rapid ? 1 + TA.pitchJitter * (2 * ((++jitterN * 0.6180339887) % 1) - 1) : 1;
      try { source(name, sfxGain, rate); return; } catch (e) { /* fall back to an element */ }
    }
    var p = pool(name, rapid ? TA.rapidVoices : 1), a = p.list[p.next++ % p.list.length];
    if (!a) return;
    a.gen++;
    try { a.muted = false; a.volume = vol.sfx; a.currentTime = 0; quiet(a.play()); } catch (e) { /* cannot play */ }
  }

  // A one-shot music cue from its buffer. False when it cannot, and the caller uses the music element.
  function jingle(name, onEnded) {
    if (!buffers[name] || !ctx || ctx.state !== 'running') return false;
    try {
      var s = source(name, musicGain, 1);
      s.onended = function () { if (jingleSrc === s) { jingleSrc = null; onEnded(); } };
      jingleSrc = s;
    } catch (e) { return false; }
    return true;
  }
  function stopJingle() {
    var s = jingleSrc;
    jingleSrc = null;
    if (s) { try { s.stop(); } catch (e) { /* ignore */ } }
  }

  // Fetches one file, and decodes it unless it is a streamed loop, retrying with a cache-busting query. Always settles
  // within loadTimeoutS; a late buffer is still kept. rapid null: a music cue, which has no element pool.
  // again: a second round from retry(), already counted in done.
  function fetchOne(name, decode, rapid, again) {
    return new Promise(function (resolve) {
      var done = false, tries = 0;
      function finish(ok) {
        if (done) return;
        done = true; clearTimeout(timer);
        if (ok) window.BB_PROGRESS_AT = performance.now();
        if (decode) {
          if (!again) { load.done++; if (!ok) load.failed++; } else if (ok) load.failed--;
          if (!ok) missed.push({ name: name, rapid: rapid });
        }
        resolve();
      }
      function fail() { if (rapid !== null) pool(name, rapid ? TA.rapidVoices : 1); finish(false); }
      function miss() { if (!done && tries < RETRIES) { tries++; attempt(); } else fail(); }
      function attempt() {
        try {
          fetch(url(name) + (tries || again ? '?retry=' + (again ? 'again' + tries : tries) : '')).then(function (r) {
            if (!r.ok) throw new Error('status ' + r.status);
            return r.arrayBuffer();
          }).then(function (bytes) {
            fetched = true; load.reachable = true;
            if (!decode) return finish(true);
            quiet(ctx.decodeAudioData(bytes, function (b) { buffers[name] = b; finish(true); }, miss));
          }).catch(miss);
        } catch (e) { fail(); }
      }
      // As for the pictures: loadTimeoutS runs from the last file to arrive.
      var asked = performance.now(), timer = setTimeout(late, TA.loadTimeoutS * 1000);
      function late() {
        var left = TA.loadTimeoutS * 1000 - Math.min(performance.now() - (window.BB_PROGRESS_AT || 0), performance.now() - asked);
        if (left > 0) timer = setTimeout(late, left); else fail();
      }
      attempt();
    });
  }
  // One more round for the sfx and jingles that failed. Resolves when they have settled.
  function retry() {
    var list = missed; missed = [];
    return Promise.all(list.map(function (m) { return fetchOne(m.name, true, m.rapid, true); }));
  }

  // sfx: [{name, rapid}], jingles and loops: names. All names are under assets/ without the extension.
  function init(sfx, jingles, loops) {
    if (load.ready) return;
    load.total = sfx.length + jingles.length;   // the loops stream: never waited for, never counted
    if (AC && !LOCAL && window.fetch) connect();
    if (!ctx) {
      sfx.forEach(function (f) { pool(f.name, f.rapid ? TA.rapidVoices : 1); });
      load.done = load.total;
      load.ready = Promise.resolve();
      return;
    }
    // load.ready: the sfx and jingles. The long loops only warm the cache, after them.
    load.ready = Promise.all(sfx.map(function (f) { return fetchOne(f.name, true, f.rapid); })
      .concat(jingles.map(function (n) { return fetchOne(n, true, null); })))
      .then(route);
    load.ready.then(function () { loops.forEach(function (n) { fetchOne(n, false, null); }); });
  }

  window.BB_SND = {
    load: load,
    init: init,
    retry: retry,
    play: play,
    hold: hold,
    jingle: jingle,
    stopJingle: stopJingle,
    music: function (el) { musicEl = el; applyMusic(); route(); },
    levels: setLevels,
    info: function () {
      return { context: ctx ? ctx.state : null, buffers: Object.keys(buffers).length, sources: started, routed: routed,
        musicGain: vol.music, sfxGain: vol.sfx, preload: { total: load.total, done: load.done, failed: load.failed } };
    }
  };
})();
