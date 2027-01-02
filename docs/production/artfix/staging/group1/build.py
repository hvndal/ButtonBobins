"""Group 1: weapons, effects, pickups. Only cuts, keys, recolours and composes existing art.
Run: python3 -I build.py   (writes ../staging/group1/)"""
import sys, os, json, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from PIL import ImageEnhance, ImageChops
OUT="/tmp/claude-0/s/310881475680/scratchpad/artfix/staging/group1/"
for d in ('art','baked','fx','later','hud'): os.makedirs(OUT+d, exist_ok=True)
HEAD=subprocess.run(['git','-C',REPO,'rev-parse','HEAD'],capture_output=True,text=True).stdout.strip()
M=[]
GS="ButtonBobbin/Game/GameScene.swift"
def save(path, im, source, sizeKL, anchor, plug, note='', cap=380, up=1.0):
    """sizeKL = (w,h) of the whole canvas in KL. Never upscales; downsamples above cap px/KL."""
    ppk=im.width/sizeKL[0]
    if ppk>cap and not note.startswith('dropin'):
        s=cap/ppk; im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.LANCZOS)
    im=tidy(im)
    p=OUT+path
    if p.endswith('.webp'): im.save(p,lossless=True)
    else: im.save(p)
    M.append(dict(name=path, source=source, size_KL=[round(v,3) for v in sizeKL], px=list(im.size), px_per_KL=round(im.width/sizeKL[0]),
                  anchor_note=anchor, plugs_in=plug, upscaled_on_disk=round(up,2), note=note.replace('dropin ','')))
    return im
def anim(prefix, ims, source, side, anchor, plug, note=''):
    for i,im in enumerate(ims): save(f'fx/{prefix}_{i+1}.png', im, source, (side,side*ims[0].height/ims[0].width), anchor, plug, note)
def framesq(key, idx, keepmin=12):
    return pad_square([erode(frame(key,i,minarea=keepmin),0) for i in idx])

# ---------------- shots ----------------
L_SHOT=f"{GS}:488 drawShots (replaces assets.disc 'shot.*'); rotate to atan2(vy,vx); art points +x"
def main_part(im, minfrac=0.25):
    cs=label(np.array(im)[:,:,3]>30); big=max(sum(e-s for _,s,e in c) for c in cs)
    return trim(keep(im, lambda x,y,a,b: a>=big*minfrac))
teal=main_part(frame('fx_05',1)); coral=main_part(frame('fx_05',0))
brass=ramp(coral,[(0,(27,20,16)),(.25,(104,68,24)),(.55,(201,154,58)),(.8,(240,205,110)),(1,(255,244,214))])
def spin(b):
    out=[]
    for ang,sq in ((0,1),(40,.7),(80,1),(120,.7)):
        r=b.rotate(-ang,resample=Image.BICUBIC,expand=True)
        out.append(r.resize((max(1,int(r.width*sq)),r.height),Image.LANCZOS))
    return pad_square(out)
anim('shot_flick', spin(teal), 'pack fx_05 f2 (teal button), rotate + squash', 0.34, 'centre', L_SHOT, 'canvas 0.34 KL, button ~0.3; 4 frames, advance every 2 render frames. Hit diameter is only 0.17 KL (radiusPt 16): art is 1.8x the hit circle')
anim('shot_flickex', spin(brass), 'pack fx_05 f1 recoloured brass', 0.25, 'centre', L_SHOT, 'Shot.Kind.button (EX volley). Hit diameter 0.17 KL. Adjacent shots are 3 degrees apart: at 0.25 KL they separate after about 5 KL of flight; the spread is tuning (combat.flick.ex.spreadDeg)')
# peppercorn: one bead with its speed lines, recoloured brown-amber, pointing +x
BROWN=[(0,(27,18,12)),(.28,(92,50,24)),(.55,(168,104,52)),(.8,(232,184,112)),(1,(252,232,190))]
corn=trim(keep(sheet('wpn_10').crop((1012,203,1056,242)), lambda x,y,a,b: a>300))
corn=ramp(corn,[(0,(22,14,10)),(.15,(52,30,18)),(.32,(138,82,44)),(.5,(190,126,70)),(.7,(236,190,124))])
trail=sheet('wpn_13').crop((520,312,549,362))
trail=ramp(trail,BROWN).crop((0,8,29,42))
trail.putalpha(trail.getchannel('A').point(lambda v:int(v*.8)))
bead=Image.new('RGBA',(corn.width+24,corn.height)); bead.alpha_composite(trail.resize((30,corn.height-8)),(0,4)); bead.alpha_composite(corn,(24,0))
side=0.15*bead.width/bead.height
save('fx/shot_pepper.png', bead, 'pack wpn_10 f4 satellite lobe (x1012..1056,y203..242) recoloured as a lumpy peppercorn, short speed lines from wpn_13 bead trail', (side,0.15), 'centre of corn (right end)', L_SHOT, 'anchorPoint x ~0.68 so the corn sits on the shot position. Hit diameter 0.15 KL (radiusPt 14), matches')

# flick shot breaking up
def teal_button(im):
    h,sat,v=[np.array(c).astype(int) for c in im.convert('RGB').convert('HSV').split()]
    t=np.array(ramp(im,[(0,(27,20,16)),(.3,(22,84,96)),(.55,(38,150,160)),(.78,(96,196,198)),(1,(226,242,226))]))
    a=np.array(im); sel=(h<48)&(sat>22)&(v>70); a[sel,:3]=t[sel,:3]; return Image.fromarray(a)
L_BRK=f'{GS}:483 new: where a shot dies (Combat.swift shotsTick, dead = true); 2 render frames each'
gold=pad_square([frame('fx_05',2),frame('fx_05',3)])
anim('break', [teal_button(g) for g in gold], 'pack fx_05 f3, f4, button recoloured teal', 0.6, 'centre', L_BRK, 'flick shot (teal)')
anim('breakex', gold, 'pack fx_05 f3, f4', 0.7, 'centre', L_BRK, 'EX volley shot (gold)')
# ---------------- muzzle / impact / puffs ----------------
L_MZ=f"{GS}:499-505 muzzle (same keys; add zRotation = aim instead of flip)"
mz=pad_square([amberize(frame('fx_04',i)) for i in (0,1)],2)
for i,n in enumerate(('muzzle_1','muzzle_2')):
    save(f'fx/{n}.png', mz[i], f'pack fx_04 f{i+1} at native size, coral to amber; both on one shared canvas', (0.68,0.68), 'centre', L_MZ+'; overrides the art.json entry for Swift only')
pm=frame('fx_04',1)
pm=pad_square([ramp(pm,[(0,(27,18,12)),(.35,(110,62,28)),(.62,(196,124,48)),(.84,(240,194,108)),(1,(250,242,214))])],2)[0]
save('fx/muzzle_pepper.png', pm, 'pack fx_04 f2 recoloured brown-amber', (0.72,0.72), 'centre', f'{GS}:503 use when gunAmmo != nil; draw 0.50 KL at x + facing*0.80')
hit=[amberize(frame('fx_02',i)) for i in range(4)]
anim('hit', pad_square(hit), 'pack fx_02 f1-f4, coral rim to amber', 1.25, 'centre',
     f"{GS}:483 new: on damage spawn (Core needs an impact event at Combat.swift shotsTick, ~'e.nudgeF = frame'); flick/pin = 1 then 4, pepper = 2 then 4, kill = 3 then 4",
     'shared canvas keeps native relative sizes: f1 is the small spark (~0.3 KL), f2/f3 about 1 KL. 2 render frames each')
puff=main_part(frame('fx_06',0),0.2)
dustc=ramp(puff,[(0,(40,28,20)),(.45,(140,116,90)),(.75,(206,188,154)),(1,(243,230,196))])
pepc=ramp(puff,[(0,(27,18,12)),(.45,(98,58,30)),(.75,(172,114,62)),(1,(232,190,126))])
for n,im,pl,nt in (('puff',dustc,f"{GS}:607 burst(): texture 'puff' (flick kill), size 0.4 KL",'dust/lint cream-brown, never grey'),
                   ('puff_pepper',pepc,f"{GS}:607 burst(): texture 'puffP', size 0.45 KL; also pepper impact",'')):
    save(f'fx/{n}.png', im, 'pack fx_06 f1 recoloured', (0.4*im.width/im.height,0.4), 'centre', pl, nt)
# landing dust: bottom aligned
def near(f):
    cs=label(np.array(f)[:,:,3]>30); main=max(cs,key=lambda c:sum(e-s for _,s,e in c))
    x0=min(s for _,s,e in main); x1=max(e for _,s,e in main); m=(x1-x0)*.25+40
    return trim(keep(f, lambda x,y,a,b: x0-m<x<x1+m))
fr=[near(frame('fx_01',i)) for i in range(4)]; W=max(f.width for f in fr)+8; H=max(f.height for f in fr)+8
for i,f in enumerate(fr):
    c=Image.new('RGBA',(W,H)); c.alpha_composite(f,((W-f.width)//2,H-4-f.height))
    save(f'fx/dust_{i+1}.png', c, f'pack fx_01 f{i+1}', (1.9,1.9*H/W), 'bottom centre = feet', f"{GS}:506-516 dust (replaces 5 discs); 12 sim frames, 3 per drawing")
fr=[frame('fx_03',i) for i in range(4)]
anim('dash', pad_square(fr), 'pack fx_03 f1-f4', 1.9, 'right edge at the pair centre, flip with facing', f"{GS}:550 drawPlayer, behind 'pair' (z 19) while purr.dashLeft > 0")
anim('collect', pad_square([amberize(frame('mfx_05',i)) for i in range(4)]), 'pack mfx_05 f1-f4 (parry sparkle), coral to amber', 0.85, 'centre', f"{GS}:620 ring(): replaces 'cogring' disc", 'Reduce flashing: show frame 4 only')
st=frame('fx_08',1); save('fx/stars.png', st, 'pack fx_08 f2', (0.8,0.8*st.height/st.width), 'bottom centre above head', f"{GS}:420-433 draw when e.state == .stunned/.knocked")
bang=amberize(frame('mfx_06',1))
save('fx/tell.png', bang, 'pack mfx_06 f2, coral to amber', (0.55*bang.width/bang.height,0.55), 'bottom centre, startleMarkKL above sprite', f"{GS}:364 bunny wake (startleF) and boss tells; no code '!' exists in Swift today")

# ---------------- sneeze cloud ----------------
PEPCLOUD=[(0,(27,18,12)),(.4,(84,50,28)),(.68,(148,96,54)),(.85,(186,132,80)),(1,(222,180,122))]
p1=ramp(main_part(frame('fx_06',0),.2),PEPCLOUD); p2=ramp(main_part(frame('fx_06',1),.2),PEPCLOUD)
lobe=ramp(trim(keep(sheet('wpn_10').crop((1012,203,1056,242)), lambda x,y,a,b: a>300)),[(0,(22,14,10)),(.2,(84,50,28)),(.4,(148,96,54)),(.6,(190,140,88))])
def cluster(flipped):
    C=Image.new('RGBA',(392,392))
    # (puff, scale, centre x, centre y, flip)   back to front
    layout=[(p2,1.15,140,130,1),(p2,1.2,250,140,0),(p1,1.2,305,225,1),(p1,1.15,90,220,0),(p2,1.25,200,190,flipped),
            (p2,1.0,135,260,0),(p2,1.05,258,262,1),(p1,1.1,200,285,flipped)]
    for im,k,x,y,fl in layout:
        t=im.transpose(Image.FLIP_LEFT_RIGHT) if fl else im
        t=t.resize((int(t.width*k),int(t.height*k)),Image.LANCZOS); C.alpha_composite(t,(x-t.width//2,y-t.height//2))
    for k,x,y in ((1.1,48,110),(.8,345,120),(.9,335,330),(.7,60,310),(.6,200,50)):
        t=lobe.resize((int(lobe.width*k),int(lobe.height*k)),Image.LANCZOS); C.alpha_composite(t,(x-t.width//2,y-t.height//2))
    return C
for i in (0,1):
    save(f'fx/cloud_{i+1}.png', cluster(i), 'pack fx_06 f1/f2 puffs + wpn_10 lobes, clustered and recoloured pepper brown', (1.9,1.9), 'centre of Cloud rect', f"{GS}:490-498 clouds (one sprite replaces 5 discs; swap 1/2 on twos, scale 0.92-1.05)")

# ---------------- held gun + pickup ----------------
shk=Image.open(APP+'art/shaker.png').convert('RGBA')
held=trim(erode(keep(shk.crop((0,0,162,121)), lambda x,y,a,b: a>200),1))
side=266; c=Image.new('RGBA',(side,side)); h=int(0.45/0.72*side); hh=held.resize((round(held.width*h/held.height),h),Image.LANCZOS)
c.alpha_composite(hh,((side-hh.width)//2,(side-h)//2))
save('baked/mill.png', c, 'shipped shaker.png with its tile cut off (rows 0..121), cap up', (1.4,1.4), 'centre (grip)', f"{GS}:589-600 (same name, same box -0.7..0.7: no code change). Change lines 588 and 599: held size 0.66 x 0.66, centre = (x - facing*0.015, y + 0.52 KL) for every rider pose except rider_throw_3 (-0.09, 0.53), rider_jump_3 (-0.11, 0.55), rider_jump_1 (-0.03, 0.54), rider_hurt_1 hide; drop the extra -0.08. Render-only muzzle: draw flash at (x + facing*0.80, y + 0.675), 0.50 x 0.50 KL (sim muzzleX is 0.62 ahead), and do not draw shots while |shot.x - pair.x| < 0.55", 'INTERIM for the wooden mill. Held length about 0.41 KL at draw size 0.66; toss draws it large and soft for 1.5 s', 10**9, up=h/held.height)
# asleep shaker: same canvas as set_shaker
aw=Image.open(APP+'baked/set_shaker.png').convert('RGBA')
box=bbox(aw)
t_=np.array(aw).astype(float); l_=t_[:,:,:3].mean(axis=2,keepdims=True)/255.
t_[:,:,:3]=t_[:,:,:3]*.38+np.array([179,154,124.])*np.clip(l_*1.25+.08,0,1.1)*.62
sleepy=Image.fromarray(np.clip(t_,0,255).astype('uint8'))
def key_grey(im,tol=16):
    a=np.array(im.convert('RGBA')); bg=np.median(a[:3,:,:3].reshape(-1,3),axis=0)
    d=np.abs(a[:,:,:3].astype(int)-bg).max(axis=2); a[:,:,3]=np.where(d<tol,0,np.where(d<tol+14,(d-tol)*255//14,255)); return Image.fromarray(a)
web=key_grey(Image.open(REF+'22-platform-kit-acts-iii-v.png').crop((1828,952,2028,1188)))
web=trim(keep(web, lambda x,y,a,b: b[1]<60 and a>500))
web=ramp(web,[(0,(40,28,20)),(.5,(170,150,120)),(1,(250,240,214))])
bw,bh=box[2]-box[0],box[3]-box[1]
s=bh*1.08/web.height; wb=web.resize((int(web.width*s),int(web.height*s)),Image.LANCZOS)
sleepy.alpha_composite(wb,(box[2]-int(wb.width*.92), box[1]-int(bh*.06)))
sm=wb.resize((int(wb.width*.62),int(wb.height*.62)),Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT)
sleepy.alpha_composite(sm,(box[0]-int(bw*.06), box[1]+int(bh*.16)))
# coral stitched tag: dashes cut from the REF 21 red thread line, laid in an arc (design-v3: coral carries a stitched dash)
th=key_grey(Image.open(REF+'21-platform-kit-acts-i-ii.png').crop((300,1020,700,1048)))
th=trim(keep(th, lambda x,y,a,b: a>100))
dash=th.crop((0,0,34,th.height)); dash=dash.resize((22,9),Image.LANCZOS)
cx=(box[0]+box[2])/2
import math
for k in range(-2,3):
    ang=k*22
    d=dash.rotate(-ang,expand=True,resample=Image.BICUBIC)
    x=cx+math.sin(math.radians(ang))*bw*.55; y=box[1]+bh*.22-math.cos(math.radians(ang))*bh*.32
    sleepy.alpha_composite(d,(max(0,int(x-d.width/2)),max(0,int(y-d.height/2))))
V=(3.2,aw.height/aw.width*3.2)
save('baked/set_shaker_asleep.png', sleepy, 'set_shaker.png tinted taupe #b39a7c 0.62 + REF 22 corner web (1828,952,2028,1188) x2 + coral dashes from REF 21 thread line', V, 'same world box as shipped (x 160.4..163.6, y 0.4..2.3)', f"{GS}:417 (same name: no code change)", 'dropin replaces dashed frame and scribble', 10**9)
# empty stand after the gun is tossed
m=Image.new('L',aw.size,0); ImageDraw.Draw(m).rectangle((0,box[1]+int(bh*.70),aw.width,aw.height),fill=255)
emp=aw.copy(); emp.putalpha(ImageChops.multiply(aw.getchannel('A'),m))
save('baked/set_shaker_empty.png', emp, 'set_shaker.png, tile stand only', V, 'same world box', f"{GS}:417 use after game.millEver (today the shaker stays on the shelf AND is in his paws)", 'optional; needs art.json entry copied from set_shaker', 10**9)

# ---------------- pickups ----------------
def clean(n, minarea):
    im=Image.open(APP+'art/'+n+'.png').convert('RGBA')
    return erode(keep(im, lambda x,y,a,b: a>=minarea),1)
cog=clean('cog',400); edge=clean('cog_edge',220); rib=clean('ribbon',600)
for n,im,h in (('cog',cog,0.56),('cog_edge',edge,0.56),('ribbon',rib,0.72)):
    save(f'art/{n}.png', im, f'shipped {n}.png, white specks removed, alpha eroded 1px', (h*im.width/im.height,h), 'as today (feet = y - h/2)', f"{GS}:386-392 (same keys and pixel sizes; goes in through export_block.js, so the slicer outputs in web-playtest stay untouched)", 'dropin ', 10**9)
dim=ImageEnhance.Brightness(ImageEnhance.Color(rib.convert('RGB')).enhance(0.25)).enhance(0.5).convert('RGBA'); dim.putalpha(rib.getchannel('A').point(lambda v:int(v*.85)))
save('hud/ribbon_dim.png', dim, 'ribbon darkened', (0.5,0.5*dim.height/dim.width), 'top left', f"{GS}:652-655 HUD ribbon slots (replaces fill 'rib')")
# bell: cut inside its ink outline, then warm silver
def bell():
    im=frame('wpn_17',0,minarea=200); a=np.array(im)
    lum=a[:,:,0]*.3+a[:,:,1]*.59+a[:,:,2]*.11
    passable=((a[:,:,3]<128)|(lum>120))
    passable=np.pad(passable,1,constant_values=True)
    flood=Image.fromarray((passable*255).astype('uint8')).copy(); ImageDraw.floodfill(flood,(0,0),128)
    inside=np.array(flood)[1:-1,1:-1]!=128
    al=Image.fromarray((inside*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    im.putalpha(ImageChops.multiply(im.getchannel('A'),al.filter(ImageFilter.GaussianBlur(.6))))
    return trim(keep(im, lambda x,y,a,b: a>500))
bl=ramp(bell(),[(0,(27,20,16)),(.3,(70,62,54)),(.52,(134,124,108)),(.74,(207,200,184)),(1,(250,242,222))])
save('fx/bell.png', bl, 'pack wpn_17 f1 bell, halo removed, warm silver', (0.12*bl.width/bl.height,0.12), 'top centre (hangs)', f"{GS}:583-587 (replaces 'bell' disc). Suggested bell centre y = y + body*0.57*squash, x = x - facing*(0.14 - b*0.075), z 21: the scarf, not beside his head", 'three in a row')

# ---------------- HUD / pocket icons ----------------
def icon(im, n=192):
    im=trim(im); s=(n-8)/max(im.size); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    c=Image.new('RGBA',(n,n)); c.alpha_composite(im,((n-im.width)//2,(n-im.height)//2)); return c
for n,im,src in (('icon_flick',teal,'fx_05 f2'),('icon_pepper',held,'shaker.png')):
    save(f'hud/{n}.png', icon(im,192 if n=='icon_flick' else 128), src, (0.48,0.48), 'centre', f"{GS}:689-692 Pocket pick on title card / HUD gun slot")

# ---------------- later guns (not in Swift yet) ----------------
def later(n, im, src, h, note=''):
    save(f'later/{n}.png', im, src, (h*im.width/im.height,h), 'centre; art points +x' , 'web-playtest only / future levels', note)
r20=Image.open(REF+'20-throwables-pickups-prop-sheet.png').convert('RGB')
def r20cut(box):
    im=key_grey(r20.crop(box)); return erode(trim(keep(im, lambda x,y,a,b: a>400)),1)
later('thread_spool', main_part(frame('wpn_03',0),.2), 'pack wpn_03 f1', 0.6)
def aqua(im):
    a=im.getchannel('A'); h,s,v=im.convert('RGB').convert('HSV').split(); hn=np.array(h); sn=np.array(s); vn=np.array(v)
    sel=((hn<20)|(hn>235))&(sn>50)&(vn>170); hn=np.where(sel,122,hn).astype('uint8'); sn=np.where(sel,(sn*.6),sn).astype('uint8')
    o=Image.merge('HSV',(Image.fromarray(hn),Image.fromarray(sn),v)).convert('RGB').convert('RGBA'); o.putalpha(a); return o
for i,k in enumerate((1,2)): later(f'thread_shot_{i+1}', aqua(frame('wpn_15',k)), f'pack wpn_15 f{k+1}, coral wisps to aqua', 0.35)
def unpink(im): return ramp(im,[(0,(27,20,16)),(.4,(74,128,124)),(.65,(169,216,208)),(.85,(232,236,214)),(1,(250,242,222))])
later('soap_shot', unpink(r20cut((912,184,1052,400))), 'REF 20 soap, pink to aqua', 0.52)
later('soap_pickup', r20cut((820,572,1156,796)), 'REF 20 soap dish', 0.8)
for i in range(3): later(f'match_{i+1}', frame('wpn_05',i,minarea=40) if i!=1 else trim(keep(frame('wpn_05',i), lambda x,y,a,b: x<frame('wpn_05',i).width*.55)), f'pack wpn_05 f{i+1}', 0.9, 'f1 unlit, f2 lit, f3 flame jet')
later('match_pickup', r20cut((40,496,296,788)), 'REF 20 match tin', 0.9)
later('cork_shot', r20cut((1700,224,1808,384)), 'REF 20 cork', 0.33)
later('cork_pickup', r20cut((1676,520,2016,788)), 'REF 20 cork tin', 0.9)
nd=frame('wpn_08',0)
# top needle: eye part right of the ribbon plus the sharp tip left of it, joined without the ribbon
def row(x0,x1):
    return trim(main_part(nd.crop((int(nd.width*x0),int(nd.height*.36),int(nd.width*x1),int(nd.height*.46))),.5))
eye=row(.44,1.0).transpose(Image.FLIP_LEFT_RIGHT); tip=row(0,.31).transpose(Image.FLIP_LEFT_RIGHT)
th_=tip.resize((tip.width,round(eye.height*.8)),Image.LANCZOS) if tip.height>eye.height else tip
needle=Image.new('RGBA',(eye.width+th_.width-6,max(eye.height,th_.height)))
needle.alpha_composite(eye,(0,(needle.height-eye.height)//2)); needle.alpha_composite(th_,(eye.width-6,(needle.height-th_.height)//2))
later('needle_shot', needle, 'pack wpn_08 f1 top needle, both halves joined with the ribbon cropped out, points +x', 0.07)
later('spring_shot', main_part(frame('wpn_11',0),.2), 'pack wpn_11 f1 coil', 0.55)


# ---------------- manifest: sources, anchors, scale, art.json ----------------
T='/tmp/claude-0/s/310881475680/scratchpad/pack/Art/Pack/transparent_sprites/'
def pk(key,*frames):
    f=glob.glob(T+'*__'+key+'_*')[0]
    boxes=[]
    for i in frames:
        im=sheet(key); w=im.width/4
        boxes.append(list(bbox(keep(im, lambda x,y,a,b: int(x//w)==i and a>=12))))
    return dict(file=f, boxes_LTRB=boxes)
def fl(path,box=None): return dict(file=path, boxes_LTRB=[box] if box else 'whole file')
R20=REF+'20-throwables-pickups-prop-sheet.png'; R21=REF+'21-platform-kit-acts-i-ii.png'; R22=REF+'22-platform-kit-acts-iii-v.png'
def sources(n):
    b=n.split('/')[1].rsplit('.',1)[0]; i=int(b[-1])-1 if b[-1].isdigit() else 0
    stem=b.rsplit('_',1)[0] if b[-1].isdigit() else b
    if stem=='shot_flickex': return [pk('fx_05',0)]
    if stem=='shot_flick': return [pk('fx_05',1)]
    if b=='shot_pepper': return [pk('wpn_10') | {'boxes_LTRB':[[1012,203,1056,242]]}, pk('wpn_13') | {'boxes_LTRB':[[520,320,549,354]]}]
    table={'break':('fx_05',[2,3]),'breakex':('fx_05',[2,3]),'hit':('fx_02',[0,1,2,3]),'dust':('fx_01',[0,1,2,3]),'dash':('fx_03',[0,1,2,3]),'collect':('mfx_05',[0,1,2,3]),
           'thread_shot':('wpn_15',[1,2]),'match':('wpn_05',[0,1,2])}
    if stem in table: k,f=table[stem]; return [pk(k,f[i])]
    one={'muzzle_pepper':('fx_04',1),'puff':('fx_06',0),'puff_pepper':('fx_06',0),'stars':('fx_08',1),'tell':('mfx_06',1),'bell':('wpn_17',0),
         'icon_flick':('fx_05',1),'thread_spool':('wpn_03',0),'needle_shot':('wpn_08',0),'spring_shot':('wpn_11',0)}
    if b in one: return [pk(*one[b])]
    if stem=='cloud': return [pk('fx_06',0,1), pk('wpn_10') | {'boxes_LTRB':[[1012,203,1056,242]]}]
    if b in ('muzzle_1','muzzle_2'): return [pk('fx_04',int(b[-1])-1)]
    if b in ('cog','cog_edge','ribbon'): return [fl(WEB+b+'.png')]
    if b=='ribbon_dim': return [fl(WEB+'ribbon.png')]
    if b in ('mill','icon_pepper'): return [fl(WEB+'shaker.png',[0,0,162,121])]
    if b=='set_shaker_empty': return [fl(APP+'baked/set_shaker.png')]
    if b=='set_shaker_asleep': return [fl(APP+'baked/set_shaker.png'), fl(R22,[1828,952,2028,1188]), fl(R21,[300,1020,700,1048])]
    boxes={'soap_shot':[912,184,1052,400],'soap_pickup':[820,572,1156,796],'match_pickup':[40,496,296,788],'cork_shot':[1700,224,1808,384],'cork_pickup':[1676,520,2016,788]}
    return [fl(R20,boxes[b])]
for m in M:
    m['source_files']=sources(m['name'])
    nm=m['name']
    ax,ay=0.5,0.5
    if nm=='fx/shot_pepper.png': ax=0.68
    if nm.startswith('fx/dust_'): ax,ay=0.5,round(4/m['px'][1],3)
    if nm in ('fx/stars.png','fx/tell.png'): ay=0.0
    if nm=='fx/bell.png': ay=1.0
    if nm.startswith('fx/dash_'): ax=0.85
    m['anchorPoint']=[ax,ay]
    native=m['px_per_KL']/m['upscaled_on_disk']
    m['screen_scale_vs_native']=dict(iphone_3x=round(200/native,2), ipad_12_9=round(281/native,2))
json.dump(dict(repo_head=HEAD, units='size_KL = whole canvas. View 5.832 KL tall, pair 1.35 KL. anchorPoint is SpriteKit (0,0 = bottom left). screen_scale_vs_native above 1.25 (0.8 min for pack FX) is outside the direction caps. Line numbers: working tree at HEAD plus the other agent\'s uncommitted edit; match by symbol.', assets=M), open(OUT+'manifest.json','w'), indent=1)
# ready art.json entries (key = the name Assets.art() is called with)
frag={}
worldbox={'set_shaker_asleep','set_shaker_empty'}
cur=json.load(open(APP+'art.json'))
for m in M:
    d,f=m['name'].split('/'); key=f.rsplit('.',1)[0]
    if d=='later': continue
    if key in worldbox:
        e=dict(cur['set_shaker']); e['file']='baked/'+f
    else:
        e=dict(file='art/'+f, w=m['px'][0], h=m['px'][1], ref=0, ax=0, ay=0)
        pass
    frag[key]=e
json.dump(frag, open(OUT+'art_fragment.json','w'), indent=1)
print(len(M),'assets')
for m in M: print(m['name'],m['px'],m['px_per_KL'])
