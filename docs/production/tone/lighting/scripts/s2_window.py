import sys; sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/lighting/scripts')
from lit import *
w0=walls([0,1,2,3]); w0=walls([0,2,3]); fl=strip('counter_strip.png',3.3)
CX,CY=1.28*TW+TW,.66*H     # the candle painted in wall_03
pair=Spr(GK+'rider/rider_aim_upfwd.png',5.2*S,GY+2,411/461.7*1.35)
moth=Spr(WA+'act1/moth_torch.webp',10.6*S,GY-2.25*S,1.45,flip=True)
shelf=arr(fit(load(WA+'shelf_long.png'),k=3.4*S/480)); SX,SY=8.9*S,GY-1.75*S
cog=[Spr(WA+'cog.png',(7.0+.72*i)*S,GY-1.0*S-(2-abs(2-i))*.0*S,.56) for i in range(2)]
rib=Spr(WA+'ribbon.png',9.55*S,SY+6,.72)
def props(f,lit=False):
    f.paste(shelf if not lit else tintedge(shelf),SX,SY)
def tintedge(a):
    o=a.copy(); o[...,:3]*=hx('#c0aeb4'); 
    for y in(2,3): o[y,:,:3]=o[y,:,:3]*.3+hx('#ffe0b0')*.7*o[y,:,3:]
    return o
def before():
    f=Frame(); f.c=w0.copy(); f.paste(fl,0,GY); props(f)
    pair.contact(f,GY+4,1.5,1.,new=False)
    for c in cog: c.draw(f)
    rib.draw(f); pair.draw(f); moth.draw(f); hud(f); return f
LAMP=(moth.tl()[0]+.17*moth.w, moth.tl()[1]+.58*moth.h)
def after(steps=9):
    f=Frame(); g=wgrade(w0,[0])
    win=np.zeros((H,W),np.float32); win[:,:round(TW*.98)]=1
    lg=[]
    if steps>=1: lg+= [(win*np.clip(1.1-yy/H*.5,0,1),'#c6d6ff',.50),(poly([(TW,60),(TW,330),(2.05*TW,H+40),(2.05*TW,430)],30),'#a9c4ff',.9)]
    if steps>=2: lg.append((pool(CX,CY,3.0*S),'#ffb25c',2.5))
    f.c=relight(g,np.array([.62,.62,.80]),lg)
    fog=np.clip((yy-250)/(GY-250),0,1)**1.5*(xx>TW)*.30; f.over(hx('#1d2358'),fog)            # depth fog at the foot of the wall
    f.mul(vign('#0b1030',.40,.60))
    if steps>=1:
        for a,b,k in((190,330,.10),(365,640,.15)):
            sh=poly([(a,70),(b,40),(b+700,GY),(a+700,GY)],14)*np.clip(1.05-yy/GY*.75,0,1); f.add(sh,'#a9c4ff',k)
    if steps>=2: f.add(pool(CX,CY-30,1.5*S),'#ffb25c',.22)
    if steps>=3: pair.cast(f,1.3,.62*S,.10*S,.55); moth.cast(f,1.35,.75*S,-.25*S,.45)
    # the usher's torch: the one moving light
    lx,ly=LAMP
    if steps>=2:
        cone=poly([(lx,ly-8),(lx,ly+8),(lx-4.1*S,ly+2.55*S),(lx-3.2*S,ly+.35*S)],9)*np.clip(1-np.hypot(xx-lx,yy-ly)/(4.6*S),0,1)**.8
        f.add(cone,'#ffc266',.42)
    f.bg=f.c.copy()
    f.paste(floorbake(fl,'#a9a9b0','#8a98b0','#d8e4ff',.85),0,GY)
    fm=np.zeros((H,W,3),np.float32)+.5
    for a,b in((690,815),(880,1135)): fm+=poly([(a,GY-4),(b,GY-4),(b+52,GY+TOP),(a+52,GY+TOP)],5)[...,None]*hx('#b9d0ff')*.47
    fm+=pool(CX,GY,2.6*S,1.3*S)[...,None]*hx('#ffb25c')*.34
    m=yy>=GY+1; f.c[m]=np.clip(f.c[m]*fm[m]*2,0,1)
    edge(f,'#cfdcf6')
    props(f,True)
    if steps>=3: pair.x+=.2*S; pair.contact(f,GY+5,1.6,.85); pair.x-=.2*S
    k=steps>=4
    for c in cog: c.draw(f,**(dict(rim='#dfeaff',ra=.8,dx=-1,dy=-1,w=2) if k else {}))
    rib.draw(f,**(dict(rim='#ffd9a0',ra=.8,dx=-.3,dy=1,w=2) if k else {}))
    moth.draw(f,**(dict(rim='#ffdf9e',ra=.95,dx=-1,dy=.15,w=3,shade='#9a98d0',sa=.6) if k else {}))
    f.add(pool(lx,ly,.5*S),'#fff0c0',.55)
    pair.draw(f,**(dict(rim='#d4e4ff',ra=.95,dx=-.7,dy=-1,w=3) if k else {}))
    hud(f); return f
if __name__=='__main__': before().save('frames/2_window_before.png'); after().save('frames/2_window_after.png')
