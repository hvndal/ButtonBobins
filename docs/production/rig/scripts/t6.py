import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
it=[]
V=View(1500,1200,450,0,0)
for i,n in enumerate(['idle_1','run_1','run_4']):
    V.ox,V.oy=i*500+220,690;b=RIG['button'][n];V.figure(b['art'],0,0);V.figure(b['blink'],0,0)
for i,n in enumerate(['seat_1','seat_2','aim_fwd']):
    V.ox,V.oy=i*500+220,1200;V.figure('bobbin4_'+n,0,.05)
    if i!=0:V.figure('bobbin4_'+n+'_blink',0,.05)
V.out().save('/tmp/claude-0/s/310881475680/scratchpad/rig/work/blink.png')
