"""The full-bleed title picture, from Art/Reference/10-title-screen.png as cleaned for the app (title_screen_*.png).

usage: python3 tools/ui_art/title.py <folder with title_screen_en.png, title_screen_nosub.png, title_overlay.png> <out folder>

The source is a framed 1936 x 1152 picture. A phone is wider than that and an iPad squarer, so the corner pieces and the
side rails go, the stage gets darker leg curtains on both sides, and the top and bottom rails run on. Everything added is
copied from the same picture. TitleView crops it: see TitleArt there for the numbers written here.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

LEFT, RIGHT = 430, 300                     # what is added on each side, px
L0, R0 = 58, 1878                          # the curtains' outer edges in the source
SRC, OUT = sys.argv[1], sys.argv[2]


def load(name, mode='RGB'):
    return np.asarray(Image.open(f'{SRC}/{name}').convert(mode)).astype(np.float32)


def feather(a, b, x0, x1, y0, y1, soft=14):
    """a with b's box over it, soft at the edges."""
    m = np.zeros(a.shape[:2], np.float32); m[y0:y1, x0:x1] = 1
    m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(soft))).astype(np.float32)[..., None] / 255
    return a * (1 - m) + b * m


def no_plaque(a):
    """The blank plate at the lower left goes: night sky, then table."""
    rng = np.random.default_rng(3)
    b = a.copy()
    x0, x1, y0, y1 = 176, 556, 736, 1016
    u = np.linspace(0, 1, x1 - x0)[None, :, None]
    sky = a[y0:y1, x0 - 9:x0].mean(1, keepdims=True) * (1 - u) + a[y0:y1, x1:x1 + 9].mean(1, keepdims=True) * u
    sky = np.asarray(Image.fromarray(sky.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7))).astype(np.float32)
    grain = rng.normal(0, 4.5, sky.shape[:2])[..., None]
    b[y0:y1, x0:x1] = sky + grain
    wood_top = 986
    strip = a[wood_top:1016, 556:646]
    wide = np.concatenate([strip[:, ::-1], strip] * 3, 1)[:, :x1 - x0]
    b[wood_top:1016, x0:x1] = wide
    return feather(a, b, x0 + 6, x1 - 6, y0 + 4, y1 - 4, 4)


def calm_sky(a, x0=496, x1=1504, y0=356, y1=508):
    """The sky behind the words: the mirrored patch there becomes plain night, from the dark pixels round it."""
    dark = ((a.mean(2) < 62) & (a[..., 2] >= a[..., 0]) & (a[..., 2] > 24)).astype(np.float32)
    def soft(x):
        k = np.hanning(121); k /= k.sum()
        x = np.apply_along_axis(np.convolve, 1, x[y0 - 130:y1 + 130], k, 'same')
        out = np.zeros(a.shape[:2]); out[y0 - 130:y1 + 130] = np.apply_along_axis(np.convolve, 0, x, k, 'same'); return out
    w = soft(dark) + 1e-3
    sky = np.stack([soft(a[..., i] * dark) / w for i in range(3)], -1)
    sky += np.random.default_rng(5).normal(0, 3.5, sky.shape[:2])[..., None]
    return feather(a, sky, x0 + 12, x1 - 12, y0 + 10, y1 - 10, 10)


def leg(a, width, h):
    """A curtain hanging straight, from the folds below the tie-back, top to bottom."""
    fold = a[770:940, 62:140].mean(0)                    # the folds' colours across
    fold = np.concatenate([fold, fold[::-1]], 0)
    xs = np.arange(width) * 1.0
    # folds of uneven width, so that it does not read as a pattern
    warp = xs + 16 * np.sin(xs / 47.0) + 9 * np.sin(xs / 19.0 + 1)
    row = fold[(np.abs(warp).astype(int)) % len(fold)]
    c = np.repeat(row[None], h, 0)
    g = a[770:880, 62:140] - np.asarray(Image.fromarray(a[770:880, 62:140].astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32)
    gg = np.concatenate([np.concatenate([g, g[:, ::-1]], 1), np.concatenate([g[::-1], g[::-1, ::-1]], 1)], 0)
    gg = np.tile(gg, (h // gg.shape[0] + 1, width // gg.shape[1] + 1, 1))[:h, :width]
    shade = np.linspace(0.95, 0.6, h)[:, None, None]
    return (c * shade + gg) * 0.66


def stage(a):
    h, w, _ = a.shape
    a = no_plaque(a)
    W = LEFT + w + RIGHT
    out = np.zeros((h, W, 3), np.float32)
    out[:, LEFT:LEFT + w] = a
    legL = leg(a, LEFT + 240, h)
    # where the leg curtain stops and the drawn drape begins: it swings out over the corner pieces
    ys = np.arange(h)
    def ease(y0, y1):
        u = np.clip((ys - y0) / (y1 - y0), 0, 1)
        return u * u * (3 - 2 * u)
    swing = 6 + 156 * (1 - ease(215, 520)) + 150 * ease(800, 950) + 4 * np.sin(ys / 37.0)
    lim = LEFT + L0 + swing
    xs = np.arange(LEFT + 240)[None]
    m = np.clip((lim[:, None] - xs) / 5 + .5, 0, 1)[..., None]
    # a shadow where one hangs behind the other
    sh = 1 - 0.55 * np.clip(1 - (lim[:, None] - xs) / 46, 0, 1)[..., None]
    out[:, :LEFT + 240] = out[:, :LEFT + 240] * (1 - m) + legL * sh * m
    w2 = RIGHT + 240
    legR = leg(a, w2, h)[:, ::-1]
    limr = RIGHT + (w - R0) + swing
    xr = np.arange(w2)[::-1][None]
    m = np.clip((limr[:, None] - xr) / 5 + .5, 0, 1)[..., None]
    sh = 1 - 0.55 * np.clip(1 - (limr[:, None] - xr) / 46, 0, 1)[..., None]
    out[:, W - w2:] = out[:, W - w2:] * (1 - m) + legR * sh * m
    # the rails run on to both ends
    def rail(y0, y1, x0, x1):
        piece = a[y0:y1, x0:x1]
        t = np.concatenate([piece, piece[:, ::-1]], 1)
        t = np.tile(t, (1, W // t.shape[1] + 2, 1))
        out[y0:y1, :LEFT + x0 + 30] = t[:, :LEFT + x0 + 30]
        n = W - (LEFT + w - x0 - 30)
        out[y0:y1, W - n:] = t[:, :n]
    rail(0, 87, 250, 760)
    rail(1084, h, 250, 760)
    return out


def main():
    en = load('title_screen_en.png')
    nosub = load('title_screen_nosub.png')
    # the other languages: no words in the picture, TitleView letters them with an ink edge as on the English one
    im = Image.fromarray(calm_sky(nosub).clip(0, 255).astype(np.uint8)).convert('RGBA')
    im.alpha_composite(Image.open(f'{SRC}/title_overlay.png').convert('RGBA'), (470, 340))
    for name, a in (('title_scene_en', en), ('title_scene', np.asarray(im.convert('RGB')).astype(np.float32))):
        Image.fromarray(stage(a).clip(0, 255).astype(np.uint8)).save(f'{OUT}/{name}.jpg', quality=90, subsampling=0)


main()
