import json
from PIL import Image, ImageChops
m=json.load(open('staging/group1/manifest.json'))
for a in m['assets']:
    if a['name'] in('baked/mill.png',): print(json.dumps(a)[:1500])
m=json.load(open('staging/group2/manifest.json'))
for a in m['assets']:
    if a['name'] in('touch_jump','title_screen_nosub','touch_stick_ring'): print(json.dumps(a)[:700])
m=json.load(open('staging/group0/manifest.json'))
print(json.dumps(m['units'])[:600]); print(json.dumps(m['wall_sequence'])[:500]); print(json.dumps(m['notes'])[:1200])
a=Image.open('staging/group2/title_screen_en.png').convert('RGB');b=Image.open('staging/group2/title_screen_nosub.png').convert('RGB')
print('diff bbox',ImageChops.difference(a,b).point(lambda v:255 if v>12 else 0).getbbox())
