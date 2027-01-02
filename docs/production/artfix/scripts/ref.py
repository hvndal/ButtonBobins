from PIL import Image,ImageDraw,ImageFont
import glob,os
R='/home/user/ButtonBobins'; P='/tmp/claude-0/s/310881475680/scratchpad/pack/Art/Pack'; O='/tmp/claude-0/s/310881475680/scratchpad/artfix/sheets'
def f(n): return glob.glob(R+'/Art/Reference/%s-*'%n)[0]
for n in ['12','19','20','21','22','27']:
    Image.open(f(n)).convert('RGB').save(O+'/ref_%s_full.png'%n)
# game-scale fit sheet: 190 px per KL
S=Image.new('RGB',(1700,900),(0x2a,0x5a,0x62)); d=ImageDraw.Draw(S); d.rectangle([0,450,1700,900],fill=(0x5a,0x30,0x40))
def bbox(im):
    return im.getbbox()
def cut(path,box=None):
    im=Image.open(path).convert('RGBA')
    if box: im=im.crop(box)
    a=im.getchannel('A').point(lambda v:255 if v>40 else 0); return im.crop(a.getbbox())
T=P+'/transparent_sprites/'
kit=Image.open(R+'/web-playtest/assets/art/kit/rider_run_1.webp').convert('RGBA')
k=190*1.15/300  # body height approx
def put(im,h,x,base,label):
    w=int(im.width*h/im.height); S.paste(im.resize((w,int(h)),Image.LANCZOS),(x,int(base-h)),im.resize((w,int(h)),Image.LANCZOS))
    d.text((x,base+6),label,fill='white'); print(label,'native',im.size,'shown',(w,int(h)))
for base in (420,870):
    put(kit,kit.height*190*1.15/300,20,base,'rider_run_1')
g=cut(T+'10_weapons_throwables__wpn_13_peashooter_button_stream_transparent.png',(0,0,250,720))
put(g,110,270,420,'wpn_13 f1')
m=cut(T+'12_bosses_part2__npc_05_sleeping_mother_cat_transparent.png',(0,0,320,720))
put(m,330,420,420,'npc_05 f1')
b=cut(T+'05_fx_pickups__fx_05_button_projectiles_transparent.png',(0,0,320,720)); put(b,60,820,420,'fx_05 f1')
pin=cut(T+'10_weapons_throwables__wpn_09_sugar_cube_bomb_transparent.png',(0,0,320,720)); put(pin,140,920,420,'wpn_09 f1')
kp=Image.open(P+'/04_level_art/act1_03_platform_kit.png').convert('RGB')
c=kp.crop((36,518,766,630)); S.paste(c.resize((int(730*1.6),int(112*1.6))),(420,640)); d.text((420,830),'04 act1 counter x1.6 (unkeyed)',fill='white'); print('counter native',c.size)
fr=Image.open(P+'/07_pinocchio_levels_part1/../08_pinocchio_levels_part2/p_act4_06_platforms_parlour.png').convert('RGB').crop((930,80,1250,650)); S.paste(fr.resize((180,320)),(1600-180,100)); print('frame native',fr.size)
S.save(O+'/fit_on_game_colours.png')
# chipmunk check
Image.open(P+'/10_weapons_throwables/wpn_14_spread_pin_fan.png').crop((0,180,640,540)).resize((1280,720)).save(O+'/check_wpn14.png')
# provenance sizes
for sheet in ['01_characters__rider_run_cycle_4f','09_more_button_bobbin__bb_duo_01_sprint_smear']:
    im=cut(T+sheet+'_transparent.png',(0,0,340,720)); print(sheet,im.size)
for n in ['kit/rider_run_1','kit/rider_idle_1','act1/brewster_awake','act1/moth_flap_1','acts/cobweb_1','act1/crackle_1']:
    print(n,Image.open(R+'/web-playtest/assets/art/%s.webp'%n).size)
