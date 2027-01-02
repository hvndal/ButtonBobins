"""The moon, painted: flat cream tones, hand-cut edge, stepped indigo halo. numpy only. Used by make.py."""
import numpy as np
from scipy.ndimage import gaussian_filter as gf, zoom
LU=np.array([.299,.587,.114])
LIGHT,MID,PATCH=[np.array(c,float) for c in((227,226,219),(209,210,210),(206,207,210))]
def noise(h,w,cell,seed):
    r=np.random.default_rng(seed); n=r.normal(size=(int(h/cell)+4,int(w/cell)+4)); z=zoom(n,cell,order=3)[:h,:w]; return z/z.std()
def wob(t,seed,amp,ks=(2,3,5,7,11)):
    r=np.random.default_rng(seed); return sum(amp/np.sqrt(k)*np.sin(k*t+r.uniform(0,6.28)) for k in ks)
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
# painted patches: each is a few overlapping blobs (x, y, rx, ry, turn) in units of the moon's radius, y down
PATCHES=[((-.46,-.22,.17,.20,.3),(-.26,-.40,.20,.13,-.4),(-.05,-.36,.14,.12,.2),(-.30,-.06,.12,.15,.5)),((.02,.10,.16,.10,.5),(.17,.22,.12,.13,0)),((.33,-.44,.11,.07,.5),)]
def moon(h,w,cx,cy,r,seed=4):
    """RGB 0..255 and alpha of the disc on an h x w canvas"""
    y,x=np.mgrid[:h,:w].astype(float); X,Y=(x+.5-cx)/r,(y+.5-cy)/r; d=np.hypot(X,Y); t=np.arctan2(Y,X); px=1/r
    edge=1+wob(t,seed,.0065,(3,5,8,13)); a=np.clip((edge-d)/px*.7+.5,0,1)
    n=noise(h,w,r*.16,seed+1); n2=noise(h,w,r*.07,seed+3); fine=noise(h,w,max(2,r*.022),seed+2)
    c=np.ones((h,w,3))*LIGHT
    k=np.hypot(X-.17,Y-.11)+.012*n; m=ss(k,.93,1.03)[...,None]; c=c*(1-m)+MID*m                     # one thin crescent of shade, upper left
    for p in PATCHES:
        q=np.zeros((h,w))
        for ox,oy,rx,ry,tn in p:
            u=(X-ox)*np.cos(tn)+(Y-oy)*np.sin(tn); v=-(X-ox)*np.sin(tn)+(Y-oy)*np.cos(tn); q=q+np.exp(-1.1*((u/rx)**2+(v/ry)**2))
        b=ss(q+.055*n+.045*n2,.24,.52)[...,None]*(.80+.10*n.clip(-2,2))[...,None]; c=c*(1-b)+PATCH*b
    return c*(1+.006*n+.008*fine)[...,None],a
RINGS={'A':[(1.34,.25)],'B':[(1.27,.33),(1.62,.18)],'C':[(1.20,.16),(1.50,.09)]}
RING=np.array((72,98,158.))
def repaint(a,cx,cy,r,pane,ref,gain=1.,ver='B',donor=None,cut=1.13,keep=.18):
    """a float 0..255 RGB. pane (x0,y0,x1,y1): the glass. ref: box of clean sky far from the moon. donor: box of clean sky whose grain fills the hole."""
    h,w=a.shape[:2]; y,x=np.mgrid[:h,:w].astype(float); d=np.hypot(x+.5-cx,y+.5-cy)/r; t=np.arctan2(y-cy,x-cx)
    x0,y0,x1,y1=pane; gl=np.clip(x-x0+.5,0,1)*np.clip(x1-x+.5,0,1)*np.clip(y-y0+1,0,1)*np.clip(y1-y+.5,0,1)
    good=((gl>.99)&(d>cut)).astype(float); s=r*.10
    low=np.stack([gf(a[...,i]*good,s) for i in range(3)],-1)/np.maximum(gf(good,s),1e-3)[...,None]
    hf=a-low; bx=ref; T=np.median(a[bx[1]:bx[3],bx[0]:bx[2]].reshape(-1,3),0)
    g=a-np.stack([gf(a[...,i],s) for i in range(3)],-1); bx0,by0,bx1,by1=donor; g=g[by0:by1,bx0:bx1]; H,W=g.shape[:2]
    tri=lambda v,n:(n-1)-np.abs(v.astype(int)%(2*n-2)-(n-1)); dh=np.clip(g[tri(y,H),tri(x,W)],-7,7)      # mirrored clean grain
    hole=(1-ss(d,cut-.02,cut+.05))[...,None]; hf=hf*(1-hole)+dh*hole
    lowd=(low@LU)[...,None]; flat=T*(1+keep*ss(d,1.7,2.7)[...,None]*np.clip(lowd/(T@LU)-1,-.5,.5))
    sky=flat+hf
    n=noise(h,w,r*.16,9)
    for i,(R,k) in enumerate(RINGS[ver]):
        e=R+wob(t,20+i*3,.020,(2,3,4,6))+.010*n; f=.022+.012*i
        m=(1-ss(d,e-f,e+f))*k; sky=sky*(1-m[...,None])+(RING*gain+hf)*m[...,None]
    c,al=moon(h,w,cx,cy,r); al=al[...,None]; o=sky*(1-al)+(c*gain+np.clip(dh,-3,3)*.6)*al
    g=gl[...,None]; return np.clip(a*(1-g)+o*g,0,255),T
