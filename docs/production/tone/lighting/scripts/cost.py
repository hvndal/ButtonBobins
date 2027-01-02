"""Fill (quad area / screen area, clipped sizes ignored) and node count of what the recipe adds, from the proof scenes' own sizes. Not a timing."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/lighting/scripts')
from lit import *; import s1_drawer as A,s2_window as B,s3_bunny as C,s4_sack as D
AR=W*H; disc=lambda r:(2*r*S)**2/AR; cast=lambda s,k:s.w*s.h*k*k/AR; con=lambda w:w*S*1.28*w*S*.3/AR; rim=lambda s:2*s.w*s.h/AR; flo=lambda w,h:w*S*h*S/AR
sh=2.15*TW*GY/AR
R={'Drawer':[('vignette',1),('shaft',(840-60)*GY/AR),('wall lamp x2',disc(4.6)),('halo',disc(3.0)),('inner halo',disc(.95)),('cast',cast(A.pair,1.35)),('cast',cast(A.bun,1.55)),('contact',con(1)),('contact',con(1.35)),('contact',con(1.6)),('floor lamp',flo(7.2,.8)),('floor moon',flo(3.6,.3))]+[('rim*',rim(s)) for s in[A.pair,A.bun]+A.cogs],
'Window':[('vignette',1),('shaft',sh),('halo',disc(1.5)),('cone',4.1*S*2.8*S/AR),('core',disc(.5)),('cast',cast(B.pair,1.3)),('cast',cast(B.moth,1.35)),('contact',con(1.6)),('floor panes',flo(4.8,.27)),('floor lamp',flo(5.2,.8))]+[('rim*',rim(s)) for s in[B.pair,B.moth,B.rib]+B.cog],
'Bunnies':[('vignette',1),('halo',disc(1.7)),('muzzle',disc(1.3)),('hit',disc(1.0)),('shot',disc(.45)),('shot',disc(.45)),('cast',cast(C.pair,1.5)),('cast',cast(C.b1,1.6)),('cast',cast(C.b2,1.5)),('cast',cast(C.b3,1.45))]+[('contact',con(w)) for w in(1.6,1.1,1.35,1.7)]+[('floor lamp',flo(8.4,.8)),('floor muzzle',flo(4,.8))]+[('rim*',rim(s)) for s in(C.pair,C.b1,C.b2,C.b3)],
'Sack':[('vignette',1),('shaft',sh),('muzzle',disc(1.5))]+[('shot',disc(.45))]*3+[('cast',cast(D.sack,1.38))]+[('contact',con(w)) for w in(1.6,3.0,1.1,1.6)]+[('floor panes',flo(4.8,.27))]+[('rim*',rim(s)) for s in(D.pair,D.sack,D.fl1,D.fl2)]}
for n,l in R.items(): print(n,'new nodes',sum(not a.endswith('*') for a,_ in l),'fill %.2f screens'%sum(b for _,b in l))
