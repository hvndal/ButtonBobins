"""World surfaces for Level 1, cut and composed from existing art only. Run: python3 -I build.py
Every random choice is fixed (no randomness at all). Reads REPO and PACK, writes only OUT."""
import json, os, subprocess
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops

REPO = "/home/user/ButtonBobins"
ART = "/tmp/claude-0/s/310881475680/scratchpad/artfix"
PACK = "/tmp/claude-0/s/310881475680/scratchpad/pack/Art/Pack"
OUT = ART + "/staging/group0"
REF21 = REPO + "/Art/Reference/21-platform-kit-acts-i-ii.png"
REF22 = REPO + "/Art/Reference/22-platform-kit-acts-iii-v.png"
WIN = REPO + "/web-playtest/assets/art/bg_window.png"
P = {n: PACK + "/07_pinocchio_levels_part1/" + f for n, f in {
    "hearth": "p_act1_02_workshop_hearth.png", "pantry": "p_act1_03_pantry_shelves.png",
    "clock": "p_act1_04_clock_nook.png", "counter": "p_act1_05_midground_counter.png",
    "hang": "p_act1_07_hanging_ceiling.png"}.items()}
os.makedirs(OUT + "/wall", exist_ok=True)
os.makedirs(OUT + "/drawer", exist_ok=True)
INK = (27, 20, 16, 255)
man = []


def add(name, img, source, ppk, anchor, plug, **extra):
    """Save one piece and record it. size_kl = pixels / ppk."""
    img.save(OUT + "/" + name)
    man.append(dict(name=name, px=list(img.size), px_per_kl=round(ppk, 2),
                    size_kl=[round(img.width / ppk, 4), round(img.height / ppk, 4)],
                    source=source, anchor=anchor, plug=plug, **extra))


def load(path):
    return Image.open(path).convert("RGB")


def key(im, tol=24):
    """Transparent where the flat grey sheet background is connected to the crop border."""
    r, g, b = im.convert("RGB").split()
    bg = (200, 200, 200)
    d = None
    for ch, v in zip((r, g, b), bg):
        x = ch.point(lambda p, v=v: abs(p - v))
        d = x if d is None else ImageChops.lighter(d, x)
    m = d.point(lambda p: 255 if p < tol else 0)
    pad = Image.new("L", (im.width + 2, im.height + 2), 255)
    pad.paste(m, (1, 1))
    ImageDraw.floodfill(pad, (0, 0), 128)
    al = pad.crop((1, 1, im.width + 1, im.height + 1)).point(lambda p: 0 if p == 128 else 255)
    al = al.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.5))
    out = im.convert("RGBA")
    out.putalpha(al)
    return out


def ref(path, box, on_ink=False):
    k = key(load(path).crop(box))
    if not on_ink:
        return k
    base = Image.new("RGBA", k.size, INK)
    base.alpha_composite(k)
    return base


def size(im, w, h):
    return im.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS)


def grade(im, bright=0.78, tint=(34, 62, 78), mix=0.28, blur=1.0, sat=0.62, con=0.72):
    alpha = im.getchannel("A") if im.mode == "RGBA" else None
    o = im.convert("RGB")
    o = ImageEnhance.Color(o).enhance(sat)
    o = ImageEnhance.Contrast(o).enhance(con)
    o = ImageEnhance.Brightness(o).enhance(bright)
    o = Image.blend(o, Image.new("RGB", o.size, tint), mix)
    if blur:
        o = o.filter(ImageFilter.GaussianBlur(blur))
    if alpha is not None:
        o = o.convert("RGBA")
        o.putalpha(alpha)
    return o


def ramp(w, h, horizontal=True):
    n = w if horizontal else h
    g = Image.new("L", (n, 1) if horizontal else (1, n))
    g.putdata([round(255 * (i + 0.5) / n) for i in range(n)])
    return g.resize((w, h))


def hjoin(parts, fade):
    """Butt parts left to right with a linear cross-fade of `fade` px."""
    w = sum(p.width for p in parts) - fade * (len(parts) - 1)
    out = Image.new("RGB", (w, parts[0].height))
    x = 0
    for i, p in enumerate(parts):
        mask = Image.new("L", p.size, 255)
        if i:
            mask.paste(ramp(fade, p.height), (0, 0))
        out.paste(p, (x, 0), mask)
        x += p.width - fade
    return out


def loop(im, fade):
    """Make a horizontally seamless tile: the last `fade` px are cross-faded into the first."""
    w = im.width - fade
    out = im.crop((0, 0, w, im.height))
    tail = im.crop((w, 0, im.width, im.height))
    out.paste(tail, (0, 0), ImageChops.invert(ramp(fade, im.height)))
    return out


def paint_over(base, im, x, y):
    base.alpha_composite(im, (round(x), round(y))) if base.mode == "RGBA" else base.paste(im, (round(x), round(y)), im)


# ------------------------------------------------------------------ wall ------------------------------------------------------------------
PPK_W = 123.06                     # the plates are 720 px for the 5.836 KL wall: this is their native density
TW, TH = 660, 718                  # one wall tile = 5.3636 x 5.836 KL, as art.json wall_N
FLOOR_Y = TH - round(0.87916 * PPK_W)
clock_src = load(P["clock"])


def planks(seed_x, w):
    """A full-height vertical-plank patch cut from the clock nook (no object in x 735..1060, y 0..320)."""
    c = clock_src.crop((seed_x, 0, seed_x + w, 320))
    out = Image.new("RGB", (w, TH))
    y, i = 0, 0
    while y < TH:
        m = Image.new("L", c.size, 255)
        if i:
            m.paste(ramp(w, 90, False), (0, 0))
        out.paste(c, (0, y), m)
        y += 230
        i += 1
    return out


plaster = size(clock_src.crop((206, 0, 392, 720)), 186, TH)
POST = clock_src.crop((129, 0, 181, 720)).resize((70, TH), Image.LANCZOS)


def post(w=70):
    p = size(POST, w, TH).convert("RGBA")
    a = Image.new("L", p.size, 255)
    a.paste(ramp(5, TH), (0, 0))
    a.paste(ImageChops.invert(ramp(5, TH)), (w - 5, 0))
    p.putalpha(a)
    return p


def quiet(w, variant):
    a = planks(735, 320)
    b = planks(790, 250)
    c = planks(745, 210)
    order = [[a, plaster, b, c, a], [c, b, a, plaster, b], [b, a, c, b, a], [plaster, c, a, b, c]][variant % 4]
    strip = hjoin(order, 36)
    return strip.crop((0, 0, w, TH))


def plate(name, bright):
    im = load(P[name]).crop((12, 7, 1268, 713))        # drop the soft watercolour border of the plate
    return grade(size(im, 1280, TH), bright=bright)


def window():
    im = size(load(WIN), TW, TH)
    return ImageEnhance.Brightness(im).enhance(0.88)


# One cycle = 16 tiles. (kind, width px)
cycle = [("window", 660), ("q0", 900), ("pantry", 1280), ("q1", 900), ("clock", 1280), ("q2", 900),
         ("window", 660), ("q3", 900), ("hearth", 1280), ("q1", 900), ("q2", 900)]
assert sum(w for _, w in cycle) == 16 * TW
strip = Image.new("RGB", (16 * TW, TH))
joins, x = [], 0
for kind, w in cycle:
    if kind == "window":
        seg = window()
    elif kind[0] == "q":
        seg = grade(quiet(w, int(kind[1])), bright=1.05)
    else:
        seg = plate(kind, 0.72 if kind != "pantry" else 0.78)
    strip.paste(seg, (x, 0))
    joins.append(x)
    x += w
graded_post = grade(post(), bright=0.78, blur=0.6)
for j in joins:
    for xx in (j - 35, j - 35 + strip.width):
        shade = Image.new("RGBA", (150, TH), (6, 12, 22, 0))
        s = Image.new("L", (150, TH), 0)
        ImageDraw.Draw(s).rectangle((28, 0, 96, TH), fill=110)
        shade.putalpha(s.filter(ImageFilter.GaussianBlur(11)))
        if -150 < xx - 27 < strip.width:
            strip.paste(shade, (xx - 27, 0), shade)
        if -96 < xx < strip.width:
            strip.paste(graded_post, (xx, 0), graded_post)


def vignette(img):
    a = Image.new("L", (1, TH))
    a.putdata([int(115 * min(1, max(0, (y - (FLOOR_Y - 158)) / 158))) for y in range(TH)])
    dark = Image.new("RGB", img.size, (6, 12, 22))
    img.paste(dark, (0, 0), a.resize(img.size))
    return img


strip = vignette(strip)
strip.save(ART + "/work/g0/wall_cycle.png")
for i in range(16):
    add("wall/wall_%02d.png" % i, strip.crop((i * TW, 0, (i + 1) * TW, TH)),
        "PACK p_act1_02/03/04 plates + web-playtest/assets/art/bg_window.png", PPK_W,
        "x = tile left edge; y0=-0.87916 KL, y1=4.9572 KL (same box as art.json wall_N)",
        "baked/wall_N.png for N in 0..54 = wall/wall_(N%16); set art.json wall_N.file")

# -------------------------------------------------------------- drawer back ---------------------------------------------------------------
DW = round(56 * PPK_W)             # world x -6 .. 50


def wx(x):
    return (x + 6) * PPK_W


def warm(im, bright, blur=0.9):
    return grade(im, bright=bright, tint=(62, 40, 28), mix=0.30, blur=blur, sat=0.75, con=0.78)


one = hjoin([planks(735, 320), planks(790, 250), planks(745, 310), planks(760, 200)], 30)
back = Image.new("RGB", (DW, TH))
xx = 0
while xx < DW:
    back.paste(one, (xx, 0))
    xx += one.width
back = warm(back, 1.15).convert("RGBA")
beam = load(P["counter"]).crop((0, 432, 1280, 600))
beam_loop = loop(beam, 140)


def beam_run(w, h):
    t = size(beam_loop, beam_loop.width * h / beam_loop.height, h)
    o = Image.new("RGB", (w, h))
    x = 0
    while x < w:
        o.paste(t, (x, 0))
        x += t.width
    return o


def soft_shadow(canvas, box, alpha=150, blur=12):
    s = Image.new("L", canvas.size, 0)
    ImageDraw.Draw(s).rectangle(box, fill=alpha)
    lay = Image.new("RGBA", canvas.size, (10, 8, 12, 0))
    lay.putalpha(s.filter(ImageFilter.GaussianBlur(blur)))
    canvas.alpha_composite(lay)


# above the drawer rim the kitchen is dim
rim_y = round(TH - (3.6 + 0.87916) * PPK_W)
top_dim = grade(back.crop((0, 0, DW, rim_y)), bright=0.55, tint=(20, 36, 52), mix=0.45, blur=1.6)
back.paste(top_dim, (0, 0))

# painted cutlery lying in the compartments (dressing only: graded into the wood)
hg = load(P["hang"])
hr, hgc, hb = hg.split()
green = ImageChops.subtract(hgc, ImageChops.lighter(hr, hb)).point(lambda p: 0 if p > 45 else 255)
hang = hg.convert("RGBA")
hang.putalpha(green.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6)))
col = hang.crop((900, 262, 1262, 540)).getchannel("A")
cols = [any(col.getpixel((x, y)) > 60 for y in range(40, col.height, 2)) for x in range(col.width)]
runs, start = [], None
for i, v in enumerate(cols + [False]):
    if v and start is None:
        start = i
    if not v and start is not None:
        if i - start > 18:
            runs.append((start, i))
        start = None
spoons = []
for a, b in runs:
    sp = hang.crop((900 + a, 262, 900 + b, 540))
    sp = sp.crop(sp.getbbox())
    if sp.width < sp.height * 0.3 and sp.getchannel("A").crop((0, sp.height * 3 // 4, sp.width, sp.height)).histogram()[255] > 300:
        al = sp.getchannel("A")
        wid = [al.crop((0, y, sp.width, y + 1)).point(lambda v: 255 if v > 128 else 0).histogram()[255] for y in range(sp.height)]
        handle = sorted(wid[int(sp.height * 0.2):int(sp.height * 0.45)])[len(wid) // 10]
        y0 = 0
        while y0 < sp.height // 4 and wid[y0] > handle * 1.5:
            y0 += 1
        sp = sp.crop((0, y0 + 3, sp.width, sp.height))
        spoons.append(sp.crop(sp.getbbox()))
CUTLERY = [("spoon", -2.2, 3), ("spoon", 0, 3), ("spoon", 2.2, 3), ("fork", 7.2, 3), ("fork", 9.4, 3), ("fork", 11.6, 3),
           ("spoon", 16.7, 2.5), ("spoon", 18.9, 2.5), ("spoon", 21.1, 2.5), ("fork", 41.8, 3), ("fork", 44, 3)]   # level1.js:2023
for i, (kind, x, h) in enumerate(CUTLERY):
    s = spoons[i % len(spoons)]
    hh = round((1.15 if h >= 3 else 0.95) * PPK_W)
    s = size(s, s.width * hh / s.height, hh)
    s = grade(s, bright=0.95, tint=(62, 40, 28), mix=0.25, blur=0.8, sat=0.6, con=0.8)
    px, py = round(wx(x) - s.width / 2), FLOOR_Y - 62 - hh - 8
    sh = Image.new("RGBA", s.size, (10, 8, 10, 0))
    sh.putalpha(s.getchannel("A").point(lambda v: v * 150 // 255))
    big = Image.new("RGBA", (s.width + 40, s.height + 40), (0, 0, 0, 0))
    big.paste(sh, (28, 26))
    back.alpha_composite(big.filter(ImageFilter.GaussianBlur(6)), (px - 20, py - 20))
    back.alpha_composite(s, (px, py))

rail_h = round(0.5 * PPK_W)
soft_shadow(back, (0, FLOOR_Y - rail_h - 14, DW, FLOOR_Y - rail_h), 110, 9)
back.paste(warm(beam_run(DW, rail_h), 0.72, 0.6), (0, FLOOR_Y - rail_h))
back.paste(warm(beam_run(DW, TH - FLOOR_Y), 0.45, 0.8), (0, FLOOR_Y))
rim_h = round(0.25 * PPK_W)
soft_shadow(back, (0, rim_y, DW, rim_y + 24), 150, 12)
back.paste(warm(beam_run(DW, rim_h), 0.9, 0.5), (0, rim_y - rim_h))
for d in (5, 14, 24, 40):                                                   # level1.js:2022 DIVIDERS
    w = round(0.5 * PPK_W)
    px = round(wx(d) - w / 2)
    soft_shadow(back, (px + 14, rim_y, px + w + 22, FLOOR_Y), 130, 11)
    div = warm(size(POST, w, FLOOR_Y - rim_y + rim_h), 0.95, 0.5)
    back.paste(div, (px, rim_y - rim_h))
# end of the drawer at x 46 .. 47.4; past it the file is clear so the half-speed wall shows through
ex, ew = round(wx(46)), round(1.4 * PPK_W)
end = Image.new("RGB", (ew, TH))
for i in range(0, ew, 60):
    end.paste(size(POST, 70, TH), (i, 0))
back.paste(warm(end, 0.9, 0.4), (ex, 0))
back.paste((0, 0, 0, 0), (ex + ew, 0, DW, TH))
soft_shadow(back, (ex + ew - 4, 0, ex + ew + 22, TH), 150, 10)
back.save(ART + "/work/g0/drawer_all.png")
for i in range(7):
    a, b = round(i * 8 * PPK_W), round((i + 1) * 8 * PPK_W)
    add("drawer/drawer_%d.png" % i, back.crop((a, 0, b, TH)),
        "PACK p_act1_04 planks and post, p_act1_05 beam, p_act1_07 spoons", PPK_W,
        "x0=%d x1=%d y0=-0.87916 y1=4.9572 KL (world locked)" % (-6 + 8 * i, 2 + 8 * i),
        "drop-in for baked/drawer_%d.png" % i, art_json=dict(x0=-6 + 8 * i, x1=2 + 8 * i, y0=-0.87916, y1=4.9572))

# --------------------------------------------------------------- floor ---------------------------------------------------------------------
PPK_F = 178.0


def counter(top_box, drawer_box, on_ink=True):
    w = drawer_box[1] - drawer_box[0]
    t = ref(REF21, (top_box[0], 530, top_box[1], 590), on_ink)
    if top_box == (321, 1315):       # shear 1 px so both ends sit level, then even the two ends' tone
        a, b = top_box
        src = load(REF21).transform((b - a, 60), Image.QUAD, (a, 530, a, 590, b, 589, b, 529), Image.BICUBIC)
        face = lambda x: sum(src.crop((x, 14, x + 24, 44)).convert("L").getdata()) / 720
        ga, gb = face(0), face(src.width - 24)
        gain = Image.new("L", (src.width, 1))
        gain.putdata([round(255 * min(1, (ga + gb) / 2 / (ga + (gb - ga) * i / src.width))) for i in range(src.width)])
        src = ImageChops.multiply(src, Image.merge("RGB", [gain.resize(src.size)] * 3))
        t = key(src)
        if on_ink:
            base = Image.new("RGBA", t.size, INK)
            base.alpha_composite(t)
            t = base
    t = size(t, w, 60)
    d = ref(REF21, (drawer_box[0], 590, drawer_box[1], 692), on_ink)
    o = Image.new("RGBA", (w, 178), INK if on_ink else (0, 0, 0, 0))
    o.alpha_composite(t, (0, 0))
    o.alpha_composite(d, (0, 60))
    if on_ink:
        o.paste(d.crop((0, 88, w, 96)).resize((w, 18), Image.LANCZOS), (0, 160))
    return o


mid = counter((321, 1315), (289, 1289))        # top row cut mid-tile (joints are slanted)
strip_f = Image.new("RGBA", (1010, 178))
strip_f.paste(mid, (5, 0))
strip_f.paste(mid.crop((995, 0, 1000, 178)), (0, 0))
strip_f.paste(mid.crop((0, 0, 5, 178)), (1005, 0))
add("counter_strip.png", strip_f, "REF21 counter: tile row y530..590 x321..1315, drawers y590..692 x289..1289", PPK_F,
    "image top = walking surface y1; 5 px wrap padding each side (the engine skips them)",
    "drop-in for art/counter_strip.png (Swift drawFloor draws it 1 KL high, period 1000/178 = 5.618 KL)")


def cap(top_box, drawer_box, left):
    o = counter(top_box, drawer_box, on_ink=False)
    return o


add("counter_cap_left.png", cap((33, 281), (33, 289), True), "REF21 counter left end", PPK_F,
    "top-left = (floor x0, y1)", "optional: at floor x0 = 340 (after the tea bath); needs code in drawFloor")
add("counter_cap_right.png", cap((1778, 2014), (1780, 2014), False), "REF21 counter right end", PPK_F,
    "top-right = (floor x1, y1)", "optional: at floor x1 = 332.4 (before the tea bath); needs code in drawFloor")
under = ImageEnhance.Brightness(mid.crop((0, 60, 1000, 178)).convert("RGB")).enhance(0.45)
add("counter_under.png", under, "REF21 drawer band, darkened", PPK_F, "top = y1 - 1 KL",
    "optional: replaces the two flat fills floor%d / floorK%d in drawFloor")
# drawer floor: inked timber (REF22 truss), post to post so it repeats
tr = ref(REF22, (638, 1244, 1540, 1328), True)
dfl = Image.new("RGBA", (tr.width, 178), (14, 10, 9, 255))
dfl.alpha_composite(tr, (0, 0))
low = ImageEnhance.Brightness(tr.crop((0, 30, tr.width, 80))).enhance(0.55)
dfl.alpha_composite(low, (0, 84))
dfl.alpha_composite(low, (0, 134))
dfs = Image.new("RGBA", (tr.width + 10, 178))
dfs.paste(dfl, (5, 0))
dfs.paste(dfl.crop((tr.width - 5, 0, tr.width, 178)), (0, 0))
dfs.paste(dfl.crop((0, 0, 5, 178)), (tr.width + 5, 0))
add("drawer_floor_strip.png", dfs, "REF22 timber truss (638,1244,1540,1328)", PPK_F,
    "image top = walking surface; 5 px wrap padding each side",
    "same format as counter_strip; use for floor x < 46 (needs a key switch in drawFloor)")

# ---------------------------------------------------------- shelves and ledges -------------------------------------------------------------
PPK_L = 130.0
PL_Y = (71, 116)                                    # REF21 long shelf plank, 45 px = 0.346 KL
pl_l = ref(REF21, (60, PL_Y[0], 130, PL_Y[1]), True)
pl_m = ref(REF21, (240, PL_Y[0], 900, PL_Y[1]), True)
pl_r = ref(REF21, (912, PL_Y[0], 980, PL_Y[1]), True)


def plank(w, h=44):
    o = Image.new("RGBA", (w, h))
    m = size(pl_m, pl_m.width * h / pl_m.height, h)
    x = 0
    while x < w:
        mm = Image.new("L", m.size, 255)
        if x:
            mm.paste(ramp(30, h), (0, 0))
        o.paste(m, (x, 0), mm)
        x += m.width - 30
    for c, right in ((pl_l, False), (pl_r, True)):
        c = size(c, c.width * h / (PL_Y[1] - PL_Y[0]), h)
        pos = w - c.width if right else 0
        m = ramp(24, h) if right else ImageChops.invert(ramp(24, h))
        mask = Image.new("L", c.size, 255)
        mask.paste(m, (0 if right else c.width - 24, 0))
        o.paste(c, (pos, 0), mask)
    return o


panel = ref(REF22, (668, 1268, 1032, 1336))        # planks with one brace, their own bottom ink line
panel_b = ref(REF22, (236, 1268, 600, 1336))
tpost = ref(REF22, (621, 1268, 657, 1336))


def crate(w, h):
    o = Image.new("RGBA", (w, h))
    pw = 30
    n = max(1, round((w - pw) / (1.9 * PPK_L)))
    step = (w - pw) / n
    for i in range(n):
        x0, x1 = round(i * step) + pw // 2, round((i + 1) * step) + pw // 2
        o.alpha_composite(size(panel_b if i % 2 else panel, x1 - x0, h), (x0, 0))
    p = size(tpost, pw, h)
    for i in range(n + 1):
        o.alpha_composite(p, (round(i * step), 0))
    return o


def ledge(wkl, hkl, y1_box):
    x0, x1, y0 = -0.05, wkl + 0.05, -0.05263
    cw, ch = round((x1 - x0) * PPK_L), round((y1_box - y0) * PPK_L)
    o = Image.new("RGBA", (cw, ch))
    w, h = round(wkl * PPK_L), round(hkl * PPK_L)
    left, top = round(0.05 * PPK_L), round((y1_box - hkl) * PPK_L)
    ph = 44
    body = crate(w - 10, h - ph + 6)
    shade = Image.new("L", body.size, 0)
    ImageDraw.Draw(shade).rectangle((0, 0, body.width, 14), fill=140)
    body.paste((10, 6, 4, 255), (0, 0), ImageChops.multiply(shade.filter(ImageFilter.GaussianBlur(5)), body.getchannel("A")))
    o.alpha_composite(body, (left + 5, top + ph - 4))
    
    o.alpha_composite(plank(w, ph), (left, top))
    return o


for name, w, h, y1 in (("saucerA", 4.0, 0.9, 1.0), ("saucerB", 6.0, 1.0, 1.1), ("dresser", 8.0, 0.6, 0.7)):
    x1 = w + (0.05526 if name == "dresser" else 0.05)
    add("ledge_%s.png" % name, ledge(w, h, y1), "REF21 long-shelf plank (y71..116) over REF22 truss boards (y1268..1332)", PPK_L,
        "art.json box x0=-0.05 x1=%.3f y0=-0.0526 y1=%.1f, offset by entity x0; plank top = entity y1" % (x1, y1),
        "drop-in for baked/ledge_%s.png" % name, art_json=dict(x0=-0.05, x1=x1, y0=-0.05263, y1=y1))

# wall shelf 3-slice (decor and later one-way shelves), 130 px/KL
sl = ref(REF21, (52, 64, 232, 248))
sm = ref(REF21, (300, 64, 800, 170))
sr = ref(REF21, (1816, 64, 1996, 248))
for nm, im in (("shelf_cap_left.png", sl), ("shelf_mid.png", sm), ("shelf_cap_right.png", sr)):
    add(nm, im, "REF21 long shelf and bracket shelf", PPK_L, "plank top = 8 px below image top; mid repeats in x",
        "three-slice shelf; no Level 1 slot uses it yet")
W = round(4.2 * PPK_L)
far = Image.new("RGBA", (W, 184))
x = sl.width - 10
while x < W - sr.width + 10:
    far.alpha_composite(sm.crop((0, 0, min(sm.width, W - sr.width + 10 - x), sm.height)), (x, 0))
    x += sm.width
far.alpha_composite(sl, (0, 0))
far.alpha_composite(sr, (W - sr.width, 0))
far = grade(far, bright=0.74, blur=0.8)
add("wall_farshelf.png", far, "REF21 shelf three-slice, graded as background", PPK_L,
    "centre x = slump spot, plank top (8 px down) = shelfKL 1.6",
    "under each sack_slump copy in drawSlump (z just below 1); browser level1.js:1372")

# room wall: the shipped matchbox stacked on a timber back
PPK_M = 300.0
mb = Image.open(REPO + "/web-playtest/assets/art/matchbox.png").convert("RGBA")
cw, ch = round(0.70833 * PPK_M), round(9.2 * PPK_M)
rw = Image.new("RGBA", (cw, ch))
bx, bw = round(0.15 * PPK_M), round(0.4 * PPK_M)
bot = ch - round(0.1 * PPK_M)
top = bot - round(9 * PPK_M)
s = Image.new("L", (cw, ch), 0)
ImageDraw.Draw(s).rectangle((bx + 22, top, bx + bw + 24, bot), fill=140)
sh = Image.new("RGBA", (cw, ch), (8, 14, 28, 0))
sh.putalpha(s.filter(ImageFilter.GaussianBlur(9)))
rw.alpha_composite(sh)
timber = ref(REF22, (668, 1243, 1540, 1336)).rotate(90, expand=True)
timber = size(timber, bw, timber.height * bw / timber.width)
col_im = Image.new("RGBA", (bw, bot - top))
for yy in range(0, bot - top, timber.height - 12):
    col_im.alpha_composite(timber.crop((0, 0, bw, min(timber.height, bot - top - yy))), (0, yy))
bh = round(bw * 222 / 150)
box = size(mb, bw, bh)
y = bot - bh
while y + bh > top:
    col_im.alpha_composite(box, (0, y - top)) if y >= top else col_im.alpha_composite(box.crop((0, top - y, bw, bh)), (0, 0))
    y -= round(bh * 0.9)
rw.alpha_composite(col_im, (bx, top))
add("wall.png", rw, "web-playtest/assets/art/matchbox.png, PACK p_act1_04 post", PPK_M,
    "art.json box x0=-0.15 x1=0.5583 y0=-0.1 y1=9.1, offset by entity x0",
    "drop-in for baked/wall.png (roomWall)", art_json=dict(x0=-0.15, x1=0.55833, y0=-0.1, y1=9.1))

# end gate: a tall stack of the counter's drawers, 1 x 7 KL
unit = ref(REF21, (1780, 590, 2016, 682))
unit.alpha_composite(ref(REF21, (33, 590, 45, 682)), (0, 0))
gw = unit.width
PPK_G = float(gw)
gh = round(7 * PPK_G)
gate = Image.new("RGBA", (gw + 24, gh + 23))
y = gate.height - unit.height
while y > gate.height - gh - unit.height:
    gate.alpha_composite(unit, (12, y)) if y >= gate.height - gh else gate.alpha_composite(
        unit.crop((0, gate.height - gh - y, gw, unit.height)), (12, gate.height - gh))
    y -= unit.height - 3
lid = size(ref(REF21, (281, 528, 528, 588), True), gw + 24, 64)
gate.alpha_composite(lid, (0, gate.height - gh - 6 if gate.height - gh - 6 > 0 else 0))
add("gate_door.png", gate, "REF21 end drawer (1780,590,2016,682) repeated with the left end edge (33..45), counter tiles (281,528,528,588) as cornice", PPK_G,
    "bottom centre = (gate centre x, y0); body is 1 x 7 KL, cornice overhangs 0.05 KL",
    "replaces door() fills in GameScene.swift (entity id gate); browser game.js:3449 drawDresserDoor")

# ------------------------------------------------------------ shadows ----------------------------------------------------------------------
def blob(col, a):
    s = Image.new("L", (256, 64), 0)
    ImageDraw.Draw(s).ellipse((28, 14, 228, 50), fill=a)
    o = Image.new("RGBA", s.size, col + (0,))
    o.putalpha(s.filter(ImageFilter.GaussianBlur(8)))
    return o


add("shadow_contact.png", blob((8, 14, 28), 140), "blurred ellipse (direction 2.6)", 200,
    "centre = feet; draw 0.8 x sprite width, height = width/4", "under every standing sprite on wall or wood")
add("shadow_contact_warm.png", blob((60, 40, 24), 120), "blurred ellipse (direction 2.6)", 200,
    "centre = feet", "under every standing sprite on the cream counter tiles")
band = Image.new("RGBA", (16, 64), (8, 14, 28, 0))
a = Image.new("L", (1, 64))
a.putdata([int(130 * (1 - i / 63) ** 1.6) for i in range(64)])
band.putalpha(a.resize((16, 64)))
add("shadow_band.png", band, "alpha gradient", PPK_L, "top = underside of a plank; stretch in x",
    "under shelves and one-way platforms, on the wall")

head = subprocess.run(["git", "-C", REPO, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()


def find(path, needle):
    for i, line in enumerate(open(REPO + "/" + path), 1):
        if needle in line:
            return "%s:%d  [%s]" % (path, i, needle)
    return path + "  [anchor not found: %s]" % needle


G = "ButtonBobbin/Game/GameScene.swift"
hooks = {
    "wall": [find(G, 'assets.art("wall_0")'), find("tools/export_swift_assets.js", "shot('wall_' + i")],
    "drawer": [find(G, 'assets.has("drawer_\\(i)")'), find("tools/export_swift_assets.js", "shot('drawer_' + i")],
    "drawer_floor": [find(G, "private func drawFloor")],
    "counter": [find(G, 'assets.art("counter_strip")')],
    "ledge": [find(G, 'baked(key, "ledge_" + e.id'), find("tools/export_swift_assets.js", "shot('ledge_' + e.id")],
    "wall_farshelf": [find(G, "private func drawSlump")],
    "wall.png": [find(G, 'baked(key, "wall", dx: e.x0')],
    "gate": [find(G, "private func door(")],
    "shadow": [find(G, "private func drawPlayer"), find("web-playtest/game.js", "function contactShadows")],
    "shelf": [],
}
for m in man:
    n = m["name"]
    k = ("wall.png" if n == "wall.png" else "wall_farshelf" if n.startswith("wall_farshelf") else "wall" if n.startswith("wall/")
         else "drawer_floor" if n.startswith("drawer_floor") else "drawer" if n.startswith("drawer/")
         else next(p for p in ("counter", "ledge", "gate", "shadow", "shelf") if n.startswith(p)))
    m["code"] = hooks[k]
def blob_of(path):
    return subprocess.run(["git", "-C", REPO, "hash-object", path], capture_output=True, text=True).stdout.strip()


sources = [dict(file=p.replace(PACK, "Art/Pack").replace(REPO + "/", ""), blob=blob_of(p)) for p in [REF21, REF22, WIN, REPO + "/web-playtest/assets/art/matchbox.png"] + list(P.values())]
notes = [
    "Line numbers were read from a working tree with uncommitted edits to GameScene.swift (HEAD above). Search for the anchor in brackets.",
    "counter_strip.png is NOT a file-only swap: drawFloor reads its period and UVs from art.json, so set counter_strip w=1010 h=178. Also remove the floorI line and recolour or remove the floor/floorK flat fills and the plum drawerTop fill.",
    "Counter end caps line up only if strip tiling starts at the floor's own x0 (today it starts at multiples of the period).",
    "wall_farshelf is unresolved: the slump is nearly world locked while the wall moves at half speed, so the shelf will cross painted bays.",
    "Derived (not cut from art), needs the owner's OK: contact shadow blobs, shadow band, wall floor vignette, post and plank shade gradients, drawer soft shadows, colour grades, and the flat ink behind keyed notches in counter_strip. Fallback for the blob: REF12 floor shadow (about 180,330,420,372).",
]
json.dump(dict(sources=sources, notes=notes, head=head, units="KL (tuning.json). view height 5.832 KL. No @2x masters exist: px_per_kl is the native density kept.",
               art_branch="origin/cursor/cuphead-pinocchio-art-pack-019b",
               wall_sequence=[i % 16 for i in range(55)], pieces=man),
          open(OUT + "/manifest.json", "w"), indent=1)
print(len(man), "pieces", len(spoons), "spoons")
