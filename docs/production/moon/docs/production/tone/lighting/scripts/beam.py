"""Moonlight that comes from the moon. Every edge is a straight line through the moon's middle. Pixels of a 660 x 718 wall tile."""
import numpy as np
COLOR='#9aa6ff'; BAKE=.50; FRAME=88        # the frame's outer edge is 88 px right of the moon's middle
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def fan(xx,yy,mx,my,ver='fan',arena=False):
    X,Y=xx-mx,yy-my; t=np.degrees(np.arctan2(Y,np.maximum(X,1e-3))); r=np.hypot(X,Y)
    start=ss(X,FRAME,FRAME+70); floor=1-ss(yy,330,600)
    if ver=='pool':                                                    # a soft pool beside the frame, no beam
        return ss(X,FRAME,FRAME+40)*np.exp(-((X-190)/190)**2-((yy-300)/190)**2)
    a,b,bar=(11,38,(23,1.6)) if arena else (27,66,(46,2.2))
    soft=7.
    m=ss(t,a-soft,a+soft)*(1-ss(t,b-soft,b+soft))
    m*=1-.55*np.exp(-((t-bar[0])/bar[1])**2)
    if ver=='wide': m=ss(t,a-14,a+18)*(1-ss(t,b-12,b+14))*(1-.45*np.exp(-((t-bar[0])/3.2)**2))
    far=1-ss(r,160,1000 if arena else 760)
    return m*start*floor*far
def panes(xx,yy,mx,my):
    """Window panes thrown on the far wall: sides upright, tops and bottoms on rays from the moon."""
    X=xx-mx; t=np.degrees(np.arctan2(yy-my,np.maximum(X,1e-3))); o=0
    for x0,x1 in((482,672),(704,894)):
        for a,b in((11,22.2),(24.2,35)): o=o+ss(X,x0-9,x0+9)*(1-ss(X,x1-9,x1+9))*ss(t,a-.9,a+.9)*(1-ss(t,b-.9,b+.9))
    return o*(1-ss(yy,440,620))*(1-.35*ss(X,500,900))
def counter(u,v):
    """The same light where it lands on the counter top. u: 0..1 over 712 px to the right of moon + 200, v: 0..1 down the strip (about 30 px)."""
    X=200+712*u-.75*30*v; o=0
    for a,b,k in((236,470,1.),(535,800,.6)): o=o+k*ss(X,a-26,a+26)*(1-ss(X,b-26,b+26))
    return o*ss(v,-.15,.2)*(1-ss(v,.7,1.1))
