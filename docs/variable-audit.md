# Variable audit

The game is broken into 17 parts and 170 variables. A separate reviewer checked each part against industry benchmarks, through the eyes of the people who would build it: sound engineer, product designer, game developer, art director, narrative designer, UX researcher and others. Every variable marked Below has a concrete fix and says where it goes. The loop at the end keeps the checks running as the game is built.

**How to read each table.** Our design now is what the design tab says today. Industry benchmark is the bar, with reference games, and "typical" marks a common range rather than a published rule. Check is Meets or Below. Improvement and where is the fix and the section or level it changes.

## Shared spec the reviewers agreed on

Several reviewers reached the same numbers from different directions. Where they differed, this is the decision that every table below now follows.

| Spec | Decision | Why |
| --- | --- | --- |
| Platform | iPhone and iPad first, landscape, touch controls, controllers as a bonus | The game is for iOS; part 18 overrides any PC, Steam or gamepad assumption |
| Unit | 1 kitten-length (KL) = 64 px at 1080 px screen height | One unit for movement, jumps, camera and level gaps |
| Speeds | Walk 2.5 and run 5 KL/s, run being the top speed; no sprint, no trot (superseded: trot 3.5, run 5, sprint 6.5, sprint 1.3x base) | Manual movement: the old base run is now the top speed, so every gap budget in parts 03 and 08 still holds |
| Hazard warning | Triggered by time to contact, 1.5 s at every speed | The warning stays true at the fastest speed (run 5, Purr Dash 8) (superseded: at sprint) |
| Kitten size | Stacked pair at 8% of screen height, never under 4% | Character reviewer wanted 10% for appeal, camera reviewer 6% for look-ahead |
| Jump | 3.5 KL high, apex at 0.4 s, fall gravity 1.6x, cut 0.45, one Flutter per jump | Gives level builders a gap budget |
| One clock | Music, Old Tock's tick, hazards and world bob run on one audio beat clock per level, with an offset calibration screen | Three reviewers flagged drift |
| Brother Toss | First used in Level 11, comes back at the Level 14 reunion | Two levels of practice before the final boss needs it |
| Bobbin's colour | Saturated periwinkle, not blue-grey | Grey is kept for the Hush only |
| Price and length | Free with Act I, one 6.99 USD unlock for Acts II to V; a 70-minute first run suits mobile | Typical iOS premium range; free to try lowers the barrier, and Steam's refund window no longer applies |

## Manual movement spec (supersedes auto-run)

Owner decision: the game is not an auto-runner. The player steers the brothers like Cuphead: walk and run left and right, stop, turn around, with tight and readable controls, and boss fights as set pieces. This block gives the new numbers. Parts 07, 08 and 10 are rewritten to match, with the old auto-run values noted as superseded in the same cell. The numbers marked proposal are not from the original audit, have not been played, and live in `tuning/tuning.json` under the `manual` sub-objects of `run`, `camera` and `hush` until the engine reads them (docs/BROWSER-TO-SWIFT.md, section 12). It adds no numbered row, so the 170 count stays.

| Spec | Decision | Why |
| --- | --- | --- |
| Speeds and stick | Walk 2.5 and run 5 KL/s. Radial dead zone 0.15; the stick from 0.15 to 0.5 walks, from 0.5 up runs. Keyboard and d-pad always run. The facing is the sign of stick X past the dead zone; with no input you keep the last facing | Top speed equals the old base run, so every gap budget holds. Walk is a proposal: a walking jump is about 1.95 KL with the apex float on, too short for a saucer gap, so a gap reads as run and jump |
| Ground feel | 0 to top speed in 5 frames (0.083 s), top speed to 0 in 3 frames (0.05 s), full reversal in 6 frames (0.1 s). Facing flips on the input frame. No landing lag. A skid pose only if the speed was above 0.8 x top | The 5 frames are audit 07.3 (Celeste); the stop, the turn and the skid threshold are proposals |
| Air | Acceleration and turning at 0.65 x the ground rates (Celeste, inside the audit's 0.5 to 0.7). Letting go of the stick bleeds speed over 0.3 s. The air can stop and reverse, with no floor | A drifting touch thumb must not cut a jump short; the 0.3 s is a proposal |
| Camera lead | 60% of the 30 KL view (18 KL) lies ahead in the facing direction, 12 KL behind. After a new facing is held for 0.2 s the lead mirrors with a 0.6 s pan; standing still keeps the last facing's lead. Marked chases use a 50/50 frame | 0.6 s is audit 10.4; the 0.2 s hold is a proposal. 18 KL at 5 KL/s is 3.6 s of sight, at the Purr Dash's 8 KL/s 2.25 s, both over the 1.5 s warning |
| The Hush | A slow wall: creep 2.0 KL/s, never more than 30 KL behind you, starts 30 KL behind, and a night-light puts it back to 30 KL behind that light. The Purr Dash blows it back 10 KL. Standing still gives 15 s to contact, 6 s of it in frame | A slow wall punishes dawdling gently, everywhere. Creep, leash and the night-light push are proposals |
| Marked chase set pieces | Only there the Hush moves at a fixed pace (4.8 KL/s, a 12 KL start gap, the last 175 KL of Level 1) and the camera holds 50/50. The player still moves freely, including turning back. Speed locks only in later beat-scored set pieces (Levels 10 and 12) | 4.8 is 0.2 KL/s under top speed, so holding run is never caught; fall back to 4.5 if deaths per checkpoint pass 0.5 |
| Risks to measure | A walking thumb (stick under 0.5) is caught by a chase in about 5 s; a walking jump may cause short-gap deaths; a late Jump press near the ground may become a Flutter; Swap on release adds up to 0.3 s when the Purr meter is full | If gap deaths with the stick under 0.5 pass 10%, drop walk or lower the 0.5 step to 0.4 |

**Superseded wording elsewhere.** Parts 03 (teaching order), 09 (target timing in auto-run), 13 (run cycle and the state list), 16 (verbs taught per beat), 17 (missed-item recovery) and the Level 5, Level 10 and Level 12 bullets still say sprint, trot, auto-run or one-thumb. Read manual movement for them: you can walk back for a missed item, you can stop and aim a throw, and the speed locks in Levels 10 and 12 become marked set-piece locks, to be written when those levels are built. Part 11 rows 1 and 2 and part 18 row 1 are tagged in place.

## The 17 parts

### 01 · Story and narrative

*Lenses: narrative designer, game writer, player psychologist.* The premise, the forgivable villain and the wordless method are strong, but the world rules contradict each other, the brothers never change, and the middle acts repeat one beat with flat stakes.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Opening hook | 90 s wordless opener: shrink on the chimes, the theft, the first Hush wisp, then the run starts. | Runners and story platformers hand over control within about 60 s, typical; Inside and Limbo give it almost at once. | Below | Opening sequence: make the tiptoe past the mother cat playable, keep shrink and theft as a 40 s cut, skippable on replay. |
| 2 | World rules and stakes | A stopped clock keeps the house "awake forever", yet the Hush puts objects to sleep. The ending jumps from midnight to six. | Every rule a player can state holds all game; Celeste and Little Nightmares keep one simple law. | Below | The story: no dawn means no rest, objects dance until they drain grey, and the Hush is that exhaustion. Level 15: hands sweep the night in a time-lapse to six. |
| 3 | Brothers' arc | Traits are set (Button brave and first, Bobbin thinks first), but neither changes. | Wordless heroes still change once: Ori, Unravel, Brothers: A Tale of Two Sons. | Below | Levels 1 and 2: Button rushes ahead and never looks back when Bobbin tumbles. Level 14: Button turns back first. Level 15: Bobbin pushes his own thimble up. |
| 4 | Villain motive | The broom motive appears only in the ending; mid-game the Count just watches and retreats. | Motive seeded before the reveal so mercy feels earned, as with Ori's Kuro. | Below | Level 9: a broom in the laundry corner with web on its bristles; the Count flinches from it. Level 13: his old swept webs piled in the rafters. |
| 5 | Wordless language | Steam pictograms, pantomime, title cards, no dialogue boxes. | Inside, Little Nightmares and Journey tell everything without text, using few symbols that repeat. | Meets | How it plays: cap the steam glyph set at about 12 and reuse them; test each glyph on first-time players. |
| 6 | Midpoint turn | Act III teaches that the Hush fears light, a mechanic, not a story turn. Stakes stay level from Act I to IV. | A turn near the halfway mark that raises stakes, typical in three and five act structures. | Below | End of Level 9: Old Tock's chime misses a stroke and his hands lurch to one second to midnight; the Hush rolls thicker through Act IV. |
| 7 | Emotional rhythm | Dress form fear in 5, dollhouse rest in 11, capture in 13, reunion in 14. | One tension peak and one quiet beat per act, typical of Ori and Inside. | Meets | Add short quiet beats: Level 3, the brothers share Crackle's toast in the dumbwaiter; Level 8, they sit by the last pilot light for 15 s. |
| 8 | Friends and finale setup | Freed bosses vanish after their act, then all return at once in Level 15. | A payoff lands best when the setup is refreshed mid-game; one cameo between setup and payoff, typical. | Below | 5 s cameos: Level 4, Crackle's toast rises up the dumbwaiter; Level 9, Snip and Snap trim a sheet; Level 11, the Mangle's ladder; Level 13, Vox heard through the floor. |
| 9 | Co-op at the separation | From the capture in Level 13 to the reunion in Level 14, player 2 has no character. | Co-op games keep both players acting through story beats (It Takes Two, Brothers). | Below | Level 13 twist: player 2 plays Bobbin in the cocoon, wriggling a dewdrop light that marks Button's route. Solo players hear him squeak on the right path. |
| 10 | Collectibles carry story | Ribbons unlock harder Shorts, costumes and the epilogue; no backstory. | Hollow Knight and Celeste tie optional finds to lore and character. | Below | Collectibles and replay: each Short opens with a 20 s silent reel, such as the maid's nightly broom, who built Old Tock, the brothers' mother. |

**Changes to make.**

- **The story, rule of the house:** rewrite the Hush as the drain of a night that never ends, so "awake forever" and "put to sleep" stop contradicting.
- **Opening sequence:** cut to 40 s of film, make the tiptoe playable, allow a skip after first view.
- **Levels 1, 2, 14 and 15:** give Button a flaw (runs ahead alone) and pay it off when he turns back for Bobbin; Bobbin's thimble gag ends with him fixing it himself.
- **Levels 9 and 13:** seed the broom and the swept webs so the ending's mercy is earned, not explained.
- **End of Level 9:** add the midpoint turn, the missed chime and the lurching hands.
- **Levels 4, 9, 11 and 13:** one short cameo per freed friend before Level 15.
- **Co-op, Levels 13 to 14:** give player 2 the cocoon role instead of a blank stretch.
- **Collectibles and replay:** a silent backstory reel at the start of each Short.

**Improvement loop.** Measure: after Level 1, ask players to state the goal in their own words; glyph read rate for every steam picture; opener skip rate on first run; quit rate per level; at Level 15, agreement that the Count deserves his corner; player 2 idle seconds in Levels 13 to 14. Target: 80% state the goal correctly; 80% read each glyph; under 20% skip the opener on first run; 70% agree the Count deserves mercy; player 2 idle under 10 s. Rework when: any target misses in two playtest rounds of 8 or more players, or one level's quit rate is double its neighbours'.

### 02 · Characters and appeal

*Lenses: character designer, art director, player psychologist.* The cast has strong concepts and iconic props, but proportions, on-screen size and expressions are not fixed, and Bobbin's blue-grey fur breaks the rule that grey means the Hush.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Baby-schema proportions | Button "round", Bobbin "small" with "enormous ears"; head size and eye placement not specified. | Kindchenschema: big head, large low-set eyes, short limbs; head to body about 1:1.5 to 1:2 for cute heroes, typical. | Below | Characters: model sheet with the head near half body height, eyes below the head midline, Bobbin's eyes larger than Button's. |
| 2 | Silhouette | Stacked pair: round runner, big-eared rider in a thimble; crooked tail, bell. | Each character reads as a flat black fill at play size (Hollow Knight, Team Fortress 2 practice). | Meets | Art test: fill every pose black, swap and tumble included; keep Bobbin's ears and thimble breaking clear of Button's back. |
| 3 | On-screen size | Kittens are "2 cm tall" and "never the biggest thing"; screen height not specified. | Runner heroes at about 8 to 12% of screen height, typical (Rayman Legends, Bit.Trip Runner). | Below | Visual direction rule 5: lock the stacked pair near 8% of screen height; scale comes from giant props, not a smaller hero. |
| 4 | Colour psychology | Button coral-red, warm and brave. Bobbin blue-grey. Grey is reserved for the Hush. | Hero colours differ in hue and value from every threat colour, checked in greyscale and colour-blind views. | Below | Bobbin: saturated periwinkle with a cream muzzle. Act III: mute background coral toward salmon so Button stays the warmest shape. |
| 5 | Shape language | Round kittens and teapot; long, angular Count; boxy toaster, pointed shears, square Mangle. | Circles read friendly, squares steady, triangles dangerous, a widely taught design rule. | Meets | Bosses: web adds sharp angles while hushed; the freed redraw rounds the corners so friends read soft. |
| 6 | Expression range | Proud idle, landing squash, thimble over the eyes, lid pop and wink, the Count's bow. No expression sheet. | About 8 to 12 key expressions per lead, typical; Cuphead and Celeste react to every hit and win. | Below | Characters: a 10-expression sheet each, carried by ears, tail, thimble and scarf, since faces are tiny at speed. |
| 7 | Attachment and empathy | Rider tumbles and scrambles back; reunion hug; Button runs alone after the capture. | Small repeated acts of care bond players to a companion (Ico's hand-hold, Brothers: A Tale of Two Sons). | Meets | How it plays: Bobbin reaches out on a tumble and Button glances back; at night-lights Bobbin straightens Button's neckerchief. |
| 8 | Villain appeal | Opera cape, cork hat, dew monocle, a polite bow, a sympathetic motive. | Theatrical, charming villains (Cuphead's Devil, Hades) plus a spider-safe option like Grounded's arachnophobia mode. | Meets | Count: two big front eyes, gloved feet, a round fuzzy body. Assist options: a spider-safe mode with fewer, softer legs. |
| 9 | Mentor originality | Mrs. Brewster is a "direct nod" to the inspiration video: red teapot, teal lid, rubber-hose limbs, grin. | A supporting star in original IP should be clearly its own; change several defining traits from any reference. | Below | Mrs. Brewster: change at least two signature traits, such as a chipped spout, a tea-cosy shawl, a new lid shape or her own colour split. |
| 10 | Merch-ability | Bell neckerchief, thimble helmet, crooked tail, steam glyphs, five freed bosses. | Plush-ready forms: few flat colours, one signature prop, a simple face (Hollow Knight's mask, Cuphead's straw). | Meets | Cap each lead at 4 flat colours plus ink. Design a pair plush where Bobbin clips onto Button's back. |

**Changes to make.**

- **Characters, Button and Bobbin:** add model sheets with fixed head to body ratio, eye placement and a 10-expression sheet; build both on one shared kitten rig with swappable ears, heads and face layers to keep animation cheap.
- **Characters, Bobbin:** recolour from blue-grey to periwinkle and re-run the greyscale and colour-blind check against Hush grey in all five act palettes.
- **Visual direction, rule 5:** lock the hero at about 8% of screen height in every act; scale cues come from foreground props and sound.
- **Palette by act, Act III:** pull the background coral toward salmon so Button keeps contrast against the walls.
- **Characters, Mrs. Brewster:** redesign at least two signature traits so she is clearly original, not a copy of the source clip.
- **Characters, Count Cobweb, and Assist options:** soften him to two main eyes and gloved feet, and add a spider-safe toggle.
- **Five bosses:** angular silhouettes while webbed, rounded redraws once freed, reusing one body with a swapped face and outline.

**Improvement loop.** Measure: a 5-second test where players point to the heroes in a screenshot from each act; recall of both brothers by name or prop after the first session; 1 to 7 appeal rating per character; greyscale and colour-blind checks on every new palette; use of the spider-safe toggle; which character players name as their favourite. Target: 95% find the heroes within 1 s in every act; 80% recall both brothers; leads average 5.5 or higher; 60% call the Count likeable. Rework when: any act screenshot falls under 90% find rate, a lead averages under 5, or any tester mistakes Bobbin for a Hush object.

### 03 · Level design

*Lenses: level designer, game developer, playtest lead.* Every level follows introduce, develop, twist, finale with a fresh idea, but spacing, reuse, branching and the difficulty curve are left unstated or uneven.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Teaching order | L1 teaches jump, hold-jump, sprint, trot, pounce, throw, ricochet and rider fall in 3 min. Wall-kick and Purr Dash never get a safe intro. | One new verb per safe stretch, practised before tested (Nintendo four-step; Celeste chapter 1 teaches only a few moves). | Below | L1: add a no-fail wall-kick wall in develop; move the ricochet bell to L2; teach Purr Dash by steam picture in L2 develop. |
| 2 | Beat density | Not specified. Scripts list set pieces, not spacing. | Runners typically ask for a decision every 1 to 2 s, with a 3 to 5 s calm gap after a hard cluster (Bit.Trip Runner, Rayman Legends). | Below | Level template: one decision per bar at base speed, one empty rest bar every 8 bars, density cap rising by act. |
| 3 | Mechanic reuse | Thread, light and tempo return. Launchers, spool, bubbles, cut floor, loops, train switches, lightning and tick-steps never return. | Celeste brings each chapter idea back in later combos. Typical: every idea reused at least once. | Below | Spool in L9 drum, bubbles in L13 wind lanes, launchers in L11 springs, tick-steps in L15 phase 2, cut floor in L13 strands. |
| 4 | Length | 3 to 7 min per level, clean sum about 72 min, sold as a 70 min first run. Levels lengthen as they get harder. | Rayman Legends levels typically 2 to 5 min. First runs typically take 2 to 3 times clean time. | Below | Trim L13 and L14 by about 1 min each; restate first run as about 2.5 hours in At a glance. |
| 5 | Checkpoint spacing | Night-lights every 20 to 40 s. Silent on set-piece entries, bosses and solo play. | Super Meat Boy and Celeste: typically 10 to 40 s of play per retry. | Meets | Rule: a night-light at every set-piece entry and every 15 to 20 s in Button-alone play (L13 to L14). |
| 6 | Branching | Only L11 has a true fork. Elsewhere ribbons sit on short side spurs. | Rayman Legends and Bit.Trip Runner run high and low lines in most levels. Typical one or two forks per level. | Below | Each develop step gets a high road (harder, more cogs, opened by sprint or Flutter) and a low road, rejoining before the twist. |
| 7 | Secrets | 3 Lost Ribbons per level on brother or object routes. A miss means replaying the whole level. | Celeste signposts secrets and lets you retry in place. Typical: a miss costs under a minute. | Below | Level select by night-light once reached; ribbons save on pickup; a fluttering ribbon tail shows 1.5 s before each ribbon fork. |
| 8 | Set-piece rhythm | Every level ends on a set piece. L4 and L5 both end in chases. Breathers promised but only the dollhouse is scripted. | Vary types across an act: chase, climb, ride, puzzle, quiet. Typical: no type twice in a row. | Below | L4 finale becomes a climb up the toppling pins; script a 10 to 15 s calm run after every set piece. |
| 9 | Readability at speed | 60% lead camera, 1.5 s warning at base speed only. Sprint, vertical, right-to-left and dark sections not specified. | Bit.Trip Runner shows each hazard well before contact at every speed. Typical: look-ahead scales with speed. | Below | Lead grows with sprint; flips in the L14 reverse; foreground blur never crosses the play band; L13 flash every 2 bars with 1 s afterglow. |
| 10 | Act-to-act curve | Not specified. Act V removes the rider (one-hit play), and Brother Toss arrives one level before the final boss needs it. | Celeste uses a sawtooth: each chapter opens easier than the last finale. Typical: two levels of practice before an exam. | Below | Target deaths per level as a sawtooth; teach Brother Toss in the L11 fort so L12 to L15 practise it. |

**Changes to make.**

- **Level 1:** add a safe wall-kick wall in develop; move the ricochet bell to Level 2 so L1 carries fewer verbs.
- **Level scripts template:** add a density line (decisions per bar, rest bars) and a callback line naming the later level where this idea returns.
- **Levels 9, 11, 13, 15:** add the callbacks listed in row 3, each with its own small twist.
- **Every level, develop step:** add a high road and a low road that rejoin before the twist.
- **Collectibles and replay:** night-light level select, ribbons saved on pickup, fluttering ribbon tail as the tell.
- **Level 4 and Level 14:** L4 finale becomes a climb; L14 is trimmed by cutting the first gear run before the reunion.
- **How it plays (camera):** speed-scaled lead, direction flip for the L14 reverse, foreground blur kept out of the play band.
- **Level 11:** Brother Toss first used to reach the fort flag tower; the L14 reunion becomes its comeback.

**Improvement loop.** Measure: deaths per night-light segment, first-try clear rate of each new idea's introduce step, time per level against clean time, ribbon find rate, quit points, and "didn't see it" deaths. Target: median 1 to 4 deaths per main-path segment rising in a sawtooth by act; 70% clear each introduce step first try; 30 to 60% of ribbons found on a first run; under 5% of testers quit at any one segment. Rework when: a segment's median deaths pass 8, an introduce step fails over 30% first try, any death is tagged unseen, or one level's drop-off passes 5%.

### 04 · Bosses and enemies

*Lenses: combat designer, game developer, animator.* Five themed bosses with a clear red weak point, but most fight in spinning arenas, three end on the same pounce finisher, and each tests its own level more than its act.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Telegraph | Toast and cannon shadows, the Count's bow. No wind-up stated for blade lunges, stomps or tone-arm sweeps. | Cuphead and Hollow Knight: anticipation pose plus sound before every attack, typically 0.4 to 1 s. | Below | Every boss attack gets a held pose and a sound sting two beats before it lands; list them per attack in each boss spec. |
| 2 | Phase structure | Three phases each, about 2 to 2.5 min per fight; final level 7 min. | Cuphead: 3 to 4 phases, typically 1.5 to 3 min per fight. | Meets | Each phase adds one new attack and keeps one old one; never more than three attacks live at once. |
| 3 | Boss tests the act | Crackle skips launchers and the rolling ride; Snip and Snap skip thread and spool; the Mangle skips light; Vox skips beat-landing keys. | Pillar 11 own bar: an exam of the act. Celeste and Cuphead finales recombine earlier tricks. | Below | Crackle launches you from his slots; the shears cut thread lines; the Mangle's steam is Hush you hold back with a match; Vox's floor is piano keys. |
| 4 | Arena variety | Cake stand, copper drum, turntable and clock face are all spinning loops. Only the shears are a forward run. | Cuphead varies ground, vertical and flying fights. Typical: each arena reads differently in one screenshot. | Below | Keep the drum for the Mangle (its act's idea). Crackle becomes a forward counter chase; Vox a vertical climb with records as ledges. |
| 5 | Finisher variety | Crackle, the Mangle and Vox all end with pouncing a lever or crank three times. | Typical: each final blow uses a different verb, so the last hit belongs to that boss. | Below | Crackle: Headbutt the lever. Mangle: keep the pounce. Vox: throw the needle back onto the record on the beat. |
| 6 | Weak point | One red spot on every boss, always the weak point. | Hollow Knight and Cuphead keep one weak-point language. Doc's own pillar 15: never colour alone. | Meets | Add a white ring outline pulsing on the beat and flashing on hit, so the spot reads without red. |
| 7 | Retry flow | Instant restart to the last night-light. Boss checkpoints and intro skips not specified. | Cuphead retries in about 1 to 2 s with no replayed intro. Typical: boss intros play once. | Below | Night-light before each boss and between phases (off for Gold Reel); bows and intros shrink to one beat on retry. |
| 8 | Hit feedback | Crackle's eyes cross per jammed slot. Hit reactions and damage states otherwise not specified. | Typical hit-stop 2 to 6 frames at 60 fps, a flash, recoil, and a visible damage state per phase (Cuphead). | Below | Each hit: 3-frame hit-stop, white flash, brass stab in the score; each phase tears off a strip of web on the body. |
| 9 | Enemy roster | Six common enemies with shared rigs. Acts II and V add none of their own. | Shovel Knight and Rayman: each area adds a signature enemy plus variants. Typical 8 to 12 types for this length. | Below | Add a Pin Hedgehog (Act II, spikes rise on the beat) and a Gear Beetle (Act V, rides tick-steps); add variants by redressing rigs. |
| 10 | Enemy fairness at speed | Moth arcs and cannon shadows read well. Silverfish are fast in the dark; the grey queen slides whole rows; L13 swarms fly in storm darkness. | Doc's own bar: seen and heard 1.5 s before contact. Bit.Trip Runner enemies keep fixed, learnable lanes. | Below | Silverfish glint and skitter before entering light; the queen marks her row a bar ahead; swarms fly set lanes lit by flashes. |

**Changes to make.**

- **Level 3, Ol' Crackle:** phase 1 becomes a forward counter chase with toaster-slot launches; phase 2 jams the slots mid-chase; phase 3 ends with a Headbutt on the lever.
- **Level 6, Snip and Snap:** phase 1 cuts thread lines as well as paper, so Bobbin's tightrope and swaps are tested.
- **Level 9, the Mangle:** phase 2 vents grey Hush steam that you hold back with a lit match while jamming gears.
- **Level 12, Maestro Vox:** a vertical cabinet climb on piano-key ledges that must be landed on the beat; finish by throwing the needle back.
- **Boss specs, all five:** a per-attack table of anticipation pose, sound sting, active frames and recovery, plus night-lights between phases.
- **Level 15, phase 3:** keep the friends, but the player triggers each one with a throw or swap while dodging the grey tide, so the finale stays an exam, not a cutscene.
- **Common enemies table:** add the Act II and Act V enemies and armoured or winged variants of Dust Bunny and Moth on the same rigs.
- **Animation budget:** each boss gets anticipation, attack, recovery, hit and three web-damage states; reuse limbs and faces across phases.

**Improvement loop.** Measure: attempts per boss phase, deaths by attack, deaths by enemy type, "didn't see it" deaths, time to first clear, and whether players used the act's idea to win. Target: median 2 to 6 attempts per normal boss phase; no single attack over 40% of a boss's deaths; final boss cleared within 10 attempts by the median player; zero deaths tagged unseen. Rework when: a phase median passes 8 attempts, one attack causes over 40% of deaths, a tester clears a boss without using the act's idea, or any enemy type causes deaths tagged unseen.

### 05 · Retention psychology

*Lenses: product designer, behavioural psychologist, game designer.* Forgiveness, pacing and the story arc are strong, but the first input comes late, difficulty has no targets, and little pulls a finisher back.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | First 60 seconds | A wordless 90 s opening sequence plays before the first input. | Typical: hands on the controls within 30 s; Celeste and Hollow Knight give control almost at once. | Below | The opening sequence: make the tiptoe past the mother cat playable, trim the rest to 30 s, skippable on replay. |
| 2 | First 10 minutes | Basics in Level 1, swap at about 4:30, Ol' Crackle fought near minutes 11 to 13. | Typical: the core hook inside 5 min, a first boss or big win by 10 to 15 min. | Meets | Level 1 finale: one scripted swap as the Hush hits, so the hook is felt before it is taught in Level 2. |
| 3 | Session length and stopping points | 3 to 7 min levels, each closing on an iris and title card. | Typical: a clean stop every 5 to 10 min, a full act in 15 to 25 min. | Meets | End title card: add a one-frame teaser of the next room so the stop point also sells the next session. |
| 4 | Flow and challenge balance | One new idea per level, breathers after set pieces, assists. No difficulty targets. | Celeste: a sawtooth curve of hard stretches and rests, with death rates planned per chapter. | Below | Level scripts: set target deaths per checkpoint by act. Level 13 solo stretch: checkpoints every 15 to 20 s. |
| 5 | Near-miss and one more try | Instant checkpoint restart, no lives, 1.5 s warnings. Gold Reel needs 200 cogs and no restarts. | Super Meat Boy: sub-second retry and a replay of every death. Bit.Trip Runner: the perfect-run chase. | Below | Restart: respawn with a 1 s run-in on the beat. Title card: "196 of 200 cogs, try again" button that restarts the level. |
| 6 | Reward schedules | Fixed: cogs, colour percent, 3 ribbons. Variable: hidden routes. Unlocks: a Short per 9 ribbons, costumes. | A mix of fixed rewards and unannounced surprises, as in Celeste's strawberries plus hidden cassettes. | Meets | Collectibles: one surprise per act (a gag cartoon cel, a secret friend) that no counter mentions. |
| 7 | Autonomy, competence, relatedness | Route choice only in Level 11. Purr and music layers show skill. Co-op exists, drop-in not stated. | Self-determination theory: real choice, visible mastery, connection. Rayman Legends: drop-in co-op. | Below | Add one route fork in Levels 2, 5, 8 and 14. Co-op: drop in and drop out at any checkpoint. |
| 8 | Curiosity hooks and cliffhangers | The Count watches each act, Bobbin is caught in 13, the house map lights up. | Hollow Knight and Little Nightmares: places glimpsed long before you reach them. | Meets | Each act: show the next room through a crack or window before the player gets there. |
| 9 | Return reasons after finishing | Ribbons, Gold Reels, 5 Shorts, the epilogue, costumes. | Celeste: B-sides, C-sides, golden strawberries, a speedrun timer. | Below | Collectibles and replay: time medals per level, a timer toggle, a post-credits Midnight Mode where the Hush moves faster. |
| 10 | Ethical limits | No lives, assists keep ribbons, no shop. Monetisation not stated. | No loot boxes, daily logins, timed events or paid shortcuts. Celeste Assist Mode without shame. | Meets | At a glance: state no paid currency, no fear-of-missing-out events, no streak penalties. |

**Changes to make.**

- **The opening sequence:** playable from the first tiptoe, 30 s to first jump, full cut skippable after one viewing.
- **Level 1 finale:** a single scripted mid-air swap as the Hush rolls in, then the real lesson in Level 2.
- **Level scripts, all acts:** add target deaths per checkpoint (Act I near zero, rising by act) and mark each sawtooth peak and rest.
- **Level 13:** shorten checkpoint spacing during the solo run, since one hit restarts and the player has just lost half the moves.
- **How it plays, restart and title card:** 1 s beat-synced run-in after respawn; near-miss prompt for Gold Reels; show best clean streak.
- **Levels 2, 5, 8 and 14:** one short route fork each, both branches rejoining before the set piece.
- **Collectibles and replay:** time medals, timer toggle, Midnight Mode, one silent surprise per act.
- **Co-op:** drop-in and drop-out at any checkpoint, no menu trip.

**Improvement loop.** Measure: seconds to first input, share of players who start the next level, median deaths per checkpoint against the act target, where sessions end (title card or mid-level), share who retry within 3 s of a death, share of finishers who open a Short within a week. Target: first input by 30 s, at least 85 percent of playtesters finish Level 3, deaths within 1.5x of target, most sessions ending at title cards, a third of finishers returning for a Short. Rework when: a level loses clearly more players than its neighbours, a checkpoint runs over 2x its death target, or quits cluster right after one spot.

### 06 · Acquisition and market

*Lenses: indie publisher, marketing lead, community manager.* The design owns a sellable image, colour draining and flooding back around two tiny kittens, but store page, trailer, price, platforms and community are not yet planned.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Hook in one sentence and one GIF | The opening line runs about 40 words. No GIF chosen. | Typical: a pitch under 15 words, plus a 3 to 6 s loop that shows the verb and the twist at thumbnail size. | Below | At a glance: "A lost 1930s cartoon where one kitten runs and his brother rides and throws." GIF: mid-air swap, Headbutt, colour flooding back. |
| 2 | Store page and capsule art | Not specified. | Steam capsules must read at small size (462x174). First screenshots are gameplay, not cutscenes. | Below | New Store section: both kittens on a teacup handle, Mrs. Brewster huge behind, grey Hush creeping in from the left, period logo. |
| 3 | Trailer first 5 seconds | Not specified. The game's own opening takes 90 s to reach play. | Typical: real gameplay inside 5 s, logos at the end, since many viewers leave in the first seconds. | Below | Trailer: open on the Level 1 Hush chase, cut to a swap and Crackle's stomp, title card at about 0:20. |
| 4 | Wishlist strategy | Not specified. | Typical: store page live 6 to 12 months before launch, with a wishlist push at reveal, each festival, the demo and the date. | Below | Release plan: page goes live with the first GIF; one beat per act reveal; launch date announced with a Short. |
| 5 | Demo and festivals | Not specified. | Typical: a Steam Next Fest demo of 20 to 40 min that ends on a high; showcases that match the tone. | Below | Demo: intro plus Levels 1 to 3, ending as Crackle is freed, then a wishlist card. Submit to Wholesome Direct and Day of the Devs. |
| 6 | Streamability and clip-ability | Instant restarts, the rider tumbling, colour drain, five bosses, an original score. | Clippable fails and wins, stream-safe music, on-screen timer and death count (Celeste, Cuphead). | Meets | Settings: stream-safe score statement, timer and death counter toggles. Keep Act V spoilers out of demo and trailers. |
| 7 | Price point | Not specified. First run about 70 min, 5 to 6 h to find everything. | Celeste and Cuphead launched near 20 USD, shorter runners 10 to 15 USD. Steam refunds games played under 2 h. | Below | At a glance: price at 14.99 USD; playtest the real first clear with deaths and grow the main path toward 2.5 h. |
| 8 | Platform fit | Controller verbs and couch co-op; platforms not specified. | Switch and Steam Deck suit couch co-op cartoon platformers (Cuphead, Rayman Legends). Deck Verified badge. | Below | At a glance: PC with Steam Deck Verified at launch, Switch port scoped from day one (2D, 1080p, short loads). |
| 9 | Positioning vs similar games | "How it differs from Cuphead": softer era, runner first, macro scale, colour drain. | A two-game comparison line and a difference visible in the first screenshot. | Meets | Store and trailer: lead with "Bit.Trip Runner meets Unravel", not Cuphead, so the look reads as homage, not a clone. |
| 10 | Community and creator outreach | Not specified. | Typical: Discord and devlog before the demo, keys to small and mid creators in platformer and cozy niches. | Below | Release plan: weekly GIF devlog of one living object, Discord at page launch, creator keys sent with the demo. |

**Changes to make.**

- **At a glance:** add the one-line pitch, the hook GIF spec, target price, launch platforms and a stream-safe music line.
- **New section, Store and launch:** capsule brief, five gameplay screenshots (Level 1 chase, Level 4 threads, Level 8 matchlight, Level 10 piano, a boss), short description led by the swap.
- **New section, Trailer:** a 60 to 75 s cut list; first 5 s are the Hush chase, no logos before 0:20, ends on wishlist.
- **Demo build:** Levels 1 to 3 with the first boss, one Gold Reel attempt, wishlist card at the end; no Act V material.
- **Release plan:** store page 6 to 12 months out, Next Fest with the demo, reveals timed to each act's art kit being done.
- **Price and length:** measure true first-clear time in playtests; if under 2 h, add ribbon routes or extend Levels 1 to 6 before launch.
- **Community:** weekly devlog clips of one object waking up (cheap to make, on brand), Discord, creator list by niche.

**Improvement loop.** Measure: capsule click-through rate in Steamworks, store visit to wishlist conversion, trailer viewers still watching at 5 s and 30 s, demo median playtime and share who reach Crackle, wishlists per festival, creator videos per 10 keys sent. Target: a rising click-through rate after each capsule test, demo median of 15 min or more, most demo players reaching the boss, steady wishlist growth between beats. Rework when: a capsule loses an A and B swap test, trailer viewers drop sharply before 5 s, the demo median falls under 10 min, or a festival adds few wishlists.

### 07 · Movement and run feel

*Lenses: game developer, game-feel designer, playtest lead.* Movement is now manual (see the manual movement spec above): the player walks, runs, stops and turns, and auto-run, sprint and trot are superseded. The original audit found that past base speed almost nothing had a number, so acceleration, wall-kick, swap, riding and momentum were undefined; the rows below hold the numbers now.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Base run speed | Run 5 kitten-lengths a second at full stick, walk 2.5 at half stick; the player steers (superseded: a constant auto-run at 5). No world unit or view size. | Typical runners cross the view in 4 to 7 s at a fixed speed, so timing is learnable (Bit.Trip Runner). | Meets | Lock 1 KL = 64 px at 1080p, view 30 KL wide, top speed 5 KL/s, walk 2.5. Write it into How it plays. |
| 2 | Walk and run speeds (was: sprint and trot ratios) | Walk 2.5 and run 5 KL/s, no sprint and no trot (superseded: sprint 6.5 and trot 3.5). | Typical sprint 1.3 to 1.5x base, slow 0.6 to 0.75x. Warnings must hold at top speed. | Below | Stick 0.15 to 0.5 walks, 0.5 up runs; keyboard and d-pad always run. Time hazard warnings by time to contact at current speed, not by distance. (Superseded: trot 3.5, run 5, sprint 6.5 KL/s.) |
| 3 | Acceleration curves | Not specified. | Celeste reaches top run speed in about 5 frames; air changes are slower (typical 0.5 to 0.7x ground). | Below | Top speed in 5 frames (0.083 s), stop in 3 frames (0.05 s), full turn in 6 frames (0.1 s); air at 0.65 x ground, release bleeds speed over 0.3 s. (Superseded: three speed states from stick past 0.5, ground blend 0.15 s, air 0.3 s, release back to run in 0.2 s.) |
| 4 | Input latency | Not specified. Art at 24 fps on ones and twos. | 60 Hz physics, input read the same frame, about 80 to 100 ms input to screen or better (typical). | Below | Physics at 60 Hz, decoupled from 24 fps art. First pose of jump, swap and pounce drawn on the input frame. |
| 5 | Speed readability | Smear frames and Purr Dash glow only. | Speed read from pose, stride dust, parallax and sound, never a meter (Rayman Legends, Sonic). | Below | Run: lean pose, dust puff per stride, faster footfalls, foreground parallax up 20%. Walk: upright, tiptoe ticks. A skid pose only when stopping from above 0.8 x top speed. (Superseded: the sprint and trot poses; moving them to run and walk is a proposal.) |
| 6 | Slopes and surfaces | Pincushion bounce, tilting plates, sticky sugar, water skitter, tightrope. No rules. | Few surface types, each with its own look and sound; horizontal speed held on slopes (typical runners). | Below | Surface table: normal, slick (accel x0.3), sticky (speed x0.8), bouncy (cap 1.6x jump), water (Bobbin 0.4 s). Slopes to 45 deg keep X speed. |
| 7 | Wall-kick | "Wall-kick off any upright object." Away from the wall; the player steers once the lock ends (superseded: direction in an auto-runner not set). | Celeste: about 0.16 s forced push away, then control; kick works 3 px from the wall. | Below | Full jump up, 6 KL/s away (above top run on purpose), 0.15 s input lock, 3 px grace, wall coyote 5 frames; the facing flips away on the kick frame. After the lock, holding toward the wall brings you back, so climb shafts come from the player's own input; no wall cling or slide. Only surfaces 1.5 KL tall with an ink trim. (Superseded: auto-run flips in climb shafts.) |
| 8 | Swap timing | "Change places in a blink, even mid-air." Who carries whom, and hitbox, unclear. | Typical character switch: instant, momentum kept, 4 to 6 frame visual. | Below | Acts on input frame, keeps velocity, 0.1 s buffer, 0.2 s cooldown. One shared hitbox. Co-op: rumble player 1 when player 2 swaps. |
| 9 | Riding objects | Teacup, egg timer, spool, duck, soap surf, bubble, train, records, pendulum, key. Only spool lean described. | One shared ride rule set used everywhere, as Donkey Kong Country does with carts. | Below | Rideable spec: mount on contact, jump to leave, stick leans for about 25% speed change, rides never kill. Levels 2, 3, 5, 7, 11. |
| 10 | Momentum conservation | Not specified for launchers, wind, rotating floors, Purr Dash. | Celeste adds a moving platform's speed to your jump, capped. Speed eases back, never snaps (typical). | Below | Inherit carrier speed on jump-off, cap 1.6x base. After boost, wind or Purr Dash, ease to the stick's speed over 0.4 s (the Purr Dash holds the facing, brakes to run if you hold back, never reverses). Level 9 loops keep tangent speed. |

**Changes to make.**

- **How it plays, Move row:** add a movement spec block: unit, two speeds (walk, run), ground and air rates, latency budget, surface table, momentum cap. (Superseded: three speeds, blend times.)
- **How it plays, Swap row and Characters:** state the cartoon rule that only the leader's weight and size count; when Bobbin leads, Button tucks small on his back. This settles thread runs and gaps in Levels 4, 9, 10.
- **Benchmark pillar 2:** promise the 1.5 s sight and sound warning at top speed too (Purr Dash 8 KL/s), by triggering cues on time to contact. (Superseded: at sprint speed.)
- **Levels 2, 9, 13 and 14 climbs:** mark kickable walls with an ink trim; the player's own input climbs a marked shaft, kick after kick, and the Level 14 reverse stretch uses the same rule. (Superseded: auto-run flips on each kick.)
- **Level 5, Spool Run:** spool lean uses the stick (forward and back); top speed 1.5x base, brake to 0.6x; the thread swing keeps the spool's speed as swing energy. The sprint and trot states are gone, so a rides section in the tuning file takes the 1.5x and 0.6x when Level 5 is built.
- **Levels 10 and 12:** mark the beat-scored stretches as set pieces that lock the speed at run (a beat is 2.3 KL at 5 KL/s), to be written when those levels are built; in Level 12 scale run speed with the tempo ratio, capped at 25%, changed over one bar.
- **Assist options:** 75% and 50% speed must slow the music and every beat clock together, or beat hazards drift out of sync.

**Improvement loop.** Measure: input to screen latency with a 240 fps camera on each platform; deaths per checkpoint segment with a heatmap; share of time standing, walking and running per section, and of Hush catch-ups outside marked chases; deaths within 0.5 s after a swap or a wall-kick; deaths while mounting or leaving rides. Target: 80 ms or less latency; median first-time player under 3 deaths per segment outside bosses; under 10% of deaths follow a swap (superseded: sprint used in at least 30% of open stretches on a second run). Rework when: any segment passes 5 median deaths, more than 1 in 5 testers calls a spot "not my fault", a kick fires off a wall the player did not aim at, latency passes 100 ms on any platform, gap deaths with the stick under 0.5 pass 10% (drop the walk or lower the 0.5 step to 0.4), or Level 1 deaths per checkpoint pass 0.5 (lower the chase pace to 4.5).

### 08 · Jump and air control

*Lenses: game developer, game-feel designer, animator.* Forgiveness is set (coyote 0.1 s, buffer 0.12 s, hold for height), but the arc, gravity, cut, air control, Flutter, pounce and beat timing are still words with no values.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Jump arc: height and time to apex | "Hold for height." No height or timing. | Typical: full jump 3 to 4 body heights, apex in 0.35 to 0.45 s. | Below | Full jump 3.5 KL, apex at 0.4 s, airtime about 0.72 s: 3.6 KL forward at run, about 1.8 KL at walk (3.9 and 1.95 with the apex float on, as the playtest ships). (Superseded: 4.7 KL at sprint.) |
| 2 | Asymmetric gravity | Not specified. | Fall gravity 1.5 to 2.5x rise (typical); Celeste halves gravity near the apex while jump is held; fall speed capped. | Below | Rise 44 KL/s², fall 1.6x. Half gravity when vertical speed is under 2 KL/s and jump is held. Max fall 18 KL/s. |
| 3 | Coyote time | 0.1 s. | Celeste uses 0.1 s; typical 0.07 to 0.12 s. | Meets | Also grant it after leaving rides, popped bubbles, sinking grey keys and snapping threads. Wall coyote 0.08 s. |
| 4 | Jump buffer | 0.12 s. | Typical 0.08 to 0.15 s. | Meets | Buffer pounce, swap and throw too. Buffer into launchers so Level 3 on-beat toaster pops never eat a press. |
| 5 | Variable-height cut | Hold for height. No cut rule. | Release cuts rise sharply; shortest hop about a third of full (typical). | Below | On release, multiply upward speed by 0.45, minimum hold 3 frames. Short hop about 1.3 KL, 0.42 s airtime: one beat at 132 BPM. |
| 6 | Air control | Air acceleration and turning at 0.65 x ground; the air can stop or reverse (superseded: not specified; sprint "jumps go further"). | Typical air acceleration 0.5 to 0.7x ground; Celeste uses 0.65. | Below | Stick changes speed in the air at 0.65 x the ground rate (Celeste), with no floor; letting go bleeds speed over 0.3 s. Re-measure the late correction on a full jump at 0.65 (the old figure of about 0.8 KL was for half rate and a trot floor). (Superseded: half the ground rate, never below trot.) |
| 7 | Flutter (double jump) | Bobbin's spinning-tail hover, "a short double jump". Count and swap rules not set. | One per airtime, about half to two thirds of the first jump, reset on ground or wall (Hollow Knight, Ori). | Below | One Flutter per airtime: 2 KL rise, then 0.35 s hover falling at 2 KL/s. Resets on landing, wall-kick, enemy bounce, launcher. Swap never refunds it. |
| 8 | Pounce | "Down in the air", a stomp. A diagonal with a walking stick can misfire. | Stomps need a clear input, a short pause before the drop and 2 to 4 frames of hitstop on impact (typical). | Below | Fire only past 0.8 down, within 30 deg of straight down, and only as the stick crosses into that zone: holding down as you walk off a ledge does not pounce, and it works while carrying. 3-frame hang, drop at 25 KL/s, 3-frame hitstop, bounce 2.5 KL, 3.5 KL if jump held. |
| 9 | Landing squash and feedback | Button's "big squash on landing", cymbal on pounce, trombone on fall. | Squash is visual only; fast platformers add no landing lag (Celeste, Super Meat Boy). Dust, sound, light shake on heavy hits. | Below | Squash 3 frames, control live on frame 1. Dust shape scales with fall speed. Shake 3 px for 0.1 s on pounce only. Landing tick on the hi-hat. |
| 10 | Jump on the beat | Level 10 lands score notes, Level 3 pops on the beat, tempos 76 to 168 BPM. No window, no calibration. | Rhythm games: about 50 ms perfect, 100 to 150 ms good, plus an offset setting. Bit.Trip Runner keeps speed fixed so beats are fixed distances. | Below | Judge the press: 80 ms either side for Golden, 150 ms for good. Offset calibration in Options. Lock speed in scored stretches of Levels 3, 10, 12. |

**Changes to make.**

- **How it plays, Jump row:** add an arc spec (height, apex time, gravity values, cut, max fall) and a gap budget for level builders, in forward distance: short hop 2.1 KL, full jump 3.6 KL at run (walk about 1.8 KL; 3.9 and 1.95 with the apex float on), Flutter adds about 2 KL. (Superseded: 4.7 KL at sprint.)
- **Characters, Bobbin:** one Flutter per airtime, never refunded by swap, with its own tail-whirr sound so player 2 in co-op hears it is spent.
- **How it plays, Pounce and Scoop rows:** pounce needs a firm down within 30 deg; throw-down stays X with down, so the two never collide.
- **Levels 3 and 4:** cap launcher and pincushion bounces at 1.6x full jump; a pounce landing gives the top bounce; an on-beat toaster pop adds 25% height inside a 100 ms window.
- **Level 12, The Maestro:** scale gravity with the tempo but keep apex height fixed so gaps stay readable, cap the change at 25%, switch over one bar with a record-scratch warning one bar ahead.
- **Level 13 wind lanes:** wind changes horizontal speed by up to 1.5 KL/s and never touches gravity, so jump height stays the same.
- **Options:** a calibration screen where the player taps along to Old Tock's 120 BPM tick, used by every beat judge in the game.
- **Assist options:** add coyote 0.15 s and a 200 ms beat window as two more toggles that keep ribbons unlocked.

**Improvement loop.** Measure: gap deaths split into short, long and head-bump; jump hold-time spread; coyote and buffer saves per level; Flutter use; pounces fired while walking off a ledge with nothing below; mean and spread of beat offset in Level 10. Target: under 15% of gap deaths short by less than 0.3 KL; hold times in two clear clusters (hop and full); accidental pounces under 3%; mean beat offset within 20 ms after calibration; median player earns 60% Golden Notes on a second run of Level 10. Rework when: short-by-a-hair deaths pass 25% at any gap (widen it or retune the arc), accidental pounces pass 5% (raise the threshold), or mean offset drifts past 40 ms on any platform (fix latency first).

### 09 · Throwing and interaction

*Lenses: game developer, combat designer, co-op designer.* Seven throwables with distinct behaviours and a clean rider-throws idea are in place, but aim, speed, supply and input rules are almost entirely unspecified.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Aim model | Press forward, hold up to lob, down in air to throw down. Moth Usher text says "throw upward", which is a fourth arc. | Few fixed, learnable arcs (Cuphead 8-way lock), with a preview line on hold (typical). | Below | Lock 4 arcs: forward, up 45 degrees, straight up, down. Hold X shows a dotted chalk arc. How it plays, verb table. |
| 2 | Throw speed and range | Not specified. | Forward throw at least 2.5 times run speed so it outruns the runner; fixed range (typical). | Below | Forward throw 15 kitten-lengths a second, range 12. Same values while sprinting. How it plays. |
| 3 | Scoop and carry rule | Run into a small object to scoop it. Carry limit and swap behaviour not specified. | One held item, generous pickup box, clear replace rule (Super Mario Bros. 2 style, typical). | Below | Carry one. Pickup box 1.5 times body. A held item blocks new scoops. Item stays held through Swap. |
| 4 | Supply and respawn | Objects "every room has". No rule for refills, checkpoints or boss phases needing 3 throws. | Required throwables respawn near each use; boss arenas never run dry (Cuphead, typical). | Below | Themed dispenser (sugar bowl, pea pod, pin box) before every required throw and in each boss phase. Refill at night-lights. |
| 5 | Target timing in auto-run | Bell, levers, wicks and switches must be hit on the move. No miss fallback. | Target on screen at least 1.5 s before last chance; a miss costs time, not a forced restart (Bit.Trip Runner, typical). | Below | Every required target gets two chances or a slower fallback path. Mark a "last throw" line on the floor. Levels 1, 8, 11. |
| 6 | Throwable roster and reuse | 7 objects, each distinct, introduced Levels 1 to 11. Peas and thimbles barely return. | Each object returns later with a twist (Celeste object reuse). | Meets | Bring peas back in Level 11 (roll down the train track) and thimbles in Level 14 (weigh a chain lift). |
| 7 | Hit feedback | Not specified for throws; music hits exist for pounce and wall-kick. | 2 to 4 frames of hitstop, impact puff, distinct hit sound per object (Hollow Knight, typical). | Below | 3-frame hitstop on enemy hit, solid ink impact star, a pitched instrument hit per throwable on the beat. Sound and music. |
| 8 | Input conflicts | Brother Toss is X with no object; Purr Dash is Swap plus special. Auto-scoop can turn a Toss into a throw. | No context verb that changes meaning without warning (typical). | Below | Toss on hold X for 0.3 s with an empty paw icon on Bobbin. Disable auto-scoop for 0.5 s after a Toss input. Level 14. |
| 9 | Co-op role balance | P2 rides, throws, aims, calls the swap. P2 has nothing to do while Button runs alone in Levels 13 and 14. | Both players always hold a meaningful verb; swap never surprises the runner (Rayman Legends co-op, typical). | Below | P2 fires the special and Purr Dash. A 0.25 s cue before each swap. Levels 13 and 14: P2 triggers the lightning flashes. Co-op. |
| 10 | Boss weak points by throw | Red spot always marks the weak point; 3 hits per phase; lobs, jams and tosses vary by boss. | Consistent weak-point language, clear hit count (Cuphead, Shovel Knight). | Meets | Show hit count as torn web strands on the spot. Never require a throw while also dodging a new pattern for the first time. |

**Changes to make.**

- **How it plays, verb table:** define four fixed arcs, throw speed 15 and range 12 kitten-lengths, and a hold-X arc preview.
- **How it plays, Scoop and Throw:** carry one item, a held item blocks new scoops, the item persists through Swap.
- **Every level with a required throw (1, 3, 6, 8, 9, 11, 12, 15):** place a themed dispenser before the target and inside each boss phase; refill at night-lights.
- **Levels 1, 8, 11:** give each required target two chances or a slower fallback route, plus a floor marker for the last throw point.
- **Sound and music:** one pitched instrument hit per throwable, quantised to the nearest half beat, plus 3-frame hitstop.
- **Level 14, Brother Toss:** move Toss to hold X and lock out auto-scoop briefly after it.
- **Co-op:** give P2 the special and Purr Dash triggers, a pre-swap cue, and the lightning flashes during the Button-alone stretch.
- **Levels 11 and 14:** reuse peas and thimbles with a new twist.

**Improvement loop.** Measure: throw hit rate per required target, restarts caused by a missed throw, share of throws made with the wrong arc, co-op session length, and P2 input count per minute. Target: required-target hit rate 85% or more on first try, under 10% of restarts from a missed throw, P2 at least 10 inputs a minute in every level. Rework when: any target falls under 70% first-try hits, a boss phase runs out of ammo in any session, or P2 input drops under 5 a minute for 30 s or more.

### 10 · Camera

*Lenses: game developer, cinematographer, game-feel designer.* The design fixes one strong number (a 60% forward lead, now ahead in the facing direction) and a clear macro look, but says nothing about zoom, vertical framing, chasers, arenas, loops or shake.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Forward lead | Camera leads 60% of the view (18 of 30 KL) ahead in the facing direction, 12 KL behind; mirrored after a turn, and standing still keeps the last facing's lead. (Superseded: lead tied to speed. The prototype's old leadRun 0.60 put the player 0.60 from the left edge, only 12 KL ahead: same number, other frame.) | Runners keep the hero in the back third to half of the frame (Bit.Trip Runner, Rayman Legends, typical). | Meets | Lead 60% ahead of the facing at every speed; on a turn held 0.2 s, mirror it with a 0.6 s pan; 50/50 in marked chases, with no pan. How it plays. (Superseded: grow to 65% while sprinting, ease to 55% on trot over 0.4 s.) |
| 2 | Warning time at every speed | 1.5 s sight and sound warning at top speed (run 5, Purr Dash 8). (Superseded: base speed only, sprint not set.) | Warning holds at the fastest player speed (typical 1 to 1.5 s for a new hazard). | Below | Frame 18 KL ahead of the facing: 3.6 s of sight at run and 2.25 s at the Purr Dash, both over 1.5 s. (Superseded: set Sprint at 6.5 KL/s and frame at least 10.5 KL ahead.) |
| 3 | Kitten screen size | Not specified. Macro look wants a tiny hero. | Player about 5 to 10% of screen height for precise platforming (typical). | Below | Kitten pair 8% of screen height, about 1/18 of screen width long. Never under 4% even in zoom-outs. Visual direction rule 5. |
| 4 | Climbs, drops and reversals | Levels turn into climbs (2, 8, 9, 14), a long fall (8) and a right-to-left stretch (14). No camera rule. | Lead follows travel direction; re-centre over about 0.5 to 1 s (Celeste, Ori escapes, typical). | Below | Horizontal lead follows the facing; vertical lead follows the velocity vector: 60% headroom on climbs, 60% below on falls. Mirrored on a turn held 0.2 s with a 0.6 s pan, which is also how backtracking anywhere frames. |
| 5 | Follow damping | Not specified. | No lag on the run axis; vertical moves only on landing or past a threshold (Super Mario World platform snap, typical). | Below | Hard-lock horizontal to the player, apart from the lead changes above. Vertical snaps on landing over 0.25 s, follows freely only beyond 30% from centre. |
| 6 | Rear threat visibility | The Hush and chasers (dress form, Crackle, shears) come from behind; only the hiss signals distance. | Chasers stay readable at the frame edge (Rayman Origins chase levels, typical). | Below | Hush shows as grey creeping in from the left edge with distance banding: 12 KL behind at the 30 KL start gap, 6 s from contact at creep 2.0. In marked chases, shift to a 50/50 frame. Levels 1, 4, 5, 6. |
| 7 | Foreground occlusion | Giant soft foregrounds pass close to the lens. No rule for overlap. | Foreground never hides the player or a hazard (Rayman Legends, Unravel, typical). | Below | Fade foreground to 30% when it overlaps the kitten or a hazard lane. Cap coverage at 20% of frame. None during boss phases. |
| 8 | Parallax and rotation comfort | Multiplane parallax with depth blur. Loops, drums, whirlpool and cake stand not framed. | Camera stays upright in loops; few layers with eased speed ratios (Sonic loops, Ori, typical). | Below | Max 4 back layers. Camera never rolls: the world spins, the frame stays level. Levels 2, 3, 9, 12. |
| 9 | Boss and set-piece framing | Duels from both sides (6), loops (3, 9, 12), a clock face (15). Set pieces described as shots. | Arena bosses use a locked, centred frame; reframes in play last 2 s or less (Cuphead, Little Nightmares, typical). | Below | Lock and centre each boss arena with a 1.2 times zoom-out. Set-piece reframes 2 s max, never hiding the next hazard. |
| 10 | Shake and film weave | Gate weave always on. Shake not specified. Lightning whites out the frame. | Short trauma-based shake, under 0.3 s, with a slider; weave of 1 to 2 px (typical). | Below | Shake only for boss hits, landings from big falls and set-piece crashes. Weave 1 px, paused during tick-step sections. Both on one slider. |

**Changes to make.**

- **How it plays, verb table:** the lead is 60% ahead in the facing direction at every speed. (Superseded: set Sprint to 6.5 KL/s and tie the lead to speed, 55%, 60%, 65%.)
- **Visual direction, rule 5:** fix kitten size at 8% of screen height and add the foreground fade and 20% coverage cap.
- **Levels 2, 8, 9, 14:** directional lead for climbs and falls; mirrored lead with a 0.6 s pan for the backward stretch in Level 14, and for any turn back, anywhere.
- **Levels 1, 4, 5, 6 and the Hush everywhere:** grey edge creep as the distance read; 50/50 frame during chases.
- **Boss levels 3, 6, 9, 12, 15:** locked centred arena camera with a 1.2 times zoom-out.
- **Levels 2, 3, 9, 12 (whirlpool, cake stand, drum, records):** keep the frame level; rotate the world, never the camera.
- **Visual direction, rule 6 and settings:** shake budget, 1 px weave, one comfort slider covering shake and weave.

**Improvement loop.** Measure: deaths per hazard where the hazard entered the frame under 1.5 s before contact, deaths from behind (Hush, chasers), deaths in frames with foreground overlap, and comfort complaints or settings changes in playtests. Target: zero hazards entering under 1.5 s at top speed (run, and the Purr Dash), under 5% of deaths from behind, no deaths with foreground over the kitten, under 10% of testers lowering shake. Rework when: any hazard enters late, a chase stretch kills over 20% of first attempts from behind, or 2 or more testers in 10 report motion discomfort.

### 11 · UI, controls and accessibility

*Lenses: UX researcher, accessibility specialist, product designer.* The diegetic UI and the rider-as-health idea are strong, and an assist list exists, but remapping, flashing, deaf-player cues, progress tracking and several hidden meters are missing.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Default mapping | A jump, X throw, B special, R swap, stick walk and run, down in air pounce. Purr Dash is hold Swap or Swap plus Special. (Superseded: stick sprint and trot; Throw is now Special while carrying, and Brother Toss has no input yet.) | Frequent verbs on single face buttons; chords only for rare moves (typical). | Meets | Allow Purr Dash on a single button (L) as well as the chord. Show both Swap and special on the pause screen. |
| 2 | Remapping and input options | Named in the benchmark table, missing from the assist list. | Full remap, hold or toggle choices, one-handed layout (Celeste, Xbox Accessibility Guidelines). | Below | Add full remap, toggle for held jump (Superseded: and Trot; Trot is gone, walk and run replaced the speed states, so there is no Trot to toggle), a one-handed preset, and keyboard plus mouse support. Assist options. |
| 3 | Hidden meters | Purr meter is a glow and rumble. Match burn time (about 40 s) and the 3 s dazed window are not shown. | Diegetic UI is fine, but every critical timer has a visible read (Dead Space, Ori, typical). | Below | Purr glow fills in 3 visible steps on the tail. Match shrinks visibly. Dazed Bobbin's thimble ticks 3 times. Levels 8 and all. |
| 4 | Health and failure flow | Rider tumbles off; second hit restarts instantly at the checkpoint; no lives. | Restart under 1 s, no lives, death count shown kindly (Celeste, Super Meat Boy). | Meets | Show a running "takes" count on the clapperboard title card, as a badge, not a penalty. Add a quick-restart on pause. |
| 5 | Colour-blind safety | Weak points are always a red spot on grey web. Hazards use outline and motion. Palette leans red and teal. | No meaning by colour alone; check under protanopia, deuteranopia, tritanopia sims (Xbox Accessibility Guidelines). | Below | Weak spot gets a stitched X shape and a pulse on the beat. Run every act's palette through a simulator before art lock. Characters. |
| 6 | Assist range | Speed 75% or 50%, an extra hit, auto-aim, Hush paused, hazard outlines. Ribbons never locked. | Fine speed steps, invincibility, skip a section, no shame text (Celeste Assist Mode). | Below | Speed in 10% steps from 50%, an invincibility toggle, skip a set piece after 10 restarts, a wider beat window. Assist options. |
| 7 | Deaf and hard-of-hearing cues | The Hush is "heard before seen". Level 10 scores landings by ear. Hazards warned by sound. | Every audio cue has a visual twin; visual metronome option (typical, AbleGamers guidance). | Below | Option for a visual beat pulse on living objects and the frame edge. Hush gets a visible edge creep. Golden Note flash in Level 10. |
| 8 | Flashing and motion | Lightning whites out the frame every few seconds (Level 13). Grain, weave, spinning floors. | No more than 3 flashes a second; avoid full-frame white; reduce-flash and reduce-motion toggles (WCAG 2.3.1, Harding test). | Below | Lightning brightens to 70%, never full white, under 3 per second. Add reduce flashing, reduce grain and weave, and reduce shake toggles. |
| 9 | Wordless onboarding and menus | No text. Steam pictograms teach swap and Toss. Pause menu is a cinema programme. | Wordless teaching still shows the real button glyph; prompts return after repeated failure; menus readable at TV distance (Limbo, Inside, Xbox guidelines). | Below | Steam picture includes the platform glyph. Re-show it after 2 failures. Menu text at least 28 px at 1080p with a size slider. |
| 10 | Progress and goals | Level select is a house cutaway. End card shows colour restored. Ribbon, cog and Gold Reel status not shown. | Clear per-level checklist and a visible next goal (Celeste chapter card, Hades). | Below | Per-room card: 3 ribbon slots, cog count, Gold Reel state, best takes. After first clear, a faint ribbon shimmer within 2 screens. Level select. |

**Changes to make.**

- **Assist options:** add full remap, hold or toggle choices, one-handed preset, speed in 10% steps, invincibility, set-piece skip, wider beat window, and reduce flashing, grain, weave and shake.
- **UI section:** make Purr fill, match burn and the dazed window visible on the characters themselves.
- **Characters, bosses:** add a stitched X shape and beat pulse to every weak spot; simulator check per act palette.
- **Sound and music, and Level 10:** visual beat pulse option and a visible Golden Note flash; Hush edge creep as the visual twin of its hiss.
- **Level 13:** cap lightning at 70% brightness and under 3 flashes a second.
- **Level 2, Level 14 and every steam pictogram:** show the actual button glyph and repeat it after 2 failures.
- **Level select and pause menu:** per-room checklist card, takes count, quick restart, readable text with a size slider.

**Improvement loop.** Measure: first-session quit point, share of players who reach Level 4, assist and remap usage, repeated failures at each taught verb, flashing or comfort complaints, and how many players open a room card after a clear. Target: 80% of starters reach Level 4, no teaching beat with over 3 average failures, zero photosensitivity reports, 40% of finishers return for a ribbon in their first week. Rework when: a single beat causes over 15% of quits, any verb prompt needs a third showing for over 25% of players, or colour-blind testers miss a weak spot or hazard twice.

### 12 · Visual direction and production cost

*Lenses: art director, technical artist, producer.* The look is clear and strong, but nothing says how it gets built, so full hand-drawn animation and unique paintings would make it a Cuphead-sized bill.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Character build method | Hand-drawn at 24 fps, on ones for fast action (rule 2). | Cuphead went full frame-by-frame over a multi-year build. Rayman Origins moved drawn art with bones. Typical indie: rig plus drawn swaps. | Below | Rule 2: kittens and enemies as 2D cutout rigs (Spine or engine bones); hand-draw only smears, squash peaks, faces and FX. |
| 2 | Drawings per character | Not specified. | Typical indie hero: 150 to 300 drawings. Period shorts ran on twos, ones only for fast moves. | Below | New Art budget section: Button 180, Bobbin 160, each enemy 30 to 50. On twos by default. |
| 3 | Background build | Painted gouache rooms, 5 art kits. Build method not specified. | Hollow Knight and Rayman Origins build scenes from modular painted pieces placed in engine. | Below | Per act: about 80 painted kit pieces plus 2 hero paintings per level. 4 to 5 parallax layers. |
| 4 | Depth blur and glow | Blurred giant foregrounds, multiplane depth blur, airbrush glow (rule 5). | Typical: blur and glow as shaders on layers, never painted twice. | Meets | Rule 5: blur by layer depth in shader; glows as additive sprites reused across acts. |
| 5 | Colour drain | Hush greys objects; cogs and lights restore colour in a ring. | Gris restores colour as a core image. Typical: one asset, desaturation shader with a world mask. | Meets | Rule 7: grey is a shader state. Never paint grey versions. Faces are a layer switched off. |
| 6 | Living objects on the beat | Every living object bobs, blinks and sways (rule 3). | Typical: procedural squash and sway on a beat clock plus 2 to 4 drawn face frames. | Below | Rule 3: one shared beat deformer for all props. Faces as sticker layers (eyes, mouth, lid), 4 expressions. |
| 7 | Enemy reuse | 6 enemy types, shared rigs. | Shovel Knight and Hollow Knight reuse rigs with palette and prop variants. | Meets | Common enemies: Dust Bunny and Moth Usher get a palette swap and one prop per act. |
| 8 | Boss build | 5 bosses, 3 phases, many unique props. | Typical indie boss: one rig, 25 to 40 actions, phases shown by part swaps. | Below | Bosses: cap 30 actions each. Snip and Snap is one blade rig mirrored. Phases swap parts, not new rigs. |
| 9 | Film treatment | Grain, gate weave, vignette, colour bleed, iris (rule 6). | Typical: one fullscreen pass under 1 ms on lowest target. Cuphead lays grain over the whole screen. | Meets | Rule 6: one combined shader; 8 to 12 scanned grain frames looped at 24 fps; weave 1 to 2 px; off switch. |
| 10 | Unique assets per act | 5 kits, but each level lists 6 to 8 one-off hero objects. | Typical: 60 to 70% of a biome's pieces reused across its levels. | Below | Art budget: per act 1 kit, 8 unique props per level, 1 boss rig. Track reuse per level. |

**Changes to make.**

- **Visual direction, rule 2:** switch to a hybrid pipeline: rigged bodies, hand-drawn smears and squash peaks swapped in on ones. Same look, about a third of the drawings.
- **Visual direction, new Art budget:** per act about 80 kit pieces, 24 unique props, 2 enemy variants, 1 boss rig, 12 FX sheets. Five acts give about 400 kit pieces and 120 props.
- **Rules 3, 4 and 7:** beat bob, colour drain and the faceless Hush state all run on shaders and layer toggles, so one painted asset serves awake, asleep and grey.
- **Level 11, the dollhouse:** build it from the Act I kitchen props scaled down, not a new kit.
- **Levels 8 and 13:** keep these as cheap levels: darkness and lightning flashes show silhouettes, so paint less detail there.
- **The story, opening and ending:** stage all cutscenes in engine with gameplay rigs and multiplane camera moves. Cap bespoke animation at 3 minutes in total, epilogue included.
- **Production:** build Level 1 as a vertical slice in house, write the style bible from it, then outsource cleanup, colour and kit painting. Keep character design, keys and art direction in house.

**Improvement loop.** Measure: art hours per level against budget, kit reuse ratio per act, post shader frame time on the lowest target, and a blind playtest asking "does this look hand-made" on a 5-point scale. Target: each level within 10% of its art budget, reuse at or above 60%, post pass under 1 ms, hand-made score 4 or higher. Rework when: a level runs 20% over its hours, reuse drops below 50%, more than 30% of testers say rooms look repeated, or the frame rate drops below 60.

### 13 · Animation

*Lenses: lead animator, game-feel designer, technical artist.* The style rules (rubber hose, squash, smears, follow-through) are right, but the doc gives no timings, frame counts or state list, so feel and readability are left to chance.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Run cycle and speed | Base 5 kitten-lengths a second, sprint, trot. No cycle spec. | Typical: 6 to 8 drawings per stride, playback scaled to ground speed so feet never slide. | Below | How it plays: one cycle for run, sprint and trot at three playback rates plus a lean pose. Feet plant on the beat. |
| 2 | Takeoff response | Not specified. | Celeste and Super Meat Boy leave the ground on the input frame. No wind-up before player actions. | Below | How it plays: jump, Pounce, Headbutt and throw launch on frame 1. Anticipation lives in the landing, never the takeoff. |
| 3 | Squash and landing recovery | "Big squash on landing" for Button. No values. | Typical: 15 to 25% squash for 2 to 4 frames, scaled by fall speed. Landing never locks input. | Below | Characters: Button squash 25%, Bobbin 15%, stretch 15% on takeoff. Any input cancels the landing pose. |
| 4 | Drawing rate at 60 Hz | 24 fps, on ones for fast action. | Cuphead draws at 24 fps in a 60 fps game. Typical: positions move at 60, only drawings hold. | Meets | Rule 2: on twos by default, ones for smears and impacts. Move and interpolate positions every frame. |
| 5 | Smear frames | Smears on fast moves (rule 2). | Typical: 1 to 2 smear frames on dashes, spins and throws, in the period style. | Meets | Headbutt, Flutter spin, throw and Brother Toss each get 1 to 2 smears. Reuse one smear set per brother. |
| 6 | Swap transition | "Change places in a blink, even mid-air." No timing. | Typical: input acts on frame 1, a 2 to 4 frame effect covers the pose change. | Below | How it plays, Swap: hitboxes and move set switch on frame 1; a 3-frame dust puff and smear hides the change. |
| 7 | Hit reaction | Rider tumbles off for 3 s, a second hit restarts. No hit-stop or safety window. | Typical: 3 to 6 frames hit-stop at 60 Hz, then 0.5 to 1 s of flicker invulnerability. | Below | Health you can see: 4-frame hit-stop, 0.75 s flicker, Bobbin's tumble and catch-up remounting on a beat. |
| 8 | Beat clock for world animation | Every living object bobs on the beat; tempo changes in 12, reversal in 14. | Rhythm games such as Crypt of the NecroDancer drive visuals from the audio clock and offer offset calibration. | Below | Tech: one beat phase from the audio clock drives all props. Tempo ramps blend phase. Add a calibration screen. |
| 9 | Boss and enemy telegraphs | Shadows for toast and cannon marbles; the Count bows. Most attacks unspecified. | Cuphead and Hollow Knight: a clear wind-up pose before attacks, typically 0.4 to 0.8 s. | Below | Every boss attack: a 2-beat wind-up pose with a sound cue, held longer on slow records in Level 12. |
| 10 | Secondary motion | Follow-through on tails, scarves and lids. | Typical: spring bones or verlet chains, cheap and always in sync. | Meets | Rig spring chains on tails, Bobbin's scarf, Button's bell and Brewster's lid. Thimble slide is a drawn swap. |

**Changes to make.**

- **Characters, new state list:** write the move set as about 40 states (run, sprint, trot, rise, apex, fall, land, wall-kick, swing, pounce, three throws, Headbutt, Flutter, swap, hit, tumble, remount, ride, float, tightrope, surf), each tagged rig pose or drawn.
- **How it plays, Jump:** add apex hang frames: a 2-frame stretch at peak plus a held apex drawing so the arc reads on the beat.
- **How it plays, Brother Toss:** the throw launches on frame 1; Bobbin's flutter-back is one looping drawn cycle reused from Flutter.
- **Level 13 and Level 14:** Button alone reuses his rig with the rider layer hidden, plus a lighter solo run lean; add a 3 s reunion hug clip reused in the ending.
- **Level 12 and Level 14:** tempo shifts and time running backward replay the same clips at changed rates and reversed, so no new drawings are needed.
- **Restart:** a 0.3 s squash-pop and 0.3 s iris, skipped to a plain cut after the third death in a row.
- **Co-op:** player 2's aim shows as Bobbin's arm pose, never a reticle, matching the no-HUD rule.

**Improvement loop.** Measure: input-to-visible-response time by frame capture, foot sliding in run playback, visual-to-audio beat error, and per-attack first-encounter hit rates with a "did you see it coming" survey. Target: response within 3 frames at 60 Hz, no visible slide, beat error under 20 ms, each boss attack dodged on first sight by at least 60% of testers. Rework when: response exceeds 4 frames, more than 20% of testers call movement floaty or stiff, or an attack is reported unseen by more than 25%.

### 14 · Sound design

*Lenses: sound engineer, audio director, game developer.* The design has strong audio ideas (big and small sound, the Hush hiss, music that answers moves) but no cue list, mix rules, loudness target or latency budget yet.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Verb sound coverage | Xylophone on wall-kick, trombone on fall, cymbal on pounce. Jump, land, scoop, throw, swap, Headbutt, Flutter not specified. | Every verb has its own sound, starting on the input frame (Celeste, Super Meat Boy). | Below | Sound and music: add a cue table, one sound per verb and per throwable (button ping, sugar crunch, pea roll, marble rumble, match strike). |
| 2 | Who leads, by ear | Not specified. | Swap games give each character distinct steps and jump sounds (typical). | Below | Button: padded thump steps, neckerchief bell. Bobbin: light ticks, thimble clink. Swap: two-note bell flip, up to Bobbin, down to Button. |
| 3 | Variation | Not specified. | 3 to 5 takes per frequent sound, pitch spread about 1 semitone, no take twice in a row (typical). | Below | Steps, jumps, lands, throws: 4 takes each, random pitch and plus or minus 2 dB volume. Audio pipeline spec. |
| 4 | Cog pickup | About 200 cogs per level; colour ring returns. Sound not specified. | Chained pickups climb in pitch (Sonic rings, Mario coin trails); one sound 200 times fatigues. | Below | Brass tick that climbs a scale along each arc, resets after a 1 s gap, tuned to the level's key. How it plays. |
| 5 | Hazard telegraphs | Every hazard seen and heard 1.5 s before contact. No cue list. | Distinct wind-up per attack, panned to its source (Cuphead, Hollow Knight). | Below | One 1.5 s wind-up per hazard family: sneeze inhale, burner whoomp, fork scrape, needle rise, cannon creak. Pan by screen position. Enemies table. |
| 6 | Hit, tumble, rejoin, restart | Rider tumbles, back on after 3 s; second hit restarts under 1 s. Sound not specified. | Hit sound under 0.5 s, restart quick and quiet, no death jingle (Super Meat Boy, Celeste). | Below | Hit: squeak plus slide whistle down. Three soft purr pips count the 3 s, a pop when Bobbin is back. Restart: one iris click. Health section. |
| 7 | Mix priority and ducking | Hush hiss ducks the music and muffles high end. No other rules. | Priority buses: telegraphs, then player actions, then music, then ambience; 2 to 4 voices per sound (typical). | Below | Hush ducks music and ambience only, never telegraphs or player cues. Cap cogs at 3 voices, steps at 2. Purr Dash dips ambience 3 dB. |
| 8 | Big and small | Giant objects deep and slow; kittens tiny, bright, close. | Scale sold by pitch, tail length and room size (Unravel, Little Nightmares). | Meets | Write the bands: giants under 250 Hz with long room tails, kittens 2 to 6 kHz and dry. Keep 1 to 2 kHz clear for telegraphs. |
| 9 | Period sound | Score is 1930s; effects style not specified. | 1930s cartoon effects came from the drummer's novelty kit: slide whistle, woodblock, ratchet, temple blocks. | Below | Build the effects kit from novelty percussion and foley in one small room. Optical-track roll-off (about 80 Hz to 8 kHz) on ambience only, never on cues. |
| 10 | Loudness and latency | Not specified. | Sony ASWG-R001: about -24 LUFS console, -18 handheld, true peak -1 dBTP. Input to sound under 50 ms (typical). | Below | Master to -24 LUFS docked, -18 handheld preset. Trigger verb sounds on input, not on animation frames; small audio buffer. Tech spec. |

**Changes to make.**

- **Sound and music section:** add a cue table covering every verb, throwable, swap direction, hit, rejoin and checkpoint light, with a Button and a Bobbin version of steps, jump and land.
- **Common enemies and every level's Threats list:** add a sound column naming each 1.5 s wind-up; no hazard ships without one.
- **How it plays, Health you can see:** hit squeak, three purr pips for the 3 s window, rejoin pop; restart is a single click with no jingle.
- **Level 8:** the match fizz rises in pitch as it burns down over 40 s and sputters in the last 5 s; Silverfish skitter panned in the dark.
- **Level 13:** hidden platforms give off rain patter on their surfaces, so the route can be heard between lightning flashes.
- **Level 15, Phase 3:** each freed friend gets one short signature sound; no more than 3 friend sounds at once so the toss cue stays clear.
- **Assist options:** separate sliders for music, effects and hazard cues, a mono option, and on-screen icons for off-screen telegraphs.

**Improvement loop.** Measure: first-try deaths per hazard tagged by whether players say they heard it; an eyes-closed test naming the leading brother; integrated loudness on a 10 minute capture; input to sound delay with a microphone loopback; a cog sound annoyance rating. Target: 90% name the leader by ear; loudness within 2 LU of target; latency under 50 ms; under 20% find cogs grating. Rework when: any hazard passes 40% first-try deaths with "did not hear it" reports, latency tops 50 ms, or cog annoyance passes 20%.

### 15 · Music and adaptive audio

*Lenses: composer, audio director, music supervisor.* A strong concept (a tempo per level, combo layers, four leitmotifs) whose master clock, transitions, death behaviour and recording plan are not yet specified.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | One master clock | Tempos 76 to 168 BPM, Old Tock ticks at 120 in every track, the Hush slows the band. | Beat-locked games drive hazards from one audio clock at a fixed tempo (Crypt of the NecroDancer, Rayman Legends). | Below | Tick plays at each level's tempo; wind-down shown by tone and pitch. The Hush sags pitch, never tempo, except Level 12. Hazards read audio time. |
| 2 | Vertical layers | Base, melody after a short combo, full band at full Purr; a hit strips a layer. | 3 to 5 stems, added on bar lines, removed fast (typical; Hades, Celeste). | Meets | 4 stems per track: rhythm, bass, melody, brass. Add on the next bar; drop on a hit at once with a filter dip; never below rhythm and bass. |
| 3 | Horizontal transitions | Not specified for develop, twist, finale, set pieces or boss phases. | Switch on the next bar or phrase with short transition pieces (iMUSE, Wwise music switches). | Below | Score each level in 4 segments matching the run of play, switching on bar lines with 1 bar pickups. |
| 4 | Death and checkpoint | Not specified. | Music keeps playing through deaths (Celeste, Super Meat Boy). | Below | Music never restarts. Respawn waits for the next downbeat with a one-beat tick, so hazards stay on the grid. Stems fall back to base. |
| 5 | Beat window and calibration | Level 10 landing on the beat, Level 3 perfect-beat pop. Windows not specified. | Perfect about 50 ms either side, good 100 to 150 ms (typical); offset calibration screen (NecroDancer). | Below | Main path accepts 150 ms either side; Golden Notes and ribbons 60 ms. Calibration in options and before Level 10. Assist widens windows. |
| 6 | Leitmotifs | Brothers' theme, kettle whistle, Count's tango, Old Tock's chime; the finale braids all four. | Motifs planted early and varied often before a payoff (Ori, Undertale). | Meets | Write all four over one shared progression so the braid works at 120 to 160 BPM. Hint the tango in Levels 1, 6 and 14. |
| 7 | Stingers on actions | Xylophone on wall-kick, trombone on fall, cymbal on pounce. | Action stingers sit in the current key and chord (Rayman Legends, Super Mario). | Meets | Pick stinger pitches from the current chord; fire instantly, never wait for the grid. One stinger at a time. |
| 8 | Period recording | Swing, Hawaiian, polka, tango, ragtime, jug band. Recording not specified. | Late 1930s: ribbon mics, one room, mono, small bands. Cuphead recorded live players. | Below | 6 to 10 doubling players in one room, a ribbon room mic plus spots for stems, mono-leaning mix, gentle tape and optical roll-off. |
| 9 | Silence and arc | Dollhouse music box, lone fiddle after the capture, quiet pipes in Level 8. | An intensity curve planned across the game with real rests (Ori, Journey). | Meets | 2 s of true silence at Bobbin's capture before the fiddle. Plot intensity per level; a lighter opening after each boss. |
| 10 | Loops, fatigue, scope | Levels 3 to 7 min, checkpoints every 20 to 40 s, 5 Shorts with new arrangements. Loops not specified. | Retry-heavy stretches avoid repeating the same bars for minutes; alternates per loop (typical). | Below | Each segment gets 2 alternates; after 3 deaths at one checkpoint, a sparser variant. Shorts reuse stems with new lead instruments. |

**Changes to make.**

- **Sound and music, Tempo is design:** replace the fixed 120 tick with a tick locked to each level's tempo; Old Tock's winding down is heard in tone, weight and pitch, and the Hush never moves the tempo.
- **Every level script, Music and mood:** add a 4 segment score map (introduce, develop, twist, finale) with bar-line switches and named stingers for set pieces and boss phases.
- **How it plays, Night-lights:** music continues across restarts; respawn lands on the next downbeat with a single tick count-in.
- **Level 10 and Assist options:** add timing windows, a calibration screen, a wider window assist and an optional metronome click.
- **Level 12:** each record change is announced by one bar of needle scratch and changes physics only on a downbeat.
- **Level 13:** hold 2 s of silence at the capture, then the lone fiddle.
- **Level 15, Phase 3:** friends' motifs enter one per 8 bars over the braid; with the Purr meter held full, keep brass as the only lead so the mix does not turn to mud.
- **Level 9:** call the style jug band; skiffle is a 1950s word.

**Improvement loop.** Measure: share of main-path beat landings judged good in Level 10; player timing offsets; deaths in the 2 s after each Level 12 record change; a post-level "music felt in sync" rating; retries per checkpoint against a music fatigue rating. Target: 85% good landings after calibration; median offset under 30 ms; sync rating 4 of 5 or better. Rework when: offsets cluster past 40 ms, record-change deaths pass 30%, or a checkpoint with a median above 8 retries also draws fatigue complaints.

### 16 · Onboarding, difficulty and failure

*Lenses: game designer, playtest lead, UX researcher.* The design teaches without words and restarts instantly, but it never says what failing looks like, how tight beat windows are, or how help reaches a stuck player.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Verbs taught per beat | Level 1 teaches run, sprint, trot, jump, hold-jump, pounce, scoop, throw and rider loss in 3 minutes. | One new verb per safe stretch, then combine (Mario 1-1, Celeste chapter 1). | Below | Level 1: jump, hold-jump, throw only. Pounce gets its own 30 s beat; first rider loss on a slow Dust Bunny. |
| 2 | Safe first exposure | Each level opens with an "introduce" step. | First use of an idea costs nothing if failed (Celeste). | Below | Level 13: first flash-only platforms over a solid floor. Level 4: Button slips off the tightrope onto a cushion, not a pit. |
| 3 | Curve shape | One new idea per level, a boss closes each act. | Sawtooth: rise inside an act, dip at each act start (typical). | Below | Level 13 stacks darkness, wind, swarm and one-hit solo. Start the solo run in its finale only, with no flash memory. |
| 4 | Restart time | Instant restart at the last night-light. | Under 1 s (Super Meat Boy, Celeste). | Meets | Respawn already running with 1 s of clear ground and the Hush pushed back. Music keeps playing, never restarts. |
| 5 | Checkpoint spacing | Night-lights every 20 to 40 s. Boss phases not covered. | 10 to 40 s per screen or room (typical). | Below | Add a night-light per boss phase in Levels 3, 6, 9, 12, 15. Level 15 runs 7 minutes. |
| 6 | Fail rules | Two hits. What the Hush does on contact is not specified. | Every lethal thing stated and shown (Bit.Trip Runner). | Below | How it plays: Hush contact knocks the rider off, second touch restarts. Screen edge greys as it closes in. |
| 7 | Beat timing window | Perfect-beat launches, Level 10 beat landing; window not specified. | About 100 ms each side for casual rhythm play (typical). | Below | Sound and music: 120 ms each side, used for rewards only, never survival. Assist widens it to 200 ms. |
| 8 | Fail-state tone | Not specified. | Short, kind, no Game Over; Cuphead shows a boss progress bar. | Below | A 0.4 s gag (ears flop, iris pinch), skippable. Boss deaths show a film-strip bar of how far you got. |
| 9 | Assist breadth | Speed 75 or 50, extra hit, auto-aim, Hush paused, outlines. | Celeste: speed in 10% steps, invincibility, skip. | Below | Assist options: speed in 10% steps, invincibility, skip to next night-light, wide beat window, hold-to-swap. |
| 10 | Dynamic help | Not specified. | Opt-in help after repeated deaths (Nintendo's Super Guide). | Below | After 6 fails at one night-light, Mrs. Brewster puffs a pictogram hint. After 10, offer assist once. Never silent. |

**Changes to make.**

- **Level 1, Shelf Life:** cut the opening load to jump, hold-jump and throw. Give pounce its own sugar-crust stretch and stage the first rider tumble on a slow, telegraphed Dust Bunny.
- **Level 13, Attic Storm:** teach flash platforms over solid ground first, and move Bobbin's capture to the finale so one-hit play never meets a brand new idea.
- **How it plays, Health and the Hush:** state that Hush contact counts as a hit, add a grey screen-edge warning, and respawn the brothers already running on clear ground.
- **Levels 3, 6, 9, 12, 15, bosses:** a night-light at each phase start, plus a film-strip progress bar on the death card.
- **Sound and music:** fix the beat window at 120 ms each side and keep beat timing tied to bonus cogs, ribbons and Golden Notes, never to survival.
- **Assist options:** add 10% speed steps, invincibility, skip to next night-light, wide beat window and hold-to-swap.
- **New system, Brewster hints:** a fail counter per night-light drives a steam pictogram hint at 6 fails and a one-time assist offer at 10.

**Improvement loop.** Measure: deaths per night-light, quits within 60 s of a death, time to first unprompted swap in Level 2, hint and assist uptake, and whether testers can name what killed them, in rounds of 5 to 8 first-time players (typical). Target: median under 8 deaths at any night-light on a first run, quit-after-death under 5% per level, 90% swap unprompted by the end of Level 2, 90% name the cause of each death. Rework when: one night-light's median deaths is over twice its neighbours, over 20% of testers quit at the same spot, or a death cause is misnamed by more than 2 testers.

### 17 · Rewards, collectibles and replay

*Lenses: progression designer, product designer, behavioural psychologist.* Cogs, ribbons, Shorts and costumes form a sound collect-and-unlock ladder, but goals are all or nothing, missed items cost a full replay, and little pulls players back after 45 ribbons.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Cog feedback | Colour floods back in a ring on each pickup; about 200 per level. | Instant sensory reward per pickup (Rayman Lums, Sonic rings). | Meets | Each cog in a chain rings one note higher in the level's key; the colour ring grows with the chain. |
| 2 | Cog goal tiers | Only one goal: all cogs with no restarts. | Tiered medals keep mid-skill players chasing (Rayman Legends cups). | Below | Results card: bronze, silver, gold at 60, 85 and 100% cogs, restarts allowed. |
| 3 | Mastery badge | Gold Reel needs every cog and zero restarts over up to 7 minutes. | Hardest badge kept separate and optional (Celeste golden strawberry). | Below | Split into Full Colour (all cogs) and Gold Reel (deathless). State that assists void Gold Reel only. |
| 4 | Ribbon count | 3 per level, 45 in total. | 3 per level is a proven count (Mario star coins). | Meets | Per level: one swap route, one object route, one timing route, so each tests a different skill. |
| 5 | Missed-item recovery | Not specified; auto-run blocks going back. | Start from any checkpoint; items save at the next one (Celeste). | Below | Level select: start from any lit night-light. A ribbon saves when the next night-light lights. |
| 6 | Ribbon tells | Hidden on side routes; one seen only in a lightning flash. | Visible or signposted, never pure guesswork (typical). | Below | Each route gets a cue: a loose coral thread, a bell note. Results card shows a silhouette where missed ribbons sit. |
| 7 | Unlock value | Every 9 ribbons open a Short; 45 open the epilogue. | Unlock new play, not padding (Celeste B-sides). | Meets | Tie each Short to its own act's 9 ribbons, so every goal is local and in reach. |
| 8 | 100% reward | Base ending already shows the Count's tea after credits, yet 45 ribbons "unlock" that epilogue. | A full-completion reward must be new content (typical). | Below | Keep the short sting; make the 45-ribbon epilogue a separate 60 s cartoon with every freed friend at the tea party. |
| 9 | Cosmetics | Pyjamas, sailor collar, top hat; total not specified. | Visible, cheap swaps that show off in co-op (typical). | Below | Six costumes as colour and prop swaps on the shared rigs: one per act, plus a Gold Reel bow tie. |
| 10 | Reasons to return | Collectibles only. Golden Notes appear once, in Level 10. | Timers, feats, boss grades (Meat Boy, Shovel Knight, Cuphead). | Below | Old Tock stopwatch per level with a target time, boss rematch grades, 30 feats. Fold Golden Notes into cogs. |

**Changes to make.**

- **Collectibles and replay:** replace the single Gold Reel with cog medals at 60, 85 and 100%, a Full Colour badge, and a deathless Gold Reel. Say which assists void which badge.
- **Level select, the house cutaway:** let players start any level from any lit night-light, show per-level ribbons as 0 to 3 thread spools, and save a ribbon when the next night-light lights.
- **Every level, ribbon routes:** add one sound or visual cue per route. Level 13's flash-only hatbox gets a second flash on the same spot.
- **Results title card:** show cog medal, ribbon silhouettes, time against Old Tock's target, and colour restored.
- **The ending and Collectibles:** separate the free post-credits sting from a new 45-ribbon epilogue cartoon so the 100% promise is real.
- **Level 10, Keys to the Kingdom:** drop Golden Notes as a currency; beat-perfect landings pay double cogs instead.
- **Post-game menu:** boss rematch with letter grades and a feats book of about 30 wordless stamps, cheap to build from existing levels.

**Improvement loop.** Measure: find rate per ribbon, cog medal spread, Short unlock rate, share of players who replay any level within 7 days of credits, time spent in Shorts, and feats earned. Target: each ribbon found by 20 to 70% of first-pass players, Short 1 unlocked by half of finishers, 30% replay within a week of credits (typical), silver medal or better on 60% of cleared levels. Rework when: a ribbon is found by under 10% (too hidden) or over 90% (not a secret), Gold Reel attempts fall near zero, or players abandon a replay in under 2 minutes.

### 18 · iOS platform

*Lenses: iOS game developer, product designer, App Store marketer.* The game ships on iPhone and iPad first, so this part overrides any PC, console, Steam or gamepad assumption in parts 06, 07, 08, 11 and 14.

| # | Variable | Our design now | Industry benchmark | Check | Improvement and where |
| --- | --- | --- | --- | --- | --- |
| 1 | Touch controls | A floating stick plus three big inked buttons: Jump, Special, Swap (superseded: written for a gamepad; two thumb zones with no virtual stick). | Auto-runners on phones keep verbs to taps and swipes (Super Mario Run, Rayman Fiesta Run, Alto's Odyssey). | Below | A visible stick ring where the left thumb lands, with a faint resting hint, and three buttons in the bottom right. See the Controls paragraph in How it plays. (Superseded: two thumb zones, no virtual stick, taps and swipes.) |
| 2 | Orientation and safe areas | Not specified. The inspiration video is vertical. | Side-scrolling runners play in landscape; the HUD stays inside the safe area, clear of the notch and home bar. | Below | Landscape only. Keep tap zones and the cog count inside the safe area on every iPhone and iPad size. |
| 3 | Session and interruptions | Levels of 3 to 7 minutes. | Mobile sessions are often a few minutes; calls and app switches must never cost progress (typical). | Meets | Levels fit. On interruption, pause instantly and resume at the last night-light after a 3-2-1 beat count. |
| 4 | Business model and price | Planned as a premium PC game at 14.99 USD. | iOS premium platformers usually sit at 2.99 to 9.99 USD; Super Mario Run used free to try with a one-time unlock. | Below | Free download with Act I free, one in-app purchase unlocks Acts II to V at 6.99 USD. No ads, no energy timers, no loot boxes. |
| 5 | App Store page and search | Store plan written for Steam. | The first screenshot and the preview video carry the hook; title and subtitle carry search words. | Below | Preview video opens on the colour drain in under 3 s. Subtitle along the lines of "Tiny cats, giant cartoon world". Localise the listing. |
| 6 | Frame rate, heat and battery | Not specified. | 60 fps steady on older supported iPhones, 120 fps on ProMotion screens; avoid heavy fullscreen effects that heat the phone (typical). | Below | Target 60 fps on the oldest supported iPhone, 120 fps option on ProMotion. Film-grain and colour-drain shaders get a low-power version. |
| 7 | Haptics | "A rumble in the controller" for the Purr meter. | Core Haptics: light taps for pickups, a firm tap on landing and hits, kept short and optional. | Below | Haptic map: landing tick, pounce thump, hit buzz, a rising purr as the meter fills. Toggle in settings. |
| 8 | Mobile audio | Mastered for console at -24 LUFS. | Phone speakers and earbuds need a louder, narrower mix, about -16 to -18 LUFS (typical); respect the silent switch. | Below | A phone mix preset at about -16 LUFS, mono-safe, with cues still readable with sound off through visuals and haptics. |
| 9 | Controllers and co-op | Couch co-op for two players on one screen. | iOS supports Xbox, PlayStation and MFi controllers through the Game Controller framework; touch co-op on one phone is cramped. | Below | Full controller support as a bonus. Co-op only with two controllers, on iPad or a TV through AirPlay. Single player on touch is the main mode. |
| 10 | Download size and accessibility | Not specified. | A small first download with later content fetched in the background; honour iOS settings such as Reduce Motion (typical). | Below | Ship Act I in the first download and fetch Acts II to V in the background. Follow Reduce Motion for screen shake and flashes. |

**Changes to make.**

- **How it plays, controls:** replace the gamepad table with the floating stick and three-button touch map. (Superseded: the two-zone touch map.)
- **At a glance and part 06:** free to try with Act I and one 6.99 USD unlock; the Steam refund concern no longer applies.
- **Part 14, loudness:** add the phone mix preset.
- **Part 11, assist options:** add Easy run: flick the stick once and the brothers keep running that way until you flick the other way or tap the stick zone to stop. (Superseded: a one-thumb mode that handled sprint and trot.)
- **Co-op:** controller-only, offered as a bonus.

**Improvement loop.** Measure: Act I completion rate, unlock rate after Act I, mis-taps per control zone, frame-rate drops and device heat on the oldest supported iPhone. Target: steady 60 fps, and deaths that come from hazards, not controls. Rework when: deaths cluster right after swaps or throws, or the frame rate dips during the colour drain.

## The self-improvement engine

The same 17 reviewers run again after every build, so the game keeps getting checked against the bar instead of once. Each cycle takes about one week.

1. **Build.** Ship a playable slice: one level, one boss or one system.
2. **Measure.** Run 5 to 8 fresh playtesters plus telemetry. Each part's Improvement loop line above says exactly what to record and the target.
3. **Review.** Run one reviewer per part on the new build and data, with the same table: variable, now, benchmark, check, fix. Reviewers never review their own fixes.
4. **Decide.** Any variable below its target, or any part with three or more Below checks, goes into next week's build. Everything else stays locked.
5. **Fix and log.** Make the change, note it in the Rework log below with the date, and re-run that part's check on the next build.
6. **Raise the bar.** Once a part meets every benchmark twice in a row, compare it with the best game in its genre for that one variable and set a harder target.

**Signals that always trigger a review, whatever the cycle.**

- A playtester quits a level before its first checkpoint.
- More than 30% of deaths in one segment come from the same hazard.
- Median first-clear time for a level drifts more than 25% from its script length.
- Any player says they could not tell what hurt them.
- Day-1 to day-7 return rate in the demo falls below the target set in part 05.

**Rework log.**

| Date | Part | Variable | Change | Result on the next build |
| --- | --- | --- | --- | --- |
| Dec 14, 2026 | All 17 | First audit | 170 variables checked; shared spec agreed | Waiting for the first playable build |
