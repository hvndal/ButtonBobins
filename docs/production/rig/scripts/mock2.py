"""Seat variants side by side. rows: drop/order."""
import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
import copy
RIG['kick']=dict(gunKL=.05,bobbinKL=.02);R0=copy.deepcopy(RIG)
P=200;W,H=330,400
cs=[('run_3','aim_fwd','fwd',1),('run_1','aim_fwd','fwd',1),('run_2','aim_upfwd','upfwd',1),('run_4','aim_up','up',1),('idle_1','aim_fwd','fwd',1),('idle_1','seat_1',None,1),('skid','aim_fwd','fwd',1),('land','aim_fwd','fwd',1),('run_1','aim_fwd','fwd',-1),('idle_1','aim_up','up',-1)]
out=Image.new('RGB',(W*len(cs),H*3))
for r,(dr,o) in enumerate([(0,'front'),(.1,'front'),(.1,'behind')]):
    for i,(b,p,a,s) in enumerate(cs):
        v=View(W,H,P,150,385);RIG['button'][b]=dict(R0['button'][b],saddle=[R0['button'][b]['saddle'][0],R0['button'][b]['saddle'][1]-dr])
        RIG['layer']={k:{x:o for x in ANG} for k in('side','back')}
        pair(v,b,p,a,side=s);out.paste(v.out(),(i*W,r*H))
out.save('/tmp/claude-0/s/310881475680/scratchpad/rig/work/mock2.png')
