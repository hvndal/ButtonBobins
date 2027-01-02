import sys; sys.path.insert(0,sys.argv[1]); from sack import *
B=R+'/sackui_src/Art/Grok'; W=R+'/sackui_work/'
def L(p): return Image.open(f'{B}/{p}.png').convert('RGBA')
sm=lambda x,a,b: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- pour: geometry from pour_wide_1, grain and side band dropped, ribbons kept as soft moving streaks
def pour(soft=False,N=6):
    a=np.array(L('batch10/pour_wide_1')).astype(np.float32); al=a[...,3]
    l=(al>128).argmax(1).astype(float); r=256-(al[:,::-1]>128).argmax(1).astype(float)
    aqua=sm(a[...,2]-a[...,0],-10,40)*(al/255)
    xs=np.arange(256)[None,:]; y=np.arange(800)[:,None]
    out=[]
    for k in range(N):
        sb=round(k*800/N); sh=round(k*1600/N)%800
        L_,R_=np.roll(l,sb)[:,None],np.roll(r,sb)[:,None]; w=R_-L_; u=(xs+.5-L_)/w
        # tea: clear amber middle, deeper at both rims
        e=np.abs(2*u-1); ramp=np.stack([np.interp(e,[0,.45,.8,1],c) for c in ([222,208,176,128],[146,128,94,60],[60,48,32,20])],-1)
        # broad slow tone ribbons (liquid folds), periodic in y
        ph=2*np.pi*(y-sh)/800; fold=np.sin(7*u+1.3*np.sin(ph)+.6*np.sin(2*ph+1))
        dark=sm(fold,.62,.74)*(e<.86); ramp=ramp*(1-.07*dark[...,None])
        lite=sm(-fold,.70,.82)*(e<.8); ramp=ramp+(np.float32([242,186,110])-ramp)*(.55*lite[...,None])
        q=np.roll(aqua,sb,0)            # Grok's ribbons follow the stream's own edge
        q=np.array(Image.fromarray((q*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3.6)),np.float32)/255*3.0
        seg=np.zeros((800,256),np.float32)
        for lo,hi,p0,n in ((0,.38,0,2),(.38,.66,.37,2),(.66,1,.7,2)):
            t=((y-sh)/800*n+p0)%1; env=np.clip(np.sin(np.pi*np.clip(t/.62,0,1)),0,1)**.8*(t<.62); seg+=env*((u>=lo)&(u<hi))
        hl=sm(q,.55,.8)*0+np.clip((q-(1.05-.95*seg))*3,0,1)*(seg>0.02)
        ramp=ramp+(np.float32([0xc9,0xe8,0xe0])-ramp)*(.9*hl[...,None])
        d=np.minimum(xs+.5-L_,R_-xs-.5); A=np.clip(d+.5,0,1)
        if soft: ink=0*d; A=sm(d,0,9)*.96
        else: ink=1-sm(d,5.0,6.6); ramp=ramp*(1-ink[...,None])+np.float32([30,15,6])*ink[...,None]; A=np.maximum(A,ink*np.clip(d+.5,0,1))
        o=np.concatenate([ramp.clip(0,255),(A*255)[...,None]],-1).round().astype('uint8'); out.append(Image.fromarray(o))
    return out
def splash():
    a=np.array(L('batch10/pour_splash')).astype(np.float32); c=a[...,:3]; yy=np.arange(256)[:,None]
    lum=c@np.float32([.3,.59,.11]); steam=sm(c[...,1]-c[...,0],0,25)
    steam=np.maximum(steam,(yy<100)*((np.arange(384)[None]>130)&(np.arange(384)[None]<250))*1.)
    K=[0,30,62,95,130,175,215,255]
    g=np.stack([np.interp(lum,K,v) for v in ([22,46,122,184,210,230,242,248],[10,20,56,102,134,168,198,224],[5,8,18,34,50,88,140,180])],-1)
    s=np.stack([np.interp(lum,[0,60,150,205,255],v) for v in ([20,52,150,186,220],[26,70,196,226,240],[24,66,188,218,234])],-1)
    o=a.copy(); o[...,:3]=g*(1-steam[...,None])+s*steam[...,None]
    # thin red fringe under the puddle: cut semi-transparent edge
    o[...,3]=np.where((yy>228),sm(a[...,3],90,220)*255,a[...,3]); return Image.fromarray(o.clip(0,255).round().astype('uint8'))
if __name__=='__main__':
    P=pour(); Q=pour(True); sp=splash(); wd=L('batch10/pour_wide_1')
    c=Image.new('RGBA',(300*6+700,860),'#6d8a90'); 
    for i in range(3): c.alpha_composite(P[i],(20+280*i,20))
    c.alpha_composite(Q[0],(860,20)); c.alpha_composite(wd,(1130,20)); c.alpha_composite(sp,(1420,20)); c.alpha_composite(L('batch10/pour_splash'),(1420,300)); 
    d=Image.open(G+'/staging2/set/drawer_interior.png').convert('RGBA').resize((560,800)); d.alpha_composite(P[0],(20,0)); d.alpha_composite(wd,(290,0)); c.alpha_composite(d,(1860,20)); c.convert('RGB').save(W+'pourtest.png')
