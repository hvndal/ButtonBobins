import json, numpy as np
from PIL import Image, ImageDraw
R='/home/user/ButtonBobins/ButtonBobbin/Resources/Level1'
J=json.load(open(R+'/art.json')); M=json.load(open('staging/manifest.json'))['assets']
S=200; Y1=4.9572; Hpx=round(5.832*S)
def yp(y): return (Y1-y)*S
def over(c,im,x,y):
    t=Image.new('RGBA',c.size); t.paste(im,(round(x),round(y))); c.alpha_composite(t)
def bg(width_kl,start=0):
    c=Image.new('RGBA',(round(width_kl*S),Hpx),(20,24,30,255))
    w=5.363636
    for i in range(int(width_kl/w)+2):
        a=J[f'wall_{start+i}']; im=Image.open(R+'/'+a['file']).convert('RGBA').resize((round(w*S),Hpx))
        over(c,im,i*w*S,0)
    cs=Image.open(R+'/'+J['counter_strip']['file']).convert('RGBA'); hh=round(-(-0.879)*S)
    cs=cs.resize((round(cs.width*hh/cs.height),hh))
    for x in range(0,c.width,cs.width): over(c,cs,x,yp(0))
    return c
def kit(c,name,xkl,feet=0.0):
    a=J[name]; im=Image.open(R+'/'+a['file']).convert('RGBA'); s=1.35/a['ref']*S
    im=im.resize((round(a['w']*s),round(a['h']*s)),Image.LANCZOS)
    over(c,im,xkl*S-a['ax']*s, yp(feet)-a['ay']*s-im.height)
def sprite(c,path,xkl,ykl,anchor,ppk,rot=0):
    im=Image.open('staging/'+path).convert('RGBA'); s=S/ppk
    im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    over(c,im,xkl*S-anchor[0]*s,yp(ykl)-anchor[1]*s)
def text(c,x,y,t): ImageDraw.Draw(c).text((x*S,y),t,fill=(255,240,200))
PPK=342
def rider(c,p,x,gun='mill_full_a',flash=True,shot=True):
    a=M[f'rider_aim_{p}']
    sprite(c,f'composite/rider_aim_{p}__{gun}.png',x,0,a['anchor'],PPK)
    mx,my=a['muzzle_KL']; th=np.radians(a['gun_angle_deg'])
    if flash:
        f=M['flash_lv2']; sprite(c,f['file'],x+mx+0.18*np.cos(th),my+0.18*np.sin(th),f['anchor'],PPK)
# row preview: kit frame then five aims
c=bg(12.4); kit(c,'rider_run_1',1.0); rider(c,'fwd',3.2,flash=False); kit(c,'rider_idle_1',5.6); rider(c,'upfwd',7.8,'mill_half_a',flash=False); kit(c,'rider_run_2',10.6)
c.convert('RGB').save('staging/preview_aim_vs_kit.png')
c=bg(12.4,2)
for i,p in enumerate(['fwd','upfwd','up','downfwd','down']): rider(c,p,1.2+2.4*i,flash=False); text(c,0.6+2.4*i,Hpx-24,p)
c.convert('RGB').save('staging/preview_aim_all.png')
c=bg(12.4,4)
for i,p in enumerate(['fwd','upfwd','up','downfwd','down']):
    rider(c,p,1.2+2.4*i,'mill_lv3',flash=False); a=M[f'rider_aim_{p}']; mx,my=a['muzzle_KL']; th=np.radians(a['gun_angle_deg'])
    f=M['flash_lv2']; sprite(c,f['file'],1.2+2.4*i+mx+0.18*np.cos(th),my+0.18*np.sin(th),f['anchor'],PPK)
    b=M['pepper_shot_lv3']; im=Image.open('staging/'+b['file']).convert('RGBA'); k=S/PPK
    im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS); ax,ay=b['anchor'][0]*k,b['anchor'][1]*k
    pad=Image.new('RGBA',(400,400)); pad.paste(im,(round(200-ax),round(200-ay))); pad=pad.rotate(a['gun_angle_deg'],resample=Image.BICUBIC)
    for d in (0.55,1.0): over(c,pad,(1.2+2.4*i+mx+d*np.cos(th))*S-200,yp(my+d*np.sin(th))-200)
c.convert('RGB').save('staging/preview_aim_flash.png')
c=bg(12.4,6); kit(c,'rider_idle_1',1.2)
x=2.6
for n in ['button_shot_lv2','button_shot_lv3','pepper_shot_lv2','pepper_shot_lv3']:
    a=M[n]; sprite(c,a['file'],x,1.2,a['anchor'],PPK); text(c,x-0.4,Hpx-200,n); x+=1.0
for n in ['flash_lv2','flash_lv3']:
    a=M[n]; sprite(c,a['file'],x+0.2,1.2,a['anchor'],PPK); text(c,x-0.2,Hpx-200,n); x+=1.2
y=2.9; x=0.6
for n in ['mill_crank_a','mill_crank_b','mill_full_a','mill_half_a','mill_empty_a','mill_lv2','mill_lv3']:
    a=M[n]; sprite(c,a['file'],x+0.6,y,a['anchor_muzzle'],PPK); text(c,x,int(yp(y))+30,n); x+=1.05
sprite(c,M['mill_pickup']['file'],10.6,0,M['mill_pickup']['anchor'],PPK); sprite(c,M['mill_tossed']['file'],9.6,1.3,M['mill_tossed']['anchor'],PPK)
x=0.9
for n in ['0','1','2','3','4','5','full_a','full_b']:
    a=M['purr_'+n]; sprite(c,a['file'],x,4.4,a['anchor'],128/0.64*1.0); x+=0.8
c.convert('RGB').save('staging/preview_gun_fx_hud.png')
def sack(c,n,x):
    a=M['sack_'+n]; sprite(c,a['file'],x,0,a['anchor'],a['px_per_KL']); text(c,x-0.3,20,n)
c=bg(12.4,12); kit(c,'rider_run_1',1.2)
for i,n in enumerate(['idle_1','idle_2','windup','slam']): sack(c,n,3.7+2.5*i)
c.convert('RGB').save('staging/preview_sack_a.png')
c=bg(12.4,12); kit(c,'rider_idle_1',1.2)
for i,n in enumerate(['hurt','slump','freed']): sack(c,n,4+3*i)
c.convert('RGB').save('staging/preview_sack_b.png')
