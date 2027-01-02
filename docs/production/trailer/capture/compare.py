"""How far apart are a recorded picture and the simulator's own screenshot of the same moment? 0 is equal, 255 the most.
usage: compare.py <recorded> <screenshot>. The screenshot may be stored on its side; its edge is left out (island, corners)."""
import sys
import numpy as np
from PIL import Image

def small(im):
    a = np.asarray(im.convert("RGB").resize((320, 148), Image.BOX), dtype=float)
    return a[10:-10, 30:-30]

a, b = Image.open(sys.argv[1]), Image.open(sys.argv[2])
turns = [b] if b.width > b.height else [b.transpose(Image.ROTATE_90), b.transpose(Image.ROTATE_270)]
print("%.2f" % (min(float(np.abs(small(a) - small(t)).mean()) for t in turns) if a.width > a.height else 999))
