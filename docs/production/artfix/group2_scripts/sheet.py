import glob
from PIL import Image,ImageDraw
D='/tmp/claude-0/s/310881475680/scratchpad/artfix/staging/group2/'
fs=sorted(f for f in glob.glob(D+'*.png') if 'preview' not in f)
cols=6;S=Image.new('RGB',(cols*260,((len(fs)+cols-1)//cols)*220),(38,62,78));d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGBA'); t=im.copy(); t.thumbnail((250,195))
    if max(t.size)<110: t=t.resize((t.width*2,t.height*2))
    x,y=(i%cols)*260,(i//cols)*220; S.paste(t,(x+5,y+5),t); d.text((x+5,y+205),f[len(D):],fill=(255,255,255))
S.save('/tmp/claude-0/s/310881475680/scratchpad/artfix/work/g2_sheet.png')
