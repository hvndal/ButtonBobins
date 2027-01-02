import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/rig/scripts')
from look import *
import numpy as np,colorsys
G=R+'src/Art/Grok/batch8/';A=R+'repo/ButtonBobbin/Resources/Shared/art/'
def p(f,pts):
    a=np.array(Image.open(f).convert('RGBA')).astype(int)
    for n,(x,y) in pts.items():
        c=np.median(a[y-2:y+3,x-2:x+3].reshape(-1,4),0)[:3];h,s,v=colorsys.rgb_to_hsv(*(c/255));print(' ',n,c.astype(int),round(h*360),round(s,2),round(v,2))
print('ref');p(A+'rider_run_1.webp',dict(cheek=(130,85),fore=(155,55),thigh=(105,148),ear=(95,50),earrim=(112,24),shade=(85,140),scl=(138,70),scarf=(95,100),th=(150,22),thd=(125,30)))
p(A+'rider_idle_1.webp',dict(cheek=(440-370,90),))
print('fwd');p(G+'bobbin_aim_fwd.png',dict(cheek=(135,195),fore=(155,165),thigh=(125,290),ear=(92,165),scl=(144,185),scarf=(103,222),th=(132,125),thhi=(143,130),thd=(115,140),band=(143,152)))
print('down');p(G+'bobbin_aim_down.png',dict(cheek=(150,190),fore=(190,175),thigh=(120,280),ear=(133,150),scl=(168,195),thhi=(186,130),thd=(160,140),band=(188,155),belly=(154,283)))
print('fl');p(G+'bobbin_flutter_aim_down.png',dict(thhi=(231,110),band=(230,138),cheek=(190,170),body=(150,200),shade=(165,225),far=(120,245)))
