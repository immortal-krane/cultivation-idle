"""The bell pavilion, from art/model-refs/buildings/bellTower.png. Remade in Blender from the picture
the Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md). The sign of a sect that tempers the body.

Four round red pillars on stone feet on a paved platform, a red frame and brackets under a grey
tiled roof, a great bronze bell hung from the frame, the red striking log slung beside it, and a low
red rail between the pillars on three sides. The bell's bronze is the one colour the game leaves
alone here (buildingModels.ts, PAINTED_OF.bellTower).
"""
import math

from mathutils import Matrix

import kit
import parts as P

BRONZE = '#5f5848'


def build():
    m = kit.Model('bellTower')
    red = P.timber(P.RED)
    stone = P.flat(P.STONE_DARK)
    bronze = P.flat(BRONZE, scale=5, depth=0.16)
    post, floor, top = 2.0, 0.7, 4.3

    # The paved platform and its steps.
    m.box((-2.8, -2.8, 0), (2.8, 2.8, floor), P.stone(0.95, 0.35), skip=('bottom',))
    P.steps(m, 0, -2.8, 2.6, 2, floor, P.stone(0.85, 0.3), run=0.36, cheeks=stone)

    # Four pillars on stone feet, the frame round their heads, brackets at each corner.
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.lathe([(0, floor + 0.34), (0.2, floor + 0.34), (0.2, top), (0, top)], red['Z'], n=10, sharp_rings=True, M=Matrix.Translation((sx * post, sy * post, 0)))
            P.foot(m, sx * post, sy * post, floor - 0.01, stone, size=0.3, height=0.36)
            P.brackets(m, sx * post, sy * post, top - 0.26, red, [(-sx, 0), (0, -sy)], n=2, reach=0.5)
    for s in (-1, 1):
        m.box((-post - 0.3, s * post - 0.11, top - 0.3), (post + 0.3, s * post + 0.11, top), red['X'])
        m.box((s * post - 0.11, -post - 0.3, top - 0.3), (s * post + 0.11, post + 0.3, top), red['Y'])
    m.box((-0.13, -post, top - 0.3), (0.13, post, top - 0.02), red['Y'])

    # A low rail between the pillars at the back and both sides.
    for z in (floor + 0.4, floor + 0.75):
        m.box((-post, post - 0.05, z - 0.05), (post, post + 0.05, z + 0.05), red['X'])
        for sx in (-1, 1):
            m.box((sx * post - 0.05, -post, z - 0.05), (sx * post + 0.05, post, z + 0.05), red['Y'])

    # The bell on its hanger, banded twice.
    hang = top - 0.3
    m.lathe([(0, 0), (0.07, 0), (0.07, -0.35), (0, -0.35)], bronze, n=6, M=Matrix.Translation((0, 0, hang)))
    bell = [(0, -0.3), (0.42, -0.34), (0.66, -0.55), (0.78, -0.95), (0.84, -1.7), (0.95, -2.2), (1.0, -2.36), (0.9, -2.36), (0.78, -1.7), (0, -0.5)]
    m.lathe(bell, bronze, n=14, M=Matrix.Translation((0, 0, hang)), sharp_rings=(6, 7))
    for z in (-1.05, -1.85):
        r = 0.8 if z > -1.5 else 0.875
        m.lathe([(r, z), (r + 0.035, z), (r + 0.035, z - 0.1), (r, z - 0.1)], bronze, n=14, loop=True, sharp_rings=True, M=Matrix.Translation((0, 0, hang)))

    # The striking log, slung level beside the bell on two ropes from the frame, bronze bands on it.
    lz = hang - 1.75
    side = Matrix.Translation((1.75, 0, lz)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    m.lathe([(0, -0.95), (0.17, -0.95), (0.17, 0.95), (0, 0.95)], red['X'], n=8, sharp_rings=True, M=side)
    for s in (-0.55, 0.55):
        m.lathe([(0.175, s - 0.07), (0.2, s - 0.07), (0.2, s + 0.07), (0.175, s + 0.07)], bronze, n=8, loop=True, sharp_rings=True, M=side)
        m.box((1.75 + s - 0.02, -0.02, lz + 0.17), (1.75 + s + 0.02, 0.02, top - 0.3), P.flat('#b89a66', scale=9, depth=0.2))
    m.box((0.9, -0.09, top - 0.26), (2.75, 0.09, top - 0.08), red['X'])

    # The roof: a short ridge, hipped at both ends, the corners swept up.
    rise = 1.75
    P.roof(m, (3.4, 3.4), (0.7, 0), top - 0.08, top - 0.08 + rise, P.tile_mats(), lift=0.42, row_gap=0.46, tile_len=0.6, lapped=False)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
