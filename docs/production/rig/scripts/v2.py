import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/rig/scripts')
from look import *
G=R+'src/Art/Grok/';A=R+'repo/ButtonBobbin/Resources/Shared/art/'
def z(p,box,s):
    im=Image.open(p).convert('RGBA').crop(box);im=im.resize((im.width*s,im.height*s),Image.LANCZOS);d=ImageDraw.Draw(im)
    for v in range(0,im.width,20*s):d.line((v,0,v,im.height),fill=(0,0,0,90));d.text((v+1,0),str(box[0]+v//s),fill=(0,0,255))
    for v in range(0,im.height,20*s):d.line((0,v,im.width,v),fill=(0,0,0,90));d.text((0,v+1),str(box[1]+v//s),fill=(0,0,255))
    return im
sheet([('ref run1',z(A+'rider_run_1.webp',(70,0,274,230),4)),('run2',z(G+'batch7/button_run_2.png',(220,220,410,440),4)),('aimfwd',z(G+'batch8/bobbin_aim_fwd.png',(50,100,240,350),4))],3,(820,1020),R+'work/scale.png')
