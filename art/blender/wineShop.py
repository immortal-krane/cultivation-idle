"""The wine shop, from art/model-refs/buildings/wineShop.png.

One storey: a counter open to the street under a short tiled awning, a plank door, sealed wine jars
stacked beside it, and a blank cloth banner on a pole at the corner.
"""
import kit
import parts as P


def build():
    m = kit.Model('wineShop')
    red, wood = P.timber(P.RED), P.timber(P.WOOD)
    plaster = P.flat(P.PLASTER)
    x, y0, y1, floor, top = 3.2, -2.2, 2.2, 0.45, 3.2

    # The stone footing.
    m.box((-3.5, -3.3, 0), (3.5, 2.6, floor), P.stone(0.8, 0.45), skip=('bottom',))

    # Walls in a red frame; the front is open on the left for the counter, walled on the right.
    P.shell(m, -x, x, y0, y1, floor, top, plaster, red, open_sides='F', post=0.15, round_posts=False, posts_x=(0.55, 1.75))
    m.box((1.75, y0 + 0.06, floor), (x, y0 + 0.18, top), plaster, skip=('bottom',))
    m.box((0.55, y0 + 0.06, floor + 2.35), (1.75, y0 + 0.18, top), plaster)
    P.panel(m, kit.decal('wineDoor', P.WOOD, P.door(P.WOOD, 1, 5)), (1.15, y0 + 0.12, floor + 1.17), 1.1, 2.3, depth=0.06)

    # The counter, and the shelves of jars behind it.
    m.box((-x + 0.2, y0 - 0.25, floor), (0.4, y0 + 0.3, floor + 0.95), P.planked(P.WOOD, 0.3), skip=('bottom',))
    m.box((-x + 0.05, y0 - 0.4, floor + 0.93), (0.5, y0 + 0.4, floor + 1.03), P.timber(P.WOOD_PALE)['X'])
    for z, count, size in ((1.5, 4, 0.5), (2.25, 3, 0.62)):
        m.box((-2.9, y1 - 0.75, z), (0.3, y1 - 0.2, z + 0.05), wood['X'])
        for i in range(count):
            P.jar(m, (-2.5 + 2.4 * i / (count - 1), y1 - 0.48, z + 0.05), size)

    # The awning over the counter, on two brackets.
    P.roof(m, (2.1, 1.35), (2.1, 0), 2.45, 3.05, P.tile_mats(), sides='F', at=(-1.3, y0), lift=0.06, row_gap=0.33, tile_len=0.4)
    for bx in (-3.1, 0.45):
        m.strut((bx, y0, 1.95), (bx, y0 - 1.0, 2.5), 0.09, 0.09, red['Z'])

    # The wine jars stacked by the door.
    for jx, jy, jz in ((2.2, -2.75, floor), (2.9, -2.75, floor), (2.55, -2.72, floor + 0.62)):
        P.jar(m, (jx, jy, jz), 1.0)

    # The banner on its pole at the corner.
    m.strut((x, y0, 2.62), (x, y0 - 1.05, 2.72), 0.08, 0.08, wood['Y'])
    m.box((x - 0.02, y0 - 0.95, 1.75), (x + 0.02, y0 - 0.3, 2.66), P.flat('#e8dcc0', scale=6, depth=0.06))

    # The roof, gables at the sides.
    reach, rise = 3.0, 1.5
    eave = P.eave_for(top, y1, reach, rise)
    under = P.roof(m, (3.9, reach), (3.9, 0), eave, eave + rise, P.tile_mats(), sides='FB', lift=0.16)
    for sx in (-1, 1):
        P.gable(m, sx * x, y1, top - 0.02, under, plaster, wood=red, face=sx)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
