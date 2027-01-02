import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/rig/scripts')
from paint import *
import json,os,math,shutil
from cfg import *
OUT=R+'staging/'
for d in('button','bobbin','gun','blink','fx'):os.makedirs(OUT+d,exist_ok=True)
art={};rig=dict(button={},bobbin={},gun={})
def bbox(a):
    ys,xs=np.nonzero(a[...,3]>6);return max(xs.min()-1,0),max(ys.min()-1,0),min(xs.max()+2,a.shape[1]),min(ys.max()+2,a.shape[0])
def clean(a):
    a=a.copy();a[...,3][a[...,3]<7]=0;return a
def put(name,folder,a,ref,px,py,up=0.0):
    """Saves the cropped frame; (px,py) is its anchor in source px. up lifts it, in px. figure() reads this entry as it is."""
    a=clean(a);x0,y0,x1,y1=bbox(a);c=a[y0:y1,x0:x1]
    Image.fromarray(c).save(OUT+f'{folder}/{name}.png',optimize=True)
    art[name]=dict(file=f'{folder}/{name}.png',w=int(x1-x0),h=int(y1-y0),ref=round(float(ref),2),ax=round(float(px-x0),2),ay=round(float(py-y1+up),2),box=0)
def rot(a,deg,c):
    M=cv2.getRotationMatrix2D(c,deg,1);f=a.astype(np.float32);f[...,:3]*=f[...,3:]/255
    o=cv2.warpAffine(f,M,(a.shape[1],a.shape[0]),flags=cv2.INTER_LANCZOS4);o=np.clip(o,0,255)
    al=o[...,3:];o[...,:3]=np.where(al>0,o[...,:3]*255/np.maximum(al,1),0);return np.clip(o,0,255).round().astype(np.uint8),M
def sit(a,n):
    """Seated cut: the hips are drawn down by SIT px and the shins folded under them, so no dangling legs show above Button's back."""
    if n.startswith('flutter') or n in('aim_down','fire_down'):return a
    H,W=a.shape[:2];yy,xx=np.mgrid[:H,:W].astype(np.float32)
    lim=(150,170) if 'downfwd' in n else (172,186)
    T=SIT*np.clip((lim[1]-xx)/(lim[1]-lim[0]),0,1)*np.clip((xx-84)/22,0,1)   # not the tail, not the hands
    s0,s1=252.,304.
    d=s1+T;src=np.where(yy<s0,yy,np.where(yy<d,s0+(yy-s0)*(s1-s0)/(d-s0),s1+(yy-d)*1.9))
    f=a.astype(np.float32);f[...,:3]*=f[...,3:]/255
    o=np.clip(cv2.remap(f,xx,src.astype(np.float32),cv2.INTER_CUBIC,borderValue=0),0,255);al=o[...,3:]
    o[...,:3]=np.where(al>0,o[...,:3]*255/np.maximum(al,1),0);return np.clip(o,0,255).round().astype(np.uint8)
r3=lambda v:round(float(v),4)
log=[]
for n,d in BUTTON.items():
    a=load(G+f'batch7/button_{n}.png')
    if n=='run_3':a,_=socks(a)
    ref=BUTTON_REF*d['f'];M=np.array([[1,0,0],[0,1,0]],float);lift=0
    if n in RUN_ADJ:
        deg,lift=RUN_ADJ[n]
        if deg:a,M=rot(a,deg,(256,400))
    T=lambda p:M@np.array([p[0],p[1],1.])
    ys=np.nonzero(a[...,3]>128)[0];g=ys.max()+1
    K=ref/BODY
    KL=lambda p:[r3((T(p)[0]-256)/K),r3((g-T(p)[1])/K+lift)]
    put(f'button4_{n}','button',a,ref,256,g,lift*K)
    sx,sy=KL(d['nape']);dx,dy=SADDLE[n]
    rig['button'][n]=dict(art=f'button4_{n}',saddle=[r3(sx+dx),r3(sy+dy)],tilt=TILT.get(n,0),liftKL=lift,
      keepout=dict(eyes=[[*KL(((e[0]+e[2])/2,(e[1]+e[3])/2)),r3((e[2]-e[0])/2/K),r3((e[3]-e[1])/2/K)] for e in d['eyes']],
                   mouth=[*KL(((d['mouth'][0]+d['mouth'][2])/2,(d['mouth'][1]+d['mouth'][3])/2)),r3((d['mouth'][2]-d['mouth'][0])/2/K),r3((d['mouth'][3]-d['mouth'][1])/2/K)]))
def lid(a,boxes,fur,ink=(20,14,14),whole=False):
    """Closed eyes as an overlay: the eye is filled with this frame's own fur colour and grain, and a lid line is inked across it."""
    o=np.zeros_like(a);H,W=a.shape[:2];hh,ss_,vv=hsv(a)
    for x0,y0,x1,y1 in boxes:
        box=np.zeros((H,W),bool);box[y0:y1+1,x0:x1+1]=1
        if whole:
            yy,xx=np.mgrid[:H,:W];m=((xx-(x0+x1)/2)/((x1-x0)/2+.5))**2+((yy-(y0+y1)/2)/((y1-y0)/2+.5))**2<=1
        else:
            cream=(hh>22)&(hh<50)&(ss_<.5)&(vv>.6)|(vv>.9)&(ss_<.2);lb,k=nd.label(cream&box)
            big=1+np.argmax(nd.sum(cream,lb,range(1,k+1)));m=lb==big
            dk=nd.binary_opening((vv<.2)&box,iterations=3);lb,k=nd.label(dk)
            for i in range(1,k+1):
                if nd.center_of_mass(lb==i)[0]<y1-14:m|=nd.binary_dilation(lb==i,iterations=1)
            ys,xs=np.nonzero(m);hull=cv2.convexHull(np.stack([xs,ys],1).astype(np.int32));q=np.zeros((H,W),np.uint8);cv2.fillConvexPoly(q,hull,1)
            yy,xx=np.mgrid[:H,:W];m=(q>0)&((((xx-(x0+x1)/2)/((x1-x0)/2*1.16))**2+((yy-(y0+y1)/2)/((y1-y0)/2*1.06))**2)<=1)
        if whole:
            pink=((hh<19)|(hh>340))&(ss_>.3)&(vv>.3);m&=~nd.binary_dilation(pink,iterations=2)
        rng=np.random.default_rng(5);g=nd.gaussian_filter(rng.normal(0,1,(H,W)),.8);g=g/g.std()*(3 if not whole else 1.5)
        al=nd.gaussian_filter(m.astype(float),.6)
        o[m|(al>.05)]=0
        c=np.clip(np.array(fur)+g[...,None],0,255)
        keepm=al>.02;o[keepm,:3]=c[keepm];o[...,3]=np.maximum(o[...,3],(al*255*a[...,3]/255).round()*keepm)
        # lid line: a downward smile, heavier in the middle
        im=Image.new('L',(W*6,H*6));d=ImageDraw.Draw(im);w=x1-x0;cy=y0+(y1-y0)*.60;pad=w*.10
        for i in range(61):
            u=i/60;x=x0+pad+(w-2*pad)*u;y=cy+w*.20*math.sin(math.pi*u);r=(.8+1.0*math.sin(math.pi*u))*w/(34 if not whole else 24)
            d.ellipse([(x-r)*6,(y-r)*6,(x+r)*6,(y+r)*6],fill=255)
        L=np.array(im.resize((W,H),Image.BOX)).astype(float)[...,None]/255
        o[...,:3]=(o[...,:3]*(1-L)+np.array(ink)*L).round();o[...,3]=np.maximum(o[...,3],(L[...,0]*255).round())
    return o
for n in BLINK:
    a=load(G+f'batch7/button_{n}.png');d=BUTTON[n];ref=BUTTON_REF*d['f'];lift=0
    if n in RUN_ADJ:lift=RUN_ADJ[n][1]
    h,s,v=hsv(a);org=(h>8)&(h<24)&(s>.75)&(v>.8);e=d['eyes'][0];reg=np.zeros_like(org);reg[e[1]-22:e[1]+6,e[0]-12:e[2]+12]=1
    o=lid(a,d['eyes'],np.median(a[org&reg][:,:3],0))
    if n in RUN_ADJ and RUN_ADJ[n][0]:o,_=rot(o,RUN_ADJ[n][0],(256,400));a,_=rot(a,RUN_ADJ[n][0],(256,400))
    g=np.nonzero(a[...,3]>128)[0].max()+1
    put(f'button4_{n}_blink','blink',o,ref,256,g,lift*ref/BODY);rig['button'][n]['blink']=f'button4_{n}_blink'
Kb=BOBBIN_REF/BODY
for f in os.listdir(OUT+'bobbin'):os.remove(OUT+'bobbin/'+f)
for n,d in B.items():
    if n in('fire_fwd','fire_upfwd','fire_up'):continue   # closed-eye faces, not used (QA 3)
    o,b0,m=whiten(load(G+f'batch8/bobbin_{n}.png'),d['hat']);log.append((n,b0.tolist(),m.tolist()))
    fl=n.startswith('flutter');s=FLSEAT if fl else SEAT
    put(f'bobbin4_{n}','bobbin',sit(o,n),BOBBIN_REF,*s)
    e=dict(body=f'bobbin4_{n}')
    if n in BEYES:put(f'bobbin4_{n}_blink','blink',lid(o,BEYES[n],m,whole=True),BOBBIN_REF,*s);e['blink']=f'bobbin4_{n}_blink'
    if d['arm']:
        k=poly(o.shape,d['arm']);arm=o.copy();arm[...,3]=(arm[...,3]*k).round()
        put(f'bobbin4_{n}_arms','bobbin',arm,BOBBIN_REF,*s);e['arms']=f'bobbin4_{n}_arms'
        g=d['grip'];e['grip']=[r3((g[0]-s[0])/Kb),r3((s[1]-g[1])/Kb)]
    if n in POSESHIFT:e['shift']=POSESHIFT[n]
    rig['bobbin'][n]=e
S='/tmp/claude-0/s/310881475680/scratchpad/grokqa/staging/gun/'
for c in 'ab':
    a=load(S+f'mill_crank_{c}.png');put(f'mill4_{c}','gun',a,342*BODY/GUN,102,70)
rig['gun']=dict(mill=dict(frames=['mill4_a','mill4_b'],muzzle=[r3(142/342*GUN),0.0],
    gripShift={k:r3(v/342*GUN) for k,v in GRIPSHIFT.items()}))
import muzzle;muzzle.run(art);rig['flash']=dict(frames=['muzzle4_2','muzzle4_1'],widthKL=.5,tailKL=.04)
rig.update(TIMELINE)
json.dump(dict(art=art,rig=rig),open(R+'work/raw.json','w'))
import doc;doc.write(art,rig,OUT)
json.dump(log,open(R+'work/whiten.json','w'))
