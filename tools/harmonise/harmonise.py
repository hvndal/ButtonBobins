#!/usr/bin/env python3
"""Makes sprites from many hands look like one hand: it brings ink colour, black point, lights, saturation, warmth, edge
and paper grain to the kittens' values (recipe.json) and takes off the pale fringe of a cut-out. It never blurs the
drawing or moves a shape: the outline at half transparency stays where it was. The same input gives the same pixels.

  python3 tools/harmonise/harmonise.py                 every sprite in ButtonBobbin/Resources that is not done yet
  python3 tools/harmonise/harmonise.py Level1 Shared   only these folders
      --check      changes nothing, lists what is not done, and fails if there is any
      --restore    puts the originals back
      --sheet f    also draws a before and after sheet (png)
      --measure f...   prints what the recipe's reference is made of, for these files
tools/export_swift_assets.js runs it after an export and after adding a package.

Originals are kept in Art/Originals (not in the app) with harmonised.json, which knows each picture by its hash: a
picture done before is skipped, new art under an old name becomes the new original. Needs numpy, scipy and Pillow.
"""
import argparse, hashlib, io, json, multiprocessing, pathlib, re, shutil, sys, zlib
import numpy as np
from PIL import Image
from scipy import ndimage as ni

ROOT = pathlib.Path(__file__).resolve().parents[2]
RES, KEEP = ROOT / 'ButtonBobbin/Resources', ROOT / 'Art/Originals'
BOOK = KEEP / 'harmonised.json'
RECIPE = json.loads((pathlib.Path(__file__).parent / 'recipe.json').read_text())
REF = RECIPE['reference']
GREY = np.array([0.299, 0.587, 0.114])


def sha(data): return hashlib.sha256(data).hexdigest()[:16]


MARK = sha(pathlib.Path(__file__).read_bytes() + json.dumps({k: v for k, v in RECIPE.items() if k != 'note'}, sort_keys=True).encode())


def ease(x, a, b):
    """0 at a, 1 at b, smooth between; a may be the larger."""
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def split(image):
    a = np.asarray(image.convert('RGBA')).astype(np.float64) / 255
    return a[..., :3].copy(), a[..., 3].copy()


def inside(alpha):
    """How many pixels each pixel lies inside the shape. The edge of the file is not an edge of the shape."""
    solid = alpha > 0.05
    return ni.distance_transform_edt(solid) if not solid.all() else np.full(alpha.shape, 99.0)


def measure(c, al):
    L, depth, solid = c @ GREY, inside(al), al > 0.98
    sat = c.max(2) - c.min(2)
    some = lambda x, q, other: float(np.percentile(x, q)) if x.size > 50 else other
    band = solid & (depth < 5) & (L < 0.3)
    near, far = ni.gaussian_filter(L, 1.2), ni.gaussian_filter(L, 4)
    flat = solid & (depth > 6) & (ni.maximum_filter(np.abs(near - far), 5) < 0.02)
    lights = solid & (L > 0.75) & (sat < 0.25)
    light = c[lights].mean(0) if lights.sum() > 50 else np.zeros(3)
    return dict(ink=np.median(c[band], 0) if band.sum() > 20 else None, black=some(L[solid], 1, REF['black']), white=some(L[solid], 99.5, 0),
                saturation=some(sat[solid & (sat > 0.12)], 90, 0), light=light, grain=float((L - near)[flat].std()) if flat.sum() > 200 else None,
                edge=float(((al > 0.05) & (al < 0.95)).sum() / max(1, ((depth > 0) & (depth <= 1)).sum())))


def clean_fringe(c, al):
    """A cut-out keeps a rim of its old pale paper outside the ink. Where ink lies just inside, the rim takes its colour."""
    reach, L, depth = RECIPE['fringePx'], c @ GREY, inside(al)
    seen = np.where(al > 0.5, L, 2.0)
    size = 2 * reach + 1
    dark = ni.minimum_filter(seen, size)
    rim = (al > 0) & (depth <= reach) & (L > dark + 0.10) & (dark < 0.24)
    # Paper has little colour. A thing as thin as the rim itself (a string, a pin) is only cleaned where it is half clear.
    rim &= (c.max(2) - c.min(2) < 0.22) & ((ni.maximum_filter(depth, size) > reach + 0.9) | (al < 0.6))
    rim = ni.binary_propagation(ni.binary_dilation(al <= 0.05, np.ones((3, 3))) & rim, mask=rim, structure=np.ones((3, 3)))
    if not rim.any(): return c
    ink = (seen < 0.24) & (al > 0.5)
    _, (yy, xx) = ni.distance_transform_edt(~ink, return_indices=True)
    out = c.copy()
    out[rim] = c[yy, xx][rim]
    return out


def harmonise(c, al, name):
    """The recipe on one picture: colours and alpha from 0 to 1."""
    c = clean_fringe(c, al)
    if re.search(RECIPE['kittens'], name): return c, al
    m = measure(c, al)
    L = c @ GREY

    # Ink: a warm near-black in place of navy or dead black.
    ref_ink = np.array(REF['ink']) / 255
    sat = c.max(2) - c.min(2)
    # Navy cloth is no ink: its own colour is stronger, or the paint round about is blue.
    blue = ni.gaussian_filter((c[..., 2] - c[..., 0]) * al, 6) / np.maximum(ni.gaussian_filter(al, 6), 0.05)
    w = (RECIPE['inkStrength'] * ease(L, 0.165, 0.095) * ease(sat, 0.14, 0.08) * ease(blue, 0.085, 0.06))[..., None]
    c = c * (1 - w) + np.clip(ref_ink / (ref_ink @ GREY) * L[..., None], 0, 1) * w
    # Black point: ink that is too light goes down, dead black comes up.
    if m['ink'] is not None and m['black'] > 0.06:
        c *= 1 - ease(c @ GREY, 0.24, 0.12)[..., None] * (1 - 0.055 / m['black'])
    elif m['black'] < REF['black'] - 0.005:
        lift = ref_ink * 0.5
        c = lift + c * (1 - lift)

    # Lights: cream, never paper white.
    L = c @ GREY
    if m['white'] > REF['white']:
        knee, top = 0.8, m['white']
        new = np.where(L > knee, knee + (L - knee) * (REF['white'] - knee) / (top - knee), L)
        c *= (new / np.maximum(L, 1e-4))[..., None]
    # Warmth: whites and greys lean to cream; a colour, even a faint one on a dark thing, and pale aqua keep their own.
    sat = c.max(2) - c.min(2)
    if not re.search(RECIPE['keepGrey'], name):
        cold = np.clip(c[..., 2] / np.maximum(c[..., 0], 1e-4) / REF['lightBlueOverRed'], 1, 1.25)
        was = c @ GREY
        light = ease(was, 0.55, 0.8)
        w = RECIPE['warmStrength'] * (light * ease(sat, 0.15, 0.07) + (1 - light) * ease(sat, 0.065, 0.03)) * ease(was, 0.12, 0.35)
        w *= ease(c[..., 1] - c[..., 0], 0.055, 0.02)          # water, suds and steam stay pale aqua, not green
        c[..., 2] *= cold ** -w
        c[..., 0] *= cold ** (w * 0.25)
        c *= (was / np.maximum(c @ GREY, 1e-4))[..., None]
    # Saturation: only what shouts is turned down.
    if m['saturation'] > REF['saturation']:
        g = (c @ GREY)[..., None]
        c = g + (c - g) * max(RECIPE['leastSaturationGain'], REF['saturation'] / m['saturation'])

    # Paper: grain up to the kittens', and where there was none at all, paint that lies a little thick and thin.
    had = m['grain'] if m['grain'] is not None else REF['grain'] * 0.7
    if had < REF['grain']:
        # One seed for the frames of one thing, so that the paper holds still while it moves.
        dice = np.random.Generator(np.random.PCG64(zlib.crc32(re.sub(r'[_\d]*\d+[a-z]?$', '', name).encode())))
        def noise(blur):
            n = ni.gaussian_filter(dice.standard_normal(al.shape), blur, mode='wrap')
            return n / n.std()
        paper = noise(0.6) * (REF['grain'] ** 2 - had ** 2) ** 0.5
        if had < 0.0012: paper += noise(3.0) * RECIPE['flatMottle'] * 0.6 + noise(11.0) * RECIPE['flatMottle']
        c *= 1 + (paper * 1.6 * ease(c @ GREY, 0.05, 0.4))[..., None]

    # Edge: a knife edge gets the kittens' soft one. Only the rim changes, and half transparent stays half transparent.
    if m['edge'] < REF['edge'] * 0.75 and not (al > 0.05).all():
        soft = ni.gaussian_filter(al, 0.75, mode='nearest')
        rim = np.abs(soft - al) > 0.004
        new = np.where(rim, np.where(al >= 0.5, np.maximum(soft, 0.5), np.minimum(soft, 0.498)), al)
        _, (yy, xx) = ni.distance_transform_edt(al <= 0.5, return_indices=True)
        c = np.where((al <= 0.02)[..., None] & (new > 0)[..., None], c[yy, xx], c)
        al = new
    return np.clip(c, 0, REF['lightest']), al


def encode(c, al, suffix):
    out = io.BytesIO()
    image = Image.fromarray(np.round(np.dstack([c, al]) * 255).astype(np.uint8), 'RGBA')
    if suffix == '.webp': image.save(out, 'WEBP', quality=94, method=6)
    else: image.save(out, 'PNG', optimize=True)
    return out.getvalue()


def work(job):
    """One picture from its original bytes, in a process of its own. None for a painting (nothing is transparent)."""
    data, name, suffix, dry = job
    c, al = split(Image.open(io.BytesIO(data)))
    if al.min() > 0.98: return None
    return b'' if dry else encode(*harmonise(c, al, name), suffix)


def sprites(only):
    """(path under Resources, art name) of every picture an art.json names, once each."""
    seen = {}
    for art in sorted(RES.glob('*/art.json')) + sorted(RES.glob('*/packs/*/art.json')):
        if only and art.relative_to(RES).parts[0] not in only: continue
        for name, a in json.loads(art.read_text()).items():
            file = art.parent / a['file']
            if file.suffix in ('.png', '.webp') and not re.search(RECIPE['skip'], name): seen.setdefault(file.relative_to(RES).as_posix(), name)
    return sorted(seen.items())


def sheet(pairs, to):
    cell, cols = 250, 6
    page = Image.new('RGB', (cols * cell, -(-len(pairs) // cols) * (cell // 2 + 6)), (44, 62, 72))
    for i, pair in enumerate(pairs):
        for k, image in enumerate(pair):
            image = image.convert('RGBA'); image.thumbnail((cell // 2 - 6, cell // 2))
            page.paste(image, (i % cols * cell + k * cell // 2 + 3, i // cols * (cell // 2 + 6) + 3), image)
    page.save(to)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('folders', nargs='*'); p.add_argument('--check', action='store_true'); p.add_argument('--restore', action='store_true')
    p.add_argument('--sheet'); p.add_argument('--measure', action='store_true')
    o = p.parse_args()
    if o.measure:
        for f in o.folders:
            print(pathlib.Path(f).name, {k: np.round(v, 4).tolist() if v is not None else None for k, v in measure(*split(Image.open(f))).items()})
        return 0
    book = json.loads(BOOK.read_text()) if BOOK.exists() else {}
    for gone in [f for f in book if not (RES / f).exists()]:
        if o.check: continue
        (KEEP / gone).unlink(missing_ok=True); del book[gone]
    jobs, files, todo, done = [], [], [], 0
    for file, name in sprites(o.folders):
        path, now = RES / file, (RES / file).read_bytes()
        entry = book.get(file)
        ours = entry is not None and sha(now) == entry['out']
        if o.restore:
            if ours: shutil.copyfile(KEEP / file, path); del book[file]; done += 1
        elif not (ours and entry['recipe'] == MARK):
            files.append(file); jobs.append(((KEEP / file).read_bytes() if ours else now, name, path.suffix, o.check))
    if jobs:
        with multiprocessing.Pool() as pool: made = pool.map(work, jobs, chunksize=1)
        for file, (source, *_), new in zip(files, jobs, made):
            if new is None: continue
            todo.append(file)
            if o.check: continue
            (KEEP / file).parent.mkdir(parents=True, exist_ok=True)
            (KEEP / file).write_bytes(source); (RES / file).write_bytes(new)
            book[file] = {'in': sha(source), 'out': sha(new), 'recipe': MARK}
    if o.check:
        print('\n'.join(todo)); print(len(todo), 'not harmonised', file=sys.stderr)
        return 1 if todo else 0
    if book or BOOK.exists():
        KEEP.mkdir(parents=True, exist_ok=True)
        BOOK.write_text(json.dumps(dict(sorted(book.items())), indent=1) + '\n')
    shown = [f for f, _ in sprites(o.folders) if f in book]
    if o.sheet and shown: sheet([(Image.open(KEEP / f), Image.open(RES / f)) for f in shown], o.sheet)
    print('restored' if o.restore else 'harmonised', done if o.restore else len(todo))
    return 0


if __name__ == '__main__': sys.exit(main())
