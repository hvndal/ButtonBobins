import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
from PIL import ImageDraw
P=int(sys.argv[2]) if len(sys.argv)>2 else 150;k=P/200;W,H=int(290*k),int(390*k)
BS=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='-' else list(RIG['button'])
cols=[('fwd',1),('upfwd',1),('up',1),(None,1),('fwd',-1),('upfwd',-1),('up',-1),('downfwd',1),('downfwd*',1),('down',1),('down*',1),('downfwd',-1),('down*',-1)]
if len(BS)>2 or BS[0] not in('rise','fall'):cols=cols[:7] if not any(b in('rise','fall') for b in BS) else cols
out=Image.new('RGB',(W*len(cols),H*len(BS)));d=ImageDraw.Draw(out)
for r,b in enumerate(BS):
    for i,(a,s) in enumerate(cols):
        f=a and a.endswith('*');a=a.strip('*') if a else a
        if a and a.startswith('down') and b not in('rise','fall'):continue
        v=View(W,H,P,int(140*k),int(380*k));pair(v,b,(('fire_' if f else 'aim_')+a) if a else 'seat_1',a,side=s,kick=1 if f else 0);out.paste(v.out(),(i*W,r*H));d.text((i*W+4,r*H+2),f'{b} {a} {s}',fill='white')
out.save('/tmp/claude-0/s/310881475680/scratchpad/rig/work/sheet.png')
