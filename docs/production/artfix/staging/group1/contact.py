import sys,os,glob,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from PIL import ImageDraw
base="/tmp/claude-0/s/310881475680/scratchpad/artfix/"; O=base+'staging/group1/'
names=[m['name'] for m in json.load(open(O+'manifest.json'))['assets']]
for bi,bg in enumerate(((30,52,66),(228,212,176))):
    S=Image.new('RGBA',(8*200,((len(names)+7)//8)*200),bg+(255,)); d=ImageDraw.Draw(S)
    for i,n in enumerate(names):
        im=Image.open(O+n).convert('RGBA'); k=min(1.0,180/max(im.size)) if max(im.size)>180 else min(3,180/max(im.size))
        im=im.resize((max(1,int(im.width*k)),max(1,int(im.height*k))),Image.LANCZOS); x,y=(i%8)*200,(i//8)*200
        S.alpha_composite(im,(x+10,y+16)); d.text((x+3,y+3),n,fill=(255,120,60) if bi==0 else (60,30,10))
    S.convert('RGB').save(base+f'g1_work/contact_{bi}.png')
# audit: share of opaque pixels that are near white / neutral grey / coral
print('name white% grey% coral%')
for n in names:
    a=np.array(Image.open(O+n).convert('RGBA')); m=a[:,:,3]>200
    if not m.any(): continue
    rgb=a[:,:,:3][m].astype(int); mx=rgb.max(1); mn=rgb.min(1)
    white=(mn>248).mean()*100; grey=((mx-mn<14)&(mx>60)&(mx<232)).mean()*100
    h,s,v=[np.array(c)[m].astype(int) for c in Image.fromarray(a).convert('RGB').convert('HSV').split()]
    coral=(((h<13)|(h>242))&(s>90)&(v>150)).mean()*100
    if white>.5 or grey>3 or coral>2: print(n, round(white,1), round(grey,1), round(coral,1))
