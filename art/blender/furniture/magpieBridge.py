"""The magpie bridge: a carved arch of magpies, wing to wing, rising over a strip of silver river on a
jade base, cloud scrolls at either end where the Weaver and the Herdsman would stand."""
import math

from mathutils import Matrix, Vector

import kit
import fparts as F
import parts as P

W, D = 1.3, 0.5


def magpie(m, M, black, white, blue):
    """One magpie, flying along +X with its wings up, at the origin of `M`."""
    P.ball(m, (0, 0, 0), 0.05, black, n=8, rings=5, squash=(1.6, 0.85, 0.85), M=M)
    P.ball(m, (0.01, 0, -0.018), 0.04, white, n=8, rings=4, squash=(1.3, 0.8, 0.55), M=M)
    P.ball(m, (0.075, 0, 0.02), 0.03, black, n=6, rings=4, M=M)
    m.strut(M @ Vector((0.1, 0, 0.02)), M @ Vector((0.125, 0, 0.016)), 0.012, 0.01, black)
    m.strut(M @ Vector((-0.06, 0, 0.005)), M @ Vector((-0.17, 0, 0.03)), 0.035, 0.008, blue)
    for s in (-1, 1):
        root = M @ Vector((0.0, s * 0.035, 0.02))
        tip = M @ Vector((-0.04, s * 0.15, 0.08))
        m.strut(root, tip, 0.07, 0.008, black)
        m.strut(M @ Vector((-0.02, s * 0.06, 0.035)), M @ Vector((-0.045, s * 0.13, 0.07)), 0.03, 0.01, white)


def build():
    m = kit.Model('magpieBridge')
    jade, river, cloud = F.mat('#3f8f78', scale=6), F.mat('#c9d6dc', scale=8), F.mat(F.CREAM, scale=6)
    black, white, blue = F.mat('#1f2226', scale=8), F.mat('#eef0ee', scale=8), F.mat('#2f4f7a', scale=8)
    # The base: a jade slab with a silver river let into its top.
    m.box((-W / 2, -D / 2, 0), (W / 2, D / 2, 0.06), jade)
    m.box((-0.3, -D / 2 + 0.03, 0.055), (0.3, D / 2 - 0.03, 0.07), river)
    # Cloud scrolls at each end.
    for sx in (-1, 1):
        for k, (dx, dz, r) in enumerate(((0, 0.1, 0.09), (sx * -0.07, 0.07, 0.07), (sx * 0.06, 0.06, 0.06))):
            P.ball(m, (sx * 0.5 + dx, 0, dz), r, cloud, n=8, rings=5, squash=(1.3, 1.2, 0.8))
    # Nine magpies along the arch, each tilted to the curve.
    n = 9
    for i in range(n):
        t = i / (n - 1)
        x = (t - 0.5) * 0.9
        z = 0.2 + math.sin(t * math.pi) * 0.5
        slope = math.atan2(math.cos(t * math.pi) * math.pi * 0.5, 0.9)
        M = Matrix.Translation((x, (0.06 if i % 2 else -0.06), z)) @ Matrix.Rotation(-slope, 4, 'Y')
        magpie(m, M, black, white, blue)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
