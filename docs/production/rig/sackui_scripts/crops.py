# crops.py out scale cols  file:x0,y0,x1,y1 ...   with 50px coordinate ticks
import sys
from PIL import Image,ImageDraw
T=1000
out,s,cols=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); it=[]
for a in sys.argv[4:]:
    f,b=a.rsplit(':',1); b=tuple(map(int,b.split(',')))
    im=Image.open(f).convert('RGBA').crop(b); im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS)
    bg=Image.new('RGBA',im.size,'#8fb0c0'); bg.alpha_composite(im); d=ImageDraw.Draw(bg)
    for x in range((b[0]+T-1)//T*T,b[2],T): d.line([((x-b[0])*s,0),((x-b[0])*s,bg.height)],fill=(255,0,0,90) if x%100 else (255,0,0,255)); d.text(((x-b[0])*s+2,0),str(x),fill='red')
    for y in range((b[1]+T-1)//T*T,b[3],T): d.line([(0,(y-b[1])*s),(bg.width,(y-b[1])*s)],fill='red'); d.text((2,(y-b[1])*s),str(y),fill='red')
    d.text((40,14),f.split('/')[-1],fill='blue'); it.append(bg)
w=max(i.width for i in it)+4; h=max(i.height for i in it)+4; c=Image.new('RGB',(w*cols,h*-(-len(it)//cols)),'white')
for k,i in enumerate(it): c.paste(i.convert('RGB'),((k%cols)*w,(k//cols)*h))
c.save(out); print(c.size)
