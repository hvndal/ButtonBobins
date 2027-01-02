import sys; sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/lighting/scripts')
from lit import *; from sheets_util import *; import json
T=json.load(open('/home/user/ButtonBobins/tuning/tuning.json'))['film']
def film(c,s,vg,chroma,halo,grain,hw=1.,lf=.055):
    """Port of Film.swift's shader."""
    n=np.stack([xx/W*2-1,yy/H*2-1],-1); r=np.hypot(n[...,0],n[...,1])/1.41421; o=c.copy(); lift=lf*s
    o=o*(1-lift-.02*s)+lift; o=np.clip(o+.16*s*(o-.5)*(1-abs(2*o-1)),0,1); L=lum(o)[...,None]; sat=(o.max(2)-o.min(2))[...,None]
    t=np.clip((sat-.05)/.17,0,1); keep=.25+.75*t*t*(3-2*t); A=np.array
    o=o+s*keep*(A([-.085,-.030,.105])*(1-L)**1.5+A([.056,.018,-.024])*np.clip(1-abs(L-.5)*2,0,1)**1.2+hw*A([.105,.050,-.095])*L**1.4)
    g=o.mean(2,keepdims=True); o=np.clip(g+(o-g)*(1+.22*s),0,1); lc=lum(c); bl=0
    for i in range(6):
        a=i*1.0472
        for sg,d,k in((1,5*2,.55),(-1,11*2,.75)): bl=bl+k*np.clip((np.roll(lc,(-round(sg*np.sin(a)*d),-round(sg*np.cos(a)*d)),(0,1))-.58)/.42,0,1)**1.4
    hl=np.clip(A([1,.62,.30])*(bl/6*.95*halo)[...,None],0,1); o=1-(1-o)*(1-hl)
    gr=np.random.default_rng(1).uniform(-.5,.5,(H//2,W//2)).repeat(2,0).repeat(2,1); o=o+(gr*.11*grain)[...,None]*(1-abs(o.mean(2,keepdims=True)-.5)*1.1)
    return np.clip(o*(1-.52*vg*np.clip((r-.38)/.62,0,1)**1.7)[...,None],0,1)
import s2_window as M,s4_sack as N
rows=[]
for M_,nm in((M,'window'),(N,'sack')):
    f=M_.after(); F=T['full']; out=[]
    for t,a in(('Film Full, numbers in tuning.json today',(F['grade'],F['vignette'],F['chroma'],F['halo'],F['grain'])),('Film Full, numbers proposed in tone.md',(F['grade'],.35,F['chroma'],F['halo'],.60,.6,.030))):
        o=film(f.c,*a); b=film(f.bg,*a)[:GY,round(TW):]; L=lum(b); sat=(b.max(2)-b.min(2))/np.maximum(b.max(2),1e-4); print(nm,t,f"frame {lum(o).mean():.3f} wall {L.mean():.3f} neutral {((sat<.15)&(L>.12)).mean()*100:.1f}%")
        g=Frame(); g.c=o; out.append(cap(im(g).resize((844,390),Image.LANCZOS),t))
    rows.append(side(out))
stack(rows).save(OUT+'film_on_top.png')
