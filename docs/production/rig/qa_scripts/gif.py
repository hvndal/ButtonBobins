import sys
from PIL import Image, ImageDraw
g=Image.open(sys.argv[1]); out=sys.argv[2]; idx=[int(i) for i in sys.argv[3].split(',')]; box=tuple(int(v) for v in sys.argv[4].split(',')); s=float(sys.argv[5]); cols=int(sys.argv[6])
w=int((box[2]-box[0])*s); h=int((box[3]-box[1])*s); rows=(len(idx)+cols-1)//cols
S=Image.new('RGB',(cols*w,rows*h)); d=ImageDraw.Draw(S)
for k,i in enumerate(idx):
    g.seek(i); f=g.convert('RGB').crop(box).resize((w,h),Image.LANCZOS)
    S.paste(f,((k%cols)*w,(k//cols)*h)); d.text(((k%cols)*w+3,(k//cols)*h+3),str(i),fill=(255,255,0))
S.save(out)
