import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; files=sys.argv[2:]
cols=3; W,H=640,420
s=Image.new('RGB',(cols*W,((len(files)+cols-1)//cols)*H),(255,0,255))
d=ImageDraw.Draw(s)
for i,f in enumerate(files):
    im=Image.open(f).convert('RGBA'); im.thumbnail((W,H-14))
    x,y=(i%cols)*W,(i//cols)*H
    s.paste(im,(x,y+14),im); d.rectangle([x,y,x+W,y+13],fill=(0,0,0)); d.text((x+3,y+2),f.split('/')[-1]+' '+str(Image.open(f).size),fill=(255,255,255))
s.save(out)
