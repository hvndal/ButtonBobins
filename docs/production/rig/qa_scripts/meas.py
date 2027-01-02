import sys,json
from PIL import Image
import numpy as np
base,A=sys.argv[1:3]
SA=json.load(open('/home/user/ButtonBobins/ButtonBobbin/Resources/Shared/art.json')); J=json.load(open(base+'/staging/rig.json'))['art']
def bell(path,ref):
    im=np.array(Image.open(path).convert('RGBA')).astype(int); r,g,b,a=[im[...,i] for i in range(4)]
    m=(a>200)&(r>170)&(g>110)&(g<190)&(b<90)&(r-g>25)&(r-g<90)   # brass
    ys,xs=np.nonzero(m)
    # largest blob approx: use median-centred window
    cx,cy=np.median(xs),np.median(ys); k=(abs(xs-cx)<40)&(abs(ys-cy)<40)
    w=xs[k].max()-xs[k].min(); h=ys[k].max()-ys[k].min()
    return round(w/ref*1.35,3),round(h/ref*1.35,3),int(k.sum())
def eye(path,ref):
    im=np.array(Image.open(path).convert('RGBA')).astype(int); r,g,b,a=[im[...,i] for i in range(4)]
    return None
for s,n in [('rider_run_1','button4_run_1'),('rider_run_2','button4_run_2'),('rider_run_3','button4_run_3'),('rider_idle_1','button4_idle_1')]:
    print(s,bell(A+'/'+s+'.webp',SA[s]['ref']),'|',n,bell(base+'/staging/'+J[n]['file'],J[n]['ref']))
# heights
for s in ['rider_run_1','rider_idle_1','rider_jump_1']:
    a=SA[s]; print(s,'h KL',round((a['h']+a['ay'])/a['ref']*1.35,3))
m=np.array(Image.open(base+'/qa_work/mock.png').convert('RGB')).astype(int)
bg=np.array([38,62,72]); W=420;H=430;gy=400;PX=300/1.35
for row in (1,2):
    out=[]
    for i in range(5):
        c=m[H*row:H*row+gy-2, i*W:(i+1)*W]; d=(abs(c-bg).sum(axis=2)>40); ys=np.nonzero(d.any(axis=1))[0]
        out.append(round((gy-ys.min())/PX,2))
    print('row',row,out)
