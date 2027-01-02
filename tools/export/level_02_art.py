"""The pictures of Level 2, cut and composed from art that already exists; no drawing is made up here.
   python3 -I tools/export/level_02_art.py <art pack folder> <second art order folder> <out folder>
then
   node tools/export_swift_assets.js pack 2 sink <out>/sink
   node tools/export_swift_assets.js pack shared crossbow <out>/crossbow
The pack is Art/Pack of the branch cursor/cuphead-pinocchio-art-pack-019b, the second art order its game-ready cuts (gun, pickup, fx).
World pictures are in KL about the point the painter places them at (Level02Painter.swift). Needs Pillow and numpy."""
import json, os, shutil, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

PACK, ORDER2, OUT = sys.argv[1:4]
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
REF20 = REPO + "/Art/Reference/20-throwables-pickups-prop-sheet.png"
REF21 = REPO + "/Art/Reference/21-platform-kit-acts-i-ii.png"
REF22 = REPO + "/Art/Reference/22-platform-kit-acts-iii-v.png"
REF27 = REPO + "/Art/Reference/27-boss-pose-sheet.png"
WEB = REPO + "/web-playtest/assets/"
KIT1 = PACK + "/04_level_art/act1_03_platform_kit.png"
KIT3 = PACK + "/04_level_art/act3_03_platform_kit.png"
TS = PACK + "/transparent_sprites/"
INK = (27, 20, 16)
art = {"sink": {}, "crossbow": {}}
for d in art:
    shutil.rmtree(f"{OUT}/{d}", ignore_errors=True)
    os.makedirs(f"{OUT}/{d}/audio")


def save(name, im, x0, y0, ppk, pack="sink"):
    """A world picture: x0, y0 is its lower left corner in KL."""
    im.save(f"{OUT}/{pack}/{name}.png", optimize=True)
    art[pack][name] = {"file": name + ".png", "x0": round(x0, 4), "x1": round(x0 + im.width / ppk, 4), "y0": round(y0, 4), "y1": round(y0 + im.height / ppk, 4)}


def centred(name, im, ppk, feet=None, pack="sink"):
    """Centred on x; its foot on 0, or its middle with feet=None."""
    h = im.height / ppk
    save(name, im, -im.width / ppk / 2, -h / 2 if feet is None else feet, ppk, pack)


def key(path, box, tol=26, holes=True):
    """Cuts a drawing off the flat grey of its sheet, by colour and only where the grey is joined up."""
    a = np.asarray(Image.open(path).convert("RGB").crop(box)).astype(int)
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(edge, axis=0)
    near = Image.fromarray(((np.abs(a - bg).max(2) < tol) * 255).astype("uint8"))
    pad = Image.new("L", (near.width + 2, near.height + 2), 255)
    pad.paste(near, (1, 1))
    ImageDraw.floodfill(pad, (0, 0), 128)
    m = np.asarray(pad)[1:-1, 1:-1].copy()
    if holes:                                   # grey shut in by the drawing: only large, flat patches
        w = Image.fromarray(((m == 255) * 255).astype("uint8"))
        for y in range(4, w.height, 6):
            for x in range(4, w.width, 6):
                if w.getpixel((x, y)) == 255:
                    t = w.copy(); ImageDraw.floodfill(t, (x, y), 77)
                    hit = np.asarray(t) == 77
                    if hit.sum() > 90 and a[hit].std(0).max() < 9: m[hit] = 128
                    w = Image.fromarray(np.where(hit, 0, np.asarray(w)).astype("uint8"))
    al = Image.fromarray(np.where(m == 128, 0, 255).astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    im = Image.fromarray(a.astype("uint8")).convert("RGBA")
    im.putalpha(al)
    return im


def trim(im, pad=2):
    b = im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
    return im.crop((max(0, b[0] - pad), max(0, b[1] - pad), min(im.width, b[2] + pad), min(im.height, b[3] + pad)))


def solo(im):
    """Only the largest joined-up piece of a cut-out: loose drops, speed lines and ground shadows go."""
    from collections import deque
    al = np.asarray(im.getchannel("A")) > 90
    lab = np.zeros(al.shape, int); best = (0, 0); n = 0
    for sy, sx in zip(*np.nonzero(al)):
        if lab[sy, sx]: continue
        n += 1; lab[sy, sx] = n; q = deque([(sy, sx)]); size = 0
        while q:
            y, x = q.popleft(); size += 1
            for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= v < al.shape[0] and 0 <= u < al.shape[1] and al[v, u] and not lab[v, u]: lab[v, u] = n; q.append((v, u))
        best = max(best, (size, n))
    keep = Image.fromarray(((lab == best[1]) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(3))
    out = im.copy(); out.putalpha(ImageChops.darker(im.getchannel("A"), keep))
    return trim(out)


def wash(im, colour, amount, keep_ink=True):
    """Tints by lightness (ink stays ink), so silver turns to brass."""
    a = np.asarray(im).astype(float)
    lum = (a[..., :3] * [0.3, 0.59, 0.11]).sum(2, keepdims=True) / 255
    tint = np.clip(lum * 1.25, 0, 1) * np.array(colour)
    k = amount * (np.clip((lum - 0.12) / 0.2, 0, 1) if keep_ink else 1)
    a[..., :3] = a[..., :3] * (1 - k) + tint * k
    return Image.fromarray(np.clip(a, 0, 255).astype("uint8"), "RGBA")


def grade(im, bright=1.0, sat=1.0, contrast=1.0):
    al = im.getchannel("A") if im.mode == "RGBA" else None
    r = im.convert("RGB")
    for f, v in ((ImageEnhance.Color, sat), (ImageEnhance.Contrast, contrast), (ImageEnhance.Brightness, bright)): r = f(r).enhance(v)
    if al: r.putalpha(al)
    return r


def fit(im, w=None, h=None):
    if w is None: w = round(im.width * h / im.height)
    if h is None: h = round(im.height * w / im.width)
    return im.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS)


def over(size, *parts):
    c = Image.new("RGBA", size)
    for im, x, y in parts: c.alpha_composite(im, (round(x), round(y)))
    return c


def sheet(name, box):
    return trim(Image.open(TS + name + "_transparent.png").convert("RGBA").crop(box))


def part(im, x0, x1):
    return im.crop((x0, 0, x1, im.height))


# ---------- what the pair stands on ----------
def rails():
    # Tile ledge (Ref 21, the plinth under the rolling pin): left end, one tile that repeats, right end. Top line at y 0.
    slab = trim(key(REF21, (1668, 326, 1984, 404)).crop((0, 4, 316, 78)))
    a = np.asarray(slab).copy()
    for x in range(52, 250): a[:7, x] = a[:7, 30 + x % 20]          # the pin's shadow along the top
    slab = Image.fromarray(a)
    ppk = slab.height / 0.42
    for n, x0, x1 in (("slab_l", 0, 74), ("slab_m", 74, 151), ("slab_r", 229, slab.width)):
        save(n, part(slab, x0, x1), 0, -0.41, ppk)
    # Copper rail of the plate rack (Ref 22, the long pipe), the same way: collar, pipe, collar.
    pipe = trim(key(REF22, (1400, 352, 1772, 480)))
    ppk = pipe.height / 0.43
    for n, x0, x1 in (("rail_l", 8, 60), ("rail_m", 60, 318), ("rail_r", 318, 360)):
        save(n, part(pipe, x0, x1), 0, -0.415, ppk)
    # The same pipe upright: the wall to kick off, and the Ladle's handle.
    save("post_m", part(pipe, 8, 325).transpose(Image.ROTATE_90), -0.275, 0, pipe.height / 0.55)
    for n, box in (("bracket_l", (70, 128, 156, 246)), ("bracket_r", (1900, 128, 1984, 246))):
        b = trim(key(REF21, box))
        centred(n, b, 165, -b.height / 165)
    return slab, pipe


def crack(slab):
    # One loose tile of the same ledge, then broken along a jagged line.
    w = round(1.66 * slab.height / 0.42)
    one = Image.new("RGBA", (w, slab.height))
    left = part(slab, 0, 151); right = part(slab, 302 - (w - 151), 302) if w > 151 else None
    one.paste(left, (0, 0))
    if right: one.paste(right, (151, 0))
    ppk = slab.height / 0.42
    save("tile_whole", tear(one, [(0.47, 0), (0.55, 0.3), (0.44, 0.52), (0.54, 0.75), (0.49, 1)], 0, 0), -w / ppk / 2, -0.41, ppk)
    b = tear(one, [(0.47, 0), (0.55, 0.3), (0.44, 0.52), (0.54, 0.75), (0.49, 1)], 7, 5)
    save("tile_falling", b, -b.width / ppk / 2, -0.41 - 5 / ppk, ppk)


def tear(im, line, gap, drop):
    """Splits a drawing along a line (fractions of its size) with an inked edge, the halves `gap` apart and tilted."""
    S = 4
    big = im.resize((im.width * S, im.height * S), Image.LANCZOS)
    pts = [(x * big.width, y * big.height) for x, y in line]
    halves = []
    for side in (0, big.width):
        m = Image.new("L", big.size); ImageDraw.Draw(m).polygon([(side, 0)] + pts + [(side, big.height)], fill=255)
        h = big.copy(); ImageDraw.Draw(h).line(pts, fill=INK + (255,), width=2 * S, joint="curve")
        h.putalpha(ImageChops.multiply(big.getchannel("A"), m))
        halves.append(h)
    c = Image.new("RGBA", (big.width + 2 * gap * S, big.height + 2 * drop * S))
    for h, x, y, r in ((halves[0], 0, 2 * drop * S, -1.6), (halves[1], 2 * gap * S, drop * S, 2.2)):
        c.alpha_composite(h.rotate(r if gap else 0, Image.BICUBIC), (x, y))
    return c.resize((c.width // S, c.height // S), Image.LANCZOS)


def crust():
    # Burnt rusks (Ref 20, the soap bars, baked brown), four in a pile 1.1 by 2.4. The crumbs are its cork chips.
    bar = trim(key(REF20, (912, 184, 1056, 400))).rotate(90, expand=True)
    bar = trim(bar)
    ppk = 190
    c = Image.new("RGBA", (round(1.16 * ppk), round(2.46 * ppk)))
    h = round(0.74 * ppk)
    for i, (dx, col) in enumerate(((0, (196, 128, 62)), (4, (170, 104, 50)), (-1, (186, 118, 56)), (3, (150, 88, 44)))):
        b = wash(bar, col, 1)
        b = b.transpose(Image.FLIP_LEFT_RIGHT) if i % 2 else b
        b = scorch(b.resize((round(1.1 * ppk), h), Image.LANCZOS), i)
        c.alpha_composite(b, (4 + max(0, dx), c.height - h - round(i * (c.height - h) / 3)))
    centred("crust", c, ppk, 0)
    for i, box in enumerate(((1948, 278, 2012, 360), (1926, 356, 1984, 398), (1984, 354, 2018, 380))):
        centred(f"crumb_{i}", trim(wash(key(REF20, box, holes=False), (200, 130, 64), 0.6)), 190)


def scorch(im, seed):
    """Burnt edges: the drawing darkens towards its rim."""
    al = im.getchannel("A")
    inner = al.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(13))
    k = np.asarray(inner).astype(float)[..., None] / 255
    a = np.asarray(im).astype(float)
    a[..., :3] *= 0.3 + 0.7 * np.clip(k * 1.25, 0, 1)
    return Image.fromarray(a.astype("uint8"), "RGBA")


def sponges():
    # Ten sponges in a row make the roof, 1.34 by 1.4 each, every other one mirrored (the Act III kit).
    b = trim(key(KIT3, (1020, 400, 1232, 526)))
    a = np.asarray(b).copy(); c = a[..., :3].astype(int)
    a[..., 3] = np.where((c[..., 2] > c[..., 0] - 6) & (c.sum(2) > 200), 0, a[..., 3])      # the puddle at its foot
    b = wash(solo(Image.fromarray(a)), (250, 200, 78), 0.55)
    save("sponge", b.resize((216, 216), Image.LANCZOS), -0.72, -0.02, 150)


def pegs():
    # A toothpick: the loaded bolt of the crossbow, without its speed lines.
    bolt = trim(Image.open(ORDER2 + "/fx/shot_bolt.png").convert("RGBA").crop((20, 0, 84, 32)))
    bolt = solo(bolt)
    centred("peg", fit(bolt, 150), 150 / 0.98)


def bubble():
    b = sheet("10_weapons_throwables__wpn_19_soap_bubble_shield", (300, 200, 520, 520))
    a = np.asarray(b).astype(float)
    a[..., :3] = a[..., :3] * 0.55 + np.array([191, 233, 238]) * 0.4
    b = Image.fromarray(a.astype("uint8"), "RGBA")
    centred("bubble", fit(b, 260), 260 / 2.3)
    centred("sud_shot", fit(b, 90), 90 / 0.46)
    pop = np.asarray(sheet("10_weapons_throwables__wpn_19_soap_bubble_shield", (860, 120, 1280, 640))).astype(float)
    pop[..., :3] = pop[..., :3] * 0.6 + np.array([191, 233, 238]) * 0.33
    centred("bubble_pop", fit(Image.fromarray(pop.astype("uint8"), "RGBA"), 330), 330 / 3.0)


def jars():
    for n in ("asleep", "awake"):
        im = trim(Image.open(ORDER2 + f"/pickup/toothpick_jar_{n}.png").convert("RGBA").crop((0, 0, 220, 206 if n == "asleep" else 197)))      # off its stool
        centred("jar_" + n, im, 220, 0)
    web = sheet("05_fx_pickups__fx_10_hush_grey_tendrils", (320, 200, 640, 560))
    a = np.asarray(web).copy(); lum = a[..., :3].mean(2)
    a[..., 3] = np.where(lum > 168, 0, np.where(lum > 140, a[..., 3] // 3, a[..., 3]))      # the sheet shows through its cells
    a[..., :3] = np.clip(np.array([250, 236, 212]) * (0.45 + lum[..., None] / 200), 0, [250, 236, 212])
    centred("jar_web", fit(trim(Image.fromarray(a)), 300), 300 / 1.9)
    centred("zzz", Image.open(ORDER2 + "/fx/zzz_bubbles.png").convert("RGBA"), 160)


# ---------- what hurts ----------
def foes():
    fork = wash(Image.open(WEB + "art/act1/fork_jab.webp").convert("RGBA"), (236, 190, 84), 0.62)
    ppk = fork.height / 1.5
    for n, h in (("fork_low", 0.25), ("fork_tell", 0.55), ("fork", 1.5)):       # how much of it is out of its pad
        save(n, fork.crop((0, 0, fork.width, round(h * ppk))), -fork.width / 2 / ppk, 0, ppk)
    f = "03_living_props__act3_dripping_brass_faucet_4f"
    drop = Image.open(TS + f + "_transparent.png").convert("RGBA").crop((190, 392, 290, 540))
    d = np.asarray(drop).copy(); c = d[..., :3].astype(int)
    d[..., 3] = np.where((c[..., 2] - c[..., 0] < 12) & (c.sum(2) > 190) & (np.arange(len(d))[:, None] > 108), 0, d[..., 3])      # the grey shadow under it
    drop = solo(Image.fromarray(d))
    centred("drop", drop, drop.height / 0.72)
    hang = drop.resize((round(drop.width * 0.5), round(drop.height * 0.42)), Image.LANCZOS)
    centred("drop_hang", hang, drop.height / 0.72)
    for i, box in enumerate(((60, 330, 290, 560), (960, 436, 1220, 560))):
        sp = sheet("14_clocks_props_fx_expanded__mfx_04_water_splash_plume", box)
        centred(f"splash_{i}", sp, sp.width / 2.1, -0.16)
    # The tap: still, and bent back before it lets go.
    for n, box in (("tap", (30, 150, 262, 560)), ("tap_strain", (630, 150, 910, 560))):
        t = np.asarray(Image.open(TS + f + "_transparent.png").convert("RGBA").crop(box)).copy(); c = t[..., :3].astype(int)
        sheetgrey = (np.abs(c - [200, 197, 192]).max(2) < 16) | ((c.max(2) - c.min(2) < 16) & (c.sum(2) > 330) & (np.arange(len(t))[:, None] > 380))
        t[..., 3] = np.where(sheetgrey | ((c[..., 2] > c[..., 0] + 4) & (n == "tap")), 0, t[..., 3])
        save(n, solo(Image.fromarray(t)), -0.5, 0, 200)


def jet():
    # The crest of a wave (the Act III boss sheet), cut clear of the boiler behind it, aqua instead of white.
    w = Image.open(TS + "11_bosses_part1__boss_act3_06_tidal_wave_sweep_transparent.png").convert("RGBA").crop((560, 250, 930, 540))
    m = Image.new("L", w.size); ImageDraw.Draw(m).polygon([(25, 200), (95, 192), (160, 150), (215, 92), (262, 40), (330, 0), (370, 0), (370, 290), (25, 290)], fill=255)
    w.putalpha(ImageChops.multiply(w.getchannel("A"), m.filter(ImageFilter.GaussianBlur(2))))
    a = np.asarray(w).astype(float)
    a[..., :3] = np.minimum(a[..., :3] * 1.08, [205, 236, 240])
    w = solo(Image.fromarray(a.astype("uint8"), "RGBA"))
    save("jet", fit(w, 420), -0.1, -0.05, 420 / 2.25)


def puffs():
    p = sheet("05_fx_pickups__fx_06_aqua_steam_puffs", (110, 280, 250, 540))
    centred("fling", fit(p, 150), 150 / 1.0)


# ---------- the Ladle ----------
COPPER = np.array([178, 102, 66])


def face(im, areas, grow=1.0, turn=0, lines=False):
    """Lifts only an inked face off another drawing: ink, whites and red, inside the given outlines."""
    a = np.asarray(im.convert("RGB")).astype(float)
    ink = np.clip((100 - a.max(2)) / 45, 0, 1)
    flat = ((a.min(2) > 104) & (a.max(2) - a.min(2) < 0.38 * a.max(2))) | ((a[..., 0] - a[..., 1] > 44) & (a[..., 1] - a[..., 2] < 42) & (a[..., 0] > 105))
    m = Image.new("L", im.size)
    for p in areas: ImageDraw.Draw(m).polygon(p, fill=255)
    inside = np.asarray(m.filter(ImageFilter.GaussianBlur(0.7))) / 255
    flat = np.asarray(Image.fromarray((flat * 255).astype("uint8")).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))) > 128      # no pinholes
    flat &= a.max(2) > 100
    al = (ink if lines else np.maximum(ink, flat)) * inside
    a = np.where((flat & (not lines))[..., None], a, np.array(INK) + 0.0)
    out = Image.fromarray(np.dstack([a, al * 255]).astype("uint8"), "RGBA")
    return trim(fit(out, round(out.width * grow)).rotate(turn, Image.BICUBIC, expand=True))


def bowl():
    """The copper pot of the Act I kit without chains, ears and candles, its foot drawn in to a ladle's round."""
    p = key(KIT1, (950, 470, 1250, 650))
    a = np.asarray(p).copy()
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    a[(yy < 46) & (((xx - 152) / 117) ** 2 + ((yy - 46) / 33) ** 2 > 1)] = 0
    p = Image.fromarray(a)
    c = Image.new("RGBA", p.size)
    c.alpha_composite(p.crop((36, 0, 268, 62)), (36, 0))
    for y in range(56, 174):                                         # the plain middle of its side, row by row
        t = (y - 56) / 118
        half = 112 * (1 - 0.62 * t ** 2.6)
        rim = 56 + 14 * max(0, 1 - ((y - 56) / 14))
        row = p.crop((60, y, 244, y + 1)).resize((round(2 * half), 1), Image.BICUBIC)
        c.alpha_composite(row, (round(152 - half), y))
    low = c.getchannel("A").point(lambda v: 255 if v > 128 else 0)
    line = Image.new("RGBA", c.size, INK + (255,)); line.putalpha(low.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(0.6)))
    line.alpha_composite(c)
    front = Image.fromarray(np.where(yy >= 62, 255, 0).astype("uint8"))      # the rim is the pot's own
    out = c.copy(); out.paste(line, (0, 0), front)
    rim = p.crop((36, 40, 268, 84)); ra = np.asarray(rim).copy()
    ry, rx = np.mgrid[0:44, 0:232]
    edge = 24 * np.sqrt(np.clip(1 - ((rx - 116) / 117) ** 2, 0, 1)) + 4
    ra[(ry > edge + 12) | (ry < edge - 4)] = 0
    out.alpha_composite(Image.fromarray(ra), (36, 40))
    return out


def ladle(pipe):
    G = 1.75                                                         # the pot's drawing is 89 pixels to the KL
    b = bowl()
    b = b.resize((round(b.width * G), round(b.height * G)), Image.LANCZOS)
    cx = 152 * G
    # Suds heaped in it: the aqua puffs of the effects sheet, behind the front rim.
    heap = Image.new("RGBA", b.size)
    puff = fit(sheet("05_fx_pickups__fx_06_aqua_steam_puffs", (110, 280, 250, 540)), 74 * G)
    for i, (x, y, k) in enumerate(((66, 36, 0.8), (238, 36, 0.8), (104, 26, 0.95), (200, 26, 0.95), (152, 20, 1.1), (84, 52, 0.8), (220, 52, 0.8), (128, 50, 1), (178, 52, 1), (152, 66, 0.9), (106, 66, 0.8), (200, 66, 0.8), (128, 78, 0.8), (176, 78, 0.8), (76, 64, 0.7), (230, 64, 0.7))):
        p = fit(puff, puff.width * k).crop((0, 0, round(puff.width * k), round(puff.width * k * 0.78)))
        if i % 2: p = p.transpose(Image.FLIP_LEFT_RIGHT)
        heap.alpha_composite(p, (round(x * G - p.width / 2), max(0, round(y * G - p.height / 2))))
    yy, xx = np.mgrid[0:b.height, 0:b.width]
    u = np.clip(1 - ((xx - cx) / (110 * G)) ** 2, 0, 1)
    front = yy > 44 * G + 33 * G * np.sqrt(u)
    ha = np.asarray(heap).copy(); ha[front | (u <= 0)] = 0
    body = b.copy(); body.alpha_composite(Image.fromarray(ha))
    boss = Image.open(REF27)
    grin = Image.open(TS + "13_enemies_expanded__enm_act3_01_sponge_slime_transparent.png").convert("RGBA").crop((100, 240, 290, 420))
    doze = Image.open(ORDER2 + "/pickup/toothpick_jar_asleep.png").convert("RGB").crop((84, 148, 138, 176)).resize((432, 224), Image.LANCZOS)
    faces = {
        "slump": face(doze, [[(0, 0), (432, 0), (432, 224), (0, 224)]], 0.55, lines=True),
        "fight": face(boss.crop((262, 985, 395, 1110)), [[(2, 66), (55, 62), (60, 45), (78, 12), (100, 10), (105, 60), (98, 92), (66, 110), (20, 114), (2, 80)]], 1.6, -17),
        "turned": face(boss.crop((880, 985, 1035, 1200)), [[(5, 71), (48, 69), (60, 14), (83, 9), (107, 48), (105, 100), (71, 100), (60, 119), (12, 119)],
                       [(26, 160), (34, 130), (71, 115), (98, 124), (94, 160), (62, 192), (34, 192)]], 1.12, -14),
        "dazed": face(boss.crop((1530, 1060, 1660, 1200)), [[(14, 45), (24, 16), (50, 30), (60, 6), (98, 8), (100, 52), (70, 60), (66, 84), (28, 84)],
                      [(72, 82), (78, 64), (110, 56), (113, 64), (102, 72), (98, 86), (90, 100), (82, 118), (66, 126), (56, 116), (58, 100)]], 1.5, -24),
        "freed": face(grin, [[(52, 46), (70, 40), (92, 50), (94, 88), (54, 88)], [(104, 46), (118, 40), (136, 46), (136, 84), (104, 86)],
                      [(33, 90), (46, 94), (80, 112), (126, 104), (128, 114), (108, 124), (98, 152), (76, 156), (54, 144), (42, 112)]], 1.55),
    }
    for n, f in faces.items():
        im = body.copy()
        if f.height > 84 * G: f = fit(f, h=round(84 * G))
        im.alpha_composite(f, (round(cx - f.width / 2), round(max(85 * G, 126 * G - f.height / 2))))
        centred("ladle_" + n, trim(im), 89 * G * 0.98)
    # Its handle: the copper pipe of Ref 22, as long as the swing needs, hung from the top of it.
    ppk = 150
    seg = part(pipe, 70, 308)
    rod = Image.new("RGBA", (seg.width * 2, seg.height))
    rod.paste(seg, (0, 0)); rod.paste(seg.transpose(Image.FLIP_LEFT_RIGHT), (seg.width, 0))
    rod = rod.resize((round(rod.width * 0.9), round(0.34 * ppk)), Image.LANCZOS).transpose(Image.ROTATE_90)
    long = Image.new("RGBA", (rod.width, round(7.6 * ppk)))
    for y in range(0, long.height, rod.height): long.paste(rod, (0, y))
    centred("ladle_handle", long, ppk)
    # Far off on the way up: the same Ladle, dark and soft behind everything.
    bowl_far = Image.open(f"{OUT}/sink/ladle_fight.png"); w = 440
    far = Image.new("RGBA", (w, long.height + bowl_far.height))
    far.alpha_composite(long, (w // 2 - long.width // 2, 0)); far.alpha_composite(bowl_far, (w // 2 - bowl_far.width // 2, long.height - 60))
    a = np.asarray(far).astype(float)
    a[..., :3] = a[..., :3] * 0.16 + np.array([26, 34, 52])
    far = Image.fromarray(a.astype("uint8"), "RGBA").filter(ImageFilter.GaussianBlur(2.5))
    far = fit(trim(far), 260)
    save("ladle_far", far, -1.9, -far.height * 3.8 / far.width, far.width / 3.8)       # hangs from 0


# ---------- the grey suds, the chalk, the glass ----------
def grain(w, h, x=300, y=300):
    """Paper grain off the painted texture sheet, about 1."""
    g = np.asarray(Image.open(REPO + "/Art/Reference/14-texture-painted-paper.png").convert("L").crop((x, y, x + 400, y + 400)).resize((w, h), Image.BICUBIC)).astype(float)
    return (g / np.asarray(Image.fromarray(g.astype("uint8")).filter(ImageFilter.GaussianBlur(20))).clip(1))[..., None]


def suds():
    # The Hush as suds: the bubble heap of the Act III kit, overlapped into a strip 4 wide that repeats, in the Hush's grey.
    heap = solo(key(KIT3, (344, 520, 588, 640), holes=False))
    a = np.asarray(heap).copy()
    heap = Image.fromarray(a).crop((0, 0, heap.width, round(heap.height * 0.62)))
    ppk = 150; W = 4 * ppk
    top = Image.new("RGBA", (W, 190))
    for i, (x, y, w) in enumerate(((0, 34, 250), (150, 20, 290), (330, 40, 250), (470, 26, 270), (60, 84, 280), (230, 78, 300), (410, 86, 280), (560, 80, 260))):
        h = fit(heap, w)
        if i % 2: h = h.transpose(Image.FLIP_LEFT_RIGHT)
        for dx in (-W, 0, W):
            c = Image.new("RGBA", top.size); c.paste(h, (x + dx - w // 4, y)); top.alpha_composite(c)
    def hush(im, lo, hi):
        a = np.asarray(im).astype(float); l = a[..., :3].mean(2, keepdims=True) / 255
        a[..., :3] = np.array(lo) * (1 - l) + np.array(hi) * l
        return Image.fromarray(np.clip(a, 0, 255).astype("uint8"), "RGBA")
    body = suds_body(W, 600)
    base = Image.new("RGBA", top.size); base.paste(body.crop((0, 0, W, 90)), (0, 100))
    m = np.ones((190, 1)) * 255; m[:100] = 0; m[100:130, 0] = np.linspace(0, 255, 30)
    base.putalpha(Image.fromarray(np.broadcast_to(m, (190, W)).astype("uint8")))
    base.alpha_composite(hush(top, (40, 44, 58), (186, 192, 204)))
    save("suds_top", base, 0, -0.9, ppk)
    save("suds_body", body, 0, -600 / ppk, ppk)


def suds_body(W, H):
    sw = sheet("05_fx_pickups__fx_10_hush_grey_tendrils", (640, 200, 960, 560))
    y = np.linspace(0, 1, H)[:, None, None]
    a = (np.array([122, 130, 145]) * (1 - y) + np.array([84, 91, 108]) * y) * np.clip(grain(W, H), 0.9, 1.1)
    a = np.broadcast_to(a, (H, W, 3))
    im = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).convert("RGBA")
    for x, yy, w, f in ((20, 20, 260, 0), (300, 90, 280, 1), (90, 280, 300, 1), (370, 340, 240, 0)):
        t = fit(sw, w); t = t.transpose(Image.FLIP_LEFT_RIGHT) if f else t
        t.putalpha(t.getchannel("A").point(lambda v: v * 2 // 5))
        for dx in (-W, 0):
            c = Image.new("RGBA", im.size); c.paste(t, (x + dx if dx else x, yy)); im.alpha_composite(c)
    return im


def chalk():
    # The two arrows of the Swap button, rubbed on in chalk.
    b = Image.open(WEB + "art/btn_swap.png").convert("RGBA")
    a = np.asarray(b).astype(float); yy, xx = np.mgrid[0:b.height, 0:b.width]
    near = ((xx - b.width / 2) ** 2 + (yy - b.height / 2) ** 2) ** 0.5 < b.width * 0.34
    k = (near & (a[..., 2] > 130)).astype(float)
    m = np.asarray(Image.fromarray((k * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(0.8))).astype(float)
    g = grain(b.width, b.height)[..., 0]
    m *= np.clip((g - 0.93) * 9, 0.35, 0.95)
    smudge = np.clip(1 - (((xx - b.width / 2) ** 2 + (yy - b.height / 2) ** 2) ** 0.5 / (b.width * 0.46)), 0, 1) ** 0.6 * 120
    out = Image.fromarray(np.dstack([np.full_like(m, 30), np.full_like(m, 38), np.full_like(m, 58), smudge]).astype("uint8"), "RGBA")
    out.alpha_composite(Image.fromarray(np.dstack([np.full_like(m, 244), np.full_like(m, 236), np.full_like(m, 218), m]).astype("uint8"), "RGBA"))
    centred("chalk", out, b.width / 2.2)


def glass():
    # Inside the glass: the tumbler as soft light only, no line (it cannot be touched). 14 by 9.
    w, h, ppk = 560, 360, 40
    yy, xx = np.mgrid[0:h, 0:w] / np.array([h, w])[:, None, None]
    edge = np.minimum(xx, 1 - xx)
    al = 20 + 70 * np.exp(-((edge - 0.012) / 0.009) ** 2) + 40 * np.exp(-((edge - 0.05) / 0.014) ** 2) + 46 * np.exp(-((xx - 0.13 - 0.02 * yy) / 0.02) ** 2) * np.clip((0.75 - yy) * 4, 0, 1)
    al += 60 * np.exp(-((1 - yy - 0.03) / 0.025) ** 2) + 30 * np.exp(-((yy - 0.01) / 0.012) ** 2)
    al *= np.clip(grain(w, h)[..., 0], 0.85, 1.15)
    im = np.dstack([np.full((h, w), 150), np.full((h, w), 205), np.full((h, w), 212), np.clip(al, 0, 150)])
    save("glass", Image.fromarray(im.astype("uint8"), "RGBA").filter(ImageFilter.GaussianBlur(1)), 0, -1, ppk)


# ---------- behind it all ----------
def backdrop():
    """A painted wall four pictures wide that repeats, and four high: the dark counter, two rows of wet tiles, the window."""
    L = PACK + "/07_pinocchio_levels_part1/"
    C, R, TW, TH = 4, 4, 820, 600
    ov = 130
    def plate(path, box, bright=0.85, sat=0.85):
        im = Image.open(path).convert("RGB").crop(box)
        im = im.resize((TW + 2 * ov, TH + 2 * ov), Image.LANCZOS)
        a = np.asarray(grade(im, bright, sat, 0.85)).astype(float)
        a = a * 0.9 + np.array([20, 34, 48]) * 0.14
        l = a.max(2, keepdims=True)
        return a * np.minimum(1, (118 + (l - 118).clip(0) * 0.35) / l.clip(1))         # only lamps stay bright
    bath, boil, wheel = L + "p_act3_03_bath_alcove.png", L + "p_act3_02_boiler_hearth.png", L + "p_act3_04_waterwheel_pump.png"
    hall = PACK + "/04_level_art/act3_01_backdrop.png"
    count, clock, pantry = L + "p_act1_05_midground_counter.png", L + "p_act1_04_clock_nook.png", L + "p_act1_03_pantry_shelves.png"
    win = WEB + "art/bg_window.png"
    W, H = Image.open(win).size
    rows = [
        [(count, (60, 40, 860, 690)), (bath, (330, 60, 1180, 690)), (count, (420, 40, 1240, 690)), (wheel, (420, 60, 1230, 690))],
        [(bath, (470, 40, 1060, 330)), (hall, (0, 0, 560, 430)), (boil, (40, 30, 500, 400)), (hall, (720, 0, 1280, 430))],
        [(hall, (700, 20, 1260, 450)), (bath, (480, 50, 1050, 350)), (hall, (20, 0, 580, 430)), (boil, (820, 40, 1250, 380))],
        [(win, (0, 0, W, H)), (pantry, (100, 40, 900, 640)), (win, (0, 0, W, H)), (clock, (300, 40, 1160, 690))],
    ]
    acc = np.zeros((R * TH, C * TW, 3)); wt = np.zeros((R * TH, C * TW, 1))
    ramp = lambda n: np.clip(np.minimum(np.arange(n) + 0.5, n - np.arange(n) - 0.5) / (2 * ov), 0, 1) ** 1.5
    w = (ramp(TH + 2 * ov)[:, None] * ramp(TW + 2 * ov)[None])[..., None] + 1e-6
    for j, row in enumerate(rows):
        for i, (path, box) in enumerate(row):
            p = plate(path, box, 0.95 if path == win else 0.88)
            y0 = (R - 1 - j) * TH - ov
            ys = np.arange(y0, y0 + len(p)); ok = (ys >= 0) & (ys < R * TH)
            xs = np.arange(i * TW - ov, i * TW + TW + ov) % (C * TW)
            k = w.copy()
            if j == 0: k[len(p) // 2:] = ramp(TW + 2 * ov)[None, :, None] + 1e-6         # nothing to blend with below or above
            if j == R - 1: k[:len(p) // 2] = ramp(TW + 2 * ov)[None, :, None] + 1e-6
            acc[np.ix_(ys[ok], xs)] += (p * k)[ok]; wt[np.ix_(ys[ok], xs)] += k[ok]
    im = Image.fromarray(np.clip(acc / wt, 0, 255).astype("uint8"))
    im.resize((im.width // 3, im.height // 3)).save(OUT + "/backdrop.png")
    for j in range(R):
        for i in range(C):
            n = f"sinkwall_{j}_{i}"
            im.crop((i * TW, (R - 1 - j) * TH, (i + 1) * TW, (R - j) * TH)).save(f"{OUT}/sink/{n}.jpg", quality=86)
            art["sink"][n] = {"file": n + ".jpg", "x0": i * 8, "x1": i * 8 + 8, "y0": round(j * 5.854, 4), "y1": round((j + 1) * 5.854, 4)}


# ---------- the crossbow, for every level that has it ----------
def crossbow():
    for n, f in (("crossbow", "body"), ("crossbow_draw", "action_a"), ("crossbow_loose", "action_b")):
        im = Image.open(ORDER2 + f"/gun/crossbow_{f}.png").convert("RGBA")
        k = 342 / 1.5                                                # the grip (118, 85) on 0, 0
        save("held_" + n, im, -118 / k, -(im.height - 85) / k, k, "crossbow")
    bolt = Image.open(ORDER2 + "/fx/shot_bolt.png").convert("RGBA")
    centred("bolt", bolt, 84 / 0.85, pack="crossbow")
    centred("splinter", fit(bolt, 168), 168 / 1.35, pack="crossbow")
    shutil.copy(WEB + "sfx/flick-shot.mp3", f"{OUT}/crossbow/audio/crossbow-shot.mp3")


def sounds():
    """Level 2's own sounds have no recording yet: each is the nearest finished one under its name (as in the browser)."""
    for n, f in {"peg-lodge": "pounce-land", "jet-sweep": "hush-wave-loop", "splash-bounce": "pounce-land", "bubble-lift": "cup-ring", "tile-crack": "scissor-crunch",
                 "ladle-bell": "old-tock-chime", "suds-fling": "throw", "tap-open": "boss-telegraph"}.items():
        shutil.copy(f"{WEB}sfx/{f}.mp3", f"{OUT}/sink/audio/{n}.mp3")


slab, pipe = rails()
crack(slab); crust(); sponges(); pegs(); bubble(); jars(); foes(); jet(); puffs(); ladle(pipe); suds(); chalk(); glass(); backdrop(); crossbow(); sounds()
for d in art:
    json.dump(art[d], open(f"{OUT}/{d}/art.json", "w"))
