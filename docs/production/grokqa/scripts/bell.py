import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cc import comps
from PIL import Image,ImageDraw
for f in sys.argv[1:]:
    a=np.array(Image.open(f).convert('RGBA')).astype(int); r,g,b,al=[a[...,i] for i in range(4)]
    gold=(al>200)&(r>150)&(g>125)&(g<215)&(b<90)&(r-g>20)
    gold[:a.shape[0]//2]=False; gold[:,:a.shape[1]//2]=False
    c=comps(gold,40)[:2]
    # tail tip / extremes
    ys,xs=np.nonzero(al>128)
    print(os.path.basename(f),'bell',[(n,(x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0) for n,x0,y0,x1,y1,_ in c],'xmin',xs.min(),'xmax',xs.max(),'bot',ys.max()+1)
