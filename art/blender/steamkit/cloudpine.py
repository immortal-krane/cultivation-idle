"""The Cloud Pine: the tree of the high woods, the one a woodcutter calls by that name. It takes the place of the made model `trees/huangshanPine`, so what
the game knows of that one stays: the same box, ten times as large (the builder sizes a tree by its height), the same foot and thickness of trunk, no more triangles (1,445), the same outline
from afar: flat clouds one over the other on a trunk that leans and turns back.

    blender --background --factory-startup --python art/blender/steamkit/cloudpine.py -- [--preview <dir>]
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.append(HERE)

from mathutils import Vector

import parts as P
import trees
from rind import Rind
from trees import UP, _curve

TALL = 10.0  # metres; every number below is a share of it
BOX = ((-0.31, -0.294, 0.0), (0.307, 0.294, 1.0))  # the old tree's, stood on its foot

# where the clouds hang: how high the bough leaves the trunk, which way (degrees), how far out, how high the cloud is, how wide
CLOUDS = [(0.18, -20, 0.13, 0.215, 0.1), (0.21, 172, 0.2, 0.275, 0.085), (0.24, 250, 0.17, 0.335, 0.085), (0.365, 80, 0.15, 0.4, 0.09), (0.465, 5, 0.2, 0.53, 0.12),
          (0.46, 305, 0.17, 0.555, 0.095), (0.565, 215, 0.19, 0.6, 0.09), (0.575, 145, 0.2, 0.64, 0.105), (0.49, 65, 0.19, 0.585, 0.1), (0.68, 185, 0.21, 0.715, 0.1),
          (0.59, 340, 0.17, 0.655, 0.08), (0.64, 270, 0.2, 0.735, 0.095), (0.71, 105, 0.2, 0.745, 0.09), (0.705, 30, 0.21, 0.77, 0.095), (0.69, 200, 0.19, 0.835, 0.11),
          (0.7, 320, 0.2, 0.85, 0.115), (0.715, 75, 0.19, 0.86, 0.115), (0.765, 145, 0.2, 0.915, 0.12), (0.76, 255, 0.18, 0.9, 0.12), (0.785, 15, 0.18, 0.925, 0.13),
          (0.86, 200, 0.09, 0.955, 0.12), (0.87, 60, 0.05, 0.945, 0.12)]


def cloud(m, rnd, at, r, needles, turn):
    """Needles in one flat cloud: a broad layer whose ragged rim hangs a little, a smaller one on it, and a few sprays that stick out."""
    for wide, lift, high, n, hang, mat in ((1.06, 0.0, 0.25, 11, 0.22, needles[turn % 2]), (0.86, 0.30, 0.15, 9, 0.22, needles[1 + turn % 2])):
        start = rnd.uniform(0, 6.283)
        rim = []
        for k in range(2 * n):
            a = start + math.pi * k / n
            tip = k % 2 == 0
            q = r * wide * (rnd.uniform(0.92, 1.12) if tip else rnd.uniform(0.76, 0.86))
            rim.append((at.x + q * math.cos(a), at.y + q * math.sin(a) * 0.94, at.z + r * (lift - hang * (rnd.uniform(0.7, 1.3) if tip else 0.1))))
        m.add([(at.x, at.y, at.z + r * (lift + high))] + rim, [(0, 1 + k, 1 + (k + 1) % (2 * n)) for k in range(2 * n)], mat, smooth=False, hint=(0, 0, 1))


def cloud_pine(m, rnd):
    bark = Rind('#6d5847', moss='#56623c')
    bough = P.flat('#5f4c3d', scale=5, depth=0.35)
    needles = [P.flat(c, scale=5, depth=0.22) for c in ('#46633f', '#57774a', '#6b8a55')]
    spine = [(-0.05, 0.0, 0.0), (-0.04, -0.012, 0.12), (0.022, -0.006, 0.25), (-0.026, 0.0, 0.37), (0.02, 0.006, 0.51), (-0.02, -0.006, 0.68), (0.006, 0.0, 0.90)]
    big = lambda run: [(Vector(p) * TALL, q * TALL) for p, q in run]
    bark.tube(m, big([(_curve(spine, k / 11)[0], (0.085, 0.066, 0.052, 0.040, 0.034, 0.030, 0.027, 0.023, 0.020, 0.016, 0.012, 0.006)[k]) for k in range(12)]), n=7, cap_end=True, side_ref=(0, 1, 0), furrows=False)
    foot = Vector((-0.045, 0, 0))
    for k, (a, far) in enumerate(((8, 0.21), (75, 0.165), (150, 0.17), (205, 0.185), (285, 0.175))):  # roots that hold the rock
        d = Vector((math.cos(math.radians(a)), math.sin(math.radians(a)), 0))
        bark.tube(m, big([(foot + d * 0.05 + UP * 0.085, 0.036), (foot + d * far * 0.62 + UP * 0.026, 0.024), (foot + d * far + UP * 0.004, 0.006)]), n=4, side_ref=(0, 0, 1), furrows=False)
    for k, (low, a, far, high, r) in enumerate(CLOUDS):
        a = math.radians(a + rnd.uniform(-8, 8))
        d = Vector((math.cos(a), math.sin(a), 0))
        out = min((_curve(spine, j / 60)[0] for j in range(61)), key=lambda p: abs(p.z - low))
        end = Vector((d.x * far, d.y * far, high))
        thick = 0.017 - 0.010 * low
        m.tube(big([(out, thick), (out.lerp(end, 0.55) - UP * 0.012, thick * 0.72), (end + UP * r * 0.1, thick * 0.35)]), bough, n=3, smooth=True, side_ref=(0, 0, 1))
        cloud(m, rnd, end * TALL, r * TALL, needles, k)
    fit(m)


def fit(m):
    """Drawn into the old tree's box, each way by itself: a few parts in a hundred at most."""
    lo, hi = [[f(v.co[i] for v in m.bm.verts) for i in range(3)] for f in (min, max)]
    for v in m.bm.verts:
        v.co = Vector([TALL * (BOX[0][i] + (v.co[i] - lo[i]) * (BOX[1][i] - BOX[0][i]) / (hi[i] - lo[i])) for i in range(3)])


TREES = {'cloudPine': (cloud_pine, 1024)}

if __name__ == '__main__':
    trees.TREES = TREES
    trees.main(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
