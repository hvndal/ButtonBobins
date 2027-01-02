import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/rig/scripts')
from look import *
from v2 import z
G=R+'src/Art/Grok/'
H=dict(run_1=(200,200,420,400),run_2=(200,220,420,420),run_3=(200,220,420,420),run_4=(200,210,420,410),idle_1=(200,140,420,370),land=(200,270,420,470),rise=(140,125,410,355),fall=(200,240,420,440),skid=(90,190,350,410),idle_2=(200,135,420,365))
ks=list(H)
for p,ps in(('a',ks[:4]),('b',ks[4:8]),('c',ks[8:])):
    sheet([(k,z(G+f'batch7/button_{k}.png',H[k],4)) for k in ps],2,(1090 if p=='b' else 1050 if p=='c' else 890,935),R+f'work/head_{p}.png')
fs=[os.path.basename(f)[:-4] for f in sorted(glob.glob(G+'batch8/*.png'))]
up=(50,100,250,350)
for p,ps in(('a',fs[:4]),('b',fs[4:8]),('c',fs[8:13]),):
    sheet([(k,z(G+f'batch8/{k}.png',(70,80,320,300) if 'flutter' in k else up,4)) for k in ps],2 if p!='c' else 2,(1010 if p=='c' else 810,1015 if p!='c' else 1015),R+f'work/arm_{p}.png')
