import json,sys
from PIL import Image
import numpy as np
for g in ['group0','group1','group2']:
    m=json.load(open('staging/%s/manifest.json'%g))
    print('==',g,type(m).__name__, list(m.keys())[:12] if isinstance(m,dict) else len(m))
    items=m if isinstance(m,list) else m.get('assets') or m.get('items') or m
    if isinstance(items,dict): items=[dict(v,_k=k) for k,v in items.items() if isinstance(v,dict)]
    for a in items[:400]:
        if not isinstance(a,dict): continue
        keys={k:a[k] for k in a if any(s in k.lower() for s in ('scale','file','name','_k','kl','native','upscale'))}
        print(json.dumps(keys)[:230])
for i in range(16):
    im=np.asarray(Image.open('staging/group0/wall/wall_%02d.png'%i).convert('L'))/255.
    print('wall_%02d max %.2f p99 %.2f mean %.2f'%(i,im.max(),np.percentile(im,99),im.mean()))
