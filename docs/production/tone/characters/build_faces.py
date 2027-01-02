"""Cuts the expression overlays for Button and Bobbin from drawings already in the repo. Run: python3 -I build_faces.py"""
import sys;sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/characters/work')
from face import *
OUT=C+'faces/';art={};rep=[]
SKIP={('fall','lid'):'the scarf sits over the cheek: use set or grit',('fall','wide'):'the frame is already drawn worried',('skid','wide'):'the frame is already drawn alarmed',
 ('aim_down','grit'):'jaw is hidden behind the scarf: use half',('flutter_aim_down','grit'):'jaw too short for the mouth: use half',('flutter_aim_down','wide'):'jaw too short for the mouth: use half'}
SUF=dict(set='set',grit='grit',lid='half',wide='wide')
def put(who,n,ex,new,base):
    o=overlay(base,new);ys,xs=np.nonzero(o[...,3]>0);x0,y0,x1,y1=max(xs.min()-1,0),max(ys.min()-1,0),min(xs.max()+2,o.shape[1]),min(ys.max()+2,o.shape[0]);b=A[f'{who}4_{n}'];nm=f'{who}4_{n}_{SUF[ex]}'
    save(o[y0:y1,x0:x1],OUT+nm+'.png');art[nm]=dict(file=f'faces/{nm}.png',w=int(x1-x0),h=int(y1-y0),ref=b['ref'],ax=round(b['ax']-int(x0),2),ay=round(b['ay']+b['h']-int(y1),2),box=0)
for n in RB:
    b=load(ST+f'button/button4_{n}.png');T=reg(n)
    for e in DON:
        if (n,e) in SKIP:continue
        put('button',n,e,button_face(b,T,e,n_=n),b)
for n in BL:
    b=load(ST+f'bobbin/bobbin4_{n}.png')
    for e in ['set','grit','lid','wide']:
        if (n,e) in SKIP:continue
        put('bobbin',n,e,bob_face(b,n,e),b)
json.dump(dict(art=art,skipped={f'{a}_{SUF[b]}':v for (a,b),v in SKIP.items()}),open(C+'work/faces.json','w'),indent=1);print(len(art))
