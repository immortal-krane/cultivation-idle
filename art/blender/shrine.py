"""The small shrine, from art/model-refs/buildings/shrine.png. Remade in Blender from the picture the
Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md).

Four red posts on stone feet on a paved platform with two steps, a red frame and brackets under a
grey tiled roof that rises to a stone finial, and a stone altar under it with a bronze censer.
The censer's bronze is the one colour the game leaves alone (buildingModels.ts, PAINTED_OF.shrine).
"""
from mathutils import Matrix

import kit
import parts as P

BRONZE = '#7f6a4b'


def build():
    m = kit.Model('shrine')
    red = P.timber(P.RED)
    stone = P.flat(P.STONE_DARK)
    post, floor, top = 1.3, 0.55, 3.2

    # The paved platform and its two steps.
    m.box((-1.8, -1.8, 0), (1.8, 1.8, floor), P.stone(0.9, 0.28), skip=('bottom',))
    P.steps(m, 0, -1.8, 2.2, 2, floor, P.stone(0.75, 0.25), run=0.34)

    # Four square posts on stone feet, a beam round their heads, brackets at each corner.
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * post - 0.13, sy * post - 0.13, floor), (sx * post + 0.13, sy * post + 0.13, top), red['Z'], skip=('bottom',))
            P.foot(m, sx * post, sy * post, floor - 0.01, stone, size=0.24, height=0.3)
            P.brackets(m, sx * post, sy * post, top - 0.22, red, [(-sx, 0), (0, -sy)], n=2, reach=0.42)
    for s in (-1, 1):
        m.box((-post - 0.22, s * post - 0.09, top - 0.26), (post + 0.22, s * post + 0.09, top), red['X'])
        m.box((s * post - 0.09, -post - 0.22, top - 0.26), (s * post + 0.09, post + 0.22, top), red['Y'])

    # The altar, and the bronze censer on it.
    m.box((-0.75, 0.05, floor), (0.75, 0.95, floor + 0.62), P.stone(0.75, 0.31), skip=('bottom',))
    m.box((-0.85, -0.03, floor + 0.62), (0.85, 1.03, floor + 0.76), stone)
    bronze = P.flat(BRONZE, scale=6, depth=0.14)
    at = Matrix.Translation((0, 0.5, floor + 0.76))
    for lx, ly in ((-0.14, -0.1), (0.14, -0.1), (0, 0.15)):
        m.box((lx - 0.035, 0.5 + ly - 0.035, floor + 0.76), (lx + 0.035, 0.5 + ly + 0.035, floor + 0.9), bronze, skip=('bottom',))
    m.lathe([(0, 0.12), (0.2, 0.13), (0.3, 0.24), (0.29, 0.36), (0.32, 0.38), (0.32, 0.42), (0.25, 0.42), (0.24, 0.3), (0, 0.27)], bronze, n=10, M=at, sharp_rings=(3, 4, 5, 6))
    for sx in (-1, 1):
        m.box((sx * 0.33 - 0.03, 0.44, floor + 1.14), (sx * 0.33 + 0.03, 0.56, floor + 1.34), bronze)

    # The roof: four slopes rising to a point, swept up at the corners, a stone finial on top.
    rise = 1.45
    P.roof(m, (2.2, 2.2), (0.16, 0.16), top - 0.1, top - 0.1 + rise, P.tile_mats(), lift=0.34)
    peak = top - 0.1 + rise
    m.box((-0.24, -0.24, peak - 0.06), (0.24, 0.24, peak + 0.16), stone)
    m.box((-0.15, -0.15, peak + 0.16), (0.15, 0.15, peak + 0.36), stone)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
