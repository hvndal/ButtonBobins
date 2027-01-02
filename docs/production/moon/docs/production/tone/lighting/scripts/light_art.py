"""light_shafts.png and floor_panes_x2.png, same names and sizes as before."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,beam
from PIL import Image
OUT=sys.argv[1]; VER=sys.argv[2] if len(sys.argv)>2 else 'fan'; W,H=512,221; S=3; r=np.random.default_rng(7)
def small(a,w,h): return a.reshape(h,S,w,S,-1).mean((1,3))
xx,yy=np.meshgrid((np.arange(W*S)+.5)/(W*S)*660+538+beam.FRAME,(np.arange(H*S)+.5)/(H*S)*718*.85)
a=small(beam.fan(xx,yy,538.,88.,VER)[...,None],W,H)[...,0]; a=a*255+r.uniform(-.6,.6,a.shape)*(a>.004)
o=np.full((H,W,4),255,np.uint8); o[...,3]=a.clip(0,255).round(); Image.fromarray(o).save(OUT+'/light_shafts.png',optimize=True)
H=32; u,v=np.meshgrid((np.arange(W*S)+.5)/(W*S),(np.arange(H*S)+.5)/(H*S))
p=small(beam.counter(u,v)[...,None],W,H); c=np.array([0x9a,0xa6,0xff])/255
Image.fromarray(((.5+p*c*.16)*255).clip(0,255).round().astype(np.uint8)).save(OUT+'/floor_panes_x2.png',optimize=True)
