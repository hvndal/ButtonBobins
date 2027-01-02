import sys; sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/artfix/g1_scripts')
from common import *
# crops of candidate cuts on a dark ground, to judge holes and stray pieces
cells=[('fx03 f2',frame('fx_03',1)),('fx03 f3',frame('fx_03',2)),('fx01 f2',frame('fx_01',1)),('fx01 f3',frame('fx_01',2)),
('wpn10 f3 x',sheet('wpn_10').crop((590,177,900,470))),('wpn10 f4',sheet('wpn_10').crop((896,150,1270,470))),('wpn13',sheet('wpn_13').crop((300,250,660,470))),('wpn17 f1',sheet('wpn_17').crop((40,200,300,520))),
('wpn08 f1',frame('wpn_08',0)),('wpn15 f2',frame('wpn_15',1)),('wpn05 f3',frame('wpn_05',2)),('fx10 web',frame('fx_10',1)),
('r22 web',Image.open(REF+'22-platform-kit-acts-iii-v.png').convert('RGBA').crop((1828,952,2028,1188))),('r21 rope',Image.open(REF+'21-platform-kit-acts-i-ii.png').convert('RGBA').crop((0,940,700,1100))),('r21 pin',Image.open(REF+'21-platform-kit-acts-i-ii.png').convert('RGBA').crop((730,720,1100,960))),('r20',Image.open(REF+'20-throwables-pickups-prop-sheet.png').convert('RGBA'))]
S=Image.new('RGBA',(1600,1600),(30,52,66,255)); d=ImageDraw.Draw(S)
for k,(n,im) in enumerate(cells):
    s=min(1.6,390/im.width,380/im.height); im=im.resize((int(im.width*s),int(im.height*s)))
    x,y=(k%4)*400,(k//4)*400; S.alpha_composite(im,(x+5,y+16)); d.text((x+5,y+3),n,fill=(255,230,180))
S.save('/tmp/claude-0/s/310881475680/scratchpad/artfix/g1_work/look.png')
