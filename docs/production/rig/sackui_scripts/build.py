import sys; sys.path.insert(0,sys.argv[1]); from web import *; import sack, uifx, shutil
O=R+'/staging_sack_ui'; shutil.rmtree(O,ignore_errors=True)
for d in ('sack','sack_drained','web','fx','hud','previews'): os.makedirs(f'{O}/{d}')
PP=1057/3.4
# shoe soles (not the flour pile) on the ground line
def sole(n):
    a=np.array(Image.open(NEW%n).convert('RGBA')).astype(int); m=(a[...,3]>200)&(a[...,0]-a[...,2]>60)&(a[...,0]<175)&(a[...,1]<105); m[:1000]=False; m[:,(660 if n in("ripped_1","ripped_2") else 1120):]=False
    rows=np.nonzero(m.sum(1)>8)[0]; return int(rows.max())+6
GY={n:(min(1180,sole(n)) if n.startswith('ripped') else 1180) for n in KN}; print('sole rows',GY)
def newf(n):
    im=Image.open(NEW%n).convert('RGBA')
    if n=='sneeze_2': im=im.transpose(Image.FLIP_LEFT_RIGHT)
    k,ax=KN[n]; return place(match(im),k,ax,GY[n])
F={n:f() for n,f in OLDM.items()}; F.update({n:newf(n) for n in KN})
KNOT={'idle_1':(638,244,0),'idle_2':(628,274,0),'hurt':(804,274,22),'slump':(652,222,0),'windup':(684,272,2),'slam':(380,442,-2),'burp_1':(688,216,2),'burp_2':(575,194,-8),'ripped_1':(632,242,0),'ripped_2':(705,327,28),'ripped_hurt':(690,227,2)}
FACE={'idle_1':(470,480,75,90),'idle_2':(455,510,90,95),'hurt':(655,510,120,135),'slump':(545,500,120,160),'windup':(560,500,120,120),'slam':(300,660,125,110),'burp_1':(560,490,120,175),'burp_2':(560,455,165,165),'ripped_1':(520,490,110,110),'ripped_2':(545,510,120,120),'ripped_hurt':(520,490,115,120)}
M={'units':{'sack_px_per_KL':round(PP,1),'fx_px_per_KL':342.0,'hud':'192 px = 64 pt at 3x','note':'anchor is [x,y] in canvas px, y down. Sack anchor is the ground point between the shoes, the same in every frame.'},
 'replaces':'grokqa/staging/sack/* (same px/KL and feet point; this canvas is 81 px taller, anchor y 1144 instead of 1079)','assets':{}}
V={'idle_1':'use','idle_2':'use','hurt':'use','slump':'use','windup':'use (raised open mittens now, not fists)','slam':'use (padded mittens now, not fists)','freed':'use',
 'burp_1':'use','burp_2':'use; eyes are droopy, not crossed as ordered','ripped_1':'use','ripped_2':'use; body sags as ordered, so it is shorter on purpose','ripped_hurt':'use as a quick flinch only: the tear runs through the patch here but sits right of the patch in ripped_1/2, and the flour is gone. Redraw when convenient','sneeze_1':'use','sneeze_2':'use; mirrored to face left like the other frames. Blue patch then sits left of centre, about 0.25 KL from its place in sneeze_1'}
for n,im in list(F.items()):
    fr=n in('freed','sneeze_1','sneeze_2'); t=0 if fr else (.5 if n=='slump' else 1)
    im.save(f'{O}/sack/sack_{n}.png'); bb=im.getchannel('A').point(lambda v:255 if v>128 else 0).getbbox(); isnew=n in KN
    e={'file':f'sack/sack_{n}.png','canvas':SIZE,'anchor':ANC,'px_per_KL':round(PP,1),'frame_scale':(KN if isnew else KO)[n][0],'drawn_KL':[round((bb[2]-bb[0])/PP,2),round((ANC[1]-bb[1])/PP,2)],
       'box_KL':{'x0':round(-558/PP,3),'x1':round(558/PP,3),'y0':round(-(SIZE[1]-ANC[1])/PP,3),'y1':round(ANC[1]/PP,3)},
       'source':('batch9 (7c55d2f), colour matched' if isnew else 'batch3, hands replaced with batch9 mittens'),'grade':'none (freed)' if fr else ('half drain' if t==.5 else 'full drain'),'verdict':V[n]}
    if not fr:
        w=web(im,(KNOT[n][0]-24,KNOT[n][1]-14),12+KNOT[n][2],.6,.64,face=FACE[n],reach=235 if n=='windup' else 330)
        if n=='hurt': w.paste((0,0,0,0),(0,0,765,238)); 
        w.save(f'{O}/web/web_{n}.png'); d=drain(im,t); d.save(f'{O}/sack_drained/sack_{n}.png')
        e.update(file_drained=f'sack_drained/sack_{n}.png',file_web=f'web/web_{n}.png'); F[n+'*']=over(d,w)
    M['assets'][f'sack_{n}']=e
websrc().save(f'{O}/web/web_loose.png')
M['assets']['web_loose']={'file':'web/web_loose.png','canvas':websrc().size,'note':'whole drape, recoloured, for the shake-off when he is freed (let it fall and fade)'}
# ---- pour
P=uifx.pour(); Qs=uifx.pour(True); sp=uifx.splash()
for i,(a,b) in enumerate(zip(P,Qs),1):
    a.save(f'{O}/fx/pour_wide_{i}.png')
    M['assets'][f'pour_wide_{i}']={'file':f'fx/pour_wide_{i}.png','canvas':[256,800],'anchor':[128,800],'px_per_KL':342,'size_KL':[.749,2.339],'stream_width_KL':[.57,.65],'tile_y':True,'verdict':'interim'}
K=1.4; sp=sp.convert('RGBa').resize((round(384*K),round(256*K)),Image.LANCZOS).convert('RGBA')
steam=sp.crop((0,0,sp.width,sp.height)); a=np.array(sp); yy,xx=np.mgrid[:sp.height,:sp.width]; sm_=(((yy<137*K)&(xx>130*K)&(xx<250*K))|((yy<149*K)&(xx>206*K)&(xx<240*K))|((yy<169*K)&(xx>186*K)&(xx<202*K)))
s2=a.copy(); s2[...,3]=np.where(sm_,a[...,3],0); crown=a.copy(); crown[...,3]=np.where(sm_,0,a[...,3])
rim=[(40,160),(74,164),(90,167),(105,174.5),(112,177),(121,188),(134,198),(148,200.5),(155,196),(150,187),(153,179),(160,178.5),(167,185),(172,197),(185,206),(200,207.5),(212,204),(220,195),(226,186),(234,185),(239,191),(232,199),(240,200),(252,190),(262,182),(272,182),(285,174),(300,169),(318,163),(345,160),(384,256),(0,256)]
m=Image.new('L',(sp.width*4,sp.height*4),0); ImageDraw.Draw(m).polygon([(x*K*4,y*K*4) for x,y in rim],fill=255); m=np.array(m.resize(sp.size,Image.LANCZOS))/255.
fr=crown.copy(); fr[...,3]=(crown[...,3]*m).astype('uint8')
LAY={'splash_back':Image.fromarray(crown),'splash_front':Image.fromarray(fr),'splash_steam':Image.fromarray(s2)}
for n,i in LAY.items():
    i.save(f'{O}/fx/pour_{n}.png'); M['assets'][f'pour_{n}']={'file':f'fx/pour_{n}.png','canvas':sp.size,'anchor':[round(196*K),round(222*K)],'anchor_note':'floor line, centre of the crown','px_per_KL':342,'upscaled':K,'order':'splash_back, pour_wide (bottom end at anchor y minus 12 px), splash_front, splash_steam','verdict':'use'}
# ---- purr
q={n:Image.open(f'{uifx.B}/batch11/purr_{n}.png').convert('RGBA') for n in ['0','1','2','3','4','5','full_a','full_b']}
a=np.array(q['0']).astype(int); m=(a[...,3]>200)&(a[...,0]>110)&(a[...,0]<200)&(a[...,1]>60)&(a[...,1]<140)&(a[...,2]<70)&(a[...,0]-a[...,1]<75); y,x=np.nonzero(m); c=np.array([129.,121.]); rr=86.
for _ in range(8):
    d=np.hypot(x-c[0],y-c[1]); k=abs(d-rr)<7; A_=np.c_[2*x[k],2*y[k],np.ones(k.sum())]; z=np.linalg.lstsq(A_,x[k]**2+y[k]**2,rcond=None)[0]; c=z[:2]; rr=math.sqrt(z[2]+c@c)
print('ring',c,rr)
yy,xx=np.mgrid[:256,:256]; dist=np.hypot(xx-c[0],yy-c[1])
fa,fb=np.array(q['full_a']),np.array(q['full_b']); mk=dist>rr-15
ang=np.degrees(np.arctan2(yy-c[1],xx-c[0]))
q['full_b']=Image.fromarray(np.where(mk[...,None],fb,fa))      # pips from full_b, face from full_a, so only the pips pulse
k=192/224.
for n,im in q.items():
    a=np.array(im).astype(np.float32); r_,g,b=a[...,0],a[...,1],a[...,2]
    pur=(dist<rr-16)&(r_>g+14)&(b>g+14)            # key-colour tint left on the whiskers
    l=a[...,:3].min(-1); 
    for ch,v in enumerate((1.0,.75,.7)): a[...,ch]=np.where(pur,l*v+8,a[...,ch])
    im=Image.fromarray(a.clip(0,255).astype('uint8'))
    o=im.convert('RGBa').transform((192*4,192*4),Image.AFFINE,(1/k/4,0,c[0]-96/k,0,1/k/4,c[1]-96/k),resample=Image.BICUBIC).resize((192,192),Image.LANCZOS).convert('RGBA'); q[n]=o
    o.save(f'{O}/hud/purr_{n}.png'); M['assets'][f'purr_{n}']={'file':f'hud/purr_{n}.png','canvas':[192,192],'anchor':[96,96],'screen_pt':64,'ring_radius_px':round(rr*k,1),'verdict':'use; face against tail is still Herman\'s choice'}
M['grade']={'qa_ref':'qa.md 3.1','formula':'sat 0.55 about Rec.601 luma, then 25% toward #8b8f96, then brightness 0.85; t mixes with the original','full':['idle','windup','slam','hurt','burp','ripped'],'half':['slump'],'none':['freed','sneeze'],'warning':'sack_drained/* already has the grade baked in. Use either sack/* with a shader or sack_drained/*, never both.'}
M['colour_match']='per-channel curve taking batch9 cream, shade, patch, shoe and ink medians to the batch3 medians'
M['sack_mood_map']={'fight':['sack_idle_1','sack_idle_2'],'burp (bunnies)':['sack_burp_1','sack_burp_2'],'cloud tell':'sack_windup','turned':['sack_ripped_1','sack_ripped_2'],'turned, on hurt':'sack_ripped_hurt','hurt and dazed':'sack_hurt','slump':'sack_slump','freed':['sack_sneeze_1','sack_sneeze_2','sack_freed'],'no app state yet':'sack_slam'}
M['gaps']=['pour: interim, usable. Body shading and highlight motion are computed from the delivered outline and ribbons; a drawn pour with a tapered spout end and its own splash would be better. 6 frames at 12 fps, loop exactly','needs redraw for mittens: none','pour_drip and pour_off have no Grok drawing; TeapotPainter asks for both','see verdicts for ripped_hurt and sneeze_2']
json.dump(M,open(f'{O}/manifest.json','w'),indent=1,default=lambda v:float(v))
# ---- previews
pv=O+'/previews/'; fight=['idle_1','idle_2','burp_1','burp_2','windup','slam','hurt','ripped_1','ripped_2','ripped_hurt','slump']
sheet([(n,F[n]) for n in fight+['sneeze_1','sneeze_2','freed']],pv+'1_sack_all_clean.png',5,.4)
sheet([(n+' drained + web',F[n+'*']) for n in fight]+[(n+' freed',F[n]) for n in('sneeze_1','sneeze_2','freed')],pv+'2_sack_all_game_grade.png',5,.4,'#2a5c66')
it=[]
for n in OLDM: it+=[(n+' before (batch 3)',old(n)),(n+' after',F[n])]
sheet(it,pv+'3_mittens_before_after.png',4,.5)
c=Image.new('RGBA',(1500,1000),'#2a5c66'); c.alpha_composite(Image.open(G+'/staging2/set/drawer_interior.png').convert('RGBA').resize((800,1000)),(700,0))
for j,x in enumerate((60,760)):
    sxy=(x,620)
    for st,src in ((0,P[j*2]),):
        bot=sxy[1]+round(222*K)-12; cx=sxy[0]+round(196*K); layer=Image.new('RGBA',c.size); layer.paste(src,(cx-128,bot-800)); layer.paste(src,(cx-128,bot-1600)); 
        t=Image.new('RGBA',c.size); t.paste(LAY['splash_back'],sxy); c=over(c,t); c=over(c,layer)
        for n in('splash_front','splash_steam'): t=Image.new('RGBA',c.size); t.paste(LAY[n],sxy); c=over(c,t)
c.alpha_composite(uifx.L('batch10/pour_wide_1'),(1230,-10)); c.alpha_composite(uifx.L('batch10/pour_splash'),(1110,740)); ImageDraw.Draw(c).text((1290,800),'as delivered',fill='white')
c.convert('RGB').save(pv+'4_pour.png')
c=Image.new('RGBA',(8*200,420),'#2a5c66'); ImageDraw.Draw(c).rectangle((0,210,1600,420),fill='#e8d3a4')
for i,(n,o) in enumerate(q.items()): c.alpha_composite(o,(i*200+4,8)); c.alpha_composite(o.resize((96,96),Image.LANCZOS),(i*200+4,260))
c.convert('RGB').save(pv+'5_purr.png')
def gif(fr,ms,out): fr=[f.convert('RGB') for f in fr]; fr[0].save(out,save_all=True,append_images=fr[1:],duration=ms,loop=0)
def g(n,star=True):
    c=Image.new('RGBA',SIZE,'#2a5c66'); c.alpha_composite(F[n+'*'] if star else F[n]); return c.resize((446,466),Image.LANCZOS)
gif([g(x) for x in 'idle_1 idle_2 idle_1 idle_2 burp_1 burp_1 burp_2 burp_2 idle_1 hurt idle_2 ripped_1 ripped_2 ripped_1 ripped_hurt ripped_1 slump slump'.split()]+[g(x,False) for x in 'sneeze_1 sneeze_1 sneeze_2 freed freed freed'.split()],280,pv+'6_sack_flip.gif')
fr=[]
for i in range(6):
    c=Image.new('RGBA',(300,800),'#2a5c66'); c.alpha_composite(P[i],(22,0)); fr.append(c.resize((150,400)))
gif(fr,83,pv+'7_pour_loop.gif')
