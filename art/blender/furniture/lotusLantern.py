"""The lotus lantern: a paper lotus of two rings of pink-tipped petals, a candle glowing in its heart,
floating in a wide shallow bronze basin of water among two round leaves."""
import math

from mathutils import Matrix

import kit
import fparts as F
import parts as P


def build():
    m = kit.Model('lotusLantern')
    bronze, water, pad = F.mat(F.BRONZE), F.mat(F.WATER, scale=8), F.mat('#4f8a46', scale=8)
    petal, tip = F.mat('#f1dde0', scale=8), F.mat('#e59aa6', scale=8)
    # The basin on a low foot, water near its brim.
    m.lathe([(0, 0), (0.18, 0), (0.2, 0.04), (0.27, 0.12), (0.3, 0.2), (0.28, 0.2), (0.24, 0.13), (0, 0.11)], bronze, n=16, sharp_rings=(1, 4, 5))
    m.lathe([(0, 0.18), (0.285, 0.18)], water, n=16, hint=kit.UP)
    # Two lily pads.
    for x, y, r in ((0.17, 0.08, 0.07), (-0.14, 0.14, 0.06)):
        m.lathe([(0, 0.185), (r, 0.185), (r, 0.192), (0, 0.192)], pad, n=10, M=Matrix.Translation((x, y, 0)), sharp_rings=True)
    # The lotus: outer and inner petals, each tilted out, pink at the tip.
    base_z = 0.2
    for ring, (count, r, lean, size) in enumerate(((8, 0.1, 0.9, 0.1), (6, 0.05, 0.45, 0.09))):
        for k in range(count):
            a = 360 * k / count + ring * 30
            M = kit.rot_z(a) @ Matrix.Translation((0, r, base_z)) @ Matrix.Rotation(-lean, 4, 'X')
            P.ball(m, (0, 0, size), size, petal, n=6, rings=4, squash=(0.55, 0.2, 1), M=M)
            P.ball(m, (0, 0, size * 1.75), size * 0.3, tip, n=5, rings=3, squash=(0.55, 0.25, 1), M=M)
    # The candle and its flame.
    m.lathe([(0, base_z), (0.03, base_z), (0.03, base_z + 0.12), (0, base_z + 0.12)], F.mat(F.CREAM), n=8, sharp_rings=True)
    P.ball(m, (0, 0, base_z + 0.17), 0.025, F.mat('#ffb04a'), n=6, rings=4, squash=(1, 1, 1.8))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
