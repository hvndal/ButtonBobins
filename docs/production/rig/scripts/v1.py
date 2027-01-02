import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/rig/scripts')
from look import *
G=R+'src/Art/Grok/'
it=[(os.path.basename(f)[:-4],Image.open(f).crop((40,90,330,360))) for f in sorted(glob.glob(G+'batch8/*.png'))]
def grid(im):
    im=im.resize((im.width*2,im.height*2),Image.LANCZOS);d=ImageDraw.Draw(im)
    for v in range(0,im.width,40):d.line((v,0,v,im.height),fill=(0,0,0,70) if v%200 else (255,0,0,160));
    for v in range(0,im.height,40):d.line((0,v,im.width,v),fill=(0,0,0,70) if v%200 else (255,0,0,160))
    return im
sheet([(n,i) for n,i in it],5,(292,286),R+'work/bob.png')
it=[(os.path.basename(f)[:-4],Image.open(f).crop((80,120,440,490))) for f in sorted(glob.glob(G+'batch7/*.png'))]
sheet(it,5,(362,386),R+'work/but.png')
