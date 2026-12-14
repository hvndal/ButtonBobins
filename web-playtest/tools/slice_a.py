"""Slicer A: cut the kittens, the Dust Bunny, the moth and the props from sheets 18, 19 and 20.

Run from this folder:  python3 slice_a.py
Writes web-playtest/assets/art/<name>.png and web-playtest/tools/art_manifest_a.json.
Uses slice_a_core.py (background mask, grouping, luma helpers) in this folder.

Manifest bbox: [x0, y0, x1, y1] in source-sheet pixels, end-exclusive, with the 2 px
margin included, measured before any downscale.
"""
import json, os, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
from slice_a_core import *

HERE = os.path.dirname(os.path.abspath(__file__))
MARGIN = 2
MAXSIDE = 480
LINK = 30.0                                       # ink luminance used to unmix edge pixels
FRINGE_INK = np.array([26., 22., 20.], dtype=np.float32)

# sprite specs: name -> (sheet, region list of (x0,y0,x1,y1) for group centres, tint?, note)
SPECS = [
 # sheet 18
 ('rider_run_1',   '18', [(40,40,360,460)],   None, ''),
 ('rider_run_2',   '18', [(355,40,670,460)],  None, ''),
 ('rider_run_3',   '18', [(660,40,975,460)],  None, ''),
 ('rider_run_4',   '18', [(990,40,1305,460)], None, 'Row 1 has six riding poses for five names. Fourth pose used; the stretched frame at x~1319-1606 is left out.'),
 ('rider_land',    '18', [(1640,160,2000,460)], None, 'Dust puffs at both ends.'),
 ('bobbin_flutter','18', [(60,500,340,820)],  None, 'Bobbin only, with the swirl.'),
 ('button_tumble', '18', [(440,590,860,840)], None, 'Speed lines included.'),
 ('button_glide',  '18', [(960,590,1420,830)], None, ''),
 ('button_throw',  '18', [(1495,550,1810,870)], None, 'Thrown matchbox (row 2, top right) is excluded; it is the matchbox prop.'),
 ('pair_headbutt', '18', [(30,930,545,1270)], None, ''),
 ('bobbin_leap',   '18', 'SPLIT_BOBBIN', None, 'Bobbin and its motion lines only. The orange kitten standing beside it in the same cell is excluded.'),
 ('button_fall',   '18', [(1040,970,1360,1270)], None, 'Stars included.'),
 ('pair_dash',     '18', [(1370,980,2010,1270)], None, 'Speed lines included.'),
 # sheet 19
 ('bunny_idle',    '19', [(60,100,400,360)], 'TINT', 'Dust Bunny.'),
 ('bunny_puff',    '19', [(440,40,840,350)], 'TINT', 'Dust Bunny puffed out. Its spray drops (pale aqua) are separate parts and are not tinted.'),
 ('moth_flap',     '19', [(900,30,1230,380)], None, 'Moth with torch, wings level. A grey ground shadow under the feet is kept.'),
 ('moth_dive',     '19', [(1340,60,1880,420)], None, 'Moth diving with torch. The torch beam is included, so the sprite is wider than the moth.'),
 # sheet 20
 ('matchbox',      '20', [(15,170,190,420)], None, 'Intact.'),
 ('matchbox_broken','20', [(200,170,352,420)], None, 'Cracked box (row 1, col 2). The box with spilled matches to its right is not used.'),
 ('tin_match',     '20', [(30,480,305,800)], None, 'Open match tin.'),
 ('tin_cookie',    '20', [(1670,500,2030,800)], None, 'Open green tin.'),
 ('cog',           '20', [(30,900,305,1195)], None, 'Windows between spokes keyed out (paper-coloured pockets).'),
 ('cog_edge',      '20', [(320,900,485,1195)], None, 'Turning edge-on, with its motion lines (light grey arcs, kept).'),
 ('ribbon',        '20', [(530,920,815,1220)], None, 'Coral bow.'),
 ('nightlight_off','20', [(860,860,1100,1220)], None, ''),
 ('nightlight_lit','20', [(1150,860,1385,1220)], None, 'Pale hard-cut glow on the right edge of the moon is kept.'),
]

def in_region(cx, cy, regs):
    return any(r[0] <= cx <= r[2] and r[1] <= cy <= r[3] for r in regs)

def eye_components(rgb, sel):
    """Eye whites: bright, near-neutral components of at least 30 px inside the selection."""
    lum, sat = lum_sat(rgb)
    white = (lum >= 213) & (sat < 28) & sel
    lab, n = ndi.label(white, structure=np.ones((3, 3), int))
    eyes = np.zeros_like(sel)
    areas = []
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() >= 30:
            eyes |= m
            areas.append(int(m.sum()))
    return eyes, areas

BODY_LUM_MIN = 95
BODY_LUM_MAX = 223      # above this the luma-preserving scale would clip in red

def bunny_tint(rgb, sel, main):
    """Recolour the grey body of the bunny's main component to dust tan, keeping luminance.

    Body = main component, low saturation, BODY_LUM_MIN <= luma <= BODY_LUM_MAX, outside the
    eye whites (dilated 3 px), and not aqua (water: green or blue clearly above red).
    Ink (luma < 95) and eyes are not touched.
    """
    lum, sat = lum_sat(rgb)
    eyes_real, eye_areas = eye_components(rgb, main)
    eyes = cv2.dilate(eyes_real.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))).astype(bool)
    aqua = ((rgb[..., 1] - rgb[..., 0]) >= 8) | ((rgb[..., 2] - rgb[..., 0]) >= 8)
    body = main & (sat < 28) & (lum >= BODY_LUM_MIN) & (lum <= BODY_LUM_MAX) & (~eyes) & (~aqua)
    Ltan = float(TAN @ LUMA_W)
    ratio = TAN / Ltan
    out = rgb.astype(np.float64).copy()
    Y = lum[body]
    out[body] = np.clip(np.round(Y[:, None] * ratio[None, :]), 0, 255)
    return out.astype(np.int32), body, eyes, eyes_real, eye_areas

def finish(rgb, sel, name, band=None, a_band=None):
    """Crop to the selection (+2 px), alpha = selection feathered 1 px, unmixed edge band, downscale."""
    colour = rgb.astype(np.float32).copy()
    alpha = sel.astype(np.float32)
    if band is not None:
        colour[band] = FRINGE_INK
        alpha[band] = a_band[band]
    ys, xs = np.where(sel)
    H, W = sel.shape
    x0 = max(0, xs.min() - MARGIN); x1 = min(W, xs.max() + 1 + MARGIN)
    y0 = max(0, ys.min() - MARGIN); y1 = min(H, ys.max() + 1 + MARGIN)
    crop = colour[y0:y1, x0:x1]
    feather = cv2.GaussianBlur(sel.astype(np.float32)[y0:y1, x0:x1], (3, 3), 0.7)   # 1 px feather
    a = np.clip(alpha[y0:y1, x0:x1] * np.clip(feather, 0, 1), 0, 1)               # feather inward only
    prem = crop * a[..., None]
    w, h = x1 - x0, y1 - y0
    scale = min(1.0, MAXSIDE / max(w, h))
    nw, nh = max(1, round(w * scale)), max(1, round(h * scale))
    if scale < 1.0:
        pr = cv2.resize(prem, (nw, nh), interpolation=cv2.INTER_LANCZOS4)
        al = cv2.resize(a, (nw, nh), interpolation=cv2.INTER_LANCZOS4)
    else:
        pr, al = prem, a
    al = np.clip(al, 0, 1)
    col = np.where(al[..., None] > 1e-4, pr / np.maximum(al[..., None], 1e-4), 0)
    col = np.clip(np.round(col), 0, 255).astype(np.uint8)
    rgba = np.dstack([col, np.round(al * 255).astype(np.uint8)])
    img = Image.fromarray(rgba, 'RGBA')
    path = OUT + name + '.png'
    img.save(path, optimize=True)
    return dict(file='assets/art/' + name + '.png', w=nw, h=nh, bbox=[int(x0), int(y0), int(x1), int(y1)],
                fg_px=int(sel.sum()), scale=round(scale, 4)), rgba

if __name__ == '__main__':
    only = set(sys.argv[1:]) if len(sys.argv) > 1 else None
    os.makedirs(OUT, exist_ok=True)
    cache = {}
    manifest = []
    checks = {}
    for name, key, regs, tint, note in SPECS:
        if only and name not in only: continue
        if key not in cache:
            rgb = load(key)
            log = {}
            bg = bg_mask(rgb, key, log)
            fg = ~bg
            L = grouped(fg)
            Lbg = float(np.array(log['median']) @ LUMA_W)
            cache[key] = (rgb, fg, L, log, Lbg)
        rgb, fg, L, log, Lbg = cache[key]
        main = None
        if regs == 'SPLIT_BOBBIN':
            x0, y0, x1, y1 = 550, 960, 1020, 1260
            sub = np.zeros_like(fg)
            lab, n = ndi.label(fg, structure=np.ones((3, 3), int))
            sel = np.zeros_like(fg)
            for i in range(1, n + 1):
                ys, xs = np.where(lab == i)
                if len(xs) < 80 and not (x0 <= xs.mean() <= x1): continue
                if not (x0 <= xs.mean() <= x1 and y0 <= ys.mean() <= y1): continue
                if xs.mean() < 790:
                    sel |= lab == i
            main = sel
        else:
            gb = group_boxes(L)
            sel = np.zeros_like(fg)
            used = []
            for gid, b in gb.items():
                if b['area'] < 40: continue
                cx = (b['x0'] + b['x1']) / 2; cy = (b['y0'] + b['y1']) / 2
                if in_region(cx, cy, regs):
                    sel |= (L == gid)
                    used.append(gid)
            big = max(used, key=lambda g: gb[g]['area'])
            main = (L == big) & sel
        if tint == 'TINT':
            tinted, body, eyes, eyes_real, eye_areas = bunny_tint(rgb, sel, main)
            lum, sat = lum_sat(rgb)
            lum2, sat2 = lum_sat(tinted)
            ring = eyes & ~eyes_real
            neutral2 = (sat2 < 10) & (lum2 >= 100) & (lum2 <= 210)
            changed = np.any(tinted != rgb, axis=2)
            ink = (lum < 95) & main
            aqua = ((rgb[..., 1] - rgb[..., 0]) >= 8) | ((rgb[..., 2] - rgb[..., 0]) >= 8)
            untinted_body = main & (sat < 28) & (lum >= 95) & ~body & ~eyes & ~aqua
            checks[name] = dict(
                body_px=int(body.sum()), main_px=int(main.sum()),
                eye_components_ge30px_in_main=len(eye_areas), eye_areas=eye_areas,
                ink_and_eyes_unchanged=bool(np.array_equal(tinted[eyes], rgb[eyes]) and np.array_equal(tinted[ink], rgb[ink])),
                changed_px_outside_body=int((changed & ~body).sum()),
                changed_px_outside_main=int((changed & ~main).sum()),
                max_luma_drift_body=round(float(np.abs(lum2[body] - lum[body]).max()), 2),
                neutral_grey_in_main_outside_eye_ring=int((neutral2 & main & ~eyes).sum()),
                neutral_grey_in_eye_ring=int((neutral2 & ring).sum()),
                untinted_body_px_lum_over_223=int((untinted_body & (lum > BODY_LUM_MAX)).sum()),
                aqua_px_in_main=int((aqua & main).sum()),
                px_outside_main_in_selection=int((sel & ~main).sum()))
            rgb_use = tinted
        else:
            rgb_use = rgb
        # edge unmix: sel pixels within 2 px of the background that are grey-ish and darker than
        # the paper are set to ink colour, with alpha from how far they fall below the paper
        dist = ndi.distance_transform_edt(fg)
        lum_s, sat_s = lum_sat(rgb_use)
        band = sel & (dist <= 2) & (sat_s < 12) & (lum_s < Lbg + 3)
        a_band = np.clip((Lbg - lum_s) / (Lbg - LINK), 0, 1).astype(np.float32)
        meta, _ = finish(rgb_use, sel, name, band, a_band)
        entry = dict(name=name, file=meta['file'], w=meta['w'], h=meta['h'],
                     source='Art/Reference/' + SHEETS[key], sheet=key, bbox=meta['bbox'],
                     fg_px=meta['fg_px'], edge_px_unmixed=int(band.sum()), notes=note)
        if tint == 'TINT':
            entry['notes'] = (note + ' Tint: the main body (low saturation, luma 95 to 223, outside the eye whites dilated 3 px, '
                              'not aqua) is set to RGB = luma * (196,168,130) / luma(196,168,130), so each pixel keeps its luminance. '
                              'Ink (luma < 95) and the two eye whites are untouched.')
            entry['tint'] = dict(target_rgb=[196, 168, 130], method='luma-preserving scale', body_lum_range=[BODY_LUM_MIN, BODY_LUM_MAX],
                                 eye_white_threshold=213, eye_min_px=30, eye_dilate_px=3, aqua_rule='G-R>=8 or B-R>=8 excluded',
                                 body_region='main connected group of the selection')
        manifest.append(entry)
        print(name, 'sel px', meta['fg_px'], 'unmixed edge px', int(band.sum()), 'out', meta['w'], 'x', meta['h'],
              'bbox', meta['bbox'], 'groups', 'split' if regs == 'SPLIT_BOBBIN' else used)
    if checks:
        print('TINT CHECKS', json.dumps(checks, indent=1))
    if not only:
        json.dump(manifest, open(MAN, 'w'), indent=2)
        print('manifest written', len(manifest))
