#!/usr/bin/env python3
"""Writes the four render-only art files for the Level 1 playtest review fixes. Nothing else.

  assets/art/bg_window.png       re-cropped from Art/Reference/05 (key art, kitchen): the window and
                                 curtain only. The first crop had both kittens and the sill knob baked in.
  assets/art/bobbin_dazed.png    Bobbin from bobbin_leap.png (its largest alpha component, so the motion
                                 lines are dropped), tilted, with three dizzy stars. Interim art: it is
                                 Bobbin's own body, not a newly painted pose.
  assets/art/bowl.png            a lidded sugar bowl, drawn here in flat colour with ink. No lettering.
  assets/art/bowl_cracked.png    the same bowl, cracked, with a coral thread in the crack (the ribbon tell).

The bowl pair is procedural placeholder art: no bowl exists on Art/Reference sheets, and key art 05 has
baked-in English ("SUGAR"), so it is not cropped. Replace both when a painted bowl is sliced.

Run from anywhere: python3 web-playtest/tools/make_render_fixes.py
Then rerun build_art.py (manifest rows are updated by hand, sizes checked there).
"""
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.dirname(HERE)
ROOT = os.path.dirname(WEB)
ART = os.path.join(WEB, 'assets', 'art')
KEY_ART_05 = os.path.join(ROOT, 'Art', 'Reference', '05-act-i-key-art-kitchen.png')

INK = (28, 26, 43, 255)
CREAM = (247, 238, 215, 255)
LID = (252, 246, 232, 255)
BAND = (91, 134, 184, 255)
GOLD = (201, 162, 74, 255)
GOLD_DK = (150, 112, 46, 255)
CORAL = (224, 102, 79, 255)
STAR = (244, 211, 94, 255)


def save(im, name):
    path = os.path.join(ART, name)
    im.save(path, optimize=True)
    print(f'wrote {path}: {im.size[0]}x{im.size[1]}')


def window():
    """Window and curtain from key art 05. The crop keeps x 1240..1788 (clear of the kitten's tail at
    x < 1230, the sill and the sugar bowl below y 596) and the full height down to y 596."""
    im = Image.open(KEY_ART_05).convert('RGBA')
    crop = im.crop((1240, 0, 1788, 596))
    # The sill plate (rows 461..512, from x 494 to the right edge) is baked into the crop. Its top sits
    # above the counter line, and each window repeat (mirrored on odd tiles) shows it as a dark bump on
    # the counter at the mullion. The rows are replaced with the 52 rows above them (400..451), which
    # hold the same mullion and wall and no plate. Inpainting smeared a grey patch, so it is not used.
    arr = np.array(crop)
    arr[461:513, 494:] = arr[400:452, 494:]
    save(Image.fromarray(arr, 'RGBA'), 'bg_window.png')


def bobbin_dazed():
    """Bobbin's body from bobbin_leap.png (largest alpha component), tilted, with three dizzy stars."""
    src = Image.open(os.path.join(ART, 'bobbin_leap.png')).convert('RGBA')
    a = np.array(src)[:, :, 3] > 40
    lab, n = ndimage.label(a)
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    body = lab == (int(np.argmax(sizes)) + 1)
    arr = np.array(src)
    arr[:, :, 3] = np.where(body, arr[:, :, 3], 0)
    clean = Image.fromarray(arr, 'RGBA')
    tilt = clean.rotate(-16, resample=Image.BICUBIC, expand=True)
    # Dizzy stars: drawn at 4x and reduced, so their edges are smooth.
    w, h = tilt.size
    big = tilt.resize((w * 4, h * 4), Image.LANCZOS)
    d = ImageDraw.Draw(big)
    for cx, cy, r in [(0.78, 0.13, 0.085), (0.90, 0.30, 0.065), (0.66, 0.02, 0.055)]:
        pts = []
        for i in range(10):
            ang = -np.pi / 2 + i * np.pi / 5
            rad = (r if i % 2 == 0 else r * 0.45) * w * 4
            pts.append((cx * w * 4 + rad * np.cos(ang), cy * h * 4 + rad * np.sin(ang)))
        d.polygon(pts, fill=STAR, outline=INK, width=10)
    out = big.resize((w, h), Image.LANCZOS)
    save(out, 'bobbin_dazed.png')


def draw_bowl(cracked):
    """A lidded sugar bowl, 500 x 200 (2.5:1, the width of a bowl ledge at 1.0 KL tall), drawn at 4x."""
    S = 4
    W, H = 500 * S, 200 * S
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    def P(x0, y0, x1, y1):
        return [x0 * S, y0 * S, x1 * S, y1 * S]

    # Foot, the base the bowl stands on.
    d.rounded_rectangle(P(168, 166, 332, 194), radius=10 * S, fill=GOLD_DK, outline=INK, width=4 * S)
    # Handles, one each side (drawn first so the body overlaps them).
    d.ellipse(P(16, 96, 62, 140), fill=GOLD, outline=INK, width=4 * S)
    d.ellipse(P(438, 96, 484, 140), fill=GOLD, outline=INK, width=4 * S)
    # Body: the bowl, a wide ellipse from y 58 to 178.
    d.ellipse(P(28, 58, 472, 178), fill=CREAM, outline=INK, width=5 * S)
    # Blue bands, clipped to the body by a mask.
    mask = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mask).ellipse(P(28, 58, 472, 178), fill=255)
    bands = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(bands)
    bd.rectangle(P(0, 118, 500, 130), fill=BAND)
    bd.rectangle(P(0, 138, 500, 146), fill=BAND)
    clipped = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    clipped.paste(bands, (0, 0), mask)
    im = Image.alpha_composite(im, clipped)
    d = ImageDraw.Draw(im)
    d.ellipse(P(28, 58, 472, 178), outline=INK, width=5 * S)
    # Lid: a flat ellipse sitting on the body, its top at about y 6, so the walking line is near it.
    d.ellipse(P(44, 6, 456, 64), fill=LID, outline=INK, width=5 * S)
    d.ellipse(P(210, 0, 290, 20), fill=GOLD, outline=INK, width=4 * S)   # knob
    if cracked:
        # A crack down the body from the lid, a coral thread caught in it, and two chips of crust.
        crack = [(262, 62), (250, 84), (262, 98), (244, 116), (254, 132), (240, 150)]
        d.line([(x * S, y * S) for x, y in crack], fill=INK, width=5 * S, joint='curve')
        d.line([(244 * S, 116 * S), (228 * S, 104 * S), (214 * S, 110 * S)], fill=CORAL, width=6 * S, joint='curve')
        d.polygon([(330 * S, 90 * S), (344 * S, 84 * S), (350 * S, 98 * S), (336 * S, 104 * S)], fill=CREAM, outline=INK, width=3 * S)
        d.polygon([(136 * S, 110 * S), (150 * S, 104 * S), (156 * S, 118 * S)], fill=CREAM, outline=INK, width=3 * S)
    out = im.resize((500, 200), Image.LANCZOS)
    return out


def bowls():
    save(draw_bowl(False), 'bowl.png')
    save(draw_bowl(True), 'bowl_cracked.png')


if __name__ == '__main__':
    window()
    bobbin_dazed()
    bowls()
