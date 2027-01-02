import re
p='/tmp/claude-0/s/310881475680/scratchpad/artfix/screens.md'
s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a
    s=s.replace(a,b,1)
rep("## The problem in one line","Ranking: things always on screen and visible in the Swift build come first, then Level 1 set pieces, then menus, then browser-only levels (so row 25 can be the harshest clash yet sit low). Positions like \"x 190/540\" are along Level 1.\n\n## The problem in one line")
# row 1
rep("Cause: tools/export_swift_assets.js:233 calls","Cause (from reading the code, not re-run): tools/export_swift_assets.js:231 calls")
rep("Window tiles (lines 231-232)","Window tiles (lines 232-233)")
rep("Fixing it brings the stripes back, which the owner dislikes, so replace the wall rather than just fix k.","Fixing k only restores a code-painted wall, so replace it with art as well.")
# drop row 2
a=s.index("2. **CI frames are blank**"); b=s.index("## B. Always on screen"); s=s[:a]+"\n"+s[b:]
# renumber
def ren(m):
    n=int(m.group(1)); return '%d. **'%(n-1 if n>=3 else n)
s=re.sub(r'(?m)^(\d+)\. \*\*',ren,s)
# film row
rep("## C. Level 1 set pieces","11. **Film filter runs over the HUD and buttons** (Swift): red/green colour fringes and grain on HUD text, so text looks misprinted. CI/21-film-full, 22-live; crop S/film.png. SW Film.swift 51, GameScene relayout 82-88 (whole scene is the effect node; HUD lives in `front`, line 20). Visible whenever Film is Soft/Full.\n\n## C. Level 1 set pieces")
# renumber rows after insertion
def ren2(text):
    out=[];n=0
    for line in text.split('\n'):
        m=re.match(r'^(\d+)\. \*\*',line)
        if m: n+=1; line='%d. **'%n+line[m.end():]
        out.append(line)
    return '\n'.join(out)
s=ren2(s)
# tighten floor
rep("the counter strip is painted, but its lower part is flat teal with a hard black line (Swift),","the counter strip is painted; any part below it is flat teal with a hard black line (from code; CI frames show the strip art reaching the screen bottom),")
rep("SW baked drawer_0..6.png, drawBackdrop 332-339.","SW baked drawer_0..6.png, drawBackdrop 332-339. Swift differs: CI/play-00001 has the painted counter strip under the drawer, browser l1-000 has the brown drawer floor.")
# visibility tags
tags={'**Old Sack':'x 524 (arena, whole boss fight; far copies x 206-500)','**Teacups':'x 334-383, a long set piece','**Spoon seesaw':'x 30, first minute','**Crust bowl':'x 190, one lesson','**Shaker web':'x 161 and tin 323','**Sleeper':'x 490, brief','**Sugar cube':'cube x 76, lid 356, flour/dune at the boss 519-536; medium','**End door':'x 536, last seconds','**Ledges':'many, whole level','**Cog and ribbon':'76 cogs, constant','**Shots of UI':'at each hint and hit','**Opening cutscene':'first run, about the first thing seen','**Title, menu':'every launch and clear','**Title card':'start of boss levels','**L2 platforms':'all of Level 2','**L3:':'all of Level 3','**Boss attacks':'boss fights 6, 9, 12, 15','**L4-5':'occasional','**Painted backdrops':'all the time in L2 and L4-15'}
lines=s.split('\n')
for i,l in enumerate(lines):
    for k,v in tags.items():
        if re.match(r'^\d+\. ',l) and k in l: lines[i]=l+' Seen: '+v+'.'
s='\n'.join(lines)
# unseen art
rep("## Also off","## More code-drawn elements (from code, not captured)\n- JS game.js: drawDresserEdges 3116 (flat wood frame in the zoom-out), drawPickupMoment 3412, drawCrumbs 3579 (gold polygons), drawRefuseMark 3626, drawCarryArms 3725, drawSwapChip 3742, drawChalkHint 3935, drawIris 4226, drawClearArt 4331. level1.js drawZ 106. level5.js dressform 34.\n- Source art named above but not viewed, and not checked for third-party likeness: fx_10, fx_02, mrs_brewster_idle_talk_4f, act2-5 platform kits, Art/Reference 02, 10, 24.\n\n## Also off")
rep("pale blue grid glass,","pale blue grid panel,")
rep("good, but mirrored tiling","L3 and others: good, but mirrored tiling")
rep("L3 and others: good","good (L3's blurred kitchen too, l3-000)")  if False else None
rep("## Coverage limits","## Coverage limits\n- CI frames play-11580, 17520, 18660, 20400, 24540, 28560, 30200, 30-results and 41-ipad-play are blank (white/black), 07080 grey; only 6 of 14 play frames have a picture. Good frames sit between blank ones, so at least partly a capture problem; unverified.\n- 40-ipad-title is portrait with the landscape app letterboxed between large black bars; capture orientation or app sizing, unverified.\n- shots3/levels.png is just the menu (the click failed): browser House, Settings and How to Play are uncaptured.")
open(p,'w').write(s)
