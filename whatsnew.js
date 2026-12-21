window.BB_BUILD = {"sha": "a6178d0", "when": "Dec 21 16:04 UTC", "changes": [{"sha": "a6178d0", "when": "Dec 21 15:58", "subject": "Fix touch pounce hint: jump then push the stick down"}, {"sha": "1c9dcb4", "when": "Dec 21 15:10", "subject": "Add the skippable opening, title-card iris and Pocket pick to Level 1"}, {"sha": "c4b2194", "when": "Dec 21 14:34", "subject": "Old Sack: flick-only kill past the 34 s mid-boss floor (flickMult 20/28)"}, {"sha": "22ac410", "when": "Dec 21 14:16", "subject": "Night-light cadence: five lights, every gap 45 to 75 s on the bot clock"}, {"sha": "0cbe6a3", "when": "Dec 21 14:01", "subject": "Lock-rooms into 20 to 30 s: per-room minWaveGapS and more room 1 fodder; route 1 re-recorded"}, {"sha": "8fe3994", "when": "Dec 21 13:51", "subject": "Collision box: 70 percent wide, 85 percent tall hurt box for the pair (design v3 Size)"}, {"sha": "56c3c84", "when": "Dec 21 13:26", "subject": "Global hit-stop table: one freeze function, budget, tests 165 to 169"}, {"sha": "554b376", "when": "Dec 21 12:45", "subject": "Playtest: 8-way aim and aim-lock (design v3 controls)"}, {"sha": "db6412a", "when": "Dec 21 12:27", "subject": "Sneeze Cloud knocks a swooping Moth Usher out of its arc (stun, fall, recover)"}, {"sha": "84e3b7d", "when": "Dec 21 12:20", "subject": "Porcelain friction 0.6 on the teacup rim and swinging cups (design v3 Rule 7)"}, {"sha": "e1e59b7", "when": "Dec 21 12:08", "subject": "Pounce cone: a pounce counts only within 30 degrees of straight down; coral tell shows ok or off"}, {"sha": "3b0a809", "when": "Dec 21 12:01", "subject": "Grant the Pepper Mill when the wake gag ends, not at the pounce"}, {"sha": "890fd0f", "when": "Dec 21 11:48", "subject": "Touch players get the chalk hints"}, {"sha": "66a50d1", "when": "Dec 21 11:36", "subject": "Pepper Mill toss drawn as an inked hourglass mill"}, {"sha": "6d646ac", "when": "Dec 21 11:28", "subject": "L-silhouettes: warm, outlined dresser silhouettes in the scale moment"}, {"sha": "6dce671", "when": "Dec 21 11:22", "subject": "Sprite life: squash, breath, blink, scarf tail, flip, who-leads (render only)"}, {"sha": "fa9a12f", "when": "Dec 21 09:54", "subject": "Level 1: enemy art, startle, Reduce flashing, hints and sound captions, tests, SPEC"}, {"sha": "db21600", "when": "Dec 21 09:07", "subject": "Level 1 render pass: shaker wake gag, coral stitches, seesaw wobble, cutlery drawer"}, {"sha": "4b07fed", "when": "Dec 21 08:46", "subject": "Level 1: Old Sack finished (visible arena, slump, weak-gun path, soft dune, Freed card and sneeze)"}, {"sha": "c758cd9", "when": "Dec 21 08:12", "subject": "Level 1: two lock-rooms, the heavy Dust Bunny and the enemy mix"}, {"sha": "92e8848", "when": "Dec 21 07:28", "subject": "Level 1: scale moment, the whole dresser (2 s pause, camera pull-back)"}, {"sha": "0370d75", "when": "Dec 21 06:16", "subject": "Level 1: swinging cups over the tea pit, r1 atop the highest, eased cup tip"}, {"sha": "40ca418", "when": "Dec 21 05:51", "subject": "Level 1: cold tea pit, sugar-cube raft and the sugar surface verb"}, {"sha": "1527272", "when": "Dec 21 05:00", "subject": "Ducking halves the hit box; duck again sets a carried cube down"}, {"sha": "cc341ae", "when": "Dec 20 12:39", "subject": "V3d Test 99 covers Extra hit on and off: no assist locks the spice-rack ribbon (suite 88/88)"}]};
(function () {
  var B = window.BB_BUILD;
  if (!B) return;
  var box = document.createElement('div');
  box.id = 'bb-build-badge';
  box.setAttribute('data-testid', 'build-badge');
  box.style.cssText = 'position:fixed;left:50%;bottom:2px;transform:translateX(-50%);z-index:99999;' +
    'font:10px/1.2 system-ui,sans-serif;color:#1c1a2b;background:rgba(255,248,225,.82);' +
    'border:1px solid #1c1a2b;border-radius:8px;padding:2px 8px;opacity:.75;cursor:pointer;' +
    'max-width:92vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  box.textContent = 'build ' + B.sha + ' · ' + B.when + ' · what’s new';
  var panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99999;' +
    'font:12px/1.35 system-ui,sans-serif;color:#1c1a2b;background:#fff8e1;border:2px solid #1c1a2b;' +
    'border-radius:10px;padding:8px 10px;width:min(560px,94vw);max-height:60vh;overflow:auto;display:none;';
  var h = document.createElement('div');
  h.style.cssText = 'font-weight:700;margin-bottom:4px;';
  h.textContent = 'Latest changes (newest first)';
  panel.appendChild(h);
  B.changes.forEach(function (c) {
    var r = document.createElement('div');
    r.style.cssText = 'padding:2px 0;border-top:1px solid rgba(28,26,43,.2);';
    r.textContent = c.when + '  ' + c.sha + '  ' + c.subject;
    panel.appendChild(r);
  });
  box.addEventListener('click', function (e) {
    e.stopPropagation();
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  });
  ['touchstart', 'pointerdown', 'mousedown'].forEach(function (t) {
    box.addEventListener(t, function (e) { e.stopPropagation(); });
    panel.addEventListener(t, function (e) { e.stopPropagation(); });
  });
  document.body.appendChild(box);
  document.body.appendChild(panel);
})();
