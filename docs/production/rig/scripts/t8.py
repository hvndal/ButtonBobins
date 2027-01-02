import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from t4 import *
import t4;t4.P=300
grid([(b,('fire_' if i%2 else 'aim_')+a,a,1) for i,(b,a) in enumerate([('run_3','fwd'),('run_1','fwd'),('run_4','up'),('run_2','upfwd'),('idle_1','fwd'),('rise','fwd'),('fall','down'),('land','fwd')])],4,'z2.png',cw=480,ch=580,oy=570)
