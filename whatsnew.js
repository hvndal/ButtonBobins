window.BB_BUILD = {"sha": "8f16361", "when": "Jan 02 18:37 UTC", "changes": [{"sha": "4a751ca", "when": "Jan 02 18:33", "subject": "Look: boss bar at the top, painted cards, quiet buttons, drawers and brackets under Level 2's ledges, clear shots, faded menu edges, lettered titles; warnings hold their caption, every string in the catalog"}, {"sha": "671295e", "when": "Jan 02 18:15", "subject": "Bosses stand whole in the picture and clear of the buttons; pause options reach the running level; suds, headbutt and double swap fixed"}, {"sha": "7e9471a", "when": "Jan 02 17:12", "subject": "Merge the Levels 1 to 3 repairs"}, {"sha": "6e0d482", "when": "Jan 02 17:09", "subject": "Movement of Levels 4 to 15: Rise, hover, Tail-Spin, wall slide and kick, mantle, Scramble, ropes, zip lines, carriers, gravity, Brother Toss, Breakaway"}, {"sha": "ff24d17", "when": "Jan 02 16:58", "subject": "Engine: levels read their own file header: exit box, conditions, phases, falls, lights, beat clock, cameras, story cards"}, {"sha": "4f18e52", "when": "Jan 02 16:55", "subject": "Levels 4 to 15: one level file format, the twelve layouts, their words in seven languages"}, {"sha": "21f81e2", "when": "Jan 02 16:46", "subject": "The Hush is drawn smoke, painted health bars, no pink gap at Level 3's start, Old Sack's arena follows the pair on an iPad"}, {"sha": "4950a05", "when": "Jan 02 14:07", "subject": "Merge Level 2: the crossbow is aimed and lands like the mill, the Ladle counts as a boss"}, {"sha": "b77ad00", "when": "Jan 02 14:04", "subject": "Merge the film look and the sprite harmoniser; the film follows the Reduce settings at once"}, {"sha": "901dc6a", "when": "Jan 02 14:03", "subject": "Merge the interface: HUD, touch, cards, menus, typefaces, strings"}, {"sha": "b5e7575", "when": "Jan 02 13:55", "subject": "iOS: the held gun clears both faces, no false slam when Old Sack rips"}, {"sha": "cdb4bb5", "when": "Jan 02 13:36", "subject": "iOS: Bobbin holds and aims the Pepper Mill, real shots, flashes and impacts, Old Sack's new drawings"}, {"sha": "993beaa", "when": "Jan 02 13:31", "subject": "Strings: Level 2 title card and the Ladle's name, all seven languages"}, {"sha": "07c2a4a", "when": "Jan 02 13:22", "subject": "Strings: 26 sound captions that were still English in six languages (drafts, for native review)"}, {"sha": "e8d97cf", "when": "Jan 02 13:18", "subject": "Interface: drawn HUD, touch buttons, cards, opening and menus in the game's typefaces; credits screen; settings count after a pause"}, {"sha": "cd713f0", "when": "Jan 02 13:17", "subject": "Core: the held gun rises to level 2 and 3 with cogs, shots tell where they end"}, {"sha": "4bff960", "when": "Jan 02 13:11", "subject": "Strings: credits, VoiceOver counts, and Pause in Japanese, Korean, Spanish and Portuguese"}, {"sha": "691965a", "when": "Jan 02 13:10", "subject": "Film look: one-pass line boil, paint, warm print, glow, weave and dust; clock and tiles in Core, WebGL preview"}, {"sha": "b068d58", "when": "Jan 02 09:21", "subject": "Playtest: old-cartoon film filter"}, {"sha": "e728998", "when": "Jan 02 08:56", "subject": "Playtest: tidy the Acts II to V art"}, {"sha": "7192447", "when": "Jan 02 08:45", "subject": "Playtest: dress levels 4-15 from the art pack"}, {"sha": "110245e", "when": "Jan 02 08:19", "subject": "Playtest: dress Act I from the art pack"}, {"sha": "5caa2e1", "when": "Jan 02 07:49", "subject": "Playtest: fix the results dance and tidy the new kitten frames"}, {"sha": "242f431", "when": "Jan 02 07:30", "subject": "Playtest: Button and Bobbin frames from the art pack"}, {"sha": "a3a6c21", "when": "Dec 26 15:33", "subject": "Test report and screenshots after merge"}]};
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
