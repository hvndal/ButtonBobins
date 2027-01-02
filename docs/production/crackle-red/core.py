import cv2,numpy as np
ROOT='/tmp/claude-0/s/310881475680/scratchpad/crackle/red'   # originals in ROOT/../now, output in ROOT/work
S=3
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def disk(r): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def load(n): 
    i=cv2.imread(f'{ROOT}/../now/crackle_{n}.png',-1); return i[...,:3].astype('float32'),i[...,3].astype('float32')
def up(x,i=cv2.INTER_CUBIC): return cv2.resize(x,None,fx=S,fy=S,interpolation=i)
def comps(m,minlen):
    """keep only components whose bounding diagonal is at least minlen"""
    k,lab,st,_=cv2.connectedComponentsWithStats(m.astype('uint8'),connectivity=8)
    ok=np.hypot(st[:,2],st[:,3])>=minlen; ok[0]=False
    return ok[lab]
def lines(R,minlen,lo,hi,r=5,dark=True):
    """clean line matte (S x) of thin dark (or bright) strokes, dropping short scratches"""
    R=cv2.GaussianBlur(R,(0,0),.6)
    h=(cv2.morphologyEx(R,cv2.MORPH_CLOSE,disk(r))-R) if dark else (R-cv2.morphologyEx(R,cv2.MORPH_OPEN,disk(r)))
    keep=comps(h>lo,minlen)
    keep=cv2.dilate(keep.astype('uint8'),disk(1))>0
    h=np.where(keep,h,0)
    return ss(lo,hi,cv2.GaussianBlur(up(h),(0,0),S*.35))
def diffuse(F,K,n=260,edge=26):
    """edge-aware flattening: heat-flow that stops at ink and at real tone steps"""
    w=(1-K); u=F.copy()
    g=cv2.medianBlur(F.astype('uint8'),9).astype('float32')
    def c(ax): 
        d=np.roll(g,-1,ax)-g; return np.exp(-(d/edge*3)**2)*np.minimum(w,np.roll(w,-1,ax))+1e-4
    cx,cy=c(1),c(0); cx[:,-1]=0; cy[-1]=0
    sx,sy=np.roll(cx,1,1),np.roll(cy,1,0)
    den=cx+cy+sx+sy+1e-3
    for _ in range(n):
        u=(cx*np.roll(u,-1,1)+sx*np.roll(u,1,1)+cy*np.roll(u,-1,0)+sy*np.roll(u,1,0)+1e-3*F)/den
    return u
def post(x,levels,soft):
    """posterise to a few tones with a clean, slightly soft edge"""
    y=np.full_like(x,levels[0])
    for a,b in zip(levels,levels[1:]): m=(a+b)/2; y+=(b-a)*ss(m-soft,m+soft,x)
    return y
def ramp(x,stops):
    xs=[s[0] for s in stops]; c=np.array([s[1] for s in stops],'float32')
    return np.dstack([np.interp(x,xs,c[:,i]) for i in range(3)]).astype('float32')
def hexes(*h): return [tuple(int(v[i:i+2],16) for i in (0,2,4)) for v in h]
def tangent(R,s=2.0):
    g=cv2.GaussianBlur(R,(0,0),.8); gx,gy=cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1)
    b=lambda v:cv2.GaussianBlur(v,(0,0),s); xx,yy,xy=b(gx*gx),b(gy*gy),b(gx*gy)
    th=.5*np.arctan2(2*xy,xx-yy)+np.pi/2; return np.cos(th).astype('float32'),np.sin(th).astype('float32')
def along(h,R,L=7):
    """average a line map along the stroke direction: joins dashes, drops specks"""
    tx,ty=tangent(R); H,W=h.shape; X,Y=np.meshgrid(np.arange(W,dtype='float32'),np.arange(H,dtype='float32'))
    acc=h.copy(); w=1.
    for sg in (1,-1):
        x,y=X.copy(),Y.copy(); px,py=sg*tx,sg*ty
        for i in range(1,L+1):
            x+=px; y+=py
            vx,vy=cv2.remap(tx,x,y,1,borderMode=1),cv2.remap(ty,x,y,1,borderMode=1); s=np.where(vx*px+vy*py<0,-1,1); px,py=vx*s,vy*s
            k=np.exp(-(i/L*1.5)**2); acc+=k*cv2.remap(h,x,y,1,borderMode=1); w+=k/1
    return acc/w
def lines(R,minlen,lo,hi,r=5,dark=True,seed=None,L=7):
    R0=R; R=cv2.GaussianBlur(R,(0,0),.5)
    h=(cv2.morphologyEx(R,cv2.MORPH_CLOSE,disk(r))-R) if dark else (R-cv2.morphologyEx(R,cv2.MORPH_OPEN,disk(r)))
    h=along(h,R0,L)
    k,lab,st,_=cv2.connectedComponentsWithStats((h>lo*.7).astype('uint8'),connectivity=8)
    mx=np.zeros(k); np.maximum.at(mx,lab.ravel(),h.ravel())
    ok=(np.hypot(st[:,2],st[:,3])>=minlen)&(mx>(seed or hi)); ok[0]=False
    keep=cv2.dilate(ok[lab].astype('uint8'),disk(1))>0
    h=np.where(keep,h,0)
    return ss(lo,hi,cv2.GaussianBlur(up(h),(0,0),S*.35))
