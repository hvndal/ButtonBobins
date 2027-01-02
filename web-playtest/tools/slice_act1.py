"""Act I's pieces (levels 1-3) from the owner's art pack: enemies, Ol' Crackle, Mrs. Brewster, the jug, props, FX and a
backdrop. Only crops, keys and resizes; nothing is painted. Called by slice_c.py, which writes the manifest.

A sprite with "box" is scaled by the box the game draws it on: `ref` source pixels (one pose of its strip) fill the box
height. One scale and one foot line per strip, as for the kittens.
"""
import os

import numpy as np
from PIL import Image
from scipy import ndimage

T = 'transparent_sprites/'
ENM, PROPS, CANON = '02_enemies_bosses__', '03_living_props__', '15_canon_bosses_bonus__canon_crackle_'
NEAR = 'near'   # the largest part and everything close to it (loose gloves and feet); MAIN: the largest part only

# (strip, lazy group, which parts, output height of the reference pose, reference frame, {frame: name})
STRIPS = [
    (ENM + 'dust_bunny_hop_squash_4f', None, 'near', 200, 3, {1: 'bunny_nap', 2: 'bunny_wake', 3: 'bunny_hop', 4: 'bunny_land'}),
    (ENM + 'dust_bunny_puff_attack_4f', None, 'near', 200, 1, {2: 'bunny_pop'}),
    (ENM + 'midnight_moth_flap_4f', None, 'near', 200, 1, {1: 'moth_flap_1', 3: 'moth_flap_2', 4: 'moth_torch'}),
    (ENM + 'midnight_moth_swoop_dive_4f', None, 'near', 200, 1, {2: 'moth_dive_1', 3: 'moth_dive_2'}),
    ('13_enemies_expanded__enm_act1_03_fork_fencer', 'fork', 'main', 320, 4, {4: 'fork_jab'}),
    (CANON + '01_idle_bounce', 'crackle', 'main', 360, 1, {1: 'crackle_1', 2: 'crackle_2'}),
    (CANON + '03_phase2_overheat', 'crackle', 'main', 360, 1, {1: 'crackle_glow', 2: 'crackle_hot_1', 3: 'crackle_hot_2'}),
    ('14_clocks_props_fx_expanded__mfx_04_water_splash_plume', 'splash', 'near', 130, 3, {3: 'splash_1'}),
    ('05_fx_pickups__fx_04_throw_muzzle_pops', 'fx1', 'near', 110, 2, {1: 'muzzle_1', 2: 'muzzle_2'}),
    ('01_characters__mrs_brewster_idle_talk_4f', 'opening', 'main', 320, 1, {1: 'brewster_puff'}),
    ('12_bosses_part2__npc_04_mrs_brewster_cheer', 'opening', 'main', 320, 1, {2: 'brewster_doze'}),
    ('12_bosses_part2__npc_03_mrs_brewster_pour', 'opening', 'main', 270, 1, {1: 'brewster_awake'}),
    (PROPS + 'act1_cream_jug_kitchen_lamp_4f', 'opening', 'main', 520, 1, {1: 'cream_jug'}),
]
# The fork fencer's sheet has flat grey slabs left inside its arms and legs: the flat patch under each seed (fractions of the
# frame's own box) is keyed out.
HOLES = {'fork_jab': [(0.36, 0.49), (0.70, 0.48), (0.555, 0.80)]}
# Ol' Crackle's ref is the toaster itself (feet to top, measured on the cut frames), so halos and steam never resize him.
BODY = {'crackle_1': 357, 'crackle_2': 357, 'crackle_glow': 298, 'crackle_hot_1': 298, 'crackle_hot_2': 298}
# One loose part: the toast that pops out of the toaster is Crackle's mortar. The two slices only part above this alpha, and the
# seed (source px) picks the left one.
PARTS = [(PROPS + 'act1_popping_toaster_4f', 'crackle', 200, (795, 165), 120, 'toast_slice')]
# Painted, line-free backdrops, whole.
BACKDROPS = [('07_pinocchio_levels_part1/p_act1_01_multiplane_far.png', 'bg3', 'bg_stove')]
BACKDROP_W = 960


def parts(path):
    """Per quarter of the strip, the connected parts as (area, label), largest first."""
    rgba = np.array(Image.open(path).convert('RGBA'))
    lab, _ = ndimage.label(rgba[:, :, 3] > 24, structure=np.ones((3, 3)))
    col = rgba.shape[1] / 4
    out = [[], [], [], []]
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        area = int((lab[sl] == i).sum())
        if area > 60:
            out[min(3, int((sl[1].start + sl[1].stop) / 2 // col))].append((area, i))
    for group in out:
        group.sort(reverse=True)
    return rgba, lab, out


def cut(rgba, lab, ids):
    mask = ndimage.binary_dilation(np.isin(lab, ids), iterations=2)
    pic = rgba.copy()
    pic[:, :, 3] = np.where(mask, rgba[:, :, 3], 0)
    ys, xs = np.nonzero(pic[:, :, 3])
    return pic, (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def near(lab, group, reach=22):
    main = group[0][1]
    grown = ndimage.binary_dilation(lab == main, iterations=reach)
    ys = np.nonzero(lab == main)[0]
    top = ys.min() + 0.25 * (ys.max() - ys.min())   # marks floating wholly above the head (the bunny's spring) are left out
    return [main] + [i for _, i in group[1:] if (grown & (lab == i)).any() and np.nonzero(lab == i)[0].max() > top]


def key_holes(pic, box, seeds):
    rgb = pic[:, :, :3].astype(int)
    for fx, fy in seeds:
        x, y = int(box[0] + fx * (box[2] - box[0])), int(box[1] + fy * (box[3] - box[1]))
        flat = (np.abs(rgb - rgb[y, x]).max(axis=2) <= 12) & (pic[:, :, 3] > 0)
        lab, _ = ndimage.label(flat)
        assert flat[y, x] and 150 < rgb[y, x].mean() < 215, f'no grey slab at {fx}, {fy}: {rgb[y, x]}'
        pic[:, :, 3] = np.where(ndimage.binary_dilation(lab == lab[y, x], iterations=1), 0, pic[:, :, 3])


def save(web, pic, box, k, name):
    im = Image.fromarray(pic).crop(box)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    rel = f'assets/art/act1/{name}.webp'
    im.save(os.path.join(web, rel), 'WEBP', quality=82, alpha_quality=90, method=6)
    return rel, im


def rows(pack, web, commit):
    out = []
    os.makedirs(os.path.join(web, 'assets', 'art', 'act1'), exist_ok=True)

    def add(name, source, rel, im, lazy, **extra):
        row = {'name': name, 'file': rel, 'w': im.width, 'h': im.height, 'source': source, 'commit': commit}
        if lazy:
            row['lazy'] = lazy
        row.update(extra)
        out.append(row)

    for strip, lazy, keep, height, ref_n, wanted in STRIPS:
        file = f'{T}{strip}_transparent.png'
        rgba, lab, groups = parts(os.path.join(pack, file))
        cuts = {}
        for n in set(wanted) | {ref_n}:
            g = groups[n - 1]
            ids = near(lab, g) if keep == NEAR else [g[0][1]]
            cuts[n] = cut(rgba, lab, ids) + (np.nonzero(lab == g[0][1])[1].mean(),)
        ref_box = cuts[ref_n][1]
        k = height / (ref_box[3] - ref_box[1])
        foot = max(cuts[n][1][3] for n in wanted)
        for n, name in wanted.items():
            pic, box, cx = cuts[n]
            if name in HOLES:
                key_holes(pic, box, HOLES[name])
            rel, im = save(web, pic, box, k, name)
            # The anchor: a bunny stands on its own bottom (the sim does the hopping), a moth is centred on its box, the rest keep the strip's foot line.
            ay = 0 if name.startswith('bunny') else round((height - im.height) / 2) if name.startswith('moth') else round((foot - box[3]) * k)
            add(name, 'Art/Pack/' + file, rel, im, lazy, box=1, ref=BODY.get(name, height), ax=round((cx - box[0]) * k),
                ay=ay, frame=n, bbox=list(box))
    for strip, lazy, alpha, seed, height, name in PARTS:
        file = f'{T}{strip}_transparent.png'
        rgba = np.array(Image.open(os.path.join(pack, file)).convert('RGBA'))
        lab, _ = ndimage.label(rgba[:, :, 3] > alpha)
        assert lab[seed[1], seed[0]], f'{file}: nothing at {seed}'
        pic, box = cut(rgba, lab, [lab[seed[1], seed[0]]])
        rel, im = save(web, pic, box, height / (box[3] - box[1]), name)
        add(name, 'Art/Pack/' + file, rel, im, lazy, bbox=list(box))
    for file, lazy, name in BACKDROPS:
        im = Image.open(os.path.join(pack, file)).convert('RGB')
        im = im.resize((BACKDROP_W, round(im.height * BACKDROP_W / im.width)), Image.LANCZOS)
        rel = f'assets/art/act1/{name}.webp'
        im.save(os.path.join(web, rel), 'WEBP', quality=68, method=6)
        add(name, 'Art/Pack/' + file, rel, im, lazy)
    return out
