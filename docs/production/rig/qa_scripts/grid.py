import sys,json
from PIL import Image, ImageDraw
base,A,out=sys.argv[1:4]
SA=json.load(open('/home/user/ButtonBobins/ButtonBobbin/Resources/Shared/art.json')); J=json.load(open(base+'/staging/rig.json'))['art']
Z=2; PX=300/1.35*Z
pairs=[('rider_run_1','button4_run_1'),('rider_run_2','button4_run_2'),('rider_idle_1','button4_idle_1')]
C=Image.new('RGBA',(int(len(pairs)*2*1.7*PX),int(1.5*PX)),(38,62,72,255)); d=ImageDraw.Draw(C)
gy=C.height-10
for i,(s,n) in enumerate(pairs):
    for j,(a,p) in enumerate([(SA[s],A+'/'+s+'.webp'),(J[n],base+'/staging/'+J[n]['file'])]):
        im=Image.open(p).convert('RGBA'); k=300/a['ref']*Z; im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
        ox=int((i*2+j)*1.7*PX+0.85*PX)
        C.alpha_composite(im,(round(ox-a['ax']*k),round(gy-(a['h']+a['ay'])*k)))
        for t in range(-8,9):
            x=ox+t*0.1*PX; d.line([(x,0),(x,C.height)],fill=(255,255,255,70 if t%5 else 160))
for t in range(0,15):
    y=gy-t*0.1*PX; d.line([(0,y),(C.width,y)],fill=(255,255,255,70 if t%5 else 160))
C.convert('RGB').save(out)
