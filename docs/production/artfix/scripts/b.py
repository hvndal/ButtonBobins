import os,re,glob,json,subprocess,math
from PIL import Image,ImageDraw,ImageChops,ImageStat
R='/home/user/ButtonBobins'; S='/tmp/claude-0/s/310881475680/scratchpad'; P=S+'/pack/Art/Pack'; O=S+'/artfix/sheets'
app=json.load(open(R+'/ButtonBobbin/Resources/Level1/art.json'))
sw={f:open(f).read() for f in glob.glob(R+'/ButtonBobbin/**/*.swift',recursive=True)}
s=''.join(sw.values())
dyn=re.compile(r'"(%s)"')
nohit=[k for k in app if '"%s"'%k not in s and not re.search(r'"%s\\\('%re.escape(re.sub(r'[^_]+$','',k)),s) ]
print('app art.json keys with no literal/prefix ref:',nohit)
git=subprocess.check_output(['git','-C',R,'ls-tree','-r','--name-only','origin/cursor/cuphead-pinocchio-art-pack-019b','Art/Pack']).decode().split()
loc=[os.path.relpath(f,S+'/pack') for f in glob.glob(P+'/**/*',recursive=True) if os.path.isfile(f)]
print('branch',len(git),'local',len(loc),'missing',len(set(git)-set(loc)))
print('other images:',[f for f in subprocess.check_output(['git','-C',R,'ls-files']).decode().split() if f.lower().endswith(('.png','.jpg','.webp','.svg','.jpeg','.pdf')) and not f.startswith(('Art/Reference','Art/Gen','web-playtest/assets/art','ButtonBobbin/Resources'))])
# plate provenance
def sm(p): return Image.open(p).convert('RGB').resize((64,36))
plates=glob.glob(P+'/0[478]*/*.png')+glob.glob(P+'/04_level_art/filtered/*.png')
for f in sorted(glob.glob(R+'/web-playtest/assets/art/acts/wall_*.webp')+[R+'/web-playtest/assets/art/act1/bg_stove.webp',R+'/web-playtest/assets/art/bg_window.png']):
    a=sm(f); best=min(plates,key=lambda p:sum(ImageStat.Stat(ImageChops.difference(a,sm(p))).mean))
    print(os.path.basename(f),'<-',os.path.basename(best),round(sum(ImageStat.Stat(ImageChops.difference(a,sm(best))).mean)/3,1))
# cutouts on magenta
T=P+'/transparent_sprites'
for pre in ['01_','02_','03_','05_','09_','10_','11_','12_','13_','14_','15_']:
    L=sorted(glob.glob(T+'/'+pre+'*'))
    cw,ch=640,260; cols=3; rows=math.ceil(len(L)/cols)
    C=Image.new('RGB',(cw*cols,ch*rows),(200,0,200)); d=ImageDraw.Draw(C)
    for i,f in enumerate(L):
        im=Image.open(f).convert('RGBA').crop((0,110,1280,610)).resize((640,250),Image.LANCZOS)
        x,y=(i%cols)*cw,(i//cols)*ch; C.paste(im,(x,y+10),im); d.text((x+3,y),os.path.basename(f).split('__')[1].replace('_transparent.png',''),fill='white')
    C.save(O+'/mag_'+pre+'cut.png')
