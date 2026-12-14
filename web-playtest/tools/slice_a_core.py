"""Slicer A: cut kittens, Dust Bunny, moth and props from sheets 18, 19, 20."""
import numpy as np, cv2, json, os, sys
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

REPO = '/home/user/ButtonBobins'
REF = REPO + '/Art/Reference/'
OUT = REPO + '/web-playtest/assets/art/'
MAN = REPO + '/web-playtest/tools/art_manifest_a.json'
SCR = '/tmp/claude-0/s/310881475680/scratchpad/slice_a/'
SHEETS = {'18': '18-brothers-action-pose-sheet.png',
          '19': '19-enemy-roster-sheet.png',
          '20': '20-throwables-pickups-prop-sheet.png'}
TAN = np.array([196., 168., 130.])          # warm dust tan (bunny only)
LUMA_W = np.array([0.299, 0.587, 0.114])

def load(key):
    return np.asarray(Image.open(REF + SHEETS[key]).convert('RGB')).astype(np.int32)

def lum_sat(rgb):
    sat = rgb.max(2) - rgb.min(2)
    lum = rgb @ LUMA_W
    return lum, sat

def bg_mask(rgb, key, log):
    lum, sat = lum_sat(rgb)
    ink = (lum < 90).astype(np.uint8)
    k2 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))          # 2 px dilation
    ink_d = cv2.dilate(ink, k2).astype(bool)
    cand = (sat < 28) & (lum > 150) & (~ink_d)
    lab, _ = ndi.label(cand, structure=np.ones((3, 3), int))
    border_ids = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border_ids))
    border = np.concatenate([rgb[:20].reshape(-1, 3), rgb[-20:].reshape(-1, 3),
                             rgb[:, :20].reshape(-1, 3), rgb[:, -20:].reshape(-1, 3)])
    med = np.median(border, axis=0)
    # enclosed background pockets: flat, paper-coloured, large
    lab2, n2 = ndi.label(cand & ~bg, structure=np.ones((3, 3), int))
    pockets = []
    for i in range(1, n2 + 1):
        reg = lab2 == i
        area = int(reg.sum())
        if area < 150:
            continue
        px = rgb[reg]
        mean = px.mean(0)
        std = px.std(0).max()
        if np.abs(mean - med).max() <= 8 and std <= 3.0:
            bg |= reg
            ys, xs = np.where(reg)
            pockets.append(dict(area=area, box=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1],
                                mean=[round(float(v), 1) for v in mean], std=round(float(std), 2)))
    # sheet 18 only: looser enclosed pockets (grey shadow behind Bobbin's back in
    # rider_run_4 and rider_land). Paper-coloured (within 12), near-neutral, enclosed,
    # at least 60 px. On sheets 19 and 20 the same rule also keys a highlight inside the
    # coral ribbon and segments of unnamed sprites, so it is applied to sheet 18 only.
    if key == '18':
        M = (np.abs(rgb - med).max(2) <= 12) & (sat < 8) & (lum >= 90) & (~bg)
        labm, nm = ndi.label(M, structure=np.ones((3, 3), int))
        bidm = set(np.unique(np.concatenate([labm[0], labm[-1], labm[:, 0], labm[:, -1]]))) - {0}
        for i in range(1, nm + 1):
            if i in bidm:
                continue
            reg = labm == i
            area = int(reg.sum())
            if area < 60:
                continue
            ys, xs = np.where(reg)
            pockets.append(dict(area=area, box=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1],
                                mean=[round(float(v), 1) for v in rgb[reg].mean(0)],
                                std=round(float(rgb[reg].std(0).max()), 2), rule='loose-18'))
            bg |= reg
        # one-off: 94 px paper sliver between Bobbin's ear and back in rider_land
        # (x 1855-1874, y 277-291). It is paper-coloured and enclosed, but it falls
        # outside the 12/8 gates because it touches the wider rim. Gate: within 14, sat < 12.
        sx0, sy0, sx1, sy1 = 1855, 277, 1874, 291
        box = np.zeros_like(bg)
        box[sy0:sy1, sx0:sx1] = True
        sliver = box & (np.abs(rgb - med).max(2) <= 14) & (sat < 12) & (lum >= 90)
        bg |= sliver
        pockets.append(dict(area=int(sliver.sum()), box=[sx0, sy0, sx1, sy1], rule='manual-sliver-18'))
    # grow the background back 2 px into the ink-dilation rim, colour-gated
    for _ in range(2):
        nb = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
        add = nb & ~bg & (sat < 28) & (np.abs(rgb - med).max(2) <= 12)
        bg |= add
    log['median'] = med.tolist()
    log['pockets'] = pockets
    return bg

def grouped(fg, grow=8):
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grow + 1, 2 * grow + 1))
    g = cv2.dilate(fg.astype(np.uint8), k).astype(bool)
    lab, n = ndi.label(g, structure=np.ones((3, 3), int))
    L = np.where(fg, lab, 0)
    return L

def group_boxes(L):
    out = {}
    for i in np.unique(L):
        if i == 0:
            continue
        ys, xs = np.where(L == i)
        out[int(i)] = dict(x0=int(xs.min()), y0=int(ys.min()), x1=int(xs.max()) + 1, y1=int(ys.max()) + 1, area=int(len(xs)))
    return out
