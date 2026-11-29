"""The roadside inn, from art/model-refs/buildings/inn.png.

Two storeys, wider than a house: a deep porch on red pillars across the front under its own tiled
roof, a row of lattice windows upstairs, a blank board over the door and two paper lanterns.
"""
from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('inn')
    red, wood = P.timber(P.RED), P.timber(P.WOOD)
    plaster, dado = P.flat(P.PLASTER), P.stone(0.6, 0.3, P.STONE_DARK)
    x, y0, y1, floor, mid, top = 5.0, -1.4, 3.0, 0.45, 3.5, 6.1
    porch = -3.5

    # The platform and the steps up to the door.
    m.box((-5.7, -4.3, 0), (5.7, 3.4, floor), P.stone(0.9, 0.45), skip=('bottom',))
    P.steps(m, 0, -4.3, 2.6, 2, floor, P.stone(0.7, 0.2), run=0.34, cheeks=P.flat(P.STONE_DARK))

    # Two storeys of plaster in a brown frame, a stone dado round the ground floor.
    P.shell(m, -x, x, y0, y1, floor, mid, plaster, wood, post=0.15, round_posts=False, posts_x=(-1.7, 1.7))
    P.shell(m, -x, x, y0, y1, mid, top, plaster, wood, post=0.15, round_posts=False, rail=mid + 0.75, sill=False, posts_x=(-1.7, 1.7))
    m.box((-x + 0.05, y0 - 0.02, floor), (-1.15, y0 + 0.1, floor + 0.9), dado, skip=('bottom',))
    m.box((1.15, y0 - 0.02, floor), (x - 0.05, y0 + 0.1, floor + 0.9), dado, skip=('bottom',))
    for sx in (-1, 1):
        m.box((sx * x - 0.1, y0, floor), (sx * x + 0.1, y1, floor + 0.9), dado, skip=('bottom',))

    # The door, the windows either side of it, and the row of windows upstairs.
    P.panel(m, kit.decal('innDoor', P.WOOD, P.door(P.WOOD, 2, 4)), (0, y0 + 0.06, floor + 1.25), 2.1, 2.5, depth=0.07)
    win = kit.decal('innWindow', P.WOOD, P.lattice(4, 2, P.WOOD))
    for sx in (-1, 1):
        P.panel(m, win, (sx * 3.3, y0 + 0.06, floor + 1.75), 2.3, 1.15)
    for cx in (-3.3, 0, 3.3):
        P.panel(m, win, (cx, y0 + 0.06, mid + 1.55), 2.6, 1.05)

    # The porch: six red pillars on stone feet, a beam, its own roof against the wall.
    for px in (-x, -3.0, -1.15, 1.15, 3.0, x):
        m.lathe([(0, floor), (0.16, floor), (0.16, mid - 0.2), (0, mid - 0.2)], red['Z'], n=10, sharp_rings=True, M=Matrix.Translation((px, porch, 0)))
        P.foot(m, px, porch, floor - 0.01, P.flat(P.STONE_DARK), size=0.2, height=0.22)
    m.box((-x - 0.25, porch - 0.1, mid - 0.42), (x + 0.25, porch + 0.1, mid - 0.18), wood['X'])
    for sx in (-1, 1):
        m.box((sx * x - 0.09, porch, mid - 0.4), (sx * x + 0.09, y0, mid - 0.2), wood['Y'])
    tiles = P.tile_mats(under=P.WOOD_DARK, fascia=P.WOOD)
    P.roof(m, (5.7, 2.9), (5.7, 0), mid - 0.2, mid + 0.55, tiles, sides='F', at=(0, y0), lift=0.14, row_gap=0.45, tile_len=0.6)

    # The blank board over the door, and a lantern either side of it.
    P.panel(m, kit.decal('innBoard', P.WOOD_DARK, P.board()), (0, porch - 0.1, mid - 0.75), 2.6, 0.85, depth=0.08, back=True)
    for sx in (-1, 1):
        P.lantern(m, (sx * 2.05, porch, mid - 0.42), r=0.3)

    # The main roof, gables at the sides.
    cy = (y0 + y1) / 2
    reach, rise = 3.2, 1.75
    eave = P.eave_for(top, (y1 - y0) / 2, reach, rise)
    under = P.roof(m, (5.8, reach), (5.8, 0), eave, eave + rise, tiles, sides='FB', at=(0, cy), lift=0.16, row_gap=0.45, tile_len=0.6)
    for sx in (-1, 1):
        P.gable(m, sx * x, (y1 - y0) / 2, top - 0.02, under, plaster, wood=wood, face=sx, M=Matrix.Translation((0, cy, 0)))

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
