window.BB_BUILD = {"sha": "48ad21b", "when": "Dec 22 07:17 UTC", "changes": [{"sha": "48ad21b", "when": "Dec 22 07:10", "subject": "Fix touch auto-pounce height, pad jump source and option-off pounce hint"}, {"sha": "90abf67", "when": "Dec 22 06:40", "subject": "Purr aura stays faint until the meter is full (draw only)"}, {"sha": "21beab6", "when": "Dec 22 05:42", "subject": "Old Sack readability: burlap body, inked webs, warm hurt flash, tan puffs (draw only)"}, {"sha": "695e07f", "when": "Dec 21 20:14", "subject": "Enemy bars and dust-bunny readability (draw only)"}, {"sha": "72f7fc6", "when": "Dec 21 20:07", "subject": "Make the Swap legible on the standing pair: leader-coloured scarf tint and a longer chip"}, {"sha": "5b60985", "when": "Dec 21 20:01", "subject": "Declutter touch discs: inert Special recedes, darker ink edge, solid labels, overlap guard"}, {"sha": "663ee74", "when": "Dec 21 19:54", "subject": "Old Sack far silhouette: rim, warmer fill, floor shadow, darker marks, lifted 0.6 KL"}, {"sha": "845f118", "when": "Dec 21 19:48", "subject": "Draw the held gun as an inked pepper mill in Bobbin's paws; ammo as pips for 1.5 s after it changes"}, {"sha": "e57be3d", "when": "Dec 21 19:39", "subject": "Make the seesaw halves and fulcrum readable"}, {"sha": "2d66d45", "when": "Dec 21 17:44", "subject": "Touch auto-pounce: a held jump over coral pounces on the way down"}, {"sha": "65522ae", "when": "Dec 21 17:23", "subject": "Idle pose: standing pair settles into the sitting art, with ear and tail flicks"}, {"sha": "0c18cc0", "when": "Dec 21 17:05", "subject": "Bobbin leading: pair sprite family with a lead halo, no flat composition"}, {"sha": "a6178d0", "when": "Dec 21 15:58", "subject": "Fix touch pounce hint: jump then push the stick down"}, {"sha": "1c9dcb4", "when": "Dec 21 15:10", "subject": "Add the skippable opening, title-card iris and Pocket pick to Level 1"}, {"sha": "c4b2194", "when": "Dec 21 14:34", "subject": "Old Sack: flick-only kill past the 34 s mid-boss floor (flickMult 20/28)"}, {"sha": "22ac410", "when": "Dec 21 14:16", "subject": "Night-light cadence: five lights, every gap 45 to 75 s on the bot clock"}, {"sha": "0cbe6a3", "when": "Dec 21 14:01", "subject": "Lock-rooms into 20 to 30 s: per-room minWaveGapS and more room 1 fodder; route 1 re-recorded"}, {"sha": "8fe3994", "when": "Dec 21 13:51", "subject": "Collision box: 70 percent wide, 85 percent tall hurt box for the pair (design v3 Size)"}, {"sha": "56c3c84", "when": "Dec 21 13:26", "subject": "Global hit-stop table: one freeze function, budget, tests 165 to 169"}, {"sha": "554b376", "when": "Dec 21 12:45", "subject": "Playtest: 8-way aim and aim-lock (design v3 controls)"}, {"sha": "db6412a", "when": "Dec 21 12:27", "subject": "Sneeze Cloud knocks a swooping Moth Usher out of its arc (stun, fall, recover)"}, {"sha": "84e3b7d", "when": "Dec 21 12:20", "subject": "Porcelain friction 0.6 on the teacup rim and swinging cups (design v3 Rule 7)"}, {"sha": "e1e59b7", "when": "Dec 21 12:08", "subject": "Pounce cone: a pounce counts only within 30 degrees of straight down; coral tell shows ok or off"}, {"sha": "3b0a809", "when": "Dec 21 12:01", "subject": "Grant the Pepper Mill when the wake gag ends, not at the pounce"}, {"sha": "890fd0f", "when": "Dec 21 11:48", "subject": "Touch players get the chalk hints"}]};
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
