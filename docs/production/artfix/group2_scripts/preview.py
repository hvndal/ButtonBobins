# Composites the staged assets over the painted backgrounds at @2x phone scale (844x390 pt). Text is a placeholder font.
import json, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
A='/tmp/claude-0/s/310881475680/scratchpad/artfix'; D=A+'/staging/group2/'
REPO='/home/user/ButtonBobins'; REF=REPO+'/Art/Reference/'; WEB=REPO+'/web-playtest/assets/art/'; PACK='/tmp/claude-0/s/310881475680/scratchpad/pack/Art/Pack/'
W,H,FLOOR=1688,780,660
S={e['name']:e for e in json.load(open(D+'manifest.json'))['assets']}
def L(n): return Image.open(D+n+'.png').convert('RGBA')
def fit(im,h): return im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
def put(c,im,cx,cy,alpha=1.0):
    if alpha<1: im=im.copy(); im.putalpha(im.getchannel('A').point(lambda v:int(v*alpha)))
    c.alpha_composite(im,(int(cx-im.width/2),int(cy-im.height/2)))
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',s)
def text(c,x,y,t,s,col=(243,230,196),anchor='mm'): ImageDraw.Draw(c).text((x,y),t,font=F(s),fill=col,anchor=anchor,stroke_width=max(2,s//12),stroke_fill=(27,20,16))
def nine(name,w,h,scale=1.0):
    im=L(name); ci=S[name]['nine_slice']['capInsets_px']; l,r,t,b=ci['left'],ci['right'],ci['top'],ci['bottom']
    dl,dr,dt,db=[round(v*scale) for v in (l,r,t,b)]
    out=Image.new('RGBA',(w,h))
    xs=[(0,l,0,dl),(l,im.width-r,dl,w-dr),(im.width-r,im.width,w-dr,w)]
    ys=[(0,t,0,dt),(t,im.height-b,dt,h-db),(im.height-b,im.height,h-db,h)]
    tile=S[name]['nine_slice']['mode']=='tile'
    for i,(sx0,sx1,dx0,dx1) in enumerate(xs):
        for j,(sy0,sy1,dy0,dy1) in enumerate(ys):
            if dx1<=dx0 or dy1<=dy0: continue
            part=im.crop((sx0,sy0,sx1,sy1))
            if not tile: out.paste(part.resize((dx1-dx0,dy1-dy0),Image.BILINEAR),(dx0,dy0)); continue
            pw=max(1,round(part.width*scale)) if i!=1 else max(1,round(part.width*scale)); ph=max(1,round(part.height*scale))
            part=part.resize((pw,ph),Image.LANCZOS); cell=Image.new('RGBA',(dx1-dx0,dy1-dy0))
            for x in range(0,cell.width,pw):
                for y in range(0,cell.height,ph): cell.paste(part,(x,y))
            out.paste(cell,(dx0,dy0))
    return out
def button(c,cx,cy,w,h,label,state='normal',s=30):
    put(c,nine('button_9_'+state,w,h,min(1,h/96)),cx,cy); text(c,cx,cy,label,s)
def grade(im):
    im=im.convert('RGB'); im=ImageEnhance.Color(im).enhance(.62); im=ImageEnhance.Contrast(im).enhance(.72); im=ImageEnhance.Brightness(im).enhance(.78)
    a=np.asarray(im).astype(float)*.72+np.array([34,62,78.])*.28; a[:,:,2]*=1.06
    return Image.fromarray(np.clip(a,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1)).convert('RGBA')
def key_counter():
    sys.path_importer_cache.clear()
    im=Image.open(REF+'21-platform-kit-acts-i-ii.png').convert('RGB').crop((24,522,1300,700)); a=np.asarray(im).astype(int)
    m=Image.fromarray(((np.abs(a-a[3,3]).max(2)<24)*255).astype('uint8'))
    for y_ in range(0,m.height,5):
        for x_ in (0,m.width-1):
            if m.getpixel((x_,y_))==255: ImageDraw.floodfill(m,(x_,y_),128)
    for x in range(0,m.width,7):
        if m.getpixel((x,0))==255: ImageDraw.floodfill(m,(x,0),128)
    im=im.convert('RGBA'); im.putalpha(Image.fromarray(((np.asarray(m)!=128)*255).astype('uint8'))); return fit(im,140)
def world(moon=True):
    c=Image.new('RGBA',(W,H),(30,50,62,255))
    x=0
    plates=['07_pinocchio_levels_part1/p_act1_03_pantry_shelves.png','07_pinocchio_levels_part1/p_act1_04_clock_nook.png']
    if not moon: plates=plates[::-1]
    for p in plates:
        im=grade(fit(Image.open(PACK+p).convert('RGB'),H)); c.paste(im,(x,0)); x+=im.width
    if moon:
        win=fit(Image.open(WEB+'bg_window.png').convert('RGBA'),FLOOR)
        # slide the window so the moon sits under the HUD cluster
        c.paste(win,(-150,-40))
    cn=key_counter()
    for xx in range(-20,W,cn.width-34): c.alpha_composite(cn,(xx if xx>0 else 0,FLOOR-14))
    r=fit(Image.open(WEB+'rider_run_1.png').convert('RGBA'),182)
    c.alpha_composite(r,(560,FLOOR-176))
    b=L('health_bell'); b=fit(b,24)
    for i in range(3): c.alpha_composite(b,(596+i*15,FLOOR-101+(i%2)*3))
    return c
def hud(c,pips=3,count='15 / 76'):
    put(c,L('hud_pad').resize((420,200),Image.LANCZOS),280,88)
    put(c,fit(L('hud_cog'),56),150,52); text(c,188,52,count,32,anchor='lm')
    for i in range(3): put(c,fit(L('hud_ribbon_found' if i<1 else 'hud_ribbon_missing'),48),146+i*52,110)
    put(c,fit(L('hud_purr_%d'%pips),128),378,90)
    put(c,fit(L('touch_pause'),88),W-118-68,68)
def controls(c,pressed=None,op=.5,inert=()):
    R,B=W-118,H-42
    for n,cx,cy,d in [('jump',86,86,132),('throw',228,86,108),('headbutt',202,224,108),('swap',71,265,88)]:
        put(c,fit(L('touch_'+n),int(d*(.94 if n==pressed else 1))),R-cx,B-cy,min(1,op+.1) if n not in inert else .2)
    put(c,fit(L('touch_stick_ring'),256),300,560,.6); put(c,fit(L('touch_stick_knob'),88),340,550,.75)
def strip(c,cx,cy,w,h,t,s=28): put(c,nine('panel_9',w,h,min(1,h/190)),cx,cy); text(c,cx,cy,t,s)
def dim(c,a): c.alpha_composite(Image.new('RGBA',c.size,(8,14,28,int(255*a))))
def framed(c,scale=1.0):
    put(c,nine('frame_9',W,H,scale),W/2,H/2); o=fit(L('frame_ornament_top'),int(84*scale))
    put(c,o,W/2,int(46*scale)); put(c,o.transpose(Image.FLIP_TOP_BOTTOM),W/2,H-int(46*scale))
panels=[]
# 1 play, HUD over the moon
c=world(True); hud(c,3); controls(c,None,.4,('headbutt',)); put(c,L('strip_caption'),W/2,62); text(c,W/2,62,'[meow! caption]',28); panels.append(('play: touch alpha 0.5 as Controls.swift today; Headbutt inert 0.2  (wall and counter = preview scaffolding, not group 2)',c))
# 2 play, dark wall
c=world(False); hud(c,5,'49 / 76'); controls(c,None,.75); put(c,L('strip_hint'),W/2,240); text(c,W/2,240,'[hint: hold down to pounce]',30); panels.append(('play: same art with disc alpha 0.85 (recommended)',c))
# 3,4 title
def title(name,sub=False):
    c=Image.new('RGBA',(W,H),(0,0,0,255)); t=fit(Image.open(D+name+'.png').convert('RGBA'),H); ox=(W-t.width)//2-round(56*H/1152); k=H/1152
    c.alpha_composite(t,(ox+round(56*H/1152),0))
    text(c,ox+421*k,877*k,'[Play]',46)
    button(c,ox+421*k,1080*k,260,88,'[The House]',s=26); button(c,ox+1660*k,1080*k,260,88,'[Settings]',s=26)
    if sub: put(c,nine('panel_9',round(1000*k),round(124*k),.4),ox+1060*k,434*k); text(c,ox+1060*k,432*k,'[localised subtitle]',40,col=(232,105,79))
    return c
panels.append(('title (en): REF 10, plaque is the Play button',title('title_screen_en')))
panels.append(('title (other languages): subtitle removed, drawn from strings',title('title_screen_nosub',True)))
# 5 level title card
c=world(False); dim(c,.6); framed(c)
text(c,W/2,165,'[Level 1 name]',30,(201,154,58)); text(c,W/2,265,'[The shelf wakes]',54)
put(c,L('panel_pocket'),W/2,470); put(c,fit(L('pocket_select'),144),W/2+120,470); text(c,W/2,385,'[Pocket]',24,(201,154,58))
put(c,fit(L('pocket_flick'),90),W/2-120,470); put(c,fit(L('pocket_pepper'),96),W/2+120,470)
text(c,W/2-120,548,'[Flick]',24); text(c,W/2+120,548,'[Pepper]',24,(201,154,58)); text(c,W/2,650,'[Press to start]',30)
panels.append(('level title card with Pocket pick',c))
# 6 results
c=world(True); dim(c,.7); framed(c)
text(c,W/2,120,'[Results]',52); put(c,nine('panel_9',800,450,1.0),W/2,390)
for i,(ic,k_,v) in enumerate([('icon_cogs','[Cogs]','49 / 76'),('icon_ribbons','[Ribbons]','2 / 3'),('icon_time','[Time]','4:35'),('icon_hits','[Hits]','1')]):
    y=255+i*88; put(c,fit(L(ic),62),W/2-250,y); text(c,W/2-190,y,k_,32,anchor='lm'); text(c,W/2+260,y,v,34,anchor='rm')
button(c,W/2-200,685,340,92,'[Retry]','pressed'); button(c,W/2+200,685,340,92,'[The House]')
panels.append(('results (Retry pressed)',c))
# 7 pause
c=world(False); hud(c); dim(c,.68)
put(c,nine('panel_9',620,640,1.0),W/2,405); put(c,fit(L('frame_ornament_top'),90),W/2,92); text(c,W/2,180,'[Paused]',46)
for i,t in enumerate(['[Resume]','[Restart]','[Settings]','[The House]']): button(c,W/2,285+i*108,420,94,t)
panels.append(('pause',c))
# 8 level select
c=Image.new('RGBA',(W,H),(0,0,0,255)); bg=Image.open(WEB+'bg_window.png').convert('RGBA'); bg=bg.resize((W,round(bg.height*W/bg.width)),Image.LANCZOS); c.alpha_composite(bg,(0,(H-bg.height)//2) if bg.height<H else (0,0),(0,0) if bg.height<H else (0,(bg.height-H)//2)); dim(c,.65); framed(c,.6)
text(c,W/2,105,'[The House]',46)
for row,y in enumerate((230,390,550)):
    text(c,150,y,'[Act %d]'%(3-row),24,(201,154,58),anchor='lm')
    for i in range(3):
        x=450+i*394; op=row==2 and i==0
        put(c,nine('room_9_open' if op else 'room_9_locked',370,124,.75),x,y); text(c,x-(0 if op else 20),y,'[%d Room name]'%((2-row)*3+i+1),24)
        if not op: put(c,fit(L('icon_lock'),52),x+140,y)
button(c,W/2,690,300,88,'[Back]')
panels.append(('level select',c))
def device(c):
    m=Image.new('L',c.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,W-1,H-1),110,fill=255); out=Image.new('RGBA',c.size,(90,0,90,255)); out.paste(c,(0,0),m)
    ImageDraw.Draw(out).rounded_rectangle((22,H//2-126,96,H//2+126),37,fill=(0,0,0,255)); ImageDraw.Draw(out).rounded_rectangle((W//2-139,H-26,W//2+139,H-16),5,fill=(220,220,220,255)); return out
c=world(False); dim(c,.6); bd=ImageDraw.Draw(c); [bd.rectangle(r,fill=(0,0,0,255)) for r in ((0,0,118,H),(W-118,0,W,H),(0,0,W,16),(0,H-16,W,H))]; put(c,nine('frame_9',W-236,H-32,1.0),W/2,H/2); o=fit(L('frame_ornament_top'),72); put(c,o,W/2,56); put(c,o.transpose(Image.FLIP_TOP_BOTTOM),W/2,H-56)
text(c,W/2,200,'[The shelf wakes]',54); put(c,L('panel_pocket'),W/2,420); put(c,fit(L('pocket_select'),144),W/2-120,420); put(c,fit(L('pocket_flick'),90),W/2-120,420); put(c,fit(L('pocket_pepper'),96),W/2+120,420)
panels.append(('iPhone mask, island and home bar: frame inset by the safe area',device(c)))
# purr states and ribbons over both backgrounds
c=world(True)
d_=world(False); c.paste(d_.crop((W//2,0,W,H)),(W//2,0))
for bx in (100,W//2+60):
    for k_ in range(6):
        x=bx+60+(k_%3)*230; y=130+(k_//3)*190; put(c,L('hud_pad').resize((210,150)),x,y); put(c,fit(L('hud_purr_%d'%k_),128),x,y); text(c,x+80,y+40,str(k_),28)
    put(c,fit(L('hud_ribbon_found'),48),bx+200,500); put(c,fit(L('hud_ribbon_missing'),48),bx+260,500); put(c,fit(L('health_bell'),24),bx+340,500)
panels.append(('Purr 0 to 5 at 64 pt, ribbon found / missing, bell: moon and dark wall',c))
big=Image.new('RGB',(W*2+30,(H+44)*5+10),(0,0,0))
for i,(n,p) in enumerate(panels):
    x,y=(i%2)*(W+30),(i//2)*(H+44); ImageDraw.Draw(big).text((x+10,y+8),n,font=F(24),fill=(255,255,255)); big.paste(p.convert('RGB'),(x,y+44))
    p.convert('RGB').save(A+'/work/g2_p%d.png'%(i+1))
big.save(D+'preview.png')
