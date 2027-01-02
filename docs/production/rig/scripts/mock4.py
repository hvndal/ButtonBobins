import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
import copy
from PIL import ImageDraw
RIG['kick']=dict(gunKL=.05,bobbinKL=.02);R0=copy.deepcopy(RIG)
P=200;W,H=300,390
def T(b,p,a,s,X,Y,t,l):return (b,p,a,s,X,Y,t,l)   # X,Y absolute anchor
f='front';k='behind'
rows=[[T('fall','aim_fwd','fwd',1,.04,.58,0,k),T('fall','aim_fwd','fwd',1,.1,.55,0,k),T('fall','aim_upfwd','upfwd',1,-.02,.55,0,k),T('fall','seat_1',None,1,-.12,.52,0,k),
  T('fall','aim_downfwd','downfwd',1,-.02,.66,0,f),T('fall','aim_downfwd','downfwd',1,.1,.62,0,k),T('fall','fire_downfwd','downfwd',1,-.02,.66,0,f),T('fall','fire_downfwd','downfwd',1,.1,.62,0,k)],
 [T('rise','aim_downfwd','downfwd',1,-.08,.95,-12,f),T('rise','aim_downfwd','downfwd',1,-.08,.9,0,f),T('rise','fire_downfwd','downfwd',1,-.08,.95,-12,f),T('rise','aim_downfwd','downfwd',1,-.02,.9,-12,k),
  T('rise','aim_down','down',1,-.3,.72,-12,f),T('rise','aim_down','down',1,-.36,.7,0,f),T('rise','fire_down','down',1,-.34,.72,0,f),T('rise','aim_down','down',-1,-.1,.8,0,f)],
 [T('fall','aim_down','down',1,-.14,.68,0,f),T('fall','aim_down','down',1,-.3,.62,0,f),T('fall','fire_down','down',1,-.26,.62,0,f),T('fall','aim_down','down',1,-.26,.62,0,k),
  T('fall','aim_downfwd','downfwd',-1,.1,.66,0,f),T('rise','aim_downfwd','downfwd',-1,-.1,.8,12,f),T('fall','aim_fwd','fwd',-1,.0,.58,0,f),T('rise','aim_fwd','fwd',-1,-.1,.8,-12,f)]]
RIG['nudge']={}
out=Image.new('RGB',(W*8,H*3));d=ImageDraw.Draw(out)
for r,row in enumerate(rows):
    for i,(b,p,a,s,X,Y,t,l) in enumerate(row):
        v=View(W,H,P,140,380);q=R0['button'][b];RIG['button'][b]=dict(q,saddle=[X,Y],tilt=t);RIG['layer']={kk:{x:l for x in ANG} for kk in('side','back')}
        pair(v,b,p,a,side=s);out.paste(v.out(),(i*W,r*H));d.text((i*W+4,r*H+4),f'{b} {p} {X} {Y:.2f} t{t} {l}',fill='white')
out.save('/tmp/claude-0/s/310881475680/scratchpad/rig/work/mock4.png')
