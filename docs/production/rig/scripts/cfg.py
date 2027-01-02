RUN_ADJ={'run_4':(3,.07),'run_2':(-3,0.0),'run_1':(0,0.0),'run_3':(0,0.0)}
# Saddle = bandana knot + this. QA 2: run, idle, skid and land sit 0.10 KL lower than v1 (land .07, it is already flat).
DROP=dict(run=.10,idle=.10,skid=.10,land=.07,rise=0,fall=0)
SADDLE={b:(-.02,round(.07-DROP[b.split('_')[0]],3)) for b in('run_1','run_2','run_3','run_4','idle_1','idle_2','skid','land','rise','fall')}
TILT=dict(rise=-10)
GUN=.8
FLSEAT=(150,230)
GRIPSHIFT=dict(fwd=0,upfwd=0,up=0,downfwd=0,down=0)
TIMELINE=dict(nudge={},cycle=['run_3','run_1','run_4','run_2'])
LAG=.6
SIT=15
# Added to the saddle, per state. fwd/upfwd/up/seat; back = the same aims behind him; downs exist in the air only.
N=dict(
 run =dict(fwd=[.08,.03],upfwd=[0,.03],up=[0,.03],seat=[-.10,.01],back=[.10,.06]),
 idle=dict(fwd=[.06,.10],upfwd=[.02,.10],up=[.02,.10],seat=[-.14,.08],back=[.08,.12]),
 land=dict(fwd=[.08,.02],upfwd=[-.04,.02],up=[-.04,.02],seat=[-.10,.02],back=[-.04,.02]),
 skid=dict(fwd=[.02,.18],upfwd=[0,.18],up=[0,.18],seat=[-.06,.14],back=[0,.20]),
 rise=dict(fwd=[-.02,.11],upfwd=[-.08,.05],up=[-.08,.05],seat=[-.12,-.02],back=[-.02,.06],downfwd=[.13,.15],down=[-.31,-.055],back_downfwd=[-.01,.04],back_down=[-.01,.04]),
 fall=dict(fwd=[.08,-.03],upfwd=[0,-.03],up=[0,-.03],seat=[-.10,-.05],back=[.04,0],downfwd=[.13,.02],down=[-.20,.08],back_downfwd=[.0,.10],back_down=[.04,.10]))
TIMELINE['nudge']={b:N[b.split('_')[0]] for b in SADDLE}
# Gun and arms: behind Button (z 19.7) for every aim that passes his head, so no cut arm end can show; in front only for straight down.
TIMELINE['layer']=dict(side=dict(fwd='behind',upfwd='behind',up='behind',downfwd='behind',down='front'),back=dict(fwd='behind',upfwd='behind',up='behind',downfwd='behind',down='front'))
TIMELINE['tiltDown']=0
TIMELINE['airEaseS']=.1
TIMELINE['firePoses']=['downfwd','down']
BLINK=['idle_1','idle_2','run_1','run_2','run_3','run_4']
BEYES=dict(seat_1=[(130,174,158,210),(167,174,184,207)],seat_2=[(130,174,158,210),(167,174,184,207)],aim_fwd=[(137,172,162,204),(167,169,183,203)])
FLY=dict(partner=dict(art='button_hang',dx=.08,keepout=dict(eyes=[[.2,1.0,.055,.085],[.31,1.02,.04,.07]],mouth=[.237,.83,.075,.075])),
  # at/back: v1 value, then the QA shift that puts Button's paws on him. gun and arms go behind Button here too.
  poses=dict(fwd=dict(pose='flutter_aim_fwd',rot=0,at=[-.14,1.14],back=[-.06,1.18]),upfwd=dict(pose='flutter_aim_fwd',rot=24,at=[-.14,1.15],back=[-.08,1.20]),
   up=dict(pose='aim_up',rot=0,at=[-.10,1.05],back=[-.06,1.10]),
   downfwd=dict(pose='flutter_aim_downfwd',rot=0,at=[.04,1.18],back=[.04,1.18]),down=dict(pose='flutter_aim_down',rot=0,at=[.18,1.19],back=[.10,1.16])),
  beat=[dict(dy=.03,rot=2,sy=1.0),dict(dy=-.03,rot=-2,sy=.96)])
TIMELINE['flutter']=FLY
TIMELINE['lag']=dict(frac=LAG,min=-.03,max=.08)
TIMELINE['kick']=dict(gunKL=.05,bobbinKL=.02)
TIMELINE['anglesDeg']=dict(fwd=0,upfwd=55,up=90,downfwd=-45,down=-90)
TIMELINE['autoAim']=dict(
 sectorsDeg=dict(down=[-90,-67.5],downfwd=[-67.5,-22.5],fwd=[-22.5,27.5],upfwd=[27.5,72.5],up=[72.5,90]),
 liftPerDeg=dict(fwd=.003,upfwd=0,up=0,downfwd=.008,down=.015),liftMax=.15)
POSESHIFT=dict(fire_downfwd=[.07,-.03])   # he lunges into the shot; also keeps the gun clear of Button's paws
