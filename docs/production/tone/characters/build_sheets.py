"""Registration test, contrast numbers, before/after sheets, anchors.json."""
import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/characters/work')
from face import *
import importlib.util
sp=importlib.util.spec_from_file_location('draw',S+'rig/scripts/draw.py');D=importlib.util.module_from_spec(sp);sp.loader.exec_module(D)
from PIL import ImageFont
F=json.load(open(C+'work/faces.json'));foes=json.load(open(C+'work/foes.json'));SHT=C+'sheets/';os.makedirs(SHT,exist_ok=True)
for k_,v in F['art'].items():D.A[k_]=dict(v,file=C+v['file'])
SH_='/home/user/ButtonBobins/ButtonBobbin/Resources/Shared/';SU=dict(set='set',grit='grit',lid='half',wide='wide')
ft=lambda n:ImageFont.load_default(size=n)
# 1 registration: figure() draw of base + overlay against the direct composite, both facings
worst=0
for k_,v in F['art'].items():
    bn=k_.rsplit('_',1)[0];who,n=bn.split('4_');ex={b:a for a,b in SU.items()}[k_.rsplit('_',1)[1]];base=load(ST+f'{who}/{bn}.png')
    new=button_face(base,reg(n),ex,n_=n) if who=='button' else bob_face(base,n,ex)
    D.A['_t']=dict(D.A[bn],file='x');q=new.astype(np.float32)/255;q[...,:3]*=q[...,3:];D.C['_t']=q
    for fl in(False,True):
        a=D.View(420,420,base.shape[1]/2.2,210,330);a.P=D.BODY and v['ref']/1.35;b=D.View(420,420,a.P,210,330);a.figure(bn,0,0,fl);a.figure(k_,0,0,fl);b.figure('_t',0,0,fl);e=np.abs(a.im-b.im)[...,:3].max();m=np.abs(a.im-b.im)[...,:3].mean();worst=max(worst,float(m*255));mx=float(e*255)
        if m*255>.15:print('reg?',k_,fl,round(float(m*255),3),round(mx,1))
print('registration: worst mean error',round(worst,3),'of 255')
# 2 face sheet
def faces(who,names,half,cen,out):
    z=2;cw=half*2*z;im=Image.new('RGB',(90+5*cw,30+len(names)*cw),(28,30,54));d=ImageDraw.Draw(im)
    for j,t in enumerate(['before','set','gritted','half-lid','wide']):d.text((96+j*cw,6),t,fill=(240,228,200),font=ft(16))
    for i,n in enumerate(names):
        b=load(ST+f'{who}/{who}4_{n}.png');c=cen(n);d.text((4,40+i*cw),n.replace('flutter_','fl_'),fill=(240,228,200),font=ft(13))
        for j,e in enumerate([None,'set','grit','half','wide']):
            a=Image.fromarray(b)
            if e:
                k_=f'{who}4_{n}_{e}'
                if k_ not in F['art']:d.text((110+j*cw,60+i*cw),'not made',fill=(150,140,170),font=ft(14));continue
                v=F['art'][k_];B_=A[f'{who}4_{n}'];o=Image.open(C+v['file']);x=round(B_['ax']-v['ax']);y=round(B_['h']+B_['ay']-v['h']-v['ay']);a.alpha_composite(o,(x,y))
            x0,y0=int(c[0]-half),int(c[1]-half);q=a.crop((x0,y0,x0+2*half,y0+2*half)).resize((cw,cw),Image.LANCZOS);im.paste(q,(90+j*cw,30+i*cw),q)
    im.save(out);print(out,im.size)
faces('button',list(RB),80,lambda n:ap(reg(n),[(225,78)])[0],SHT+'1_button_faces.png')
faces('bobbin',list(BL),62,lambda n:(BL[n][0][0]-20,BL[n][0][1]-8),SHT+'2_bobbin_faces.png')
# 3 a dark room: staged painted wall, tone.md 1b tint, counter at 1d level
def room(Wd,Hd,P,wall='wall_05.png',gy=.8792):
    w=np.array(Image.open(S+'artfix/staging/group0/wall/'+wall).convert('RGB')).astype(np.float32)/255;w=cv2.resize(w,None,fx=Hd/w.shape[0],fy=Hd/w.shape[0],interpolation=cv2.INTER_AREA)
    while w.shape[1]<Wd:w=np.concatenate([w,w[:,::-1]],1)
    w=w[:,:Wd];L=(w@np.array([.2126,.7152,.0722]))[...,None];w=w*.5+np.clip(L*np.array([0x5a,0x4a,0x86])/255*2.2,0,1)*.5;w*=.145/max((w@np.array([.2126,.7152,.0722])).mean(),.01) if (w@np.array([.2126,.7152,.0722])).mean()>.15 else 1
    yy,xx=np.mgrid[:Hd,:Wd];r=np.hypot((xx/Wd-.5)*2,(yy/Hd-.5)*2)/1.414;w*=1-.5*ss(r,.4,1.)[...,None]
    c=np.array(Image.open(SH_+'art/counter_strip.png').convert('RGB')).astype(np.float32)/255;c=cv2.resize(c[:,5:-5],None,fx=P/40,fy=P/40);c=np.concatenate([c]*(Wd//c.shape[1]+2),1)[:,:Wd];g=int(Hd-gy*P);c=c*np.array([0xcd,0xbf,0xae])/255;w[g:]=c[:Hd-g];w[g-2:g+1]=[.05,.045,.09];w[g+1:g+3]=np.array([.86,.90,1.0])*.93;return w.astype(np.float32),g
def blit(im,a,x,y,k,rot=0,tint=None,al=1,flip=False,blur=0):
    """a RGBA 0..255 drawn with its (0,0) at x,y, scale k"""
    f=pre_(a);h,w=f.shape[:2]
    if flip:f=f[:,::-1]
    f=cv2.resize(f,(max(1,round(w*k)),max(1,round(h*k))),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_LINEAR)
    if blur:f=cv2.copyMakeBorder(f,20,20,20,20,cv2.BORDER_CONSTANT);f=cv2.GaussianBlur(f,(0,0),blur);x-=20;y-=20
    if tint is not None:f[...,:3]=f[...,3:]*np.array(tint,np.float32)
    x,y=int(round(x)),int(round(y));H,Wd=im.shape[:2];x0,y0,x1,y1=max(x,0),max(y,0),min(x+f.shape[1],Wd),min(y+f.shape[0],H)
    if x1<=x0 or y1<=y0:return
    t=f[y0-y:y1-y,x0-x:x1-x]*al;im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-t[...,3:])+t[...,:3]
def pre_(a):f=a.astype(np.float32)/255;f=f.copy();f[...,:3]*=f[...,3:];return f
hexc=lambda s:[int(s[i:i+2],16)/255 for i in(1,3,5)]
NIGHT=hexc('#0a0f28');KEY=hexc('#a9c4ff');WARM=hexc('#ffb25c')
def shadow(im,cx,g,w,a=.5):
    yy,xx=np.mgrid[:im.shape[0],:im.shape[1]];d=((xx-cx)/w)**2+((yy-g-3)/(w*.16))**2;im*=1-(a*np.clip(1.2-d,0,1))[...,None]
def actor(im,a,x,y,k,key=-1,P=133.7,cast=.30,cs=1.25,lit=True,rim=.75,flip=False):
    """cast shadow on the wall, rim toward the key, then the drawing"""
    if lit:
        w,h=a.shape[1]*k,a.shape[0]*k;gy=y+h
        blit(im,a,x-key*.5*P-w*(cs-1)/2,gy-h*cs-.15*P,k*cs,tint=NIGHT,al=cast,flip=flip,blur=1.5)
        blit(im,a,x-key*.018*P,y,k,tint=WARM,al=rim*.8,flip=flip)
        blit(im,a,x+key*.018*P,y-.011*P,k,tint=KEY,al=rim,flip=flip)
    blit(im,a,x,y,k,flip=flip)
def kit(P,btn,pose,aim=None,fb=None,fw=None,side=1,pad=3.0):
    """the pair on a clear card, px per KL = P, feet at (cx,gy)"""
    n=int(pad*P);v=D.View(n,n,P,n/2,n*.86);v.im[:]=0
    b=D.RIG['button'][btn];bf=D.RIG['bobbin'][pose];sx,sy=D.place(btn,aim or 'seat',side);v.figure(bf['body'],sx,sy)
    if fw and f'bobbin4_{pose}_{fw}' in D.A:v.figure(f'bobbin4_{pose}_{fw}',sx,sy)
    v.figure(b['art'],0,0)
    if fb and f'button4_{btn}_{fb}' in D.A:v.figure(f'button4_{btn}_{fb}',0,0)
    if aim:
        g=bf['grip'];v.figure('mill4_a',sx+g[0],sy+g[1],rot=D.ANG[aim]);v.figure(bf['arms'],sx,sy)
    o=v.im.copy();o[...,:3]=np.where(o[...,3:]>.003,o[...,:3]/np.maximum(o[...,3:],.003),0);return np.clip(o,0,1)*255,n/2,n*.86
STA=[('run, calm','run_1','seat_1',None,'set',None),('threat on screen','run_4','aim_fwd','fwd','set','set'),('firing','run_2','aim_fwd','fwd','set','grit'),('headbutt','run_3','seat_1',None,'grit','set'),('boss arena','skid','aim_upfwd','upfwd','grit','set'),('one bell left','run_1','aim_fwd','fwd','wide','wide'),('idle, bored','idle_1','seat_2',None,'half','half'),('hurt','land','seat_2',None,'grit','grit')]
P=133.7;cw=400;im=np.concatenate([room(cw*4,430,P)[0] for _ in range(4)],0);g=room(cw*4,430,P)[1];img=im;lab=[]
for i,(t,b,p,a,fb,fw) in enumerate(STA):
    for r in(0,1):
        R_=(i//4)*2+r;c,cx,cy=kit(P,b,p,a,*( (fb,fw) if r else (None,None)));X=(i%4)*cw+cw*.45;sub=img[R_*430:(R_+1)*430];shadow(sub,X,g,80);actor(sub,c,X-cx,g-cy,1,cast=.3,rim=.6,lit=bool(r));lab.append(((i%4)*cw+10,R_*430+8,('after: ' if r else 'before: ')+t))
o=Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8));d=ImageDraw.Draw(o)
for x,y,t in lab:d.text((x,y),t,fill=(240,228,200),font=ft(18))
o.save(SHT+'3_kittens_in_game_size.png');o.resize((o.width//2,o.height//2),Image.LANCZOS).save(SHT+'3b_kittens_at_390pt.png')
# 4 Old Sack
SK=S+'rig/staging_sack_ui/sack/';nm=['idle_1','idle_2','windup','slam','ripped_1','ripped_2'];k=P/310.9;cw=420;H_=560;rows=[]
OLD=dict(idle_1='idle_1',idle_2='idle_2',windup='windup',slam='slam')
for r in range(3):
    bg,g=room(cw*6,H_,P)
    for i,n in enumerate(nm):
        X=i*cw+cw*.5;f={0:S+f'grokqa/staging/sack/sack_{n}.png',1:SK+f'sack_{n}.png',2:C+f'sack/sack_{n}.png'}[r]
        if not os.path.exists(f):continue
        a=load(f);ay=1079 if r==0 else 1144;kk=k*1.0;shadow(bg,X,g,110,.5);actor(bg,a,X-558*kk,g-ay*kk,kk,lit=r==2,cast=.4,cs=1.35,rim=.8)
    rows.append(bg)
o=Image.fromarray((np.clip(np.concatenate(rows,0),0,1)*255).astype(np.uint8));d=ImageDraw.Draw(o)
for r,t in enumerate(['batch 3 as drawn: gloved hands (no ripped frames existed)','batch 9 mittens layered on (rig staging)','after: brow pushed down, lean, mittens turned to claws, form shade, rim, cast shadow']):d.text((12,r*H_+8),t,fill=(240,228,200),font=ft(20))
o.save(SHT+'4_old_sack.png')
# 5 entrance: four beats
bt=[];cw=560
for i in range(4):
    bg,g=room(cw,H_,P);X=cw*.55;n='idle_1' if i<2 else 'windup' if i==2 else 'slam';a=load(C+f'sack/sack_{n}.png');e=load(C+f'sack/sack_{n}_eyes.png');x,y=X-558*k,g-1144*k;shadow(bg,X,g,110,.5)
    if i<2:
        bg*=np.array([.5,.5,.62],np.float32)
        d_=a.astype(np.float32).copy();d_[...,:3]=d_[...,:3]*.10+np.array([0x1c,0x1a,0x42])*.55;blit(bg,d_,x,y,k)
        if i==1:blit(bg,e,x,y,k)
    else:actor(bg,a,x,y,k,cast=.5,cs=1.8 if i==2 else 2.0,rim=.8)
    bt.append(bg)
o=Image.fromarray((np.clip(np.concatenate(bt,1),0,1)*255).astype(np.uint8));d=ImageDraw.Draw(o)
for i,t in enumerate(['1 a shape in the dark','2 eyes only, 0.5 s','3 light reaches him, windup','4 slam']):d.text((i*cw+10,8),t,fill=(240,228,200),font=ft(18))
o.save(SHT+'5_sack_entrance.png')
# 6 small foes
cw=330;H_=330;rows=[];bn=['hop','wake','land','nap'];mn=['flap_1','flap_2','torch','dive_1','dive_2'];KB=SH_
def boxed(im,a,K,X,g,lit,al=1,tint=None,cast=True):
    s_=(K['x1']-K['x0'])*P/a.shape[1]
    if tint is not None:blit(im,a,X+K['x0']*P,g-K['y1']*P,s_,tint=tint,al=al);return
    actor(im,a,X+K['x0']*P,g-K['y1']*P,s_,lit=lit)
for r in(0,1):
    bg,g=room(cw*6,H_,P)
    for i,n in enumerate(bn):
        K=foes[f'bunny_{n}']['box_KL'];X=i*cw+cw*.5;a=load(KB+f'baked/bunny_{n}.png') if r==0 else load(C+f'foes/bunny_{n}.png');shadow(bg,X,g,80,.5)
        boxed(bg,a,K,X,g,bool(r))
    if r:
        for j,(nn) in enumerate(['wake']):
            X=4*cw+cw*.5;K=foes['bunny_wake']['box_KL'];boxed(bg,load(C+'foes/bunny_wake_sil.png'),K,X+.0,g,False,tint=hexc('#2a2452'));boxed(bg,load(C+'foes/bunny_wake_eyes.png'),K,X,g,False)
        X=5*cw+cw*.5;K=foes['bunny_wake']['big_box_KL'];a=load(C+'foes/bunny_wake.png');actor(bg,a,X+K['x0']*P*.9,g-K['y1']*P*.9,(K['x1']-K['x0'])*P*.9/a.shape[1])
    rows.append(bg)
for r in(0,1):
    bg,g=room(cw*6,H_,P,'wall_05.png')
    for i,n in enumerate(mn):
        v=foes[f'moth_{n}'];a=load(KB+f'art/moth_{n}.webp') if r==0 else load(C+f'foes/moth_{n}.png');kk=P/130;X=i*cw+40;actor(bg,a,X,20,kk*1.0,lit=bool(r))
    rows.append(bg)
bg,g=room(cw*6,430,P)
for i,(n,r) in enumerate([('crackle_1',0),('crackle_1',1),('crackle_2',0),('crackle_2',1)]):
    a=load('/home/user/ButtonBobins/web-playtest/assets/art/act1/'+n+'.webp') if r==0 else load(C+f'foes/{n}.png');X=i*cw*1.45+30;kk=.95;shadow(bg,X+a.shape[1]*kk/2,g,150,.5);actor(bg,a,X,g-a.shape[0]*kk+6,kk,lit=bool(r),cast=.4,cs=1.3)
rows.append(bg)
o=Image.fromarray((np.clip(np.concatenate(rows,0),0,1)*255).astype(np.uint8));d=ImageDraw.Draw(o)
for y,t in((8,'dust bunny: before (game now)'),(H_+8,'after. Fifth: asleep in the dark, eyes only. Sixth: the big one'),(2*H_+8,'moth: before'),(3*H_+8,'after: cap pulled down, night wings, no grey'),(4*H_+8,"Ol' Crackle: before, after (light only)")):d.text((10,y),t,fill=(240,228,200),font=ft(18))
o.save(SHT+'6_foes.png')
# 7 one real frame
def scene(after):
    bg,g=room(1688,780,P,'wall_10.png' if os.path.exists(S+'artfix/staging/group0/wall/wall_10.png') else 'wall_05.png')
    c,cx,cy=kit(P,'run_4','aim_fwd','fwd',*(('set','set') if after else (None,None)));shadow(bg,430,g,85,.55);actor(bg,c,430-cx,g-cy,1,lit=after,rim=.6)
    K=foes['bunny_hop']['box_KL'];a=load(C+'foes/bunny_hop.png') if after else load(KB+'baked/bunny_hop.png');s_=(K['x1']-K['x0'])*P/a.shape[1];shadow(bg,830,g,85,.5);actor(bg,a[:,::-1],830-K['x1']*P,g-K['y1']*P,s_,lit=after)
    a=load(C+'foes/moth_torch.png') if after else load(KB+'art/moth_torch.webp');actor(bg,a[:,::-1],760,150,1.0,lit=after)
    n='ripped_1';a=load(C+f'sack/sack_{n}.png') if after else load(SK+f'sack_{n}.png');shadow(bg,1330,g,170,.5);actor(bg,a,1330-558*k,g-1144*k,k,lit=after,cast=.45,cs=1.6,rim=.8);return bg
q=np.concatenate([scene(False),scene(True)],0);o=Image.fromarray((np.clip(q,0,1)*255).astype(np.uint8));d=ImageDraw.Draw(o);d.text((14,10),'before: same dark room, faces and light as they are',fill=(240,228,200),font=ft(22));d.text((14,790),'after',fill=(240,228,200),font=ft(22));o.save(SHT+'7_scene_before_after.png')
# contrast of the lit sprite just inside its outline against wall 0.14
def edgeC(a,k):
    """as drawn: sprite plus both rims over wall 0.14; the brightest 4 px band across the outline, lit side and far side"""
    im=np.full((int(a.shape[0]*k)+60,int(a.shape[1]*k)+60,3),.14,np.float32);actor(im,a,30,30,k,cast=0);L=im@np.array([.2126,.7152,.0722],np.float32)
    al=cv2.resize(a[...,3],None,fx=k,fy=k,interpolation=cv2.INTER_AREA)>128;m=np.zeros(L.shape,bool);m[30:30+al.shape[0],30:30+al.shape[1]]=al
    band=nd.binary_dilation(m,iterations=3)&~nd.binary_erosion(m,iterations=5);mx=nd.maximum_filter(np.where(band,L,0),9);edge=m&~nd.binary_erosion(m)
    ys,xs=np.nonzero(edge);r=[[],[]]
    for y in np.unique(ys):
        q=xs[ys==y];r[0].append(mx[y,q.min()]);r[1].append(mx[y,q.max()])
    return [round(float(np.median(v))-.14,2) for v in r]
con={}
for n,v in foes.items():
    a=load(C+v['file']);k0=P/310.9 if 'sack' in n else .95 if 'crackle' in n else P/130 if 'moth' in n else (v['box_KL']['x1']-v['box_KL']['x0'])*P/a.shape[1];con[n]=edgeC(a,k0)
print('edge contrast vs wall .14, lit side / far side',con)
# anchors
for n,v in foes.items():v['edgeContrastOnWall014_litSide_farSide']=con[n]
json.dump(dict(_how=dict(faces='art.json form, same ref and same anchor as the base frame. Draw with the same figure() call right after the base frame (Button z 20.05, Bobbin z 19.55, the rig blink overlay does not match these eyes: it leaves thin light slivers, so blink only on the bare frame or accept it for 3 frames). Mirrors with the base. Folder is this one.',
  sack='canvas px, anchor is the ground point between the shoes, 310.9 px per KL, same as the staged sack. Draw: cast silhouette, rim silhouette, sprite, web, eyes (only when the sprite is darkened).',bunny='box_KL maps the whole canvas, same as bunny_* in art.json; big_box_KL is for bunny_*_big.',moth='same w h ref ax ay box as moth_* in art.json',
  silhouette='white, for tinting. Key rim: #a9c4ff at 0.75, moved 0.018 KL toward the key and 0.011 KL up (tone.md says 0.035; at that width it looks like a sticker edge). Kicker on the far side: #ffb25c at 0.60, moved 0.018 KL away from the key, needed so the shaded side still reads on a dark wall. Cast: #0a0f28 at 0.30 (boss 0.40), scale 1.25 (boss 1.6), moved 0.5 KL away from the key. Asleep or entrance: #2a2452 with the eyes sprite on top.'),
  faces=F['art'],facesNotMade=F['skipped'],foes=foes,donors={'set':'Button: bb_button_02_paw_swipe frame 1. Bobbin: brow of bb_bobbin_06_tiptoe_sneak frame 1, smirk of batch 8 seat_1, own eyes','grit':'Button: bb_button_04_carry_heavy frame 1. Bobbin: eyes of bobbin_solo_flutter_throw frame 2, teeth of the Button donor','half':'both: rider_fidget_4 in the shipped kit','wide':'Button: rider_panic_4. Bobbin: eyes of rider_panic_4, mouth of batch 8 fire_downfwd'}),open(C+'anchors.json','w'),indent=1)
