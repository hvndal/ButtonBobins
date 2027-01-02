from PIL import Image, ImageDraw
O="/tmp/claude-0/s/310881475680/scratchpad/artfix/"
G=O+"staging/group0/"
names=["counter_strip","counter_cap_left","counter_cap_right","counter_under","drawer_floor_strip","ledge_saucerA","ledge_saucerB","ledge_dresser","shelf_cap_left","shelf_mid","shelf_cap_right","wall_farshelf","gate_door","wall"]
s=Image.new("RGB",(1200,1900),(46,92,104)); d=ImageDraw.Draw(s)
x,y,rh=10,10,0
for n in names:
    im=Image.open(G+n+".png").convert("RGBA")
    if n=="gate_door": im=im.crop((0,0,im.width,600))
    if n=="wall": im=im.crop((0,0,im.width,600))
    if x+im.width>1190: x,y,rh=10,y+rh+30,0
    d.text((x,y),n,fill=(255,255,255)); s.paste(im,(x,y+14),im); x+=im.width+30; rh=max(rh,im.height+14)
s.crop((0,0,1200,y+rh+10)).save(O+"work/g0/pieces.png")
