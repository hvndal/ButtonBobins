import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
from PIL import ImageDraw
import copy
P=230;W,H=370,470;V=json.loads(sys.argv[1]);F=RIG['flutter'];F0=copy.deepcopy(F)
out=Image.new('RGB',(W*5,H*len(V)));d=ImageDraw.Draw(out)
for r,(s,dd,bt) in enumerate(V):
    for i,a in enumerate(ANG):
        v=View(W,H,P,160,425);k='at' if s>0 else 'back';q=F0['poses'][a][k];F['poses'][a][k]=[q[0]+dd[i][0],q[1]+dd[i][1]]
        flutter(v,a,bt,side=s);e=F['partner']['keepout'];out.paste(v.out(),(i*W,r*H));d.text((i*W+4,r*H+2),f'{a} {s} {dd[i]}',fill='white')
out.save('/tmp/claude-0/s/310881475680/scratchpad/rig/work/fl.png')
