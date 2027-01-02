#!/usr/bin/env python3
"""Builds the Level 1 world packages from the drawings that were accepted for the game: no picture is invented here,
pieces are cut, graded, bent and joined. Needs Pillow, numpy, scipy.

  python3 tools/art/world_pack.py --kit Art/Reference --plates <group0> --props <group1> --set <staging2/set> \
      --sack <staging/sack> --pack <folder of the 1280x720 art pack sheets> --out <folder>

Writes <out>/level (Level1 package "world"), <out>/sack (Level1 package "a-sack") and <out>/shared (Shared package
"world"); add them with `node tools/export_swift_assets.js pack`. KL boxes are y up."""
import argparse, json, math, os, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

P = argparse.ArgumentParser()
for a in ('kit', 'plates', 'props', 'set', 'sack', 'pack', 'web', 'out'): P.add_argument('--' + a, required=True)
A = P.parse_args()
INK = (17, 15, 26)
rng = np.random.default_rng(7)
packs = {'level': {}, 'shared': {}, 'sack': {}}


def load(p): return Image.open(p).convert('RGBA')
def arr(im): return np.asarray(im).astype(float)
def img(a): return Image.fromarray(np.clip(a, 0, 255).astype('uint8'), 'RGBA')
def fit(im, w, h): return im.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS)


def put(pack, name, im, x0=None, x1=None, y0=None, y1=None, file=None, colors=0):
    """Adds a picture: with a KL box, or as a plain sprite."""
    a = arr(im)
    rgb = a[..., :3]
    a[..., :3] = np.minimum(rgb, np.array([250, 246, 236]))          # never pure white
    im = img(a)
    d = os.path.join(A.out, pack, 'art'); os.makedirs(d, exist_ok=True)
    f = 'art/' + (file or name + '.png')
    opaque = a[..., 3].min() == 255
    if opaque: im = im.convert('RGB')
    im.save(os.path.join(A.out, pack, f), optimize=True)
    e = {'file': f}
    if x0 is not None: e.update(x0=round(x0, 4), x1=round(x1, 4), y0=round(y0, 4), y1=round(y1, 4))
    else: e.update(w=im.width, h=im.height, ref=0, ax=0, ay=0, box=0)
    packs[pack][name] = e


def key(im, tol=16, soft=26):
    """Cuts a drawing off the flat ground of its sheet: the ground is what connects to the border."""
    a = arr(im); ring = np.concatenate([a[:3].reshape(-1, 4), a[-3:].reshape(-1, 4), a[:, :3].reshape(-1, 4), a[:, -3:].reshape(-1, 4)])
    bg = np.median(ring[:, :3], axis=0); dist = np.abs(a[..., :3] - bg).max(axis=2)
    lab, n = nd.label(dist < tol)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    ground = np.isin(lab, list(edge))
    near = nd.binary_dilation(ground, iterations=2)
    alpha = np.where(ground, 0, np.where(near, np.clip((dist - tol * .5) / soft, 0, 1), 1.0))
    un = np.clip(alpha, .25, 1)[..., None]
    a[..., :3] = np.where(near[..., None], (a[..., :3] - bg * (1 - un)) / un, a[..., :3])
    a[..., 3] = alpha * 255
    return img(a)


def trim(im, pad=2):
    b = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    return im.crop((max(0, b[0] - pad), max(0, b[1] - pad), min(im.width, b[2] + pad), min(im.height, b[3] + pad)))


def grade(im, sat=1, mul=1, mix=None, amount=0):
    a = arr(im); g = a[..., :3].mean(axis=2, keepdims=True)
    c = (g + (a[..., :3] - g) * sat) * mul
    if mix: c = c * (1 - amount) + np.array(mix) * amount
    a[..., :3] = c; return img(a)


def ramp(im, stops):
    """Recolours by lightness, keeping every line and wash."""
    a = arr(im); l = a[..., :3] @ np.array([.3, .59, .11])
    xs = [s[0] for s in stops]
    for i in range(3): a[..., i] = np.interp(l, xs, [s[1][i] for s in stops])
    return img(a)


TEA = [(0, (22, 12, 14)), (55, (70, 28, 12)), (110, (172, 84, 20)), (165, (222, 136, 38)), (215, (246, 196, 96)), (250, (250, 232, 180))]
CREAM = [(0, (22, 18, 22)), (45, (70, 54, 42)), (90, (176, 150, 112)), (130, (224, 202, 160)), (190, (244, 230, 198)), (250, (248, 240, 220))]
paper = np.asarray(Image.open(os.path.join(A.kit, '14-texture-painted-paper.png')).convert('L')).astype(float)
paper = paper / nd.gaussian_filter(paper, 40)


def grain(im, k=.9):
    a = arr(im); h, w = a.shape[:2]
    t = np.tile(paper, (h // paper.shape[0] + 1, w // paper.shape[1] + 1))[:h, :w]
    a[..., :3] *= (1 + (t[..., None] - 1) * k); return img(a)


def paste(dst, src, x, y): dst.alpha_composite(src, (round(x), round(y))) if x >= 0 and y >= 0 else dst.alpha_composite(
    src.crop((max(0, -round(x)), max(0, -round(y)), src.width, src.height)), (max(0, round(x)), max(0, round(y))))


G0, SET = A.plates, A.set

# --- wall, drawer, ledges, gate: accepted as they are ------------------------------------------------------------------
WALL = dict(x0=0, x1=5.363636, y0=-.879164, y1=4.9572)
for i in range(16): put('level', f'wall_{i}', load(f'{G0}/wall/wall_{i:02d}.png'), **WALL)
# The inside of the drawer: the drawn back repeats every 1024 px, with its own two ends; the right one stops at x 46.
DP = 140; XR = 46 - 300 / DP; XL = XR - (776 + 6 * 1024) / DP; X0 = XL - 300 / DP
dw = Image.new('RGBA', (round((46 - X0) * DP), 780)); inner = load(f'{SET}/drawer_interior.png').crop((0, 0, 1024, 780))
for i in range(-1, 8): paste(dw, inner, 300 - 124 + 1024 * i, 0)
dw.paste(load(f'{SET}/drawer_end_left.png'), (0, 0)); dw.paste(load(f'{SET}/drawer_end_right.png'), (dw.width - 300, 0))
dw = grade(dw.filter(ImageFilter.GaussianBlur(1)), .75, .68, (60, 40, 28), .15)
kit = load(f'{A.kit}/21-platform-kit-acts-i-ii.png')
spoon = trim(key(kit.crop((70, 262, 296, 352)), 14, 24)).rotate(-22, expand=True, resample=Image.BICUBIC)
def one(im):
    """Only the biggest piece of a cut-out."""
    a = arr(im); lab, n = nd.label(a[..., 3] > 90); big_ = np.argmax(np.bincount(lab.ravel())[1:]) + 1
    a[..., 3] *= nd.binary_dilation(lab == big_, iterations=2); return trim(img(a))
fork = one(key(kit.crop((338, 222, 450, 345)), 14, 24)); fork = fit(fork, fork.width * 1.3, fork.height * 1.3).rotate(-62, expand=True, resample=Image.BICUBIC)
for i, x in enumerate((-2.4, 3.1, 9.2, 13.6, 21.4, 25.6, 41.2)):    # cutlery lying at the back of it, clear of the seesaw
    c = trim((spoon, fork, spoon)[i % 3]); c = fit(c, c.width * DP / 185, c.height * DP / 185); c = c.transpose(Image.FLIP_LEFT_RIGHT) if i % 2 else c
    c = grade(c, .8, .78, (96, 62, 36), .34); px_, py_ = round((x - X0) * DP), 697 - c.height + 1
    sh = Image.new('RGBA', dw.size); ImageDraw.Draw(sh).ellipse((px_ - 4, 687, px_ + c.width + 4, 703), fill=(10, 8, 12, 150)); dw.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4))); dw.alpha_composite(c, (px_, py_))
for i in range(7):
    a_ = round(i * 8 * DP); b_ = min(dw.width, a_ + 8 * DP)
    put('level', f'drawer_{i}', dw.crop((a_, 0, b_, 780)), X0 + a_ / DP, X0 + b_ / DP, -83 / DP, 697 / DP)
put('level', 'ledge_saucerA', load(f'{G0}/ledge_saucerA.png'), -.05, 4.05, -.05263, 1)
put('level', 'ledge_saucerB', load(f'{G0}/ledge_saucerB.png'), -.05, 6.05, -.05263, 1.1)
put('level', 'ledge_dresser', load(f'{G0}/ledge_dresser.png'), -.05, 8.05526, -.05263, .7)
put('level', 'wall', load(f'{G0}/wall.png'), -.15, .55833, -.1, 9.1)
put('shared', 'gate_door', load(f'{G0}/gate_door.png'), 0, 1.5056, 0, 7)

# --- the counter: a strip that repeats every `w` pixels (the 5 px of wrap padding are cut here), 178 px to the KL --------
strip = load(f'{G0}/counter_strip.png').crop((5, 0, 1005, 178))
capL, capR = load(f'{G0}/counter_cap_left.png'), load(f'{G0}/counter_cap_right.png')
under = load(f'{G0}/counter_under.png')
put('shared', 'counter_strip', strip)
put('shared', 'counter_under', under.crop((0, 0, 1000, 118)))
put('shared', 'counter_cap_left', capL)
put('shared', 'counter_cap_right', capR)
put('level', 'drawer_floor_strip', load(f'{G0}/drawer_floor_strip.png').crop((5, 0, 907, 178)))

# The high counter of the tea set: the same tiles over two rows of drawers, 1.4 KL; and its low step, 0.8 KL.
def high(im, h=249):
    """Tile row and drawers, then the drawers again, a little lower."""
    o = Image.new('RGBA', (im.width, h)); body = im.crop((0, 62, im.width, 146))
    row = fit(body, im.width, h - 12 - 146 + 2)
    paste(o, im.crop((0, 0, im.width, 146)), 0, 0); paste(o, row, 0, 145)
    paste(o, im.crop((0, 148, im.width, 160)), 0, h - 12); return o
put('level', 'tea_counter', high(strip)); put('level', 'tea_counter_left', high(capL)); put('level', 'tea_counter_right', high(capR))
low = Image.new('RGBA', (534, 142))
paste(low, strip.crop((0, 0, 278, 128)), 256, 0); paste(low, capL.crop((0, 0, 256, 128)), 0, 0)
paste(low, strip.crop((230, 148, 764, 162)), 0, 128)
put('level', 'pot_spout1', low, 340, 343, 0, .8)

# --- contact shadows -----------------------------------------------------------------------------------------------------
put('shared', 'shadow_contact', load(f'{G0}/shadow_contact.png'))
put('shared', 'shadow_contact_warm', load(f'{G0}/shadow_contact_warm.png'))
put('shared', 'shadow_band', load(f'{G0}/shadow_band.png'))

# --- crockery, all from the one drawn teapot -----------------------------------------------------------------------------
openpot, lidpot = load(f'{SET}/teapot_body_open.png'), load(f'{SET}/teapot_lid_on.png')


def body_only(im, top):
    """The pot without its handle and spout: its clean left edge, mirrored, with the ink line closed where they met."""
    a = arr(im); al = a[..., 3] > 128; H = im.height; cx = 454.5
    ys, hs = [], []
    for y in range(top, H):
        if not al[y, 300:600].any(): continue
        if y < 332:                                          # above the spout the right edge is clean
            run = np.where(~al[y, 455:])[0]; ys.append(y); hs.append(run[0])
        elif 345 < y < 455 or y > 564:                       # the left edge between and below the ends of the handle
            run = np.where(~al[y, :455][::-1])[0]; ys.append(y); hs.append(run[0])
    half = np.interp(np.arange(H), ys, hs)
    t = np.clip((np.arange(H) - 455) / 109, 0, 1); half += 11 * np.sin(np.pi * t)
    clean = ys
    half = nd.gaussian_filter1d(half, 2)
    yy, xx = np.mgrid[:H, :im.width]
    inside = half[:, None] - np.abs(xx - cx)
    rows = np.zeros(H, bool); rows[clean[0]:clean[-1] + 1] = True
    m = np.clip(inside + .5, 0, 1) * rows[:, None]
    for y in range(H):                                       # fill what the handle hid with the glaze beside it
        bad = (a[y, :, 3] < 250) & (m[y] > 0)
        good = np.where((a[y, :, 3] >= 250) & (inside[y] > 9))[0]
        if bad.any() and len(good): a[y, bad, :3] = a[y, good[np.abs(good[:, None] - np.where(bad)[0][None]).argmin(0)], :3]
    line = np.clip(5.5 + 1.2 * np.sin(yy / 23.) - inside, 0, 1)[..., None]
    gaps = ((xx < cx) & (yy < 345) | (yy > 450) & (yy < 566) | (xx > cx) & (yy > 330))[..., None]
    a[..., :3] = np.where(gaps, a[..., :3] * (1 - line) + np.array(INK) * line, a[..., :3])
    a[..., 3] = np.where(inside > 0, 255 * m, 0) ; return img(a), half


def rows(im, y0, y1): return im.crop((0, y0, im.width, y1))


def warp(im, fx, fy, w, h):
    """Output pixel (x, y) reads im at (fx, fy)."""
    a = arr(im); al = a[..., 3:] / 255; pre = np.concatenate([a[..., :3] * al, a[..., 3:]], 2)
    yy, xx = np.mgrid[:h, :w].astype(float)
    c = [fy(xx, yy), fx(xx, yy)]
    o = np.stack([nd.map_coordinates(pre[..., i], c, order=1, cval=0) for i in range(4)], -1)
    o[..., :3] /= np.maximum(o[..., 3:] / 255, 1e-3); return img(o)


def half_at(im, y):
    xs = np.where(arr(im)[y, :, 3] > 128)[0]; return (xs[-1] - xs[0]) / 2


def shrink_waist(im, cut0, cut1, over=90):
    """Takes rows out of the plain belly; the rows above widen gently to meet the rows below."""
    k = half_at(im, cut1) / half_at(im, cut0); cx = im.width / 2
    ease = lambda y: 1 + (k - 1) * np.clip((y - (cut0 - over)) / over, 0, 1) ** 2
    a = warp(im, lambda x, y: cx + (x - cx) / ease(y), lambda x, y: y, im.width, im.height)
    o = Image.new('RGBA', (im.width, im.height - cut1 + cut0))
    o.paste(rows(a, 0, cut0), (0, 0)); o.paste(rows(im, cut1, im.height), (0, cut0)); return o


pot, _ = body_only(lidpot, 112)
pot = trim(pot)                                              # lid and all: the sugar bowl
bowl = shrink_waist(pot, 245, 365)


def coral_lid(im, h):
    """What a pounce answers has a coral rim, in the drawing itself."""
    a = arr(im); l = a[..., :3] @ np.array([.3, .59, .11]); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    yy = np.mgrid[:im.height, :im.width][0]
    gold = ((r - b) > 95) & (yy < h)
    gold = nd.gaussian_filter(nd.binary_opening(gold, iterations=1).astype(float), 1)[..., None]
    c = np.stack([np.interp(l, [0, 90, 170, 230], v) for v in ([20, 168, 240, 255], [12, 62, 116, 176], [20, 48, 92, 150])], -1)
    a[..., :3] = a[..., :3] * (1 - gold) + c * gold; return img(a)


def tint(im, rgb, k, h0=0, h1=None):
    a = arr(im); h1 = h1 or im.height
    a[h0:h1, :, :3] = a[h0:h1, :, :3] * (1 - k) + a[h0:h1, :, :3] * np.array(rgb) / 255 * k * 1.25; return img(a)


# Sugar bowl: 3 KL wide, its lid at the height the pair stands on (1.4), the knob above it. Origin: its middle, the counter.
KN = 32                                                      # rows of the knob above the lid's far edge
whole = coral_lid(bowl, 120)
def bowl_box(im): return dict(x0=-1.52, x1=1.52, y0=-.03, y1=1.45 + .1)
put('level', 'set_bowl', fit(whole, 604, 340), **bowl_box(whole))
# Cracked: the belly parts along a jagged line and the lid, no longer coral, has jumped askew.
def cracked(im):
    a = arr(im); H, W = a.shape[:2]
    ys = np.array([130, 165, 200, 232, 270, 300, 335, 372]); xs = np.array([300, 332, 290, 326, 284, 318, 296, 306])
    line = np.interp(np.arange(H), ys, xs); w = np.interp(np.arange(H), ys, [13, 11, 10, 8, 7, 5, 4, 1])
    yy, xx = np.mgrid[:H, :W]; on = (yy >= 130) & (yy <= 372) & (np.abs(xx - line[:, None]) < w[:, None] / 2 + 1.5)
    for (x0, y0, x1, y1) in ((332, 165, 384, 190), (290, 200, 236, 214), (284, 270, 244, 300), (326, 232, 372, 262)):
        n = 90; t = np.linspace(0, 1, n); px = x0 + (x1 - x0) * t + 3 * np.sin(t * 9); py = y0 + (y1 - y0) * t
        for x, y, r in zip(px, py, np.linspace(3.2, .8, n)): on |= (xx - x) ** 2 + (yy - y) ** 2 < r * r
    k = nd.gaussian_filter(on.astype(float), .8)[..., None]; a[..., :3] = a[..., :3] * (1 - k) + np.array([40, 24, 22]) * k
    lip = np.roll(k, 3, axis=1) * (1 - k); a[..., :3] = a[..., :3] * (1 - lip * .5) + np.array([250, 236, 200]) * lip * .5
    return img(a)
broke = cracked(bowl)
lidonly = load(f'{SET}/teapot_lid.png')
ob = body_only(openpot, 120)[0]; ob = trim(ob)
# open mouth: the open pot's rim over the same belly
obowl = cracked(shrink_waist(ob, 245 - (pot.height - ob.height), 365 - (pot.height - ob.height)))
can = Image.new('RGBA', (604, 470)); paste(can, obowl, (604 - obowl.width) / 2, 470 - obowl.height)
tl = lidonly.rotate(-13, expand=True, resample=Image.BICUBIC); paste(can, tl, 120, 470 - obowl.height - 75)
put('level', 'set_bowl_cracked', fit(can, 604, 470 * 340 / bowl.height), -1.52, 1.52, -.03, -.03 + 1.58 * 470 / bowl.height)

# --- cups --------------------------------------------------------------------------------------------------------------
def cup(handle, band=None):
    """The open pot's mouth on its own lower half."""
    o = ob; h = o.height; low = rows(o, h - 268, h); hw = round(half_at(o, 34)) + 2
    m_ = o.crop((o.width // 2 - hw, 0, o.width // 2 + hw, 112)); q = arr(m_); yy, xx = np.mgrid[:112, :m_.width]
    q[..., 3] *= np.clip(79 + 26 * (1 - ((xx - hw) / hw) ** 2) - yy, 0, 1); mouth = fit(img(q), o.width, 128)
    c = Image.new('RGBA', (o.width + (150 if handle else 0), 86 + 268 - 14))
    if handle:
        hnd = lidpot.crop((0, 190, 215, 560)); m = arr(hnd)
        xx = np.mgrid[:370, :215][1]; edge = np.interp(np.arange(370), [0, 80, 130, 200, 300, 330, 370], [206, 212, 178, 160, 160, 172, 190])
        m[..., 3] *= (xx < edge[:, None]); hnd = img(m).transpose(Image.FLIP_LEFT_RIGHT)
        hnd = fit(trim(hnd), 168, 196); paste(c, hnd, o.width - 22, 44)
    paste(c, low, 0, 86 - 14); paste(c, mouth, 0, 0)
    if band:                                                # the blue glaze in another colour
        a = arr(c); r, g, b = a[..., 0], a[..., 1], a[..., 2]; blue = np.clip((b - r - 8) / 50, 0, 1)[..., None]
        l = (a[..., :3] @ np.array([.3, .59, .11]))[..., None] / 95
        a[..., :3] = a[..., :3] * (1 - blue) + np.array(band) * l * blue; c = img(a)
    return c
W0 = ob.width
big = cup(True); k = 3.4 / W0                                # KL per pixel: the body is the 3.4 KL box, rim at y 1
put('level', 'teacup', big, 334, 334 + big.width * k, 1.16 - big.height * k, 1.16)
for id, band in (('cupA', (196, 120, 140)), ('cupH', None), ('cupC', (206, 156, 52))):
    c = cup(True, band); k = 2.4 / W0; h = c.height * .74
    put('level', 'hung_' + id, fit(c, c.width * .72, h * .72), -1.2, -1.2 + c.width * k, .1 - h * k, .1)
# Stacked bowls, two and a bit KL wide, each rising .8.
plain = cup(False); k = 2.2 / W0; step = .8 / k
for n in (1, 2, 3):
    h1 = round(step + 22); c = Image.new('RGBA', (W0, round(step * n + 30)))
    for i in range(n):
        b = [cup(False), cup(False, (62, 128, 120)), cup(False, (206, 156, 52))][(i + n) % 3]
        b = fit(b, W0, h1 + 10); y = c.height - 4 - step * i - h1
        sh = Image.new('RGBA', b.size, INK + (0,))
        paste(c, b, 0, y - 6)
    x = 383.2 + 2.2 * (n - 1)
    put('level', f'pot_saucer{n - 1}', c, x, x + 2.2, -.02, -.02 + c.height * k)

# --- the far pot with its lid off, standing behind the high counter, and the lid that rolls ------------------------------
far = trim(openpot); k = 1 / 225
put('level', 'tea_pot_far', grade(far, .95, .6, (30, 62, 74), .14), 0, far.width * k, 0, far.height * k)
lid = trim(load(f'{SET}/teapot_lid_rolling.png')); w = 1.3 / lid.height * lid.width
put('level', 'lid', lid, -w / 2, w / 2, 0, 1.3)

# --- the pour: a pot on a rope that tips, tea out of its spout (x 0), a splash on the counter ------------------------------
TOP = 3.5; S = 1 / 375
tip = load(f'{SET}/teapot_pouring.png'); sx, sy = 905, 478; hx, hy = 284, 12      # the mouth of the spout; the top of the handle
def pot_at(deg):
    """The pot turned back about the top of its handle; the KL box keeps that point still."""
    pad = 420; c = Image.new('RGBA', (951 + 2 * pad, 700 + 2 * pad)); c.alpha_composite(tip, (pad, pad))
    c = c.rotate(deg, resample=Image.BICUBIC, center=(hx + pad, hy + pad)); b = trim(c).size; bb = c.getchannel('A').getbbox()
    bb = (bb[0] - 1, bb[1] - 1, bb[2] + 1, bb[3] + 1)
    X = lambda px: (px - pad - sx) * S; Y = lambda py: TOP - (py - pad - sy) * S
    return fit(c.crop(bb), (bb[2] - bb[0]) * .66, (bb[3] - bb[1]) * .66), X(bb[0]), X(bb[2]), Y(bb[3]), Y(bb[1])
for name, deg in (('on', 0), ('drip', 9), ('off', 24)):
    im, *box = pot_at(deg); put('level', 'pour_' + name, im, *box)
HANG = ((hx - sx) * S, TOP + (sy - hy) * S)

def sheet(f, box): return key(load(f'{A.pack}/{f}.png').crop(box))
tap = load(f'{A.pack}/act3_dripping_brass_faucet_4f.png')
# the stretch of falling water under the third tap, straightened row by row, drawn out downwards, turned to tea
src = arr(tap.crop((760, 312, 960, 445))); dark = src[..., :3].sum(2) < 170
RW, secs = 104, []
for y in range(src.shape[0]):
    blue = (src[y, :, 2] - src[y, :, 0] > 22); xs = np.where(blue)[0]
    if len(xs) < 20: continue
    lab, n = nd.label(nd.binary_closing(blue, iterations=3)); big_ = np.argmax(np.bincount(lab)[1:]) + 1; xs = np.where(lab == big_)[0]
    L, R = xs[0] - 3, xs[-1] + 3; secs.append([np.interp(np.linspace(L, R, RW - 12), np.arange(200), src[y, :, i]) for i in range(3)])
secs = np.array(secs).transpose(0, 2, 1); secs = nd.gaussian_filter(secs, (34, .8, 0))
secs = secs / secs.mean(axis=(1, 2), keepdims=True) * 150; secs = np.clip(128 + (secs - 128) * 1.9 + 2, 0, 250)
H = 800; loop = np.concatenate([secs, secs[::-1]])
def stream(ph):
    o = np.zeros((H, RW + 24, 4)); yy = np.arange(H); t = yy / H
    wid = .5 + .44 * np.clip(t * 2.2, 0, 1) ** .6 + .06 * t + .035 * np.sin(2 * np.pi * (t * 3 + ph)); mid = (RW + 24) / 2 + 3 * np.sin(2 * np.pi * (t * 2 - ph))
    rowsrc = nd.map_coordinates(loop, np.stack(np.meshgrid((yy / H + ph) % 1 * (len(loop) - 1), np.arange(RW - 12), np.arange(3), indexing='ij')), order=1)
    for y in range(H):
        w = wid[y] * RW / 2; x = np.arange(RW + 24); u = (x - mid[y]) / w
        inside = (1 - np.abs(u)) * w; pos = (u + 1) / 2 * (RW - 13)
        for i in range(3): o[y, :, i] = np.interp(pos, np.arange(RW - 12), rowsrc[y, :, i])
        line = np.clip(5.2 + 1.3 * np.sin(y / 37. + ph * 6) - inside, 0, 1)
        o[y, :, :3] = o[y, :, :3] * (1 - line[:, None]) + np.array([8, 6, 14]) * line[:, None]; o[y, :, 3] = np.clip(inside + .5, 0, 1) * 255
    im = ramp(img(o), TEA); hl = Image.new('RGBA', im.size); dr_ = ImageDraw.Draw(hl)
    for i, (u0, off, n, w) in enumerate(((.04, -.42, 150, 5), (.3, .34, 190, 4), (.42, -.3, 120, 6), (.62, .1, 90, 4), (.74, -.44, 150, 5), (.88, .36, 80, 4))):
        y0 = ((u0 + ph / 1.0) % 1) * H; c_ = lambda y: np.interp(y, yy, mid) + off * np.interp(y, yy, wid) * RW / 2
        ys = [y for y in np.linspace(y0, y0 + n, 24)]; f = lambda y: w * math.sin(math.pi * (y - y0) / n) ** .7 / 2 if y0 < y < y0 + n else 0
        dr_.polygon([(c_(y) - f(y), y) for y in ys] + [(c_(y) + f(y), y) for y in ys[::-1]], fill=(255, 236, 176, 215))
    im.alpha_composite(hl.filter(ImageFilter.GaussianBlur(.7))); return grain(im, .25)
for i in range(3): put('level', f'tea_stream_{i + 1}', stream(i / 3), -.28, .28, .0, TOP + .03)
sp = key(tap.crop((1034, 392, 1262, 540)), 14, 30)
sp = ramp(sp, TEA); 
def hole(im):
    """Without the drop that hangs over the splash: the stream stands there."""
    a = arr(im); yy, xx = np.mgrid[:im.height, :im.width]; a[..., 3] *= ~((np.abs(xx - 104) < 29 - np.clip(yy - 84, 0, 20)) & (yy < 104)); return img(a)
sp = hole(sp); sp = trim(sp.crop((14, 0, sp.width, sp.height))); w = 1.5
for i, im in enumerate((sp, sp.transpose(Image.FLIP_LEFT_RIGHT))): put('level', f'tea_splash_{i + 1}', im, -w / 2, w / 2, -.16, -.16 + w * im.height / im.width)
dr = ramp(trim(key(tap.crop((190, 362, 292, 530)), 14, 30)).crop((0, 24, 90, 149)), TEA); put('level', 'tea_drop', dr, -.14, .14, 0, .28 * dr.height / dr.width)
rope = load(f'{SET}/rope_segment.png'); put('level', 'tea_rope', rope, HANG[0] - .16, HANG[0] + .16, HANG[1] - .06, HANG[1] + 2.5)
# the sling of a hung cup: two cords from the rim to a knot, one cord on up. Origin: the middle of the rim.
rig = Image.new('RGBA', (560, 1200)); PX = 200; cord = rope.crop((14, 0, 50, 512)); ky = 1200 - 190
for sgn in (-1, 1):
    n = math.hypot(1.06, .95); c = cord.crop((0, 0, 36, round(n * PX))); ang = math.degrees(math.atan2(1.06, .95)) * sgn
    c = c.rotate(ang, expand=True, resample=Image.BICUBIC); rig.alpha_composite(c, (280 + (0 if sgn > 0 else -c.width) , ky))
for i in range(3): y = ky + 20 - 512 * (i + 1); rig.alpha_composite(cord if y >= 0 else cord.crop((0, -y, 36, 512)), (262, max(0, y)))
kn = fit(load(f'{SET}/rope_knot.png'), 92, 92); rig.alpha_composite(kn, (280 - 46, ky - 46))
put('level', 'hung_rig', rig, -1.4, 1.4, 0, 6)

# --- the tea bath: what shows between the two ends of the counter ----------------------------------------------------------
bw, px = 7.6, 150; W1 = round(bw * px); SURF = -.6; deep = Image.new('RGBA', (W1, round(1.9 * px)))
d = arr(deep); yy, xx = np.mgrid[:deep.height, :W1]; t = yy / deep.height
for i in range(3): d[..., i] = np.interp(t, [0, .2, .6, 1], [[226, 196, 120, 58][j] if i == 0 else [[142, 102, 48, 22], [44, 28, 16, 18]][i - 1][j] for j in range(4)])
d[..., 3] = 255
deep = img(d); hl = Image.new('RGBA', deep.size)
for i in range(26):                                          # brush marks of light lying on the tea, fewer and longer further down
    y = 14 + rng.random() ** 1.5 * 150; x = rng.random() * W1; n = 50 + y * .9 + rng.random() * 60; h = 2.5 + y * .02
    pts = [(x + n * u, y - h * math.sin(math.pi * u) + 2 * math.sin(u * 5 + i)) for u in np.linspace(0, 1, 20)]
    pts += [(x + n * u, y + h * .6 * math.sin(math.pi * u) + 2 * math.sin(u * 5 + i)) for u in np.linspace(1, 0, 20)]
    ImageDraw.Draw(hl).polygon(pts, fill=(250, 190, 84, round(150 - y * .6)))
deep.alpha_composite(hl.filter(ImageFilter.GaussianBlur(.8))); deep = grain(deep, .35)
crest = arr(load(f'{SET}/pour_1.png').rotate(90, expand=True)); crest = arr(ramp(img(crest), TEA))[24:66]
cw = np.tile(crest, (1, 2, 1))[:, :W1]; c = Image.new('RGBA', (W1, deep.height + 20)); c.alpha_composite(deep, (0, 20)); c.alpha_composite(img(cw), (0, 6))
put('level', 'teabed', c, 332.4, 340, SURF - 1.9 + .03, SURF + .1633)
back = tint(grade(under.crop((0, 0, 1000, 118)), .8, .8), (120, 140, 170), .3); bk = Image.new('RGBA', (1353, 340), (14, 16, 24, 255))
for i in range(2):
    for j in range(3): bk.alpha_composite(back, (i * 1000 - 300 if i * 1000 - 300 >= 0 else 0, j * 118)) if i * 1000 - 300 >= 0 else bk.alpha_composite(back.crop((300, 0, 1000, 118)), (0, j * 118))
put('level', 'tea_back', bk, 332.4, 340, -1.95, 0)
st = trim(key(load(f'{A.pack}/fx_06_aqua_steam_puffs.png').crop((985, 205, 1185, 475))))
put('level', 'tea_steam', st, -.45, .45, 0, .9 * st.height / st.width)

# --- the biscuit tin: shut with a coral-rimmed lid, or as drawn --------------------------------------------------------------
tin = load(f'{A.web}/tin_cookie.png'); k = 1.8 / 196                # the can is 196 px of the 337
B = dict(x0=323.5 - 4 * k, x1=323.5 + 333 * k, y0=-.02, y1=-.02 + 263 * k * .84)
put('level', 'set_tin_open', tin, **B)
# the leaning lid, turned level and laid over the mouth
m = arr(tin); yy, xx = np.mgrid[:263, :337]
lm = (xx > 190 + np.clip((120 - yy), 0, 20)) & (yy > 92)
lean = m.copy(); lean[..., 3] *= lm; lean = trim(img(lean)).rotate(38, expand=True, resample=Image.BICUBIC); lean = trim(lean)
can_ = m.copy(); flip_ = m[:, ::-1]; flip_ = np.concatenate([flip_[:, 337 - 209:], np.zeros((263, 128, 4))], 1)
flip_ = np.concatenate([flip_[..., :3] * .74, flip_[..., 3:]], 2); fe = (np.clip((xx - 140) / 42, 0, 1) * (yy > 84))[..., None]
fe = np.where((xx > 182)[..., None] & (yy > 84)[..., None], 1, fe); can_ = can_ * (1 - fe) + flip_ * fe; can_ = img(can_)
ltop = coral_lid(fit(lean, 206, 104), 999)
tc = Image.new('RGBA', (337, 263)); tc.alpha_composite(can_); paste(tc, ltop, -2, 6)
put('level', 'set_tin', tc, **B)
put('level', 'set_shaker_asleep', load(f'{A.props}/baked/set_shaker_asleep.png'), 160.4, 163.6, .4, 2.3)

# --- the seesaw: a loose board over a thread spool ----------------------------------------------------------------------------
shelf = load(f'{G0}/ledge_dresser.png'); pl = shelf.crop((4, 2, shelf.width - 4, 62)); PW, PH = 1520, round(.36 * 190)
def board(l, r):
    """l and r: how far the left and right half have moved, KL."""
    cx0 = PW / 2; h = round(2.2 * 190); base = h - 20
    src_ = fit(pl, PW, PH)
    lift = lambda x: (l + (r - l) * (lambda u: u * u * (3 - 2 * u))(np.clip((x - (cx0 - 190)) / 380, 0, 1))) * 190
    top = lambda x: base - .8 * 190 - lift(x)
    o = warp(src_, lambda x, y: x, lambda x, y: y - top(x), PW, h)
    # underneath, the dark frame of the same shelves down to the floor
    fr = load(f'{G0}/ledge_saucerB.png').crop((10, 58, 783, 144)); fr = fit(fr, PW / 2 - 70, 190)
    g = Image.new('RGBA', (PW, h))
    for i, mv in enumerate((l, r)):
        hh = (.8 + mv) * 190 - PH * .7
        if hh > 8: g.alpha_composite(fr.crop((0, 0, fr.width, min(190, round(hh)))) if hh <= 190 else fit(fr, fr.width, hh), (20 if i == 0 else PW // 2 + 50, round(base - min(hh, 190) if hh <= 190 else base - hh)))
    sp_ = key(load(f'{A.kit}/21-platform-kit-acts-i-ii.png').crop((555, 822, 700, 902)), 14, 24); sp_ = trim(sp_)
    a = arr(sp_); red = np.clip((a[..., 0] - a[..., 1] - 55) / 40, 0, 1)[..., None]; L_ = (a[..., :3] @ np.array([.3, .59, .11]))[..., None]
    a[..., :3] = a[..., :3] * (1 - red) + np.array([66, 138, 140]) * L_ / 115 * red; sp_ = fit(img(a), 190, 126)
    g.alpha_composite(sp_, (PW // 2 - 95, base - 126)); g.alpha_composite(o); return g
for name, l, r in (('flat', 0, 0), ('left', -.45, .45), ('right', .45, -.45)):
    im = board(l, r); put('level', 'seesaw_' + name, im, 30, 38, -20 / 190, 2.2 - 20 / 190)

# --- sugar, flour, the sleeper -----------------------------------------------------------------------------------------------
cube = trim(key(load(f'{A.pack}/wpn_09.png').crop((40, 240, 290, 490)), 12, 24)); a = arr(cube)
a[..., :3] = a[..., :3] * np.array([1.03, .96, .80]); yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
low_ = np.interp(xx[0], [0, a.shape[1] * .5, a.shape[1]], [a.shape[0] * .79, a.shape[0] * .985, a.shape[0] * .79]); a[..., 3] *= yy < low_[None]; a[..., 3] *= (xx > 9) & (xx < a.shape[1] - 9)
solid = nd.binary_dilation(nd.binary_opening(a[..., 3] > 128, iterations=9), iterations=3); a[..., 3] *= solid; cube = trim(img(a))
put('shared', 'cube', cube, -.05, .645, -.05, .65)
puff = ramp(load(f'{A.props}/fx/puff.png'), CREAM)
def heap(w, h, spots):
    c = Image.new('RGBA', (w, h))
    for x, y, s, f in spots:
        p = fit(puff, puff.width * s, puff.height * s); p = p.transpose(Image.FLIP_LEFT_RIGHT) if f else p
        c.paste(p, (round(x - p.width / 2), round(y - p.height / 2)), p) if True else 0
    return c
fl = heap(480, 260, [(60, 160, .8, 0), (420, 160, .8, 1), (130, 142, 1.05, 1), (350, 144, 1.05, 0), (240, 130, 1.2, 0), (185, 172, .9, 0), (300, 172, .95, 1), (240, 182, .8, 1)])
fl = trim(fl); put('level', 'flour', fl, -1.03, 1.03, -.1, .7)
DW = 1100; ds = []                                            # the heap the pair wades through: a shade darker than Bobbin
for i in range(10): u = (i + .5) / 10; h = math.sin(math.pi * u) ** .7; ds.append((60 + u * (DW - 120), 170 - h * 62, .8 + .8 * h, i % 2))
for i in range(8): u = (i + .5) / 8; h = math.sin(math.pi * u) ** .7; ds.append((90 + u * (DW - 180), 196 - h * 34, .8 + .6 * h, (i + 1) % 2))
du = grade(heap(DW, 220, ds).crop((0, 0, DW, 188)), 1.15, .88); put('level', 'dune', du, 518.9, 525.1, -.1, .96)
cat = trim(key(load(f'{A.pack}/npc_05_sleeping_mother_cat.png').crop((6, 185, 322, 498)), 12, 30)); k = 1.5 / cat.width
put('level', 'sleeper', cat, -.75, .75, -.04, cat.height * k - .04)

# --- Old Sack, drained while he is cursed ------------------------------------------------------------------------------------
K = 1 / 310.9 * 1.12
for name, f, full in (('fight', 'idle_1', 0), ('fight_2', 'idle_2', 0), ('turned', 'windup', 0), ('dazed', 'hurt', 0), ('slump', 'slump', .5), ('freed', 'freed', 1)):
    im = load(f'{A.sack}/sack_{f}.png'); g = 1 - full
    if g: im = grade(im, 1 - .4 * g, 1 - .13 * g, (150, 138, 118), .2 * g)
    bb = trim(im).size; b = im.getchannel('A').getbbox(); cx = 558
    put('sack', 'sack_' + name, im.crop(b), (b[0] - cx) * K, (b[2] - cx) * K, (1079 - b[3]) * K, (1079 - b[1]) * K)
fs = load(f'{A.sack}/sack_slump.png'); fs = trim(fs); k = 1.45 / fs.height
put('level', 'sack_far', grade(fit(fs, fs.width * .45, fs.height * .45), .95, .55, (30, 62, 74), .14), -fs.width * k / 2, fs.width * k / 2, 0, 1.45)

for p, art in packs.items():
    json.dump(art, open(os.path.join(A.out, p, 'art.json'), 'w'), indent=0, sort_keys=True)
    print(p, len(art), sum(os.path.getsize(os.path.join(A.out, p, e['file'])) for e in art.values()) // 1024, 'KB')
