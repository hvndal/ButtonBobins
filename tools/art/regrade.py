#!/usr/bin/env python3
"""Second grade of pictures that fought the cast: it repaints nothing, it only changes colour, light and soft edges.

  python3 tools/art/regrade.py        then: python3 tools/harmonise/harmonise.py

The picture as it was before this tool is kept in Art/Originals/regrade, and every run starts from there, so running it
twice gives the same picture. New art under one of these names: delete its file in Art/Originals/regrade first.
  walls       art direction 2.5: less colour, contrast and light, a little night teal, a slight blur
  glass       the tumbler of Level 2: soft outer edges, round foot, no rectangle
  tea         the bath of tea in the brown of the cups' tea
  hot         Ol' Crackle heated: the brushed steel of his other drawings turned red, his gloves still gloves
  ink         purple and red outlines of bought effects to the cast's brown ink; webs cream
  health      an amber bar with an ink line and a rounded cap, in three pieces, and Level 2's brackets in copper
"""
import glob, json, pathlib, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ni

ROOT = pathlib.Path(__file__).resolve().parents[2]
RES, ORIG, KEEP = ROOT / 'ButtonBobbin/Resources', ROOT / 'Art/Originals', ROOT / 'Art/Originals/regrade'
GREY = np.array([0.299, 0.587, 0.114])
INK = np.array([35, 21, 12]) / 255


def source(path):
    """The picture before this tool: kept once, from the harmoniser's original if there is one."""
    rel = path.relative_to(RES)
    kept = KEEP / rel
    if not kept.exists():
        kept.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(ORIG / rel if (ORIG / rel).exists() else path, kept)
    return Image.open(kept)


def find(name):
    hits = [pathlib.Path(p) for p in glob.glob(f'{RES}/**/{name}.*', recursive=True) if p.endswith(('.png', '.webp', '.jpg'))]
    assert len(hits) == 1, (name, hits)
    return hits[0]


def split(im):
    a = np.asarray(im.convert('RGBA')).astype(float) / 255
    return a[..., :3].copy(), a[..., 3].copy()


def write(path, c, al):
    im = Image.fromarray((np.clip(np.dstack([c, al]), 0, 1) * 255).round().astype('uint8'), 'RGBA')
    im.save(path, **({'lossless': True} if path.suffix == '.webp' else {'optimize': True}))


def ease(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ramp(L, stops):
    xs = [s[0] for s in stops]
    return np.dstack([np.interp(L, xs, [s[1][i] / 255 for s in stops]) for i in range(3)])


def wall(name, sat, contrast, bright, teal, blur):
    path = find(name)
    c, _ = split(source(path))
    c = ni.gaussian_filter(c, (blur, blur, 0), mode='nearest')
    L = (c @ GREY)[..., None]
    c = L + (c - L) * sat
    c = (0.30 + (c - 0.30) * contrast) * bright
    c = c * (1 - teal) + teal * (0.35 * np.array([0.06, 0.20, 0.25]) + 0.65 * L * np.array([0.50, 1.02, 1.12]))
    Image.fromarray((np.clip(c, 0, 1) * 255).round().astype('uint8')).save(path, quality=88)


def glass():
    path = find('glass')
    c, al = split(source(path))
    h, w = al.shape
    al = ni.gaussian_filter(al, 1.6)
    y, x = np.mgrid[0:h, 0:w].astype(float)
    # Distance inside a box with a round foot; its walls fade out over a tenth of its width, the top over a third.
    r = 70
    dx, side = np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)
    low = (h - 1 - y)
    corner = (dx < r) & (low < r)
    inside = np.where(corner, r - np.hypot(r - dx, r - low), np.minimum(dx, low))
    al *= ease(inside, 0, 26) * ease(y, 0, h * 0.33)
    write(path, c, al * 1.15)


def tea():
    path = find('teabed')
    c, al = split(source(path))
    L = c @ GREY
    L = ni.gaussian_filter(L, 0.6)
    to = ramp(L / max(1e-6, np.percentile(L[al > 0.5], 99)), [(0, (20, 12, 9)), (0.35, (62, 35, 19)), (0.7, (112, 68, 34)), (0.88, (154, 101, 53)), (1, (196, 146, 88))])
    write(path, c * 0.12 + to * 0.88, al)


def hot(name):
    path = find(name)
    c, al = split(source(path))
    L = c @ GREY
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    red = ease(r - np.maximum(g, b), 0.10, 0.26)
    warm = red * ease(g / np.maximum(r, 1e-6), 0.78, 0.55)                  # his face, teeth and gloves keep their cream
    lum = np.clip(L / 0.50, 0, 1)
    fine = ni.gaussian_filter(np.random.default_rng(7).normal(size=L.shape), (0.7, 2.2)) * 0.10      # the brushed steel of the other set
    metal = ramp(np.clip(lum + fine * (lum > 0.25), 0, 1), [(0, INK * 255), (0.25, (70, 26, 18)), (0.55, (146, 50, 28)), (0.85, (188, 82, 44)), (1, (216, 128, 76))])
    out = c * (1 - warm[..., None]) + metal * warm[..., None]
    if name == 'crackle_hot_1':                                             # the one drawing whose gloves were red too
        h, w = L.shape
        m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m)
        d.polygon([(0, int(h * .775)), (int(w * .13), int(h * .775)), (int(w * .20), int(h * .86)), (int(w * .17), h), (0, h)], fill=255)
        d.polygon([(int(w * .76), int(h * .80)), (w, int(h * .76)), (w, h), (int(w * .76), h)], fill=255)
        glove = np.asarray(m.filter(ImageFilter.GaussianBlur(2))).astype(float)[..., None] / 255
        cream = ramp(np.clip(L / 0.52, 0, 1), [(0, INK * 255), (0.35, (96, 66, 42)), (0.6, (214, 176, 126)), (1, (244, 218, 176))])
        keep = (ease(al, 0.85, 0.98) * ease(red + (L < 0.25), 0.2, 0.6))[..., None] * glove
        out = out * (1 - keep) + cream * keep
    write(path, out, al)


def outlines(name, mute=0.86):
    """Purple, blue or black lines to brown ink, loud yellow a little quieter."""
    path = find(name)
    c, al = split(source(path))
    L = c @ GREY
    cold = ease(c[..., 2] - c[..., 1], 0.0, 0.10) * ease(L, 0.62, 0.35)
    dark = np.maximum(cold, ease(L, 0.24, 0.12))[..., None]
    c = c * (1 - dark) + (INK + 0.35 * L[..., None] * np.array([1.0, 0.7, 0.45])) * dark
    L = (c @ GREY)[..., None]
    c = (L + (c - L) * mute) * np.array([0.98, 0.955, 0.90])
    write(path, c, al)


def cream(name):
    path = find(name)
    c, al = split(source(path))
    L = c @ GREY
    write(path, ramp(L, [(0, INK * 255), (0.35, (96, 74, 52)), (0.8, (214, 190, 148)), (1, (238, 218, 178))]), al * ease(al, 0.05, 0.3))


def calm_red(name):
    """The red cross on his cheek: a plaster in ink, not a warning."""
    path = find(name)
    c, al = split(source(path))
    L = c @ GREY
    red = (ease(c[..., 0] - np.maximum(c[..., 1], c[..., 2]), 0.12, 0.26))
    h, w = L.shape
    y, x = np.mgrid[0:h, 0:w]
    red *= (y > h * 0.73) & (y < h * 0.91) & (x > w * 0.17) & (x < w * 0.33)
    to = INK + 0.5 * L[..., None] * np.array([1.0, 0.72, 0.46])
    write(path, c * (1 - red[..., None]) + to * red[..., None], al)


def health():
    """Amber in an ink line: left end, a middle that stretches, a rounded cap. Painted from the old fill's own wood grain."""
    path = find('ui_hp_fill')
    c, _ = split(source(path))
    h, w, S = 56, 400, 4
    c = np.asarray(Image.fromarray((c * 255).astype('uint8')).resize((w, h), Image.LANCZOS)).astype(float) / 255
    y = np.linspace(0, 1, h)[:, None]
    L = c @ GREY
    light = np.clip(0.62 + (L - L.mean()) * 1.1 - 0.42 * ease(y, 0.45, 1.0) + 0.20 * np.exp(-((y - 0.26) / 0.09) ** 2), 0, 1)
    col = ramp(light, [(0, (96, 52, 20)), (0.3, (168, 98, 32)), (0.62, (226, 156, 58)), (0.85, (246, 200, 112)), (1, (252, 226, 168))])
    big = Image.new('L', (w * S, h * S), 0)
    ImageDraw.Draw(big).rounded_rectangle((2, 2, w * S - 3, h * S - 3), radius=24 * S, fill=255)
    al = np.asarray(big.resize((w, h), Image.LANCZOS)).astype(float) / 255
    wob = ni.gaussian_filter1d(np.random.default_rng(3).normal(size=w), 9) * 5
    depth = ni.distance_transform_edt(np.pad(al > 0.5, 1))[1:-1, 1:-1] + wob[None]
    line = ease(depth, 6.4, 4.6)[..., None]
    col = col * (1 - line) + INK * line
    art = json.loads((RES / 'Shared/packs/ui/art.json').read_text())
    for name, x0, x1 in (('ui_hp_fill_l', 0, 28), ('ui_hp_fill', 28, w - 28), ('ui_hp_fill_r', w - 28, w)):
        out = RES / f'Shared/packs/ui/art/{name}.png'
        write(out, col[:, x0:x1], al[:, x0:x1])
        art[name] = {'file': f'art/{name}.png', 'w': x1 - x0, 'h': h, 'ref': 0, 'ax': 0, 'ay': 0, 'box': 0}
    (RES / 'Shared/packs/ui/art.json').write_text(json.dumps(art, separators=(',', ':'), ensure_ascii=False))


if __name__ == '__main__':
    for j in range(4):
        for i in range(4): wall(f'sinkwall_{j}_{i}', 0.88, 0.72, 0.80, 0.26, 1.0)
    for n in ('crocks', 'hearth', 'nook', 'pantry', 'planks', 'post'): wall('wall3_' + n, 0.92, 0.82, 0.94, 0.08, 0.8)
    glass(); tea(); health()
    for n in ('hot_1', 'hot_2', 'roar'): hot('crackle_' + n)
    calm_red('crackle_dazed')
    for n in ('blast_1', 'blast_2'): outlines(n)
    cream('web')
