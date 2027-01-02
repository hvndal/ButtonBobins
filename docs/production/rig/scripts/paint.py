import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/rig/scripts')
sys.path.append("/root/.local/lib/python3.13/site-packages")
import numpy as np,cv2
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from table import *
R='/tmp/claude-0/s/310881475680/scratchpad/rig/';G=R+'src/Art/Grok/'
def load(p):return np.array(Image.open(p).convert('RGBA'))
def hsv(a):
    h=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2HSV_FULL).astype(float);return h[...,0]*360/255,h[...,1]/255,h[...,2]/255
def poly(shape,pts,ss=4):
    m=Image.new('L',(shape[1]*ss,shape[0]*ss));ImageDraw.Draw(m).polygon([(x*ss,y*ss) for x,y in pts],fill=255)
    return np.array(m.resize((shape[1],shape[0]),Image.BOX)).astype(float)/255
ref=load(R+'repo/ButtonBobbin/Resources/Shared/art/rider_run_1.webp')
h,s,v=hsv(ref);yy,xx=np.mgrid[:ref.shape[0],:ref.shape[1]]
m=(h>25)&(h<45)&(s>.12)&(s<.32)&(v>.85)&(yy<165)&(yy>55)&(xx<190);m[:,190:]=0
TARGET=np.median(ref[m][:,:3],0)
def whiten(a,hat):
    h,s,v=hsv(a);al=a[...,3]>128
    light=al&(v>.5)
    peach=light&(h>=21.5)&(h<=45)&(s>.15)&(s<.62)
    lab,n=nd.label(peach)
    inhat=poly(a.shape,hat)>.5
    area=nd.sum(peach,lab,range(1,n+1));hatf=nd.mean(inhat,lab,range(1,n+1))
    # small fur-coloured specks inside scarf, mouth or ears are not fur: they sit among pink or red pixels
    red=light&(h<20)&(s>.4); near=nd.uniform_filter(red.astype(float),9)
    redf=nd.mean(near,lab,range(1,n+1))
    ok=[i+1 for i in range(n) if hatf[i]<.5 and (area[i]>250 or (area[i]>=3 and redf[i]<.2))]
    fur=np.isin(lab,ok)
    other=(light&~fur&((h<21.5)|inhat|(h>45)))
    d1=nd.distance_transform_edt(~fur);d2=nd.distance_transform_edt(~other)
    w=np.clip((d2-d1)/2+.5,0,1)*(d1<5)
    w[fur]=1
    big=np.isin(lab,[i for i in ok if area[i-1]>250])&(v>.9)
    base=np.median(a[big][:,:3],0)
    gain=TARGET/base
    c=a[...,:3].astype(float);lum=c.max(-1,keepdims=True)/255
    g=1+(gain-1)*np.clip((lum-.12)/.3,0,1)      # ink keeps its own colour
    o=c*g
    # deep shade: pull the leftover orange towards the target's hue
    t=o.max(-1,keepdims=True)*TARGET/TARGET.max(); o=o*.65+t*.35*1.0
    o=np.where(lum<.2,c,o)
    out=a.copy();out[...,:3]=np.clip(c*(1-w[...,None])+o*w[...,None],0,255)
    med=np.median(out[big][:,:3],0)
    return out,base,med
def socks(a):
    """button_run_3: black socks on the front paws, colour and grain from run_2's paw."""
    src=load(G+'batch7/button_run_2.png')
    p=poly(a.shape,SOCK);h,s,v=hsv(a)
    cream=(h>22)&(h<50)&(s<.6)&(v>.45)&(a[...,3]>128)
    lab,n=nd.label(cream&(p>.5))
    keep=np.isin(lab,1+np.nonzero(nd.sum(cream,lab,range(1,n+1))>60)[0])
    w=nd.binary_dilation(keep,iterations=1)&(p>0)
    c=a[...,:3].astype(float);L=c.max(-1)
    hs,ss,vs=hsv(src);dark=(vs<.35)&(ss<.35)&(src[...,3]>250)&(nd.uniform_filter((vs<.35).astype(float),7)>.97)
    sock=np.median(src[dark][:,:3],0)
    rng=np.random.default_rng(3);n=nd.gaussian_filter(rng.normal(0,1,L.shape),.7);n=n/n.std()*5
    k=np.clip(L/235,0,1)[...,None]
    ink=np.array([12,10,12.]);o=ink+(sock+n[...,None]-ink)*k**1.3
    f=nd.gaussian_filter(w.astype(float),.5)[...,None]
    out=a.copy();out[...,:3]=np.clip(c*(1-f)+o*f,0,255);return out,sock
SOCK=[(280,395),(304,394),(307,405),(309,392),(326,404),(336,410),(345,420),(345,442),(325,450),(300,450),(282,442),(276,425)]
