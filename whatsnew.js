window.BB_BUILD = {"sha": "612258f", "when": "Dec 18 13:09 UTC", "changes": [{"sha": "612258f", "when": "Dec 18 13:05", "subject": "V1 controls and tests: four verbs test, touch layer test, scale assertions, fullscreen.js touchend guard, SPEC updated"}, {"sha": "8ac47cd", "when": "Dec 18 12:49", "subject": "V1 engine: height-locked view (pair 23 percent of screen), floor at 15 percent, floating stick and four discs, v3 tuning block, help text in 7 languages"}, {"sha": "29e9bb2", "when": "Dec 18 12:43", "subject": "Tests: scale the Hush bot and rescoop probes to the 120 Hz step"}, {"sha": "6686fd1", "when": "Dec 18 12:40", "subject": "Physics at a fixed 120 Hz: routes upsample on replay, tests count steps from tuning"}, {"sha": "a7b0ba9", "when": "Dec 18 12:30", "subject": "Engine: count *Frames figures as 60 Hz reference frames, scaled by the live physics rate (neutral at 60 Hz)"}, {"sha": "9b4a31f", "when": "Dec 15 11:20", "subject": "docs: add the Dec 15 design v3 pack and a what's next note"}, {"sha": "f4de8d5", "when": "Dec 15 08:57", "subject": "Web playtest: full screen button (and F key) and zoom lock for pinch and double-tap"}, {"sha": "f03af75", "when": "Dec 15 08:55", "subject": "Move Pause beside Swap so the Throw column never meets it on a short viewport"}, {"sha": "697ed50", "when": "Dec 15 08:48", "subject": "Hold the touch cluster out of the chase-frame lane; prove the Schmitt reset"}, {"sha": "23f20f3", "when": "Dec 15 08:40", "subject": "Auto-publish the browser build on every push, with a build badge and what's new list"}, {"sha": "ed7571d", "when": "Dec 15 08:01", "subject": "Fix four verifier findings on the manual movement rework"}, {"sha": "973be51", "when": "Dec 15 07:32", "subject": "Movement: tests 50 to 57, test migration, SPEC and BROWSER-TO-SWIFT section 12"}, {"sha": "cbd83cd", "when": "Dec 15 07:17", "subject": "Engine: manual movement replaces auto-run (checkpoint)"}, {"sha": "5580086", "when": "Dec 15 06:06", "subject": "Design change: manual movement, not an auto-runner (docs and tuning only)"}, {"sha": "598af85", "when": "Dec 15 05:25", "subject": "Docs: fix two stale counts after test 49 (BROWSER-TO-SWIFT 33 to 49, SPEC 49 step count)"}, {"sha": "0429f9b", "when": "Dec 15 05:23", "subject": "Web playtest: Special then Swap is a plain Swap, not a Purr Dash chord (test 49)"}, {"sha": "2a2b3a8", "when": "Dec 15 05:02", "subject": "Docs: reword the Purr feedback gaps to match the sources"}, {"sha": "6a46a4e", "when": "Dec 15 05:00", "subject": "Web playtest: fix five verifier findings on Headbutt and Purr, add a level 99 route and tests 47, 48"}, {"sha": "f0dcbd1", "when": "Dec 15 04:25", "subject": "Web playtest: clamp a running lunge when the Purr Dash starts, widen the Level 1 pit test"}, {"sha": "7cd776d", "when": "Dec 15 04:18", "subject": "Web playtest: Headbutt repeat gap, floor pounces no longer fill Purr, Level 1 without Headbutt and Purr"}, {"sha": "3d2df52", "when": "Dec 15 03:25", "subject": "Web playtest: one air Headbutt per airtime (headbutt.perAirtime), found by a chaining probe"}, {"sha": "2e77a94", "when": "Dec 15 03:20", "subject": "Web playtest: Headbutt (Button leading) and Purr meter with Purr Dash, tests 33 to 42"}, {"sha": "4d94052", "when": "Dec 14 21:44", "subject": "Web playtest: Enter on the title with no button focused opens the menu only, not Play"}, {"sha": "7daffc1", "when": "Dec 14 21:20", "subject": "Docs: correct the new-best rule, translation note and known gaps"}, {"sha": "cf98bc7", "when": "Dec 14 21:12", "subject": "Web playtest: tests 22 to 32 for the multi-level shell, SPEC and porting log"}]};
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
