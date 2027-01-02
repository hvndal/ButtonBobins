import numpy as np, json, os, math, sys, shutil
from PIL import Image, ImageDraw, ImageFilter, ImageChops
SRC='src/Art/Grok'; OUT='staging'
shutil.rmtree(OUT,ignore_errors=True)
PPK=342.0                      # px per KL of every world sprite (the rider's native density)
KLpx=1/PPK
def L(p): return Image.open(f'{SRC}/{p}.png').convert('RGBA')
def save(im,p): os.makedirs(os.path.dirname(f'{OUT}/{p}'),exist_ok=True); im.save(f'{OUT}/{p}')
def over(base,top,xy):
    t=Image.new('RGBA',base.size); t.paste(top,(int(round(xy[0])),int(round(xy[1])))); return Image.alpha_composite(base,t)
def bbox(im,t=8): return im.getchannel('A').point(lambda v:255 if v>t else 0).getbbox()
def scale_about(im,s,src_anchor,size,dst_anchor):
    # place im scaled by s so that src_anchor lands on dst_anchor
    w,h=round(im.width*s),round(im.height*s)
    r=im.convert('RGBa').resize((w,h),Image.LANCZOS).convert('RGBA') if s!=1 else im
    c=Image.new('RGBA',size); return over(c,r,(dst_anchor[0]-src_anchor[0]*s,dst_anchor[1]-src_anchor[1]*s))
M={'units':{'px_per_KL':PPK,'kitten_frame_ref':round(1.35*PPK,1),'note':'anchor is [x,y] in canvas px, y down. Rider/sack anchor = ground point under the character. Muzzle/grip offsets are KL from the anchor, +x = facing direction, +y = up.'},'assets':{}}

# ---------- mill: one barrel, crank frames, ammo windows ----------
A=L('batch1/mill_a'); B=L('batch1/mill_b'); E=L('batch1/mill_empty'); H=L('batch1/mill_half')
def nocrank(im,cut=39):
    o=im.copy(); o.paste((0,0,0,0),(0,0,cut,140)); return o
# frame b: crank pixels of mill_b (left of its knob bulb, x<48) moved onto mill_a's barrel
crank_b=B.crop((0,0,49,140))
crankB=over(Image.new('RGBA',(240,140)),crank_b,(-9,0)); crankB=Image.alpha_composite(crankB,nocrank(A))
# one oval window (from mill_empty) set into mill_a's waist; peppercorn texture from mill_half
win=(108,68,144,92)
m=Image.new('L',(36*4,24*4),0); ImageDraw.Draw(m).rounded_rectangle((0,0,36*4-1,24*4-1),radius=46,fill=255); m=m.resize((36,24),Image.LANCZOS)
glass=E.crop(win)
corns=H.crop((137,80,163,94)).resize((36,18),Image.LANCZOS)
def window(base,level):
    g=glass.copy()
    if level>0:
        tile=Image.new('RGBA',(36,24))
        rows=int(24*level)
        tex=corns.resize((36,max(18,rows)),Image.LANCZOS)
        tile.paste(tex.crop((0,0,36,rows)),(0,24-rows))
        inner=Image.new('L',(36,24),0); ImageDraw.Draw(inner).rounded_rectangle((3,3,32,20),radius=8,fill=255)
        g.paste(tile,(0,0),ImageChops.multiply(inner,tile.getchannel('A')))
    o=base.copy(); o.paste(g,win[:2],m); return o
frames={'mill_crank_a':A,'mill_crank_b':crankB}
for nm,lv in (('full',1.0),('half',0.55),('empty',0.0)):
    frames[f'mill_{nm}_a']=window(A,lv); frames[f'mill_{nm}_b']=window(crankB,lv)
frames['mill_lv2']=L('batch2/mill_lv2'); frames['mill_lv3']=L('batch2/mill_lv3')
LIP={'mill_lv2':(217,77.5),'mill_lv3':(221,78.5)}
GRIP_BACK={'fwd':142,'upfwd':142,'up':142,'downfwd':120,'down':108}   # per pose: mill px from muzzle back to the paws (shorter when aiming down, so the mill clears the floor)
MS=1.0                      # mill px -> rider px
MC=(260,140); MUZ=(244,70)  # normalised canvas and muzzle point (canvas px)
milln={}
for n,im in frames.items():
    lip=LIP.get(n,(219,77.5))
    im2=scale_about(im,MS,lip,MC,MUZ); milln[n]=im2
    save(im2,f'gun/{n}.png')
    M['assets'][n]={'file':f'gun/{n}.png','canvas':MC,'anchor_muzzle':MUZ,'grip_by_pose':{k:[round(MUZ[0]-v*MS,1),MUZ[1]] for k,v in GRIP_BACK.items()},'wKL':round(MC[0]*KLpx,3),'hKL':round(MC[1]*KLpx,3)}
for n,src in (('mill_tossed','batch1/mill_tossed'),('mill_pickup','batch1/mill_pickup')):
    im=L(src); s=MS if n=='mill_tossed' else None
    im=im.crop(bbox(im))
    if s is None: s=0.9*PPK/ im.height   # pickup: 0.9 KL tall
    r=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    save(r,f'gun/{n}.png')
    M['assets'][n]={'file':f'gun/{n}.png','canvas':r.size,'anchor':[r.width/2,r.height if n=='mill_pickup' else r.height/2],'wKL':round(r.width*KLpx,3),'hKL':round(r.height*KLpx,3)}

# ---------- rider aim poses ----------
POSES=['fwd','upfwd','up','downfwd','down']
def lut(pts):
    x,y=zip(*pts); return [int(round(v)) for v in np.interp(range(256),x,y)]
LR=lut([(0,6),(19,28),(227,205),(248,238),(255,248)]); LG=lut([(0,0),(16,14),(93,93),(226,219),(255,252)]); LB=lut([(0,4),(22,37),(177,189),(255,255)])
def match(im):
    r,g,b,a=im.split(); return Image.merge('RGBA',(r.point(LR),g.point(LG),b.point(LB),a))
GRIP={'fwd':(338,253),'upfwd':(353,198),'up':(285,127),'downfwd':(283,296),'down':(247,349)}
PAW={'fwd':(337,252,26,22),'upfwd':(353,198,24,22),'up':(285,127,28,21),'downfwd':(284,295,23,22),'down':(247,350,29,17)}
ANG={'fwd':0,'upfwd':45,'up':90,'downfwd':-45,'down':-90}
ORDER={'fwd':'over','upfwd':'behind','up':'behind','downfwd':'over','down':'over'}
GROUND=487; AX=268; BIG=(640,640); OFF=(64,64)
def paws_layer(im,p):
    cx,cy,rx,ry=PAW[p]
    m=Image.new('L',(512*4,512*4),0); ImageDraw.Draw(m).ellipse(((cx-rx)*4,(cy-ry)*4,(cx+rx)*4,(cy+ry)*4),fill=255); m=m.resize((512,512),Image.LANCZOS)
    a=np.array(im).astype(int); fur=(a[...,0]-a[...,2]>110)&(a[...,1]<150)
    al=(np.array(m)*(a[...,3]/255)*(~fur)).astype('uint8')
    o=im.copy(); o.putalpha(Image.fromarray(al)); return o
def rot_about(im,pivot,ang,size,dst):
    c=Image.new('RGBA',(900,900)); c=over(c,im,(450-pivot[0],450-pivot[1]))
    c=c.convert('RGBa').rotate(ang,resample=Image.BICUBIC,center=(450,450)).convert('RGBA')
    return over(Image.new('RGBA',size),c,(dst[0]-450,dst[1]-450))
def rot_pt(pt,pivot,ang,dst):
    t=math.radians(ang); dx,dy=pt[0]-pivot[0],pt[1]-pivot[1]
    return (dst[0]+dx*math.cos(t)+dy*math.sin(t), dst[1]-dx*math.sin(t)+dy*math.cos(t))
layers={}
for p in POSES:
    body=match(L(f'batch1/rider_aim_{p}')); paws=paws_layer(body,p)
    b=over(Image.new('RGBA',BIG),body,OFF); pw=over(Image.new('RGBA',BIG),paws,OFF)
    g=(GRIP[p][0]+OFF[0],GRIP[p][1]+OFF[1])
    gp=(MUZ[0]-GRIP_BACK[p]*MS,MUZ[1])
    mz=rot_pt(MUZ,gp,ANG[p],g)
    gun={}
    for n in ['mill_full_a','mill_full_b','mill_half_a','mill_empty_a','mill_lv2','mill_lv3','mill_crank_a']:
        gl=rot_about(milln[n],gp,ANG[p],BIG,g)
        c=Image.alpha_composite(b,gl) if ORDER[p]=='over' else Image.alpha_composite(gl,b)
        gun[n]=(gl,Image.alpha_composite(c,pw))
    layers[p]=(b,pw,gun,g,mz)
# common canvas: union of everything
bx=[640,640,0,0]
for p,(b,pw,gun,g,mz) in layers.items():
    for im in [b]+[v[1] for v in gun.values()]:
        x0,y0,x1,y1=bbox(im); bx=[min(bx[0],x0),min(bx[1],y0),max(bx[2],x1),max(bx[3],y1)]
bx=[bx[0]-2,bx[1]-2,bx[2]+2,max(bx[3]+2,GROUND+OFF[1])]
W,Hh=bx[2]-bx[0],bx[3]-bx[1]
anchor=(AX+OFF[0]-bx[0], GROUND+OFF[1]-bx[1])
def kl(pt): return [round((pt[0]-bx[0]-anchor[0])*KLpx,3), round((anchor[1]-(pt[1]-bx[1]))*KLpx,3)]
art={}
for p,(b,pw,gun,g,mz) in layers.items():
    n=f'rider_aim_{p}'
    save(b.crop(bx),f'rider/{n}.png'); save(pw.crop(bx),f'rider/{n}_paws.png')
    for gn,(gl,c) in gun.items(): save(c.crop(bx),f'composite/{n}__{gn}.png')
    M['assets'][n]={'file':f'rider/{n}.png','paws_overlay':f'rider/{n}_paws.png','canvas':[W,Hh],'anchor':list(anchor),
      'grip_px':[g[0]-bx[0],g[1]-bx[1]],'grip_KL':kl(g),'muzzle_px':[round(mz[0]-bx[0],1),round(mz[1]-bx[1],1)],'muzzle_KL':kl(mz),
      'gun_angle_deg':ANG[p],'gun_layer':ORDER[p],'draw_order':'gun, body, paws' if ORDER[p]=='behind' else 'body, gun, paws',
      'art_json':{'ref':round(1.35*PPK,1),'w':W,'h':Hh,'ax':anchor[0],'ay':-(Hh-anchor[1])}}
    art[p]=(b.crop(bx),gun,g,mz)

# ---------- shots and flashes ----------
def centre_of_head(im):
    # head = the rightmost square part of a trailed shot
    x0,y0,x1,y1=bbox(im,128); a=np.array(im)[...,3]>128
    cols=a.sum(0); d=cols.max(); cx=x1-d/2; ys=np.nonzero(a[:,int(cx)])[0]
    return (cx,(ys.min()+ys.max())/2),d
def family(names,kind,head_kl,canvas_anchor=None):
    items=[]
    for n,k in names:
        im=L(f'batch2/{n}')
        if kind=='shot': c,d=centre_of_head(im)
        else: x0,y0,x1,y1=bbox(im,128); c=((x0+x1)/2,(y0+y1)/2); d=y1-y0
        s=k*PPK/d; items.append((n,im,c,s,k))
    ext=[0,0,0,0]
    for n,im,c,s,k in items:
        x0,y0,x1,y1=bbox(im); ext=[max(ext[0],(c[0]-x0)*s),max(ext[1],(c[1]-y0)*s),max(ext[2],(x1-c[0])*s),max(ext[3],(y1-c[1])*s)]
    l,t,r,bt=[math.ceil(v)+2 for v in ext]; t=bt=max(t,bt)
    for n,im,c,s,k in items:
        o=scale_about(im,s,c,(l+r,t+bt),(l,t)); save(o,f'fx/{n}.png')
        M['assets'][n]={'file':f'fx/{n}.png','canvas':[l+r,t+bt],'anchor':[l,t],'wKL':round((l+r)*KLpx,3),'hKL':round((t+bt)*KLpx,3),'head_KL':k,'faces':'+x, rotate to velocity about anchor'}
family([('button_shot_lv2',0.28),('button_shot_lv3',0.32)],'shot',0)
family([('pepper_shot_lv2',0.17),('pepper_shot_lv3',0.20)],'shot',0)
family([('flash_lv2',0.65),('flash_lv3',0.85)],'flash',0)

# ---------- Old Sack ----------
# per-frame scale (from shoe and patch area) and feet x (shoe centre) in source px
SACK={'idle_1':(1.0,529),'idle_2':(1.06,528),'windup':(1.08,460),'slam':(1.10,691),'hurt':(1.08,507),'slump':(1.04,504),'freed':(1.01,532)}
H_KL=3.4; s0=1.0; SPPK=1057/H_KL
ims={n:L(f'batch3/sack_{n}') for n in SACK}
ext=[0,0,0]
for n,(k,ax) in SACK.items():
    x0,y0,x1,y1=bbox(ims[n]); ext=[max(ext[0],(ax-x0)*k),max(ext[1],(x1-ax)*k),max(ext[2],(1180-y0)*k)]
Lm,R,T=[math.ceil(v*s0)+4 for v in ext]; half=max(Lm,R)
size=(half*2,T+8); anc=(half,T+4)
for n,(k,ax) in SACK.items():
    o=scale_about(ims[n],s0*k,(ax,1180),size,anc); save(o,f'sack/sack_{n}.png')
    bb=bbox(o,128)
    M['assets'][f'sack_{n}']={'file':f'sack/sack_{n}.png','canvas':size,'anchor':anc,'frame_scale':k,'faces':'-x (left)' if n!='freed' else 'front',
       'px_per_KL':round(SPPK,1),'box_KL':{'x0':round(-half/SPPK,3),'x1':round(half/SPPK,3),'y0':round(-(size[1]-anc[1])/SPPK,3),'y1':round(anc[1]/SPPK,3)},
       'drawn_KL':[round((bb[2]-bb[0])/SPPK,2),round((anc[1]-bb[1])/SPPK,2)]}
M['units']['sack_px_per_KL_note']=f'sack frames keep source resolution at {round(SPPK,1)} px/KL; idle_1 stands {H_KL} KL (entity box is 4.5 x 3.4 KL)'

# ---------- Purr meter ----------
def facec(im):
    a=np.array(im).astype(int); m=(a[...,3]>200)&(a[...,0]>180)&(a[...,1]>110)&(a[...,2]<170)
    y,x=np.nonzero(m[30:100,30:100]); return (np.median(x)+30,np.median(y)+30)
def ringc(im):
    # ring cord: brown pixels, fit a circle
    a=np.array(im).astype(int); r,g,b,al=[a[...,i] for i in range(4)]
    m=(al>200)&(r>70)&(r<190)&(g>40)&(g<130)&(b<80)&(r-g>20)
    y,x=np.nonzero(m); d=np.hypot(x-64,y-66); k=(d>38)&(d<60); x,y=x[k],y[k]
    for _ in range(3):
        Aq=np.c_[2*x,2*y,np.ones(len(x))]; c=np.linalg.lstsq(Aq,x**2+y**2,rcond=None)[0]
        cx,cy=c[0],c[1]; R=math.sqrt(c[2]+cx*cx+cy*cy); res=abs(np.hypot(x-cx,y-cy)-R); keep=res<=max(2,np.percentile(res,80)); x,y=x[keep],y[keep]
    return cx,cy,R
pn=['0','1','2','3','4','5','full_a','full_b']; rc={n:ringc(L(f'batch4/purr_{n}')) for n in pn}
Rm=float(np.median([v[2] for v in rc.values()]))
for n in pn:
    im=L(f'batch4/purr_{n}'); cx,cy,R=rc[n]
    o=scale_about(im,Rm/R,(cx,cy),(144,144),(72,72)); save(o,f'hud/purr_{n}.png')
    M['assets'][f'purr_{n}']={'file':f'hud/purr_{n}.png','canvas':[144,144],'anchor':[72,72],'screen_pt':64,'ring_fit_source':[round(float(cx),1),round(float(cy),1),round(float(R),1)]}
M['assets']['_rider_source']={'colour_match':'per-channel LUT to kit medians (orange, cream, ink); no repaint'}
json.dump(M,open(f'{OUT}/manifest.json','w'),indent=1,default=lambda v:float(v))
print('rider canvas',W,Hh,'anchor',anchor,'sack',size,anc,'s0',s0)
for p in POSES: a=M['assets'][f'rider_aim_{p}']; print(p,a['grip_KL'],a['muzzle_KL'])
for p,v in rc.items(): print(p,[round(float(t),1) for t in v])

# ---------- basis of sizes, verdicts, derived pieces ----------
Mo=json.load(open(f'{OUT}/manifest.json'))
head={}
for p,(b,pw,gun,g,mz) in layers.items():
    a=np.array(b).astype(int); H_=np.zeros(a.shape[:2],bool)
    H_[255+OFF[1]:385+OFF[1], 300+OFF[0]:448+OFF[0]]=True; H_&=a[...,3]>200
    gl=np.array(gun['mill_full_a'][0])[...,3]>128; pm=np.array(pw)[...,3]>128
    cover=(gl&H_&~pm).sum()/H_.sum() if ORDER[p]=='over' else 0.0
    th=math.radians(ANG[p]); hits=0
    for d in range(0,104,4):
        x=int(mz[0]+d*math.cos(th)); y=int(mz[1]-d*math.sin(th))
        if 0<=x<a.shape[1] and 0<=y<a.shape[0] and a[y,x,3]>128: hits+=1
    head[p]=(round(float(cover),3),hits)
    # dark hind/front paw area, a rigid-size check between poses
    dk=(a[...,3]>200)&(a[...,0]<100)&(a[...,2]<110)&(a[...,0]>30); dk[:380+OFF[1]]=False
    head[p]+=(round(float(math.sqrt(dk.sum())),1),)
V={'fwd':('interim','reads clearly; paws grip; Button mid-gallop only'),
   'upfwd':('interim','reads clearly; mill behind the pair; Button mid-gallop only'),
   'up':('interim','reads clearly; mill behind arm and head; muzzle 1.47 KL above ground'),
   'downfwd':('reject','mill lies over Button ear and cheek and the flash covers his face; no 45 degree line from these paws clears his head'),
   'down':('reject on ground','muzzle 0.09 KL above the floor, flash and shot go into the counter; usable only airborne, with shots drawn behind the pair')}
for p in POSES:
    e=Mo['assets'][f'rider_aim_{p}']; e['verdict'],e['reason']=V[p]
    e['check']={'button_head_area_covered_by_mill':head[p][0],'samples_on_rider_pixels_of_26_ahead_of_muzzle':head[p][1]}
Mo['size_basis']={
 'rider':'Button body matched to shipped rider_run_1 (342 px/KL). Off-model: by thimble width Bobbin head is about a quarter smaller than in shipped frames; pair is 1.17 KL tall against 1.23 KL for rider_run_1.',
 'mill':'1 mill px = 1 rider px: 0.59 KL long incl. crank. review2 interim 0.53 KL; shipped heldgun drawn 0.75 x 0.52 KL; direction.md B2 canvas 0.90 x 0.52 KL.',
 'mill_pickup':'0.9 KL tall (direction.md 2.7); shipped set_shaker drawn 0.76 x 0.88 KL.',
 'shots':'pepper 0.17 KL = tuning radiusPt as drawShots uses it; button 0.28/0.32 KL follows direction.md (0.3); the app today draws the flick at 0.21 KL.',
 'flash':'lv2 0.65 KL = design-v3 heavy 120 px; lv3 0.85 KL has no spec.',
 'sack':'idle_1 3.4 KL tall = entity height; drawn about 1.8 KL wide inside a 4.5 KL wide hit box (mismatch). Order display spec 560x620 would give about 3.9 KL.'}
Mo['sack_mood_map']={'fight':['sack_idle_1','sack_idle_2'],'turned':'NO FRAME','dazed':'sack_hurt (stand-in)','slump':'sack_slump','freed':'sack_freed','on e.hurtF':'sack_hurt','no app state yet':['sack_windup','sack_slam']}
Mo['derived']=['gun/mill_crank_b: mill_b crank spliced onto mill_a barrel (small ink nick at the knob join)',
 'gun/mill_full|half|empty: one synthesized oval window (glass from mill_empty, corns from mill_half) on mill_a barrel; Grok full/half/empty are NOT used (three different barrels and window shapes)',
 'rider/*: per-channel colour LUT toward kit medians; paws overlays are masks of the same frames','sack/*: per-frame rescale 1.00 to 1.10 by shoe and patch size',
 'purr_*: rescaled to one ring radius and centred']
Mo['notes']=['All five aims are one mid-gallop frame each: no standing, jump or flutter variants.','lv2/lv3 mill, shots and flashes: design-v3 has no upgrade tiers.']
json.dump(Mo,open(f'{OUT}/manifest.json','w'),indent=1)
print('head',head)
