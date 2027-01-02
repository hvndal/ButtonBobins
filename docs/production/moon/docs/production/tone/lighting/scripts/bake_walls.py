"""Offline bake for Level 1: grade + painted-in light + depth fog, into the wall tiles themselves. Costs nothing at run time.
Usage: python3 bake_walls.py <folder with wall_00..15.png> <out folder>   -> walls_act1/wall_00..15.jpg and walls_act1/arena_0..2.jpg (drop-in for artfix/staging/group0/wall)."""
import numpy as np, os, sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import beam,paint
from PIL import Image, ImageDraw, ImageFilter
SRC,OUT,VER=sys.argv[1]+'/wall_%02d.png',sys.argv[2]+'/',(sys.argv[3] if len(sys.argv)>3 else 'wide'); OLD=VER=='old'; os.makedirs(OUT,exist_ok=True)
TW,TH=660,718; KL=TH/5.832; GY=TH*.85; LU=np.array([.299,.587,.114]); rng=np.random.default_rng(3)
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.
WINDOW={0,9}                                   # tiles with glass
# practicals: (tile position, height from top 0..1, radius KL, colour, gain, runtime glow?)
LAMPS=[(3.28,.66,3.0,'#ffb25c',2.5),(6.97,.66,4.4,'#ffae55',2.6),(11.98,.18,3.4,'#ffb25c',2.0)]
def bake(ids,wrap,panes=False):
    n=len(ids); w0=np.concatenate([np.asarray(Image.open(SRC%i).convert('RGB')).astype(np.float32)/255 for i in ids],1); W=w0.shape[1]
    yy,xx=np.mgrid[0:TH,0:W].astype(np.float32)
    amt=np.full((TH,W),.50,np.float32); win=np.zeros((TH,W),np.float32); f=np.zeros((TH,W,3),np.float32)+np.array([.62,.62,.80] if not panes else [.50,.50,.70])
    t=np.clip((yy-(GY-3*KL))/(1.9*KL),0,1); band=1-.42*t*t*(3-2*t)
    def light(m,c,g): f[...]+=(m*band*g)[...,None]*hx(c)
    def poly(pts,blur):
        im=Image.new('L',(W//2,TH//2),0); ImageDraw.Draw(im).polygon([(x/2,y/2) for x,y in pts],fill=255)
        return np.asarray(im.filter(ImageFilter.GaussianBlur(blur/2)).resize((W,TH),Image.BICUBIC)).astype(np.float32)/255
    for k,i in enumerate(ids):
        if i in WINDOW:
            u=(xx-k*TW)/TW; inn=(u>=0)&(u<1); e=np.clip((u-.90)/.06,0,1); amt=np.where(inn,.12+.38*e,amt); win=np.where(inn,np.clip(1.1-yy/TH*.5,0,1),win)
            mx,my=k*TW+(537.9 if i==0 else 517.9),88.                 # the middle of the painted moon
            if OLD: light(poly([((k+1)*TW,55),((k+1)*TW,304),((k+2.05)*TW,TH+40),((k+2.05)*TW,396)],28),'#a9c4ff',.9)
            else: light(beam.fan(xx,yy,mx,my,VER,arena=panes),beam.COLOR,beam.BAKE)
    light(win,'#c6d6ff',.50)
    if wrap:
        for x,y,r,c,g in LAMPS:
            for o in(-n,0,n):
                d=((xx-(x+o)*TW)**2+(yy-y*TH)**2)/(r*KL)**2; light(np.clip(1-d,0,1)**2,c,g)
    if panes and not OLD: light(beam.panes(xx,yy,517.9,88.),beam.COLOR,1.0)
    if panes and OLD:
        k=TH/780.
        for a in range(2):
            for b in range(2):
                px,py=(1085+a*235)*k,(65+b*275)*k; light(poly([(px,py),(px+205*k,py+46*k),(px+205*k,py+282*k),(px,py+236*k)],5),'#a9c4ff',2.3)
    if not OLD:                                                        # the moon keeps its own ivory; only the disc, so the sky around it is lit like the rest of the glass
        for k,i in enumerate(ids):
            if i in WINDOW:
                m=np.zeros((TH,W)); m[:,k*TW:(k+1)*TW]=paint.moon(TH,TW,537.9 if i==0 else 517.9,88.,82.3)[1]; u=xx-k*TW
                m=(m*(u<(586 if i==0 else 566)))[...,None]; amt=amt*(1-m[...,0]); f=f*(1-m)+m*np.array([1.,1.,1.])
    L=(w0@LU)[...,None]; A=amt[...,None]; g=np.clip(w0*(1-A)+L*hx('#5a4a86')*2.2*A,0,1); o=np.clip(g*f,0,1)
    fog=(np.clip((yy-.32*TH)/(GY-.32*TH),0,1)**1.5*.30*(win==0))[...,None]; o=o*(1-fog)+hx('#1d2358')*fog
    o=np.clip(o*255+rng.uniform(-.6,.6,o.shape),0,255).round().astype(np.uint8)
    return [o[:,k*TW:(k+1)*TW] for k in range(n)]
for i,a in enumerate(bake(list(range(16)),True)): Image.fromarray(a).save(OUT+'wall_%02d.jpg'%i,quality=92)
for i,a in enumerate(bake([9,15,8],False,True)): Image.fromarray(a).save(OUT+'arena_%d.jpg'%i,quality=92)
