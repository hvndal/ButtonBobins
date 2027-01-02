#!/usr/bin/env python3
"""The health bars of enemies and bosses: a small dark brass-edged plate (from the caption plate) and a painted amber
fill (from Level 3's bar). Writes them into Resources/Shared/packs/ui. Run from the repo root."""
import json
from PIL import Image

R = 'ButtonBobbin/Resources/'
UI = R + 'Shared/packs/ui/'
strip = Image.open(UI + 'art/ui_strip_caption.png').convert('RGBA')


def plate(width, height):
    k = height / strip.height
    s = strip.resize((round(strip.width * k), height), Image.LANCZOS)
    end, out = round(44 * k), Image.new('RGBA', (width, height))
    middle = s.crop((end, 0, s.width - end, height))
    for x in range(end, width - end, middle.width): out.paste(middle, (x, 0))
    out.paste(s.crop((0, 0, end, height)), (0, 0))
    out.paste(s.crop((s.width - end, 0, s.width, height)), (width - end, 0))
    return out


art = json.load(open(UI + 'art.json'))
for name, image in (('ui_hp_small', plate(200, 48)), ('ui_hp_big', plate(640, 60)),
                    ('ui_hp_fill', Image.open(R + 'Level3/packs/stove/art/bar_fill.png').convert('RGBA'))):
    image.save(UI + f'art/{name}.png')
    art[name] = {'file': f'art/{name}.png', 'w': image.width, 'h': image.height, 'ref': 0, 'ax': 0, 'ay': 0, 'box': 0}
json.dump(art, open(UI + 'art.json', 'w'), separators=(',', ':'), ensure_ascii=False)
