"""Checks on what is really drawn, from rig.json. All counts are of combinations this script renders itself."""
import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
import draw
from scipy import ndimage as nd
from table import B as BT,SEAT
from paint import poly
P=150;W,H,OX,OY=520,620,260,600
V=lambda:View(W,H,P,OX,OY)
def ell(es):
    m=np.zeros((H,W),np.uint8)
    for e in es:cv2.ellipse(m,(round(OX+e[0]*P),round(OY-e[1]*P)),(round(e[2]*P),round(e[3]*P)),0,0,360,1,-1)
    return m>0
SEAM={}
def seam(n):
    """The arm layer's cut: pixels where the cut runs through fur, not along ink."""
    if n in SEAM:return SEAM[n]
    e=A[RIG['bobbin'][n]['body']];t=tex(RIG['bobbin'][n]['body']);x0,y0=round(SEAT[0]-e['ax']),round(SEAT[1]-e['ay']-e['h'])
    k=poly((384,384),BT[n]['arm'])>.5;h,w=t.shape[:2];lum=np.zeros((384,384),np.float32);lum[y0:y0+h,x0:x0+w]=t[...,:3].max(-1)
    f=(k&~nd.binary_erosion(k,iterations=2)&(lum>.6)&nd.binary_erosion(lum>.5)).astype(np.float32)[y0:y0+h,x0:x0+w]
    nm='_seam_'+n;C[nm]=np.repeat(f[...,None],4,2);A[nm]=e;SEAM[n]=nm;return nm
LG=RIG['lag'];AA=RIG['autoAim'];down=('downfwd','down')
def cases():
    for b in RIG['button']:
        for a,(lo,hi) in AA['sectorsDeg'].items():
            if a in down and b not in('rise','fall'):continue
            for th in sorted({ANG0[a],*np.arange(lo,hi+.1,7.5)}):
                if b not in('rise','fall') and th<-22.5:continue
                for s in(1,-1):
                    for p,k in(('aim_',0),('fire_' if a in RIG['firePoses'] else 'aim_',1)):
                        for L in(LG['min'],0,LG['max']):yield b,a,float(th),s,p+a,k,L
ANG0=dict(ANG)
if __name__=='__main__':
    n=0;eye=[];gun=[];cut=[];worst={}
    for b,a,th,s,p,k,L in cases():
        n+=1;draw.ANG[a]=th;l=L+min(AA['liftMax'],abs(th-ANG0[a])*AA['liftPerDeg'][a])
        g,arm=[m>.3 for m in pair(V(),b,p,a,side=s,lag=l,kick=k,only=True)];bt=V().figure(RIG['button'][b]['art'],0,0,mask=True)>.5
        under=draw.LAYER(b,a,s)=='behind';tag=(b,p,s,round(th,1),k,L)
        if under:
            vis=(g&~bt).sum()/g.sum();key=(b,a,s);worst[key]=min(worst.get(key,9),vis)
            if vis<.5:gun.append((*tag,round(float(vis),2)))
        else:
            o=int(((g|arm)&ell(RIG['button'][b]['keepout']['eyes']+[RIG['button'][b]['keepout']['mouth']])).sum())
            if o:eye.append((*tag,o))
            nm=seam(p);sv=RIG['bobbin'][p]['arms'];RIG['bobbin'][p]['arms']=nm;m=pair(V(),b,p,a,side=s,lag=l,kick=k,only=True)[1]>.5;RIG['bobbin'][p]['arms']=sv
            o=int((m&bt).sum())
            if o>25:cut.append((*tag,o))
        draw.ANG[a]=ANG0[a]
    print(n,'seated combinations (every frame, aim, auto-aim angle in 7.5 degree steps, both sides, hold and shot, lag extremes)')
    print(' gun or arm over Button\'s eyes or mouth:',len(eye),eye[:6]);print(' less than half of the gun in sight:',len(gun),gun[:12]);print(' cut arm end showing on Button (over 25 px at 150 px per KL):',len(cut),cut[:12])
    w=sorted(worst.items(),key=lambda q:q[1])[:8];print(' least gun in sight:',[(k,round(float(v),2)) for k,v in w])
    F=RIG['flutter'];q=F['partner'];n=0;gap=[];hid=[]
    bt=V().figure(q['art'],q['dx'],0,mask=True)>.5;low={}
    for a in ANG:
        for s in(1,-1):
            for bi,bb in enumerate(F['beat']):
                for k in(0,1):
                    n+=1;z=F['poses'][a];at=z['at'] if s>0 else z['back'];body=V().figure(RIG['bobbin'][z['pose']]['body'],at[0],at[1]+bb['dy'],s<0,rot=s*(z['rot']+bb['rot']),sy=bb['sy'],mask=True)>.5
                    t=bt.copy();t[OY-int(1.0*P):]=0;c=int((t&body).sum());low[(a,s)]=min(low.get((a,s),1e9),c)
                    g=flutter(V(),a,bi,side=s,kick=k,only=True)[0]>.3;vis=(g&~bt).sum()/g.sum()
                    if c<60:gap.append((a,s,bi,c))
                    if vis<.5:hid.append((a,s,bi,round(float(vis),2)))
    print(n,'flutter combinations; Button\'s head or paws not touching Bobbin:',len(gap),'; gun less than half in sight:',len(hid),hid[:5]);print(' least contact px',low)
    def box(f):
        v=V();z=v.im.copy();f(v);d=np.abs(v.im-z).max(-1)>.02;ys=np.nonzero(d.any(1))[0];return round((OY-ys.min())/P,2)
    for b in RIG['button']:print(' pair height, KL',b,{k:box(lambda v:pair(v,b,p,a,gun=None)) for k,p,a in(('fwd','aim_fwd','fwd'),('seat','seat_1',None))})
