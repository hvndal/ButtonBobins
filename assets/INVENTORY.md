# Asset inventory (M2)

Pulled from the ElevenLabs flow `IZjCCzbMSckM72Mazm5i` on the milestone M2 run. 98 files: 27 images, 20 music cues, 51 sound effects. All downloaded with HTTP 200. Nothing here is added to the Xcode target yet.

## Conversions
- Music: mp3 converted to AAC `.m4a` (ffmpeg, 192 kbps). Equivalent to `afconvert -f m4af -d aac`.
- SFX: mp3 converted to 16-bit little-endian PCM in a CAF container (ffmpeg `pcm_s16le`). Equivalent to `afconvert -f caff -d LEI16`. Loops keep `-loop` in the name.
- The original mp3s were removed after conversion.

## Corrections against the planning lists
- The "boss theme" and "jingle" IDs in `assets/MANIFEST.md` (5fn3…, zDB85…, mPPw…, aw0l…, ROWVqU…, 0MMYk…, frQAd…) are session IDs, not node or generation IDs. The generation IDs used here come from the flow nodes. Fix MANIFEST before anyone re-pulls.
- SFX S11 label corrected from `hush-wave-loop-loop` to `hush-wave-loop.caf`.
- SFX S42 is named `steam-blast.caf` because `docs/art-and-audio.md` lists a steam blast as a hazard. The audio itself sounds like a kettle whistle (its prompt said so). Regenerate it with a steam-blast prompt before the Act III hazard work (M9 to M13). It is not a blocker for M3.
- Teaser nodes 16, 17, T1 and the "Not used" video are not downloaded.

## Files

### Art/Reference

| File | Size |
|---|---|
| `01-brothers-model-sheet.png` | 4.2M |
| `02-mrs-brewster-and-old-tock.png` | 4.6M |
| `03-count-cobweb.png` | 4.6M |
| `04-boss-lineup.png` | 5.0M |
| `05-act-i-key-art-kitchen.png` | 4.0M |
| `06-act-ii-key-art-sewing-room.png` | 3.8M |
| `07-act-iii-key-art-waterworks.png` | 4.3M |
| `08-act-iv-key-art-parlour.png` | 3.9M |
| `09-act-v-key-art-attic.png` | 4.0M |
| `10-title-screen.png` | 4.6M |
| `11-hush-colour-drain-study.png` | 3.9M |
| `12-ui-and-pickups-sheet.png` | 3.8M |
| `13-app-icon.png` | 7.8M |
| `14-texture-painted-paper.png` | 9.6M |
| `15-brothers-model-sheet-v2.png` | 4.2M |
| `18-brothers-action-pose-sheet.png` | 3.3M |
| `19-enemy-roster-sheet.png` | 4.8M |
| `20-throwables-pickups-prop-sheet.png` | 3.3M |
| `21-platform-kit-acts-i-ii.png` | 3.6M |
| `22-platform-kit-acts-iii-v.png` | 4.1M |
| `23-house-cutaway-map.png` | 5.7M |
| `24-logo-lockup-variants.png` | 4.2M |
| `25-app-icon-variants-a.png` | 6.3M |
| `26-app-icon-variants-b.png` | 4.8M |
| `27-boss-pose-sheet.png` | 4.4M |
| `28-final-icon-takes.png` | 7.0M |
| `29-final-app-icon-1024.png` | 2.4M |

### Audio/Music

| File | Size |
|---|---|
| `J1-level-clear-jingle.m4a` | 220K |
| `J2-retry-jingle.m4a` | 156K |
| `J3-boss-title-card-sting.m4a` | 144K |
| `J4-sonic-logo.m4a` | 144K |
| `J5-unlock-fanfare.m4a` | 192K |
| `J6-end-of-act-i-cliffhanger.m4a` | 280K |
| `M1-main-theme-larkspur-swing.m4a` | 2.1M |
| `M10-boss-snip-and-snap.m4a` | 1.5M |
| `M11-boss-the-mangle.m4a` | 1.5M |
| `M12-boss-maestro-vox.m4a` | 1.4M |
| `M13-pause-menu-lullaby-loop.m4a` | 476K |
| `M14-level-select-map-loop.m4a` | 720K |
| `M2-act-i-kitchen-foxtrot.m4a` | 1.8M |
| `M3-act-ii-sewing-room-rag.m4a` | 1.8M |
| `M4-act-iii-waterworks-jug-band.m4a` | 1.8M |
| `M5-act-iv-parlour-stride.m4a` | 1.8M |
| `M6-act-v-count-cobwebs-tango.m4a` | 2.1M |
| `M7-the-hush-ambient-loop.m4a` | 1.1M |
| `M8-dawn-ending-reprise.m4a` | 1.4M |
| `M9-boss-ol-crackle.m4a` | 1.5M |

### Audio/SFX

| File | Size |
|---|---|
| `ambience-attic-clock-loop.caf` | 1.1M |
| `ambience-kitchen-loop.caf` | 1.1M |
| `ambience-parlour-loop.caf` | 1.1M |
| `ambience-sewing-room-loop.caf` | 1.1M |
| `ambience-waterworks-loop.caf` | 1.1M |
| `bobbin-bark.caf` | 176K |
| `bobbin-happy-chirp.caf` | 176K |
| `boss-telegraph.caf` | 348K |
| `boss-web-tear.caf` | 256K |
| `brothers-signature.caf` | 256K |
| `burner-whoomp.caf` | 256K |
| `button-bark.caf` | 176K |
| `button-triumph.caf` | 176K |
| `clothespin-croc-snap.caf` | 176K |
| `cog-pickup.caf` | 104K |
| `colour-returns.caf` | 428K |
| `combo-ladder.caf` | 256K |
| `drip-plink.caf` | 176K |
| `dust-bunny-wheeze.caf` | 256K |
| `flutter-hover.caf` | 256K |
| `gear-beetle-wind-up.caf` | 256K |
| `headbutt-dash.caf` | 176K |
| `hush-wave-loop.caf` | 692K |
| `kitten-jump.caf` | 176K |
| `lost-ribbon-found.caf` | 348K |
| `menu-back.caf` | 176K |
| `menu-open.caf` | 176K |
| `moth-whirr-loop.caf` | 520K |
| `new-move-learned.caf` | 348K |
| `night-light-checkpoint.caf` | 348K |
| `old-tock-chime.caf` | 692K |
| `pin-hedgehog-quills.caf` | 256K |
| `pounce-land.caf` | 140K |
| `purr-dash.caf` | 428K |
| `purr-meter-full.caf` | 348K |
| `respawn-night-light.caf` | 348K |
| `rider-hit.caf` | 176K |
| `scissor-crunch.caf` | 256K |
| `silverfish-skitter.caf` | 256K |
| `steam-blast.caf` | 348K |
| `steps-fabric-loop.caf` | 692K |
| `steps-wet-loop.caf` | 692K |
| `steps-wood-loop.caf` | 692K |
| `swap-brothers.caf` | 176K |
| `teapot-whistle-laugh.caf` | 348K |
| `throw.caf` | 140K |
| `tin-soldier-volley.caf` | 348K |
| `toaster-lever.caf` | 256K |
| `tumble-fall.caf` | 256K |
| `ui-tap.caf` | 84K |
| `unlock-door.caf` | 348K |
