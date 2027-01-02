"""Acts II to V (levels 4-15) from the owner's art pack: the bosses the levels actually have, and their painted walls.
Only crops, keys and resizes; nothing is painted. Called by slice_c.py, which writes the manifest. Cutting helpers are
slice_act1.py's.
"""
import os

import numpy as np
from PIL import Image
from scipy import ndimage

import slice_act1

SNIP, MANGLE = '15_canon_bosses_bonus__canon_snipsnap_', '15_canon_bosses_bonus__canon_mangle_'
PIN, COB = '11_bosses_part1__boss_act2_', '12_bosses_part2__boss_cobweb_'
GRAM = '14_clocks_props_fx_expanded__prp_01_gramophone_horn'

# (strip, lazy group, which parts, output height of the reference pose, reference frame, {frame: name})
STRIPS = [
    (PIN + '02_idle_snip', 'boss_pin', 'main', 300, 1, {1: 'pin_idle'}),
    (PIN + '01_intro_curtsy', 'boss_pin', 'main', 300, 1, {2: 'pin_hop'}),
    (PIN + '08_knockout_defeat', 'boss_pin', 'near', 300, 1, {4: 'pin_freed'}),
    (SNIP + '02_dash_chomp', 'boss_shears', 'main', 320, 1, {1: 'shears_open', 3: 'shears_lunge'}),
    (SNIP + '01_idle_clack', 'boss_shears', 'main', 320, 1, {3: 'shears_argue'}),
    (SNIP + '04_knockout', 'boss_shears', 'near', 320, 1, {4: 'shears_freed'}),
    (MANGLE + '01_idle_slosh', 'boss_mangle', 'near', 320, 1, {1: 'mangle_1', 3: 'mangle_2'}),
    (MANGLE + '02_wringer_slam', 'boss_mangle', 'near', 320, 1, {4: 'mangle_flood'}),
    (MANGLE + '03_spin_cycle', 'boss_mangle', 'main', 320, 1, {2: 'mangle_wring'}),
    (MANGLE + '04_knockout', 'boss_mangle', 'near', 320, 1, {4: 'mangle_freed'}),
    (GRAM, 'boss_gramophone', 'near', 320, 1, {1: 'vox_1', 3: 'vox_2'}),
    (COB + '02_idle_twirl', 'boss_spider', 'main', 320, 1, {1: 'cobweb_1', 4: 'cobweb_2'}),
    (COB + '04_web_snare_cast', 'boss_spider', 'near', 320, 1, {3: 'cobweb_web'}),
    (COB + '07_phase2_clock_spider', 'boss_spider', 'main', 320, 4, {4: 'cobweb_rage'}),
    (COB + '10_defeat_surrender', 'boss_spider', 'near', 320, 1, {4: 'cobweb_freed'}),
]
# Painted, line-free walls, whole: one per room, each loaded only by the levels that hang it.
P1, P2 = '07_pinocchio_levels_part1/p_', '08_pinocchio_levels_part2/p_'
BACKDROPS = [
    (P1 + 'act2_01_multiplane_far', 'wall_spools'), (P1 + 'act3_03_bath_alcove', 'wall_bath'),
    (P1 + 'act3_05_midground_pipes', 'wall_pipes'), (P1 + 'act3_01_multiplane_far', 'wall_arches'),
    (P2 + 'act4_01_multiplane_far', 'wall_parlour'),
    (P2 + 'act4_05_midground_parlour', 'wall_chairs'), (P2 + 'act5_05_cobweb_belfry', 'wall_belfry'),
    (P2 + 'act5_04_gear_cathedral', 'wall_gears'), (P2 + 'act5_01_multiplane_far', 'wall_face'),
]
BACKDROP_W = 960
BACKDROP_EDGE = 0.035
FLOOR_CUT = {'wall_arches': 0.3}   # the share cut off the bottom: its floor mist would read as the Hush
SHADOWED = ('vox_1', 'vox_2', 'pin_idle', 'pin_freed')   # frames with the sheet's grey ground shadow under them


def key_ground(pic, sheet):
    """Keys out the flat sheet grey left enclosed inside a figure (between arms, inside scissor handles)."""
    rgb = pic[:, :, :3].astype(int)
    ground = np.array(Image.open(sheet).convert('RGB').getpixel((10, 10)))
    flat = (np.abs(rgb - ground).max(axis=2) <= 10) & (pic[:, :, 3] > 0)
    flat = ndimage.binary_opening(flat, structure=np.ones((3, 3)))
    lab, n = ndimage.label(flat)
    if n:
        big = np.flatnonzero(np.bincount(lab.ravel()) > 80)
        pic[:, :, 3] = np.where(ndimage.binary_dilation(np.isin(lab, big[big > 0])), 0, pic[:, :, 3])


def key_shadow(pic, box):
    """Keys out the colourless ground shadow in the bottom of a frame (the figure's own greys are above it)."""
    rgb = pic[:, :, :3].astype(int)
    grey = (rgb.max(axis=2) - rgb.min(axis=2) <= 16) & (rgb.mean(axis=2) > 70)
    grey[:box[3] - round(0.13 * (box[3] - box[1]))] = False
    pic[:, :, 3] = np.where(grey, 0, pic[:, :, 3])


def rows(pack, web, commit):
    out = []
    os.makedirs(os.path.join(web, 'assets', 'art', 'acts'), exist_ok=True)

    def add(name, source, im, lazy, quality, **extra):
        rel = f'assets/art/acts/{name}.webp'
        im.save(os.path.join(web, rel), 'WEBP', quality=quality, alpha_quality=90, method=6)
        out.append({'name': name, 'file': rel, 'w': im.width, 'h': im.height, 'source': source, 'commit': commit,
                    'lazy': lazy, **extra})

    for strip, lazy, keep, height, ref_n, wanted in STRIPS:
        file = f'{slice_act1.T}{strip}_transparent.png'
        sheet = os.path.join(pack, strip.replace('__', '/') + '.png')
        rgba, lab, groups = slice_act1.parts(os.path.join(pack, file))
        cuts = {}
        for n in set(wanted) | {ref_n}:
            g = groups[n - 1]
            ids = slice_act1.near(lab, g) if keep == slice_act1.NEAR else [g[0][1]]
            pic, box = slice_act1.cut(rgba, lab, ids)
            key_ground(pic, sheet)
            cuts[n] = pic, box
        ref_box = cuts[ref_n][1]
        k = height / (ref_box[3] - ref_box[1])
        for n, name in wanted.items():
            pic, box = cuts[n]
            if name in SHADOWED:
                key_shadow(pic, box)
                ys = np.nonzero(pic[:, :, 3] > 24)[0]
                box = (box[0], box[1], box[2], int(ys.max()) + 1)
            im = Image.fromarray(pic).crop(box)
            im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
            # Every boss frame stands centred on its own bottom.
            add(name, 'Art/Pack/' + file, im, lazy, 80, box=1, ref=height, ax=round(im.width / 2), ay=0, frame=n, bbox=list(box))
    for stem, name in BACKDROPS:
        file = stem + '.png'
        im = Image.open(os.path.join(pack, file)).convert('RGB')
        dx, dy = round(im.width * BACKDROP_EDGE), round(im.height * BACKDROP_EDGE)
        im = im.crop((dx, dy, im.width - dx, im.height - dy - round(im.height * FLOOR_CUT.get(name, 0))))   # the plates' torn paper edges would show where tiles mirror
        im = im.resize((BACKDROP_W, round(im.height * BACKDROP_W / im.width)), Image.LANCZOS)
        add(name, 'Art/Pack/' + file, im, name, 68)
    return out
