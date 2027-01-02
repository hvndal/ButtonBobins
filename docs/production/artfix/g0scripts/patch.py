import re
f='/tmp/claude-0/s/310881475680/scratchpad/artfix/g0scripts/build.py'; s=open(f).read()
def r(a,b):
    global s
    assert a in s,a; s=s.replace(a,b,1)
def block(a,b,new):
    global s
    i=s.index(a); j=s.index(b); s=s[:i]+new+s[j:]
# --- post: timber only (x<128 of this plate is night wallpaper)
r('POST = clock_src.crop((66, 0, 180, 720)).resize((114, TH), Image.LANCZOS)','POST = clock_src.crop((129, 0, 181, 720)).resize((70, TH), Image.LANCZOS)')
r('def post(w=96):','def post(w=70):')
# --- wall grade back to direction 2.5; only the bare planks are lifted, to the plates' level
r('return grade(size(im, 1280, TH), bright=bright, con=0.90, mix=0.18, sat=0.70)','return grade(size(im, 1280, TH), bright=bright)')
r('seg = grade(quiet(w, int(kind[1])), bright=1.35, con=0.95, mix=0.22, blur=0.7)','seg = grade(quiet(w, int(kind[1])), bright=1.05)')
r('seg = plate(kind, 0.98 if kind != "pantry" else 1.02)','seg = plate(kind, 0.72 if kind != "pantry" else 0.78)')
r('graded_post = grade(post(), bright=1.05, con=0.95, mix=0.16, blur=0.5)','graded_post = grade(post(), bright=0.78, blur=0.6)')
r('for xx in (j - 48, j - 48 + strip.width):','for xx in (j - 35, j - 35 + strip.width):')
r('((28, 0, 122, TH), fill=110)','((28, 0, 96, TH), fill=110)')
r('int(95 * min','int(115 * min')
# --- drawer: painted spoons at prop scale without their pegs; nothing opaque past the end wall
r('''        spoons.append(sp)
CUTLERY''','''        al = sp.getchannel("A")
        wid = [al.crop((0, y, sp.width, y + 1)).point(lambda v: 255 if v > 128 else 0).histogram()[255] for y in range(sp.height)]
        handle = sorted(wid[int(sp.height * 0.2):int(sp.height * 0.45)])[len(wid) // 10]
        y0 = 0
        while y0 < sp.height // 4 and wid[y0] > handle * 1.5:
            y0 += 1
        sp = sp.crop((0, y0 + 3, sp.width, sp.height))
        spoons.append(sp.crop(sp.getbbox()))
CUTLERY''')
r('hh = round(h * 0.86 * PPK_W)','hh = round((1.15 if h >= 3 else 0.95) * PPK_W)')
block('# end of the drawer at x 46 .. 47.4','back.save(ART + "/work/g0/drawer_all.png")','''# end of the drawer at x 46 .. 47.4; past it the file is clear so the half-speed wall shows through
ex, ew = round(wx(46)), round(1.4 * PPK_W)
end = Image.new("RGB", (ew, TH))
for i in range(0, ew, 60):
    end.paste(size(POST, 70, TH), (i, 0))
back.paste(warm(end, 0.9, 0.4), (ex, 0))
back.paste((0, 0, 0, 0), (ex + ew, 0, DW, TH))
soft_shadow(back, (ex + ew - 4, 0, ex + ew + 22, TH), 150, 10)
''')
r('rest = ','rest = ') if 'rest = ' in s else None
r('    add("drawer/drawer_%d.png" % i','    add("drawer/drawer_%d.png" % i') 
# --- floor: base row stretched from the sheet; tile row ends levelled and matched
r('o.paste((14, 10, 9, 255), (0, 160, w, 178))','o.paste(d.crop((0, 88, w, 96)).resize((w, 18), Image.LANCZOS), (0, 160))')
r('''    t = ref(REF21, (top_box[0], 530, top_box[1], 590), on_ink)
    t = size(t, w, 60)''','''    t = ref(REF21, (top_box[0], 530, top_box[1], 590), on_ink)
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
    t = size(t, w, 60)''')
# --- ledges: the truss's own ink edges, no drawn strokes
block('panel = ref(REF22','def ledge(wkl, hkl, y1_box):','''panel = ref(REF22, (668, 1268, 1032, 1336))        # planks with one brace, their own bottom ink line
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


''')
block('    foot = Image.new("L", o.size, 0)','for name, w, h, y1 in','    return o\n\n\n')
r('body = crate(w - 10, h - ph + 4)','body = crate(w - 10, h - ph + 6)')
r('o.alpha_composite(body, (left + 5, top + ph - 4))','o.alpha_composite(body, (left + 5, top + ph - 4))\n    ')
r('body.paste((10, 6, 4, 255), (0, 0), shade.filter(ImageFilter.GaussianBlur(5)))','body.paste((10, 6, 4, 255), (0, 0), ImageChops.multiply(shade.filter(ImageFilter.GaussianBlur(5)), body.getchannel("A")))')
# --- room wall: inked truss boards turned upright behind the matchboxes
r('col_im = warm(size(POST, bw, bot - top), 0.8, 0).convert("RGBA")','''timber = ref(REF22, (668, 1243, 1540, 1336)).rotate(90, expand=True)
timber = size(timber, bw, timber.height * bw / timber.width)
col_im = Image.new("RGBA", (bw, bot - top))
for yy in range(0, bot - top, timber.height - 12):
    col_im.alpha_composite(timber.crop((0, 0, bw, min(timber.height, bot - top - yy))), (0, yy))''')
r('ImageDraw.Draw(col_im).rectangle((0, 0, bw - 1, bot - top - 1), outline=INK, width=8)\n','')
# --- gate: the counter's right-hand end drawer plus the left end's own ink edge
block('PPK_G = 248.0','lid = size(ref(REF21','''unit = ref(REF21, (1780, 590, 2016, 682))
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
''')
r('ImageDraw.Draw(gate).rectangle((12, gate.height - gh, 12 + gw - 1, gate.height - 1), outline=INK, width=8)\n','')
r('one drawer (289,590,537,682) repeated','end drawer (1780,590,2016,682) repeated with the left end edge (33..45)')
# --- manifest
r('json.dump(dict(head=head,','''def blob_of(path):
    return subprocess.run(["git", "-C", REPO, "hash-object", path], capture_output=True, text=True).stdout.strip()


sources = [dict(file=p.replace(PACK, "Art/Pack").replace(REPO + "/", ""), blob=blob_of(p)) for p in [REF21, REF22, WIN, REPO + "/web-playtest/assets/art/matchbox.png"] + list(P.values())]
notes = [
    "Line numbers were read from a working tree with uncommitted edits to GameScene.swift (HEAD above). Search for the anchor in brackets.",
    "counter_strip.png is NOT a file-only swap: drawFloor reads its period and UVs from art.json, so set counter_strip w=1010 h=178. Also remove the floorI line and recolour or remove the floor/floorK flat fills and the plum drawerTop fill.",
    "Counter end caps line up only if strip tiling starts at the floor's own x0 (today it starts at multiples of the period).",
    "wall_farshelf is unresolved: the slump is nearly world locked while the wall moves at half speed, so the shelf will cross painted bays.",
    "Derived (not cut from art), needs the owner's OK: contact shadow blobs, shadow band, wall floor vignette, post and plank shade gradients, drawer soft shadows, colour grades, and the flat ink behind keyed notches in counter_strip. Fallback for the blob: REF12 floor shadow (about 180,330,420,372).",
]
json.dump(dict(sources=sources, notes=notes, head=head,''')
open(f,'w').write(s)
