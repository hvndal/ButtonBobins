import sys; sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/lighting/scripts')
from lit import *
w0=walls([9,15,8]); fl=strip('counter_strip.png',7.0)
pair=Spr(GK+'composite/rider_aim_upfwd__mill_full_a.png',3.9*S,GY+2,411/461.7*1.35)
sack=Spr(GK+'sack/sack_windup.png',9.7*S,GY+4,3.55)
def flour(x,y): return Spr(RS+'Level1/baked/flour.png',x*S,GY-y*S,.78)
fl1,fl2=flour(7.55,1.75),flour(5.1,3.55)
mx,my=pair.x+.62*S,pair.feet-1.17*S
muz=Spr(G1+'fx/muzzle_pepper.png',mx+.2*S,my+.12*S,.6,rot=45)
sh=[Spr(GK+'fx/pepper_shot_lv2.png',mx+(.75+.85*i)*S,my-(.45+.66*i)*S,.36,rot=38) for i in range(3)]
def before():
    f=Frame(); f.c=w0.copy(); f.paste(fl,0,GY)
    pair.contact(f,GY+4,1.5,1.,new=False); sack.contact(f,GY+4,2.6,1.,new=False)
    sack.draw(f); fl1.draw(f); fl2.draw(f); pair.draw(f)
    for s in sh: s.draw(f)
    muz.draw(f); hud(f); return f
def after(steps=9,grade_=True):
    f=Frame(); g=wgrade(w0,[0]) if grade_ else w0.copy()
    win=(xx<TW*.98).astype(np.float32); lg=[]
    # the window thrown on the far wall: two panes over two, sheared away from the moon
    panes=np.zeros((H,W),np.float32); x0,y0=1085,65
    for c in range(2):
        for r in range(2):
            px,py=x0+c*235,y0+r*275; panes+=poly([(px,py),(px+205,py+46),(px+205,py+46+236),(px,py+236)],5)
    if steps>=1: lg=[(win,'#c6d6ff',.55),(panes,'#a9c4ff',2.3)]
    f.c=relight(g,np.array([.50,.50,.70]) if grade_ else np.ones(3),lg)
    if steps>=.5:
        fog=np.clip((yy-250)/(GY-250),0,1)**1.5*(xx>TW)*.30; f.over(hx('#1d2358'),fog)
    if grade_: f.mul(vign('#0b1030',.40,.60))
    if steps>=1:
        for a,b,k in((190,360,.07),(385,640,.13)):
            s_=poly([(a,40),(b,20),(b+830,GY-60),(a+760,GY)],14)*np.clip(1.0-yy/GY*.8,0,1); f.add(s_,'#a9c4ff',k)
    if steps>=3: sack.cast(f,1.38,1.0*S,.02*S,.80)
    f.bg=f.c.copy()
    f.paste(floorbake(fl,'#a9a9b0','#8a98b0','#d8e4ff',.85) if grade_ else fl,0,GY)
    if grade_:
        fm=np.zeros((H,W,3),np.float32)+.5
        if steps>=1:
            for a,b in((505,660),(725,985)): fm+=poly([(a,GY-4),(b,GY-4),(b+52,GY+TOP),(a+52,GY+TOP)],5)[...,None]*hx('#b9d0ff')*.5
        m=yy>=GY+1; f.c[m]=np.clip(f.c[m]*fm[m]*2,0,1)
        edge(f,'#cfdcf6')
    if steps>=3:
        pair.x+=.2*S; pair.contact(f,GY+5,1.6,.85); pair.x-=.2*S
        sack.x+=.25*S; sack.contact(f,GY+6,3.0,.9); sack.x-=.25*S
        for q,w in((fl1,1.1),(fl2,1.6)): q.contact(f,GY+14,w,.55)      # where the flour will land
    k=steps>=4
    sack.draw(f,**(dict(rim='#d6e5ff',ra=.95,dx=-1,dy=-.5,w=4,shade='#5f63a0',sa=.95) if k else {}))
    for q in(fl1,fl2): q.draw(f,**(dict(rim='#eaf1ff',ra=.9,dx=-1,dy=-1,w=3) if k else {}))
    pair.draw(f,**(dict(rim='#d4e4ff',ra=.95,dx=-.7,dy=-1,w=3) if k else {}))
    if steps>=2:
        f.add(pool(mx,my,1.5*S),'#ffcf8a',.20)
        for s in sh: f.add(pool(s.x+.1*S,s.feet-s.h/2,.45*S),'#ffcf7a',.45)
    for s in sh: s.draw(f)
    muz.draw(f); hud(f); return f
if __name__=='__main__': before().save('frames/4_sack_before.png'); after().save('frames/4_sack_after.png')
