import os,re,glob,json
R='/home/user/ButtonBobins'; W=R+'/web-playtest'
js={os.path.basename(f):open(f).read() for f in glob.glob(W+'/*.js') if not f.endswith('art.js')}
man=open(W+'/art.js').read()
names=dict((s,n) for n,s in re.findall(r'"([\w]+)": \{\s*"src": "assets/art/([^"]+)"',man))
app=json.load(open(R+'/ButtonBobbin/Resources/Level1/art.json'))
swift=''.join(open(f).read() for f in glob.glob(R+'/ButtonBobbin/**/*.swift',recursive=True))
unl=[];unu=[]
for d in ['','act1/','acts/','kit/']:
    for f in sorted(glob.glob(W+'/assets/art/'+d+'*')):
        if os.path.isdir(f): continue
        rel=d+os.path.basename(f); n=names.get(rel)
        if not n: unl.append(rel); continue
        stem=re.sub(r'_?\d+$','',n)
        hit=[k for k,v in js.items() if re.search(r"['\"]"+n+r"['\"]|\b"+n+r":",v) or (stem!=n and re.search(r"['\"]"+stem+r"_?['\"]",v))]
        if not hit: unu.append((rel,'in app bundle' if n in app else ''))
print('not in manifest:',unl); print('in manifest, no literal web ref:',unu)
