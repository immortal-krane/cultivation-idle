"""Willow in a vase: a pale celadon vase, high-shouldered and narrow-necked, with a few willow withies
arching out of it and hanging their long thin leaves."""
import math

from mathutils import Matrix, Vector

import kit
import fparts as F
import parts as P


def build():
    m = kit.Model('willowVase')
    celadon = F.mat('#a9c4b0', scale=7)
    twig, leaf, pale = F.mat('#6b5a3a', scale=10), F.mat('#6e9a46', scale=10), F.mat('#9bbf63', scale=10)
    # The vase on a small wooden foot.
    m.lathe([(0, 0), (0.14, 0), (0.14, 0.04), (0, 0.04)], F.mat(F.LACQUER), n=12, sharp_rings=True)
    m.lathe([(0, 0.04), (0.1, 0.04), (0.12, 0.08), (0.17, 0.26), (0.19, 0.38), (0.15, 0.46), (0.07, 0.5), (0.055, 0.58), (0.07, 0.62), (0.05, 0.62), (0.04, 0.55), (0, 0.54)], celadon, n=14)
    # Withies: up out of the neck, over and down.
    rng = [(-30, 0.42, 0.24), (40, 0.5, 0.22), (150, 0.38, 0.22), (220, 0.48, 0.24), (95, 0.3, 0.18)]
    for k, (deg, rise, reach) in enumerate(rng):
        a = math.radians(deg)
        d = Vector((math.cos(a), math.sin(a), 0))
        pts = [Vector((0, 0, 0.5)), Vector((0, 0, 0.62)) + d * 0.04, Vector((0, 0, 0.62 + rise)) + d * reach * 0.4,
               Vector((0, 0, 0.62 + rise * 0.92)) + d * reach * 0.8, Vector((0, 0, 0.5 + rise * 0.15)) + d * reach]
        m.tube([(tuple(p), 0.008 - i * 0.001) for i, p in enumerate(pts)], twig, n=4, cap_end=True)
        # Long thin leaves along the falling part, hanging.
        for j in range(6):
            t = 0.35 + j * 0.12
            i0 = min(int(t * 4), 3)
            f = t * 4 - i0
            at = pts[i0].lerp(pts[i0 + 1], f)
            side = d.cross(Vector((0, 0, 1))) * (0.02 if j % 2 else -0.02)
            M = Matrix.Translation(at + side) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(0.3 * (1 if j % 2 else -1), 4, 'X')
            P.ball(m, (0, 0, -0.07), 0.05, pale if (j + k) % 3 == 0 else leaf, n=4, rings=3, squash=(0.1, 0.04, 1.5), M=M)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
