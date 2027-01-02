import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/rig/scripts')
from paint import *
C=Image.new('RGB',(1960,800),(60,110,112));d=ImageDraw.Draw(C);x=0
for n in('aim_down','fire_down'):
    a=Image.open(G+f'batch8/bobbin_{n}.png').convert('RGBA').crop((110,215,230,325)).resize((960,880),3);C.paste(a,(x,0),a)
    d.line([(x+(p[0]-110)*8,(p[1]-215)*8) for p in B[n]['arm']+B[n]['arm'][:1]],fill=(255,0,0),width=2)
    for g in range(120,230,10):d.text((x+(g-110)*8,2),str(g),fill='yellow')
    for g in range(220,320,10):d.text((x+2,(g-215)*8),str(g),fill='yellow')
    x+=980
C.save(R+'work/armz.png')
