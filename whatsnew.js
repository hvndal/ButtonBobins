window.BB_BUILD = {"sha": "a6fcb5d", "when": "Dec 24 13:07 UTC", "changes": [{"sha": "95c77c2", "when": "Dec 24 13:05", "subject": "Boss arenas: walls slam shut on wake, exit wall drops only when the boss is freed (test 206, suite 195/195)"}, {"sha": "573ee27", "when": "Dec 23 15:02", "subject": "Boss fights: 3 phases + telegraphed per-skin attacks for levels 6/9/12/15; checkpoint-restore fix; suite 194/194"}, {"sha": "60a362f", "when": "Dec 23 14:41", "subject": "Levels 6-15 (first pass, shared template + actboss): whole game playable, suite 193/193"}, {"sha": "3e9a037", "when": "Dec 23 14:05", "subject": "Level 5 Spool Run (first pass) + paintbrush-style sprite probe; suite 192/192"}, {"sha": "ddada1f", "when": "Dec 23 13:45", "subject": "Level 4 Pins and Needles (first pass) + act II-V music; suite 191/191"}, {"sha": "dc33e33", "when": "Dec 23 12:54", "subject": "Gun feel and payoffs: muzzle flash, recoil, knockback nudge, camera shake, landing/pounce dust, footsteps"}, {"sha": "d75ccd0", "when": "Dec 22 18:52", "subject": "Level 1: repaint the background props with depth, variety and landmarks (draw only)"}, {"sha": "3f46062", "when": "Dec 22 18:23", "subject": "Level 1: splashback tiles run to the bottom of the view (draw only)"}, {"sha": "1f52e73", "when": "Dec 22 18:06", "subject": "Level 1: one wall, with shelves that never cross a window (draw only)"}, {"sha": "90a9f48", "when": "Dec 22 17:24", "subject": "Level 1: seesaw is one bright bending spoon (draw only)"}, {"sha": "7111f9b", "when": "Dec 22 17:00", "subject": "Level 1: rebuild the opening as a cutlery drawer (draw only)"}, {"sha": "ed1495e", "when": "Dec 22 15:56", "subject": "Resume no longer skips the opening"}, {"sha": "d704bb8", "when": "Dec 22 15:40", "subject": "Controller navigation on every menu screen (L04)"}, {"sha": "8765348", "when": "Dec 22 15:16", "subject": "Auto-pause on hide or portrait, safe-area insets, short-view disc labels"}, {"sha": "cbd5041", "when": "Dec 22 14:59", "subject": "Loading screen: time out only when nothing arrives, so a slow link is not a failure"}, {"sha": "1976f02", "when": "Dec 22 14:46", "subject": "Loading screen gates the title, with retries and a fail-open retry panel"}, {"sha": "00de2ed", "when": "Dec 22 13:49", "subject": "Web Audio layer: preload, iOS unlock, buffered SFX, Music and Sound Effects options"}, {"sha": "99ebcbb", "when": "Dec 22 12:44", "subject": "Level 1 art fixes: window jambs, flat-rimmed saucers, clipped contact shadows, a post under the sugar bowls and a shadow under the rolling lid (draw only)"}, {"sha": "eaa9eb3", "when": "Dec 22 12:29", "subject": "Perf: build the stamped cup chains from the hook, as before (draw only)"}, {"sha": "1f65190", "when": "Dec 22 12:12", "subject": "Perf: stamp Level 1's static art from offscreen canvases (draw only)"}, {"sha": "5269c86", "when": "Dec 22 11:33", "subject": "Review fixes: tapered aqua tea steam, one baked image per cog and ribbon (draw only)"}, {"sha": "d962aef", "when": "Dec 22 11:15", "subject": "Cog and ribbon pop: gold halo, ink and cream rims, slow bob and glint (draw only)"}, {"sha": "e5f8913", "when": "Dec 22 11:04", "subject": "Level 1 backdrops: a painted place per stretch, wall panels between windows, far Old Sack on fixed shelves (draw only)"}, {"sha": "a5daaed", "when": "Dec 22 10:35", "subject": "Teapot finale art: inked pot and saucer stacks, pour spouts, porcelain lid, hung cups, sugar cubes, matchbox walls (draw only)"}, {"sha": "028e850", "when": "Dec 22 08:04", "subject": "Solid surfaces: plank ledges, seamless counter, porcelain tea pit, contact shadows (draw only)"}]};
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
