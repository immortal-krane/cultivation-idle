"""The village smithy, from art/model-refs/buildings/smithy.png.

A workshop open at the front and one side on thick red posts: a brick forge under a sooty hood with
its chimney through the roof, an anvil on a stump, a stone water trough, a workbench.
"""
from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('smithy')
    red, wood = P.timber(P.RED), P.timber(P.WOOD_DARK)
    plaster = P.flat(P.PLASTER)
    brick = kit.stone_blocks('brick', '#8a4a38', '#4b3a34', width=0.32, row=0.13, depth=0.16)
    x, y0, y1, floor, top = 3.3, -2.5, 2.5, 0.35, 3.1

    # The paved floor.
    m.box((-3.8, -3.1, 0), (3.8, 2.9, floor), P.stone(1.0, 0.6, P.STONE_DARK), skip=('bottom',))

    # Thick square posts; plaster walls at the back and the right only.
    P.shell(m, -x, x, y0, y1, floor, top, plaster, red, open_sides='FL', post=0.2, round_posts=False, rail=1.3)
    for sx in (-1, 1):
        for y in (y0, y1):
            P.foot(m, sx * x, y, floor - 0.01, P.flat(P.STONE), size=0.26, height=0.3)
    for sx in (-1, 1):
        m.strut((sx * x, y0, top - 0.9), (sx * (x - 0.8), y0, top - 0.22), 0.14, 0.14, red['Z'])
    P.panel(m, kit.decal('smithyWindow', P.RED_DARK, P.bars(5, P.RED_DARK)), (x + 0.03, -0.4, 2.0), 1.1, 1.1, face=90)

    # The forge: a brick hearth with a dark mouth, a sooty plaster hood, a brick chimney.
    m.box((-0.7, 0.8, floor), (2.1, 2.35, 1.45), brick, skip=('bottom',))
    m.box((0.05, 0.74, 0.75), (1.35, 0.9, 1.4), P.flat('#231c1a', scale=8, depth=0.2))
    m.taper((0.7, 1.6), 1.95, top + 0.1, (2.6, 1.5), (1.3, 1.0), P.flat('#8a8073', scale=1.6, depth=0.3), skip=('bottom',))
    for sx in (-0.5, 1.9):
        m.box((sx - 0.16, 0.85, 1.4), (sx + 0.16, 1.15, 2.0), brick)
    m.box((0.28, 1.18, top), (1.12, 2.02, 5.45), brick)
    m.box((0.2, 1.1, 5.4), (1.2, 2.1, 5.6), P.flat(P.STONE_DARK))

    # The anvil on its stump.
    stump = Matrix.Translation((-1.5, -1.5, floor))
    m.lathe([(0, 0), (0.42, 0), (0.38, 0.6), (0, 0.6)], P.timber(P.WOOD_PALE)['Z'], n=9, M=stump, sharp_rings=True)
    iron = P.flat('#5d5a5e', scale=8, depth=0.12)
    m.box((-1.72, -1.62, floor + 0.6), (-1.28, -1.38, floor + 0.7), iron)
    m.box((-1.62, -1.57, floor + 0.69), (-1.38, -1.43, floor + 0.86), iron)
    m.box((-1.85, -1.64, floor + 0.85), (-1.15, -1.36, floor + 1.02), iron)
    m.taper((-0.95, -1.5), floor + 0.9, floor + 1.02, (0.06, 0.1), (0.42, 0.24), iron)

    # The water trough and the workbench.
    m.box((1.2, -2.35, floor), (2.7, -1.35, 1.05), P.stone(0.7, 0.36), skip=('bottom',))
    m.box((1.36, -2.19, 0.9), (2.54, -1.51, 1.058), kit.material('water', '#1f3038', rough=0.4))
    m.box((-3.0, 1.2, 1.2), (-1.4, 2.0, 1.3), wood['X'])
    for bx in (-2.9, -1.5):
        for by in (1.3, 1.9):
            m.box((bx - 0.06, by - 0.06, floor), (bx + 0.06, by + 0.06, 1.21), wood['Z'], skip=('bottom',))

    # The roof, gables at the sides.
    reach, rise = 3.3, 1.6
    eave = P.eave_for(top, y1, reach, rise)
    under = P.roof(m, (4.1, reach), (4.1, 0), eave, eave + rise, P.tile_mats(), sides='FB', lift=0.12, horns=False)
    for sx in (-1, 1):
        P.gable(m, sx * x, y1, top - 0.02, under, plaster, wood=red, face=sx)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
