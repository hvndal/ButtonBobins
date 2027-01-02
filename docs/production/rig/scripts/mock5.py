import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
import copy
from PIL import ImageDraw
RIG['kick']=dict(gunKL=.05,bobbinKL=.02);R0=copy.deepcopy(RIG)
P=330;W,H=460,620
def T(b,p,a,s,X,Y,t,l):return (b,p,a,s,X,Y,t,l)   # X,Y absolute anchor
f='front';k='behind'
rows=[[T('rise','aim_down','down',1,-.38,.72,0,f),T('rise','fire_down','down',1,-.38,.72,0,f),T('fall','aim_down','down',1,-.22,.68,0,f),T('fall','fire_down','down',1,-.22,.68,0,f),T('fall','aim_down','down',-1,.02,.70,0,f),T('fall','fire_down','down',-1,.02,.7,0,f)],
[T('fall','aim_downfwd','downfwd',-1,-.02,.7,0,k),T('fall','fire_downfwd','downfwd',-1,-.02,.7,0,k),T('rise','aim_downfwd','downfwd',-1,-.1,.8,0,k),T('rise','fire_downfwd','downfwd',-1,-.1,.8,0,k),T('rise','fire_downfwd','downfwd',1,-.02,.92,-12,k),T('rise','fire_down','down',-1,-.1,.8,0,f)]]
RIG['nudge']={}
out=Image.new('RGB',(W*6,H*2));d=ImageDraw.Draw(out)
for r,row in enumerate(rows):
    for i,(b,p,a,s,X,Y,t,l) in enumerate(row):
        v=View(W,H,P,200,600);q=R0['button'][b];RIG['button'][b]=dict(q,saddle=[X,Y],tilt=t);RIG['layer']={kk:{x:l for x in ANG} for kk in('side','back')}
        pair(v,b,p,a,side=s);out.paste(v.out(),(i*W,r*H));d.text((i*W+4,r*H+4),f'{b} {p} {X} {Y:.2f} t{t} {l}',fill='white')
out.save('/tmp/claude-0/s/310881475680/scratchpad/rig/work/mock5.png')
