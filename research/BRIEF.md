# Brief for the design network (Button & Bobbin, iOS)

You are one designer in a network. Current design: /mnt/project-files/button-and-bobbin/docs/design-v2.md (read "What changed", "At a glance", "The world is the level", "Bobbin Breakaway", "How it plays", "Spec v2", "The 15 levels"; skim the rest). Story, characters and bosses: docs/design.md (story and characters sections only).

## What the owner (Herman) wants, in substance
- Target: imagine the game already earns 50,000 USD a month. Work top-down: compare it with games at the top of the charts, list what they have that this lacks, and say how to get there with designs and ideas that already exist, used much better. Be ambitious.
- Chip 'n Dale Rescue Rangers (NES) inspiration is ONLY how the objects felt: jumping on top of a giant cup, then being in a bathtub, feeling like a real tiny animal, immersed. NOT its 2D-platformer structure.
- Cuphead inspiration is the SIZE of the characters on screen and the 1930s animation (that look is already nailed and loved).
- It must not feel like "a 2D platformer that's just running". Some vertical levels.
- Weapons: think Contra. Bobbin should be able to pick up multiple weapons, each made from a household object of that room, each resembling a real gun archetype (spread gun, flamethrower, grenade launcher, machine gun, laser, homing, etc.), with strong effects. Rough example from Herman: Bobbin throws a soap and it works like a grenade, maybe 5 at once. One weapon may be strong against all the enemies of a level.
- Cosmetics worth buying, not slop. No coins, nothing that induces cheating or pay-to-win. Ideas he gave: the thing that carries Bobbin on the back (a saddle, rig, harness), apparel.
- Movement must be nailed, and agreed with the other designers.
- Effects: what Nintendo Switch platformers and Cuphead use for combat and movement feel (he lacks the vocabulary; name and specify them).
- Psychology: what keeps people motivated in Cuphead; here the visuals are a key strength, so how to best use them.
- Story: not a new story, but a strong overhaul of the existing one.
- He likes the current game design a lot; this is a deepening, not a restart.

## Fixed constraints
iOS (iPhone, iPad, Apple-silicon Mac), landscape, controller-first with full touch controls, Swift/SpriteKit, one developer with AI coding help plus hired hand-drawn animation. Act I free, one unlock for the rest, no ads. Cosmetic purchases are now allowed. 15 levels: Stage, Climb, Boss per act. Bobbin rides on Button's back; Bobbin Breakaway stays. Original work only: borrow principles, never copy characters, art or exact mechanics.

## Rules for every designer
- Research on the web (WebSearch, WebFetch) where it helps: developer talks, postmortems, reviews, sales data, design analyses. Name sources briefly in your file.
- Write in plain, concrete language with numbers where they matter.
- Do not edit any file except your own output file. You never message the user.
