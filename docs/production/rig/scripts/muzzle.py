"""muzzle4_1, muzzle4_2: the shipped flash without the dark spikes between the rays and without the grey disc left inside the ring."""
import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/rig/scripts')
from paint import *
S=R+'repo/ButtonBobbin/Resources/Shared/art/';O=R+'staging/fx/'
def run(art):
    import os;os.makedirs(O,exist_ok=True)
    a=load(S+'muzzle_2.webp').astype(np.float32);k=6
    f=a.copy();f[...,:3]*=f[...,3:]/255;f=cv2.resize(f,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);al=np.clip(f[...,3],0,255);rgb=np.clip(f[...,:3]*255/np.maximum(al[...,None],1),0,255)
    v=rgb.max(-1);s=(v-rgb.min(-1))/np.maximum(v,1)
    warm=(al>128)&(v>150)&(s>.16)&(rgb[...,0]>=rgb[...,2])        # star, beam and ring
    lb,n=nd.label(warm);ar=nd.sum(warm,lb,range(1,n+1));warm=np.isin(lb,[i+1 for i in range(n) if ar[i]>400])
    grey=nd.binary_opening((al>128)&(v>120)&(s<=.12)&(np.arange(v.shape[1])>95*k),iterations=3)   # paper left inside the ring
    warm=nd.binary_closing(warm,iterations=2)&~grey
    d=nd.distance_transform_edt(~warm);w=1.9*k                      # one even ink line, 1.9 source px
    inner=warm|((al>128)&~grey&(d<1.2)&(v>90))
    # dark lines inside the star stay: they are enclosed by warm
    fill=nd.binary_fill_holes(nd.binary_closing(warm,iterations=5))&(al>128)&~nd.binary_dilation(grey,iterations=12)&(np.arange(v.shape[1])<84*k)
    col=np.where((warm|fill)[...,None],rgb,np.array([30,20,44.]));A_=np.clip(w-d,0,1)*255
    o=np.dstack([col*A_[...,None]/255,A_]).astype(np.float32);o=cv2.resize(o,None,fx=2/k,fy=2/k,interpolation=cv2.INTER_AREA)
    o[...,:3]=o[...,:3]*255/np.maximum(o[...,3:],1);o=np.clip(o,0,255).round().astype(np.uint8)[:,::-1]   # mirrored: points right, the way Bobbin faces
    Image.fromarray(o).save(O+'muzzle4_2.png',optimize=True)
    b=load(S+'muzzle_1.webp');Image.fromarray(b).resize((b.shape[1]*2,b.shape[0]*2),Image.LANCZOS).save(O+'muzzle4_1.png',optimize=True)
    for n in(1,2):
        h,w=load(O+f'muzzle4_{n}.png').shape[:2];art[f'muzzle4_{n}']=dict(file=f'fx/muzzle4_{n}.png',w=w,h=h,ref=220,ax=w/2,ay=0 if n==2 else -h/2,box=1)
if __name__=='__main__':
    run({});C=Image.new('RGB',(1500,620));dr=ImageDraw.Draw(C);x=0
    for bg in((42,92,98),(28,40,90),(232,214,180)):
        dr.rectangle((x,0,x+500,620),fill=bg);i=Image.open(O+'muzzle4_2.png');i=i.resize((i.width*18//10,i.height*18//10));C.paste(i,(x+5,5),i);i=Image.open(O+'muzzle4_2.png').resize((65,54));C.paste(i,(x+30,480),i);o=Image.open(S+'muzzle_2.webp').convert('RGBA').resize((65,54));C.paste(o,(x+150,480),o);j=Image.open(O+'muzzle4_1.png');C.paste(j,(x+280,460),j);x+=500
    C.save(R+'work/mz2.png')
