from lit import *
from PIL import ImageFont
FT=lambda n:ImageFont.load_default(n)
SH=SP+'shots.TviV/'
def today(n): return Image.open(SH+n).convert('RGB').transpose(Image.ROTATE_90)
def cap(im,t,sz=26):
    o=Image.new('RGB',(im.width,im.height+sz+14),(11,13,26)); o.paste(im,(0,sz+14)); ImageDraw.Draw(o).text((8,5),t,font=FT(sz),fill=(239,227,200)); return o
def stack(ims,gap=10):
    o=Image.new('RGB',(max(i.width for i in ims),sum(i.height for i in ims)+gap*(len(ims)-1)),(11,13,26)); y=0
    for i in ims: o.paste(i,(0,y)); y+=i.height+gap
    return o
def side(ims,gap=10):
    o=Image.new('RGB',(sum(i.width for i in ims)+gap*(len(ims)-1),max(i.height for i in ims)),(11,13,26)); x=0
    for i in ims: o.paste(i,(x,0)); x+=i.width+gap
    return o
def im(f): return Image.fromarray((np.clip(f.c,0,1)*255+.5).astype(np.uint8))
