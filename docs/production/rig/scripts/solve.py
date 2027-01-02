import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
from scipy import ndimage as nd
import json,cfg
from table import B as BT,SEAT
from paint import poly
P=100;W=360;H=420;OX,OY=180,400
RIG['nudge']={}
GR={'run':['run_3','run_1','run_4','run_2'],'idle':['idle_1','idle_2'],'land':['land'],'skid':['skid'],'rise':['rise'],'fall':['fall']}
def view():return View(W,H,P,OX,OY)
def keep(btn,pad=.02):
    k=RIG['button'][btn]['keepout'];m=np.zeros((H,W),np.uint8)
    for e in k['eyes']+[k['mouth']]:
        cv2.ellipse(m,(round(OX+e[0]*P),round(OY-e[1]*P)),(round((e[2]+pad)*P),round((e[3]+pad)*P)),0,0,360,1,-1)
    return m>0
def raw(n):
    """seam: where the arm layer was cut through fur, not ink; legs: shins and feet of the body layer."""
    e=A[RIG['bobbin'][n]['body']];t=tex(RIG['bobbin'][n]['body']);x0=SEAT[0]-e['ax'];y0=SEAT[1]-e['ay']-e['h']
    k=poly((384,384),BT[n]['arm'])>.5;f=np.zeros((384,384),np.float32);l=f.copy();h,w=t.shape[:2];x0,y0=round(x0),round(y0)
    lum=np.zeros((384,384));lum[y0:y0+h,x0:x0+w]=t[...,:3].max(-1)
    edge=k&~nd.binary_erosion(k,iterations=2);f[edge&(lum>.6)&nd.binary_erosion(lum>.5)]=1
    l[308:]=(lum[308:]>0)
    return f[y0:y0+h,x0:x0+w],l[y0:y0+h,x0:x0+w]
def warp(n,mask,bx,by,fl):
    nm='_tmp';C[nm]=np.repeat(mask[...,None],4,2).astype(np.float32);A[nm]=A[RIG['bobbin'][n]['body']]
    return view().figure(nm,bx,by,fl,mask=True)
def shift(m,dx,dy):
    return nd.shift(m,(-dy,dx),order=0)
LAG=cfg.LAG
def solve(grp,aims,side,dys=(-.06,.34),dxs=(-.34,.34),bias=0):
    masks=[]
    for i,b in enumerate(grp):
        prev=grp[i-1];lag=(RIG['button'][prev]['saddle'][1]-RIG['button'][b]['saddle'][1])*LAG if len(grp)==4 else 0
        btn=view().figure(RIG['button'][b]['art'],0,0,mask=True)>.5;kp=keep(b)
        sx,sy=RIG['button'][b]['saddle']
        for a in aims:
            for p in('aim_','fire_'):
                seam,leg=raw(p+a)
                for L in {0,lag}:
                    g=pair(view(),b,p+a,a,side=side,lag=L,only=True);m=np.maximum(*g)>.3
                    masks.append((m,kp,warp(p+a,seam,sx,sy+L,side<0)>.3,warp(p+a,leg,sx,sy+L,side<0)>.3,btn))
    best=None
    for dy in range(round(dys[0]*P),round(dys[1]*P)+1,2):
        for dx in range(round(dxs[0]*P),round(dxs[1]*P)+1,2):
            c=7*abs(dx-bias*P)+6*abs(dy)
            for m,kp,se,lg,bt in masks:
                def ov(u,v):
                    h,w=u.shape;a=u[max(0,dy):h+min(0,dy),max(0,-dx):w-max(0,dx)];q=v[max(0,-dy):h-max(0,dy),max(0,dx):w+min(0,dx)];return a,q
                a,q=ov(m,kp);c+=40*(a&q).sum()
                a,q=ov(se,bt);c+=3*(a&q).sum()
                a,q=ov(lg,bt);c+=.25*(a&~q).sum()
                if best and c>best[0]:break
            if best is None or c<best[0]:best=(c,dx/P,dy/P)
    n=len(masks);dx,dy=best[1:];rep=[sum((shift(m,dx*P,dy*P)>0)[kp].sum() for m,kp,*_ in masks),sum((shift(s.astype(float),dx*P,dy*P)>.5)[bt].sum() for _,_,s,_,bt in masks)/n,
      sum(((shift(l.astype(float),dx*P,dy*P)>.5)&~bt).sum() for *_,l,bt in masks)/n]
    return [round(dx,3),round(dy,3)],best[0],rep
out={}
for g,bs in GR.items():
    for key,aims,side in(('front',['fwd','upfwd','up'],1),('downfwd',['downfwd'],1),('down',['down'],1),('back',['fwd','upfwd','up'],-1),('back_down',['downfwd','down'],-1)):
        v,c,r=solve(bs,aims,side);print(g,key,v,round(c),'eyes/mouth px',r[0],'seam',round(r[1],1),'legs',round(r[2]))
        for b in bs:out.setdefault(b,{})[key]=v
json.dump(out,open('/tmp/claude-0/s/310881475680/scratchpad/rig/work/nudge.json','w'))
