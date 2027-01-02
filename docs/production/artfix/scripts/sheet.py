import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; cols=int(sys.argv[2]); rot=int(sys.argv[3]); files=sys.argv[4:]
W=844
ims=[]
for f in files:
    im=Image.open(f).convert('RGB')
    if rot: im=im.rotate(rot,expand=True)
    im=im.resize((W,int(im.height*W/im.width)))
    ImageDraw.Draw(im).rectangle([0,0,200,14],fill=(0,0,0)); ImageDraw.Draw(im).text((3,2),f.split('/')[-1],fill=(255,255,0))
    ims.append(im)
h=max(i.height for i in ims); rows=(len(ims)+cols-1)//cols
s=Image.new('RGB',(W*cols,h*rows),(255,0,255))
for n,i in enumerate(ims): s.paste(i,((n%cols)*W,(n//cols)*h))
s.save(out)
