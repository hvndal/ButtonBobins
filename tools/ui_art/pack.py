"""Gathers the interface art into one package folder for tools/export_swift_assets.js.

usage: python3 tools/ui_art/pack.py <group1 folder> <group2 folder> <grok staging folder> <grok staging2 folder> <folder with the title and opening pictures> <out folder>
then:  node tools/export_swift_assets.js pack shared ui <out folder>

Names start with ui_, except opening_0 to opening_5, which take the place of the browser's code-drawn stills.
"""
import json
import os
import shutil
import sys
from PIL import Image

G1, G2, Q1, Q2, MADE, OUT = sys.argv[1:7]
# The floors of the house (Level Select), cut from the cutaway map: act by act, x0 x1 y0 y1.
HOUSE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../Art/Reference/23-house-cutaway-map.png')
FLOORS = {1: (190, 1156, 1622, 1972), 2: (190, 1156, 1290, 1584), 3: (190, 1156, 656, 936), 4: (190, 1156, 952, 1262), 5: (190, 1156, 330, 634)}
for act, (x0, x1, y0, y1) in FLOORS.items():
    Image.open(HOUSE).convert('RGB').crop((x0, y0, x1, y1)).save(f'{MADE}/floor_{act}.jpg', quality=90)
FILES = {
    # head-up display
    'ui_cog': f'{G2}/hud_cog.png', 'ui_ribbon': f'{G2}/hud_ribbon_found.png', 'ui_ribbon_dim': f'{G1}/hud/ribbon_dim.png', 'ui_pad': f'{G2}/hud_pad.png',
    **{f'ui_purr_{i}': f'{Q1}/hud/purr_{i}.png' for i in range(6)}, 'ui_purr_full': f'{Q1}/hud/purr_full_a.png',
    # touch
    **{f'ui_touch_{n}': f'{G2}/touch_{n}.png' for n in ('jump', 'throw', 'headbutt', 'swap', 'pause', 'stick_ring', 'stick_knob')},
    # cards
    'ui_strip_caption': f'{G2}/strip_caption.png', 'ui_strip_hint': f'{G2}/strip_hint.png', 'ui_strip_opening': f'{G2}/strip_opening.png',
    'ui_panel_pocket': f'{G2}/panel_pocket.png', 'ui_pocket_select': f'{G2}/pocket_select.png', 'ui_pocket_flick': f'{G2}/pocket_flick.png',
    'ui_pocket_pepper': f'{Q1}/gun/mill_crank_a.png', 'ui_burst': f'{Q2}/menu/name_burst.png',
    'ui_panel': f'{G2}/panel_9.png', 'ui_frame': f'{G2}/frame_9.png', 'ui_ornament': f'{G2}/frame_ornament_top.png',
    # menus
    'ui_button': f'{Q2}/menu/menu_button@3x.png', 'ui_button_down': f'{Q2}/menu/menu_button_pressed@3x.png',
    'ui_room_locked': f'{G2}/room_9_locked.png', 'ui_key': f'{G2}/icon_lock.png', 'ui_bell': f'{G2}/icon_hits.png',
    'ui_title_en': f'{MADE}/title_scene_en.jpg', 'ui_title': f'{MADE}/title_scene.jpg',
    **{f'ui_floor_{i}': f'{MADE}/floor_{i}.jpg' for i in range(1, 6)},
    **{f'card_{n}': f'docs/production/art-pass/card_{n}.jpg' for n in ('curtain', 'boss')},
    **{f'opening_{i}': f'{MADE}/opening_{i}.jpg' for i in range(6)},
}
# Not from here: ui_hp_* (tools/art/health_bar.py, then tools/art/regrade.py) and ui_time (the Grok kitchen timer, 110 px high).
shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(OUT + '/art')
art = {}
for name, src in FILES.items():
    file = f'art/{name}{os.path.splitext(src)[1]}'
    if name == 'ui_ribbon_dim':            # lighter than in the art folder, to be seen on a night wall
        r, g, b, a = Image.open(src).convert('RGBA').resize((93, 97), Image.LANCZOS).split()
        Image.merge('RGBA', (r.point(lambda v: min(255, int(v * 1.75))), g.point(lambda v: int(v * 1.45)), b.point(lambda v: int(v * 1.6)), a)).save(f'{OUT}/{file}')
    else: shutil.copyfile(src, f'{OUT}/{file}')
    w, h = Image.open(f'{OUT}/{file}').size
    art[name] = {'file': file, 'w': w, 'h': h, 'ref': 0, 'ax': 0, 'ay': 0, 'box': 0}
json.dump(art, open(OUT + '/art.json', 'w'))
print(len(art), 'pictures')
