import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from PIL import ImageDraw
im=sheet('wpn_10'); a=np.array(im)
S=Image.new('RGBA',(900,400),(30,52,66,255)); n=0; d=ImageDraw.Draw(S)
for c in label(a[:,:,3]>60):
    area=sum(e-s for _,s,e in c); x0=min(s for _,s,e in c); x1=max(e for _,s,e in c); y0=c[0][0]; y1=c[-1][0]+1
    if 300<area<6000 and x0>600 and n<18:
        t=im.crop((x0-1,y0-1,x1+1,y1+1)); t=t.resize((t.width*2,t.height*2)); S.alpha_composite(t,((n%6)*150,(n//6)*130+12)); d.text(((n%6)*150,(n//6)*130),f'{x0},{y0},{x1},{y1}',fill='white'); n+=1
S.save('/tmp/claude-0/s/310881475680/scratchpad/artfix/g1_work/lobes.png')
