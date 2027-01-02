"""Ol' Crackle, overheated poses: code clean-up of crackle_hot_1, crackle_hot_2, crackle_roar. Run: python3 clean.py"""
from core import *
from scipy.interpolate import splprep,splev
Z=8
def spl(p,closed=False,n=160):
    p=np.float32(p); 
    if closed: p=np.vstack([p,p[:1]])
    t,_=splprep(p.T,s=0,per=closed,k=3 if len(p)>3 else 1); return np.array(splev(np.linspace(0,1,n),t)).T.astype('float32')
def poly(shape,pts,k=1):
    """antialiased polygon matte at scale k"""
    q=4; m=np.zeros((shape[0]*k*q//1,shape[1]*k*q),'uint8'); cv2.fillPoly(m,[np.round((np.float32(pts)+.5)*k*q).astype('int32')],255)
    return cv2.resize(m,(shape[1]*k,shape[0]*k),interpolation=cv2.INTER_AREA).astype('float32')/255
def stroke(shape,pts,w0,w1=None,k=1,wm=None):
    """tapered inked stroke: width w0 at the start, wm in the middle, w1 at the end"""
    w1=w0 if w1 is None else w1; wm=(w0+w1)/2 if wm is None else wm
    p=spl(pts,n=90) if len(pts)>2 else np.linspace(pts[0],pts[1],90).astype('float32')
    d=np.gradient(p,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]+1e-6; nrm=np.c_[-d[:,1],d[:,0]]
    t=np.linspace(0,1,90); e=w0+(w1-w0)*t; w=(e+(wm-(w0+w1)/2)*np.sin(np.pi*t))[:,None]/2
    return poly(shape,np.vstack([p+nrm*w,(p-nrm*w)[::-1]]),k)
def over(x,m,v): return x*(1-m)+v*m
def region(R,seeds,thr=105,grow=3):
    _,lab=cv2.connectedComponents((R>=thr).astype('uint8'),connectivity=4); m=np.zeros(R.shape,'uint8')
    for x,y in seeds:
        w=lab[y-3:y+4,x-3:x+4]; w=w[w>0]; m|=(lab==np.bincount(w).argmax()).astype('uint8')
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,disk(4)); return cv2.dilate(m,disk(grow))
M={'hot_2':np.float32([[1,0,0],[0,1,0]]),
   'hot_1':np.float32([[1,0,-10],[0,1,-149]]),   # refined below
   'roar':np.float32([[1,0,22],[0,1,52]])}
def fit(src,dst): s_=np.c_[np.float32(src),np.ones(len(src))]; return np.linalg.lstsq(s_,np.float32(dst),rcond=None)[0].T.astype('float32')
# the same drawn points (corners, rivets, eyes) in the three poses
LM={'hot_2':[(97,306),(370,302),(115,573),(370,588),(405,603),(530,548),(98,662),(400,660),(452,340),(480,458),(500,535),(515,310)],
    'hot_1':[(97,152),(362,152),(112,428),(359,441),(395,458),(527,400),(98,492),(390,510),(443,184),(475,307),(500,386),(508,160)],
    'roar':[(112,368),(391,368),(128,628),(389,647),(425,663),(551,603),(106,690),(415,716),(471,395),(498,512),(525,592),(528,380)]}
for k in M: M[k]=fit(LM['hot_2'],LM[k])
def at(n,pts): return cv2.transform(np.float32(pts)[None],M[n])[0]
# panel interiors where every short mark is a scratch, not drawing (hot_2 coordinates)
FORE=[(140,290),(205,284),(300,286),(338,296),(262,348),(248,334),(240,336),(232,344),(214,344),(206,348),(192,332),(184,346),(150,308)]
CLEAN=[FORE,[(104,470),(128,470),(152,545),(205,524),(245,524),(300,562),(335,572),(355,552),(358,505),(374,500),(378,570),(352,572),(345,604),(230,604),(130,592),(130,560),(103,556)],
       [(99,325),(112,335),(110,400),(122,440),(145,458),(128,500),(103,545)],
       [(338,458),(358,425),(361,350),(366,335),(374,420),(377,540),(358,545),(345,520)],
       [(412,330),(420,302),(440,290),(472,292),(486,320),(494,420),(497,450),(474,450),(470,350),(458,330),(445,335),(441,360),(448,452),(434,480),(438,510),(455,560),(455,578),(416,592),(414,500)],
       [(134,611),(345,626),(345,648),(138,640)],[(412,614),(470,592),(475,622),(412,648)],[(95,598),(116,604),(116,632),(97,622)],[(362,622),(394,618),(394,650),(362,652)],
       [(445,478),(476,487),(476,505),(446,498)],[(486,487),(517,476),(517,500),(486,506)]]
COOL=[[(86,583),(98,597),(230,610.5),(352,612),(404,603),(470,581),(478,578),(506,566),(532,545),(560,560),(560,760),(0,760),(0,583)],
      [(450,520),(486,512),(522,622),(480,628)],[(434,466),(452,457),(480,453),(523,460),(526,508),(482,518),(440,506)],[(40,340),(86,340),(87,420),(40,420)],[(40,505),(91,505),(93,590),(40,600)]]
P={}
P['hot_2']=dict(outline=[(88,321),(100,294),(120,270),(140,254),(160,243),(180,234.5),(210,226),(240,220),(270,216.5),(300,215.5),(330,216.5),(360,220),(390,226.5),(420,238),(450,254),(470,270),(490,292),(503,321)],
  edge=[(97,306),(115,290),(140,281),(170,277),(205,275.5),(240,275.5),(280,277),(315,282),(345,290)],
  shoulder=[(374,304),(384,290),(400,278),(425,268),(446,265),(466,268)],cut=335,
  rear=[(186,243),(200,234),(240,228),(290,226),(340,228),(380,235),(404,243),(408,250),(394,251),(370,246),(340,239),(290,236),(240,237.5),(205,243)],
  front=[(155,264),(172,256),(190,251),(230,248),(280,247),(330,249),(355,252),(380,256),(392,261),(380,270),(367,273),(340,270),(300,263.5),(250,260),(200,260.5),(175,263)],
  rim=[(390,261.5),(372,251.5),(340,243),(290,240.5),(240,242),(205,247)],
  seeds=dict(eye=[(303,395)],teeth=[(186,485),(211,477),(243,481),(279,498)],glove=[(69,557+45),(66,604),(56,648),(517,678),(510,625)]),
  eyepoly=[(133,352),(147,340),(165,360),(185,377),(194,381),(195,400),(186,426),(165,432),(145,421),(134,396),(131,370)],
  jets=[([(118,128),(150,188),(194,257)],[(168,112),(193,186),(221,254.5)]),([(392,116),(367,190),(345,259)],[(430,132),(398,200),(366,265)])],
  tails=[([(74,215),(122,268)],[(92,210),(123,266)]),([(486,204),(458,260)],[(503,214),(459.5,262)])],
  base=[], steamcut=[[(98,222),(140,256),(140,300),(104,268),(90,240)],[(100,171),(190,171),(200,150),(225,140),(222,300),(128,300),(125,200)],[(455,300),(455,240),(478,229),(484,236),(490,300)],[(330,146),(362,146),(380,168),(428,170),(446,230),(440,300),(330,300)]],
  sparks=[((203,138),(215,166),7),((118,187),(136,207),7),((287,160),(283,205),8.5),((330,140),(322,168),7),((449,186),(426,217),8)],
  gaps=[[(76,592),(80,565),(92,545),(93,577),(86,590)],[(469,636),(478,632),(477,650),(470,650)]])
P['roar']=dict(outline=[(106,378),(120,346),(140,322),(165,304),(190,292),(215,284),(245,277),(270,273.5),(300,272.5),(330,273.5),(360,275.5),(390,279.5),(420,287),(450,298),(480,314),(500,333),(514,355),(525,385)],
  edge=[(108,374),(121,356),(140,346),(165,340.5),(200,337),(240,334.5),(270,333.5),(300,335),(330,339.5),(355,346),(375,355),(391,368)],
  shoulder=[(393,361),(402,345),(420,332),(445,325),(468,322),(484,324)],cut=398,
  rear=[(186,311),(212,295),(250,287.5),(290,285),(330,286),(380,291),(420,300),(443,311),(438,317),(420,313),(380,303),(330,295),(290,294),(250,297),(215,304)],
  front=[(168,328),(184,321),(210,312),(250,306),(290,303.5),(330,304.5),(380,310),(408,315),(421,320),(402,331),(385,332),(360,326),(330,320.5),(300,318),(260,318.5),(230,321),(190,327)],
  rim=[(418,320.5),(380,306),(330,299.5),(290,298),(250,301),(212,308)],
  seeds=dict(eye=[(171,437),(313,440),(200,437),(287,437)],teeth=[(200,520),(224,513),(259,514),(291,526),(312,538),(207,617),(316,634)],tongue=[(280,605)],glove=[(84,655),(73,697),(542,734),(524,680)]),
  eyepoly=None,
  jets=[([(140,165),(172,245),(210,321)],[(200,160),(222,240),(243,318)]),([(392,160),(364,245),(343,320)],[(440,180),(405,250),(378,328)])],
  tails=[([(66,293),(117,342)],[(84,282),(119,339)]),([(532,267),(464,318)],[(540,283),(466,321)])],
  base=[[(119,204,18),(143,222,20),(160,240,14)],[(224,212,18),(232,233,13)],[(357,216,18),(353,238,15)],[(454,203,18),(428,216,18),(422,236,13)],[(183,290,15),(194,306,12)],[(250,293,15),(251,309,9)],[(346,287,14),(339,304,11)],[(396,299,15),(388,316,11)]],
  steamcut=[[(80,312),(100,304),(140,300),(140,400),(84,400)],[(95,212),(232,212),(236,186),(250,180),(262,240),(262,420),(130,420),(130,300),(108,290),(108,240)],[(336,205),(425,212),(505,214),(505,262),(440,420),(330,420)],[(440,340),(440,290),(508,290),(514,304),(514,350)]],
  sparks=[((257,14),(268,80),8.5),((287,76),(290,148),9.5),((318,120),(312,172),8.5),((240,172),(250,210),7.5),((12,184),(76,236),8),((595,160),(563,190),8),((16,362),(80,374),8),((587,335),(540,351),8)],
  gaps=[[(95,645),(97,620),(108,598),(111,632),(103,643)],[(489,695),(498,689),(499,703),(491,703)]])
P['hot_1']=dict(seeds=dict(eye=[(285,245)],teeth=[(173,335),(192,331),(234,332),(268,347)],glove=[(510,538),(499,482)]),
  eyepoly=[(126,207),(135,188),(150,206),(170,223),(183,228),(184,245),(175,270),(157,280),(140,271),(129,250),(124,225)],gaps=[[(456,491),(466,486),(465,503),(458,504)]])
INK=np.float32(hexes('140c0c'))[0]
def paint(n,st,debug=False):
    p=P[n]; C,a=load(n); R=C[...,2].copy(); sh=R.shape; R=np.where(a<60,20,R)
    teal=(C[...,1]>C[...,2]+4)&(a>60)&(C[...,1]>70)
    al=a/255
    glove=region(R,p['seeds']['glove'])
    if n=='hot_1': R,al,glove=unhalo(C,a,R,glove)
    top=None
    if 'outline' in p:
        # body behind the steam: redraw the lid, its two slots and the broken outline
        o=spl(p['outline']); e=spl(p['edge']); box=np.vstack([o,[(o[-1][0],sh[0]),(o[0][0],sh[0])]])
        x0,x1=int(o[0][0]),int(o[-1][0]); X=np.arange(sh[1]); yo=np.interp(X,o[:,0],o[:,1])
        Y=np.arange(sh[0])[:,None]; ins=ss(-.6,.6,Y-(yo[None]-1.6)); lim=(X>=x0)&(X<=x1)
        ytop=max(o[0][1],o[-1][1]); al=np.where(lim[None]&(Y<ytop+2),ins*(Y<1e9),al)
        al=np.where((Y<p['cut'])&((X<x0-5)|(X>x1+5))[None],0,al); al=np.where((Y<ytop-22)&~lim[None],0,al)
        sd=spl(p['shoulder']); lid=np.vstack([o[(o[:,0]>p['edge'][0][0]+3)&(o[:,0]<sd[-1][0]+8)],sd[::-1],e[::-1]])
        R=over(R,poly(sh,lid),198)
        for k in ('rear','front'):
            R=over(R,poly(sh,spl(p[k],True)),24)
        R=over(R,stroke(sh,[(x,y+3.2) for x,y in p['front'][-1:-7:-1]],1,1,wm=2.6),245)
        R=over(R,stroke(sh,p['rim'],1,1,wm=2.2),240)
        R=over(R,stroke(sh,[(x,y-4) for x,y in p['edge']],1.5,1.5,wm=2.6),240)
        R=over(R,stroke(sh,[(x,y+4.6) for x,y in p['outline'][1:-1]],1,1,wm=3),232)
        R=over(R,stroke(sh,p['shoulder'],2.2,1.2),14); R=over(R,stroke(sh,p['edge'],2.6),12); R=over(R,stroke(sh,p['outline'],4.4),12)
    for g in p['gaps']: al=al*(1-poly(sh,g))
    return n,C,a,R,al,teal,glove
def unhalo(C,a,R,glove):
    """hot_1: drop the baked red fog. The left arm and glove, whose ink the fog ate, come from the same drawing in hot_2"""
    sh=R.shape; C2,a2=load('hot_2'); R2=C2[...,2]
    bar=(R<100)|(a<128)
    _,lab,st,ce=cv2.connectedComponentsWithStats((~bar).astype('uint8'),connectivity=4)
    hal=np.zeros(sh,bool)
    for x,y in [(300,40),(136,31),(97,519),(110,508),(118,515),(70,530),(185,519)]:
        w=lab[max(y-6,0):y+7,x-6:x+7]; w=w[w>0]
        if len(w): hal|=lab==np.bincount(w).argmax()
    fog=hal|(a<128); low=np.arange(sh[0])[:,None]>505
    fog|=low&(a<250)&(R>70)
    near=cv2.dilate(fog.astype('uint8'),disk(3))>0
    al=np.where(near,1-ss(70,125,R),1.)*(a/255>.4); al[fog&(R>110)]=0
    rt=(np.arange(sh[1])[None]>432)&(np.arange(sh[0])[:,None]>468); al=np.where(rt&~cv2.dilate(hal.astype('uint8'),disk(3)).astype(bool),a/255,al); fog&=~rt
    al*=1-cv2.erode(fog.astype('uint8'),disk(2))
    # patch: local affine from hot_2
    W,b=arm_patch(R,R2); warp=lambda z:cv2.warpAffine(z.astype('float32'),W,sh[::-1],flags=cv2.INTER_LINEAR)
    g2=region(np.where(a2<60,20,R2),[(69,602),(56,648)])
    ga=a2/255*(1-poly(R2.shape,P['hot_2']['gaps'][0]))
    R=R*(1-b)+warp(np.where(a2<60,20,R2))*b; al=al*(1-b)+warp(ga)*b
    return R,al,np.maximum(glove,(warp(g2)>.5).astype('uint8'))
def arm_patch(R,R2):
    W=np.float32([[1,0,-4],[0,1,-149]]); m=np.zeros(R.shape,'uint8'); cv2.fillPoly(m,[np.int32([(0,540),(48,440),(55,370),(92,350),(110,505),(60,545)])],1)
    f=lambda v:np.clip(cv2.GaussianBlur(v,(0,0),1),0,110).astype('float32')
    # brute-force small search on the ink (scale, shift): the fog makes gradient methods drift
    best=(-9,None); t=f(R); ys,xs=np.where((m>0)&(t<85)); tv=110-t[ys,xs]; u=f(R2)
    for sx in np.arange(.95,1.051,.01):
        for sy in np.arange(.95,1.051,.01):
            X=(xs-85)*sx+85; Y=(ys-470)*sy+470
            for dx in range(-2,14):
                for dy in range(140,160):
                    v=110-u[np.clip(np.round(Y+dy).astype(int),0,u.shape[0]-1),np.clip(np.round(X+dx).astype(int),0,u.shape[1]-1)]
                    c=(v*tv).sum()/np.sqrt((v*v).sum()*(tv*tv).sum()+1)
                    if c>best[0]: best=(c,(sx,sy,dx,dy))
    c,(sx,sy,dx,dy)=best; print('arm match',round(float(c),3),best[1])
    Wi=np.float32([[sx,0,85-85*sx+dx],[0,sy,470-470*sy+dy]])
    b=poly(R.shape,[(0,604),(0,300),(82,300),(83.5,366),(89,440),(84,446),(83,470),(86,488),(100,499),(108,500),(112,520),(75,527),(62,604)])
    return cv2.invertAffineTransform(Wi),b
ROARCLEAN=[[(112,470),(135,482),(160,505),(157,600),(140,612),(117,605)],[(350,498),(395,478),(402,560),(404,645),(376,632),(362,655),(354,560)],
           [(125,372),(165,347),(240,340),(330,345),(345,356),(310,368),(262,398),(246,392),(222,396),(190,366),(165,352),(140,354)],[(180,650),(245,632),(320,660),(345,668),(200,668)]]
def heat(n,sh):
    """0 cool .. 1 glowing: hottest at the slots and cheeks, cooling to the base and the side"""
    Mi=cv2.invertAffineTransform(M[n]); X,Y=np.meshgrid(np.arange(sh[1]*S)/S,np.arange(sh[0]*S)/S)
    x=Mi[0,0]*X+Mi[0,1]*Y+Mi[0,2]; y=Mi[1,0]*X+Mi[1,1]*Y+Mi[1,2]
    g=lambda cx,cy,sx,sy:np.exp(-((x-cx)/sx)**2-((y-cy)/sy)**2)
    h=1.02-.95*ss(235,640,y)*.85
    h=np.maximum(h,np.maximum(g(112,470,85,75),g(372,470,85,80))*.82)
    h-=.30*ss(380,412,x+.0*(y-450))+.12*ss(420,520,x)
    return np.clip(h,0,1).astype('float32')
# strength: metal ramps (ink, shadow, base, light, glint) for hot and cool metal
RAMP={'A':(('5c2220','86342a','a54a35','cd8058'),('3b2226','573331','7d5140','b98a5e')),
      'B':(('5f1a1a','942a20','bb3f27','e58150'),('38191f','582729','833f36','c27c55')),
      'C':(('6e1515','ae2719','d64123','fb8f50'),('42181f','6b2425','983c30','d47850'))}
LV=[32,64,98,146,192,232]
def metal(v,h,st):
    def r(c): c=hexes(*c); return ramp(v,[(12,INK),(34,np.float32(INK)*.45+np.float32(c[0])*.55),(64,c[0]),(125,np.float32(c[0])*.35+np.float32(c[1])*.65),(150,c[1]),(195,c[2]),(245,c[3])])
    h=h[...,None]; return r(RAMP[st][0])*h+r(RAMP[st][1])*(1-h)
CREAM=[(12,INK)]+list(zip((60,120,165,205,240),hexes('5a3a2a','a07a55','cda87a','ecd2a3','f8e6c0')))
TEETH=[(12,INK)]+list(zip((60,120,165,205,240),hexes('5a3424','b08355','dcb27c','f2d6a2','fbe8bf')))
TONG=[(12,INK)]+list(zip((60,120,165,205,240),hexes('4a1a1e','7d2f30','a34540','c0594c','d97a62')))
STEAM=[(12,hexes('122222')[0])]+list(zip((70,120,150,175,205,240),hexes('2c4a4a','5e8f8a','7fb0a8','a3cfc5','b8e0d5','c0e6db')))
BROW=[[(114,296),(150,296),(200,350),(212,366),(206,386),(185,381),(150,345),(118,336)],[(233,386),(233,358),(300,310),(340,306),(352,342),(330,334),(255,388)]]
MOUTH=[(150,527),(160,475),(205,447),(262,455),(312,500),(334,550),(320,556),(286,524),(225,498),(180,505)]
RMOUTH=[(171,560),(184,514),(230,491),(282,495),(322,520),(350,600),(351,648),(332,654),(300,622),(245,605),(215,620),(190,643),(173,628)]
SLOT1=dict(rear=[(181,88.5),(215,79),(260,73.5),(310,74),(360,80),(396,86.5),(401,90.5),(385,94),(350,88),(300,83),(250,82),(215,84.5)],
           front=[(146,114.5),(155,104.5),(190,97.5),(240,96),(300,99),(340,105),(352,111.5),(343,119.5),(325,118.5),(290,113),(240,109.5),(190,110)])
def blacks(n,R,al):
    R=R.copy()
    el=lambda c:[(c[0]+c[2]*np.cos(t),c[1]+c[3]*np.sin(t)) for t in np.linspace(0,6.283,40)]
    pup=[el(c) for c in ((195,447,15,23),(279,447,17,25))] if n=='roar' else [at(n,el(c)) for c in ((147,386,17,34),(268,396,18,34))]
    for q,(lo,hi) in [(b,(75,125)) for b in pup]+[(at(n,b),(70,105)) for b in BROW]+[((RMOUTH,(70,100)) if n=='roar' else (at(n,MOUTH),(70,100)))]:
        m=poly(R.shape,q)>.5; b=cv2.GaussianBlur(R,(0,0),1.2); R=np.where(m,18+(R-18)*ss(lo,hi,b),R)
    # scratches that cross the long bevel: rebuilt from the clean rows just above and below, along the bevel's own lean
    for y0,y1,xa,xb,k in {'hot_1':[(380,416,386,414,.085)],'roar':[(424,512,396,420,.085),(546,590,396,426,.085)]}.get(n,[]):
        xs=np.arange(xa,xb,dtype='float32')
        for yy in range(y0+1,y1):
            t=(yy-y0)/(y1-y0); g=lambda Y:cv2.remap(R,(xs+k*(Y-yy))[None].astype('float32'),np.full((1,len(xs)),Y,'float32'),cv2.INTER_LINEAR)[0]
            w=np.clip(np.minimum(xs-xa,xb-1-xs)/3,0,1); R[yy,xa:xb]=R[yy,xa:xb]*(1-w)+(g(y0)*(1-t)+g(y1)*t)*w
    if n=='hot_1':
        R=over(R,poly(R.shape,LID1),198); R=over(R,stroke(R.shape,[(385,98),(345,92),(300,87.5),(250,87),(205,91)],1,1,wm=2.4),240); R=over(R,stroke(R.shape,[(155,117.5),(190,114),(240,113.5),(290,117),(330,123)],1,1,wm=2.4),240)
        for k in SLOT1: R=over(R,poly(R.shape,spl(SLOT1[k],True)),24)
    return R,al
FRONT=[(93,330),(102,304),(125,288),(170,279),(205,277.5),(240,277.5),(280,279),(315,284),(345,293),(370,308),(382,330),(388,400),(391,604),(352,609),(230,606),(101,592),(92,500)]
SIDE=[(408,330),(414,304),(430,290),(450,284),(470,288),(484,304),(493,340),(500,440),(508,455),(514,548),(470,580),(412,600)]
STRIP=[[(376,335),(398,322),(417,335),(420,604),(383,604)],[(84,335),(103,335),(106,560),(91,560)]]
EDGE=[[(496,310),(545,330),(548,462),(510,462)],[(76,425),(104,425),(104,505),(82,505)]]
EDGE1=[[(90,532),(112,532),(112,570),(94,570)]]
LID1=[(112,133),(135,112),(165,94),(200,80),(240,71.5),(290,68.5),(340,70.5),(385,79),(420,92),(440,104),(415,108),(385,119),(368,133),(358,146),(330,138),(300,131.5),(250,124.5),(200,122.5),(160,127),(130,132)]
def design(x,y,F3):
    """broad planned light: one highlight and one shadow shape on the front, the same on the side panel"""
    lo=cv2.GaussianBlur(F3,(0,0),40*S/3)
    hi=1-ss(.85,1.15,np.hypot((x-352-(y-390)*.10)/17,(y-392)/88))
    sh=ss(-5,5,y-(548-58*np.exp(-((x-105)/42)**2)+26*np.sin((x-95)/290*3.1)))
    D=190+34*hi-46*sh
    Ds=np.full_like(D,134)
    return np.where(x<394,D,Ds),lo
def render(n,st,glow=False):
    n,C,a,R,al,teal,glove=paint(n,st); p=P[n]; sh=R.shape
    R,al=blacks(n,R,al)
    Rm=cv2.medianBlur(np.clip(R,0,255).astype('uint8'),5).astype('float32')
    nos=np.zeros(sh,'float32')
    for q in (CLEAN if n!='roar' else CLEAN[4:]+ROARCLEAN): nos=np.maximum(nos,poly(sh,at(n,q) if not (n=='roar' and q in ROARCLEAN) else q))
    nos=np.where(cv2.dilate(glove,disk(1))>0,0,nos)
    keep=up(1-nos,1)
    K=np.maximum(lines(R,32,22,46,L=9)*keep,ss(54,36,cv2.GaussianBlur(up(Rm),(0,0),1.6))*keep)
    K=np.maximum(K,ss(64,26,cv2.GaussianBlur(up(R),(0,0),1))*keep)
    H=lines(R,60,26,50,r=3,dark=False,L=6)*keep
    gk=cv2.GaussianBlur(up(glove.astype('float32'),1),(0,0),2); K=np.maximum(K,lines(R,9,22,46,L=4)*gk)
    for q in STRIP:   # long straight bevel lines: re-laid along their own direction so they do not break
        w=cv2.GaussianBlur(poly(sh,at(n,q),S),(0,0),3)*keep; K=K*(1-w)+np.maximum(lines(R,60,16,40,L=24),ss(64,26,cv2.GaussianBlur(up(R),(0,0),1)))*w; H=H*(1-w)+lines(R,60,18,40,r=3,dark=False,L=24)*w*(1-K)
    K1=cv2.resize(K,sh[::-1],interpolation=3)
    base=np.where(nos>.5,cv2.medianBlur(Rm.astype('uint8'),15).astype('float32'),R)
    F=cv2.morphologyEx(cv2.morphologyEx(base,cv2.MORPH_CLOSE,disk(4)),cv2.MORPH_OPEN,disk(3))
    F=diffuse(F,K1,n=400)
    h=heat(n,sh); Mi=cv2.invertAffineTransform(M[n])
    X,Y=np.meshgrid(np.arange(sh[1]*S)/S,np.arange(sh[0]*S)/S); x=Mi[0,0]*X+Mi[0,2]; y=Mi[1,1]*Y+Mi[1,2]
    front=(x<385)
    F3=cv2.GaussianBlur(up(F),(0,0),5)
    D,lo=design(x,y,F3); pm=lambda q:cv2.GaussianBlur(poly(sh,at(n,q),S),(0,0),3)
    pf,ps=pm(FRONT),cv2.GaussianBlur(pm(SIDE),(0,0),12); body=ss(95,125,F3)*np.maximum(pf,ps)
    F3=F3*(1-body)+(D+np.clip(F3-lo,-60,30)*np.where(x<394,.7,.12))*body
    V=post(F3,LV,3.5); V=V*(1-.75*H)+np.minimum(V+62,245)*.75*H
    cool=np.zeros((sh[0]*S,sh[1]*S),'float32')
    for q in COOL: cool=np.maximum(cool,poly(sh,at(n,q),S))
    h=h*(1-.88*cv2.GaussianBlur(cool,(0,0),2))
    V=V*(1-K)+12*K
    for cx,cy in LM[n][2:4]:
        el=lambda rx,ry,ox=0,oy=0:poly(sh,[(cx+ox+rx*np.cos(t),cy+oy+ry*np.sin(t)) for t in np.linspace(0,6.283,40)],S)
        V=over(V,el(7.2,8.6),12); V=over(V,el(4.8,6.0),140); V=over(V,el(2.2,2.8,-.9,-1.6),236)
    out=metal(V,h,st)
    def cls(m,rp,Vx=None):
        nonlocal out
        w=ss(.35,.65,cv2.GaussianBlur(up(m.astype('float32'),1),(0,0),2))[...,None]; out=out*(1-w)+ramp(V if Vx is None else Vx,rp)*w
    cls(glove,CREAM)
    eye=region(R,p['seeds']['eye'],grow=1)
    if p['eyepoly']: eye|=cv2.dilate((poly(sh,p['eyepoly'])>.5).astype('uint8'),disk(1))
    Ve=cv2.GaussianBlur(up(cv2.medianBlur(R.astype('uint8'),3).astype('float32')),(0,0),1.2); flat=12+ss(92,150,Ve)*np.clip(200+(F3-190)*.25-188*K*0,150,214)*.97; eb=cv2.GaussianBlur(up(eye.astype('float32'),1),(0,0),2); fe=12+(flat-12)*ss(.72,.95,cv2.GaussianBlur(cv2.erode((eb>.5).astype('float32'),disk(4)),(0,0),1.5)+.25); cls(eye,TEETH,fe); cls(region(R,p['seeds']['teeth'],grow=1),TEETH,flat)
    if 'tongue' in p['seeds']: cls(region(R,p['seeds']['tongue']),TONG)
    # embers deep inside the slots, a soft light on the metal around them
    A=ss(.35,.65,cv2.GaussianBlur(up(al,1),(0,0),3.2))
    b=ss(.46,.54,cv2.GaussianBlur((A>.5).astype('float32'),(0,0),17))   # straight sides: take the saw-tooth out of the silhouette
    for q in EDGE+(EDGE1 if n=='hot_1' else []): w=cv2.GaussianBlur(poly(sh,at(n,q),S),(0,0),20); A=A*(1-w)+np.minimum(b,cv2.dilate(A,disk(4)))*w
    A=ss(.35,.65,A)
    if n=='hot_1':   # the fog hid where the left arm meets the body: join them with ink
        j=np.where(A<.5,poly(sh,[(84,369),(94,366),(97,404),(88,404)],S),0); out=out*(1-j[...,None])+INK*j[...,None]; A=np.maximum(A,j)
    edge=(1-cv2.GaussianBlur(cv2.erode((A>.5).astype('float32'),disk(7)),(0,0),1.1))[...,None]; out=out*(1-edge)+INK*edge
    for k in ('rear','front'):
        m=poly(sh,spl((p if 'front' in p else SLOT1)[k],True),S); out=out*(1-m[...,None])+INK*m[...,None]
        inn=ss(.72,.98,cv2.GaussianBlur(m,(0,0),3)); sh_=ss(.1,.9,cv2.GaussianBlur(np.roll(m,int(-6.5*S),0),(0,0),2.5))
        c1,c2=np.float32(hexes(*{'A':('43130f','ec9440'),'B':('4e130d','ffa63e'),'C':('5e150c','ffb448')}[st]))
        out=out*(1-inn[...,None])+(c2*(1-sh_[...,None])+c1*sh_[...,None])*inn[...,None]
    if 'jets' in p: out,A=steam(n,C,a,teal,out,A)
    if 'sparks' in p: out,A=sparks(p,sh,out,A)
    return finish(out,A,a)
def steam(n,C,a,teal,out,A):
    p=P[n]; sh=a.shape; w=(C@np.float32([.3,.4,.3])).astype('float32'); w=np.where(a<60,20,w)
    cut=np.zeros(sh,'float32')
    for q in p['steamcut']: cut=np.maximum(cut,poly(sh,q))
    yb=300 if n=='roar' else 280
    m=((C[...,1]>C[...,2]+2)&(a>128)&(cut<.5)&(np.arange(sh[0])[:,None]<yb+60)).astype('uint8')
    m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,disk(4)),cv2.MORPH_OPEN,disk(8))
    k,lab,stt,_=cv2.connectedComponentsWithStats(m); m=(np.isin(lab,[i for i in range(1,k) if stt[i,4]>500])).astype('uint8')
    def put(mat,tone,ink=2.3,fi=1,fb=1):
        nonlocal out,A
        mat=mat.astype('float32'); r=int(round(ink*S)); big=cv2.dilate(mat,disk(r)); big=cv2.GaussianBlur(big,(0,0),1)
        big=big*fi; b=big[...,None]; out=out*(1-b)+np.float32(hexes('10201f')[0])*b; A=np.maximum(A,big)
        t=(mat*fb)[...,None]; out=out*(1-t)+ramp(tone,STEAM)*t
    sm=lambda v:ss(.4,.6,cv2.GaussianBlur(up(v.astype('float32'),1),(0,0),4.5))
    def puff(c): return poly(sh,[(c[0]+c[2]*np.cos(t)*1.05,c[1]+c[2]*np.sin(t)) for t in np.linspace(0,6.283,60)],S)
    X,Y=np.meshgrid(np.arange(sh[1]*S)/S,np.arange(sh[0]*S)/S)
    def bases(which):
        for cl in which:
            d=np.max([puff(c) for c in cl],0); lt=np.max([puff((c[0]-2.2,c[1]-3.2,c[2]*.88)) for c in cl],0); put(d,152+48*lt,2.0)
    def jet(L,Rr,ink=True):
        l,r=spl(L) if len(L)>2 else np.linspace(*L,160),spl(Rr) if len(Rr)>2 else np.linspace(*Rr,160)
        g=lambda f0,f1:poly(sh,np.vstack([l+(r-l)*f0,(l+(r-l)*f1)[::-1]]),S)
        return g,l,r
    def dojet(j,wd,fd=True):
        global _
        g,l,r=jet(*j); body=g(0,1); tone=np.full(body.shape,200,'float32'); tone=over(tone,g(0,.22),152); tone=over(tone,g(.42,.62),222)
        for f,u,v in ((.30,40,135),(.74,30,120)):
            q=l+(r-l)*f; tone=over(tone,stroke(sh,q[u:v:12],.3,1.0,S,wm=1.5),70)
        t0=l[0]+0*l[0]; ax=np.float32((l[-1]+r[-1]-l[0]-r[0])/2); ln=np.hypot(*ax); ax/=ln; u=((X-(l[0][0]+r[0][0])/2)*ax[0]+(Y-(l[0][1]+r[0][1])/2)*ax[1])
        put(body,tone,wd,*((ss(.12,.32,u/ln),ss(0,.15,u/ln)) if fd else (1,1)))
    # clouds: flattened original drawing with its own inner contours
    K=lines(w,26,12,30,r=5,L=9); F=diffuse(cv2.morphologyEx(w,cv2.MORPH_CLOSE,disk(4)),cv2.resize(K,sh[::-1],interpolation=3),n=300,edge=18)
    T=post(cv2.GaussianBlur(up(F),(0,0),6),[140,172,205],3); T=T*(1-.7*K)+66*.7*K
    bases(p['base'][4:])
    for j in p['tails']: dojet(j,1.7,False)
    put(sm(m),T,2.3)
    bases(p['base'][:4])
    for j in p['jets']: dojet(j,2.2)
    return out,A
def sparks(p,sh,out,A):
    for (x0,y0),(x1,y1),w in p['sparks']:
        pts=[(x0,y0),((x0+x1)/2,(y0+y1)/2),(x1,y1)]
        for dw,c in ((0,'2a0f0c'),(-3.2,'e8742c'),(-6.0,'ffdf9a')):
            d=np.float32([x1-x0,y1-y0]); d/=np.hypot(*d); q=-dw*.9
            m=stroke(sh,[tuple(np.float32(pts[0])+d*q),pts[1],tuple(np.float32(pts[2])-d*q)],3.0+dw*.45,2.2+dw*.3,S,wm=w*1.7+dw); A=np.maximum(A,m); out=out*(1-m[...,None])+np.float32(hexes(c)[0])*m[...,None]
    return out,A
def finish(out,A,a):
    d=lambda v:cv2.resize(v.astype('float32'),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA)
    al=d(A); rgb=d(out*A[...,None])/np.maximum(al,1e-3)[...,None]; rgb=np.where(al[...,None]<.02,INK,rgb)
    al=np.where((al>.08)&(rgb.max(2)>90),1,al)   # every true edge is ink, so a light see-through pixel is a hole in a fill
    return np.dstack([np.clip(rgb[...,::-1],0,255),al*255]).round().astype('uint8')
if __name__=='__main__':
    import sys,os
    os.chdir(ROOT)
    for st in (sys.argv[1] if len(sys.argv)>1 else 'B'):
        os.makedirs(f'work/{st}',exist_ok=True)
        for n in P: cv2.imwrite(f'work/{st}/crackle_{n}.png',render(n,st))
