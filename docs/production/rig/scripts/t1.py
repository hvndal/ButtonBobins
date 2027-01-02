import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/rig/scripts')
from paint import *;from look import sheet
print('target',TARGET)
it=[('ref',Image.fromarray(ref).crop((60,0,274,200)).resize((428,400)))]
for n,d in B.items():
    o,b0,m=whiten(load(G+f'batch8/bobbin_{n}.png'),d['hat']);print(n,b0,m)
    bb=Image.fromarray(o).getbbox();it.append((n,Image.fromarray(o).crop(bb).resize(((bb[2]-bb[0])*2,(bb[3]-bb[1])*2),Image.LANCZOS)))
sheet(it,4,(480,490),R+'work/white.png')
a=load(G+'batch7/button_run_3.png');o,k=socks(a);print('sock',k)
c=lambda x:Image.fromarray(x).crop((230,370,370,475)).resize((840,630),Image.LANCZOS)
sheet([('b',c(a)),('a',c(o)),('r2',Image.fromarray(load(G+'batch7/button_run_2.png')).crop((280,390,420,475)).resize((840,510)))],2,(850,650),R+'work/sock.png')
