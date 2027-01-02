import cv2,numpy as np,sys,os
os.chdir('/tmp/claude-0/s/310881475680/scratchpad/crackle/red')   # needs work/rider.webp there
B='../../wave1/run-53327109352/screenshots-level3/'
_g=lambda n:cv2.imread(B+f'l3-{n}.png')[...,:3]
# the kitten already in the screenshot is taken out with a shot from the same camera position
plate=_g('wait')
def _patch(src,x0,x1,y0=380,y1=558,f=14):
    m=np.zeros(plate.shape[:2],'float32'); m[y0+f:y1,x0+f:x1-f]=1; m=cv2.blur(m,(f*2-1,f*2-1))[...,None]
    return (plate*(1-m)+_g(src)*m).astype('uint8')
plate=_patch('phase2',388,598); plate=_patch('mortar',572,676)
U={'hot_1':(3.7442,3.5733),'hot_2':(3.7696,4.4252),'roar':(3.923,4.721),'fight_1':(3.6908,3.2098)}
PX=108.; 
def put(bg,i,cx,foot,w,h):
    i=i.astype('float32');i[...,:3]*=i[...,3:]/255;i=cv2.resize(i,(int(round(w)),int(round(h))),interpolation=cv2.INTER_AREA)
    x=int(cx-w/2);y=int(foot-i.shape[0]);y0=max(0,-y);i=i[y0:];y=max(y,0);a=i[...,3:]/255
    bg[y:y+i.shape[0],x:x+i.shape[1]]=bg[y:y+i.shape[0],x:x+i.shape[1]]*(1-a)+i[...,:3]
def room(d,n):
    b=plate.astype('float32').copy(); i=cv2.imread(f'{d}/crackle_{n}.png',-1); w,h=U[n]; put(b,i,640,552,w*PX,h*PX)
    k=cv2.imread('work/rider.webp',-1); H=138; put(b,k,370,551,H*k.shape[1]/k.shape[0],H)
    return b.clip(0,255).astype('uint8')[:646,250:950]
if __name__=='__main__':
    O='../now'; N=sys.argv[1]; f=lambda d,n:room(d,n)
    def lab(i,t):
        i=i.copy(); cv2.putText(i,t,(130,40),cv2.FONT_HERSHEY_DUPLEX,.9,(190,225,245),2,cv2.LINE_AA); return i
    g=np.full((646,10,3),(210,235,245),'uint8')
    rows=[np.hstack([lab(f(O,n),'OLD  '+n),g,lab(f(N,n),'NEW  '+n)]) for n in ('hot_1','hot_2','roar')]
    im=np.vstack(rows); cv2.imwrite(sys.argv[2],im,[1,93]); cv2.imwrite('work/phone.png',cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
