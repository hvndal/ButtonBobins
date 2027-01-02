import numpy as np
def comps(mask,minn=100):
    H,W=mask.shape; seen=np.zeros_like(mask,bool); out=[]
    for y,x in zip(*np.nonzero(mask)):
        if seen[y,x]: continue
        st=[(y,x)]; seen[y,x]=True; pts=[]
        while st:
            cy,cx=st.pop(); pts.append((cy,cx))
            for ny,nx in ((cy+1,cx),(cy-1,cx),(cy,cx+1),(cy,cx-1)):
                if 0<=ny<H and 0<=nx<W and mask[ny,nx] and not seen[ny,nx]:
                    seen[ny,nx]=True; st.append((ny,nx))
        if len(pts)>=minn:
            p=np.array(pts); out.append((len(pts),int(p[:,1].min()),int(p[:,0].min()),int(p[:,1].max()+1),int(p[:,0].max()+1),pts))
    return sorted(out,key=lambda c:-c[0])
