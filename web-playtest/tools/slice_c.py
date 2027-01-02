#!/usr/bin/env python3
"""Cuts Button and Bobbin's frames (and, through slice_act1.py and slice_acts.py, the levels' pieces) out of the owner's art pack and writes
tools/art_manifest_c.json.

Only crops, keys out detached effects and resizes the pack's art; nothing is painted. The pack is not in this repo: get
Art/Pack from the branch below, then run

    python3 -P web-playtest/tools/slice_c.py path/to/Art/Pack

Every strip holds four poses (asserted). One scale per strip, chosen so the kittens are the same size in every strip
(`ref`, in source pixels per body height, measured on Bobbin's thimble and Button's head), and one foot line per strip.
All frames come out at REF pixels per body height.
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import slice_act1
import slice_acts

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.dirname(HERE)
BRANCH, COMMIT = 'cursor/cuphead-pinocchio-art-pack-019b', '2be086a'
REF = 300                       # output pixels per body height (TU.body.heightKL)
RIDER, MORE = '01_characters__', '09_more_button_bobbin__bb_'
MAIN, ALL = 'main', 'all'       # keep the kittens only, or also the stars, drops and dust drawn around them

# strip file: (source pixels per body height, which parts to keep, lazy group or None, {frame 1..4: sprite name})
STRIPS = {
    RIDER + 'rider_run_cycle_4f': (300, MAIN, None, {1: 'rider_run_1', 2: 'rider_run_2', 3: 'rider_run_3', 4: 'rider_run_4'}),
    RIDER + 'rider_idle_bounce_4f': (355, MAIN, None, {1: 'rider_idle_1', 3: 'rider_idle_3', 4: 'rider_idle_4'}),
    MORE + 'duo_12_idle_yawn_fidget': (385, MAIN, 'level', {1: 'rider_fidget_1', 2: 'rider_fidget_2', 3: 'rider_fidget_3', 4: 'rider_fidget_4'}),
    RIDER + 'rider_jump_fall_land_4f': (330, MAIN, None, {1: 'rider_jump_1', 2: 'rider_jump_2', 3: 'rider_jump_3'}),
    MORE + 'duo_07_crouch_duck': (372, MAIN, None, {2: 'rider_skid'}),
    RIDER + 'rider_dash_headbutt_4f': (300, MAIN, None, {1: 'rider_dash_1', 2: 'rider_dash_2', 3: 'rider_dash_3'}),
    RIDER + 'rider_throw_attack_4f': (334, MAIN, None, {2: 'rider_throw_2', 3: 'rider_throw_3'}),
    RIDER + 'rider_hurt_dazed_4f': (342, ALL, None, {1: 'rider_hurt_1'}),
    MORE + 'duo_11_panic_run': (334, ALL, 'chase', {2: 'rider_panic_2', 3: 'rider_panic_3', 4: 'rider_panic_4'}),
    MORE + 'duo_10_victory_dance': (368, ALL, 'level', {1: 'rider_victory_1', 2: 'rider_victory_2', 3: 'rider_victory_3', 4: 'rider_victory_4'}),
    RIDER + 'bobbin_solo_flutter_throw_4f': (422, MAIN, None, {1: 'bobbin_flutter', 2: 'bobbin_flutter_2'}),
    MORE + 'bobbin_01_idle_hop': (422, MAIN, None, {2: 'bobbin_stand'}),
    RIDER + 'button_solo_walk_leap_4f': (390, MAIN, None, {3: 'button_hang'}),
    MORE + 'button_04_carry_heavy': (435, MAIN, None, {1: 'button_carry_1', 3: 'button_carry_3', 4: 'button_carry_4'}),
}
# A straight cut (source x) that leaves the thrown matchbox and its swoosh out: the game draws its own thrown thing.
CUT_X = {'rider_throw_3': 848}
# The opening's own frames: a second pass over some strips, loaded only when the opening plays.
OPENING = [
    (RIDER + 'button_solo_walk_leap_4f', 390, {1: 'button_walk_1', 2: 'button_walk_2'}),
    (MORE + 'button_06_hero_chest_puff', 465, {1: 'button_dare_1', 2: 'button_dare_2', 3: 'button_dare_3'}),
    (MORE + 'bobbin_01_idle_hop', 422, {1: 'bobbin_tug_1', 3: 'bobbin_hop', 4: 'bobbin_tug_2'}),
]


def frames(path, keep):
    """The four frames of a strip as (rgba array of the kept parts, bbox, centre x of the largest part)."""
    rgba = np.array(Image.open(path).convert('RGBA'))
    lab, _ = ndimage.label(rgba[:, :, 3] > 24, structure=np.ones((3, 3)))
    col = rgba.shape[1] / 4
    parts = [[], [], [], []]
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        area = int((lab[sl] == i).sum())
        if area > 40:
            cx = (sl[1].start + sl[1].stop) / 2
            parts[min(3, int(cx // col))].append((area, i))
    out = []
    for n, group in enumerate(parts):
        group.sort(reverse=True)
        assert group and group[0][0] > 15000, f'{path}: frame {n + 1} has no kitten'
        assert len(group) < 2 or group[1][0] < 15000, f'{path}: frame {n + 1} has two large parts'
        ids = [i for _, i in (group if keep == ALL else group[:1])]
        mask = ndimage.binary_dilation(np.isin(lab, ids), iterations=2)   # keeps the soft antialiased edge
        pic = rgba.copy()
        pic[:, :, 3] = np.where(mask, rgba[:, :, 3], 0)
        ys, xs = np.nonzero(pic[:, :, 3])
        main_x = np.nonzero(lab == group[0][1])[1].mean()
        out.append((pic, (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1), main_x))
    return out


def main(pack):
    rows = []
    out_dir = os.path.join(WEB, 'assets', 'art', 'kit')
    os.makedirs(out_dir, exist_ok=True)
    jobs = [(s, v[0], v[1], v[2], v[3]) for s, v in STRIPS.items()] + [(s, r, MAIN, 'opening', w) for s, r, w in OPENING]
    for strip, ref, keep, lazy, wanted in jobs:
        source = f'Art/Pack/transparent_sprites/{strip}_transparent.png'
        cut = frames(os.path.join(pack, 'transparent_sprites', f'{strip}_transparent.png'), keep)
        used = {n for s, _, _, _, w in jobs if s == strip for n in w}
        foot = max(cut[n - 1][1][3] for n in used)   # one foot line per strip, from the frames the game uses
        k = REF / ref
        for n, name in wanted.items():
            pic, box, cx = cut[n - 1]
            box = (box[0], box[1], min(box[2], CUT_X.get(name, box[2])), box[3])
            im = Image.fromarray(pic).crop(box)
            im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            rel = f'assets/art/kit/{name}.webp'
            im.save(os.path.join(WEB, rel), 'WEBP', quality=86, alpha_quality=90, method=6)
            row = {'name': name, 'file': rel, 'w': im.width, 'h': im.height, 'ref': REF,
                   'ax': round((cx - box[0]) * k), 'ay': round((foot - box[3]) * k),
                   'source': source, 'commit': COMMIT, 'frame': n, 'bbox': [int(v) for v in box]}
            if lazy:
                row['lazy'] = lazy
            rows.append(row)
    rows += slice_act1.rows(pack, WEB, COMMIT)
    rows += slice_acts.rows(pack, WEB, COMMIT)
    shaders = [{'file': 'film.js', 'source': 'Art/Pack/06_filter/cel_filter_webgl.glsl', 'commit': COMMIT}]
    manifest = {'branch': BRANCH, 'commit': COMMIT, 'shaders': shaders, 'sprites': rows}
    with open(os.path.join(HERE, 'art_manifest_c.json'), 'w', encoding='utf-8') as f:
        json.dump(manifest, f, indent=1)
        f.write('\n')
    size = sum(os.path.getsize(os.path.join(WEB, r['file'])) for r in rows)
    print(f'{len(rows)} frames, {size} bytes')


if __name__ == '__main__':
    main(sys.argv[1])
