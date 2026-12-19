window.BB_BUILD = {"sha": "b62f565", "when": "Dec 19 07:16 UTC", "changes": [{"sha": "b62f565", "when": "Dec 19 07:02", "subject": "V3c SPEC and PROGRESS: Level 1 ribbons, cookie tin, pacing 4:17, Old Sack turn test (suite 79/79)"}, {"sha": "efc86ce", "when": "Dec 19 06:53", "subject": "V3c Old Sack turn test: dune at half health, a bell after 1.2 s on it, gone when he is down (suite 79/79)"}, {"sha": "bf06ab1", "when": "Dec 19 06:50", "subject": "V3c Level 1 ribbons follow design v3: cup rim, cookie tin, spice rack gap; route1 re-recorded (suite 78/78)"}, {"sha": "711cb46", "when": "Dec 19 06:13", "subject": "V3c docs: Level 1 finale SPEC updated for the overhead lid, night-light note and a design question for the owner, PROGRESS entry (suite 75/75)"}, {"sha": "69d0b0b", "when": "Dec 19 06:07", "subject": "V3c lid is an overhead wall only a duck passes: band 2.3 to 3.6 KL on the shoulder, test 85 reworked, route1 re-recorded (suite 75/75)"}, {"sha": "3dc0a5d", "when": "Dec 19 06:03", "subject": "V3c docs: Level 1 finale section and gaps in SPEC, PROGRESS entry (suite 75/75)"}, {"sha": "6ce5538", "when": "Dec 19 06:01", "subject": "V3c Level 1 finale: teacup-only Twist, teapot section with rolling lid and saucer stack, r2 on the saucers, route1 re-recorded (tests 84 to 86, suite 75/75)"}, {"sha": "9750339", "when": "Dec 19 05:59", "subject": "V3c finale numbers: Level 1 pour timing and the lid and saucer numbers move to tuning.json level1 block (PLAYTEST), no behaviour change (suite 72/72)"}, {"sha": "310d038", "when": "Dec 19 05:37", "subject": "V3b docs: Level 3 section and gaps in SPEC, PROGRESS entry, fix SPEC text-source line (suite 72/72)"}, {"sha": "d418023", "when": "Dec 19 05:35", "subject": "V3b tests: Level 3 ribbons, live boss colour and card state (tests 81 to 83, suite 72/72)"}, {"sha": "6da8fad", "when": "Dec 19 05:31", "subject": "V3b tests: route3 clears Level 3 and shows the clear card; test 80 added to the route timeout list (suite 69/69)"}, {"sha": "65b0a2b", "when": "Dec 19 05:29", "subject": "V3b tests: Level 3 Freed floor, reached by real play from the recorded route (suite 68/68)"}, {"sha": "38c8da8", "when": "Dec 19 05:27", "subject": "V3b tests: Level 3 burners light 1, 2, 3 in order, butter cuts the ground rate to 0.2 (suite 67/67)"}, {"sha": "22a9af5", "when": "Dec 19 05:24", "subject": "V3b tests: BB.givePips test hook; Level 3 jam (cube, EX; not flick or Pepper), sneeze once per phase, phase switches at 1,600 and 800 (suite 65/65)"}, {"sha": "976ab9b", "when": "Dec 19 05:10", "subject": "V3b: Level 2 rack plates, forks and tap recoloured warm (grey is only the Hush); colour test for Levels 2 and 3 (suite 62/62)"}, {"sha": "8f08153", "when": "Dec 19 04:57", "subject": "V3b: Level 3 Toast of the Town and Ol' Crackle (3 phases), recorded route, level 3 marked built (suite 61/61)"}, {"sha": "652b0b1", "when": "Dec 18 19:23", "subject": "V3b engine hooks: slick floor, camera lock flag, unlimited ammo, cards with Pocket pick, exit cards, boss sfx captions (suite 61/61)"}, {"sha": "5ad70b6", "when": "Dec 18 19:18", "subject": "V3b: strings (13 keys, seven languages, non-English needs_review) and PLAYTEST numbers for Ol' Crackle in tuning.json"}, {"sha": "2d3f80b", "when": "Dec 18 19:07", "subject": "Level 2: the Ladle and its bridge are brass, not Hush grey (grey is only the Hush); colour test (suite 61/61)"}, {"sha": "b8d360c", "when": "Dec 18 19:03", "subject": "Tests: refresh acceptance report after V3a (60/60)"}, {"sha": "af21614", "when": "Dec 18 19:00", "subject": "V3a docs: SPEC Level 2 section, engine hooks and gaps; PROGRESS entry"}, {"sha": "6b141d1", "when": "Dec 18 18:56", "subject": "V3a tests: seven Level 2 tests (Crossbow damage, pierce and pegs; Ladle stagger once and 1.25x; 50 percent turn and jet that the dash cannot slip; suds 70 pt/s; Freed bridge; recorded-route clear; tile, chalk glyph, splash 1.4x); test-mode BB.giveGun and BB.poke (suite 60/60)"}, {"sha": "e81f2f3", "when": "Dec 18 18:49", "subject": "V3a: Level 2 Sink or Swim and the Ladle mid-boss (Climb, Toothpick Crossbow, rising suds, jet, Freed bridge), recorded route2, bot; Level 2 now built in the level list (suite 53/53)"}, {"sha": "7448b9c", "when": "Dec 18 18:24", "subject": "Strings: nine caption.sfx keys for Level 2 in seven languages; engine: clearMinY for Climb exits, E.bells"}, {"sha": "f2d9ce5", "when": "Dec 18 18:17", "subject": "V3a engine: Climb hooks (checkpoint height, startY, climb camera, vertical ride, launch, hit that ignores the dodge window), Toothpick Crossbow numbers and gun, piercing bolts and pegs hook, Inside the Glass warp hook; Level 1 unchanged"}]};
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
