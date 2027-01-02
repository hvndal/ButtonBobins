#!/usr/bin/env python3
"""The Hush's curls of smoke, cut from the art pack's tendril sheet and turned to its one grey. Writes a package folder;
add it with: node tools/export_swift_assets.js pack shared hush <out>. usage: hush_pack.py <tendrils sheet.png> <out>"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

sheet, out = Image.open(sys.argv[1]).convert('RGBA'), sys.argv[2]
os.makedirs(out + '/art', exist_ok=True)
art, W, H = {}, sheet.width, sheet.height
dark, light = np.array([40, 44, 58.0]), np.array([176, 184, 198.0])
for n, column in ((1, 2), (2, 3)):
    im = sheet.crop((W * column // 4, 0, W * (column + 1) // 4, H))
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    a = np.asarray(im).astype(np.float32)
    # the thin motion ticks round the curls are left out
    label, count = ndimage.label(a[..., 3] > 40)
    size = ndimage.sum(a[..., 3] > 40, label, range(1, count + 1))
    keep = np.isin(label, [i + 1 for i, s in enumerate(size) if s > 0.012 * max(1, size.max())])
    keep = ndimage.binary_dilation(keep, iterations=2)
    grey = (a[..., :3] @ [0.3, 0.59, 0.11] / 225).clip(0, 1)[..., None]
    rgb = dark + (light - dark) * grey
    im = Image.fromarray(np.dstack([rgb, a[..., 3] * keep]).clip(0, 255).astype(np.uint8))
    im = im.crop(im.getbbox())
    im.save(f'{out}/art/hush_{n}.png')
    art[f'hush_{n}'] = {'file': f'art/hush_{n}.png', 'w': im.width, 'h': im.height, 'ref': 0, 'ax': 0, 'ay': 0, 'box': 0}
    print(n, im.size)
json.dump(art, open(out + '/art.json', 'w'), separators=(',', ':'))
