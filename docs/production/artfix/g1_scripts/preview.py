import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from PIL import ImageEnhance, ImageDraw
OUT="/tmp/claude-0/s/310881475680/scratchpad/artfix/staging/group1/"
K=134; W,H=1688,780; G=663
def load(p): return Image.open(p).convert('RGBA')
def O(p): return load(OUT+p)
def szh(im,h): return im.resize((max(1,round(im.width*h*K/im.height)),max(1,round(h*K))),Image.LANCZOS)
def szw(im,w): return im.resize((max(1,round(w*K)),max(1,round(im.height*w*K/im.width))),Image.LANCZOS)
c=Image.new('RGBA',(W,H),(30,52,66,255))
def put(im,cx,cy): c.alpha_composite(im,(int(round(cx-im.width/2)),int(round(cy-im.height/2))))
# wall: shipped painted art, darkened as group wall grade
walls=sorted(glob.glob(WEB+'acts/wall_*'))
x=0
plates=[WEB+'bg_window.png']+walls[:3]
for p in plates:
    im=load(p); im=im.resize((round(im.width*G/im.height),G),Image.LANCZOS)
    if 'bg_window' not in p: im=ImageEnhance.Brightness(im).enhance(.85)
    c.alpha_composite(im,(x,0)); x+=im.width
    if x>=W: break
cn=load(REF+'21-platform-kit-acts-i-ii.png').crop((24,522,1300,700))
a=np.array(cn); bg=np.median(a[:3,:,:3].reshape(-1,3),axis=0); a[:,:,3]=np.where(np.abs(a[:,:,:3].astype(int)-bg).max(2)<20,0,255); cn=Image.fromarray(a)
cn=cn.resize((round(cn.width*150/cn.height),150),Image.LANCZOS)
for xx in range(0,W,cn.width-10): c.alpha_composite(cn,(xx,G-12))
art=APP+'art/'
def pair(name, px, feet):
    import json
    e=json.load(open(APP+'art.json'))[name]; s=1.35/e['ref']*K
    im=load(APP+e['file']); im=im.resize((round(e['w']*s),round(e['h']*s)),Image.LANCZOS)
    c.alpha_composite(im,(int(px-e['ax']*s),int(feet-(e['ay']+e['h'])*s)))
KL=lambda px,feet,dx,dy:(px+dx*K, feet-dy*K)
def bells(px,feet):
    for b in range(3): put(szh(O('fx/bell.png'),.12),*KL(px,feet,-.14+(b-1)*.075,1.35*.57))
def gun(px,feet):
    m=szw(O('baked/mill.png'),.66).rotate(-90,resample=Image.BICUBIC)
    put(m,*KL(px,feet,-.015,.52))
# --- A: flick, running left third
px,ft=170,G
put(szw(O('fx/dust_2.png'),1.9),px,ft-szw(O('fx/dust_2.png'),1.9).height/2+3)
pair('rider_throw_2',px,ft); bells(px,ft)
put(load(OUT+'fx/muzzle_2.png').resize((91,91),Image.LANCZOS),*KL(px,ft,.80,.675))
for i,d in enumerate((1.0,1.35)): put(szw(O(f'fx/shot_flick_{i+1}.png'),.34),*KL(px,ft,d,.675))
# EX volley: +-6 degrees from the muzzle, at two moments of its flight
for dist in (1.2,2.3):
    for i in range(5):
        an=math.radians((i/4-.5)*12)
        put(szw(O(f'fx/shot_flickex_{i%4+1}.png'),.25),*KL(px,ft,.6+math.cos(an)*dist+abs(i-2)*0,.675+math.sin(an)*(dist+0)))
for i,n in enumerate(('break_1','break_2','breakex_1','breakex_2')): put(szw(O(f'fx/{n}.png'),.65),*KL(px,ft,.6+i*.75,2.05))
# --- B: pepper, middle
px=720
pair('rider_run_1',px,ft); bells(px,ft); gun(px,ft)
put(load(OUT+'fx/muzzle_pepper.png').resize((67,67),Image.LANCZOS),*KL(px,ft,.80,.675))
for j,d in enumerate((1.0,1.45,1.9)):
    for i in range(5):
        an=math.radians((i/4-.5)*40)
        b=szh(O('fx/shot_pepper.png'),.15).rotate(math.degrees(an),expand=True,resample=Image.BICUBIC)
        if j==2 and i in (1,2): continue
        put(b,*KL(px,ft,.5+d*math.cos(an),.675+d*math.sin(an)))
def bunny(px,feet,n='bunny_nap'):
    import json
    e=json.load(open(APP+'art.json'))[n]; im=load(APP+e['file']); im=szw(im,e['x1']-e['x0'])
    c.alpha_composite(im,(int(px+e['x0']*K),int(feet-e['y1']*K)))
bx=px+int(2.55*K); bunny(bx,ft,'bunny_hop'); put(szw(O('fx/hit_2.png'),1.25),bx-40,ft-95); put(szh(O('fx/tell.png'),.55),bx+70,ft-220)
put(szh(O('fx/puff_pepper.png'),.45),bx-70,ft-40)
# --- C: sneeze cloud on bunny, right
px=1290
pair('rider_idle_1',px-120,ft); bells(px-120,ft); gun(px-120,ft)
bunny(px+150,ft,'bunny_hop')
put(szw(O('fx/cloud_1.png'),1.9),px+120,ft-110)
put(szw(O('fx/stars.png'),.8),px+160,ft-245)
# --- shelf: pickups
sh=load(REF+'21-platform-kit-acts-i-ii.png').crop((52,64,988,248)); a=np.array(sh); bg=np.median(a[:3,:,:3].reshape(-1,3),axis=0); a[:,:,3]=np.where(np.abs(a[:,:,:3].astype(int)-bg).max(2)<20,0,255); sh=Image.fromarray(a)
for sx in (420,1000):
    s=sh.resize((480,round(sh.height*480/sh.width)),Image.LANCZOS); c.alpha_composite(s,(sx-60,290))
sy=294
for i,n in enumerate(('cog','cog_edge','cog')):
    put(szh(O(f'art/{n}.png'),.56),400+i*90,sy-42)
put(szh(O('art/ribbon.png'),.72),690,sy-52)
put(szw(O('fx/collect_2.png'),.85),800,sy-60); put(szw(O('fx/collect_4.png'),.85),900,sy-60)
def box(p,cx,base):
    im=szw(O(p),3.2); bb=bbox(im); c.alpha_composite(im,(int(cx-(bb[0]+bb[2])/2),int(base-bb[3])))
box('baked/set_shaker_asleep.png',1070,sy+6); box('baked/set_shaker_empty.png',1220,sy+6)
im=szw(load(APP+'baked/set_shaker.png'),3.2); bb=bbox(im); c.alpha_composite(im,(int(1360-(bb[0]+bb[2])/2),int(sy+6-bb[3])))
for i,n in enumerate(('hud/icon_flick.png','hud/icon_pepper.png')): put(load(OUT+n).resize((76,76),Image.LANCZOS),1500+i*90,60)
put(szh(O('hud/ribbon_dim.png'),.4),1460,150)
for i in range(4): put(szw(O(f'fx/dash_{i+1}.png'),1.4),150+i*150,120)
# 3x zoom strip of small things on the real wall colour
strip=Image.new('RGBA',(W,300),(0,0,0,255))
crops=[(730,590),(1170,590),(900,575),(1070,250),(420,575),(160,590)]
for i,(x0,y0) in enumerate(crops):
    t=c.crop((x0-47,y0-50,x0+47,y0+50)).resize((282,300),Image.NEAREST); strip.paste(t,(i*282,0))
S=Image.new('RGBA',(W,H+300)); S.paste(c,(0,0)); S.paste(strip,(0,H)); S.convert('RGB').save(OUT+'preview.png')
