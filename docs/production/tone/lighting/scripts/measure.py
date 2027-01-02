import sys; sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/lighting/scripts')
from lit import *; import importlib
def mask(s):
    m=np.zeros((H,W),np.float32); x,y=map(round,s.tl()); h,w=s.a.shape[:2]; x0,y0,x1,y1=max(x,0),max(y,0),min(x+w,W),min(y+h,H)
    m[y0:y1,x0:x1]=s.a[y0-y:y1-y,x0-x:x1-x,3]; return m>.5
def grow(m,r):
    im=Image.fromarray((m*255).astype(np.uint8)).resize((W//4,H//4)); return np.asarray(im.filter(ImageFilter.MaxFilter(2*(r//4)+1)).resize((W,H)))>127
T=dict(s1_drawer=['bun'],s2_window=['moth'],s3_bunny=['b1','b2','b3','hit'],s4_sack=['sack','fl1','fl2'])
for n,ths in T.items():
    M=importlib.import_module(n)
    for tag,fn in(('before',M.before),('after',M.after)):
        f=fn(); L=lum(f.c); bg=getattr(f,'bg',None)
        if bg is None: bg=M.w0
        b=bg[:GY]; bl=lum(b); sat=(b.max(2)-b.min(2))/np.maximum(b.max(2),1e-4); neu=((sat<.15)&(bl>.12)).mean()
        gl=bl if n not in('s2_window','s4_sack') else bl[:,round(TW):]
        pm=mask(M.pair); ring=grow(pm,int(3*S/2))&~grow(pm,8); ring[GY:]=0
        print(f"{n[:10]:10} {tag:6} frame {L.mean():.3f} wall {bl.mean():.3f} wall-no-window {gl.mean():.3f} neutral {neu*100:4.1f}% pair {L[pm].mean():.2f} ring {L[ring].mean():.2f} x{L[pm].mean()/L[ring].mean():.1f}",end=' ')
        for t in ths:
            m=mask(getattr(M,t)); r=grow(m,12)&~grow(m,4); r[GY:]=0; print(t,f"{L[m].mean():.2f}-{L[r].mean():.2f}={L[m].mean()-L[r].mean():+.2f}",end=' ')
        for i,s in enumerate(getattr(M,'sh',[])):
            m=mask(s); r=grow(m,12)&~grow(m,4); r[GY:]=0; lit=L[m]; tr=np.percentile(lit,85); print(f'shot{i}',f"mean {lit.mean():.2f} trail {tr:.2f}-{L[r].mean():.2f}={tr-L[r].mean():+.2f}",end=' ')
        e=getattr(f,'edge',None); e=L[GY+2:GY+8].mean(0)-L[GY-8:GY-3].mean(0) if e is None else e; print('edge p10',f"{np.percentile(e,10):.2f} (top line only)" if tag=='after' else '-')
