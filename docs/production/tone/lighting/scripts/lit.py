"""Lighting proof compositor. Every draw op here exists in SpriteKit: alpha-over, .add, .multiply (opaque), .multiplyX2 (opaque),
node colour tint, and one sprite shader (rim + side shade). 'bake' = done offline in the export step."""
import json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
SP='/tmp/claude-0/s/310881475680/scratchpad/'; G0=SP+'artfix/staging/group0/'; G1=SP+'artfix/staging/group1/'; G2=SP+'artfix/staging/group2/'
GK=SP+'grokqa/staging/'; RS='/home/user/ButtonBobins/ButtonBobbin/Resources/'; WA='/home/user/ButtonBobins/web-playtest/assets/art/'
OUT=SP+'tone/lighting/'
W,H=1688,780; S=H/5.832; GY=663; TW=5.363636*S
LU=np.array([.299,.587,.114])
def hx(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in(0,2,4)])/255.
def load(p): return Image.open(p).convert('RGBA')
def arr(im): return np.asarray(im).astype(np.float32)/255
def crop(im,t=8):
    return im.crop(im.getchannel('A').point(lambda v:255*(v>t)).getbbox())
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
# ---------- offline bakes
def grade(rgb,tint,amt,gain,mul=1.):
    L=(rgb@LU)[...,None]; return np.clip(rgb*(1-amt)+L*hx(tint)*gain*amt,0,1)*mul
def pool(x,y,r,ry=None):
    d=((xx-x)/r)**2+((yy-y)/(ry or r))**2; return np.clip(1-d,0,1)**2
def poly(pts,blur,fade=None):
    """Soft polygon mask; the game ships this as a small blurred texture."""
    k=4; im=Image.new('L',(W//k,H//k),0); ImageDraw.Draw(im).polygon([(x/k,y/k) for x,y in pts],fill=255)
    m=np.asarray(im.filter(ImageFilter.GaussianBlur(blur/k)).resize((W,H),Image.BICUBIC)).astype(np.float32)/255
    return m*fade if fade is not None else m
def relight(rgb,amb,lights):
    """Bake: painting times light, so the warm pools show the painted wood and not a fog of colour."""
    # play-band rule: lights lose up to 42% towards the lowest 1.1 KL of wall, where things are fought over; detail is kept
    t=np.clip((yy-(GY-3.0*S))/(1.9*S),0,1); band=(1-.42*t*t*(3-2*t))[...,None]
    f=np.ones((H,W,3),np.float32)*amb
    for m,c,g in lights: f+=m[...,None]*(hx(c) if isinstance(c,str) else c)*g*band
    return np.clip(rgb*f,0,1)
# ---------- frame
class Frame:
    def __init__(s,bg=(0,0,0)): s.c=np.ones((H,W,3),np.float32)*np.array(bg,np.float32); s.nodes=[]
    def over(s,rgb,a): s.c=s.c*(1-a[...,None])+rgb*a[...,None]
    def add(s,m,col,k): s.c=np.clip(s.c+m[...,None]*hx(col)*k,0,1)
    def mul(s,f): s.c=np.clip(s.c*f,0,1)
    def x2(s,m,col,k):
        """Opaque .multiplyX2 quad: 0.5 is no change, 1.0 is twice as bright. An 8-bit picture, so it stops at 2x."""
        s.c=np.clip(s.c*np.clip(.5+m[...,None]*hx(col)*k,0,1)*2,0,1)
    def paste(s,a,x,y,alpha=1.,blend='over',clip=None):
        """a: float RGBA, top-left x,y"""
        x,y=int(round(x)),int(round(y)); h,w=a.shape[:2]
        x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
        if x1<=x0 or y1<=y0: return
        q=a[y0-y:y1-y,x0-x:x1-x]; al=q[...,3:]*alpha
        if clip is not None: al=al*clip[y0:y1,x0:x1,None]
        d=s.c[y0:y1,x0:x1]
        s.c[y0:y1,x0:x1]=d*(1-al)+q[...,:3]*al if blend=='over' else np.clip(d+q[...,:3]*al,0,1)
    def save(s,n): Image.fromarray((np.clip(s.c,0,1)*255+.5).astype(np.uint8)).save(OUT+n)
def lum(c): return c@LU
# ---------- the one shader: rim on the key side, shade on the far side
def shift(P,sx,sy):
    ix,iy=int(np.floor(sx)),int(np.floor(sy)); fx,fy=sx-ix,sy-iy; r=lambda a,b:np.roll(P,(-(iy+b),-(ix+a)),(0,1))
    return (r(0,0)*(1-fx)+r(1,0)*fx)*(1-fy)+(r(0,1)*(1-fx)+r(1,1)*fx)*fy
def litshader(a,rim=None,ra=0.,dx=-1,dy=-1,w=2.2,shade=None,sa=0.,dark=None,da=0.,muz=None,ma=0.):
    """rim: a(uv) minus a(uv + towards the light). Recolours the outer part of the ink on the lit side; the silhouette never changes."""
    o=a.copy(); al=a[...,3]; h,wd=al.shape
    if shade is not None:
        u=np.linspace(0,1,wd)[None,:]; u=u if dx<0 else 1-u; t=np.clip((u-.35)/.55,0,1); t=(t*t*(3-2*t))*sa
        o[...,:3]*=1-t[...,None]*(1-hx(shade))
    if dark is not None: o[...,:3]=o[...,:3]*(1-da)+hx(dark)*(o[...,:3]@LU)[...,None]*0*da+hx(dark)*da
    if rim is not None:
        n=max(1e-6,(dx*dx+dy*dy)**.5); sx,sy=dx/n*w,dy/n*w
        P=np.pad(al,8)
        b=shift(P,sx,sy)[8:-8,8:-8]   # alpha at uv + toward-light
        r=np.clip(al-b,0,1)*ra
        o[...,:3]=o[...,:3]*(1-r[...,None])+hx(rim)*r[...,None]
    return o
# ---------- sprites
def fit(im,height=None,k=None):
    if k is None: k=height/im.height
    return im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
def tint(a,c):
    o=a.copy(); o[...,:3]*=hx(c); return o
def flat(a,c):
    o=a.copy(); o[...,:3]=hx(c)*(.25+.75*0+0*o[...,:3]); return o
class Spr:
    """x, feet in px; the pictures are cropped to their alpha box."""
    def __init__(s,path,x,feet,kl,flip=False,tint_=None,rot=0,anchor=.5):
        im=crop(load(path)); im=fit(im,kl*S)
        if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
        if rot: im=im.rotate(rot,expand=True,resample=Image.BICUBIC)
        s.im=im; s.a=arr(im); s.x=x; s.feet=feet; s.an=anchor
        if tint_: s.a=tint(s.a,tint_)
        s.w,s.h=im.size
    def tl(s): return s.x-s.w*s.an, s.feet-s.h
    def draw(s,f,**k): f.paste(litshader(s.a,**k) if k else s.a,*s.tl())
    def cast(s,f,scale,ox,oy,alpha,col='#050716',shear=0.,clip=None):
        """Same texture, colour multiplied almost to black (colorBlendFactor 1), no extra memory."""
        im=s.im.resize((round(s.w*scale),round(s.h*scale)),Image.BILINEAR); a=arr(im); a[...,:3]=a[...,:3]*hx(col)
        f.paste(a,s.x+ox-im.width*s.an,s.feet-oy-im.height,alpha,clip=clip)
    def contact(s,f,y,wkl,alpha,warm=False,new=True):
        im=load(G0+('shadow_contact.png')).resize((round(wkl*S*1.28),round(wkl*S*.30)),Image.LANCZOS); a=arr(im)
        if new: a[...,:3]=hx('#06081a'); a[...,3]=np.clip(a[...,3]/max(a[...,3].max(),1e-3),0,1)
        f.paste(a,s.x-im.width/2+(s.w*(.5-s.an)),y-im.height*.45,alpha)
# ---------- world pieces
def walls(ids,off=0.):
    c=Image.new('RGB',(W,H))
    for i,n in enumerate(ids):
        c.paste(Image.open(G0+'wall/wall_%02d.png'%n).convert('RGB').resize((round(TW)+1,H),Image.LANCZOS),(round(i*TW-off),0))
    return arr(c)
def strip(name,cam=3.3):
    im=load(G0+name); im=im.crop((5,0,im.width-5,178)); im=fit(im,k=S/178); c=Image.new('RGBA',(W,im.height)); x=-(cam*S)%im.width-im.width
    while x<W: c.paste(im,(round(x),0),im); x+=im.width-1
    return arr(c)
TOP=round(S*.27)
def floorbake(a,top='#cdbfae',front='#b8bcc8',edge=None,ek=.8,topn=None,base=.72):
    """Bake into counter_strip: top and front down, 2 px bright edge."""
    o=a.copy(); o[...,:3]*=base; n=topn or TOP; o[:n,:,:3]*=hx(top); o[n:,:,:3]*=hx(front)
    if edge:
        e=hx(edge)
        for y,k in((2,.55),(3,1.),(4,.7)): o[y,:,:3]=o[y,:,:3]*(1-ek*k)+e*ek*k*o[y,:,3:]
    return o
def vign(col,frm,mx):
    r=np.hypot((xx-W/2)/(W/2),(yy-H/2)/(H/2))/1.41421; t=np.clip((r-frm)/(1-frm),0,1)**1.3*mx
    return 1-t[...,None]*(1-hx(col))
def hud(f):
    p=fit(crop(load(G2+'hud_purr_2.png')),82); f.paste(arr(p),44,26); c=fit(load(G2+'hud_cog.png'),56); f.paste(arr(c),142,40)

def wgrade(w0,tiles,tint='#5a4a86',amt=.50,gain=2.2,glass=.12):
    """Per-tile bake. tiles: indexes of window tiles; their glass and curtain keep their own colour, the frame blends into the wall."""
    a=np.full((H,W),amt,np.float32)
    for i in tiles: u=(xx-i*TW)/TW; t=np.clip((u-.90)/.06,0,1); a=np.where((u>=0)&(u<1),glass+(amt-glass)*t,a)
    L=(w0@LU)[...,None]; A=a[...,None]; return np.clip(w0*(1-A)+L*hx(tint)*gain*A,0,1)

def edge(f,col,k=.80):
    """The floor's existing ink line node (floorI), recoloured to the key light and drawn ABOVE the floor light, so every standable edge reads even in the dark."""
    c=hx(col)
    for y,q in((GY,1.),(GY+1,1.),(GY+2,.55)): f.c[y]=f.c[y]*(1-q*k)+c*q*k
    f.edge=lum(f.c[GY:GY+2]).mean(0)-lum(f.c[GY-8:GY-2]).mean(0)
