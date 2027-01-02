import sys,os,numpy as np
from PIL import Image
try:
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from cc import comps as C; from PIL import ImageFilter
except Exception as e: print(e); sys.exit()
def comps(a,mask,minn=200):
    return [c[:5] for c in C(mask,minn)]
def close(m,k=7):
    return np.array(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k)))>127
for f in sys.argv[1:]:
    a=np.array(Image.open(f).convert('RGBA')).astype(int)
    r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
    gray=(al>200)&(abs(r-g)<22)&(abs(g-b)<22)&(r>70)&(r<215)
    gray=close(gray)
    orange=(al>200)&(r>150)&(g>50)&(g<140)&(b<80)
    t=comps(a,gray)[:1]; o=comps(a,close(orange))[:1]
    ys,xs=np.nonzero(al>128)
    print(os.path.basename(f),Image.open(f).size,'bbox',xs.min(),ys.min(),xs.max()+1,ys.max()+1,'thimble',t,'orange',o)
