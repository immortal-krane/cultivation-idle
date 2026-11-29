"""An ancient bronze bell, from art/model-refs/props/crackedBell.png: taller than a man, cracked up one side,
hanging from a heavy timber frame, green with age, worn bands in relief."""
from mathutils import Matrix

import kit
import parts as P

BRONZE, PATINA = '#6f6a48', '#5f7a66'


def build():
    m = kit.Model('crackedBell')
    wood = P.timber(P.WOOD_DARK)
    bronze = P.flat(BRONZE, scale=3, depth=0.2)
    green = P.flat(PATINA, scale=3, depth=0.2)
    # The frame: two heavy posts on sleepers, braced, and the beam the bell hangs from.
    for sx in (-1, 1):
        x = sx * 1.35
        m.box((x - 0.14, -0.14, 0.18), (x + 0.14, 0.14, 3.5), wood['Z'], skip=('bottom',))
        m.box((x - 0.17, -0.9, 0), (x + 0.17, 0.9, 0.2), wood['Y'], skip=('bottom',))
        for sy in (-1, 1):
            m.strut((x, sy * 0.78, 0.18), (x, sy * 0.1, 1.2), 0.14, 0.14, wood['Z'])
    m.box((-1.7, -0.17, 3.45), (1.7, 0.17, 3.78), wood['X'])
    # The bell, hung by its loop: a domed crown, a long waist, a flared lip, bands in relief.
    top = 3.1
    bell = [(0, 0), (0.3, -0.04), (0.52, -0.22), (0.6, -0.5), (0.63, -1.3), (0.7, -1.75), (0.82, -1.98), (0.76, -2.0), (0.6, -1.7), (0, -1.66)]
    at = Matrix.Translation((0, 0, top))
    m.lathe(bell, bronze, n=14, M=at, sharp_rings=(6, 7))
    for z in (-0.55, -1.25, -1.72):
        r = 0.61 if z > -1.0 else (0.63 if z > -1.5 else 0.7)
        m.lathe([(r, z + 0.05), (r + 0.035, z + 0.04), (r + 0.035, z - 0.04), (r, z - 0.05)], green, n=14, M=at, hint=lambda c: (c.x, c.y, 0))
    m.box((-0.06, -0.14, top - 0.02), (0.06, 0.14, top + 0.36), bronze)
    # The crack up one side: a dark jagged line from the lip.
    dark = P.flat('#1d1b18', scale=8, depth=0.2)
    for x, z0, z1, y in ((0.05, 1.12, 1.5, 0.79), (-0.02, 1.48, 1.85, 0.69), (0.04, 1.83, 2.2, 0.65), (0.0, 2.18, 2.45, 0.64)):
        m.box((x - 0.022, -y - 0.012, z0), (x + 0.022, -y + 0.05, z1), dark)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
