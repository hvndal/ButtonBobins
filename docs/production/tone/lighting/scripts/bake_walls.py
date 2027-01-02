"""Offline bake for Level 1: grade + painted-in light + depth fog, into the wall tiles themselves. Costs nothing at run time.
Usage: python3 -I bake_walls.py   -> walls_act1/wall_00..15.jpg and walls_act1/arena_0..2.jpg (drop-in for artfix/staging/group0/wall)."""
import numpy as np, os
from PIL import Image, ImageDraw, ImageFilter
SP='/tmp/claude-0/s/310881475680/scratchpad/'; SRC=SP+'artfix/staging/group0/wall/wall_%02d.png'; OUT=SP+'tone/lighting/walls_act1/'; os.makedirs(OUT,exist_ok=True)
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
            light(poly([((k+1)*TW,55),((k+1)*TW,304),((k+2.05)*TW,TH+40),((k+2.05)*TW,396)],28),'#a9c4ff',.9)
    light(win,'#c6d6ff',.50)
    if wrap:
        for x,y,r,c,g in LAMPS:
            for o in(-n,0,n):
                d=((xx-(x+o)*TW)**2+(yy-y*TH)**2)/(r*KL)**2; light(np.clip(1-d,0,1)**2,c,g)
    if panes:
        k=TH/780.
        for a in range(2):
            for b in range(2):
                px,py=(1085+a*235)*k,(65+b*275)*k; light(poly([(px,py),(px+205*k,py+46*k),(px+205*k,py+282*k),(px,py+236*k)],5),'#a9c4ff',2.3)
    L=(w0@LU)[...,None]; A=amt[...,None]; g=np.clip(w0*(1-A)+L*hx('#5a4a86')*2.2*A,0,1); o=np.clip(g*f,0,1)
    fog=(np.clip((yy-.32*TH)/(GY-.32*TH),0,1)**1.5*.30*(win==0))[...,None]; o=o*(1-fog)+hx('#1d2358')*fog
    o=np.clip(o*255+rng.uniform(-.6,.6,o.shape),0,255).round().astype(np.uint8)
    return [o[:,k*TW:(k+1)*TW] for k in range(n)]
for i,a in enumerate(bake(list(range(16)),True)): Image.fromarray(a).save(OUT+'wall_%02d.jpg'%i,quality=92)
for i,a in enumerate(bake([9,15,8],False,True)): Image.fromarray(a).save(OUT+'arena_%d.jpg'%i,quality=92)
W=8*TW//2; s=Image.new('RGB',(W,TH//2*2+TH//2+20))
for i in range(16): s.paste(Image.open(OUT+'wall_%02d.jpg'%i).resize((TW//2,TH//2)),(i%8*TW//2,i//8*(TH//2+10)))
for i in range(3): s.paste(Image.open(OUT+'arena_%d.jpg'%i).resize((TW//2,TH//2)),(i*TW//2,TH+20))
s.save(OUT+'_preview.png')
