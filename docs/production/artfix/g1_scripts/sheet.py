import sys
from PIL import Image,ImageDraw
out=sys.argv[1]; files=sys.argv[2:]
W=640
rows=[]
for f in files:
    im=Image.open(f).convert('RGBA')
    s=W/im.width
    im=im.resize((W,int(im.height*s)))
    bg=Image.new('RGBA',(W,im.height+18),(40,60,78,255))
    bg.alpha_composite(im,(0,18))
    d=ImageDraw.Draw(bg); d.text((4,3),f.split('/')[-1].replace('_transparent.png',''),fill=(255,230,180))
    d.rectangle([0,0,W-1,bg.height-1],outline=(200,120,60))
    rows.append(bg)
cols=3
rh=max(r.height for r in rows); n=(len(rows)+cols-1)//cols
S=Image.new('RGBA',(W*cols,rh*n),(20,20,20,255))
for i,r in enumerate(rows): S.alpha_composite(r,((i%cols)*W,(i//cols)*rh))
S.save(out)
