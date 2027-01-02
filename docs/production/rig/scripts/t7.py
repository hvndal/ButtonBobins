import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
V=View(2000,1000,215,0,0)
for i,a in enumerate(ANG):
    for b in(0,1):V.ox,V.oy=i*400+190,495+b*500;flutter(V,a,b,side=1 if b==0 else -1)
V.out().save('/tmp/claude-0/s/310881475680/scratchpad/rig/work/fl.png')
