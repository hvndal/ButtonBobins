import sys,json
from PIL import Image
base,A,out=sys.argv[1:4]
J=json.load(open(base+'/staging/rig.json')); art=J['art']; R=J['rig']
PX=300/1.35  # px per KL
def spr(name,k=1.0):
    a=art[name]; im=Image.open(base+'/staging/'+a['file']).convert('RGBA'); s=300/a['ref']*k
    im2=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.LANCZOS)
    return im2,a['ax']*s,(a['h']+a['ay'])*s   # anchor x, anchor y from top
def put(C,name,x,y,k=1.0):
    im,ax,ay=spr(name,k); C.alpha_composite(im,(round(x-ax),round(y-ay)))
def pair(C,ox,gy,bf,pose,key,k,drop,gunk=1.0):
    b=R['button'][bf]; sx,sy=b['saddle']; n=R['nudge'][bf][key]
    bx=ox+(sx+n[0])*PX*k; by=gy-((sy+n[1])*k-drop)*PX
    p=R['bobbin'][pose]
    put(C,p['body'],bx,by); put(C,b['art'] if isinstance(b['art'],str) else b['art'],ox,gy,k)
    g=p['grip']; gx=bx+g[0]*PX; gyy=by-g[1]*PX
    put(C,'mill4_a',gx,gyy); put(C,p['arms'],bx,by)
W=420;H=430;gy=400
cases=[('run_1','aim_fwd','front'),('run_2','fire_fwd','front'),('idle_1','seat_1','front'),('rise','aim_fwd','front'),('skid','aim_fwd','front')]
C=Image.new('RGBA',(W*len(cases),H*3),(38,62,72,255))
sh=['rider_run_1','rider_run_2','rider_idle_1','rider_jump_1','rider_skid']
SA=json.load(open('/home/user/ButtonBobins/ButtonBobbin/Resources/Shared/art.json'))
for i,(bf,pose,key) in enumerate(cases):
    a=SA[sh[i]]; im=Image.open(A+'/'+sh[i]+'.webp').convert('RGBA'); s=300/a['ref']
    im=im.resize((round(im.width*s),round(im.height*s)))
    C.alpha_composite(im,(round(i*W+200-a['ax']*s),round(gy-(a['h']+a['ay'])*s)))
    try:
        if pose.startswith('seat'):
            b=R['button'][bf]; sx,sy=b['saddle']; n=R['nudge'][bf][key]
            for row,(k,drop) in enumerate([(1.0,0),(1.0,0.10)]):
                put(C,R['bobbin'][pose]['body'] if isinstance(R['bobbin'][pose],dict) and 'body' in R['bobbin'][pose] else 'bobbin4_seat_1',i*W+200+(sx+n[0])*PX*k,gy+H*(row+1)-((sy+n[1])*k-drop)*PX)
                put(C,b['art'],i*W+200,gy+H*(row+1),k)
        else:
            pair(C,i*W+200,gy+H,bf,pose,key,1.0,0)
            pair(C,i*W+200,gy+H*2,bf,pose,key,1.0,0.10)
    except Exception as e: print(bf,pose,repr(e))
for r in range(3):
    for x in range(0,C.width,4): C.putpixel((x,gy+H*r),(255,80,80,255))
    for x in range(0,C.width,8): C.putpixel((x,round(gy+H*r-1.24*PX)),(255,255,0,255))
C.convert('RGB').save(out)
print(json.dumps(R['button']['run_1'])[:300]); print(json.dumps(R['bobbin']['aim_fwd'])[:300]); print(json.dumps(R['bobbin']['seat_1'])[:300])
