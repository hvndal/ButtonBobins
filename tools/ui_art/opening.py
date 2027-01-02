"""The six stills of the opening, put together from finished drawings: no shape is drawn here but soft shadows and light.

usage: python3 tools/ui_art/opening.py <art pack folder (Art/Pack)> <out folder> [one still, as shrink]

A still is 1560 x 720. A phone shows all of it, an iPad the middle 960, so everyone stays between x 300 and 1260, and
feet stay above y 560, where the caption plate begins on a phone. Order and story: docs/design-v3.md "The opening".
"""
import os
import sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

PACK, OUT = sys.argv[1], sys.argv[2]
RES = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../ButtonBobbin/Resources')
T = PACK + '/transparent_sprites/'
K = 1.25                                  # output pixels per unit


def cut(path, n=None, of=4):
    """A sprite, or frame n of a sheet of `of`, trimmed."""
    im = Image.open(path).convert('RGBA')
    if n is not None:
        # split at the emptiest column near each quarter
        a = np.asarray(im)[..., 3].astype(int).sum(0)
        w = im.width
        def gap(i):
            c = w * i // of
            lo, hi = max(0, c - w // 14), min(w, c + w // 14)
            z = a[lo:hi]; best = np.flatnonzero(z == z.min())
            return lo + int(best[len(best) // 2])
        x0 = 0 if n == 0 else gap(n); x1 = w if n == of - 1 else gap(n + 1)
        im = im.crop((x0, 0, x1, im.height))
    return im.crop(im.split()[3].point(lambda v: 255 if v > 24 else 0).getbbox())


def no_grey(im, box):
    """The hole of a handle that the cut-out left filled with flat grey."""
    a = np.asarray(im).copy(); x0, y0, x1, y1 = box
    p = a[y0:y1, x0:x1].astype(int)
    sat = p[..., :3].max(-1) - p[..., :3].min(-1)
    p[..., 3] = np.where((sat < 34) & (p[..., :3].mean(-1) > 90), 0, p[..., 3])
    a[y0:y1, x0:x1] = p
    return Image.fromarray(a.astype(np.uint8))


def shared(name): return cut(f'{RES}/Shared/art/{name}.webp')
def level1(name): return cut(f'{RES}/Level1/art/{name}.webp')


class Still:
    def __init__(self, bg, box=None, flip=False, light=1.0, warm=1.0, blur=0.0):
        im = Image.open(bg).convert('RGB')
        im = im.crop((14, 10, im.width - 14, im.height - 10))
        if box: im = im.crop(box)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        W, H = int(1560 * K), int(720 * K)
        s = max(W / im.width, H / im.height)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        y = (im.height - H) // 2
        im = im.crop(((im.width - W) // 2, y, (im.width - W) // 2 + W, y + H))
        if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
        im = ImageEnhance.Brightness(im).enhance(light)
        self.im = ImageEnhance.Color(im).enhance(warm).convert('RGBA')

    def floor(self, top=505):
        """The long beam of the pack's counter picture as the boards everyone stands on."""
        im = Image.open(PACK + '/07_pinocchio_levels_part1/p_act1_05_midground_counter.png').convert('RGB').crop((14, 424, 1266, 596))
        w = int(1560 * K); im = im.resize((w, round(im.height * w / im.width * 1.05)), Image.LANCZOS)
        im = ImageEnhance.Brightness(im).enhance(0.92).convert('RGBA')
        under = Image.new('RGBA', (w, int(720 * K)), (22, 14, 14, 255))
        y = int(top * K)
        self.im.paste(under.crop((0, 0, w, int(720 * K) - y)), (0, y))
        m = Image.new('L', im.size, 255); d = ImageDraw.Draw(m)
        for i in range(12): d.line([(0, i), (w, i)], fill=int(255 * i / 12))
        self.im.paste(im, (0, y - 6), m)
        self.shade(780, top - 4, 1700, 26, 0.5)

    def shade(self, cx, cy, w, h, a=0.45, colour=(14, 10, 22)):
        W, H = self.im.size
        m = Image.new('L', (W // 4, H // 4), 0)
        ImageDraw.Draw(m).ellipse([(cx - w / 2) * K / 4, (cy - h / 2) * K / 4, (cx + w / 2) * K / 4, (cy + h / 2) * K / 4], fill=int(255 * a))
        m = m.filter(ImageFilter.GaussianBlur(max(1.5, h * K / 14))).resize((W, H), Image.BILINEAR)
        self.im.paste(Image.new('RGBA', (W, H), colour + (255,)), (0, 0), m)

    def glow(self, cx, cy, r, colour, a=0.35):
        W, H = self.im.size
        m = Image.new('L', (W // 4, H // 4), 0)
        ImageDraw.Draw(m).ellipse([(cx - r / 2) * K / 4, (cy - r / 2) * K / 4, (cx + r / 2) * K / 4, (cy + r / 2) * K / 4], fill=int(255 * a))
        m = m.filter(ImageFilter.GaussianBlur(r * K / 4 / 3.2)).resize((W, H), Image.BILINEAR)
        add = ImageChops.screen(self.im.convert('RGB'), Image.new('RGB', (W, H), colour)).convert('RGBA')
        self.im.paste(add, (0, 0), m)

    def put(self, im, cx, feet, h, flip=False, shadow=True, alpha=1.0, turn=0.0, light=1.0, tint=None):
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        k = h * K / im.height
        im = im.resize((max(1, round(im.width * k)), round(h * K)), Image.LANCZOS)
        if turn: im = im.rotate(turn, Image.BICUBIC, expand=True)
        r, g, b, a = im.split()
        rgb = ImageEnhance.Brightness(Image.merge('RGB', (r, g, b))).enhance(light)
        if tint: rgb = Image.composite(ImageChops.multiply(rgb.convert('L').convert('RGB'), Image.new('RGB', rgb.size, tint)), rgb, Image.new('L', rgb.size, 255))
        im = Image.merge('RGBA', (*rgb.split(), a.point(lambda v: int(v * alpha))))
        if shadow: self.shade(cx, feet - 1, im.width / K * 0.86, 20, 0.6)
        self.im.alpha_composite(im, (max(0, round(cx * K - im.width / 2)), max(0, round(feet * K - im.height))))

    def save(self, name):
        # darker corners and foot, so the picture sits back from the caption
        W, H = self.im.size
        y, x = np.mgrid[0:H, 0:W]
        r = np.hypot((x / W - .5) * 1.7, (y / H - .46) * 1.5)
        v = 1 - 0.5 * np.clip((r - .5) / .75, 0, 1) ** 1.5
        a = np.asarray(self.im.convert('RGB')).astype(np.float32) * v[..., None]
        rng = np.random.default_rng(1); a += rng.normal(0, 2.2, a.shape[:2])[..., None]
        Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'{OUT}/{name}.jpg', quality=88)


P1 = PACK + '/07_pinocchio_levels_part1/'
NOOK, HEARTH = P1 + 'p_act1_04_clock_nook.png', P1 + 'p_act1_02_workshop_hearth.png'
mother = lambda n: cut(T + '12_bosses_part2__npc_05_sleeping_mother_cat_transparent.png', n)
count = lambda n: cut(T + '01_characters__count_cobweb_cape_bow_4f_transparent.png', n)
hush = lambda n: cut(T + '05_fx_pickups__fx_10_hush_grey_tendrils_transparent.png', n)
steam = lambda n: cut(T + '05_fx_pickups__fx_06_aqua_steam_puffs_transparent.png', n)
key = cut(T + '10_weapons_throwables__wpn_20_clock_key_boomerang_super_transparent.png', 1)
HOLE = (20, 62, 62, 190)


def tiptoe():
    s = Still(HEARTH, box=(0, 60, 1252, 640), light=1.08)
    s.floor(500)
    s.glow(560, 400, 520, (120, 70, 20), 0.5)
    s.put(mother(0), 560, 548, 250)
    s.put(shared('rider_fidget_2'), 1010, 552, 150)
    s.save('opening_0')


def dare():
    s = Still(NOOK, box=(150, 0, 1252, 600), light=1.12)
    s.floor(512)
    s.put(mother(3), 410, 552, 176, light=0.9)
    s.put(shared('button_dare_3'), 1010, 556, 196, flip=True)
    s.put(shared('bobbin_tug_1'), 1165, 556, 150, flip=True)
    s.save('opening_1')


def shrink():
    # the painted jug of the counter picture, from very close: a white cliff
    s = Still(P1 + 'p_act1_05_midground_counter.png', box=(320, 221, 920, 498), light=1.12)
    s.put(shared('button_walk_1'), 690, 556, 148, flip=True)          # a fifth of the picture, as in the game
    s.put(shared('bobbin_hop'), 846, 552, 122, flip=True)
    s.save('opening_2')


def the_key():
    s = Still(PACK + '/04_level_art/act1_01_backdrop.png', box=(160, 0, 1252, 504), light=1.2)
    s.floor(512)
    s.put(no_grey(level1('brewster_awake'), HOLE), 470, 552, 250)
    s.glow(1010, 330, 420, (40, 60, 130), 0.5)
    s.put(count(1), 1060, 552, 320, flip=True)
    s.put(shared('rider_idle_3'), 745, 556, 136)
    s.save('opening_3')


def first_hush():
    s = Still(NOOK, box=(150, 0, 1252, 600), light=0.95, warm=0.75)
    s.floor(512)
    s.put(mother(0), 455, 552, 214)
    for cx, feet, h, n, a in ((1420, 560, 330, 2, .95), (1250, 556, 250, 3, .9), (1095, 556, 180, 2, .8), (960, 552, 104, 3, .7)):
        s.put(hush(n), cx, feet, h, shadow=False, alpha=a, flip=n == 3)
    s.put(shared('rider_panic_3'), 745, 556, 156, flip=True)
    s.save('opening_4')


def steam_key():
    s = Still(PACK + '/04_level_art/act1_02_midground_parallax.png', box=(0, 92, 1252, 670), light=1.0)
    s.put(no_grey(level1('brewster_puff'), HOLE), 560, 560, 270)
    s.put(steam(1), 760, 250, 130, shadow=False)
    s.glow(850, 150, 260, (60, 150, 140), 0.5)
    s.put(key, 850, 232, 170, shadow=False, tint=(190, 255, 240), alpha=0.95)
    s.put(shared('rider_victory_4'), 1040, 562, 176)
    s.save('opening_5')


for f in (tiptoe, dare, shrink, the_key, first_hush, steam_key):
    if len(sys.argv) < 4 or f.__name__ == sys.argv[3]: f()
