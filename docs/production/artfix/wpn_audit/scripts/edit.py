import sys
f=sys.argv[1]; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
r("- Built: flick and Pepper Mill in both builds; Toothpick Crossbow in browser only; nine launch guns in neither.",
"- Built: flick and Pepper Mill in both builds; Toothpick Crossbow in browser only; nine launch guns in neither.\n- History: no earlier weapon art pass was found in git log. Commit dc33e33 added browser gun feel (muzzle, recoil, knockback, shake, dust); Swift lacks the knockback drawing. `blueprint/PLAN.md` planned `Core/Guns` and one package per remaining gun; `ButtonBobbin/Core` has no Guns folder yet.")
r("flat mill laid horizontally OVER Bobbin's face and Button's head; no grip","flat mill floating horizontally across Bobbin's mouth and Button's head; no grip")
r("stop the gun covering Bobbin's face","stop the gun crossing Bobbin's mouth and Button's head")
r("(in `wpn_audit/out/browser.png`, `ex.png`; the warm halo there","(shots: `wpn_audit/out/browser.png`, whose `*_ex` panels did NOT fire an EX; EX: only `wpn_audit/out/ex.png`; the warm halo in browser.png")
r("| wpn_01 button boomerang | spinning red sewing button | Flick EX buttons; not the Snip Blade |",
"| wpn_01 button boomerang | spinning red sewing button | Spin reference only; red clashes with coral pounce targets |")
r("| fx_05 button projectiles (folder 05) | coral, teal, gold, cream buttons | Flick shot and EX (avoid coral/red: hazard colour) |",
"| fx_05 button projectiles (folder 05) | coral, teal, gold, cream buttons | Flick shot and EX: use the gold or teal ones, not coral |")
r("Swap: fx_05/wpn_01 buttons","Swap: fx_05 gold/teal buttons")
r("Also `web-playtest/assets/art/shaker.png` (painted shaker, already shipped) and `Art/Reference/20` (matchboxes, thimble, soap bar, blocks, corks: soap bar and cork props).",
"""The `wpn_13` to `wpn_17` filenames carry Cuphead weapon names (peashooter, spread, chaser, lobber, charge): rename on import and keep those names out of code and strings.

Other sources viewed:
- `web-playtest/assets/art/shaker.png`: painted shaker, already shipped.
- `web-playtest/assets/art/tin_match.png`: open match tin, a good Lucifer Match match-safe. `tin_cookie.png`: a tin of corks, not a pin tin.
- `Art/Reference/12` (labelled sheet, cream background): SOAP bar, matchbox, thimble, block, cork. `Art/Reference/20` (grey background): soap bar and dish, match tin, pincushion, cork tin. Both are opaque sheets that need keying.
- `Art/Pack/03_living_props` (contact_02): thread spool, pincushion, music box, soap bubble cluster, kettle. Usable as woken pickup sleepers for Thread Seeker (spool) or, loosely, Pin Gun (pincushion, not a pin tin). No shaker, mill, crossbow or jar there.

Searched by name across the pack, Art/ and web art (mill, peg, toothpick, crossbow, magnif, firefly, jar, hat-pin, pop-gun) and viewed folder 10, the living props contact sheet, some FX and Reference 12/18/20: no pepper mill, crossbow, cocktail stick, magnifying glass, firefly jar, hat-pin rod or pop-gun found. Folders 07, 08, 11-13, 15 and most of 04, 14 were not viewed, so "none" below means "none found in what was searched".

Untested: no recoloured or cut sprite has been composited into a game frame, so fit at game scale and against the painted brothers is not yet verified.""")
r("## 5. Per gun\n","""## 5. Per gun

World verbs (rule 10: every gun has one, taught on its home level, reused for a shortcut or ribbon; shots ricochet off china, stick in cork, sink in sugar):

| Gun | World verb | Built? |
|---|---|---|
| Pepper Mill | Cloud makes webbed objects sneeze themselves free | No, neither build (`tryEX` in JS looks for `onSneeze`, no level kind defines it; Swift has no such branch). Only the moth knock exists |
| Toothpick Crossbow | Bolts lodge in sponge, cork, soft wood as 4 s footholds | Browser only |
| Pin Gun | Pins in coral cork: 2 s footholds, refill Claw Scramble | No |
| Thread Seeker | Trail ties off between two hits as a 2 s climbable rope | No |
| Soap Bar | 2 s slick on porcelain; 3 s raft on water | No |
| Lucifer Match | Burns webs, lights wicks, restores drained patches; drips douse it | No |
| Magnifying Glass | Melts wax into steps; lights wicks in light shafts | No |
| Cork Popper | Cork plugs a tap, drip curtain or horn | No |
| Firefly Jar | Lights dark spots, draws Moth Ushers away | No |
| Hat-pin Rod | Shocks puddles clear; powers the fan for a wind lane | No |
| Spring Ricochet | Triple bounce off porcelain, brass, wood to shoot round corners (dies on cloth) | No |

Material rules (ricochet, stick, sink): not built in Swift (shots just die on solids).
""")
r("| Lucifer Match (8) | Not built | - | Flame cone 380; 20 s; Flare-Up; burns web | Exact: wpn_05. Missing: burn-down stages (can be cropped shorter) |",
"| Lucifer Match (8) | Not built | - | Flame cone 380; 20 s; Flare-Up; burns web | Exact: wpn_05; match-safe: tin_match. Missing: burn-down stages (can be cropped shorter) |")
r("Bar: Reference 20. Missing:","Bar: Reference 12 or 20 (needs keying). Missing:")
r("no existing asset is a pepper mill.","no pepper mill was found in the art searched.")
open(f,'w').write(s)
