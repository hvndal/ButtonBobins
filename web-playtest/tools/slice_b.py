"""Slicer B: cut kitchen props, shelves, counter, touch discs and one backdrop band
from the reference sheets. Throwaway playtest tooling; re-runnable.

Usage:
  python3 tools/slice_b.py analyze21   # print components of sheet 21, write contact sheet to scratch
  python3 tools/slice_b.py analyze12   # same for sheet 12
  python3 tools/slice_b.py export      # write assets/art/*.png and tools/art_manifest_b.json

Method (see SPEC-level notes in the manifest 'checked' field):
  background = light, low-saturation pixels reached from the image border by a flood
  that treats 2px-dilated ink as a wall; the flood is then grown 2px back into
  colour-matched light pixels so the ink halo does not stay opaque.
  Sheet 12 has a cream background, so "low saturation" is replaced by a distance
  to the sampled border colour.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

REF = '/home/user/ButtonBobins/Art/Reference'
SHEET21 = os.path.join(REF, '21-platform-kit-acts-i-ii.png')
SHEET12 = os.path.join(REF, '12-ui-and-pickups-sheet.png')
KEY05 = os.path.join(REF, '05-act-i-key-art-kitchen.png')
ROOT = '/home/user/ButtonBobins/web-playtest'
OUT_DIR = os.path.join(ROOT, 'assets', 'art')
TOOLS = os.path.join(ROOT, 'tools')
SCRATCH = '/tmp/claude-0/s/310881475680/scratchpad/slice_b'


def load_rgb(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(np.int16)


def chan_stats(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    return mx - mn, lum


def border_median(rgb, w=6):
    parts = [rgb[:w].reshape(-1, 3), rgb[-w:].reshape(-1, 3),
             rgb[:, :w].reshape(-1, 3), rgb[:, -w:].reshape(-1, 3)]
    return np.median(np.concatenate(parts), axis=0)


def border_labels(lab):
    edge = np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])
    return [v for v in np.unique(edge) if v != 0]


def background_masks(rgb, mode):
    """mode 'grey' (sheet 21, flat grey) or 'cream' (sheet 12)."""
    sat, lum = chan_stats(rgb)
    ink = lum < 90
    ink_d = ndi.binary_dilation(ink, iterations=2)
    med = border_median(rgb)
    dist = np.sqrt(((rgb - med) ** 2).sum(axis=-1))
    if mode == 'grey':
        colour_bg = (sat < 28) & (lum > 150)
    else:
        colour_bg = (dist < 30) & (lum > 150)
    passable = colour_bg & ~ink_d
    lab, _ = ndi.label(passable)
    core = np.isin(lab, border_labels(lab))
    grown = core | (ndi.binary_dilation(core, iterations=2) & colour_bg)
    return {'ink': ink, 'ink_d': ink_d, 'colour_bg': colour_bg,
            'core': core, 'bg': grown, 'med': med, 'dist': dist}


def enclosed_flat_holes(rgb, m, max_std=15.0, min_area=30, max_dist=8.0, max_sat=10.0):
    """Unreached background-coloured holes that are flat and neutral, e.g. grill gaps,
    the cup-handle loop. Bluish or warm light patches (cup band, glass) are kept."""
    cand = m['colour_bg'] & ~m['bg']
    lab, n = ndi.label(cand)
    border = set(border_labels(lab))
    holes = np.zeros(cand.shape, dtype=bool)
    report = []
    for i, sl in enumerate(ndi.find_objects(lab), start=1):
        if sl is None or i in border:
            continue
        mask = lab[sl] == i
        area = int(mask.sum())
        if area < min_area:
            continue
        px = rgb[sl][mask]
        mean = px.mean(axis=0)
        std = px.std(axis=0).max()
        sat = float(mean.max() - mean.min())
        d = float(np.sqrt(((mean - m['med']) ** 2).sum()))
        if d < max_dist and sat < max_sat and std < max_std:
            holes[sl] |= mask
            report.append((sl[1].start, sl[0].start, area, round(float(std), 1)))
    return holes, report


def foreground(rgb, mode, use_holes):
    m = background_masks(rgb, mode)
    holes, hole_report = (enclosed_flat_holes(rgb, m) if use_holes
                          else (np.zeros(rgb.shape[:2], dtype=bool), []))
    fg = ~(m['bg'] | holes)
    return fg, m, hole_report


def components(fg, min_area=40):
    lab, n = ndi.label(fg, structure=np.ones((3, 3), dtype=int))
    comps = []
    for i, sl in enumerate(ndi.find_objects(lab), start=1):
        if sl is None:
            continue
        area = int((lab[sl] == i).sum())
        if area < min_area:
            continue
        y0, y1 = sl[0].start, sl[0].stop
        x0, x1 = sl[1].start, sl[1].stop
        comps.append({'id': i, 'box': [x0, y0, x1, y1], 'area': area})
    return lab, comps


def contact_sheet(rgb, comps, path, tint=(255, 0, 255)):
    h, w = rgb.shape[:2]
    canvas = Image.new('RGB', (w, h), tint)
    base = Image.fromarray(rgb.astype(np.uint8))
    canvas.paste(base, (0, 0), mask=None)
    return canvas


def write_contact(fg, lab_comps, rgb, path, tint=(255, 0, 255)):
    h, w = fg.shape
    out = np.zeros((h, w, 3), dtype=np.uint8)
    out[:] = tint
    out[fg] = rgb[fg].astype(np.uint8)
    img = Image.fromarray(out)
    d = ImageDraw.Draw(img)
    try:
        font = ImageFont.load_default(size=34)
    except TypeError:
        font = ImageFont.load_default()
    for c in lab_comps:
        x0, y0, x1, y1 = c['box']
        d.rectangle([x0, y0, x1 - 1, y1 - 1], outline=(0, 255, 0), width=3)
        d.text((x0 + 4, y0 + 2), str(c['id']), fill=(255, 255, 0), font=font,
               stroke_width=3, stroke_fill=(0, 0, 0))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)


def analyze(sheet, mode, tag, use_holes):
    rgb = load_rgb(sheet)
    fg, m, hole_report = foreground(rgb, mode, use_holes)
    lab, comps = components(fg)
    print(f'{tag}: size {rgb.shape[1]}x{rgb.shape[0]}, border median {m["med"].tolist()}')
    print(f'{tag}: flat holes keyed: {len(hole_report)} {hole_report[:12]}')
    print(f'{tag}: {len(comps)} components (area>=40)')
    for c in comps:
        print(c['id'], c['box'], c['area'])
    write_contact(fg, comps, rgb, os.path.join(SCRATCH, f'contact_{tag}.png'))
    np.save(os.path.join(SCRATCH, f'lab_{tag}.npy'), lab)
    return rgb, fg, lab, comps


LONG_CAP = 480
MARGIN = 2

# Sheet 21 component ids come from `analyze21` (boxes printed there).
ITEMS21 = [
    # name, component id, source note
    ('shelf_long', 1, 'row 1, col 1: long shelf with brackets'),
    ('shelf_short', 3, 'row 1, col 2'),
    ('shelf_bracket', 2, 'row 1, col 3'),
    ('spoon', 9, 'row 2, col 1, on its tile'),
    ('fork', 5, 'row 2, col 2, on its tile'),
    ('cup', 6, 'row 2, col 3, on its tile'),
    ('saucer', 10, 'row 2, col 4, on its tile'),
    ('shaker', 4, 'row 2, col 5, spice jar on its tile'),
    ('grill', 7, 'row 2, col 6'),
    ('rolling_pin', 8, 'row 2, col 7, on its tile'),
    ('counter_strip', 11, 'row 3 band: drawer unit with cream tiled top; '
                          'gas burner and dough spill above the tile top are cut away'),
]
COUNTER_TOP_Y = 528  # first full-width row of the cream tile top (burner base ends at y 526)

# Touch discs on sheet 12: circle fitted to each bezel ring (centre x, centre y, radius).
# Circle masking drops the "TOUCH BUTTONS" header, the motion dashes and the labels.
DISCS12 = [
    ('btn_paw', 983, 983, 105, 877, 'teal paw disc, above "PAW BUTTON" label'),
    ('btn_swap', 1393, 980, 111, 866, 'orange swap disc, above "SWAP BUTTON" label'),
]
BG_BOX = (1020, 0, 1800, 640)  # key art 05, original pixels


def feather_alpha(mask):
    a = ndi.gaussian_filter(mask.astype(np.float32), 0.6)
    return np.clip(a, 0.0, 1.0)


def bbox_with_margin(mask, shape, margin=MARGIN):
    ys, xs = np.where(mask)
    h, w = shape
    x0 = max(int(xs.min()) - margin, 0)
    y0 = max(int(ys.min()) - margin, 0)
    x1 = min(int(xs.max()) + 1 + margin, w)
    y1 = min(int(ys.max()) + 1 + margin, h)
    return [x0, y0, x1, y1]


def cap_size(w, h):
    s = min(1.0, LONG_CAP / float(max(w, h)))
    return max(1, round(w * s)), max(1, round(h * s))


def save_rgba(rgb, mask, path, box):
    """Cut RGBA from rgb using mask (bool), feathered 1 px, cropped to box.
    Colour outside the mask is replaced by the nearest foreground colour, so the
    1 px feather does not carry sheet background grey onto the ink edge."""
    a = feather_alpha(mask)
    x0, y0, x1, y1 = box
    crop_rgb = np.clip(rgb[y0:y1, x0:x1], 0, 255).astype(np.uint8)
    crop_m = mask[y0:y1, x0:x1]
    if (~crop_m).any():
        idx = ndi.distance_transform_edt(~crop_m, return_distances=False,
                                         return_indices=True)
        crop_rgb = crop_rgb[idx[0], idx[1]]
    rgba = np.zeros((y1 - y0, x1 - x0, 4), dtype=np.uint8)
    rgba[..., :3] = crop_rgb
    rgba[..., 3] = (a[y0:y1, x0:x1] * 255 + 0.5).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    w, h = im.size
    nw, nh = cap_size(w, h)
    if (nw, nh) != (w, h):
        # premultiplied resize so LANCZOS does not bleed transparent colour
        im = im.convert('RGBa').resize((nw, nh), Image.LANCZOS).convert('RGBA')
    im.save(path, optimize=True)
    return im.size


def export():
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(TOOLS, exist_ok=True)
    os.makedirs(SCRATCH, exist_ok=True)
    s21 = load_rgb(SHEET21)
    fg21, m21, _ = foreground(s21, 'grey', True)
    lab21, comps21 = components(fg21)
    sheet21_name = os.path.basename(SHEET21)
    manifest = []

    for name, cid, note in ITEMS21:
        mask = (lab21 == cid)
        if name == 'counter_strip':
            mask[:COUNTER_TOP_Y, :] = False
        box = bbox_with_margin(mask, mask.shape)
        path = os.path.join(OUT_DIR, f'{name}.png')
        w, h = save_rgba(s21, mask, path, box)
        manifest.append({'name': name, 'file': f'assets/art/{name}.png', 'w': w, 'h': h,
                         'source': f'Art/Reference/{sheet21_name} component {cid} ({note})',
                         'sheet': '21', 'bbox': box})

    s12 = load_rgb(SHEET12)
    fg12, m12, _ = foreground(s12, 'cream', False)
    lab12, _ = components(fg12, min_area=1)
    sheet12_name = os.path.basename(SHEET12)
    yy, xx = np.mgrid[0:s12.shape[0], 0:s12.shape[1]]
    for name, cx, cy, r, ytop, note in DISCS12:
        circle = (xx - cx) ** 2 + (yy - cy) ** 2 <= (r + 0.5) ** 2
        circle &= (yy >= ytop)
        mask = circle & fg12
        box = bbox_with_margin(mask, mask.shape)
        path = os.path.join(OUT_DIR, f'{name}.png')
        w, h = save_rgba(s12, mask, path, box)
        manifest.append({'name': name, 'file': f'assets/art/{name}.png', 'w': w, 'h': h,
                         'source': f'Art/Reference/{sheet12_name} ({note}); circle c=({cx},{cy}) r={r}',
                         'sheet': '12', 'bbox': box})

    k5 = load_rgb(KEY05)
    x0, y0, x1, y1 = BG_BOX
    band = k5[y0:y1, x0:x1].astype(np.uint8)
    im = Image.fromarray(band, 'RGB')
    w, h = im.size
    nw, nh = cap_size(w, h)
    if (nw, nh) != (w, h):
        im = im.resize((nw, nh), Image.LANCZOS)
    path = os.path.join(OUT_DIR, 'bg_window.png')
    im.save(path, optimize=True)
    manifest.append({'name': 'bg_window', 'file': 'assets/art/bg_window.png', 'w': im.size[0],
                     'h': im.size[1],
                     'source': f'Art/Reference/{os.path.basename(KEY05)} crop x {x0}-{x1}, y {y0}-{y1}',
                     'sheet': '05', 'bbox': [x0, y0, x1, y1]})

    out_path = os.path.join(TOOLS, 'art_manifest_b.json')
    with open(out_path, 'w') as f:
        json.dump(manifest, f, indent=2)
    for e in manifest:
        print(e['name'], e['w'], e['h'], e['bbox'])
    print('manifest', out_path)
    return manifest


def check_sheet(manifest, path):
    """Magenta contact sheet of every output, for a visual check."""
    ims = []
    for e in manifest:
        im = Image.open(os.path.join(ROOT, e['file'])).convert('RGBA')
        ims.append((e['name'], im))
    cell_w = 520
    rows = []
    x, y, row_h = 0, 0, 0
    placed = []
    for name, im in ims:
        if x + min(im.size[0], cell_w) > 1400:
            x = 0
            y += row_h + 40
            row_h = 0
        placed.append((x, y, name, im))
        x += max(im.size[0], 160) + 30
        row_h = max(row_h, im.size[1])
    H = y + row_h + 40
    sheet = Image.new('RGBA', (1400, H), (255, 0, 255, 255))
    d = ImageDraw.Draw(sheet)
    font = ImageFont.load_default(size=20)
    for px, py, name, im in placed:
        sheet.alpha_composite(im, (px, py + 22))
        d.text((px, py), name, fill=(255, 255, 0, 255), font=font)
    sheet.convert('RGB').save(path)


if __name__ == '__main__':
    os.makedirs(SCRATCH, exist_ok=True)
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'analyze21':
        analyze(SHEET21, 'grey', 's21', use_holes=True)
    elif cmd == 'analyze12':
        analyze(SHEET12, 'cream', 's12', use_holes=False)
    elif cmd == 'export':
        man = export()
        check_sheet(man, os.path.join(SCRATCH, 'check_outputs_b.png'))
    else:
        print(__doc__)
