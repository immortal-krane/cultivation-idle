"""A field scarecrow, from art/model-refs/props/scarecrow.png: a straw figure on a cross of poles, in a patched
robe and a wide conical straw hat."""
from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('scarecrow')
    pole = P.timber('#7a5a3a')
    straw = kit.painted('scarecrowStraw', '#c79a45', scale=22, depth=0.25)
    robe = kit.painted('scarecrowRobe', '#6f7f8a', scale=4, depth=0.18)
    P.pole(m, (0, 0, 0), (0, 0, 1.9), 0.045, pole['Z'])
    P.pole(m, (-0.85, 0, 1.45), (0.85, 0, 1.45), 0.04, pole['X'])
    # The robe: a body that widens to its hem, and a sleeve hanging from each arm.
    m.lathe([(0, 1.56), (0.17, 1.54), (0.24, 1.25), (0.3, 0.75), (0.26, 0.72), (0, 0.74)], robe, n=6, smooth=False, M=Matrix.Diagonal((1, 0.6, 1, 1)))
    for sx in (-1, 1):
        lo, hi = sorted((sx * 0.16, sx * 0.72))
        m.taper(((lo + hi) / 2, 0), 1.12, 1.52, (hi - lo, 0.12), (hi - lo, 0.2), robe, skip=('bottom',))
        # Straw at each cuff.
        m.lathe([(0, 0), (0.07, 0), (0.1, -0.18), (0, -0.22)], straw, n=6, M=Matrix.Translation((sx * 0.74, 0, 1.4)))
    # Two patches on the robe.
    m.box((-0.12, -0.19, 0.95), (0.06, -0.165, 1.15), P.flat('#8a6a55', scale=10, depth=0.14))
    m.box((0.05, -0.2, 1.22), (0.17, -0.15, 1.36), P.flat('#a04a3a', scale=10, depth=0.14))
    # The straw head and the wide hat.
    P.ball(m, (0, 0, 1.72), 0.17, straw, n=8)
    m.lathe([(0, 2.06), (0.46, 1.8), (0.44, 1.77), (0, 1.84)], kit.painted('scarecrowHat', '#b98a3f', scale=20, depth=0.2), n=10, sharp_rings=(1, 2))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
