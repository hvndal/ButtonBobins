"""Old Sack, dust bunny, moth and toaster, made meaner from their own drawings. Run: python3 -I build_foes.py"""
import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/characters/work')
from graft import *
SK=S+'rig/staging_sack_ui/';KB='/home/user/ButtonBobins/ButtonBobbin/Resources/Shared/';WP='/home/user/ButtonBobins/web-playtest/assets/art/act1/'
rgb=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],float)/255
def luma(c):return (c[...,0]*.2126+c[...,1]*.7152+c[...,2]*.0722)
def pre(a):f=a.astype(np.float32).copy();f[...,:3]*=f[...,3:]/255;return f
def unpre(o):o=np.clip(o,0,255);o[...,:3]=np.where(o[...,3:]>1,o[...,:3]*255/np.maximum(o[...,3:],1),0);return np.clip(o,0,255)
def disp(a,dx,dy):
    """move content by the field (given at the destination, solved back with a few steps)"""
    H,W_=a.shape[:2];yy,xx=np.mgrid[:H,:W_].astype(np.float32);sx,sy=xx.copy(),yy.copy()
    for _ in range(8):
        ux=cv2.remap(dx.astype(np.float32),sx,sy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);uy=cv2.remap(dy.astype(np.float32),sx,sy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);sx,sy=xx-ux,yy-uy
    return unpre(cv2.remap(pre(a),sx,sy,cv2.INTER_CUBIC))
def over(b,t):
    ta=t[...,3:]/255;ba=b[...,3:]/255;oa=ta+ba*(1-ta);o=np.zeros_like(b,float);o[...,:3]=(t[...,:3]*ta+b[...,:3]*ba*(1-ta))/np.maximum(oa,1e-4);o[...,3]=oa[...,0]*255;return o
def noir(a,tint,amt,gain,shade,ksh,eyes=None,side=True,keep=None):
    """tone.md 1b tint (never a plain multiply, so nothing turns grey) plus a form shade away from the key; eyes are exempt"""
    c=a[...,:3]/255;L=luma(c)[...,None];o=c*(1-amt)+np.clip(L*rgb(tint)*gain,0,1)*amt
    al=a[...,3]>40;ys,xs=np.nonzero(al);x0,x1,y0,y1=np.percentile(xs,1),np.percentile(xs,99),ys.min(),ys.max();yy,xx=np.mgrid[:a.shape[0],:a.shape[1]]
    u=(xx-x0)/(x1-x0);v=(yy-y0)/(y1-y0)
    wob=nd.gaussian_filter(np.random.default_rng(7).normal(0,1,u.shape),max(a.shape[0]/90,2));wob=wob/wob.std()*.006   # a drawn edge, not an airbrush
    t=ss(u+.20*(v-.5)-.10*np.sin(np.pi*np.clip(v,0,1))+wob,.635,.67) if side else ss(v+.20*(2*u-1)**2+wob*1.5,.78,.83)
    L2=luma(o)[...,None];dark=L2*rgb(shade)*ksh;t=t[...,None]*(ss(L,.05,.25))
    o=o*(1-.8*t)+dark*.8*t
    if keep is not None:o=o*(1-keep[...,None])+c*keep[...,None]
    if eyes is not None:o=o*(1-eyes[...,None])+np.clip(c*np.array([1.03,1.03,1.02]),0,1)*eyes[...,None]
    r=a.astype(float).copy();r[...,:3]=np.clip(o,0,1)*255;return r
def sil(a):o=np.full_like(a,255.,float);o[...,3]=a[...,3];return o
def hulls(a,box,test,minA,grow=1):
    x0,y0,x1,y1=box;h,s_,v=hsv(a);m=np.zeros(a.shape[:2],bool);m[y0:y1,x0:x1]=test(h,s_,v)[y0:y1,x0:x1]&(a[y0:y1,x0:x1,3]>200)
    m=nd.binary_opening(m,iterations=1);lb,k=nd.label(m);ar=nd.sum(m,lb,range(1,k+1)) if k else [];o=np.zeros(a.shape[:2],np.uint8)
    for i,q in enumerate(ar):
        if q>=minA:
            ys,xs=np.nonzero(lb==i+1);cv2.fillConvexPoly(o,cv2.convexHull(np.stack([xs,ys],1).astype(np.int32)),1)
    return nd.gaussian_filter(nd.binary_dilation(o>0,iterations=grow).astype(float),.8),int((np.array(ar)>=minA).sum()) if k else 0
def stats(a):
    m=a[...,3]>200;c=a[...,:3]/255;h,s_,v=hsv(a);L=luma(c);return dict(luma=round(float(L[m].mean()),3),nearNeutral=round(float(((s_<.15)&(L>.12)&m).sum()/m.sum()),3))
EYS=.325;man={};FO=C+'foes/';SA=C+'sack/'
# ---------------------------------------------------------------- Old Sack
#            brow centre x, brow y, eye bottom y, half width, push down;  lean px at the top, head drop px
SP=dict(idle_1=(468,398,500,95,17,72,40),idle_2=(468,430,522,95,17,80,46),windup=(565,425,515,125,15,46,26),slam=(300,625,705,135,12,0,0),ripped_1=(520,425,515,125,14,64,44),ripped_2=(545,440,522,120,13,40,20))
EB=dict(idle_1=(420,400,530,500),idle_2=(420,430,540,530),windup=(470,410,660,530),slam=(205,620,410,730),ripped_1=(425,420,610,540),ripped_2=(460,430,640,550))
def posture(a,p):
    H,W_=a.shape[:2];yy,xx=np.mgrid[:H,:W_].astype(float);cx,by,eb,hw,d,lean,drop=p
    w=np.exp(-((xx-cx)/hw)**4);prof=np.where(yy<by,ss(yy,by-90,by-8),1-ss(yy,by+14,eb-2));r=disp(a,np.zeros((H,W_)),d*w*prof)
    return r
def lean_(a,p):
    H,W_=a.shape[:2];yy,xx=np.mgrid[:H,:W_].astype(float);l,drop=p[5],p[6]
    if not l:return a
    u=np.clip((1144-yy)/1040,0,1.1);sh=np.exp(-((u-.52)/.2)**2);return disp(a,-l*np.clip(u-.1,0,1)**1.5*1.15+(xx-560)*.055*sh,drop*np.clip(u-.1,0,1)**1.6*1.1)
def claw(a):
    """windup: the two open mittens looked like a cheer. Turned at the cuff they hang over the pair."""
    o=a.astype(float)
    for box,pv,deg in (((300,120,472,338),(394,336),30),((866,170,1030,388),(930,384),12)):
        x0,y0,x1,y1=box;m=np.zeros(a.shape[:2],bool);m[y0:y1,x0:x1]=1;cut=o.copy();cut[~m]=0;o[m]=0
        M=cv2.getRotationMatrix2D(pv,deg,1.14);o=over(o,unpre(cv2.warpAffine(pre(cut),M,(a.shape[1],a.shape[0]),flags=cv2.INTER_CUBIC)))
    return o
P0=json.load(open(SK+'manifest.json'))['assets']
for n,p in SP.items():
    a=load(SK+f'sack/sack_{n}.png').astype(float);web=load(SK+f'web/web_{n}.png').astype(float);before=stats(a)
    eye,ne=hulls(a,EB[n],lambda h,s_,v:(s_<EYS)&(v>.9),350,2)
    e=np.zeros_like(a);e[...,0]=eye*255;e[...,3]=255          # carry the eye mask through the same moves
    f=lambda q:lean_(posture(q,p),p)
    if n=='windup':
        h_=a.shape[0];pad=lambda q:np.pad(q,((0,0),(0,0),(0,0)));a=claw(a)
    a,web,e=f(a),f(web),f(e);eye=np.clip(e[...,0]/255,0,1)*(a[...,3]/255)
    h,s_,v=hsv(a);patch=nd.gaussian_filter(nd.binary_opening((h>185)&(h<230)&(s_>.3),iterations=2).astype(float),1.2)
    patch=patch*(a[...,3]/255);lit=noir(a,'#c0966a',.5,1.22,'#92606e',.92,eye,True,patch*.8)
    ey=a.copy();ey[...,3]=eye*255
    for nm,im in((f'sack_{n}',lit),(f'sack_{n}_eyes',ey),(f'sack_{n}_sil',sil(a)),(f'web_{n}',web)):save(im,SA+nm+'.png')
    ys,xs=np.nonzero(a[...,3]>40)
    man[f'sack_{n}']=dict(file=f'sack/sack_{n}.png',eyes=f'sack/sack_{n}_eyes.png',silhouette=f'sack/sack_{n}_sil.png',web=f'sack/web_{n}.png',canvas=[1116,1164],anchor=[558,1144],px_per_KL=310.9,eyesFound=ne,drawn_KL=[round((xs.max()-xs.min())/310.9,2),round((1144-ys.min())/310.9,2)],before=before,after=stats(lit),source='rig/staging_sack_ui/sack (batch 3 body, batch 9 mittens)')
for n in['slump','hurt','burp_1','burp_2','ripped_hurt','sneeze_1','sneeze_2']:
    a=load(SK+f'sack/sack_{n}.png').astype(float);box=dict(slump=(410,290,650,440),burp_1=(450,230,680,420),burp_2=(430,280,680,420)).get(n)
    eye=hulls(a,box,lambda h,s_,v:(s_<EYS)&(v>.9),200,2)[0] if box else None
    h,s_,v=hsv(a);patch=nd.gaussian_filter(nd.binary_opening((h>185)&(h<230)&(s_>.3),iterations=2).astype(float),1.2)*(a[...,3]/255);lit=noir(a,'#c0966a',.5,1.22,'#92606e',.92,eye,True,patch*.8);save(lit,SA+f'sack_{n}.png');save(sil(a),SA+f'sack_{n}_sil.png')
    man[f'sack_{n}']=dict(file=f'sack/sack_{n}.png',silhouette=f'sack/sack_{n}_sil.png',web=f'../../rig/staging_sack_ui/web/web_{n}.png' if 'sneeze' not in n else None,canvas=[1116,1164],anchor=[558,1144],px_per_KL=310.9,before=stats(a),after=stats(lit),source='light only, pose unchanged')
# ---------------------------------------------------------------- dust bunny
AJ=json.load(open(KB+'art.json'));raw={n:load(KB+f'art/bunny_{n}.webp').astype(float) for n in('hop','wake','land','nap')};bk={n:load(KB+f'baked/bunny_{n}.png') for n in raw}
def bb(a,t=90):ys,xs=np.nonzero(a[...,3]>t);return xs.min(),ys.min(),xs.max()+1,ys.max()+1
b0,b1=bb(raw['wake']),bb(bk['wake']);sc=(b1[2]-b1[0])/(b0[2]-b0[0])
CW,CH=round(308/sc),round(304/sc);EY=dict(hop=[((170,172),(14,17.5)),((198.5,172),(10,16))],wake=[((161,152.5),(14,17.5)),((189,152),(10.5,17)) ],land=[((164,224),(13,16.5)),((192,224),(10.5,15.5))])
def lid_b(a,off,eyes,nap,noff):
    """slanted lids: the fur of this frame over the top of each eye, closed off by the scowl strokes of the nap drawing"""
    H=a.shape;h,s_,v=hsv(a);L=luma(a[...,:3]/255);fur=(L>.3)&(L<.62)&(s_<.2)&(a[...,3]>240);o=a.copy();fx=lambda p,f=off:((p[0])/sc-f[0],(p[1])/sc-f[1])
    strokes=[((165.5,180),(193.5,192.5)),((205,180.5),(188.5,191.5))];eyem=np.zeros(H[:2])
    for i,((cx,cy),(rx,ry)) in enumerate(eyes):
        c=fx((cx,cy));r=(rx/sc,ry/sc);s=1 if i==0 else -1
        A_=(c[0]-s*(r[0]+2.5),c[1]-r[1]*.62);B_=(c[0]+s*(r[0]+1.5),c[1]-r[1]*.02)
        top=[(A_[0]-s*1,A_[1]),(B_[0],B_[1]),(c[0]+s*(r[0]+2),c[1]-r[1]-3),(c[0],c[1]-r[1]-5),(c[0]-s*(r[0]+2),c[1]-r[1]-3)]
        if i==1:top[2]=(c[0]-(r[0]+2),c[1]-r[1]-3)
        browp=[(c[0]-r[0]-2,c[1]-r[1]-15),(c[0]+r[0]+2,c[1]-r[1]-15),(c[0]+r[0]+2,c[1]-r[1]),(c[0]-r[0]-2,c[1]-r[1])]
        m=np.clip(poly(H,top)+poly(H,browp),0,1);o=fillc_(o,m,fur)
        p1,p2=[((q[0])/sc-noff[0],(q[1])/sc-noff[1]) for q in strokes[i]];M=fit2(p1,p2,A_,B_);sp=warp(nap,M,H);inkm=ss(1-luma(sp[...,:3]/255),.6,.78)*(sp[...,3]/255)
        v1=np.array(B_)-np.array(A_);Ln=np.hypot(*v1);v1=v1/Ln;yy,xx=np.mgrid[:H[0],:H[1]];t=(xx-A_[0])*v1[0]+(yy-A_[1])*v1[1];q=(xx-A_[0])*-v1[1]+(yy-A_[1])*v1[0]
        inkm=inkm*ss(Ln+2-t,0,2)*ss(t+2,0,2)*(np.abs(q)<6);inkm=ss(nd.gaussian_filter(inkm,.7),.15,.5)[...,None];o[...,:3]=o[...,:3]*(1-inkm)+np.array([22,16,20.])*inkm
        el=((xx-c[0])/r[0])**2+((yy-c[1])/r[1])**2<1;eyem=np.maximum(eyem,nd.gaussian_filter((el&(poly(H,top)<.3)&(inkm[...,0]<.3)).astype(float),.6))
    return o,eyem
def fit2(a,b,c,d):
    a,b,c,d=[complex(*q) for q in(a,b,c,d)];k=(d-c)/(b-a);t=c-k*a;return np.array([[k.real,-k.imag,t.real],[k.imag,k.real,t.imag]])
def fillc_(img,m,src):
    w=src*(m<.02)*1.;den=nd.gaussian_filter(w,5)+1e-4;far=[np.median(img[...,c][w>0]) for c in range(3)];f=np.stack([(nd.gaussian_filter(img[...,c]*w,5)+1e-4*far[c])/den for c in range(3)],-1)+grain(m.shape,2.5)[...,None]
    m=np.clip(nd.gaussian_filter(m,.6)*1.2,0,1)[...,None]*(img[...,3:]>200);o=img.copy();o[...,:3]=o[...,:3]*(1-m)+f*m;return o
off={}
for n in raw:
    b0,b1=bb(raw[n]),bb(bk[n]);off[n]=(b1[0]/sc-b0[0],b1[3]/sc-b0[3])
for n in raw:
    a=raw[n].copy();eye=None
    if n in EY:a,eye=lid_b(a,off[n],EY[n],raw['nap'],off['nap'])
    h,s_,v=hsv(a);glove=nd.gaussian_filter(nd.binary_opening((luma(a[...,:3]/255)>.70),iterations=1).astype(float),.8)*.85
    pf=nd.gaussian_filter(((np.mgrid[:a.shape[0],:a.shape[1]][1]>232)&(n=='land')).astype(float),.8) if n=='land' else 0
    lit=noir(a,'#b88a70',.74,1.72,'#9a6260',.86,eye,False,np.maximum(glove,pf))
    cv=np.zeros((CH,CW,4));x,y=int(round(off[n][0])),int(round(off[n][1]))
    def place(im):
        o=np.zeros((CH,CW,4));X0,Y0=max(x,0),max(y,0);X1,Y1=min(x+im.shape[1],CW),min(y+im.shape[0],CH);o[Y0:Y1,X0:X1]=im[Y0-y:Y1-y,X0-x:X1-x];return o
    L_,B_=place(lit),place(raw[n]);e=place(np.dstack([a[...,:3],(eye if eye is not None else np.zeros(a.shape[:2]))*255]))
    # posture: lower, wider, shoulders forward (to the right, the way he faces)
    def crouch(im):
        if n not in('hop','wake'):return im
        yy,xx=np.mgrid[:CH,:CW].astype(float);g=b1[3]/sc if 0 else bb(bk[n])[3]/sc;u=np.clip((g-yy)/170,0,1.2);return disp(im,14*u**1.5+(xx-CW/2)*.06*np.exp(-((u-.45)/.3)**2),22*u**1.3)
    L_,e=crouch(L_),crouch(e);save(L_,FO+f'bunny_{n}.png');save(sil(L_),FO+f'bunny_{n}_sil.png')
    if n in EY:save(e,FO+f'bunny_{n}_eyes.png')
    k=AJ[f'bunny_{n}'];g=AJ[f'bunny_{n}_big'];man[f'bunny_{n}']=dict(file=f'foes/bunny_{n}.png',silhouette=f'foes/bunny_{n}_sil.png',eyes=f'foes/bunny_{n}_eyes.png' if n in EY else None,canvas=[CW,CH],box_KL={q:k[q] for q in('x0','x1','y0','y1')},big_box_KL={q:g[q] for q in('x0','x1','y0','y1')},before=stats(raw[n]),after=stats(lit),source=f'act1/bunny_{n}.webp, scowl strokes from bunny_nap.webp')
# one lit eye for the nap silhouette: the right eye of the wake drawing, lids on
# ---------------------------------------------------------------- moth: cap pulled down over the eyes
CAP=dict(flap_1=([(86,50),(92,36),(106,30),(122,28),(138,33),(143,44),(142,58),(145,74),(141,77),(122,74),(108,67),(96,62),(88,58)],(0,1),(115,29),1.36),
 flap_2=([(94,68),(99,54),(112,48),(128,46),(143,51),(149,62),(148,76),(150,92),(145,95),(128,92),(114,85),(103,81),(95,76)],(0,1),(122,47),1.36),
 torch=([(125,62),(130,49),(144,43),(160,41),(178,46),(185,58),(183,74),(184,91),(179,94),(162,91),(147,84),(134,79),(126,71)],(0,1),(155,42),1.36),
 dive_1=([(121,84),(126,74),(140,67),(158,70),(171,84),(171,96),(163,104),(160,113),(150,112),(140,100),(130,92)],(-.4,.92),(146,67),1.5),
 dive_2=([(88,112),(94,99),(108,93),(126,93),(139,103),(138,120),(132,125),(118,125),(104,130),(96,136),(91,131),(93,120)],(.1,1),(115,93),1.2))
GAP=dict(dive_1=[(34,204),(56,156),(80,150),(50,206)],dive_2=[(70,196),(120,158),(136,156),(80,208)])
ME=dict(flap_1=(80,70,148,118),flap_2=(88,82,152,134),torch=(118,78,180,132),dive_1=(100,90,152,138),dive_2=(94,118,142,160))
for n,(pl,dr,og,k_) in CAP.items():
    a=load(KB+f'art/moth_{n}.webp').astype(float);h,s_,v=hsv(a);raw_=a.copy()
    if n in GAP:
        g=(poly(a.shape,GAP[n])>.5)&(s_<.12)&(v>.62);g=nd.binary_opening(g,iterations=1);a[...,3]*=1-nd.gaussian_filter(nd.binary_dilation(g,iterations=1).astype(float),.6)   # leftover paper between the arms
    m=poly(a.shape,pl);cap=a.copy();cap[...,3]*=m
    d=np.array(dr,float);d/=np.hypot(*d);S_=np.eye(2)+(k_-1)*np.outer(d,d);o_=np.array(og,float);M=np.c_[S_,o_-S_@o_];cw=warp(cap,M,a.shape)
    eye,ne=hulls(a,ME[n],lambda h,s_,v:(s_<.2)&(v>.9),40,1);eye=eye*(1-cw[...,3]/255)
    b=over(a,cw);h,s_,v=hsv(b);L=luma(b[...,:3]/255);grey=nd.gaussian_filter(((s_<.24)&(L<.8)).astype(float),.7);cream=(L>=.8)
    t=noir(b,'#8a78c8',.62,1.3,'#5c4c9c',.95,eye,False);lit=b.copy();gk=(grey*(1-eye))[...,None];lit[...,:3]=b[...,:3]*(1-gk)+t[...,:3]*gk
    save(lit,FO+f'moth_{n}.png');save(sil(lit),FO+f'moth_{n}_sil.png');q=b.copy();q[...,3]=eye*b[...,3];save(q,FO+f'moth_{n}_eyes.png')
    e=AJ[f'moth_{n}'];man[f'moth_{n}']=dict(file=f'foes/moth_{n}.png',silhouette=f'foes/moth_{n}_sil.png',eyes=f'foes/moth_{n}_eyes.png',w=e['w'],h=e['h'],ref=e['ref'],ax=e['ax'],ay=e['ay'],box=e['box'],before=stats(a),after=stats(lit),source=f'moth_{n}.webp, its own cap stretched down')
# ---------------------------------------------------------------- Ol' Crackle: lit from his own slots and grille
for n in('crackle_1','crackle_2'):
    a=load(WP+n+'.webp').astype(float);h,s_,v=hsv(a);H=a.shape
    eye,ne=hulls(a,(150,90,330,230),lambda h,s_,v:(s_<.42)&(v>.78)&(h<60),150,1)
    lit=noir(a,'#b47a58',.6,1.5,'#6a4690',1.1,eye,True);yy,xx=np.mgrid[:H[0],:H[1]];glow=np.exp(-((yy-25)/70.)**2)*np.exp(-((xx-170)/120.)**2)
    lit[...,:3]=np.clip(lit[...,:3]+luma(lit[...,:3]/255)[...,None]*glow[...,None]*np.array([190,90,20.]),0,255);save(lit,FO+n+'.png');save(sil(lit),FO+n+'_sil.png')
    man[n]=dict(file=f'foes/{n}.png',silhouette=f'foes/{n}_sil.png',canvas=[H[1],H[0]],anchor='same pixels as act1/'+n+'.webp',before=stats(a),after=stats(lit),source=n+'.webp, light only')
json.dump(man,open(C+'work/foes.json','w'),indent=1)
for k_,v_ in man.items():print(k_,v_['before'],v_['after'],v_.get('eyesFound',''))
