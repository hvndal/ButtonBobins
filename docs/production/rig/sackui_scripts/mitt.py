from sack import *
OFF=ANC[1]-1079      # coords below are in the earlier staged canvas (anchor y 1079)
# donor: source frame, polygon around the hand (top edge follows the cuff rim), cuff corners L,R
D={
 'A':('burp_1',[(200,720),(262,706),(276,702),(279,695),(286,689),(298,685.5),(312,685),(322,687),(332,692),(343,699),(350,706),(356,716),(357,724),(364,740),(364,850),(300,870),(200,870)],(277,708),(350,733)),
 'C':('burp_2',[(225,850),(250,815),(253,808),(255,797),(261,790),(270,785.5),(282,783),(296,783.5),(309,786.5),(319,792),(326,799),(329,810),(331,818),(341,836),(348,856),(355,882),(357,925),(310,970),(225,970)],(258,815),(325,821)),
 'D':('burp_2',[(763,893),(767,878),(772,863),(778,849),(785,836),(792,821),(789,808),(793,799),(800,791.5),(810,787),(824,784),(838,784),(850,787),(860,792),(867,801),(868,812),(866,818),(895,880),(890,975),(780,975),(762,920)],(796,820),(863,818)),
 'E':('ripped_1',[(170,830),(225,794),(231,788),(233,779),(239,772),(248,768),(258,767),(270,769.5),(282,775),(293,783),(300,793),(302,803),(298,812),(312,840),(312,905),(280,945),(170,945)],(233,791),(293,811)),
}
def donor(k):
    f,poly,l,r=D[k]; im=match(Image.open(NEW%f).convert('RGBA'))
    m=Image.new('L',(im.width*4,im.height*4),0); ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in poly],fill=255); m=m.resize(im.size,Image.LANCZOS)
    a=np.array(im); a[...,3]=(a[...,3]*(np.array(m)/255.)).astype('uint8'); return Image.fromarray(a),l,r
def mitten(k,L,Rr,s,flip=False,rot=0,shift=(0,0)):
    im,l,r=donor(k)
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT); l,r=(im.width-r[0],r[1]),(im.width-l[0],l[1])
    c0=((l[0]+r[0])/2,(l[1]+r[1])/2); c1=((L[0]+Rr[0])/2+shift[0],(L[1]+Rr[1])/2+OFF+shift[1])
    th=math.atan2(Rr[1]-L[1],Rr[0]-L[0])-math.atan2(r[1]-l[1],r[0]-l[0])+math.radians(rot)
    c,sn=math.cos(th)/s,math.sin(th)/s
    # inverse map out->src
    M=(c,sn,c0[0]-c*c1[0]-sn*c1[1],-sn,c,c0[1]+sn*c1[0]-c*c1[1])
    return im.convert('RGBa').transform(SIZE,Image.AFFINE,M,resample=Image.BICUBIC).convert('RGBA')
def pmask(poly,blur=0):
    m=Image.new('L',(SIZE[0]*2,SIZE[1]*2),0); ImageDraw.Draw(m).polygon([(x*2,(y+OFF)*2) for x,y in poly],fill=255); m=m.resize(SIZE,Image.LANCZOS)
    return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m
def erase(im,poly):
    a=np.array(im); a[...,3]=(a[...,3]*(1-np.array(pmask(poly))/255.)).astype('uint8'); return Image.fromarray(a)
def clone(im,poly,off,blur=2):
    src=Image.new('RGBA',SIZE); src.paste(im,(-off[0],-off[1])); return Image.composite(src,im,pmask(poly,blur))
def over(a,b): return Image.alpha_composite(a,b)
IDLE_L=[(345,650),(358,643),(357.5,660),(356,680),(356,700),(357,720),(360,740),(364,760),(368,775),(373,786),(376,800),(300,800),(300,690),(326,680),(336,662)]
def idle(n,dx,dy):
    im=old(n); T=lambda p:[(x+dx,y+dy) for x,y in p]
    le=IDLE_L if n=='idle_1' else [(345,677),(357,670),(356.5,690),(356,720),(357,740),(360,760),(364,780),(369,800),(373,813),(376,825),(300,825),(300,710),(325,705),(336,688)]
    im=erase(im,le)
    ldy=0 if n=='idle_1' else 27
    back=mitten('C',(331,660+ldy),(399,676+ldy),.98)
    # right hip fist
    im=clone(im,T([(692,735),(694,712),(708,690),(728,674),(746,668),(752,735)]),(50,-95),1.5)
    im=clone(im,T([(738,725),(740,660),(752,646),(770,643),(790,650),(783,660),(790,725)]),(3,-80),1.5)
    im=clone(im,T([(806,680),(823,688),(825,732),(839,745),(839,788),(816,806),(800,806),(800,690)]),(-18 if n=="idle_1" else -27,-310),1.5)
    return over(over(back,im),mitten('A',T([(748,697)])[0],T([(812,718)])[0],1.08))
def slump():
    im=old('slump')
    im=erase(im,[(377.5,715),(378,740),(381,760),(385,780),(392,800),(402,820),(406,835),(405.5,860),(408,874),(340,890),(330,715)])
    back=mitten('C',(352,760),(420,764),1.0)
    im=clone(im,[(700,728),(731,728),(731,770),(700,790)],(0,-62)); im=clone(im,[(769,728),(795,735),(795,790),(769,760)],(34,0))
    im=clone(im,[(785,800),(824,808),(828,865),(800,885),(780,895),(780,810)],(12,-92))
    return over(over(back,im),mitten('C',(715,766),(783,766),1.06,rot=5))
def windup():
    im=old('windup')
    im=erase(im,[(310,100),(462,100),(462,246),(425,258),(384,262),(340,275),(310,270)]); im=erase(im,[(860,130),(1020,130),(1000,320),(942,312),(910,305),(899,313),(860,313)])
    return over(over(im,mitten('D',(433,228),(352,238),1.06)),mitten('C',(980,287),(895,275),1.1,shift=(1,6)))
def slam():
    im=old('slam')
    im=erase(im,[(0,800),(96,812),(128,818),(152,842),(165,870),(163,900),(160,1045),(0,1045)]); 
    im=erase(im,[(150,900),(228,885),(230,860),(262,852),(282,858),(298,871),(316,888),(338,905),(334,932),(322,940),(303,960),(302,1046),(150,1046)])
    im=over(im,mitten('E',(80,845),(152,880),1.22,shift=(4,-5))); return over(im,mitten('A',(233,882),(308,925),1.14,shift=(5,-5)))
def hurt():
    im=old('hurt')
    im=erase(im,[(240,490),(330,480),(345,474),(370,476),(392,492),(402,515),(414,556),(412,585),(402,606),(398,620),(240,620)])
    im=clone(im,[(815,690),(880,690),(872,770),(815,770)],(-20,75)); im=clone(im,[(800,628),(873,628),(874,695),(800,695)],(0,-62))
    im=erase(im,[(885,724),(890,640),(920,632),(950,645),(962,670),(985,720),(985,765),(900,800),(876,790),(872,770)])
    return over(over(im,mitten('A',(328,490),(388,522),1.0)),mitten('D',(887,643),(947,676),1.0))
def freed():
    im=old('freed')
    im=erase(im,[(220,640),(300,650),(312,644),(335,648),(355,662),(364,690),(362,760),(290,830),(220,830)])
    im=erase(im,[(846,650),(880,640),(960,660),(960,840),(846,840),(834,790)])
    return over(over(im,mitten('D',(303,662),(354,698),1.0)),mitten('C',(807,682),(882,655),1.06))
OLDM={'idle_1':lambda:idle('idle_1',0,0),'idle_2':lambda:idle('idle_2',5,25),'hurt':hurt,'slump':slump,'windup':windup,'slam':slam,'freed':freed}
