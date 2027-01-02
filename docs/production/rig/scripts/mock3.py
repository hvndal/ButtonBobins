import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
import copy
from PIL import ImageDraw
RIG['kick']=dict(gunKL=.05,bobbinKL=.02);R0=copy.deepcopy(RIG);RIG['layer']={k:{x:'behind' for x in ANG} for k in('side','back')}
P=200;W,H=300,370
rows=[[('run_3','aim_fwd','fwd',1,dx,-dy,0) for dx,dy in((0,.06),(.06,.1),(.1,.1),(-.08,.1))]+[('run_1','aim_fwd','fwd',1,dx,-dy,0) for dx,dy in((0,.06),(.06,.1),(.1,.1),(-.08,.1))],
 [('idle_1','seat_1',None,1,dx,-dy,0) for dx,dy in((-.08,.14),(-.14,.16),(-.18,.18),(-.14,.12))]+[('run_1','seat_1',None,1,dx,-dy,0) for dx,dy in((-.06,.1),(-.12,.12))]+[('land','aim_fwd','fwd',1,dx,-dy,0) for dx,dy in((.06,.04),(.1,.07))],
 [('rise','aim_fwd','fwd',1,dx,-.1-e,t) for dx,e,t in((-.1,0,-12),(-.1,0,12),(-.14,.04,-12),(-.14,.1,-15),(-.06,.1,-15),(-.14,.1,0))]+[('rise','seat_1',None,1,-.16,-.2,-15),('rise','aim_up','up',1,-.12,-.16,-12)]]
out=Image.new('RGB',(W*8,H*3));d=ImageDraw.Draw(out)
for r,row in enumerate(rows):
    for i,(b,p,a,s,dx,dy,t) in enumerate(row):
        v=View(W,H,P,130,360);q=R0['button'][b];RIG['button'][b]=dict(q,saddle=[q['saddle'][0]+dx,q['saddle'][1]+dy],tilt=t)
        pair(v,b,p,a,side=s);out.paste(v.out(),(i*W,r*H));d.text((i*W+4,r*H+4),f'{b} {dx} {dy:.2f} t{t}',fill='white')
out.save('/tmp/claude-0/s/310881475680/scratchpad/rig/work/mock3.png')
