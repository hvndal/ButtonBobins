import sys,os,json,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
R='/tmp/claude-0/s/310881475680/scratchpad/rig'; G='/tmp/claude-0/s/310881475680/scratchpad/grokqa'
OLD=G+'/src/Art/Grok/batch3/sack_%s.png'; NEW=R+'/sackui_src/Art/Grok/batch9/sack_%s.png'
SIZE=(1116,1164); ANC=(558,1144)
KO={'idle_1':(1.0,529),'idle_2':(1.06,528),'windup':(1.08,460),'slam':(1.10,691),'hurt':(1.08,507),'slump':(1.04,504),'freed':(1.01,532)}
# new frames: scale by rope knot, body width and patch; x = centre of the two shoes
KN={'burp_1':(1.03,535),'burp_2':(1.03,555),'ripped_1':(1.045,518),'ripped_2':(1.045,520),'ripped_hurt':(0.97,522),'sneeze_1':(1.06,521),'sneeze_2':(0.98,576)}
def place(im,k,ax,gy=1180):
    r=im.convert('RGBa').resize((round(im.width*k),round(im.height*k)),Image.LANCZOS).convert('RGBA')
    o=Image.new('RGBA',SIZE); t=Image.new('RGBA',SIZE); t.paste(r,(round(ANC[0]-ax*k),round(ANC[1]-gy*k))); return t
def lut(x,pts):
    p,q=zip(*pts); return np.interp(x,p,q)
def match(im):
    a=np.array(im).astype(np.float32); r,g,b=a[...,0],a[...,1],a[...,2]
    blue=(np.clip((b-r)/25,0,1))[...,None]
    o=np.stack([lut(r,[(0,0),(26,13),(54,48),(130,121),(197,193),(239,237),(255,255)]),
                lut(g,[(0,0),(6,8),(77,73),(163,166),(203,208),(240,240),(255,255)]),
                lut(b,[(0,0),(3,2),(30,29),(106,110),(140,149),(215,213),(255,255)])],-1)
    p=np.stack([r,g-1,b-5],-1).clip(0,255)
    a[...,:3]=o*(1-blue)+p*blue
    return Image.fromarray(a.round().astype('uint8'))
def drain(im,t=1.0):
    # qa.md 3.1: saturation 0.55, 25% toward #8b8f96, brightness 0.85 ; t=0.5 is the half grade
    a=np.array(im).astype(np.float32); c=a[...,:3]; l=(c@np.float32([.299,.587,.114]))[...,None]
    d=l+(c-l)*.55; d=d*.75+np.float32([0x8b,0x8f,0x96])*.25; d=d*.85
    a[...,:3]=(c+(d-c)*t).clip(0,255); return Image.fromarray(a.round().astype('uint8'))
def old(n): k,ax=KO[n]; return place(Image.open(OLD%n).convert('RGBA'),k,ax)
def new(n):
    im=Image.open(NEW%n).convert('RGBA')
    if n=='sneeze_2': im=im.transpose(Image.FLIP_LEFT_RIGHT)
    k,ax=KN[n]; return place(match(im),k,ax)
def sheet(items,out,cols,s=.5,bg='#9fb7a8',flip=False):
    w,h=int(SIZE[0]*s),int(SIZE[1]*s); c=Image.new('RGBA',(w*cols,(h+16)*-(-len(items)//cols)),bg); d=ImageDraw.Draw(c)
    for i,(n,im) in enumerate(items):
        x,y=(i%cols)*w,(i//cols)*(h+16); c.alpha_composite(im.resize((w,h),Image.LANCZOS),(x,y+16)); d.text((x+4,y+2),n,fill='black'); 
        d.line([(x,y+16+ANC[1]*s),(x+w,y+16+ANC[1]*s)],fill=(255,0,0,255))
    c.convert('RGB').save(out)
