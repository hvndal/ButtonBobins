window.BB_BUILD = {"sha": "99ebcbb", "when": "Dec 22 13:10 UTC", "changes": [{"sha": "99ebcbb", "when": "Dec 22 12:44", "subject": "Level 1 art fixes: window jambs, flat-rimmed saucers, clipped contact shadows, a post under the sugar bowls and a shadow under the rolling lid (draw only)"}, {"sha": "eaa9eb3", "when": "Dec 22 12:29", "subject": "Perf: build the stamped cup chains from the hook, as before (draw only)"}, {"sha": "1f65190", "when": "Dec 22 12:12", "subject": "Perf: stamp Level 1's static art from offscreen canvases (draw only)"}, {"sha": "5269c86", "when": "Dec 22 11:33", "subject": "Review fixes: tapered aqua tea steam, one baked image per cog and ribbon (draw only)"}, {"sha": "d962aef", "when": "Dec 22 11:15", "subject": "Cog and ribbon pop: gold halo, ink and cream rims, slow bob and glint (draw only)"}, {"sha": "e5f8913", "when": "Dec 22 11:04", "subject": "Level 1 backdrops: a painted place per stretch, wall panels between windows, far Old Sack on fixed shelves (draw only)"}, {"sha": "a5daaed", "when": "Dec 22 10:35", "subject": "Teapot finale art: inked pot and saucer stacks, pour spouts, porcelain lid, hung cups, sugar cubes, matchbox walls (draw only)"}, {"sha": "028e850", "when": "Dec 22 08:04", "subject": "Solid surfaces: plank ledges, seamless counter, porcelain tea pit, contact shadows (draw only)"}, {"sha": "ebf54c0", "when": "Dec 22 07:28", "subject": "Crop baked counter tiles off sprites; painted teacup and dresser-door gate (draw only)"}, {"sha": "48ad21b", "when": "Dec 22 07:10", "subject": "Fix touch auto-pounce height, pad jump source and option-off pounce hint"}, {"sha": "90abf67", "when": "Dec 22 06:40", "subject": "Purr aura stays faint until the meter is full (draw only)"}, {"sha": "21beab6", "when": "Dec 22 05:42", "subject": "Old Sack readability: burlap body, inked webs, warm hurt flash, tan puffs (draw only)"}, {"sha": "695e07f", "when": "Dec 21 20:14", "subject": "Enemy bars and dust-bunny readability (draw only)"}, {"sha": "72f7fc6", "when": "Dec 21 20:07", "subject": "Make the Swap legible on the standing pair: leader-coloured scarf tint and a longer chip"}, {"sha": "5b60985", "when": "Dec 21 20:01", "subject": "Declutter touch discs: inert Special recedes, darker ink edge, solid labels, overlap guard"}, {"sha": "663ee74", "when": "Dec 21 19:54", "subject": "Old Sack far silhouette: rim, warmer fill, floor shadow, darker marks, lifted 0.6 KL"}, {"sha": "845f118", "when": "Dec 21 19:48", "subject": "Draw the held gun as an inked pepper mill in Bobbin's paws; ammo as pips for 1.5 s after it changes"}, {"sha": "e57be3d", "when": "Dec 21 19:39", "subject": "Make the seesaw halves and fulcrum readable"}, {"sha": "2d66d45", "when": "Dec 21 17:44", "subject": "Touch auto-pounce: a held jump over coral pounces on the way down"}, {"sha": "65522ae", "when": "Dec 21 17:23", "subject": "Idle pose: standing pair settles into the sitting art, with ear and tail flicks"}, {"sha": "0c18cc0", "when": "Dec 21 17:05", "subject": "Bobbin leading: pair sprite family with a lead halo, no flat composition"}, {"sha": "a6178d0", "when": "Dec 21 15:58", "subject": "Fix touch pounce hint: jump then push the stick down"}, {"sha": "1c9dcb4", "when": "Dec 21 15:10", "subject": "Add the skippable opening, title-card iris and Pocket pick to Level 1"}, {"sha": "c4b2194", "when": "Dec 21 14:34", "subject": "Old Sack: flick-only kill past the 34 s mid-boss floor (flickMult 20/28)"}, {"sha": "22ac410", "when": "Dec 21 14:16", "subject": "Night-light cadence: five lights, every gap 45 to 75 s on the bot clock"}]};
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
