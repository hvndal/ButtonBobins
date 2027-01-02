import sys; sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/lighting/scripts')
from lit import *
rng=np.random.default_rng(7)
def white(a,n,sz):
    """white, light in alpha, half-LSB noise against banding"""
    a=np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).resize(sz,Image.LANCZOS)).astype(float)+rng.uniform(-.5,.5,(sz[1],sz[0]))*1.2
    o=np.full((sz[1],sz[0],4),255,np.uint8); o[...,3]=np.clip(a,0,255).round(); Image.fromarray(o).save(OUT+'textures/'+n,optimize=True)
def rgb(a,n,sz): 
    a=np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).resize(sz,Image.LANCZOS)).astype(float)+rng.uniform(-.5,.5,(sz[1],sz[0],3))*1.2
    Image.fromarray(np.clip(a,0,255).round().astype(np.uint8)).save(OUT+'textures/'+n,optimize=True)
y,x=np.mgrid[-1:1:256j,-1:1:256j]; white(np.clip(1-(x*x+y*y),0,1)**2,'light_pool.png',(256,256))
# room shafts, view sized, one per window
sh=sum(poly([(a,40),(b,20),(b+830,GY-60),(a+760,GY)],14)*np.clip(1.0-yy/GY*.8,0,1)*k for a,b,k in((190,360,.5),(385,640,1.)))
white(sh[:GY,150:1688],'light_shafts.png',(512,221))
lx,ly=1400,300
c=poly([(lx,ly-8),(lx,ly+8),(lx-4.1*S,ly+2.55*S),(lx-3.2*S,ly+.35*S)],9)*np.clip(1-np.hypot(xx-lx,yy-ly)/(4.6*S),0,1)**.8
white(c[280:660,830:1410],'light_cone.png',(256,168))
p=np.zeros((H,W),np.float32)
for i in range(2):
    for j in range(2): px,py=1085+i*235,65+j*275; p+=poly([(px,py),(px+205,py+46),(px+205,py+282),(px,py+236)],5)
white(p[40:640,1060:1550],'light_panes_wall.png',(256,313))
f=np.full((H,W,3),.5,np.float32)
for a,b in((690,815),(880,1135)): f+=poly([(a,GY-4),(b,GY-4),(b+52,GY+TOP),(a+52,GY+TOP)],5)[...,None]*hx('#b9d0ff')*.47
rgb(f[GY:GY+TOP,620:1260],'floor_panes_x2.png',(512,32))
q=np.full((H,W,3),.5,np.float32)+pool(844,GY,4*S,1.6*S)[...,None]*hx('#ffb25c')*.5
rgb(q[GY:GY+117,844-int(4*S):844+int(4*S)],'floor_pool_x2.png',(256,32))
n=np.full((H,W,3),.5,np.float32)+pool(844,390,2.9*S)[...,None]*hx('#ffb765')*.62
rgb(n[:,454:1234],'wall_lamp_x2.png',(256,256))
v=vign('#0b1030',.40,.60)*np.ones((H,W,3)); rgb(v,'bg_vignette_mul.png',(256,118))
g=np.clip(np.linspace(0,1,256),0,1)[:,None]**1.5*np.ones((1,4)); white(g,'fog_gradient.png',(4,256))
import os
for n in sorted(os.listdir(OUT+'textures')):
    i=Image.open(OUT+'textures/'+n); print(n,i.size,i.width*i.height*4//1024,'KB in GPU')
