"""The treasure stand: a turned jade column on a bronze foot, carrying a shallow bronze dish with a lotus
rim. The room hangs the treasure's light above the dish (RoomMode.tsx TreasureOrb, at 1.4 m), so the
dish stays near the top of the 1.1 m piece."""
from mathutils import Matrix

import kit
import fparts as F
import parts as P


def build():
    m = kit.Model('stand')
    bronze, jade = F.mat(F.BRONZE), F.mat('#3f9c80', scale=7)
    # A stepped round foot.
    m.lathe([(0, 0), (0.33, 0), (0.33, 0.06), (0.28, 0.09), (0.22, 0.13), (0.2, 0.17), (0, 0.17)], bronze, n=16, sharp_rings=(1, 2, 3))
    # The column, swelling a little, with collars.
    m.lathe([(0.09, 0.16), (0.11, 0.3), (0.12, 0.55), (0.1, 0.8), (0.085, 0.92)], jade, n=12)
    for z in (0.2, 0.55, 0.88):
        m.lathe([(0.1, z - 0.025), (0.14, z - 0.02), (0.14, z + 0.02), (0.1, z + 0.025)], bronze, n=12, loop=True)
    # The dish: a lotus cup under a shallow bowl.
    m.lathe([(0.08, 0.9), (0.16, 0.93), (0.26, 0.99), (0.33, 1.05), (0.34, 1.1), (0.3, 1.08), (0.22, 1.04), (0, 1.03)], bronze, n=16, sharp_rings=(4,))
    # Gilt lotus petals cupping the dish, leaning out.
    gilt = F.mat(F.GOLD, scale=8)
    for k in range(10):
        M = kit.rot_z(k * 36 + 18) @ Matrix.Translation((0, 0.2, 0.95)) @ Matrix.Rotation(-0.7, 4, 'X')
        P.ball(m, (0, 0, 0.06), 0.07, gilt, n=6, rings=3, squash=(0.8, 0.28, 1.3), M=M)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
