import sys
from PIL import Image
D=sys.argv[1]
def L(n):
    im=Image.open(D+'/'+n+'.png').convert('RGB')
    if im.height>im.width: im=im.rotate(90,expand=True)
    return im
items=[('play-09240',(.25,.45,.62,.9)),('play-00001',(.3,.4,.6,.85)),('20-film-off',(.0,.0,.55,1.0)),('22-live',(.3,.5,.75,.85)),('play-01500',(.25,.4,.65,.85)),('play-17100',(.0,.0,.7,1))]
W,H=900,520
c=Image.new('RGB',(W*2,H*3),(20,20,20))
for i,(n,b) in enumerate(items):
    im=L(n); w,h=im.size
    x=im.crop((int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)))
    s=min(W/x.width,H/x.height); x=x.resize((int(x.width*s),int(x.height*s)),Image.LANCZOS)
    c.paste(x,((i%2)*W,(i//2)*H))
c.save(sys.argv[2])
