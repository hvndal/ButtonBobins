import sys,json
from PIL import Image
import numpy as np
base=sys.argv[1]; A=sys.argv[2]
def fur(path):
    im=np.array(Image.open(path).convert('RGBA')).astype(int)
    r,g,b,a=[im[...,i] for i in range(4)]
    m=(a>250)&(r>200)&(g>180)&(b>140)&(r-b<80)&(r-b>5)
    px=im[m][:,:3]
    return tuple(np.median(px,axis=0).astype(int)), int(m.sum())
for n in ['staging/bobbin/bobbin4_aim_fwd.png','staging/bobbin/bobbin4_seat_1.png','staging/bobbin/bobbin4_flutter_aim_fwd.png','staging/bobbin/bobbin4_fire_up.png']:
    print(n,fur(base+'/'+n))
for n in ['rider_run_1.webp','rider_idle_1.webp','bobbin_flutter.webp','bobbin_stand.webp']:
    print(n,fur(A+'/'+n))
# gif frames
g=Image.open(base+'/staging/proof/proof_844x390.gif'); print('gif frames',g.n_frames,g.size,g.info.get('duration'))
r=json.load(open(base+'/staging/rig.json'))['rig']
print(list(r.keys()))
for k in r:
    if k not in('button','bobbin','nudge','gun'): print(k, json.dumps(r[k])[:400])
print('nudge',json.dumps(r['nudge'])[:900])
print({k:v.get('saddle') for k,v in r['button'].items()})
