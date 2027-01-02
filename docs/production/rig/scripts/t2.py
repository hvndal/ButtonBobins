import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
import sys
P=200;btns=['run_3','run_1','run_4','run_2','idle_1','land','skid','rise','fall'];aims=list(ANG)
V=View(5*420,len(btns)*400,P,0,0)
for r,b in enumerate(btns):
    for c,a in enumerate(aims):
        V.ox,V.oy=c*420+190,r*400+385
        cv2.line(V.im,(c*420,V.oy),(c*420+420,V.oy),(1,1,1,1),1)
        pair(V,b,('fire_' if 'fire' in sys.argv else 'aim_')+a,a,side=-1 if 'back' in sys.argv else 1)
V.out().save('/tmp/claude-0/s/310881475680/scratchpad/rig/work/grid.png')
