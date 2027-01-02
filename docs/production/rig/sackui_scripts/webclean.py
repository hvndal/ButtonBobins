"""Run after build.py: drops strands that hang in the air, cut off from the web."""
import sys,glob;sys.path.append("/root/.local/lib/python3.13/site-packages")
import numpy as np
from PIL import Image
from scipy import ndimage as nd
for f in sorted(glob.glob(sys.argv[1]+'/web/web_*.png')):
    if 'loose' in f:continue
    a=np.array(Image.open(f).convert('RGBA'));lb,n=nd.label(nd.binary_dilation(a[...,3]>24,iterations=2));ar=nd.sum(a[...,3]>24,lb,range(1,n+1))
    k=np.isin(lb,[i+1 for i in range(n) if ar[i]>max(ar)*.12]);d=sum(1 for v in ar if v<=max(ar)*.12);a[~k]=0;Image.fromarray(a).save(f,optimize=True);print(f.split('/')[-1],'pieces',n,'dropped',d,[int(v) for v in sorted(ar)[-4:]])
