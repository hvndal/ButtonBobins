import sys,os
from PIL import Image,ImageDraw
out,cols,cw,ch=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); fs=sys.argv[5:]
rows=(len(fs)+cols-1)//cols
c=Image.new('RGB',(cols*cw,rows*ch),(110,110,125)); d=ImageDraw.Draw(c)
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGBA'); bb=im.getchannel('A').getbbox()
    if bb: im=im.crop(bb)
    im.thumbnail((cw,ch-14))
    x,y=(i%cols)*cw,(i//cols)*ch
    c.paste(im,(x+(cw-im.width)//2,y+(ch-14-im.height)//2),im); d.text((x+3,y+ch-12),os.path.basename(f)[-45:],fill=(255,255,255))
c.save(out)
