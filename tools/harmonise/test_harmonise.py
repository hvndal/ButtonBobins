#!/usr/bin/env python3
"""python3 tools/harmonise/test_harmonise.py"""
import numpy as np
import harmonise as h

yy, xx = np.mgrid[:120, :120]
r = np.hypot(xx - 60, yy - 60)


def ball(fill, ink, rim=None):
    """A disc with an 6 px outline, and outside it perhaps 2 px of old paper."""
    c = np.where((r < 44)[..., None], fill, ink).astype(float)
    if rim is not None: c = np.where((r > 50)[..., None], rim, c)
    return c, (r < (52 if rim is not None else 50)).astype(float)


NAVY, CREAM, PALE = np.array([28, 26, 43]) / 255, np.array([1.0, 1.0, 1.0]), np.array([0.95, 0.94, 0.9])
c, al = ball(CREAM, NAVY, PALE)
new, al2 = h.harmonise(c.copy(), al.copy(), 'thing_1')
again, _ = h.harmonise(c.copy(), al.copy(), 'thing_2')
ring, rim, fill = (r > 45) & (r < 49), (r > 50.5) & (r < 51.5), r < 38
assert ((al2 >= 0.5) == (al >= 0.5)).all(), 'the shape moved'
assert (new == again).all(), 'two frames of a thing must get the same paper'
assert (new[ring][:, 0] > new[ring][:, 2]).all(), 'navy ink is not warm'
assert new[rim].max() < 0.3, 'a pale fringe is left'
assert new[fill].max() < 0.986 and (new[fill][:, 0] > new[fill][:, 2]).all(), 'the light is paper white'
assert new[fill].std(0).min() > 0.002, 'no paper grain'

grey = np.array([139, 143, 150]) / 255
fog, _ = h.harmonise(*ball(grey, grey), 'hush_2')
assert np.abs(fog[fill].mean(0) - grey).max() < 0.02, 'the Hush is not grey'
aqua = np.array([169, 216, 208]) / 255
water, _ = h.harmonise(*ball(aqua, NAVY), 'suds')
assert np.abs(water[fill].mean(0) - aqua).max() < 0.02, 'aqua changed'
kit, _ = h.harmonise(*ball(aqua, NAVY), 'rider_run_1')
assert (kit == ball(aqua, NAVY)[0]).all(), 'the kittens are the reference'
print('ok')
