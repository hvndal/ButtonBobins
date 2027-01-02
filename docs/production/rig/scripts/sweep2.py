import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from check import *
import draw
for a,offs in dict(fwd=[4,10,16,22,27,-18,-22],downfwd=[-6,-12,-22],down=[15,22]).items():
    c0=draw.ANG[a]
    for k in offs:
        draw.ANG[a]=c0+k;need={}
        for b,d in RIG['button'].items():
            if a!='fwd' and b not in('rise','fall'):continue
            for e in np.arange(0,.2,.02):
                kp=keep(d['keepout'])
                if not any((np.maximum.reduce(pair(V(),b,p+a,a,lag=RIG['lag']['min']+e,only=True))[kp]>.3).any() for p in('aim_','fire_')):break
            if e:need[b]=round(float(e),2)
        print(a,c0+k,need)
    draw.ANG[a]=c0
