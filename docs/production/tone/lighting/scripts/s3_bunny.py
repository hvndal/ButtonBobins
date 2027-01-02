import sys; sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/lighting/scripts')
from lit import *
w0=walls([5,6,7]); fl=strip('counter_strip.png',5.1)
LX,LY=1.97*TW,.66*H      # the lantern painted across wall_06 / wall_07
pair=Spr(GK+'composite/rider_aim_fwd__mill_full_a.png',3.3*S,GY+2,403/461.7*1.35)
WASH='#ffd6a8'
def bunny(p,x,y,kl,flip=True): return Spr(RS+'Shared/baked/bunny_%s.png'%p,x*S,GY+2-y*S,kl,flip=flip,tint_=None)
b1=bunny('hop',7.1,.55,1.3); b2=bunny('wake',10.2,0,1.25); b3=bunny('hop',11.7,.2,1.2)
mx,my=pair.x+.80*S,pair.feet-.72*S
muz=Spr(G1+'fx/muzzle_pepper.png',mx+.34*S,my+.33*S,.66)
sh=[Spr(GK+'fx/pepper_shot_lv2.png',mx+(1.15+.8*i)*S,my+(.02+.10*i*(-1)**i)*S+.11*S,.22) for i in range(2)]
hit=Spr(G1+'fx/hit_2.png',b1.x-.45*S,my+.48*S,.95)
def fxs(f,lit=False):
    for s in sh:
        if lit: f.add(pool(s.x+.12*S,s.feet-.11*S,.45*S),'#ffcf7a',.45)
        s.draw(f)
    if lit: f.add(pool(hit.x,hit.feet-hit.h/2,1.0*S),'#ffb648',.35)
    hit.draw(f); muz.draw(f)
def before():
    f=Frame(); f.c=w0.copy(); f.paste(fl,0,GY)
    for s,w in((pair,1.5),(b1,1.2),(b2,1.3),(b3,1.5)): s.contact(f,GY+4,w,1. if s is not b1 else .6,new=False)
    for s in(b3,b2,b1,pair): s.draw(f)
    fxs(f); hud(f); return f
def after(steps=9):
    for s in(b1,b2,b3): s.a=tint(arr(s.im),WASH)
    f=Frame(); g=grade(w0,'#5a4a86',.50,2.2); lg=[]
    if steps>=2: lg=[(pool(LX,LY,4.4*S),'#ffae55',2.6)]
    if steps>=1: lg.append((poly([(2.10*TW,40),(2.34*TW,40),(2.34*TW,500),(2.10*TW,500)],10),'#a9c4ff',1.2))
    f.c=relight(g,np.array([.66,.64,.86]),lg)
    fog=np.clip((yy-250)/(GY-250),0,1)**1.5*.28*(1-.8*pool(LX,LY,4*S)); f.over(hx('#1d2358'),fog)
    f.mul(vign('#0b1030',.40,.60))
    if steps>=2: f.add(pool(LX,LY,1.7*S),'#ffae55',.15)
    if steps>=3:
        pair.cast(f,1.5,-1.0*S,.1*S,.58); b1.cast(f,1.6,-1.0*S,.25*S,.60); b2.cast(f,1.5,-.75*S,.05*S,.55); b3.cast(f,1.45,.75*S,.05*S,.55)
    f.bg=f.c.copy()
    f.paste(floorbake(fl,'#a9a9b0','#8a98b0','#ffd9a4',.85),0,GY)
    fm=np.zeros((H,W,3),np.float32)+.5
    fm+=pool(LX,GY,4.2*S,1.8*S)[...,None]*hx('#ffb25c')*.5+pool(mx,GY,2.0*S,1.2*S)[...,None]*hx('#ffc070')*.30
    m=yy>=GY+1; f.c[m]=np.clip(f.c[m]*fm[m]*2,0,1)
    edge(f,'#f0c898')
    if steps>=3:
        for s,w,o,al in((pair,1.6,-.15,.85),(b1,1.1,-.2,.6),(b2,1.35,-.15,.85),(b3,1.7,.15,.85)): s.x+=o*S; s.contact(f,GY+5,w,al); s.x-=o*S
    k=steps>=4; E=lambda dx:dict(rim='#ffc27a',ra=.95,dx=dx,dy=-.4,w=3,shade='#b07a86',sa=.45) if k else {}
    b3.draw(f,**E(-1)); b2.draw(f,**E(1)); b1.draw(f,**E(1))
    pair.draw(f,**(dict(rim='#d4e4ff',ra=.95,dx=.6,dy=-.8,w=3) if k else {}))
    f.add(pool(mx,my,1.3*S),'#ffcf8a',.16)
    fxs(f,True); hud(f); return f
if __name__=='__main__': before().save('frames/3_bunny_before.png'); after().save('frames/3_bunny_after.png')
