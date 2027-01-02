import sys; sys.path.insert(0,sys.argv[1]); from sack import *
W=R+'/sackui_work/'
g=Image.open(G+'/dq/out/sack_grade.png'); print('ref grade',g.size)
d=drain(Image.open(OLD%'idle_1').convert('RGBA'))
# compare colour set
a=np.array(d); m=a[...,3]>250; print('mine body',np.median(a[m][:,:3],0)); b=np.array(g.convert('RGB')); print('cols', b[b.shape[0]//2, ::b.shape[1]//24].tolist())
sheet([(n,old(n)) for n in ('idle_1','idle_2','hurt')]+[(n,new(n)) for n in KN],W+'reg.png',5,.4)
it=[]
for n in KN:
    ref=old('freed' if 'sneeze' in n else 'idle_2'); r=np.array(ref).astype(float); e=np.array(new(n)).astype(float); 
    o=np.zeros((SIZE[1],SIZE[0],4)); o[...,3]=255; gr=lambda a:(a[...,:3].mean(-1)*a[...,3]+255*(255-a[...,3]))/255
    o[...,0]=gr(r); o[...,1]=o[...,2]=gr(e); it.append((n,Image.fromarray(o.astype('uint8'))))
sheet(it,W+'onion.png',4,.4)
