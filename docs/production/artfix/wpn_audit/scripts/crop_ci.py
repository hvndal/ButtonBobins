import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB')
if im.height>im.width: im=im.rotate(90,expand=True)
w,h=im.size
x=im.crop((int(.33*w),int(.62*h),int(.47*w),int(.86*h))); x=x.resize((x.width*800//x.width,x.height*800//x.width)); x.save(sys.argv[2])
