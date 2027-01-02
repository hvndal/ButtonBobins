import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
P=300
T=[('run_1',(0,0)),('run_1',(-.08,.02)),('run_3',(-.08,.02)),('run_4',(-.08,.02)),('idle_1',(-.06,.1)),('idle_1',(-.14,.06)),('skid',(0,.14)),('rise',(-.04,.12))]
V=View(4*480,4*440,P,0,0)
for i,(b,n) in enumerate(T):
  for j,a in enumerate(['fwd','upfwd']):
    RIG['nudge'][b]=dict(front=n)
    c=i%4;r=i//4*2+j
    V.ox,V.oy=c*480+220,r*440+(435 if b!='rise' else 520)
    sub=View(480,440,P,220,435 if b!='rise' else 530);pair(sub,b,('aim_','fire_')[j]+a,a)
    V.im[r*440:r*440+440,c*480:c*480+480]=sub.im
V.out().save('/tmp/claude-0/s/310881475680/scratchpad/rig/work/z.png')
