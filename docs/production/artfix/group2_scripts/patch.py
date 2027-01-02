s=open('build.py').read()
# 1 painted-paper grain on every composed face; 9-slice centres are one seamless grain period, tiled
a=s.index("def nine(im,C):"); b=s.index("SL=lambda c:")
s=s[:a]+'''N=128
_p=lum(arr(load(REF+'14-texture-painted-paper.png').crop((700,700,764,764))))
_p=_p-ndi.gaussian_filter(_p,5); _p=np.clip(_p*7/max(1e-3,_p.std()),-14,14)
_p=np.concatenate([_p,_p[::-1]],0); PAPER=np.concatenate([_p,_p[:,::-1]],1)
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
'''+s[b:]
s=s.replace("'mode':'stretch'}}\nsave('panel_9'","'mode':'tile'}}\nsave('panel_9'")
# fixed strips for SpriteKit, which cannot tile a 9-slice
s=s.replace("def half(n,src,note,plug,nm):","""def sized(w,h,scale):
    s=scale; base=panel; c=C
    d=round(c*s); big=Image.new('RGBA',(w,h))
    src=[(0,c),(c,base.width-c),(base.width-c,base.width)]
    for (sx0,sx1),(dx0,dx1) in zip(src,[(0,d),(d,w-d),(w-d,w)]):
        for (sy0,sy1),(dy0,dy1) in zip(src,[(0,d),(d,h-d),(h-d,h)]):
            big.paste(base.crop((sx0,sy0,sx1,sy1)).resize((dx1-dx0,dy1-dy0),Image.BILINEAR),(dx0,dy0))
    return grain_face(big)
for nm,w,h,sc_,plug,note in [('strip_caption',520,96,.45,HUD,'sound caption'),('strip_hint',880,128,.6,HUD,'hint'),('strip_opening',1200,150,.7,CARD,'opening caption'),('panel_pocket',620,260,.85,CARD,'Pocket pick panel')]:
    save(nm,sized(w,h,sc_),'REF 10 plaque edges, REF 14 paper grain','fixed','centre',plug,note+'; fixed size for SpriteKit, do not stretch more than 1.15x')
def half(n,src,note,plug,nm):""")
s=s.replace("SL(C//2))\n    return p","SL(C//2))\n    return p",1)
s=s.replace("toward(rib,NAVY,.72,alpha=.85)","toward(rib,(96,116,150),.6)")
s=s.replace("# ---------- art deco plaque","save('pocket_select',recolour_face(annulus(disc),(201,154,58)),'btn_paw rim','72 pt ring','centre',CARD,'shape cue behind the selected Pocket gun')\n\n# ---------- art deco plaque")
# manifest fields
a=s.index("json.dump({'git_head'")
s=s[:a]+'''G='Game/GameScene.swift'; Cn='Game/Controls.swift'; Mn='App/Menus.swift'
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
 'frame':'preview 1688x780 px = 844x390 pt (@2x)','safe_area_rule':'draw frame_9 inset by safe.left/right horizontally and 8 pt top and bottom; art behind it stays full bleed','assets':MAN},open(OUT+'manifest.json','w'),indent=1)
print(len(MAN),HEAD,[e['name'] for e in MAN if 'not found' in e['plug']])
'''
open('build.py','w').write(s)

p=open('preview.py').read()
# tiled centres like SwiftUI .tile
a=p.index("    for sx0,sx1,dx0,dx1 in xs:"); b=p.index("    return out\ndef button")
p=p[:a]+'''    tile=S[name]['nine_slice']['mode']=='tile'
    for i,(sx0,sx1,dx0,dx1) in enumerate(xs):
        for j,(sy0,sy1,dy0,dy1) in enumerate(ys):
            if dx1<=dx0 or dy1<=dy0: continue
            part=im.crop((sx0,sy0,sx1,sy1))
            if not tile: out.paste(part.resize((dx1-dx0,dy1-dy0),Image.BILINEAR),(dx0,dy0)); continue
            pw=max(1,round(part.width*scale)) if i!=1 else max(1,round(part.width*scale)); ph=max(1,round(part.height*scale))
            part=part.resize((pw,ph),Image.LANCZOS); cell=Image.new('RGBA',(dx1-dx0,dy1-dy0))
            for x in range(0,cell.width,pw):
                for y in range(0,cell.height,ph): cell.paste(part,(x,y))
            out.paste(cell,(dx0,dy0))
'''+p[b:]
p=p.replace("def controls(c,pressed=None):","def controls(c,pressed=None,op=.5,inert=()):").replace("1.0 if n==pressed else .85)","min(1,op+.1) if n not in inert else .2)")
p=p.replace("put(c,fit(L('touch_pause'),88),W-118-68,68,.9)","put(c,fit(L('touch_pause'),88),W-118-68,68)")
p=p.replace("strip(c,W/2,62,420,80,'[meow! caption]')","put(c,L('strip_caption'),W/2,62); text(c,W/2,62,'[meow! caption]',28)")
p=p.replace("c=world(True); hud(c,3); controls(c,'throw');","c=world(True); hud(c,3); controls(c,None,.4,('headbutt',));")
p=p.replace("strip(c,W/2,240,640,110,'[hint: hold down to pounce]')","put(c,L('strip_hint'),W/2,240); text(c,W/2,240,'[hint: hold down to pounce]',30)")
p=p.replace("HUD over the moon, cream counter, Throw pressed","touch alpha 0.5 as Controls.swift today; Headbutt inert 0.2  (wall and counter = preview scaffolding, not group 2)")
p=p.replace("c=world(False); hud(c,5,'49 / 76'); controls(c);","c=world(False); hud(c,5,'49 / 76'); controls(c,None,.75);").replace("dark painted wall, full Purr, hint strip","same art with disc alpha 0.85 (recommended)")
p=p.replace("put(c,nine('panel_9',620,260,.85),W/2,470)","put(c,L('panel_pocket'),W/2,470); put(c,fit(L('pocket_select'),144),W/2+120,470)")
# device mask panel
p=p.replace("big=Image.new('RGB',(W*2+30","""def device(c):
    m=Image.new('L',c.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,W-1,H-1),110,fill=255); out=Image.new('RGBA',c.size,(90,0,90,255)); out.paste(c,(0,0),m)
    ImageDraw.Draw(out).rounded_rectangle((22,H//2-126,96,H//2+126),37,fill=(0,0,0,255)); ImageDraw.Draw(out).rounded_rectangle((W//2-139,H-26,W//2+139,H-16),5,fill=(220,220,220,255)); return out
c=world(False); dim(c,.6); put(c,nine('frame_9',W-236,H-32,1.0),W/2,H/2); o=fit(L('frame_ornament_top'),72); put(c,o,W/2,56); put(c,o.transpose(Image.FLIP_TOP_BOTTOM),W/2,H-56)
text(c,W/2,200,'[The shelf wakes]',54); put(c,L('panel_pocket'),W/2,420); put(c,fit(L('pocket_select'),144),W/2-120,420); put(c,fit(L('pocket_flick'),90),W/2-120,420); put(c,fit(L('pocket_pepper'),96),W/2+120,420)
panels.append(('iPhone mask, island and home bar: frame inset by the safe area',device(c)))
# purr states and ribbons over both backgrounds
c=world(True)
d_=world(False); c.paste(d_.crop((W//2,0,W,H)),(W//2,0))
for bx in (100,W//2+60):
    for k_ in range(6):
        x=bx+60+(k_%3)*230; y=130+(k_//3)*190; put(c,L('hud_pad').resize((210,150)),x,y); put(c,fit(L('hud_purr_%d'%k_),128),x,y); text(c,x+80,y+40,str(k_),28)
    put(c,fit(L('hud_ribbon_found'),48),bx+200,500); put(c,fit(L('hud_ribbon_missing'),48),bx+260,500); put(c,fit(L('health_bell'),24),bx+340,500)
panels.append(('Purr 0 to 5 at 64 pt, ribbon found / missing, bell: moon and dark wall',c))
big=Image.new('RGB',(W*2+30""").replace("(H+44)*4+10","(H+44)*5+10")
open('preview.py','w').write(p)
