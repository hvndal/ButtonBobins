from mitt import *
def websrc():
    im=Image.open(NEW%'web').convert('RGBA').crop((350,10,970,680)); a=np.array(im).astype(np.float32); c=a[...,:3]
    l=(c@np.float32([.3,.59,.11])); K=[0,60,110,165,205,235,255]
    a[...,:3]=np.stack([np.interp(l,K,v) for v in ([58,78,122,186,226,242,250],[50,70,114,178,218,234,244],[42,60,104,162,200,216,230])],-1)
    return Image.fromarray(a.round().astype('uint8'))
# pose: point where the web's knot strand ties on, angle, x scale, y scale (canvas px)
def web(body,knot,ang,sx,sy,flip=True,src=(440,110),face=None,reach=330):
    w=websrc(); x0,y0=src
    if flip: w=w.transpose(Image.FLIP_LEFT_RIGHT); x0=w.width-x0
    t=math.radians(ang); c,s=math.cos(t),math.sin(t)
    M=(c/sx,s/sx,x0-(c*knot[0]+s*knot[1])/sx,-s/sy,c/sy,y0-(-s*knot[0]+c*knot[1])/sy)
    o=w.convert('RGBa').transform(SIZE,Image.AFFINE,M,resample=Image.BICUBIC).convert('RGBA')
    # strands stop where the cloth ends: clip to the body, grown 3 px so they wrap over the ink
    m=body.getchannel('A').point(lambda v:255 if v>100 else 0).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1))
    yy,xx=np.mgrid[:SIZE[1],:SIZE[0]]; keep=np.clip((reach-np.hypot(xx-knot[0],yy-knot[1]))/12,0,1)
    if face:      # no strands across eyes or mouth
        cx,cy,rx,ry=face; keep=keep*np.clip((np.hypot((xx-cx)/rx,(yy-cy)/ry)-1)*12,0,1)
    a=np.array(o); a[...,3]=(a[...,3]*(np.array(m)/255.)*keep).astype('uint8'); return Image.fromarray(a)
