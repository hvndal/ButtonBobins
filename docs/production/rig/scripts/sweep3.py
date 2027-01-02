"""Auto-aim: every angle in 2.5 degree steps, gun at the true angle, Bobbin lifted by liftPerDeg."""
import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from check import *
import draw
AA=RIG['autoAim'];n=0;bad=[]
for a,(lo,hi) in AA['sectorsDeg'].items():
    c0=draw.ANG[a]
    for th in np.arange(lo,hi+.1,2.5):
        draw.ANG[a]=th;l=min(AA['liftMax'],abs(th-c0)*AA['liftPerDeg'][a])
        for b,d in RIG['button'].items():
            if a.startswith('down') and b not in('rise','fall'):continue
            kp=keep(d['keepout'])
            for p in('aim_','fire_'):
                for L,g in((RIG['lag']['min'],'mill4_a'),(RIG['lag']['max'],'mill4_a'),(RIG['lag']['min'],'mill4_b'),(RIG['lag']['max'],'mill4_b')):
                    n+=1;o=(np.maximum.reduce(pair(V(),b,p+a,a,lag=L+l,gun=g,only=True))[kp]>.3).sum()
                    if o:bad.append((b,p+a,float(th),L,int(o)))
    draw.ANG[a]=c0
print(n,'auto-aim combinations,',len(bad),'cover');print(bad[:40])
