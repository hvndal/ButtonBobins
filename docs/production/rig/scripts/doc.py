import json,math
ANG=dict(fwd=0,upfwd=55,up=90,downfwd=-45,down=-90)
def write(art,rig,OUT):
    g=rig['gun']['mill']['muzzle'][0];rep={}
    for b,d in rig['button'].items():
        for a,th in ANG.items():
            
            if a not in rig['nudge'][b]:continue
            n=rig['nudge'][b][a];p=rig['bobbin'][('fire_' if a in rig['firePoses'] else 'aim_')+a]['grip'];r=math.radians(th);t=math.radians(0 if a=='down' else d['tilt']);p=(p[0]*math.cos(t)-p[1]*math.sin(t),p[0]*math.sin(t)+p[1]*math.cos(t))
            rep.setdefault(b,{})[a]=[round(d['saddle'][0]+n[0]+p[0]+math.cos(r)*g,3),round(d['saddle'][1]+n[1]+p[1]+math.sin(r)*g,3)]
    rig['drawnMuzzle']=rep
    S={
     'units':"KL, x right is the way Button faces, y up, measured from the pair's feet point (p.x, p.y). Angles are degrees, counterclockwise, for a kitten facing right. Mirror: when drawn flipped, negate x offsets and angles.",
     'art':"Entries in art.json form. NodePool.figure() draws them as they are: ref is the 1.35 KL body in px, ax/ay the anchor in the crop (ay = px from the anchor up to the crop's bottom edge, negative when the anchor is inside). ref differs per Button frame on purpose: that is what makes the head one size. art.json next to this file holds the same entries.",
     'drawOrder':['bobbin body 19.5', 'bobbin blink 19.6', 'gun 19.7 and bobbin arms 19.8 when rig.layer says behind', 'button 20', 'button blink 20.1', 'gun 22 and arms 22.1 when rig.layer says front', 'flash 24'],
     'rig.cycle':'Run drawings in order, one per unit of p.phase: gather, push off, flight, front landing.',
     'rig.button.<frame>':'art; saddle [x,y] where the Bobbin anchor sits; liftKL is already inside art.ay and saddle; blink overlay drawn with the same figure() call; keepout: ellipses [cx,cy,rx,ry] of the eyes and mouth, for tests only.',
     'rig.nudge.<frame>.<key>':'Added to the saddle. key: the aim (fwd, upfwd, up, downfwd, down), seat when he is not aiming, back for the three upper back aims, back_downfwd, back_down. Down keys exist for rise and fall only: on the ground there is no down aim.',
     'rig.bobbin.<pose>':'body, arms: two art names with the same anchor, drawn at the same point. grip [x,y] from that anchor. shift: optional offset of the whole pose, x towards the aim. Poses: aim_<a>, fire_downfwd, fire_down, seat_1, seat_2, flutter_aim_<a>.',
     'rig.gun.<gun>':'frames alternate per volley; art anchor is the grip; muzzle [x,y] from the grip along the barrel. gripShift slides the grip along the barrel per aim.',
     'rig.anglesDeg':'Gun rotation per aim, same as tuning aim.anglesDeg. Back aims mirror the whole Bobbin layer.',
     'rig.autoAim':'Any other angle: pick the pose by sector, rotate the gun to the true angle, lift Bobbin by liftPerDeg x degrees off the sector angle, at most liftMax. Down sectors in the air only.',
     'rig.lag':'Bobbin follows one drawing late. On the first drawing after Button changes frame: y += clamp((old seat y - new seat y) x frac, min, max). Then 0.',
     'rig.kick':'kick: u runs from 1 to 0 over fx.recoil.frames after a shot. Bobbin with gun and arms moves back along the barrel by bobbinKL x u, the gun by gunKL x u more.',
     'rig.button.<frame>.tilt':'Degrees Bobbin (body, arms, grip, blink) turns about his anchor, in Button\'s frame; times -1 for a back aim. The gun stays at the true aim angle. Straight down uses rig.tiltDown instead.',
     'rig.layer':'side (forward aims) and back (back aims): behind or front, see drawOrder.',
     'rig.firePoses':'Aims that switch to a fire_ body while shooting. Every other aim keeps aim_<a>: open eyes.',
     'rig.airEaseS':'When rise turns to fall (or back), the change of seat glides to 0 over this time instead of jumping.',
     'rig.flash':'Muzzle flash: frames [first half, second half], width in KL (second frame 0.6 of it), tailKL of overlap with the barrel. Points right; turn by the aim angle.',
     'rig.flutter':'partner: the shipped button_hang frame, drawn over Bobbin, gun and arms; dx is times facing. poses.<aim>: pose, rot of body and arms about the anchor, at [x,y] of the anchor, back [x,y] for back aims. beat: the two alternating drawings.',
     'rig.drawnMuzzle':'Information only: where the barrel ends on the fire drawing. The engine spawns shots at [0.32, 0.675].'}
    clean={k:v for k,v in rig.items()}
    json.dump(dict(_schema=S,art=art,rig=clean),open(OUT+'rig.json','w'),indent=1)
    json.dump(art,open(OUT+'art.json','w'),indent=1)
