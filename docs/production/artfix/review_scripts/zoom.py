import sys
from PIL import Image
S='staging/'
def crop(p,box,scale):
    im=Image.open(p).convert('RGBA')
    if box: im=im.crop(box)
    bg=Image.new('RGBA',im.size,(28,40,60,255)); bg.alpha_composite(im)
    return bg.resize((int(im.size[0]*scale),int(im.size[1]*scale)),Image.NEAREST if scale>2 else Image.LANCZOS).convert('RGB')
items=[
 crop(S+'group1/baked/set_shaker_asleep.png',None,1.3),
 crop(S+'group1/fx/shot_pepper.png',None,6),
 crop(S+'group1/preview.png',(640,480,800,660),3),
 crop(S+'group0/preview.png',(250,640,1110,780),1.9),
 crop(S+'group0/counter_strip.png',None,1.6),
 crop(S+'group0/drawer/drawer_6.png',None,0.8),
 crop(S+'group0/wall_farshelf.png',None,1.2),
 crop(S+'group2/panel_9.png',None,1.5),
 crop(S+'group2/title_screen_nosub.png',(500,300,1450,520),0.9),
 crop(S+'group0/wall/wall_05.png',None,0.7),
 crop(S+'group0/wall/wall_10.png',None,0.7),
]
W=1700;x=y=rowh=0;sheet=Image.new('RGB',(W,2600),(90,90,90))
for im in items:
    if x+im.size[0]>W: x=0;y+=rowh+8;rowh=0
    sheet.paste(im,(x,y));x+=im.size[0]+8;rowh=max(rowh,im.size[1])
sheet.crop((0,0,W,y+rowh)).save('review_out/zoom.png');print(y+rowh)
