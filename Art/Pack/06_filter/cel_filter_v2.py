#!/usr/bin/env python3
"""1930s cel filter v2 for Button & Bobbin: The Midnight House.
Distinct late-1930s 3-strip Technicolor / Fleischer look.
Usage: python3 cel_filter_v2.py input.png output.png [--strength 1.0] [--specks] [--seed 7]
"""
import sys, argparse
import numpy as np
from PIL import Image

def gaussian_filter(arr, sigma):
    sigma = float(max(sigma, 0.3))
    rad = max(1, int(3 * sigma))
    x = np.arange(-rad, rad + 1, dtype=np.float32)
    k = np.exp(-0.5 * (x / sigma) ** 2); k /= k.sum()
    a = arr.astype(np.float32)
    p = np.pad(a, ((0, 0), (rad, rad)), mode="reflect")
    a = sum(k[i] * p[:, i:i + a.shape[1]] for i in range(len(k)))
    p = np.pad(a, ((rad, rad), (0, 0)), mode="reflect")
    a = sum(k[i] * p[i:i + a.shape[0], :] for i in range(len(k)))
    return a

def _shift(ch, xx, yy, dx, dy):
    h, w = ch.shape
    sx = np.clip(xx + dx, 0, w - 1); sy = np.clip(yy + dy, 0, h - 1)
    x0 = np.floor(sx).astype(int); y0 = np.floor(sy).astype(int)
    x1 = np.minimum(x0 + 1, w - 1); y1 = np.minimum(y0 + 1, h - 1)
    fx = sx - x0; fy = sy - y0
    return (ch[y0, x0] * (1 - fx) * (1 - fy) + ch[y0, x1] * fx * (1 - fy)
            + ch[y1, x0] * (1 - fx) * fy + ch[y1, x1] * fx * fy)

def cel_filter_v2(img, paper=None, strength=1.0, specks=False, seed=7):
    s = float(strength)
    a = np.asarray(img.convert("RGB")).astype(np.float32) / 255.0
    h, w, _ = a.shape
    rng = np.random.default_rng(seed)

    # 1. Matte lifted blacks + gentle film S-curve
    lift = 0.055 * s
    a = a * (1.0 - lift - 0.02) + lift
    a = a + 0.16 * s * (a - 0.5) * (1 - np.abs(2 * a - 1))
    a = np.clip(a, 0, 1)

    # 2. 3-strip Technicolor separation
    L = (0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2])
    shadow_w = (1 - L) ** 1.5
    high_w = L ** 1.4
    mid_w = np.clip(1 - np.abs(L - 0.5) * 2, 0, 1) ** 1.2
    prussian = np.array([-0.085, -0.030, 0.105], np.float32)   # velvety indigo shadows
    coral = np.array([0.070, 0.022, -0.030], np.float32)       # coral mids
    amber = np.array([0.105, 0.050, -0.095], np.float32)       # amber highlights
    a = a + s * (prussian * shadow_w[..., None] + coral * mid_w[..., None] * 0.8 + amber * high_w[..., None])
    # dye-transfer saturation, warm bias
    g = a.mean(axis=2, keepdims=True)
    a = g + (a - g) * (1 + 0.22 * s)
    a[..., 0] *= 1 + 0.035 * s
    a[..., 2] *= 1 - 0.02 * s
    a = np.clip(a, 0, 1)

    # 3. Warm optical halation / bloom on highlights
    lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    bright = np.clip((lum - 0.58) / 0.42, 0, 1) ** 1.4
    tight = gaussian_filter(bright, w / 300)
    wide = gaussian_filter(bright, w / 80)
    bloom = 0.55 * tight + 0.75 * wide
    halo = np.stack([bloom * 1.0, bloom * 0.62, bloom * 0.30], axis=2) * (0.95 * s)
    a = 1 - (1 - a) * (1 - np.clip(halo, 0, 1))

    # 4. Chromatic aberration growing toward frame edges
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx, ny = (xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2)
    r = np.sqrt(nx ** 2 + ny ** 2) / np.sqrt(2)
    edge = np.clip((r - 0.25) / 0.75, 0, 1) ** 1.3
    k = w * 0.0042 * s
    dx, dy = nx * k * edge, ny * k * edge
    a = np.stack([_shift(a[..., 0], xx, yy, dx, dy), a[..., 1], _shift(a[..., 2], xx, yy, -dx, -dy)], axis=2)

    # 5. Painted-paper / cel texture
    if paper is not None:
        p = np.asarray(paper.convert("L").resize((w, h), Image.LANCZOS)).astype(np.float32) / 255.0
        p = p - gaussian_filter(p, w / 60)
        a = a * (1 + p[..., None] * 1.6 * s)

    # 6. Fine 35mm grain, strongest in midtones
    n = gaussian_filter(rng.normal(0, 1, (h, w)).astype(np.float32), 0.55)
    n /= n.std() + 1e-6
    nc = gaussian_filter(rng.normal(0, 1, (h, w)).astype(np.float32), 0.8); nc /= nc.std() + 1e-6
    lum2 = a.mean(axis=2)
    amt = 0.062 * s * (1 - np.abs(lum2 - 0.5) * 1.1)
    a = a + (n * 0.8 + nc * 0.2)[..., None] * amt[..., None]

    # 7. Optional tiny film specks and hairlines
    if specks:
        count = max(2, int(w * h / 90000))
        for _ in range(count):
            cx, cy = rng.integers(0, w), rng.integers(0, h)
            rad = int(rng.integers(1, 3))
            y0, y1 = max(0, cy - rad), min(h, cy + rad + 1)
            x0, x1 = max(0, cx - rad), min(w, cx + rad + 1)
            a[y0:y1, x0:x1] *= 0.55 if rng.random() < 0.6 else 1.0
            if rng.random() >= 0.6:
                a[y0:y1, x0:x1] = np.minimum(1, a[y0:y1, x0:x1] + 0.25)
        for _ in range(max(1, count // 3)):
            x = int(rng.integers(0, w)); y = int(rng.integers(0, h - 20))
            ln = int(rng.integers(12, 40))
            for t in range(ln):
                xi = int(np.clip(x + np.sin(t / 6) * 2, 0, w - 1))
                if y + t < h:
                    a[y + t, xi] *= 0.7

    # 8. Classic projector vignette (warm-dark, not blue)
    vig = 1 - 0.52 * s * np.clip((r - 0.38) / 0.62, 0, 1) ** 1.7
    a = a * vig[..., None]
    a[..., 2] *= 1 - 0.06 * s * np.clip((r - 0.5) / 0.5, 0, 1)  # corners stay warm
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("input"); ap.add_argument("output")
    ap.add_argument("--paper", default="/workspace/bb-art-samples/refs/14-texture-painted-paper.png")
    ap.add_argument("--strength", type=float, default=1.0)
    ap.add_argument("--specks", action="store_true")
    ap.add_argument("--seed", type=int, default=7)
    args = ap.parse_args()
    paper = Image.open(args.paper) if args.paper else None
    cel_filter_v2(Image.open(args.input), paper, args.strength, args.specks, args.seed).save(args.output)
