"""Interim pour pictures with the same boxes as the baked ones: x -0.9..0.9, y -0.2..3.9 KL, 342 px per KL."""
import sys,json;sys.path.append("/root/.local/lib/python3.13/site-packages")
import numpy as np
from PIL import Image
O,B=sys.argv[1:3];P=342;W,H=round(1.8*P),round(4.1*P);gy=round(3.9*P);M=json.load(open(O+'/manifest.json'));A=M['assets']
op=lambda p:Image.open(p).convert('RGBA')
spout=op(B+'/pour_off.png').resize((W,H),Image.LANCZOS);LIP=round(.43*P)
def paste(c,n,cx=W/2):
    a=A[n];i=op(O+'/'+a['file']);ax,ay=a['anchor'];c.alpha_composite(i,(round(cx-ax),round(gy-ay))) if cx-ax>=0 else c.alpha_composite(i.crop((round(ax-cx),0,min(i.width,round(ax-cx)+W),i.height)),(0,round(gy-ay)))
arr={}
for n in range(1,7):
    s=op(f'{O}/fx/pour_wide_{n}.png');t=Image.new('RGBA',(W,H));y=gy
    while y>LIP:
        h=min(800,y-LIP);t.alpha_composite(s.crop((0,800-h,256,800)),(W//2-128,y-h));y-=h
    c=Image.new('RGBA',(W,H))
    if 'pour_splash_back' in A:paste(c,'pour_splash_back')
    c.alpha_composite(t);
    # the stream leaves from inside the lip: the spout's upper half stays in front
    sp=np.array(spout);yy,xx=np.mgrid[:H,:W];sp[yy>LIP+.02*P+.0*xx]=0;c2=spout.copy();c2.alpha_composite(c);c2.alpha_composite(Image.fromarray(sp))
    paste(c2,'pour_splash_front');paste(c2,'pour_splash_steam');arr[f'pour_on_{n}']=c2
d=np.array(op(B+'/pour_drip.png').resize((W,H),Image.LANCZOS)).astype(float);rgb=d[...,:3];aqua=(rgb[...,2]>rgb[...,0]+12)&(rgb.max(-1)>110);L=rgb.max(-1,keepdims=True)/240
d[...,:3]=np.where(aqua[...,None],np.array([201,129,46.])*L,rgb);arr['pour_drip']=Image.fromarray(np.clip(d,0,255).astype(np.uint8));arr['pour_off']=spout
for k,i in arr.items():
    i.save(f'{O}/fx/{k}.png',optimize=True);A[k]=dict(file=f'fx/{k}.png',canvas=[W,H],x0=-.9,x1=.9,y0=-.2,y1=3.9,verdict='interim, drop-in for the baked pour pictures (same box)')
json.dump(M,open(O+'/manifest.json','w'),indent=1)
C=Image.new('RGB',(W*5,H),(42,92,98))
for j,k in enumerate(('pour_on_1','pour_on_3','pour_on_5','pour_drip','pour_off')):C.paste(arr[k],(j*W,0),arr[k])
C.resize((C.width//2,C.height//2),1).save(O+'/previews/8_pour_dropin.png')
