"""Builds the hero, gun and effect pictures (package shared/hero) and Old Sack (package 1/sack) for the iOS app.

  python3 tools/art/build_hero_pack.py <grokqa/staging> <artfix/staging/group1> <out>
  node tools/export_swift_assets.js pack shared hero <out>/hero
  node tools/export_swift_assets.js pack 1 sack <out>/sack

Aim frames: the shipped pair frames (legs, heads, both eyes) with the resting arm painted out and the two-paw arms of the
ordered aim drawings put in, one picture a pose and aim. The gun is its own sprite, so it can turn and change level.
Inputs are the game-ready versions of Art/Grok (commit 3e6c062) and of the pack effects. Needs Pillow, numpy, scipy.
"""
from PIL import Image,ImageDraw,ImageFilter
import numpy as np, json, math
K=4                       # work scale over shipped pixels
import os, sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../ButtonBobbin/Resources/Shared/')
G=sys.argv[1]+'/'; FX=sys.argv[2]+'/fx/'; OUT=sys.argv[3]+'/'
art=json.load(open(R+'art.json'))
def L(n): return Image.open(R+art[n]['file']).convert('RGBA')
PAD=(40,70,110,40)        # room for arms: left, top, right, bottom
GS=222.22/342             # order px -> shipped px
INK=(24,16,14)
def polymask(size,pts,blur=0):
    m=Image.new('L',size,0);ImageDraw.Draw(m).polygon([tuple(p) for p in pts],fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m

# arms cut from the order's aim drawings: outline polygon, root (shoulder), grip, feather line at the root
ARMS={
 'fwd':dict(src='fwd',poly=[(160,262),(172,257),(218,256),(258,256),(266,249),(300,249),(314,256),(316,280),(300,287),(280,296),(262,292),(214,293),(190,293),(168,296)],root=(172,277),grip=(289,272),fade=(164,176)),
 'upfwd':dict(src='upfwd',poly=[(178,262),(210,249),(232,239),(282,209),(292,197),(322,195),(328,205),(325,238),(300,243),(262,264),(228,285),(214,291),(190,300),(170,300)],root=(185,275),grip=(304,217),fade=(174,190)),
 'up':dict(src='up',poly=[(186,262),(198,248),(207,232),(214,205),(217,180),(215,160),(208,148),(210,130),(225,126),(258,128),(262,148),(254,162),(252,185),(246,215),(236,245),(222,272),(216,292),(190,300)],root=(196,278),grip=(236,146),fade=None,fadey=(256,272)),
 'down':dict(src='down',poly=[(160,275),(176,262),(190,268),(222,275),(224,300),(222,330),(224,372),(228,388),(214,396),(170,394),(168,376),(168,330)],root=(185,275),grip=(198,368),fade=None,fadey=(300,272)),
}
def arm(a):
    d=ARMS[a]; i=Image.open(G+f'rider/rider_aim_{d["src"]}.png').convert('RGBA'); n=np.array(i).astype(float)
    m=np.array(polymask(i.size,d['poly'],.7)).astype(float)/255
    H=Image.fromarray(n.astype('uint8')[...,:3]).convert('HSV');h=np.array(H).astype(int)
    col=(h[...,1]>120)&(h[...,2]>70)          # orange, teal and scarf are not arm
    col=np.array(Image.fromarray((col*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)))>0
    m[col]=0
    n[...,3]*=m
    return Image.fromarray(n.astype('uint8'),'RGBA')
ARM={a:arm(a) for a in ARMS}

def xform(img,src,dst,scale,rot,size,sx=1.0):
    """Put img so that its point src lands on dst, scaled, turned anticlockwise; sx stretches along the image x."""
    c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot))
    # out->in
    k=1/scale
    A=[c*k/sx,-s*k/sx,0, s*k,c*k,0]
    A[2]=src[0]-(A[0]*dst[0]+A[1]*dst[1]);A[5]=src[1]-(A[3]*dst[0]+A[4]*dst[1])
    # premultiplied, to keep edges clean
    n=np.array(img).astype(np.float32);n[...,:3]*=n[...,3:]/255
    o=Image.fromarray(n.astype('uint8'),'RGBA').transform(size,Image.AFFINE,A,Image.BICUBIC)
    n=np.array(o).astype(np.float32);al=n[...,3:];n[...,:3]=np.where(al>0,n[...,:3]*255/np.maximum(al,1),0)
    return Image.fromarray(np.clip(n,0,255).astype('uint8'),'RGBA')
def xpt(p,src,dst,scale,rot,sx=1.0):
    c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot)); x,y=(p[0]-src[0])*scale*sx,(p[1]-src[1])*scale
    return (dst[0]+c*x+s*y, dst[1]-s*x+c*y)

# the resting arm, in rider_run_1 pixels; other frames shift it
TEAL=[(120,138),(131,134),(153,134),(155.5,146),(152,155),(134,157),(128,150),(119,144)]
BELLY=[(112,122),(118,116),(129,121),(139,128.5),(142,137),(137,146),(127,148),(118,140),(112,130)]
EDGE=[(142,134),(141.5,139),(138,146),(129,149.5),(121,146)]
# head and scarf to lay back over an arm that goes behind them
HEAD=[(78,0),(206,0),(206,98),(196,104),(183,104),(172,106),(163,107),(157,112),(155,121),(146,126),(138,126),(128,121),(117,111),(108,113),(100,117),(84,117),(84,104),(92,96),(100,92),(78,60)]
FR={ # dx, dy of the torso, dx, dy of the head, belly tweak
 'rider_run_1':dict(t=(0,0),h=(0,0)),'rider_run_2':dict(t=(-15,-5),h=(-12,-1)),'rider_run_3':dict(t=(8,-5),h=(11,-1),far=[(150,119),(163,116),(169,122),(169,136),(160,139),(150,132)]),'rider_run_4':dict(t=(-7,-3),h=(-7,0),far=[(139,121),(150,119),(159,122),(162,137),(150,141),(138,134)]),
 'rider_idle_1':dict(t=(-22,1),h=(-33,0),fwd=dict(o=(-3,-7),s=1.0,r=3,head=True,sx=1.4)),'rider_idle_4':dict(t=(-29,3),h=(-35,-1),fwd=dict(o=(-3,-7),s=1.0,r=3,head=True,sx=1.4)),'rider_jump_1':dict(t=(-19,-12),h=(-24,-3),fwd=dict(o=(-3,-7),s=1.0,r=3,head=True,sx=1.4)),
 'rider_skid':dict(t=(-29,-15),h=(-29,-3),fwd=dict(o=(-1,6),s=1.0,r=6,head=True,sx=1.42),upfwd=dict(o=(2,12),s=1.1,r=12,head=True,sx=1.6)),
}

def reink(img,r=3):
    """A brush line round the cut: the cut follows the inside of the drawn line in places."""
    n=np.array(img).astype(np.float32); a=n[...,3]
    body=Image.fromarray(((a>150)*255).astype('uint8')).filter(ImageFilter.MedianFilter(5))
    big=np.array(body.filter(ImageFilter.MaxFilter(r)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32)/255
    o=Image.fromarray(np.dstack([np.full_like(big,INK[0]),np.full_like(big,INK[1]),np.full_like(big,INK[2]),big*255]).astype('uint8'),'RGBA')
    o.alpha_composite(img); return o
def soften(a):
    d=ARMS[a]; i=reink(ARM[a]); n=np.array(i).astype(np.float32); yy,xx=np.mgrid[0:i.height,0:i.width]
    if d.get('fade'): a0,a1=d['fade'];n[...,3]*=np.clip((xx-a0-5)/(a1-a0),0,1)
    if d.get('fadey'):
        a0,a1=d['fadey'];n[...,3]*=np.clip((a1-4-yy)/(a1-a0),0,1) if a1>a0 else np.clip((yy-a1-4)/(a0-a1),0,1)
    return Image.fromarray(n.astype('uint8'),'RGBA')
ARM={a:soften(a) for a in ARM}

def sh(pts,o): return [((x+o[0]+PAD[0])*K,(y+o[1]+PAD[1])*K) for x,y in pts]
def textured(size,rgb,seed):
    g=np.random.default_rng(seed).normal(0,1,(size[1]//3+1,size[0]//3+1)).astype(np.float32)
    g=np.array(Image.fromarray(g).resize(size,Image.BICUBIC))*3.0
    return Image.fromarray(np.clip(np.dstack([g+c for c in rgb]),0,255).astype('uint8'),'RGB')
def big(n):
    i=L(n); W,H=i.width+PAD[0]+PAD[2],i.height+PAD[1]+PAD[3]
    c=Image.new('RGBA',(W,H)); c.paste(i,(PAD[0],PAD[1])); return premul_resize(c,(W*K,H*K))
def premul_resize(c,size,f=Image.LANCZOS):
    n=np.array(c).astype(np.float32);a=n[...,3:]/255;n[...,:3]*=a
    ch=[np.array(Image.fromarray(n[...,j]).resize(size,f)) for j in range(4)]
    al=np.clip(ch[3],0,255);o=np.dstack([np.where(al>.5,x*255/np.maximum(al,.5),0) for x in ch[:3]]+[al])
    return Image.fromarray(np.clip(o,0,255).astype('uint8'),'RGBA')
def disarm(n):
    """The pair with the resting near arm painted out: bandana where the paw was, belly where the forearm was."""
    f=FR[n]; c=big(n); t=f['t']
    if 'fills' in f:
        fills,edge=f['fills'],f.get('edge',[]);o=(0,0)
    else: fills,edge,o=[('teal',TEAL),('cream',BELLY)],[EDGE],t
    for k,(col,pts) in enumerate(fills):
        rgb={'teal':(38,78,78),'cream':(238,219,189),'orange':(209,92,34)}[col]
        m=polymask(c.size,sh(pts,o),K*.35)
        c.paste(textured(c.size,rgb,k),(0,0),m)
    if 'far' in f: c.paste(textured(c.size,(38,78,78),9),(0,0),polymask(c.size,sh(f['far'],(0,0)),K*.35))      # the far paw
    d=ImageDraw.Draw(c)
    for e in edge:
        p=smooth(sh(e,o))
        for q,w in zip(p,np.interp(np.linspace(0,1,len(p)),[0,.3,.8,1],[.7,1.1,1.1,.6])):
            r=w*K; d.ellipse([q[0]-r,q[1]-r,q[0]+r,q[1]+r],fill=INK+(255,))
    return c
def smooth(p,n=160):
    from scipy.interpolate import splprep,splev
    x,y=zip(*p); tck,_=splprep([x,y],s=0,k=min(3,len(p)-1)); return list(zip(*splev(np.linspace(0,1,n),tck)))

ROOT=(121,124)           # shoulder, in rider_run_1 pixels
POSE={ # dst root offset, scale over the order's size, rotation, behind the head?
 'fwd':dict(o=(-3,-3),s=1.0,r=3,head=True,sx=1.43),
 'upfwd':dict(o=(0,5),s=1.1,r=8,head=True,sx=1.54),
 'up':dict(o=(28,2),s=1.3,r=-16,head=True),
 'down':dict(o=(0,4),s=.95,r=0,head=True),
}
def aimframe(n,a):
    f=FR[n]; P={**POSE[a],**f.get(a,{})}; c=disarm(n); t=f['t']; d=ARMS[a]
    r=f.get('root',(ROOT[0]+t[0],ROOT[1]+t[1]))
    dst=((r[0]+P['o'][0]+PAD[0])*K,(r[1]+P['o'][1]+PAD[1])*K); sc=GS*K*P['s']
    g=xpt(d['grip'],d['root'],dst,sc,P['r'],P.get('sx',1))
    c.alpha_composite(xform(sleeve(a,P.get('sx',1)),d['root'],dst,sc,P['r'],c.size,P.get('sx',1)))
    c.alpha_composite(xform(paws(a),d['grip'],g,sc,P['r'],c.size))
    if P['head']:
        h=big(n); m=polymask(c.size,sh(f.get('head',HEAD),(0,0) if 'head' in f else f['h']),K*.25)
        h.putalpha(Image.fromarray(np.minimum(np.array(h)[...,3],np.array(m)))); c.alpha_composite(h)
    return c,(g[0]/K-PAD[0],g[1]/K-PAD[1])
def sleeve(a,sx=1.0):
    """The arm up to the wrist."""
    i=ARM[a]; d=ARMS[a]; g=d['grip']; n=np.array(i); yy,xx=np.mgrid[0:i.height,0:i.width]
    v=np.array([g[0]-d['root'][0],g[1]-d['root'][1]],float); v/=np.hypot(*v)
    n[...,3][((xx-g[0])*v[0]+(yy-g[1])*v[1])>-WRIST[a]/sx]=0
    return Image.fromarray(n,'RGBA')
WRIST={'fwd':16,'upfwd':14,'up':14,'down':8,'downfwd':8}
def paws(a):
    i=ARM[a]; d=ARMS[a]; g=d['grip']; m=Image.new('L',i.size,0)
    ImageDraw.Draw(m).ellipse([g[0]-PW[a][0],g[1]-PW[a][1],g[0]+PW[a][2],g[1]+PW[a][3]],fill=255); m=m.filter(ImageFilter.GaussianBlur(.6))
    j=i.copy(); j.putalpha(Image.fromarray(np.minimum(np.array(i)[...,3],np.array(m)))); return j
PW={'fwd':(28,26,30,26),'upfwd':(26,26,28,26),'up':(28,26,28,26),'down':(36,26,36,30)}; PW['downfwd']=PW['down']
POSE['downfwd']=dict(o=(-6,4),s=.95,r=6,head=True); ARMS['downfwd']=ARMS['down']; ARM['downfwd']=ARM['down'];
FR['rider_jump_2']=dict(t=(-22,-4),h=(-20,-3),root=(101,121),
  fills=[('orange',[(109,127),(114,124),(127,126),(131,132),(129,141),(121,148),(112,147),(108,144)]),('cream',[(93,120),(99,114),(109,116),(110,128),(110,142),(104,145),(96,143),(91,134)])],
  edge=[[(111,128),(110,140),(106,145),(97,146)]], fwd=dict(o=(-4,-1),s=1.0,r=5,head=True,sx=1.45), upfwd=dict(o=(-2,5),s=1.0,r=8,head=True,sx=1.6))
FR['rider_jump_3']=dict(t=(0,0),h=(0,0),root=(122,124),
  fills=[('orange',[(117,138),(126,132),(146,137),(150,150),(145,161),(128,164),(118,157)]),('cream',[(106,108),(121,97),(129,109),(135,126),(133,136),(122,141),(112,134)])],
  edge=[[(135.5,130),(134,135),(127,141),(116,140)]],
  head=[(100,0),(240,0),(240,126),(214,128),(190,127),(176,127.5),(163,126.5),(152,123),(145,127),(140,127),(133,121),(127,108),(120,97),(100,97)],
  fwd=dict(o=(-10,12),s=1.0,r=-4,head=True,sx=1.82))

# ---- write
PX=342.0                                  # px per KL of the order's gun and effect art
GRIP={'fwd':102,'upfwd':102,'up':102,'down':118,'downfwd':118}          # where along the mill (px) the paws close
MUZZLE=244
GUNANG={'fwd':0,'upfwd':55,'up':90,'down':-90,'downfwd':-62}
class Pack:
    def __init__(self,name): self.dir=OUT+name+'/'; self.art={}; os.makedirs(self.dir+'art',exist_ok=True)
    def save(self,name,img,**e):
        f='art/'+name+'.webp'; img.save(self.dir+f,quality=92,method=6,exact=False); self.art[name]={'file':f,**{k:round(v,4) for k,v in e.items()}}
    def box(self,name,img,ppk,ax,ay,**e):
        """A picture on its own origin: ax, ay (px from the left, from the top) is where the game puts it."""
        self.save(name,img,x0=-ax/ppk,x1=(img.width-ax)/ppk,y0=-(img.height-ay)/ppk,y1=ay/ppk,**e)
    def done(self): json.dump(self.art,open(self.dir+'art.json','w'))
def centred(p,name,src,kl=None):
    i=Image.open(FX+src+'.png').convert('RGBA'); p.box(name,i,i.width/kl if kl else 380.0,i.width/2,i.height/2)
def hsv(i): return np.array(i.convert('RGB').convert('HSV')).astype(np.float32)
def back(h,a): return Image.merge('RGBA',(*Image.fromarray(np.clip(h,0,255).astype('uint8'),'HSV').convert('RGB').split(),a))
def amber(i):
    """Red-orange is for what hurts: the ordered flashes go to amber and cream."""
    h=hsv(i); hue=h[...,0]; h[...,0]=np.where(hue<30,26+(hue-10)*.25,hue); h[...,1]*=.82; return back(h,i.getchannel('A'))
def gold(i,m):
    """Brass from wood, keeping light and line."""
    h=hsv(i); g=h.copy(); g[...,0]=34; g[...,1]=np.clip(h[...,1]*1.05,0,255); g[...,2]=np.clip((h[...,2]-110)*1.5+118,0,245)
    dark=h[...,2]<70; g[dark]=h[dark]; h[m]=g[m]; return back(h,i.getchannel('A'))
def mills():
    a,b,l2=(Image.open(G+f'gun/{n}.png').convert('RGBA') for n in ('mill_crank_a','mill_crank_b','mill_lv2'))
    out={}
    for c,i in (('a',a),('b',b)):
        two=i.copy(); band=(191,0,214,140); two.paste(l2.crop(band),band)
        yy,xx=np.mgrid[0:140,0:260]
        three=gold(two,((xx>=97)&(xx<=118))|(xx>=214))
        out[c]=(i,two,three)
    return out
def main():
    p=Pack('hero')
    ground=['rider_run_1','rider_run_2','rider_run_3','rider_run_4','rider_idle_1','rider_idle_4','rider_jump_1','rider_skid']
    for n,aims in [(n,('fwd','upfwd','up')) for n in ground]+[('rider_jump_2',('fwd','upfwd','up','downfwd','down')),('rider_jump_3',('fwd',))]:
        s=art[n]
        for a in aims:
            c,g=aimframe(n,a); i=premul_resize(c,(c.width//K,c.height//K)); l,t,r,b=i.getbbox(); i=i.crop((l,t,r,b))
            ax=s['ax']+PAD[0]-l; ay=s['ay']-(i.height+t-PAD[1]-s['h'])            # of the bottom edge over the ground
            k=1.35/300; w=math.radians(GUNANG[a]); d=(102-GRIP[a])/PX
            gx=(g[0]-s['ax'])*k+d*math.cos(w); gy=(s['h']-g[1]+s['ay'])*k+d*math.sin(w)
            p.save(f'aim_{n[6:]}_{a}',i,w=i.width,h=i.height,ref=300,ax=ax,ay=ay,box=0,gx=gx,gy=gy)
    for a in GUNANG:                                                       # the paws alone, over the gun
        P=POSE[a]; size=(120*K,120*K); i=xform(paws(a),ARMS[a]['grip'],(60*K,60*K),GS*K*P['s'],P['r'],size)
        i=premul_resize(i,(120,120)); l,t,r,b=i.getbbox(); i=i.crop((l,t,r,b)); w=math.radians(GUNANG[a]); d=(102-GRIP[a])/PX*300/1.35
        p.box('aim_paws_'+a,i,300/1.35,60-l+d*math.cos(w),60-t-d*math.sin(w))
    for c,levels in mills().items():
        for n,i in enumerate(levels): p.box(f'mill_lv{n+1}_{c}',i,PX,102,70,gx=(MUZZLE-102)/PX,gy=0)
    q=Image.open(FX+'shot_pepper.png').convert('RGBA'); p.box('shot_pepper_1',q,260,q.width*.68,q.height/2)
    q=Image.open(G+'fx/pepper_shot_lv2.png').convert('RGBA'); p.box('shot_pepper_2',q,PX,182,41)
    h=hsv(q); streak=(np.mgrid[0:q.height,0:q.width][1]<158); h[streak,0]=30; h[streak,1]=np.clip(h[streak,1]+120,0,210); p.box('shot_pepper_3',back(h,q.getchannel('A')),PX*.85,182,41)
    for n in range(1,5): centred(p,f'shot_flick_{n}',f'shot_flick_{n}',.34); centred(p,f'shot_button_{n}',f'shot_flickex_{n}',.25)
    centred(p,'muzzle_flick_1','muzzle_1',.68); centred(p,'muzzle_flick_2','muzzle_2',.68); i=Image.open(FX+'muzzle_pepper.png').convert('RGBA'); p.box('muzzle_pepper_1',i,i.width/.5,i.width*.38,i.height/2)
    for n in (2,3):
        i=amber(Image.open(G+f'fx/flash_lv{n}.png').convert('RGBA')); p.box(f'muzzle_pepper_{n}',i,PX*(1.25 if n==2 else 1.4),150,149)
    for n in range(1,5): centred(p,f'fx_hit_{n}',f'hit_{n}',1.25); centred(p,f'fx_collect_{n}',f'collect_{n}',.8); centred(p,f'fx_dash_{n}',f'dash_{n}',1.3)
    for n in range(1,5): i=Image.open(FX+f'dust_{n}.png').convert('RGBA'); p.box(f'fx_dust_{n}',i,i.width/1.5,i.width/2,i.height*.86)
    for n in (1,2): centred(p,f'fx_break_flick_{n}',f'break_{n}',.6); centred(p,f'fx_break_button_{n}',f'breakex_{n}',.7); centred(p,f'fx_cloud_{n}',f'cloud_{n}',1.62)
    for n,s in (('fx_puff','puff'),('fx_puff_pepper','puff_pepper'),('fx_stars','stars'),('fx_tell','tell')): centred(p,n,s,{'puff':.32,'puff_pepper':.32,'stars':.9,'tell':.4}[s])
    i=Image.open(FX+'bell.png').convert('RGBA'); p.box('hero_bell',i,i.height/.17,i.width/2,i.height/2)
    p.done()
    q=Pack('sack')
    for n in ('idle_1','idle_2','windup','slam','hurt','slump','freed'):
        i=Image.open(G+f'sack/sack_{n}.png').convert('RGBA'); m={'freed':0,'slump':.5}.get(n,1.0)        # the Hush's drain
        c=np.array(i).astype(np.float32); rgb=c[...,:3]; y=rgb@np.array([.299,.587,.114],np.float32)
        g=y[...,None]+(rgb-y[...,None])*(1-.45*m); g=g*(1-.25*m)+np.array([139,143,150])*.25*m; g*=1-.15*m
        ink=np.clip((y[...,None]-30)/50,0,1); c[...,:3]=rgb*(1-ink)+g*ink                                       # the line stays black
        q.box('sack_'+n,Image.fromarray(np.clip(c,0,255).astype('uint8'),'RGBA'),310.9,558,1079)
    q.done()
main()
