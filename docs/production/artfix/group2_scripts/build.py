# Interface assets cut/keyed/recoloured/composed from existing art only. Run: python3 -I build.py
import json, subprocess, sys, site; sys.path.append(site.getusersitepackages())  # scipy lives there; -I drops it
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi
A='/tmp/claude-0/s/310881475680/scratchpad/artfix'; OUT=A+'/staging/group2/'
REPO='/home/user/ButtonBobins'; REF=REPO+'/Art/Reference/'; WEB=REPO+'/web-playtest/assets/art/'
PACK='/tmp/claude-0/s/310881475680/scratchpad/pack/Art/Pack/'; TS=PACK+'transparent_sprites/'
INK=(27,20,16); CREAM=(243,230,196); GOLD=(201,154,58); NAVY=(20,28,48); SILVER=(207,200,184)
def load(p): return Image.open(p).convert('RGBA')
def arr(im): return np.array(im).astype(float)
def img(a): return Image.fromarray(np.clip(a,0,255).astype('uint8'),'RGBA')
def lum(a): return a[...,0]*.299+a[...,1]*.587+a[...,2]*.114
def trim(im,p=2):
    b=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
    return im.crop((max(0,b[0]-p),max(0,b[1]-p),min(im.width,b[2]+p),min(im.height,b[3]+p)))
def fit(im,h): return im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
def duotone(im,dark,light,gamma=1.0,lo=None,hi=None):
    a=arr(im); l=lum(a); m=a[...,3]>40
    lo=np.percentile(l[m],3) if lo is None else lo; hi=np.percentile(l[m],97) if hi is None else hi
    t=np.clip((l-lo)/max(1,hi-lo),0,1)[...,None]**gamma
    a[...,:3]=np.array(dark)*(1-t)+np.array(light)*t
    return img(a)
def toward(im,col,mix,mul=1.0,alpha=1.0):
    a=arr(im); a[...,:3]=a[...,:3]*mul*(1-mix)+np.array(col)*mix; a[...,3]*=alpha; return img(a)
def flood_key(im,is_bg,erode=1,largest=True):
    """alpha=0 for background-looking pixels connected to the border."""
    a=arr(im); bg=is_bg(a)
    lab,_=ndi.label(bg)
    edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    fg=~np.isin(lab,list(edge))
    if largest:
        l2,n=ndi.label(fg)
        if n>1: fg=l2==1+np.argmax(ndi.sum(fg,l2,range(1,n+1)))
    if erode: fg=ndi.binary_erosion(fg,iterations=erode)
    al=np.array(Image.fromarray((fg*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6))).astype(float)
    a[...,3]=np.minimum(a[...,3],al); return img(a)
MAN=[]
def save(name,im,source,size,anchor,plug,notes='',extra=None):
    im.save(OUT+name+'.png')
    e=dict(name=name,file=name+'.png',px=[im.width,im.height],source=source,size_game_units=size,anchor=anchor,plug=plug,notes=notes)
    if extra: e.update(extra)
    MAN.append(e); return im

# ---------- line numbers, read only ----------
def ln(f,pat):
    t=open(REPO+'/ButtonBobbin/'+f).read().split('\n')
    for i,l in enumerate(t,1):
        if pat in l: return 'ButtonBobbin/%s:%d (%s)'%(f,i,pat.strip())
    return 'ButtonBobbin/%s (%s not found)'%(f,pat)
HEAD=subprocess.check_output(['git','-C',REPO,'rev-parse','--short','HEAD']).decode().strip()
HUD=ln('Game/GameScene.swift','private func drawHud()'); CARD=ln('Game/GameScene.swift','private func drawCard()')
BELL=ln('Game/GameScene.swift','for b in 0..<g.bells'); PADS=ln('Game/Controls.swift','let disc = SKSpriteNode(texture: brass()')
PAUSE=ln('Game/Controls.swift','pause = SKSpriteNode(color'); STICK=ln('Game/Controls.swift','ring.texture = Assets.shared.disc')
BRASS=ln('App/Menus.swift','private struct Brass'); MENUCARD=ln('App/Menus.swift','private struct MenuCard')
TITLE=ln('App/Menus.swift','struct TitleView'); ROOM=ln('App/Menus.swift','private func room'); PVIEW=ln('App/Menus.swift','struct PauseView'); RES=ln('App/Menus.swift','struct ResultsView')

# ---------- HUD glyphs ----------
def defringe(im):
    a=np.array(im); al=ndi.grey_erosion(a[...,3],size=3); a[...,3]=al; return Image.fromarray(a)
cog=save('hud_cog',fit(trim(defringe(load(WEB+'cog.png'))),96),'web-playtest/assets/art/cog.png','28x28 pt','left-centre of cog count',HUD,'downscaled 0.37x')
rib=fit(trim(defringe(load(WEB+'ribbon.png'))),96)
save('hud_ribbon_found',rib,'web-playtest/assets/art/ribbon.png','28x28 pt','centre',HUD,'one per ribbon, 3 in a row')
save('hud_ribbon_missing',toward(rib,(96,116,150),.6),'web-playtest/assets/art/ribbon.png','28x28 pt','centre',HUD,'darkened toward night navy (not grey: grey is the Hush)')

# ---------- purr gauge, 6 states ----------
src=load(REF+'12-ui-and-pickups-sheet.png').crop((1600,96,1888,384))
def cream(a): return ((a[...,0]>185)&(a[...,1]>150)&(lum(a)>165))
g=flood_key(src,cream,erode=1)
a=arr(g)
Z=[[(318,780),(445,790),(380,925),(320,860)],[(445,790),(535,785),(522,972),(380,925)],[(535,785),(630,760),(678,944),(522,972)],
   [(630,760),(715,690),(815,855),(678,944)],[(715,690),(770,620),(790,548),(920,635),(880,730),(815,855)]]
def zone(p):
    m=Image.new('L',(1152,1152),0); ImageDraw.Draw(m).polygon(p,fill=255); return np.array(m.resize((288,288),Image.LANCZOS))/255.
zs=[zone(p) for p in Z]
glass=np.clip(sum(zs),0,1)
a[...,:3]=np.where(glass[...,None]>.5,arr(src)[...,:3],a[...,:3]); a[...,3]=np.maximum(a[...,3],glass*255)
t=(lum(a)/255)[...,None]
unlit=np.array((14,18,30))+t*np.array((50,48,58))
for k in range(6):
    off=(np.clip(sum(zs[k:]),0,1) if k<5 else np.zeros_like(glass))[...,None]
    b=a.copy(); b[...,:3]=a[...,:3]*(1-off)+unlit*off
    save('hud_purr_%d'%k,fit(img(b),192),'Art/Reference/12-ui-and-pickups-sheet.png box (1600,96,1888,384)','64x64 pt (@2x 128 px; file is @3x)','centre',HUD,
         '%d of 5 pips lit; swap texture on g.purr.banked. Interim for design-v3 cat-face meter (HUMAN)'%k)

# ---------- soft pad ----------
def pad(w,h,op):
    m=Image.new('L',(w,h),0); ImageDraw.Draw(m).ellipse((w*.16,h*.18,w*.84,h*.82),fill=int(255*op))
    m=m.filter(ImageFilter.GaussianBlur(h*.11)); p=Image.new('RGBA',(w,h),(8,14,28,0)); p.putalpha(m); return p
save('hud_pad',pad(320,128,.62),'derived: blurred navy ellipse (not a drawing)','160x64 pt, stretch freely','centre, behind each HUD cluster',HUD,'DERIVED, no source art')

# ---------- scarf bell ----------
sheet=load(TS+'10_weapons_throwables__wpn_17_charge_bell_blast_transparent.png').crop((20,200,240,520))
al=np.array(sheet.getchannel('A'))
l2,n=ndi.label(al>8); big=l2==1+np.argmax(ndi.sum(al>8,l2,range(1,n+1)))
ys,xs=np.where(big); sheet=sheet.crop((xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3))
def glow(a): return (a[...,3]<60)|(lum(a)>150)
b=flood_key(sheet,glow,erode=0)
# the loop hole at the top keeps its own patch of glow
q=arr(b); hole=(lum(q)>170)&(q[...,2]>110)&(np.mgrid[0:q.shape[0],0:q.shape[1]][0]<q.shape[0]*.16)
q[hole,3]=0
# soft yellow halo: keep only what sits inside the ink silhouette
dark=(lum(q)<75)&(q[...,3]>128)
sil=ndi.binary_fill_holes(ndi.binary_closing(dark,iterations=2))
sil=ndi.binary_opening(sil); q[...,3]=np.where(sil&~hole,q[...,3],0)
bell=duotone(trim(img(q)),INK,(240,233,214),gamma=.9)
save('health_bell',fit(bell,72),'Art/Pack/10_weapons_throwables wpn_17 (transparent cut, frame 1)','0.14 KL wide x 0.16 KL tall (world space, not points)','top loop (0.5, 0.95 in SpriteKit), hung at the scarf knot',BELL,
     'glow removed, recoloured warm silver; hang three from the scarf knot; lost bell drops and bounces; current code puts them 0.32 KL behind Bobbin where they float, move the anchor to the scarf (about 0.08 KL behind, y 0.55-0.6 of body)')

# ---------- touch discs ----------
paw=defringe(load(WEB+'btn_paw.png'))
def blank(im):
    a=arr(im); H,W=a.shape[:2]; cy,cx=H/2-.5,W/2-.5
    yy,xx=np.mgrid[0:H,0:W]; r=np.hypot((xx-cx)/(W/2),(yy-cy)/(H/2))
    teal=(a[...,1]>a[...,0]+6)&(lum(a)>70)&(r<.72)
    mean=np.median(a[teal,:3],axis=0)
    # inner teal face: fill it, keeping the painted grain of a clean strip of the same face
    face=r<.665
    strip=a[int(H*.17):int(H*.245),int(W*.34):int(W*.66),:3]
    grain=strip-ndi.gaussian_filter(strip,(5,5,0))
    gy,gx=grain.shape[:2]
    tile=np.block([[1]]) if False else None
    big=np.concatenate([grain,grain[::-1]],0); big=np.concatenate([big,big[:,::-1]],1)
    big=np.tile(big,(H//big.shape[0]+1,W//big.shape[1]+1,1))[:H,:W]
    fill=mean+np.clip(big,-7,7)*.9
    w=np.clip((.665-r)/.03,0,1)[...,None]
    a[...,:3]=a[...,:3]*(1-w)+fill*w
    return img(a)
disc=blank(paw)
def recolour_face(im,col):
    a=arr(im); H,W=a.shape[:2]; yy,xx=np.mgrid[0:H,0:W]; r=np.hypot((xx-W/2+.5)/(W/2),(yy-H/2+.5)/(H/2))
    face=(r<.70)&(a[...,1]>=a[...,0]-4)&(lum(a)>45)
    m=np.median(lum(a)[face]); a[face,:3]=np.array(col)*(lum(a)[face]/m)[:,None]; return img(a)
def icon_on(base,icon,frac):
    out=base.copy(); ic=fit(icon,round(base.height*frac)); out.alpha_composite(ic,((out.width-ic.width)//2,(out.height-ic.height)//2)); return out
def frames(p):
    im=load(p); a=np.array(im)[...,3]>20; xs=np.where(a.any(0))[0]; segs=[]; s=xs[0]; q=xs[0]
    for v in xs[1:]:
        if v-q>14: segs.append((s,q)); s=v
        q=v
    segs.append((s,q))
    return [trim(im.crop((s,0,e+1,im.height))) for s,e in segs if e-s>20]
btnshot=frames(TS+'05_fx_pickups__fx_05_button_projectiles_transparent.png')[1]
throw_ic=duotone(btnshot,INK,(250,238,206),gamma=.75)
burst=frames(TS+'05_fx_pickups__fx_02_hit_impact_bursts_transparent.png')[0]
head_ic=duotone(burst,INK,(250,238,206),gamma=.55)
save('touch_jump',paw,'web-playtest/assets/art/btn_paw.png','jump disc: 110 pt (66 pt on phones, tuning touch.short)','centre',PADS,'as drawn; opacity from code')
save('touch_throw',icon_on(recolour_face(disc,(44,58,92)),throw_ic,.58),'btn_paw rim, paw cloned out, face recoloured night navy + pack fx_05 frame 2 recoloured cream','throw disc: 90 pt (54 pt phone)','centre',PADS)
save('touch_headbutt',icon_on(recolour_face(disc,(190,140,52)),head_ic,.66),'btn_paw rim, face recoloured brass + pack fx_02 frame 1 recoloured cream','special disc: 90 pt (54 pt phone)','centre',PADS)
save('touch_swap',defringe(load(WEB+'btn_swap.png')),'web-playtest/assets/art/btn_swap.png','swap disc: 70 pt (44 pt phone)','centre',PADS,'as drawn')
# pause: ink face, two cream counter tiles stood upright
dk=recolour_face(disc,(44,36,40))
face=load(REF+'21-platform-kit-acts-i-ii.png').crop((128,556,190,576)).rotate(90,expand=True).resize((24,80),Image.LANCZOS)
t=Image.new('RGBA',(34,92)); ImageDraw.Draw(t).rounded_rectangle((1,1,32,90),9,fill=INK+(255,))
fm=Image.new('L',face.size,0); ImageDraw.Draw(fm).rounded_rectangle((0,0,23,79),6,fill=255)
t.paste(face,(5,6),fm)
pz=dk.copy()
for dx in (-24,24): pz.alpha_composite(t,(pz.width//2+dx-t.width//2,pz.height//2-t.height//2))
save('touch_pause',pz,'btn_paw rim (face recoloured ink) + two bars of REF 21 counter tile (ink edge derived)','44 pt','centre',PAUSE,'replaces the square with two bars')
# stick
def annulus(im):
    a=arr(im); H,W=a.shape[:2]; yy,xx=np.mgrid[0:H,0:W]; r=np.hypot((xx-W/2+.5)/(W/2),(yy-H/2+.5)/(H/2))
    a[...,3]*=np.clip((r-.70)/.03,0,1)+np.clip((.70-r)/.03,0,1)*.18; return img(a)
save('touch_stick_ring',annulus(disc),'btn_paw rim, face made 18% see-through','diameter 128 pt (touch.stick.ringRadiusPx 64)','centre = touch origin',STICK,'1.2x native at @2x, 1.8x at @3x: a soft rim, acceptable at 40-60% alpha')
save('touch_stick_knob',recolour_face(disc,(190,140,52)),'btn_paw rim, face recoloured brass','diameter 44 pt','centre',STICK)

save('pocket_select',recolour_face(annulus(disc),(201,154,58)),'btn_paw rim','72 pt ring','centre',CARD,'shape cue behind the selected Pocket gun')

# ---------- art deco plaque (panels and buttons) from REF 10 ----------
title=load(REF+'10-title-screen.png')
BOX=(235,740,605,1015)
pts=[(285,40),(300,30),(340,30),(700,45),(745,27),(790,45),(1150,30),(1185,38),(1235,130),(1270,152),(1362,160),(1372,175),(1372,212),(1455,222),(1460,240),(1460,838),(1440,852),(1388,862),(1372,928),(1310,945),(1250,988),(1200,1062),(1175,1072),(760,1064),(740,1055),(720,1064),(300,1070),(285,1052),(250,990),(200,945),(132,930),(115,870),(42,856),(30,842),(30,218),(42,205),(104,200),(108,162),(126,150),(235,140),(268,112)]
def poly_mask(size,pts,s=4,blur=.7):
    m=Image.new('L',(size[0]*s,size[1]*s),0); ImageDraw.Draw(m).polygon(pts,fill=255)
    return m.resize(size,Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))
pq=title.crop(BOX); pq.putalpha(poly_mask(pq.size,pts))
# blank the lettering with a clean strip of the same black face
a=arr(pq)
strip=a[40:72,110:260,:3]; big=np.concatenate([strip,strip[::-1]],0); big=np.tile(big,(6,4,1))
x0,y0,x1,y1=30,72,342,202
m=Image.new('L',pq.size,0); ImageDraw.Draw(m).rectangle((x0,y0,x1,y1),fill=255); w=np.array(m.filter(ImageFilter.GaussianBlur(4)))[...,None]/255.
fill=a[...,:3].copy(); fill[y0-12:y1+12,x0-6:x1+6]=big[:y1-y0+24,:x1-x0+12]
a[...,:3]=a[...,:3]*(1-w)+fill*w
pq=trim(img(a),1)
save('plaque_blank',pq,'Art/Reference/10-title-screen.png box (235,740,605,1015)','native: 180x131 pt at @2x','centre',TITLE+'; '+CARD,'TAP TO PLAY cloned out; full ornament, do not stretch (use panel_9)')
# 9-slice version without the centre peaks
W,H=pq.size; C=86
N=128
_p=lum(arr(load(REF+'14-texture-painted-paper.png').crop((600,600,760,760))))
_p=_p-ndi.gaussian_filter(_p,4); _p=np.clip(_p*3.5/max(1e-3,_p.std()),-8,8)
def _wrap(x,ax):   # cross-fade the overlap so the 128 px period has no seam and no mirror symmetry
    x=np.moveaxis(x,ax,0); w=np.linspace(0,1,32)[:,None]; y=x[:N].copy(); y[:32]=x[:32]*w+x[N:N+32]*(1-w); return np.moveaxis(y,0,ax)
PAPER=_wrap(_wrap(_p,0),1)
def grain_face(im,period=N,off=(0,0)):
    a=arr(im); dark=(lum(a)<34)&(a[...,3]>250)
    l,n=ndi.label(dark); face=ndi.binary_fill_holes(l==l[a.shape[0]//2,a.shape[1]//2])
    col=np.median(a[face,:3],axis=0)+5; w=ndi.gaussian_filter(face.astype(float),.8)[...,None]
    g=np.array(Image.fromarray((PAPER+128).astype('uint8')).resize((period,period),Image.LANCZOS)).astype(float)-128
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]
    a[...,:3]=a[...,:3]*(1-w)+(col+g[(yy-off[0])%period,(xx-off[1])%period][...,None])*w
    return img(a)
def nine(im,C,mid=N):
    W,H=im.size; out=Image.new('RGBA',(C*2+mid,C*2+mid))
    xs=[(0,C,0,C),(96,100,C,C+mid),(W-C,W,C+mid,C*2+mid)]; ys=[(0,C,0,C),(100,104,C,C+mid),(H-C,H,C+mid,C*2+mid)]
    for sx0,sx1,dx0,dx1 in xs:
        for sy0,sy1,dy0,dy1 in ys:
            out.paste(im.crop((sx0,sy0,sx1,sy1)).resize((dx1-dx0,dy1-dy0),Image.BILINEAR),(dx0,dy0))
    return out
panel=grain_face(nine(pq,C),off=(C,C))
pq=grain_face(pq)
SL=lambda c:{'nine_slice':{'capInsets_px':{'left':c,'right':c,'top':c,'bottom':c},'capInsets_pt_at_2x':c/2,'mode':'tile'}}
save('panel_9',panel,'REF 10 plaque, corners kept, edges stretched','any card size >= %d pt square'%C,'9-slice',CARD+'; '+PVIEW+'; '+RES+'; '+HUD+' (caption, hint)','cream text on it (#f3e6c4)',SL(C))
def plate(name,im,note):
    p=im.resize((im.width//2,im.height//2),Image.LANCZOS)
    save(name,p,'REF 10 plaque, 9-sliced, half size','SwiftUI button, min 46 pt tall','9-slice (Image.resizable(capInsets:))',BRASS,note,SL(C//2))
    return p
plate('button_9_normal',panel,'normal')
plate('button_9_pressed',toward(panel,(190,90,40),.28,mul=1.25),'pressed: warm lit; also offset 2 pt in code')
plate('button_9_disabled',toward(panel,NAVY,.6,alpha=.85),'dim / unavailable')
def sized(w,h,scale):
    s=scale; base=panel; c=C
    d=round(c*s); big=Image.new('RGBA',(w,h))
    src=[(0,c),(c,base.width-c),(base.width-c,base.width)]
    for (sx0,sx1),(dx0,dx1) in zip(src,[(0,d),(d,w-d),(w-d,w)]):
        for (sy0,sy1),(dy0,dy1) in zip(src,[(0,d),(d,h-d),(h-d,h)]):
            big.paste(base.crop((sx0,sy0,sx1,sy1)).resize((dx1-dx0,dy1-dy0),Image.BILINEAR),(dx0,dy0))
    return grain_face(big)
for nm,w,h,sc_,plug,note in [('strip_caption',520,96,.45,HUD,'sound caption'),('strip_hint',880,128,.6,HUD,'hint'),('strip_opening',1200,150,.7,CARD,'opening caption'),('panel_pocket',620,260,.85,CARD,'Pocket pick panel')]:
    save(nm,sized(w,h,sc_),'REF 10 plaque edges, REF 14 paper grain','fixed','centre',plug,note+'; fixed size for SpriteKit, do not stretch more than 1.15x')
def half(n,src,note,plug,nm):
    save(n,src,nm,'level room cell, height >= 64 pt','9-slice',plug,note,SL(C//2))
half('room_9_open',toward(panel,(190,140,52),.22,mul=1.15).resize((panel.width//2,panel.height//2),Image.LANCZOS),'playable room',ROOM,'panel_9 tinted brass')
half('room_9_locked',toward(panel,NAVY,.55).resize((panel.width//2,panel.height//2),Image.LANCZOS),'locked / coming soon; add icon_lock',ROOM,'panel_9 darkened')
key=frames(TS+'10_weapons_throwables__wpn_24_weapon_pickup_icons_transparent.png')[-1]
ka=arr(key); ka[...,3]=np.where((lum(ka)>190)&((ka[...,0]-ka[...,2])<45),0,ka[...,3])
save('icon_lock',fit(trim(img(ka)),64),'pack wpn_24 frame 4 (brass key)','24 pt','centre',ROOM,'replaces SF lock.fill; keep the accessibility label')

# ---------- deco frame (screens and cards) ----------
corner=title.crop((52,20,260,300))
cpts=[(52,20),(260,20),(260,80),(230,102),(220,104),(215,120),(200,137),(182,150),(172,155),(170,165),(155,182),(147,188),(147,214),(116,245),(116,300),(52,300)]
cm=poly_mask(corner.size,[((x-52)*4,(y-20)*4) for x,y in cpts],blur=.6)
corner.putalpha(cm)
CW,CH=corner.size
top=title.crop((330,20,334,102)); ta=arr(top); ta[66:,:,3]=0; top=img(ta)          # outer margin + two gold lines
side=title.crop((52,318,116,322))
def frame(W,H):
    f=Image.new('RGBA',(W,H))
    f.paste(top.resize((W-2*CW,82),Image.BILINEAR),(CW,0)); f.paste(top.transpose(Image.FLIP_TOP_BOTTOM).resize((W-2*CW,82),Image.BILINEAR),(CW,H-82))
    f.paste(side.resize((64,H-2*CH),Image.BILINEAR),(0,CH)); f.paste(side.transpose(Image.FLIP_LEFT_RIGHT).resize((64,H-2*CH),Image.BILINEAR),(W-64,CH))
    for fx,fy,pos in ((0,0,(0,0)),(1,0,(W-CW,0)),(0,1,(0,H-CH)),(1,1,(W-CW,H-CH))):
        c=corner
        if fx: c=c.transpose(Image.FLIP_LEFT_RIGHT)
        if fy: c=c.transpose(Image.FLIP_TOP_BOTTOM)
        f.paste(c,pos)
    return f
fr9=frame(CW*2+8,CH*2+8)
save('frame_9',fr9,'Art/Reference/10-title-screen.png corner + edge strips, mirrored','full screen or large card; draw at 0.5 scale of the capInsets or smaller','9-slice, centre transparent',CARD+'; '+PVIEW+'; '+RES+'; '+MENUCARD,'black outer margin is intentional (film edge)',
     {'nine_slice':{'capInsets_px':{'left':CW,'right':CW,'top':CH,'bottom':CH},'mode':'stretch'}})
orn=title.crop((860,26,1200,116))
op=[(862,50),(880,44),(925,40),(937,28),(1115,28),(1128,40),(1172,44),(1196,50),(1160,62),(1138,66),(1112,100),(1090,108),(962,108),(940,100),(915,66),(895,62)]
orn.putalpha(poly_mask(orn.size,[((x-860)*4,(y-26)*4) for x,y in op],blur=.6))
save('frame_ornament_top',trim(orn),'REF 10 top fan ornament','170x45 pt at @2x','centre on the frame top edge; flip for bottom',CARD+'; '+RES,'')

# ---------- title screen ----------
def blank_plaque_in_title(t):
    t=t.copy(); t.alpha_composite(pq,(BOX[0]+ (pq_off[0]),BOX[1]+pq_off[1])); return t
raw=title.crop(BOX); raw.putalpha(poly_mask(raw.size,pts)); pq_off=raw.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
pq_off=(max(0,pq_off[0]-1),max(0,pq_off[1]-1))
tb=blank_plaque_in_title(title)
save('title_screen_en',tb.crop((56,0,1992,1152)),'Art/Reference/10-title-screen.png','fit height (390 pt) on phones, black sides; fit width on iPad, black top and bottom','centre',TITLE,
     'wordmark and English subtitle baked; Play button goes on the blank plaque at source rect (187,746)-(543,1008) of 1936x1152',{'play_plaque_rect_src':[187,746,543,1008]})
# variant with the subtitle removed, for localized subtitles
a=arr(tb); H_,W_=a.shape[:2]
sub=lum(a)>0
m=Image.new('L',(W_,H_),0); d=ImageDraw.Draw(m)
d.polygon([(556,420),(660,420),(668,372),(900,366),(1140,376),(1430,398),(1446,432),(1560,430),(1560,498),(1446,500),(1436,505),(1300,502),(1120,490),(900,478),(720,488),(668,494),(650,485),(556,485)],fill=255)
m=m.filter(ImageFilter.MaxFilter(11)); hole=np.array(m)>0
y0,y1,x0,x1=340,540,560,1570
reg=a[y0:y1,x0:x1,:3].copy(); h=hole[y0:y1,x0:x1]
known=~h&(lum(reg)<70)            # only the night sky may flow in
num=np.zeros_like(reg); den=np.zeros(h.shape)
for s in (12,30,70):
    n_=ndi.gaussian_filter(reg*known[...,None],(s,s,0)); d_=ndi.gaussian_filter(known.astype(float),s)
    take=(den==0)&(d_>.04); num[take]=n_[take]/d_[take][:,None]; den[take]=1
rng=np.random.default_rng(1)
pt=a[566:650,372:492,:3].copy(); hp=pt-ndi.gaussian_filter(pt,(5,5,0)); hp=np.clip(hp,-14,14)   # grain of the clean sky beside it
hp=np.concatenate([hp,hp[::-1]],0); hp=np.concatenate([hp,hp[:,::-1]],1)
gr=np.tile(hp,(h.shape[0]//hp.shape[0]+1,h.shape[1]//hp.shape[1]+1,1))[:h.shape[0],:h.shape[1]]
sm=num.copy(); valid=(known|h).astype(float)
for _ in range(60):
    n_=ndi.gaussian_filter(sm*valid[...,None],(6,6,0)); d_=ndi.gaussian_filter(valid,6)
    sm[h]=n_[h]/np.maximum(d_[h],1e-3)[:,None]
    sm[known]=reg[known]
num=sm
w=ndi.gaussian_filter(h.astype(float),3)[...,None]
reg=reg*(1-w)+(num+gr)*w
a[y0:y1,x0:x1,:3]=reg
save('title_screen_nosub',img(a).crop((56,0,1992,1152)),'REF 10, subtitle inpainted from the surrounding night sky','as title_screen_en','centre',TITLE,'draw app.subtitle on a panel_9 strip centred at source (1004,432), about 1000x120 src px: the strip hides the inpaint',{'subtitle_centre_src':[1004,432]})

# ---------- results / card glyphs ----------
save('icon_time',fit(frames(TS+'14_clocks_props_fx_expanded__clk_07_alarm_clock_jiggle_transparent.png')[0],96),'pack clk_07 frame 1','28 pt','centre',RES)
save('icon_hits',fit(bell,96),'same bell as health_bell','28 pt','centre',RES)
save('icon_cogs',cog,'web-playtest/assets/art/cog.png','28 pt','centre',RES)
save('icon_ribbons',rib,'web-playtest/assets/art/ribbon.png','28 pt','centre',RES)
save('pocket_flick',fit(btnshot,112),'pack fx_05 frame 2','40 pt','centre',CARD)
sh=load(WEB+'shaker.png').crop((0,0,162,122))
save('pocket_pepper',trim(defringe(sh)),'web-playtest/assets/art/shaker.png, tile base cropped off','48 pt tall','centre',CARD,'interim: the Pepper Mill itself is HUMAN')
G='Game/GameScene.swift'; Cn='Game/Controls.swift'; Mn='App/Menus.swift'
def at(n,*p):
    for e in MAN:
        if e['name']==n: e['plug']='; '.join(ln(f,x) for f,x in p)
def size(n,pt=None,units='points',derived=False,pack=False):
    for e in MAN:
        if e['name']==n:
            e['units']=units; e['display_pt']=pt
            e['px_at_2x']=[round(v*2) for v in pt] if pt and units=='points' else None
            e['derived']=derived; e['pack_art']=pack
at('hud_cog',(G,'label("cogs"'),(G,'fill("cogbar0"'))
for n in ('hud_ribbon_found','hud_ribbon_missing'): at(n,(G,'fill("rib'))
for k in range(6): at('hud_purr_%d'%k,(G,'label("purr"'),(G,'fill("pip'))
at('hud_pad',(G,'fill("hudbg"')); at('strip_caption',(G,'fill("capbg"')); at('strip_hint',(G,'label("hint"'))
at('strip_opening',(G,'fill("opbg"'))
for n in ('panel_pocket','pocket_flick','pocket_pepper','pocket_select'): at(n,(G,'label("t3"'),(G,'label("t4"'))
at('health_bell',(G,'place("bell'))
at('touch_jump',(Cn,'let items:'),(Cn,'let disc = SKSpriteNode'))
for n,key in (('touch_throw','("throw", Buttons.throwBtn'),('touch_headbutt','("special", Buttons.special'),('touch_swap','("swap", Buttons.swap')):
    at(n,(Cn,key),(Cn,'let disc = SKSpriteNode'))
at('touch_pause',(Cn,'pause = SKSpriteNode(color')); at('touch_stick_ring',(Cn,'ring.texture =')); at('touch_stick_knob',(Cn,'knob.texture ='))
S_=lambda n,*a,**k:size(n,*a,**k)
for n in ('hud_cog','icon_cogs'): S_(n,[26,28])
for n in ('hud_ribbon_found','hud_ribbon_missing','icon_ribbons'): S_(n,[23,24])
for k in range(6): S_('hud_purr_%d'%k,[64,64])
S_('hud_pad',[210,100],derived=True)
S_('health_bell',[0.135,0.18],units='KL (world)',pack=True)
for n,d in (('touch_jump',110),('touch_throw',90),('touch_headbutt',90),('touch_swap',70),('touch_pause',44),('touch_stick_ring',128),('touch_stick_knob',44)):
    S_(n,[d,d],pack=n in('touch_throw','touch_headbutt'))
S_('pocket_flick',[45,45],pack=True); S_('pocket_pepper',[33,48]); S_('pocket_select',[72,72])
S_('icon_lock',[16,26],pack=True); S_('icon_time',[20,28],pack=True); S_('icon_hits',[21,28],pack=True)
for n,w,h in (('strip_caption',260,48),('strip_hint',440,64),('strip_opening',600,75),('panel_pocket',310,130)): S_(n,[w,h])
S_('plaque_blank',[182,132],derived=True); S_('title_screen_en',[656,390],derived=True); S_('title_screen_nosub',[656,390],derived=True)
for n in ('panel_9','button_9_normal','button_9_pressed','button_9_disabled','room_9_open','room_9_locked','frame_9','frame_ornament_top'):
    for e in MAN:
        if e['name']==n: e.update(units='points',display_pt=None,px_at_2x=None,derived=n!='frame_9',pack_art=False,resizable=True)
for e in MAN:
    if 'derived' not in e: e.update(units='points',derived=False,pack_art=False)
files={f:subprocess.check_output(['git','-C',REPO,'hash-object','ButtonBobbin/'+f]).decode().strip() for f in (G,Cn,Mn)}
json.dump({'git_head':HEAD,'note':'line numbers are for the working tree with these blob hashes; GameScene.swift had uncommitted edits by another agent','blob_hashes':files,
 'frame':'preview 1688x780 px = 844x390 pt (@2x)','safe_area_rule':'draw frame_9 inset by safe.left/right horizontally and 8 pt top and bottom; fill the strip outside the inset with black (the film edge) so it does not read as a floating box','assets':MAN},open(OUT+'manifest.json','w'),indent=1)
print(len(MAN),HEAD,[e['name'] for e in MAN if 'not found' in e['plug']])
