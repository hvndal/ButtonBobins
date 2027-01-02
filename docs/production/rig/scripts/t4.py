import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
P=210
def grid(T,cols,out,cw=340,ch=400,oy=390):
    rows=-(-len(T)//cols);V=View(cw*cols,ch*rows,P,0,0)
    for i,(b,p,a,s) in enumerate(T):
        sub=View(cw,ch,P,cw//2-10,oy);pair(sub,b,p,a,side=s);r,c=divmod(i,cols);V.im[r*ch:r*ch+ch,c*cw:c*cw+cw]=sub.im
    V.out().save('/tmp/claude-0/s/310881475680/scratchpad/rig/work/'+out)
