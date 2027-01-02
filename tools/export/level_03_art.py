#!/usr/bin/env python3
"""Cuts and composes the finished art of Level 3 into a package. Nothing is generated: every piece is cut, keyed, recoloured,
tiled or laid together from drawings the project already has. Run from the repo root (needs Pillow, numpy, scipy):
    python3 tools/export/level_03_art.py <work folder>
    node tools/export_swift_assets.js pack 3 stove <work folder>
Sources are read from git: Art/Reference here, the art pack and the Grok order on their own branches. The walls are the
painted plates of the pack with the grade of the art direction.
"""
import io, json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter, ImageChops
from scipy import ndimage

OUT = sys.argv[1]
PACK, GROK = 'origin/cursor/cuphead-pinocchio-art-pack-019b', '3e6c062'
CUT = 'Art/Pack/transparent_sprites/'
INK = (27, 20, 16)
art = {}


def load(path, rev='HEAD'):
    data = subprocess.run(['git', 'show', f'{rev}:{path}'], capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(data)).convert('RGBA')


def save(name, im, x0, y0, perKL=None, x1=None, y1=None, folder='art'):
    """World picture: its lower left corner at (x0, y0) in KL about the piece's own origin, perKL pixels a KL (or up to x1, y1)."""
    os.makedirs(f'{OUT}/{folder}', exist_ok=True)
    opaque = np.asarray(im)[..., 3].min() == 255
    file = f'{folder}/{name}.' + ('jpg' if opaque else 'png')
    if opaque: im.convert('RGB').save(f'{OUT}/{file}', quality=88)
    else: im.save(f'{OUT}/{file}', optimize=True)
    if perKL: x1, y1 = x0 + im.width / perKL, y0 + im.height / perKL
    art[name] = {'file': file, 'x0': round(x0, 4), 'x1': round(x1, 4), 'y0': round(y0, 4), 'y1': round(y1, 4)}


# ---- tools

def trim(im, pad=2):
    a = np.asarray(im)[..., 3] > 12
    ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]
    im = im.crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1))
    out = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad))
    out.paste(im, (pad, pad))
    return out


def key(im, lo=9, hi=30, holes=60):
    """Takes a flat sheet colour away: from the edge inwards, and in closed holes of at least `holes` pixels."""
    a = np.asarray(im.convert('RGB')).astype(float)
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(edge, 0)
    d = np.abs(a - bg).max(2)
    labels, n = ndimage.label(d < hi)
    keep = np.zeros(n + 1, bool)
    keep[np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))] = True
    sizes = ndimage.sum(d < lo, labels, range(n + 1))
    keep |= sizes >= holes
    keep[0] = False
    alpha = np.where(keep[labels], np.clip((d - lo) / (hi - lo), 0, 1), 1)
    rgb = np.clip((a - bg * (1 - alpha[..., None])) / np.maximum(alpha[..., None], 0.05), 0, 255)
    thin = ndimage.minimum_filter(alpha, 3)          # the pale rim of the sheet goes with it
    alpha = np.where(alpha > thin, (alpha + 2 * thin) / 3, alpha)
    return trim(Image.fromarray(np.dstack([rgb, alpha * 255]).astype('uint8')))


def alone(im, grow=3):
    """Only the biggest drawing of a crop, without bits of its neighbours."""
    a = np.asarray(im).copy()
    lab, n = ndimage.label(ndimage.binary_dilation(a[..., 3] > 40, iterations=grow))
    big = 1 + int(np.argmax(ndimage.sum(np.ones(lab.shape), lab, range(1, n + 1))))
    a[lab != big, 3] = 0
    return trim(Image.fromarray(a))


def amber(im):
    """Coral is for what a pounce answers: bursts and warnings turn to amber."""
    a = np.asarray(im).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = np.clip((r - b - 30) / 60, 0, 1) * np.clip((r - g) / 50, 0, 1)
    a[..., 1] = g + (np.minimum(r * .70, 255) - g) * k * .8
    a[..., 2] = b * (1 - .6 * k)
    return Image.fromarray(a.clip(0, 255).astype('uint8'))


def up(im, k):
    """A careful enlargement: Lanczos on premultiplied colour and a light sharpen, so the ink stays a line."""
    size = (max(1, round(im.width * k)), max(1, round(im.height * k)))
    a = np.asarray(im).astype(float)
    pre = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]).astype('float32')
    ch = [Image.fromarray(pre[..., i]).resize(size, Image.LANCZOS) for i in range(4)]
    b = np.dstack([np.asarray(c) for c in ch])
    al = np.clip(b[..., 3:], 0, 255)
    out = Image.fromarray(np.dstack([np.clip(b[..., :3] * 255 / np.maximum(al, 1), 0, 255), al]).astype('uint8'))
    if k <= 1: return out
    r, g, bl, alpha = out.split()
    rgb = Image.merge('RGB', (r, g, bl)).filter(ImageFilter.UnsharpMask(1.6, 70, 2))
    return Image.merge('RGBA', (*rgb.split(), alpha))


def recolour(im, lo, mid, hi):
    """Maps its light and shade onto three colours."""
    a = np.asarray(im).astype(float)
    y = (a[..., :3] @ [.3, .59, .11]) / 255
    lo, mid, hi = (np.array(c, float) for c in (lo, mid, hi))
    t = y[..., None]
    rgb = np.where(t < .5, lo + (mid - lo) * t * 2, mid + (hi - mid) * (t - .5) * 2)
    return Image.fromarray(np.dstack([rgb, a[..., 3]]).clip(0, 255).astype('uint8'))


def tint(im, mul):
    a = np.asarray(im).astype(float)
    a[..., :3] = np.clip(a[..., :3] * mul, 0, 255)
    return Image.fromarray(a.astype('uint8'))


def canvas(w, h): return Image.new('RGBA', (round(w), round(h)))
def put(c, im, x, y): c.alpha_composite(im, (round(x), round(y))) if x >= 0 and y >= 0 else c.alpha_composite(im, (max(0, round(x)), max(0, round(y))), (max(0, -round(x)), max(0, -round(y))))
def fit(im, w=None, h=None): return up(im, w / im.width if w else h / im.height)


def frames(im, gap=6):
    a = np.asarray(im)[..., 3] > 40
    c = np.concatenate([[False] * gap, a.any(0), [False] * gap])
    c = ndimage.binary_closing(c, np.ones(gap))[gap:-gap]
    lab, n = ndimage.label(c)
    return [trim(im.crop((s[0].start, 0, s[0].stop, im.height))) for s in ndimage.find_objects(lab)]


REF21, REF22 = load('Art/Reference/21-platform-kit-acts-i-ii.png'), load('Art/Reference/22-platform-kit-acts-iii-v.png')
def ref(sheet, *box): return key(sheet.crop(box))


# ---- Ol' Crackle. His box is 4 by 3.1 KL; the pictures are about the middle of his feet. He looks left, at the pair.

def crackle():
    body = (4.0 * 1.12, 3.1)
    warm = np.array([1.10, 1.0, .84])       # pewter, never the Hush's grey
    s1, s2, s3, s4 = (load(f'{CUT}15_canon_bosses_bonus__canon_crackle_0{i}_{n}_transparent.png', PACK) for i, n in
                      ((1, 'idle_bounce'), (2, 'toast_barrage'), (3, 'phase2_overheat'), (4, 'knockout')))
    idle, over = frames(s1), frames(s3)
    def box(s, *b): return alone(s.crop(b))
    # picture, pixels from the soles to the top of the toaster, warm it
    poses = {
        'fight_1': (idle[0], 254, True), 'fight_2': (idle[3], 254, True), 'freed': (idle[1], 266, True),
        'wait': (box(s2, 20, 270, 332, 540), 250, True), 'load': (box(s2, 325, 270, 612, 540), 246, True),
        'glow': (over[0], 262, True), 'hot_1': (over[1], 262, False), 'hot_2': (over[2], 262, False), 'roar': (over[3], 262, False),
        'dazed': (box(s4, 610, 140, 925, 522), 250, True),
    }
    for name, (im, tall, pewter) in poses.items():
        if pewter: im = tint(im, warm)
        k = 2.0
        im = up(im.transpose(Image.FLIP_LEFT_RIGHT), k)
        per = tall * k / body[1]
        # his width follows the box a little, as the browser does (crackleWiden)
        save('crackle_' + name, im, -im.width / per / 2 * 1.08, -0.03, x1=im.width / per / 2 * 1.08, y1=im.height / per - 0.03)
    card = up(tint(idle[1], warm), 2.6)
    save('crackle_freed_card', card, 0, 0, perKL=card.height / 4)


# ---- the fight

def flames():
    burner = key(REF21.crop((1305, 375, 1535, 533)), holes=12)
    a = np.asarray(burner).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    rows = np.broadcast_to(np.arange(a.shape[0])[:, None], r.shape)
    low = int(a.shape[0] * .66)                      # from here down it is iron all the way across
    hot = ndimage.binary_dilation((r > 130) & (r > b + 45), iterations=3)
    blue = ndimage.binary_dilation((b > r + 30) & (b > 90), iterations=2)
    def iron(mask):
        """The iron without what burns on it: below the rim the gaps are filled from the iron beside them."""
        x = np.asarray(burner).copy()
        ok = ~mask & (x[..., 3] > 200) & (x[..., :3].max(2) < 150)
        idx = ndimage.distance_transform_edt(~ok, return_distances=False, return_indices=True)
        fill = mask | ((x[..., :3].min(2) > 120) & (x[..., 3] > 0))
        x[fill, :3] = x[idx[0], idx[1]][fill, :3]
        x[fill & (rows < low), 3] = 0
        x[rows < a.shape[0] * .50, 3] = 0
        return alone(Image.fromarray(x), 0), x
    cold = iron(hot | blue)[1]
    pilot = cold.copy()
    lit = ndimage.binary_dilation((b > r + 30) & (b > 90) & (rows > a.shape[0] * .48), iterations=2) & ~ndimage.binary_dilation((r > 150) & (r > b + 45), iterations=1)
    pilot[lit] = np.asarray(burner)[lit]
    per = burner.width / 1.04
    for name, im in (('burner_hot_1', burner), ('burner_hot_2', burner.transpose(Image.FLIP_LEFT_RIGHT)),
                     ('burner_glow', Image.fromarray(pilot)), ('burner_off', Image.fromarray(cold))):
        im = up(im, 1.2)
        save(name, im, -0.52, 0, x1=0.52, y1=im.height / 1.2 / per)
    # one tongue of it, for the slots of the toaster
    tongue = burner.crop((int(burner.width * .385), 0, int(burner.width * .62), int(burner.height * .60)))
    t = np.asarray(tongue).copy()
    red, green, bl = (t[..., i].astype(int) for i in range(3))
    flame = ndimage.binary_dilation((red > 150) & (red > bl + 50), iterations=2)
    lab, n = ndimage.label(flame)
    big = 1 + int(np.argmax(ndimage.sum(flame, lab, range(1, n + 1))))
    t[lab != big, 3] = 0
    tongue = up(trim(Image.fromarray(t)), 1.8)
    save('slot_flame', tongue, -0.24, 0, x1=0.24, y1=0.48 * tongue.height / tongue.width)


def toast(trail=False):
    """A slice he fires, as he draws it, with or without its flame."""
    sheet = load(f'{CUT}15_canon_bosses_bonus__canon_crackle_02_toast_barrage_transparent.png', PACK)
    return alone(sheet.crop((752, 55, 821, 172 if trail else 128)), 0)


def fight():
    one = toast()
    big = up(toast(trail=True), 2.2)
    k = 0.9 / one.width                              # the slice about 0.9 KL, its middle on the origin, the flame behind
    save('mortar', big, -0.45, 0.45 - k * big.height / 2.2, x1=0.45, y1=0.45)
    burst = frames(load(CUT + '05_fx_pickups__fx_02_hit_impact_bursts_transparent.png', PACK))
    for i, b in enumerate(burst[1:3]):
        b = up(amber(b), 1.1)
        save(f'blast_{i + 1}', b, -1.05, -0.3, x1=1.05, y1=-0.3 + 2.1 * b.height / b.width)
    tell = frames(load(CUT + '14_clocks_props_fx_expanded__mfx_06_cartoon_exclamation_pop_transparent.png', PACK))
    bang = amber(max(tell, key=lambda f: f.height))
    bang = bang.resize((round(bang.width * 150 / bang.height), 150), Image.LANCZOS)
    save('landing', bang, -0.35, 0, x1=0.35, y1=0.7 * bang.height / bang.width)
    # the slot full of caramel: an ink glob in the colours of burnt sugar
    glob = frames(load(CUT + '10_weapons_throwables__wpn_16_lobber_ink_glob_transparent.png', PACK))[2]
    glob = recolour(glob, (40, 18, 8), (176, 92, 24), (255, 214, 130))
    save('caramel', glob, -0.6, 0, x1=0.6, y1=1.2 * glob.height / glob.width)
    cord()
    lever()
    # the brass tray, stood up as his shield, with crumbs of toast caught on it
    tray = trim(load('Art/Grok/batch6/prop_tray.png', GROK)).rotate(90, expand=True)
    tray = up(tray, 1.9)
    c = canvas(tray.width + 60, tray.height)
    put(c, tray, 30, 0)
    for j, f in enumerate((.12, .3, .47, .66, .84)):
        bit = one.rotate(40 + 67 * j, expand=True, resample=Image.BICUBIC)
        bit = bit.resize((52, round(52 * bit.height / bit.width)), Image.LANCZOS)
        put(c, bit, 22 + (j % 2) * 26, f * c.height - 20)
    c = trim(c)
    save('tray', c, -c.width / c.height * 5.6 / 2, 0, x1=c.width / c.height * 5.6 / 2, y1=5.6)


def strand(tex, path, width, size):
    """Lays a straight texture (its length along x) along a curve of points, in pixels."""
    from scipy.spatial import cKDTree
    path = np.asarray(path, float)
    seg = np.hypot(*np.diff(path, axis=0).T)
    s = np.concatenate([[0], np.cumsum(seg)])
    fine = np.arange(0, s[-1], .5)
    pts = np.c_[np.interp(fine, s, path[:, 0]), np.interp(fine, s, path[:, 1])]
    tan = np.gradient(pts, axis=0); tan /= np.maximum(1e-6, np.hypot(*tan.T))[:, None]
    yy, xx = np.mgrid[0:size[1], 0:size[0]]
    q = np.c_[xx.ravel(), yy.ravel()]
    d, i = cKDTree(pts).query(q, distance_upper_bound=width)
    ok = np.isfinite(d)
    rel = q[ok] - pts[i[ok]]
    across = rel[:, 0] * -tan[i[ok], 1] + rel[:, 1] * tan[i[ok], 0]
    k = tex.height / width
    u, v = (fine[i[ok]] * k) % (tex.width - 1), (across + width / 2) * k
    t = np.asarray(tex).astype(float)
    inside = (v >= 0) & (v < tex.height)
    out = np.zeros((size[1] * size[0], 4))
    idx = np.where(ok)[0][inside]
    for ch in range(4):
        out[idx, ch] = ndimage.map_coordinates(t[..., ch], [v[inside], u[inside]], order=1, mode='nearest')
    return Image.fromarray(out.reshape(size[1], size[0], 4).clip(0, 255).astype('uint8'))


def cord():
    """His cloth-covered flex, from the twisted line of the platform kit: curled overhead, then flat along the counter."""
    line = ref(REF21, 140, 1012, 1160, 1045)
    a = np.asarray(line)
    # the line sags: straighten it column by column
    rows = [np.where(a[:, x, 3] > 100)[0] for x in range(a.shape[1])]
    h = 15
    flat = np.zeros((h, a.shape[1], 4), 'uint8')
    for x, r in enumerate(rows):
        if len(r): top = int(round(r.mean() - h / 2)); flat[:, x] = a[np.clip(np.arange(top, top + h), 0, a.shape[0] - 1), x]
    tex = recolour(Image.fromarray(flat), (24, 12, 8), (128, 66, 34), (232, 178, 110))
    per, W = 130, 8.6
    w, h1, h2 = round(W * per), round(.9 * per), round(2.9 * per)
    wave = [(x, h1 * .5 + math.sin(x / per * 2.1) * .13 * per) for x in range(14, w + 1, 2)]
    im = strand(tex, wave, 26, (w, h1))
    smear = frames(load(CUT + '05_fx_pickups__fx_03_dash_speed_smears_transparent.png', PACK))
    fast = fit(smear[2], w=150).transpose(Image.FLIP_LEFT_RIGHT)
    c = canvas(w, h1)
    for x in (0, 300, 640): put(c, fast, x, h1 / 2 - fast.height / 2)
    c.alpha_composite(im)
    save('whip_active', c, -W, -0.45, perKL=per)                 # about the middle of the band, his side at x 0
    path = []
    for i in range(0, 300):
        u = i / 299
        x = w - 6 - u * (w * .74)
        y = h2 * (.93 - .72 * math.sin(min(1, u * 1.5) * math.pi / 2)) + math.sin(u * 16) * 20 * u
        path.append((x, y))
    cx, cy = path[-1]
    for i in range(1, 260):
        t = i / 259 * 2.3 * 2 * math.pi
        r = 62 * (1 - .72 * i / 259)
        path.append((cx - 62 + r * math.cos(t) + 0, cy - r * math.sin(t)))
    save('whip_tell', strand(tex, path, 26, (w, h2)), -W, 0, perKL=per)


def lever():
    # a clock pendulum of brass is his lever; the knots are rope, on threads of cobweb
    rod = ref(REF22, 1365, 940, 1460, 1195)
    rod = up(rod.transpose(Image.FLIP_TOP_BOTTOM), 1.5)
    # a soft shadow for where a slice will land
    soft = Image.new('L', (256, 72)); soft.paste(150, (38, 20, 218, 52)); soft = soft.filter(ImageFilter.GaussianBlur(11))
    dark = Image.new('RGBA', soft.size, (30, 18, 22, 255)); dark.putalpha(soft)
    save('landing_shadow', dark, -0.9, -0.2, x1=0.9, y1=0.3)
    save('lever', rod, -rod.width / rod.height * 2.5 / 2, 0, x1=rod.width / rod.height * 2.5 / 2, y1=2.5)
    knot = trim(load('Art/Grok/batch5/rope_knot.png', GROK))
    a = np.asarray(knot)[..., 3] > 40
    fat = np.where(a.sum(1) > 26)[0]
    knot = up(trim(knot.crop((0, max(0, fat[0] - 4), knot.width, fat[-1] + 5))), 2)
    save('knot', knot, -0.36, -0.36 * knot.height / knot.width, x1=0.36, y1=0.36 * knot.height / knot.width)
    web = REF22.crop((1822, 945, 2030, 1190))
    web.paste(web.getpixel((2, 120)), (0, 155, 118, 245))
    web = key(web)
    web = recolour(web, (70, 56, 84), (196, 184, 214), (244, 236, 250))
    web = up(web, 1.6)
    save('web', web, 0, 0, x1=2.6, y1=2.6 * web.height / web.width)


# ---- the counter

def props():
    lid = load('Art/Grok/batch5/teapot_lid_off.png', GROK)
    lid = alone(lid.crop((420, 140, 900, 300)), 0)
    a = np.asarray(lid).copy()
    # its gold band goes coral: coral is what a pounce answers
    r, g, b = (a[..., i].astype(int) for i in range(3))
    band = (r > 110) & (r - b > 95) & (r - g > 38)
    shade = (a[..., :3] @ np.array([.3, .59, .11]))[..., None] / 150
    a[..., :3] = np.where(band[..., None], np.clip(np.array([232, 105, 79]) * shade, 0, 255), a[..., :3]).astype('uint8')
    lid = trim(Image.fromarray(a))
    save('lid3', lid, -1.24, -0.04, x1=1.24, y1=0.86)

    # the sugar dish: the butter dish with the butter out, so its front edge stands before the cube
    dish = trim(load('Art/Grok/batch6/prop_butter_pat.png', GROK))
    front = dish.crop((0, round(dish.height * .60), dish.width, dish.height))
    front = up(trim(front), 1.3)
    save('bowl3', front, -0.72, -0.02, x1=0.72, y1=-0.02 + 1.44 * front.height / front.width)

    # butter: the spill of the platform kit in the yellow of the butter pat
    spill = ref(REF21, 1615, 468, 1985, 524)
    butter = recolour(spill, (96, 58, 14), (238, 186, 62), (255, 238, 166))
    shine = up(butter, 1.6)
    for name, w in (('butter_44', 4.4), ('butter_30', 3.0), ('butter_11', 1.1)):
        per = shine.width / 2.6
        c = canvas(w * per + 2, shine.height)
        n = max(1, math.ceil((w - 1.3) / 1.5)) if w > 2 else 1
        bit = shine if w > 2 else shine.crop((round(shine.width * .2), 0, round(shine.width * .8), shine.height)).resize((c.width, shine.height), Image.LANCZOS)
        for j in range(n): put(c, bit if j % 2 == 0 else bit.transpose(Image.FLIP_LEFT_RIGHT), (c.width - bit.width) * (j / max(1, n - 1)) if n > 1 else 0, 0)
        save(name, c, -w / 2, -0.10, x1=w / 2, y1=0.20)

    # the wall of toast: slices stacked five high
    one = toast()
    wall = canvas(1.5 * 200, 4.8 * 200)
    for j in range(5):
        s = one if j % 2 == 0 else one.transpose(Image.FLIP_LEFT_RIGHT)
        s = s.rotate([7, -9, 12, -5, 8][j], expand=True, resample=Image.BICUBIC)
        s = fit(s, h=1.18 * 200)
        put(wall, s, (wall.width - s.width) / 2 + [0, 9, -8, 6, -4][j], wall.height - (j + 1) * .88 * 200 - .30 * 200)
    wall = trim(wall)
    save('toastwall', wall, -0.72, -0.03, x1=0.72, y1=4.65)
    gold = frames(load(CUT + '05_fx_pickups__fx_05_button_projectiles_transparent.png', PACK))
    b = gold[0]
    b = recolour(b, (48, 26, 8), (214, 156, 48), (255, 236, 178))
    save('tap', fit(b, h=90), -0.22, -0.22, x1=0.22, y1=0.22)

    # the egg cups: the spring pad, in three parts so that the spring can grow
    pad = frames(load(CUT + '14_clocks_props_fx_expanded__prp_05_jack_spring_pad_transparent.png', PACK))[0]
    x = np.asarray(pad).copy()                       # see through the coils
    rgb = x[..., :3].astype(int)
    x[(rgb.min(2) > 165) & (rgb.max(2) - rgb.min(2) < 34), 3] = 0
    pad = Image.fromarray(x)
    h = pad.height
    top, mid, low = pad.crop((0, 0, pad.width, round(h * .36))), pad.crop((0, round(h * .42), pad.width, round(h * .68))), pad.crop((0, round(h * .68), pad.width, h))
    a = np.asarray(top).copy()
    r, g, b = (a[..., i].astype(int) for i in range(3))
    red = (r > 70) & (r - g > 30)
    coral = np.asarray(recolour(tint(top, 1.9), (92, 30, 26), (226, 98, 74), (252, 190, 160)))
    a[red] = coral[red]
    per = pad.width / 1.04
    save('egg_top', Image.fromarray(a), -0.52, -top.height / per, x1=0.52, y1=0)
    save('egg_spring', mid, -0.52, 0, x1=0.52, y1=mid.height / per)
    save('egg_base', low, -0.52, 0, x1=0.52, y1=low.height / per)

    # the egg timer: the brass tray on two timers that turn as its wheels
    timer = trim(load('Art/Grok/batch6/prop_kitchen_timer.png', GROK))
    cx, cy, rad = 146, 207, 84                    # the brass dial
    dial = timer.crop((cx - rad, cy - rad, cx + rad, cy + rad))
    yy, xx = np.mgrid[0:2 * rad, 0:2 * rad]
    d = np.asarray(dial).copy()
    d[..., 3] = np.minimum(d[..., 3], np.clip((rad - .5 - np.hypot(xx - rad + .5, yy - rad + .5)) * 255, 0, 255)).astype('uint8')
    dial = up(Image.fromarray(d), 1.5)
    save('timer_wheel', dial, -0.47, -0.47, x1=0.47, y1=0.47)
    tray = up(trim(load('Art/Grok/batch6/prop_tray.png', GROK)), 1.8)
    save('timer_top', tray, -2.62, -0.44, x1=2.62, y1=0.05)

    # the arena gates: kitchen shelf boards on end
    board = ref(REF21, 150, 60, 960, 140)
    board = board.crop((0, 0, board.width, 62)).rotate(90, expand=True)
    n, per = 2, board.width / 0.44
    c = canvas(board.width, n * board.height)
    for j in range(n): put(c, board if j % 2 == 0 else board.transpose(Image.FLIP_TOP_BOTTOM), 0, j * board.height)
    save('gate3', c, -0.22, 0, x1=0.22, y1=9)

    # the golden slice: a board of crust with the crumb on top, and butter in the middle
    plank = ref(REF21, 62, 62, 982, 136)
    plank = plank.crop((0, 0, plank.width, 62))
    crust = recolour(plank, (70, 32, 8), (222, 146, 48), (255, 226, 150))
    half = crust.crop((0, 0, crust.width // 2, crust.height))
    c = canvas(crust.width * 1.35, crust.height)
    put(c, half, 0, 0)
    fill = crust.crop((crust.width // 4, 0, crust.width * 3 // 4, crust.height))
    put(c, fill, half.width, 0)
    end = half.transpose(Image.FLIP_LEFT_RIGHT)
    put(c, end, c.width - end.width, 0)
    save('slice3', c, 0, -0.55, x1=12, y1=0.03)
    pat = trim(load('Art/Grok/batch6/prop_butter_pat.png', GROK))
    block = pat.crop((round(pat.width * .17), 0, round(pat.width * .835), round(pat.height * .52)))
    save('slice_butter', up(trim(block), 1.3), -0.8, -0.03, x1=0.8, y1=0.42)

    # the bar of his hit points: butter spread along the tray
    jam = fill.resize((400, 40), Image.LANCZOS)
    save('bar_fill', recolour(jam, (150, 60, 10), (240, 158, 46), (255, 216, 120)), 0, 0, x1=1, y1=0.2)
    mark = fit(toast(), h=80)
    save('bar_mark', mark, -0.13, -0.13, x1=0.13, y1=-0.13 + 0.26 * mark.height / mark.width)


# ---- painted things: the wall, the shaft, the Mother

def grade(im, bright=.78, blur=1.1):
    """The art direction's one grade for every painted plate: quiet, cool and dark, so the inked layer stands out."""
    a = np.asarray(im.convert('RGB')).astype(float)
    y = (a @ [.3, .59, .11])[..., None]
    a = y + (a - y) * .62
    a = (a - 128) * .72 + 128 * .8
    a = a * bright
    a = a * .72 + np.array([34, 62, 78]) * .28
    cap = 140.0
    y = (a @ [.3, .59, .11])[..., None]
    a = np.where(y > cap, a * cap / np.maximum(y, 1), a)
    h = a.shape[0]
    dark = np.clip((np.arange(h) / h - .74) / .26, 0, 1)[:, None, None] * .5
    a = a * (1 - dark) + np.array([8, 14, 28]) * dark
    return Image.fromarray(a.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(blur)).convert('RGBA')


def walls():
    P = 'Art/Pack/07_pinocchio_levels_part1/p_act1_0'
    hearth, pantry, nook, crocks = (load(P + n + '.png', PACK) for n in ('2_workshop_hearth', '3_pantry_shelves', '4_clock_nook', '5_midground_counter'))
    H = 5.832
    def plate(name, im, box, bright=.74):
        im = grade(im.crop(box).resize((round((box[2] - box[0]) * 720 / (box[3] - box[1])), 720), Image.LANCZOS) if box[3] - box[1] != 720 else im.crop(box), bright)
        save(name, im, 0, 0, x1=H * im.width / im.height, y1=H, folder='wall')
    m = 14                                     # the plates fade to nothing at their rim
    plate('wall3_hearth', hearth, (m, m, 1280 - m, 720 - m), .84)
    plate('wall3_pantry', pantry, (m, m, 1280 - m, 720 - m), .74)
    plate('wall3_nook', nook, (60, m, 1280 - m, 720 - m), .74)
    plate('wall3_crocks', crocks, (m, 0, 640, 420), .74)
    # quiet planks between them, with the post that hides each join
    plate('wall3_planks', nook, (735, 20, 1045, 330), .62)
    post = grade(pantry.crop((1188, 20, 1262, 700)).resize((74, 720), Image.LANCZOS), .66, .8)
    save('wall3_post', post, 0, 0, x1=H * 74 / 720, y1=H, folder='wall')
    # down the shaft under the golden slice
    s = grade(nook.crop((735, 20, 1045, 60)).resize((1200, 130), Image.LANCZOS), .3, 2)
    save('shaft3', s, 0, -1.3, x1=12, y1=0, folder='wall')

    # the cut: Mother asleep by the stove, and the grey stripe on her
    bg = grade(hearth.crop((m, m, 1280 - m, 720 - m)), .8, 2.2).resize((1560, 880), Image.LANCZOS).crop((0, 80, 1560, 800))
    cat = frames(load(CUT + '12_bosses_part2__npc_05_sleeping_mother_cat_transparent.png', PACK))[3]
    cat = up(cat, 1.9)
    x, y = (1560 - cat.width) // 2, 720 - cat.height - 40
    shade = Image.new('RGBA', (1560, 720))
    blob = Image.new('L', (1560, 720)); blob.paste(150, (x + 30, 720 - 84, x + cat.width - 30, 720 - 36)); blob = blob.filter(ImageFilter.GaussianBlur(22))
    shade.paste((8, 14, 28, 255), (0, 0, 1560, 720)); shade.putalpha(blob)
    clean = bg.copy(); clean.alpha_composite(shade); clean.alpha_composite(cat, (x, y))
    save('cut_mother_1', clean, 0, 0, x1=13, y1=6, folder='wall')
    a = np.asarray(cat).astype(float)
    hh, ww = a.shape[:2]
    yy, xx = np.mgrid[0:hh, 0:ww]
    yel = a[..., 0] - a[..., 2] > 40
    fur = (yy < hh * .46) & yel
    near = np.clip(1 - np.abs(((xx - ww * .80) * .86 + (yy - hh * .30) * .5)) / (ww * .085), 0, 1) ** .6     # a band over the back and the tail
    lum = (a[..., :3] @ [.3, .59, .11])[..., None]
    grey = np.array([139, 143, 150]) * lum / 135
    k = (near * fur)[..., None]
    a[..., :3] = a[..., :3] * (1 - k) + grey * k
    hush = clean.copy(); hush.alpha_composite(Image.fromarray(a.clip(0, 255).astype('uint8')), (x, y))
    save('cut_mother_2', hush, 0, 0, x1=13, y1=6, folder='wall')


# ---- sounds: recordings the project has, under the names the level asks for

SOUNDS = {'toast-mortar': 'toaster-lever', 'burner-on': 'burner-whoomp', 'cord-whip': 'clothespin-croc-snap', 'toaster-ding': 'old-tock-chime',
          'egg-cup-spring': 'gear-beetle-wind-up', 'caramel-jam': 'steam-blast', 'crumb-tray': 'tin-soldier-volley'}

def sounds():
    os.makedirs(f'{OUT}/audio', exist_ok=True)
    for name, src in SOUNDS.items():
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'Audio/SFX/{src}.caf', '-t', '1.2', '-af', 'afade=t=out:st=0.9:d=0.3',
                        '-codec:a', 'libmp3lame', '-q:a', '4', f'{OUT}/audio/{name}.mp3'], check=True)


crackle(); flames(); fight(); props(); walls(); sounds()
with open(f'{OUT}/art.json', 'w') as f: json.dump(art, f)
print(len(art), 'pictures')
