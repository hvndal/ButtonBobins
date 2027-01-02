"""Composite the group0 pieces at true scale (134 px/KL, 1688x780, ground 15% up) the way GameScene places them."""
import json
from PIL import Image, ImageDraw
A="/tmp/claude-0/s/310881475680/scratchpad/artfix/"; G=A+"staging/group0/"
R="/home/user/ButtonBobins/ButtonBobbin/Resources/Level1/"
art=json.load(open(R+"art.json"))
S=780/5.832; W,H=1688,780; GY=round(H*0.85)
def op(n): return Image.open(G+n).convert("RGBA")
def sz(im,k,ppk): return im.resize((max(1,round(im.width*k/ppk)),max(1,round(im.height*k/ppk))),Image.LANCZOS)
def put(c,im,x,y): c.paste(im,(round(x),round(y)),im)
def sprite(c,name,X,feet):
    e=art[name]; im=Image.open(R+e["file"]).convert("RGBA")
    k=1.35*S/e["ref"] if e.get("ref") else None
    if k:
        im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
        put(c,im,X-e["ax"]*k, feet-e["ay"]*k-im.height)
    else:
        w=round((e["x1"]-e["x0"])*S); h=round((e["y1"]-e["y0"])*S); im=im.resize((w,h),Image.LANCZOS)
        put(c,im,X+e["x0"]*S, feet-e["y1"]*S)
def shadow(c,X,feet,wkl,warm=False):
    im=op("shadow_contact_warm.png" if warm else "shadow_contact.png").resize((round(wkl*S*1.28),round(wkl*S*.32)))
    put(c,im,X-im.width/2,feet-im.height/2)
def floor(c,cam,name="counter_strip.png"):
    im=op(name); a=im.crop((5,0,im.width-5,178)); a=sz(a,S,178)
    x=-(cam*S)%a.width-a.width
    while x<W: put(c,a,x,GY); x+=a.width-1
def wall(c,off_px):
    tw=5.363636*S; i=int(off_px//tw)
    while i*tw-off_px<W:
        t=op("wall/wall_%02d.png"%(i%16)).resize((round(tw)+1,H),Image.LANCZOS); c.paste(t,(round(i*tw-off_px),0)); i+=1
def entity(c,name,cam,x,piece):
    p=json.load(open(G+"manifest.json"))
    e=[m for m in p["pieces"] if m["name"]==piece][0]["art_json"]
    im=op(piece).resize((round((e["x1"]-e["x0"])*S),round((e["y1"]-e["y0"])*S)),Image.LANCZOS)
    put(c,im,(x+e["x0"]-cam)*S, GY-e["y1"]*S)
def frame(off,ledge_x,lname,top):
    c=Image.new("RGBA",(W,H)); wall(c,off); floor(c,3.3)
    entity(c,lname,0,ledge_x,lname)
    sprite(c,"rider_run_1",0,0) if False else None
    shadow(c,3.0*S,GY+2,1.0,True); sprite(c,"rider_run_1",3.0*S,GY)
    shadow(c,(ledge_x+1.6)*S,GY-top*S+2,0.9); sprite(c,"bunny_nap",(ledge_x+1.6)*S,GY-top*S)
    sprite(c,"moth_flap_1",11.3*S,GY-1.6*S)
    return c
frame(5.363636*S*1.9, 5.2,"ledge_saucerA.png",0.9).convert("RGB").save(G+"preview.png")
# second frame: hearth bay with the dresser ledge, the far shelf and the room wall
c=Image.new("RGBA",(W,H)); wall(c,5.363636*S*11.0)
fs=sz(op("wall_farshelf.png"),S,130); put(c,fs,4.6*S,GY-1.6*S-8*S/130)
sl=Image.open(R+"baked/sack_slump.png").convert("RGBA"); k=3.2/4.5; e=art["sack_slump"]
sl=sl.resize((round((e["x1"]-e["x0"])*k*S),round((e["y1"]-e["y0"])*k*S))); 
a=sl.getchannel("A").point(lambda v:v//2); sl.putalpha(a); put(c,sl,4.6*S+fs.width/2-sl.width/2,GY-1.6*S-sl.height+0.29*S)
floor(c,0.7); entity(c,"w",0,11.6,"wall.png")
entity(c,"d",0,0.4,"ledge_dresser.png")
shadow(c,3*S,GY-0.6*S+2,1.0); sprite(c,"rider_idle_1",3*S,GY-0.6*S)
c.convert("RGB").save(G+"preview_hearth.png")
# drawer section
c=Image.new("RGBA",(W,H),(20,14,12,255))
cam=10.0
for i in range(7):
    e=(-6+8*i,2+8*i); x=(e[0]-cam)*S
    if x<W and x+8*S>0:
        t=op("drawer/drawer_%d.png"%i).resize((round(8*S)+1,round(5.836*S)),Image.LANCZOS); put(c,t,x,GY-4.9572*S)
floor(c,cam,"drawer_floor_strip.png"); shadow(c,3*S,GY+2,1.0); sprite(c,"rider_run_2",3*S,GY)
c.convert("RGB").save(G+"preview_drawer.png")
# gate end
c=Image.new("RGBA",(W,H)); wall(c,5.363636*S*0.2); floor(c,0)
g=sz(op("gate_door.png"),S,json.load(open(G+"manifest.json"))["pieces"] and [m for m in json.load(open(G+"manifest.json"))["pieces"] if m["name"]=="gate_door.png"][0]["px_per_kl"]); put(c,g,9*S-g.width/2,GY-g.height)
c.convert("RGB").save(G+"preview_gate.png")
# the drawer's end, with the half-speed wall behind it
c=Image.new("RGBA",(W,H)); cam=40.0; wall(c,cam*0.5*S)
for i in range(7):
    x=(-6+8*i-cam)*S
    if x<W and x+8*S>0:
        put(c,op("drawer/drawer_%d.png"%i).resize((round(8*S)+1,round(5.836*S)),Image.LANCZOS),x,GY-4.9572*S)
floor(c,cam,"drawer_floor_strip.png"); sprite(c,"rider_run_2",3*S,GY)
c.convert("RGB").save(G+"preview_drawer_end.png")
