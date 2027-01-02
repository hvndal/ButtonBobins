import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from PIL import ImageDraw
OUT="/tmp/claude-0/s/310881475680/scratchpad/artfix/"
A=json.load(open(APP+'art.json')); K=200
gun=Image.open(OUT+'staging/group1/baked/mill.png').resize((int(.66*K),)*2,Image.LANCZOS).rotate(-90,resample=Image.BICUBIC)
mz=Image.open(OUT+'staging/group1/fx/muzzle_pepper.png').resize((int(.5*K),)*2,Image.LANCZOS)
names=['rider_run_1','rider_run_2','rider_run_3','rider_run_4','rider_idle_1','rider_idle_3','rider_idle_4','rider_jump_1','rider_jump_2','rider_jump_3','rider_throw_2','rider_throw_3','rider_dash_1','rider_dash_2','rider_dash_3','rider_skid','rider_hurt_1','rider_fidget_1','rider_fidget_3','button_carry_1']
AT={'rider_throw_3':(-.09,.53),'rider_jump_3':(-.11,.55),'rider_jump_1':(-.03,.54),'rider_hurt_1':(-.1,.45)}
S=Image.new('RGBA',(5*360,4*330),(30,52,66,255)); d=ImageDraw.Draw(S)
for i,n in enumerate(names[:19]):
    e=A[n]; s=1.35/e['ref']*K; im=Image.open(APP+e['file']).convert('RGBA').resize((round(e['w']*s),round(e['h']*s)))
    ox,feet=(i%5)*360+150,(i//5)*330+310
    S.alpha_composite(im,(int(ox-e['ax']*s),int(feet-(e['ay']+e['h'])*s)))
    gx,gy=AT.get(n,(-.015,.52))
    S.alpha_composite(gun,(int(ox+gx*K-gun.width/2),int(feet-gy*K-gun.height/2)))
    S.alpha_composite(mz,(int(ox+.80*K-mz.width/2),int(feet-.675*K-mz.height/2)))
    d.text(((i%5)*360+4,(i//5)*330+4),n,fill='white')
S.save(OUT+'g1_work/poses.png')
