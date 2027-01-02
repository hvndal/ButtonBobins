import sys
from PIL import Image,ImageDraw
out,h,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); bg=sys.argv[4]; fs=sys.argv[5:]
ims=[]
for f in fs:
    im=Image.open(f).convert('RGBA'); print(f.split('/')[-1],im.size,im.getchannel('A').point(lambda v:255 if v>128 else 0).getbbox(),'alpha0',im.getchannel('A').getextrema())
    im=im.resize((max(1,round(im.width*h/im.height)),h),Image.LANCZOS); ims.append((f.split('/')[-1],im))
w=max(i.width for _,i in ims); rows=-(-len(ims)//cols)
c=Image.new('RGBA',(w*cols,(h+16)*rows),bg); d=ImageDraw.Draw(c)
for k,(n,i) in enumerate(ims):
    x,y=(k%cols)*w,(k//cols)*(h+16); c.alpha_composite(i,(x,y+16)); d.text((x+4,y+2),n,fill='black')
c.convert('RGB').save(out)
