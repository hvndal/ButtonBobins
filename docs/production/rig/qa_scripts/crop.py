import sys
from PIL import Image
src,out,x,y,w,h,s=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:8])
im=Image.open(src).convert('RGB').crop((int(x),int(y),int(x+w),int(y+h)))
im=im.resize((int(w*s),int(h*s)),Image.LANCZOS); im.save(out)
