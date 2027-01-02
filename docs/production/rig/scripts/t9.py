import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from t4 import *
import t4;t4.P=250
L=RIG['lag']['max'];_p=t4.pair
grid([(b,p+'downfwd','downfwd',1) for p in('aim_',) for b in('rise','fall','idle_1','skid','land')]+[(b,'fire_downfwd','downfwd',-1) for b in('rise','fall','idle_1','skid','land')],5,'z3.png',cw=390,ch=520,oy=510)
