import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from t4 import *
b=['run_3','run_1','run_4','run_2','idle_1','land','skid','rise','fall']
grid([(x,'aim_fwd' if i%2 else 'fire_upfwd','fwd' if i%2 else 'upfwd',1) for i,x in enumerate(b+['run_4','run_2','idle_1'])],6,'q1.png')
grid([('run_1','aim_fwd','fwd',-1),('run_3','aim_upfwd','upfwd',-1),('idle_1','aim_up','up',-1),('rise','aim_downfwd','downfwd',-1),('fall','aim_down','down',-1),('skid','aim_fwd','fwd',-1),
 ('run_2','fire_downfwd','downfwd',1),('run_1','aim_down','down',1),('rise','fire_down','down',1),('fall','fire_down','down',1),('fall','fire_downfwd','downfwd',1),('idle_1','seat_1',None,1)],6,'q2.png')
