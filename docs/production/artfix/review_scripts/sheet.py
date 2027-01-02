import sys, os
from PIL import Image, ImageDraw
root, out, cell = sys.argv[1], sys.argv[2], int(sys.argv[3])
skip = sys.argv[4:] 
files=[]
for d,_,fs in os.walk(root):
    for f in sorted(fs):
        if f.endswith('.png') and not f.startswith('preview') and not any(s in os.path.join(d,f) for s in skip):
            files.append(os.path.join(d,f))
files.sort()
cols=8; rows=(len(files)+cols-1)//cols
W=cols*cell; H=rows*(cell+14)
sheet=Image.new('RGB',(W,H),(40,52,70))
dr=ImageDraw.Draw(sheet)
for i,f in enumerate(files):
    im=Image.open(f).convert('RGBA'); w,h=im.size
    s=min((cell-6)/w,(cell-6)/h,2.0)
    im2=im.resize((max(1,int(w*s)),max(1,int(h*s))),Image.LANCZOS)
    x=(i%cols)*cell; y=(i//cols)*(cell+14)
    bg=(40,52,70) if (i+i//cols)%2 else (225,210,180)
    dr.rectangle([x,y,x+cell-1,y+cell-1],fill=bg)
    sheet.paste(im2,(x+(cell-im2.size[0])//2,y+(cell-im2.size[1])//2),im2)
    dr.text((x+2,y+cell),os.path.relpath(f,root)[-30:]+' %dx%d'%(w,h),fill=(255,255,255))
sheet.save(out); print(len(files),sheet.size)
