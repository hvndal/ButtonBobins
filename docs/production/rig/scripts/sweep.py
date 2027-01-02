import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from check import *
import draw
out={}
for a,c0 in list(draw.ANG.items()):
    lo=hi=0
    for sgn in(-1,1):
        for k in range(2,29,2):
            draw.ANG[a]=c0+sgn*k;ok=True
            for b,d in RIG['button'].items():
                if a.startswith('down') and b not in('rise','fall','run_1','run_2','run_3','run_4'):continue
                kp=keep(d['keepout'])
                for p in('aim_','fire_'):
                    for L in(RIG['lag']['min'],RIG['lag']['max']):
                        if (np.maximum.reduce(pair(V(),b,p+a,a,lag=L,kick=0,only=True))[kp]>.3).any():ok=False
            if not ok:break
            if sgn<0:lo=-k
            else:hi=k
        draw.ANG[a]=c0
    out[a]=[c0+lo,c0+hi];print(a,out[a])
json.dump(out,open('/tmp/claude-0/s/310881475680/scratchpad/rig/work/range.json','w'))
