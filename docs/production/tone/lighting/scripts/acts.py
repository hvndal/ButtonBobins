import sys; sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/lighting/scripts')
from lit import *; from sheets_util import *
def wall(n):
    i=Image.open(WA+f'acts/{n}.webp').convert('RGB'); k=W/i.width; i=i.resize((W,round(i.height*k)),Image.LANCZOS); y=round((i.height-GY)*.55)
    c=Image.new('RGB',(W,H)); c.paste(i.crop((0,y,W,min(y+H,i.height))),(0,0)); return arr(c),(lambda fx,fy:(fx*W,fy*i.height-y))
fl=strip('drawer_floor_strip.png',2.)
# act: wall, tint, amount, gain, mul, ambient, lights(fx,fy,rKL,col,gain,glow), shafts, key colour and side, fog, boss
A=[('II','wall_spools','#6a4a8a',.40,2.2,.85,(.62,.58,.80),[(.28,.60,2.6,'#ffb25c',2.0,.18),(.63,.38,3.4,'#b7c8ff',1.3,.10)],[((.55,.30),(.70,.30),-.22)],'#b7c8ff',-1,'#2a1f52','acts/pin_hop.webp',2.7),
('III','wall_bath','#2c6a70',.25,2.0,.72,(.55,.66,.76),[(.34,.77,2.8,'#ffa64a',1.9,.16)],[],'#a8f0e4',0,'#0f3a48','acts/mangle_1.webp',3.3),
('IV','wall_parlour','#6a3a5a',.35,2.0,.60,(.66,.60,.78),[(.50,.42,4.2,'#b9c6f2',.9,.05),(.055,.62,2.6,'#ffbe6e',2.2,.20),(.965,.66,2.4,'#ffbe6e',2.0,.18)],[((.40,.25),(.60,.25),.02)],'#b9c6f2',-1,'#3a1f48','acts/vox_1.webp',3.0),
('V','wall_belfry','#3a4a8a',0.,2.0,1.0,(.60,.64,.84),[(.14,.80,2.6,'#ff9c3c',2.0,.18),(.83,.80,2.2,'#ff9c3c',1.8,.16)],[((.37,.02),(.45,.02),-.10),((.60,.02),(.67,.02),.10)],'#c2d2ff',-1,'#1a2250','acts/cobweb_rage.webp',3.2)]
rows=[]
for act,wn,tc,am,ga,mu,amb,lights,shafts,key,side_,fog,boss,bh in A:
    w0,at=wall(wn); pair=Spr(GK+'rider/rider_aim_upfwd.png',4.2*S,GY+2,411/461.7*1.35); bo=Spr(WA+boss,(10.7 if act=='II' else 9.2)*S,GY+3,bh)
    b=Frame(); b.c=w0.copy(); b.paste(fl,0,GY); pair.contact(b,GY+4,1.5,1.,new=False); bo.contact(b,GY+4,2.2,1.,new=False); bo.draw(b); pair.draw(b); hud(b)
    f=Frame(); g=grade(w0,tc,am,ga,mu); lg=[]; 
    for x,y,r,c,k,q in lights: lg.append((pool(*at(x,y),r*S),c,k))
    f.c=relight(g,np.array(amb),lg)
    f.over(hx(fog),np.clip((yy-250)/(GY-250),0,1)**1.5*.34); f.mul(vign('#0b1030' if act!='III' else '#06222c',.40,.60))
    for x,y,r,c,k,q in lights: f.add(pool(*at(x,y),r*.55*S),c,q)
    for (ax,ay),(bx,by),sl in shafts:
        p,q=at(ax,ay),at(bx,by); dx=sl*W; f.add(poly([p,q,(q[0]+dx+(q[0]-p[0])*.5,GY),(p[0]+dx-(q[0]-p[0])*.5,GY)],14)*np.clip(1.05-yy/GY*.7,0,1),key,.13)
    if act=='III': f.add(np.clip((yy-(GY-1.5*S))/(1.5*S),0,1)**1.4*(yy<GY),'#a8f0e4',.20)        # the water lights the vault from below
    f.bg=f.c.copy()
    o=dict(II=.9,III=.7,IV=.9,V=.9)[act]; up=.55*S if act=='III' else .05*S
    bo.cast(f,1.45,o*S,up,.72); pair.cast(f,1.35,o*.8*S,up*.7,.58)
    f.paste(floorbake(fl,'#b9b0c0','#8f8ca6'),0,GY); fm=np.full((H,W,3),.5,np.float32)
    for x,y,r,c,k,q in lights: fm+=pool(at(x,y)[0],GY,r*1.1*S,1.3*S)[...,None]*hx(c)*.25
    m=yy>=GY+1; f.c[m]=np.clip(f.c[m]*fm[m]*2,0,1); edge(f,key)
    for s,w in((bo,2.4),(pair,1.6)): s.contact(f,GY+5,w,.85)
    dx=side_ or 0; dy=1 if act=='III' else -.7
    bo.draw(f,rim=key,ra=.95,dx=dx or -.01,dy=dy,w=3.5,shade='#7a78a8',sa=.7 if dx else .0)
    pair.draw(f,rim=key,ra=.95,dx=dx or -.01,dy=dy,w=3); hud(f)
    L=lum(f.bg[:GY]); sat=(f.bg[:GY].max(2)-f.bg[:GY].min(2))/np.maximum(f.bg[:GY].max(2),1e-4)
    print(act,f"wall {lum(w0[:GY]).mean():.3f}->{L.mean():.3f} neutral {((sat<.15)&(L>.12)).mean()*100:.1f}% boss {lum(f.c)[:,:][0,0]:.2f}")
    f.save(f'frames/act_{act}_after.png'); rows.append(side([cap(im(b).resize((844,390),Image.LANCZOS),f'Act {act}, {wn}: painted wall as it is'),cap(im(f).resize((844,390),Image.LANCZOS),'graded and lit')]))
stack(rows).save(OUT+'acts_2_to_5.png')
