import numpy as np, sys
from PIL import Image
def load(n): return Image.open(f'src/Art/Grok/batch1/rider_aim_{n}.png').convert('RGBA')
def gray(im):
    a=np.array(im).astype(float)
    return (a[...,0]*.3+a[...,1]*.6+a[...,2]*.1)*(a[...,3]/255)
ref=gray(load('fwd'))
# template: Button only (head, bell, body), lower-right part of reference
x0,y0,x1,y1=150,300,462,440
T=ref[y0:y1,x0:x1]
for n in ['upfwd','up','downfwd','down']:
    best=(1e18,)
    im=load(n)
    for s in [0.94,0.96,0.98,1.0,1.02,1.04,1.06]:
        g=gray(im.resize((round(512*s),)*2,Image.LANCZOS))
        g=np.pad(g,80)
        for dy in range(-40,41,2):
            for dx in range(-40,41,2):
                w=g[y0+80+dy:y1+80+dy, x0+80+dx:x1+80+dx]
                if w.shape!=T.shape: continue
                e=np.mean(np.abs(w-T))
                if e<best[0]: best=(e,s,dx,dy)
    print(n,best)
