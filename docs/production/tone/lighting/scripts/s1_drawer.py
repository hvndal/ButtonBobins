import sys; sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/lighting/scripts')
from lit import *
cam=17.
def wall():
    c=Image.new('RGB',(W,H),(20,14,12))
    for i in range(7):
        x=(-6+8*i-cam)*S
        if x<W and x+8*S>0:
            t=load(G0+'drawer/drawer_%d.png'%i).resize((round(8*S)+1,round(5.836*S)),Image.LANCZOS); c.paste(t,(round(x),round(GY-4.9572*S)),t)
    return arr(c)
w0=wall(); fl=strip('drawer_floor_strip.png',cam)
pair=Spr(GK+'rider/rider_aim_fwd.png',3.6*S,GY+2,403/461.7*1.35)
nl=Spr(WA+'nightlight_lit.png',10.1*S,GY+2,1.35)
bun=Spr(RS+'Shared/baked/bunny_nap.png',7.25*S,GY+2,1.2)
cogs=[Spr(WA+'cog.png',(5.0+i*.75)*S,GY-(1.55+.28*(1-abs(i-1)))*S,.56) for i in range(3)]
def before():
    f=Frame(); f.c=w0.copy(); f.paste(fl,0,GY)
    for s,w in((nl,1.1),(bun,1.3),(pair,1.5)): s.contact(f,GY+4,w,1.,new=False)
    nl.draw(f); bun.draw(f); pair.draw(f)
    for c in cogs: c.draw(f)
    hud(f); return f
NX,NY=10.1*S,GY-.85*S
def after(steps=9):
    bun.a=tint(arr(bun.im),'#ffd6a8')
    f=Frame()
    g=grade(w0,'#5a3f7a',.42,1.9)
    lg=[]
    # the slot of moonlight over the drawer's front edge, and its slab on the back board
    slab=poly([(150,30),(560,30),(900,600),(420,600)],16)*np.clip(1-(yy-30)/900,0,1)
    if steps>=1: lg.append((slab,'#a9c4ff',1.9))
    f.c=relight(g,np.array([.60,.58,.80]),lg)
    if steps>=2: f.x2(pool(NX,NY,4.6*S),'#ffb765',.62)      # the night-light can be off, so its light is a run-time quad, not baked
    f.mul(vign('#0b1030',.40,.60))
    if steps>=1:
        sh=poly([(60,-20),(330,-20),(840,GY),(430,GY)],26)*(.35+.65*(1-yy/GY)); f.add(sh,'#a9c4ff',.13)
    if steps>=2: f.add(pool(NX,NY,3.0*S),'#ffa24a',.30)
    if steps>=3:
        pair.cast(f,1.35,-.95*S,.12*S,.62); bun.cast(f,1.55,-1.0*S,.05*S,.66); 
    f.bg=f.c.copy()
    b=floorbake(fl,'#b9a8c0','#8f86a6','#ffcf96' ,.75,base=.85)
    f.paste(b,0,GY)
    fm=np.zeros((H,W,3),np.float32)+.5
    fm+=(pool(NX,GY,3.6*S,1.5*S)[...,None]*hx('#ffb25c')*.5)
    fm+=(poly([(430,GY-9),(840,GY-9),(905,GY+70),(500,GY+70)],8)[...,None]*hx('#a9c4ff')*.45); pass
    m=yy>=GY+2; f.c[m]=np.clip(f.c[m]*fm[m]*2,0,1)
    edge(f,'#e8b98a')
    if steps>=3:
        for s,w,o in((nl,1.0,0),(bun,1.35,-.2),(pair,1.6,-.15)):
            x=s.x; s.x+=o*S; s.contact(f,GY+5,w,.85); s.x=x
    k=steps>=4
    nl.draw(f); f.add(pool(NX,NY-.15*S,.95*S),'#ffd890',.28)
    bun.draw(f,**(dict(rim='#ffc27a',ra=.9,dx=1,dy=-.35,w=3,shade='#a06c84',sa=.8) if k else {}))
    for c in cogs: c.draw(f,**(dict(rim='#ffe2a8',ra=.8,dx=1,dy=-.2,w=2) if k else {}))
    pair.draw(f,**(dict(rim='#cfe0ff',ra=.95,dx=-.5,dy=-1,w=3) if k else {}))
    hud(f); return f
if __name__=='__main__': before().save('frames/1_drawer_before.png'); after().save('frames/1_drawer_after.png')
