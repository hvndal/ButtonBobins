"""Draws the pair from staging/rig.json alone, with the same maths as the Swift sketch."""
import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/rig/scripts');sys.path.append("/root/.local/lib/python3.13/site-packages")
import json,math,numpy as np,cv2
from PIL import Image
ST='/tmp/claude-0/s/310881475680/scratchpad/rig/staging/';BODY=1.35
J=json.load(open(ST+'rig.json'));A=J['art'];RIG=J['rig'];C={}
SH='/tmp/claude-0/s/310881475680/scratchpad/rig/repo/ButtonBobbin/Resources/Shared/'
for k,v in json.load(open(SH+'art.json')).items():A.setdefault(k,dict(v,file=SH+v['file']))
ANG=dict(fwd=0,upfwd=55,up=90,downfwd=-45,down=-90)
def tex(n):
    if n not in C:
        f=A[n]['file'];a=np.array(Image.open(f if f[0]=='/' else ST+f).convert('RGBA')).astype(np.float32)/255;a[...,:3]*=a[...,3:];C[n]=a
    return C[n]
class View:
    def __init__(s,w,h,P,ox,oy,bg=None):
        s.P,s.ox,s.oy=P,ox,oy;s.im=np.zeros((h,w,4),np.float32);s.im[...,3]=1
        s.im[...,:3]=np.array((60,92,100))/255 if bg is None else bg
    def figure(s,n,cx,feet,flip=False,rot=0,sx=1,sy=1,mask=False):
        """(cx,feet) is where the frame's anchor goes, KL; rot is counterclockwise degrees about the anchor."""
        e=A[n];t=tex(n);k=BODY/e['ref']*s.P;ax,ay=e['ax'],e['h']+e['ay'];f=-1 if flip else 1;r=math.radians(rot)
        # image (u,v) -> KL offset -> screen
        c,sn=math.cos(r),math.sin(r);m=np.array([[c*f*k*sx,sn*k*sy,0],[-sn*f*k*sx,c*k*sy,0]])
        X,Y=s.ox+cx*s.P,s.oy-feet*s.P
        m[:,2]=[X-m[0,0]*ax-m[0,1]*ay,Y-m[1,0]*ax-m[1,1]*ay]
        q=t
        if k<.75:
            z=max(k*1.0,.05);q=cv2.resize(t,None,fx=z,fy=z,interpolation=cv2.INTER_AREA);m[:,0]*=t.shape[1]/q.shape[1];m[:,1]*=t.shape[0]/q.shape[0]
        H,W=s.im.shape[:2]
        if mask:return np.clip(cv2.warpAffine(q,m,(W,H),flags=cv2.INTER_LINEAR),0,1)[...,3]
        h,w=q.shape[:2];co=m@np.array([[0,w,0,w],[0,0,h,h],[1,1,1,1]]);x0,y0=np.maximum(np.floor(co.min(1)).astype(int)-2,0);x1,y1=np.minimum(np.ceil(co.max(1)).astype(int)+2,(W,H))
        if x1<=x0 or y1<=y0:return
        m[:,2]-=(x0,y0);o=np.clip(cv2.warpAffine(q,m,(int(x1-x0),int(y1-y0)),flags=cv2.INTER_LINEAR),0,1);r=s.im[y0:y1,x0:x1];s.im[y0:y1,x0:x1]=r*(1-o[...,3:])+o
    def out(s):return Image.fromarray((np.clip(s.im[...,:3],0,1)*255).round().astype(np.uint8))
def seatkey(aim,side):
    if side<0 and aim!='seat':return 'back_'+aim if aim.startswith('down') else 'back'
    return aim
def tiltOf(btn,aim):return RIG['tiltDown'] if aim=='down' else RIG['button'][btn].get('tilt',0)
def place(btn,aim,side=1):
    sx,sy=RIG['button'][btn]['saddle'];n=RIG['nudge'][btn][seatkey(aim,side)];return sx+n[0],sy+n[1]
def pair(v,btn,pose,aim=None,side=1,facing=1,x=0,y=0,lag=0,gun='mill4_a',kick=0,sq=1,blink=None,only=None,blinkB=False,off=(0,0)):
    """side: which way Bobbin looks and shoots, relative to Button (-1 is a back aim). kick: 0..1, 1 on the shot."""
    b=RIG['button'][btn];a=aim or 'seat';sx,sy=place(btn,a,side);sy=(sy+lag+off[1])*sq;sx=(sx+off[0])*(2-sq)
    d=facing*side;tl=tiltOf(btn,a)*side;t=math.radians(tl)     # tilt is in Button's frame; a back aim mirrors Bobbin, so it turns the other way
    th=ANG[aim] if aim else 0;c,s=math.cos(math.radians(th)),math.sin(math.radians(th))
    K=RIG['kick'];by0=kick*K['bobbinKL'] if aim else 0
    bf=RIG['bobbin'][pose];fl=d<0;q=bf.get('shift',[0,0]);sx+=side*q[0];sy+=q[1];bx,by=x+facing*sx-d*c*by0,y+sy-s*by0
    R=[]
    if only is None:
        v.figure(bf['body'],bx,by,fl,rot=d*tl)
        if blinkB and bf.get('blink'):v.figure(bf['blink'],bx,by,fl,rot=d*tl)
    def front():
        g=bf['grip'];gx,gy=g[0]*math.cos(t)-g[1]*math.sin(t),g[0]*math.sin(t)+g[1]*math.cos(t)
        sh=-kick*K['gunKL'];gx,gy=bx+d*(gx+c*sh),by+gy+s*sh
        if gun:R.append(v.figure(gun,gx,gy,d<0,rot=d*th,mask=only is not None))
        m=RIG['gun']['mill']['muzzle'][0]
        R.append(v.figure(bf['arms'],bx,by,fl,rot=d*tl,mask=only is not None))
        return gx+d*c*m,gy+s*m
    mz=None;under=aim and LAYER(btn,aim,side)=='behind'
    if under:mz=front()
    if only is None:
        v.figure(b['art'],x,y,facing<0,sx=2-sq,sy=sq)
        if blink:v.figure(blink,x,y,facing<0,sx=2-sq,sy=sq)
    if aim and not under:mz=front()
    return R if only is not None else mz
def LAYER(btn,aim,side):return RIG.get('layer',{}).get('side' if side>0 else 'back',{}).get(aim,'front')
def flutter(v,aim,beat,firing=False,side=1,facing=1,x=0,y=0,gun='mill4_a',kick=0,only=None):
    M=only is not None;R=[]
    F=RIG['flutter'];q=F['poses'][aim];b=F['beat'][beat];d=facing*side;bf=RIG['bobbin'][q['pose']]
    at=q['at'] if side>0 else q['back'];rt=q['rot']+b['rot'];kb=kick*RIG['kick']['bobbinKL'];kg=kick*RIG['kick']['gunKL'];ta=math.radians(ANG[aim]);bx,by=x+facing*at[0]-d*math.cos(ta)*kb,y+at[1]+b['dy']-math.sin(ta)*kb
    under=q.get('layer','behind')=='behind'
    def part():
        if only is None:v.figure(F['partner']['art'],x+facing*F['partner']['dx'],y,facing<0)
    if only is None:v.figure(bf['body'],bx,by,d<0,rot=d*rt,sy=b['sy'])
    if not under:part()
    r=math.radians(rt);gx,gy=bf['grip'];gy*=b['sy'];gx,gy=gx*math.cos(r)-gy*math.sin(r),gx*math.sin(r)+gy*math.cos(r)
    th=math.radians(ANG[aim]);X,Y=bx+d*(gx-math.cos(th)*kg),by+gy-math.sin(th)*kg
    if gun:R.append(v.figure(gun,X,Y,d<0,rot=d*ANG[aim],mask=M))
    R.append(v.figure(bf['arms'],bx,by,d<0,rot=d*rt,sy=b['sy'],mask=M))
    if under:part()
    if M:return R
    m=RIG['gun']['mill']['muzzle'][0];return X+d*math.cos(th)*m,Y+math.sin(th)*m

def lagOf(prev,cur,aim,side=1):
    L=RIG['lag'];return max(L['min'],min(L['max'],(place(prev,aim,side)[1]-place(cur,aim,side)[1])*L['frac'])) if prev!=cur else 0
