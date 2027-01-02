import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; cell=int(sys.argv[2]); cols=int(sys.argv[3]); files=sys.argv[4:]
rows=(len(files)+cols-1)//cols
S=Image.new('RGB',(cols*cell,rows*cell),(38,62,72))
d=ImageDraw.Draw(S)
for i,f in enumerate(files):
    im=Image.open(f).convert('RGBA'); 
    bb=im.getbbox(); 
    if bb: im=im.crop(bb)
    im.thumbnail((cell-8,cell-22),Image.LANCZOS)
    x=(i%cols)*cell+(cell-im.width)//2; y=(i//cols)*cell+18
    S.paste(im,(x,y),im)
    d.text(((i%cols)*cell+3,(i//cols)*cell+3),f.split('/')[-1][:-4]+' %dx%d'%Image.open(f).size,fill=(255,255,120))
S.save(out)
