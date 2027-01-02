#!/usr/bin/env python3
"""Border flood-fill background removal for flat-grey sprite sheets.
Only background connected to the image border is removed, so enclosed light areas
(Bobbin's white fur, gloves, highlights) stay fully opaque.
Usage: python3 cutout.py  (processes 01_characters, 02_enemies_bosses, 03_living_props, 05_fx_pickups)
"""
import numpy as np, glob, os
from PIL import Image

def blur(a, sigma):
    rad = max(1, int(3 * sigma)); x = np.arange(-rad, rad + 1, dtype=np.float32)
    k = np.exp(-0.5 * (x / sigma) ** 2); k /= k.sum()
    p = np.pad(a.astype(np.float32), ((0, 0), (rad, rad)), mode="edge"); a = sum(k[i] * p[:, i:i + a.shape[1]] for i in range(len(k)))
    p = np.pad(a, ((rad, rad), (0, 0)), mode="edge"); return sum(k[i] * p[i:i + a.shape[0], :] for i in range(len(k)))

def flood_from_border(cand):
    reach = np.zeros_like(cand)
    reach[0, :] = cand[0, :]; reach[-1, :] = cand[-1, :]; reach[:, 0] = cand[:, 0]; reach[:, -1] = cand[:, -1]
    while True:
        prev = reach.sum()
        m = reach.copy()
        m[1:, :] |= reach[:-1, :]; m[:-1, :] |= reach[1:, :]; m[:, 1:] |= reach[:, :-1]; m[:, :-1] |= reach[:, 1:]
        reach = m & cand
        if reach.sum() == prev:
            return reach

def cutout(path, tol=26.0, soft=14.0):
    im = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    border = np.concatenate([im[:6].reshape(-1, 3), im[-6:].reshape(-1, 3), im[:, :6].reshape(-1, 3), im[:, -6:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    d = np.sqrt(((im - bg) ** 2).sum(axis=2))
    bgmask = flood_from_border(d < tol + soft)
    a = np.ones(d.shape, np.float32)
    a[bgmask] = np.clip((d - tol) / soft, 0, 1)[bgmask]
    a = blur(a, 0.7)
    aa = np.clip(a, 1e-3, 1)[..., None]
    rgb = np.clip((im - (1 - aa) * bg) / aa, 0, 255)
    rgb = np.where(a[..., None] > 0.02, rgb, im)
    return Image.fromarray(np.dstack([rgb, a * 255]).astype(np.uint8), "RGBA")

if __name__ == "__main__":
    os.makedirs("transparent_sprites", exist_ok=True)
    files = sorted(sum([glob.glob(d + "/*.png") for d in ("01_characters", "02_enemies_bosses", "03_living_props", "05_fx_pickups")], []))
    for f in files:
        name = f.split("/")[0] + "__" + os.path.basename(f).replace(".png", "_transparent.png")
        cutout(f).save("transparent_sprites/" + name)
        print(name)
