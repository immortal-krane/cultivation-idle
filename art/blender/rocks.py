"""Shared boulders for the rock props (cairn, rockOutcrop, sinkhole): a low six-sided lump spun from
a profile, squashed and turned so no two look alike. Nothing goes below z 0 (fitBuilding sets the
model's lowest point on the ground).
"""
from mathutils import Matrix

import parts as P

GREY = '#8c8577'
DARK = '#6a655b'


def mats():
    # Plain weathered stone, not dressed blocks: no joints on a boulder.
    return P.flat(GREY, scale=2, depth=0.3), P.flat(DARK, scale=3, depth=0.25)


def boulder(m, mat, x, y, r, h, rz=0.0, squash=0.8, z=0.0, n=6):
    """A boulder `r` across its widest, `h` tall, its foot at height z."""
    profile = [(r * 0.78, 0), (r, h * 0.3), (r * 0.9, h * 0.68), (r * 0.5, h * 0.95), (0, h)]
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Diagonal((1, squash, 1, 1))
    m.lathe(profile, mat, n=n, M=M, smooth=False)
