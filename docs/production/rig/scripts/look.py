import sys,glob,os
from PIL import Image,ImageDraw
R='/tmp/claude-0/s/310881475680/scratchpad/rig/'
def sheet(items,cols,cell,out,bg=(60,92,100),scale=1,bottom=False):
    rows=-(-len(items)//cols);W=Image.new('RGB',(cols*cell[0],rows*cell[1]),bg);d=ImageDraw.Draw(W)
    for n,(name,im) in enumerate(items):
        im=im.convert('RGBA');im=im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS)
        x,y=n%cols*cell[0],n//cols*cell[1]
        W.paste(im,(x,y+14),im);d.text((x+3,y+1),name,fill=(255,255,0))
    W.save(out)
