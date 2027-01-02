"""Animated proof from rig.json only. 12 drawings a second, 24 pictures a second."""
import sys;sys.path.insert(0,"/tmp/claude-0/s/310881475680/scratchpad/rig/scripts")
from draw import *
from PIL import ImageDraw,ImageFont
import subprocess,os
RR='/tmp/claude-0/s/310881475680/scratchpad/rig/';L1=RR+'repo/ButtonBobbin/Resources/Level1/';VH=5.832
WA=json.load(open(L1+'art.json'))
INK=np.array([28,26,43,255])/255
class Scene:
    def __init__(s,W,H):
        s.W,s.H,s.P=W,H,H/VH;s.tiles=[cv2.resize(np.array(Image.open(L1+WA[f'wall_{i}']['file']).convert('RGB')).astype(np.float32)/255,(round(5.3636*s.P)+1,H),interpolation=cv2.INTER_AREA) for i in(0,1)]
        c=np.array(Image.open(SH+'art/counter_strip.png').convert('RGB')).astype(np.float32)/255;s.st=cv2.resize(c[:,5:-5],None,fx=s.P/40,fy=s.P/40,interpolation=cv2.INTER_LINEAR)
    def bg(s,cam):
        o=np.zeros((s.H,s.W,3),np.float32);tw=5.3636*s.P;off=-(cam*s.P*.5);i=int(-off//tw)
        while off+i*tw<s.W:
            x=round(off+i*tw);t=s.tiles[i%2];a,b=max(0,x),min(s.W,x+t.shape[1])
            if b>a:o[:,a:b]=t[:,a-x:b-x]
            i+=1
        gy=round(s.H-.8792*s.P);h=s.H-gy;sw=s.st.shape[1];f=int(cam*s.P)%sw
        r=np.concatenate([s.st]*(s.W//sw+3),1)[:,f:f+s.W];o[gy:]=r[:h];k=max(1,round(.02*s.P));o[gy-k:gy+k]=INK[:3];return o
SC=[]   # (label, seconds, state, aim, side, firing)
for a in('fwd','upfwd','up'):SC.append((f'run + shoot {a} ({ANG[a]})',1.34,'run',a,1))
SC.append(('run, no gun',1.0,'run',None,1))
SC+=[('run + back aim',1.0,'run','fwd',-1),('run + back aim up-forward',1.0,'run','upfwd',-1),('skid',.5,'skid','fwd',1),('idle, blink, no gun',2.4,'idle',None,1),('idle + shoot fwd',1.0,'idle','fwd',1)]
for a in ANG:SC.append((f'jump, fall, land + shoot {a}',1.2,'jump',a,1))
SC+=[('jump, no gun',1.1,'jump',None,1)]
for a in ANG:SC.append((f'flutter + shoot {a}',.9,'fly',a,1))
FPS=24
def frames(S,sel=None,cap=True):
    x=4.0;t=0;ph=0;shots=[];pv=None;lag=0;n=0;ob=(0,0)
    font=ImageFont.load_default(size=max(11,S.H//30))
    for lab,dur,st,aim,side in SC:
        pv=None
        for i in range(round(dur*FPS)):
            u=i/FPS;v=dict(run=2.81,skid=2.81*max(0,1-u/.5),idle=0,jump=2.2,fly=1.6)[st];x+=v/FPS;t+=1/FPS;ph+=12/FPS*(v>0)
            y=0;sq=1
            c=RIG['cycle']
            if st=='run':b=c[int(ph)%4]
            elif st=='skid':b='skid'
            elif st=='idle':b=['idle_1','idle_2'][int(u/.35)%2]
            elif st=='jump':
                T=.95;y=max(0,2.1*(1-(2*u/T-1)**2)) if u<T else 0;b='rise' if u<T/2 else('fall' if u<T else 'land')
                if u>=T:sq=1-.18*max(0,1-(u-T)/.2)**2
            shoot=aim is not None;k=u%(1/3.);fire=shoot and k<.125;gun='mill4_'+'ab'[int(u*3)%2]
            kick=max(0,1-k*15/1) if fire else 0
            cam=x-3.6;V=View(S.W,S.H,S.P,-cam*S.P,S.H-.8792*S.P,S.bg(cam))
            # contact shadow
            sh=np.zeros((S.H,S.W),np.float32);w=1.7*max(.5,1-(y+(1.3 if st=='fly' else 0))/5)/2;cv2.ellipse(sh,(round(V.ox+x*S.P),round(V.oy)),(round(w*S.P),round(w*.24*S.P)),0,0,360,.45,-1,cv2.LINE_AA);V.im[...,:3]*=1-sh[...,None]
            if st=='fly':
                fy=.9+.12*math.sin(u*5);mz=flutter(V,aim,int(u/.14)%2,side=side,x=x,y=fy,gun=gun,kick=kick)
            else:
                am=aim
                if b=='land' and aim in('down','downfwd'):am='fwd'      # grounded: the game drops the down aims
                if am:pose=('fire_' if fire and am in RIG['firePoses'] else 'aim_')+am
                else:pose='seat_1' if int(u/.7)%2==0 or st!='idle' else 'seat_2'
                if b!=pv:
                    air=pv in('rise','fall') and b in('rise','fall')
                    if air:o0,o1=place(pv,am or 'seat',side),place(b,am or 'seat',side);ob=(o0[0]-o1[0],o0[1]-o1[1]);lag=0
                    else:lag=lagOf(pv,b,am or 'seat',side) if pv and not(am!=aim) else 0;ob=(0,0)
                    pv=b;lt=t
                L=lag if t-lt<1/12-1e-6 else 0;e=max(0,1-(t-lt+1/FPS)/RIG['airEaseS']);of=(ob[0]*e,ob[1]*e)
                bl=RIG['button'][b].get('blink') if st=='idle' and .9<u<1.02 or st=='run' and aim=='up' and .6<u<.7 else None
                mz=pair(V,b,pose,am,side=side,x=x,y=y,lag=L,gun=gun,kick=kick,sq=sq,blink=bl,blinkB=st=='idle' and aim is None and 1.5<u<1.62,off=of)
            an_=ANG[am if st!='fly' else aim] if aim else 0
            if fire and mz and k<1/FPS-1e-6:
                for j in range(5):
                    th=math.radians(an_+(j-2)*10);shots.append([mz[0],mz[1],side*math.cos(th)*6.2,math.sin(th)*6.2,0])
            for s in shots:
                s[0]+=s[2]/FPS;s[1]+=s[3]/FPS;s[4]+=1
                if s[4]<2:continue      # still inside the flash: dark pellets behind the star were the 'purple cloud'
                p=(round(V.ox+s[0]*S.P),round(V.oy-s[1]*S.P));cv2.circle(V.im,p,round(.1*S.P),tuple(map(float,INK)),-1,cv2.LINE_AA);cv2.circle(V.im,p,max(1,round(.07*S.P)),(.45,.3,.22,1),-1,cv2.LINE_AA)
            shots=[s for s in shots if s[4]<12 and s[1]>0]
            if fire and mz and k<.085:
                FL=RIG['flash'];nm=FL['frames'][0 if k<.05 else 1];wd=FL['widthKL']*(1 if k<.05 else .6);e=tex(nm);z=wd*S.P/e.shape[1];an=math.radians(an_ if side>0 else 180-an_)
                h,w=e.shape[:2];c,sn=math.cos(an)*z,math.sin(an)*z;r=(wd/2-FL['tailKL'])*S.P;X=V.ox+mz[0]*S.P+math.cos(an)*r;Y=V.oy-mz[1]*S.P-math.sin(an)*r
                q=cv2.resize(e,None,fx=z,fy=z,interpolation=cv2.INTER_AREA);h,w=q.shape[:2];c,sn=math.cos(an),math.sin(an)
                M=np.float32([[c,sn,X-c*w/2-sn*h/2],[-sn,c,Y+sn*w/2-c*h/2]]);o=np.clip(cv2.warpAffine(q,M,(S.W,S.H)),0,1);V.im=V.im*(1-o[...,3:])+o
            im=V.out()
            if cap:d=ImageDraw.Draw(im);d.text((10,6),lab,font=font,fill=(255,244,224),stroke_width=2,stroke_fill=(28,26,43))
            yield lab,st,aim,i,x-cam,y,im
if __name__=='__main__':
    ST=RR+'staging/proof/';os.makedirs(ST,exist_ok=True)
    S=Scene(1688,780);ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1688x780','-r','24','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18',ST+'proof_1688x780.mp4'],stdin=subprocess.PIPE)
    strip={}
    for f in frames(S):
        ff.stdin.write(np.array(f[-1]).tobytes());strip.setdefault(f[0],[]).append(f)
    ff.stdin.close();ff.wait()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',ST+'proof_1688x780.mp4','-vf','fps=12,scale=844:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle','-loop','0',ST+'proof_844x390.gif'],check=True)
    def mk(labs,step,cols,out,box):
        rows=[]
        for l in labs:
            fs=strip[l][::step][:cols];cells=[]
            for f in fs:
                cx=round(f[4]*S.P);c=f[-1].crop((cx-box[0],780-box[1],cx+box[2],780));ImageDraw.Draw(c).line((c.width-1,0,c.width-1,c.height),fill=(20,20,20));cells.append(c)
            r=Image.new('RGB',((box[0]+box[2])*cols,box[1]))
            for i,c in enumerate(cells):r.paste(c,(i*c.width,0))
            ImageDraw.Draw(r).text((6,4),l,font=ImageFont.load_default(size=18),fill=(255,244,224),stroke_width=2,stroke_fill=(28,26,43));rows.append(r)
        o=Image.new('RGB',(rows[0].width,box[1]*len(rows)))
        for i,r in enumerate(rows):o.paste(r,(0,i*box[1]))
        o.save(ST+out)
    L=[s[0] for s in SC]
    pick=lambda *k:[l for l in L if l.startswith(k)]
    mk(pick('run'),2,8,'strip_run.png',(130,420,150));mk(pick('skid','idle','jump, no gun'),4,8,'strip_idle_skid_jump.png',(130,700,150));mk(pick('jump, fall'),3,10,'strip_air.png',(140,760,140));mk(pick('flutter'),3,7,'strip_flutter.png',(150,620,160))
    strip[L[0]][7][-1].save(ST+'screen_run.png')
