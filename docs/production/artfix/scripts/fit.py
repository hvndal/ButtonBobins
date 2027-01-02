from PIL import Image,ImageDraw
P='/tmp/claude-0/s/310881475680/scratchpad/pack/Art/Pack'; O='/tmp/claude-0/s/310881475680/scratchpad/artfix/sheets'
fs=['07_pinocchio_levels_part1/p_act1_06_platforms_wood.png','04_level_art/act1_03_platform_kit.png','04_level_art/act5_03_platform_kit.png']
C=Image.new('RGB',(1280,2160))
for i,f in enumerate(fs): C.paste(Image.open(P+'/'+f).convert('RGB'),(0,i*720))
C.save(O+'/fullsize_platforms.png')
fs=['14_clocks_props_fx_expanded/clk_03_drummer_automaton_clock.png','03_living_props/act4_brass_candelabra_4f.png','12_bosses_part2/npc_05_sleeping_mother_cat.png','10_weapons_throwables/wpn_24_weapon_pickup_icons.png']
C=Image.new('RGB',(1280,1600))
for i,f in enumerate(fs): C.paste(Image.open(P+'/'+f).convert('RGB').crop((0,160,1280,560)),(0,i*400))
C.save(O+'/fullsize_checks.png')
