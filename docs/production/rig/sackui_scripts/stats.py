import sys,numpy as np
from PIL import Image
# body / shoe / patch colour medians + shoe geometry
for f in sys.argv[1:]:
    a=np.array(Image.open(f).convert('RGBA')).astype(int); r,g,b,al=[a[...,i] for i in range(4)]
    op=al>250
    H=a.shape[0]; yy,xx=np.mgrid[:H,:a.shape[1]]
    blue=op&(b>r+30)&(b>90); cream=op&(r>215)&(g>170)&(b>90)&(b<200)
    sh=op&(r-b>70)&(r>90)&(r<190)&(g<110)&(yy>H*0.8)
    shade=op&(r>170)&(r<212)&(g>130)&(r-b>50)&(r-b<100)
    ink=op&(r<50)&(g<50)
    def med(m): return [int(v) for v in np.median(a[m][:,:3],0)] if m.sum()>50 else None
    ys,xs=np.nonzero(sh); by,bx=np.nonzero(blue)
    print(f.split('/')[-1].ljust(22),'cream',med(cream),'shade',med(shade),'patch',med(blue),'sqrtA %.0f'%blue.sum()**.5,'pc',int(bx.mean()),int(by.mean()),'shoe',med(sh),'sqrtA %.0f'%sh.sum()**.5,'shoex',(xs.min(),xs.max()),'inkpx',med(ink))
