"""Chrysanthemums in a pot: a full mound of dark leaves crowned with golden ball-headed blooms, in a
blue-and-white glazed pot on a small carved stand."""
import math

from mathutils import Matrix

import kit
import fparts as F
import parts as P


def bloom(m, centre, r, gold, deep):
    """A ball chrysanthemum: rings of small petals curving in over a darker heart."""
    x, y, z = centre
    P.ball(m, centre, r * 0.65, deep, n=8, rings=5)
    for ring, (count, up) in enumerate(((10, -0.2), (8, 0.35), (6, 0.8))):
        for k in range(count):
            a = 2 * math.pi * k / count + ring * 0.3
            dx, dy = math.cos(a), math.sin(a)
            p = (x + dx * r * math.cos(up) * 0.75, y + dy * r * math.cos(up) * 0.75, z + r * math.sin(up) * 0.75)
            M = Matrix.Translation(p) @ kit.rot_z(math.degrees(a) - 90) @ Matrix.Rotation(-(1.3 - up), 4, 'X')
            P.ball(m, (0, 0, 0), r * 0.32, gold, n=4, rings=3, squash=(0.6, 0.35, 1.3), M=M)


def build():
    m = kit.Model('chrysanthemum')
    pot, blue, stand = F.mat('#e9e6dc', scale=6), F.mat('#3a5a8a', scale=6), F.mat(F.LACQUER)
    leaf, leaf2 = F.mat('#2f5a2e', scale=10, depth=0.2), F.mat('#447a38', scale=10, depth=0.2)
    gold, deep = F.mat('#e3b23c', scale=8), F.mat('#b8782a', scale=8)
    # The little stand and the pot, with a blue band.
    m.lathe([(0, 0), (0.25, 0), (0.25, 0.04), (0.22, 0.06), (0, 0.06)], stand, n=12, sharp_rings=(1, 2))
    m.lathe([(0, 0.06), (0.16, 0.06), (0.2, 0.16), (0.24, 0.34), (0.26, 0.36), (0.23, 0.36), (0, 0.33)], pot, n=14, sharp_rings=(3, 4))
    m.lathe([(0.205, 0.18), (0.218, 0.18), (0.232, 0.28), (0.218, 0.28)], blue, n=14, loop=True)
    # The mound of leaves.
    for k, (x, y, z, r) in enumerate(((0, 0, 0.45, 0.2), (0.12, 0.05, 0.42, 0.13), (-0.12, -0.04, 0.43, 0.14), (0.02, -0.12, 0.47, 0.12), (-0.04, 0.12, 0.5, 0.12))):
        P.ball(m, (x, y, z), r, leaf if k % 2 == 0 else leaf2, n=10, rings=5, squash=(1.2, 1.2, 0.8))
    # The blooms on top.
    for x, y, z in ((0, 0, 0.67), (0.15, 0.06, 0.6), (-0.15, -0.05, 0.61), (0.04, -0.16, 0.6), (-0.06, 0.15, 0.62), (0.14, -0.12, 0.55), (-0.14, 0.12, 0.55)):
        bloom(m, (x, y, z), 0.075, gold, deep)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
