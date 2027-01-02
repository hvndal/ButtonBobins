import glob
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
REPO="/home/user/ButtonBobins"; WEB=REPO+"/web-playtest/assets/art/"; REF=REPO+"/Art/Reference/"
APP=REPO+"/ButtonBobbin/Resources/Level1/"
TS="/tmp/claude-0/s/310881475680/scratchpad/pack/Art/Pack/transparent_sprites/"
def sheet(key): return Image.open(glob.glob(TS+'*__'+key+'_*')[0]).convert('RGBA')

def label(mask):
    """8-connected components of a bool array, by row runs + union find."""
    par=[]
    def find(i):
        while par[i]!=i: par[i]=par[par[i]]; i=par[i]
        return i
    runs=[]; prev=[]
    for y in range(mask.shape[0]):
        d=np.flatnonzero(np.diff(np.concatenate(([0],mask[y].view(np.uint8),[0]))))
        cur=[]
        for s,e in zip(d[::2],d[1::2]):
            i=len(par); par.append(i); cur.append((s,e,i)); runs.append((y,s,e,i))
            for ps,pe,pi in prev:
                if ps<=e and pe>=s:
                    a,b=find(i),find(pi)
                    if a!=b: par[a]=b
        prev=cur
    comps={}
    for y,s,e,i in runs: comps.setdefault(find(i),[]).append((y,s,e))
    return list(comps.values())

def keep(im, pred, thr=30):
    """Keep only the components for which pred(cx, cy, area, box) is true (plus their soft edge)."""
    a=np.array(im); m=a[:,:,3]>thr; out=np.zeros(m.shape,bool)
    for c in label(m):
        area=sum(e-s for _,s,e in c); x0=min(s for _,s,e in c); x1=max(e for _,s,e in c); y0=c[0][0]; y1=c[-1][0]+1
        cx=sum((s+e-1)/2*(e-s) for _,s,e in c)/area; cy=sum(y*(e-s) for y,s,e in c)/area
        if pred(cx,cy,area,(x0,y0,x1,y1)):
            for y,s,e in c: out[y,s:e]=True
    grow=np.array(Image.fromarray((out*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)))>0
    a[:,:,3]=np.where(grow,a[:,:,3],0)
    return Image.fromarray(a)

def bbox(im,thr=8): return im.getchannel('A').point(lambda v:255 if v>thr else 0).getbbox()
def trim(im): return im.crop(bbox(im))
def frame(key,i,n=4,minarea=12):
    """Drawing i (0 based) of a pack sheet: the components whose centre is in that quarter."""
    im=sheet(key); w=im.width/n
    return trim(keep(im, lambda cx,cy,a,b: int(cx//w)==i and a>=minarea))
def erode(im,px=1):
    a=im.getchannel('A')
    for _ in range(px): a=a.filter(ImageFilter.MinFilter(3))
    im=im.copy(); im.putalpha(a); return im
def pad_square(ims, margin=4):
    """Put frames of one animation on one shared square canvas, each centred."""
    s=max(max(i.size) for i in ims)+margin*2; out=[]
    for i in ims:
        c=Image.new('RGBA',(s,s),(0,0,0,0)); c.alpha_composite(i,((s-i.width)//2,(s-i.height)//2)); out.append(c)
    return out
def ramp(im, stops):
    """Recolour by luminance through colour stops [(lum 0..1,(r,g,b)),...]."""
    a=np.array(im).astype(float); l=(a[:,:,0]*.3+a[:,:,1]*.59+a[:,:,2]*.11)/255.
    for ch in range(3): a[:,:,ch]=np.interp(l,[s[0] for s in stops],[s[1][ch] for s in stops])
    return Image.fromarray(a.astype('uint8'))
def hue_coral_to_amber(im, deg=16):
    """Rotate only red/coral hues toward amber so nothing reads as a pounce target."""
    a=im.getchannel('A'); h,s,v=im.convert('RGB').convert('HSV').split()
    hn=np.array(h).astype(int); sn=np.array(s); sel=((hn<20)|(hn>235))&(sn>60)
    hn=np.where(sel,(hn+round(deg*255/360))%256,hn).astype('uint8')
    out=Image.merge('HSV',(Image.fromarray(hn),s,v)).convert('RGB').convert('RGBA'); out.putalpha(a); return out

def amberize(im):
    """Coral/pink pixels -> amber ramp, purple-navy line -> warm ink. Other hues (aqua puffs, cream) are left."""
    a=np.array(im); h,s,v=[np.array(c).astype(int) for c in im.convert('RGB').convert('HSV').split()]
    warm=np.array(ramp(im,[(0,(27,20,16)),(.25,(120,66,20)),(.5,(214,136,40)),(.72,(240,184,76)),(.88,(250,220,140)),(1,(250,242,214))]))
    red=((h<24)|(h>205))&(s>28)&(v>=95); line=(h>160)&(h<=240)&(v<130)&(s>60)
    a[red,:3]=warm[red,:3]; a[line,:3]=(a[line,:3].mean(axis=1,keepdims=True)*[.9,.65,.45]).astype('uint8')
    return Image.fromarray(a)
def tidy(im):
    """No pure white (clamp to paper cream) and no neutral grey (warm it)."""
    a=np.array(im.convert('RGBA')).astype(int)
    white=(a[:,:,:3].min(axis=2)>232)
    a[white,:3]=np.minimum(a[white,:3],[250,242,222])
    rgb=a[:,:,:3]; l=rgb.mean(axis=2); g=(rgb.max(axis=2)-rgb.min(axis=2)<18)&(l>55)&(l<232)
    cool=g&(rgb[:,:,2]>rgb[:,:,0]+2)
    a[g&~cool,:3]+=np.array([8,0,-10]); a[cool,:3]+=np.array([-12,5,7])
    return Image.fromarray(np.clip(a,0,255).astype('uint8'))
