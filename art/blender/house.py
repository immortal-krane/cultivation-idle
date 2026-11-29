"""The town house, from art/model-refs/buildings/house.png. Remade in Blender from the picture the
Meshy one was made from, so it stands with the newer buildings as one of them.

One storey on a block platform with two steps to the door: plaster walls in a red frame of round
pillars on stone feet, a plank double door between two red lattice windows, two more windows in each
side wall, and a grey tiled roof hipped at both ends, swept up at its corners.
"""
import kit
import parts as P


def build():
    m = kit.Model('house')
    red = P.timber(P.RED)
    plaster = P.flat(P.PLASTER)
    x, y0, y1, floor, top = 3.0, -2.3, 2.3, 0.55, 3.15

    # The block platform, and two steps up to the door between stone cheeks.
    m.box((-3.55, -2.95, 0), (3.55, 2.85, floor), P.stone(0.9, 0.28), skip=('bottom',))
    P.steps(m, 0, -2.95, 2.3, 2, floor, P.stone(0.75, 0.25), run=0.36, cheeks=P.flat(P.STONE_DARK))

    # Plaster walls in a red frame: three bays along the front, two down each side.
    P.shell(m, -x, x, y0, y1, floor, top, plaster, red, post=0.16, rail=floor + 0.85, posts_x=(-1.05, 1.05), posts_y=(0,))
    for px in (-x, -1.05, 1.05, x):
        for y in (y0, y1):
            P.foot(m, px, y, floor - 0.01, P.flat(P.STONE_DARK), size=0.22, height=0.24)
    for sx in (-1, 1):
        for y in (y0, y1):
            P.foot(m, sx * x, 0, floor - 0.01, P.flat(P.STONE_DARK), size=0.22, height=0.24)
        P.brackets(m, sx * x, y0, top - 0.21, red, [(-sx, 0)], reach=0.6)
        P.brackets(m, sx * 1.05, y0, top - 0.21, red, [(-1, 0), (1, 0)], n=2, reach=0.38)

    # The door, and a lattice window either side of it.
    P.panel(m, kit.decal('houseDoor', P.WOOD, P.door(P.WOOD, leaves=2, planks=3)), (0, y0 - 0.03, floor + 1.15), 1.75, 2.3, depth=0.07)
    window = kit.decal('houseLattice', P.RED_DARK, P.lattice(3, 3, P.RED_DARK))
    for sx in (-1, 1):
        P.panel(m, window, (sx * 2.03, y0 - 0.03, floor + 1.5), 1.35, 1.3)
        # Two in each side wall, and one each side at the back.
        for y in (-1.15, 1.15):
            P.panel(m, window, (sx * (x + 0.03), y, floor + 1.5), 1.2, 1.3, face=sx * 90)
        P.panel(m, window, (sx * 2.03, y1 + 0.03, floor + 1.5), 1.35, 1.3, face=180)

    # The roof: a ridge along the front, hipped at both ends, the corners swept up.
    # It sits on a red band of beams above the walls, so the eaves clear the windows as in the picture.
    band = 0.4
    m.box((-x - 0.06, y0 - 0.06, top - 0.02), (x + 0.06, y1 + 0.06, top + band), red['X'], skip=('bottom',))
    half, rise = (4.2, 3.5), 1.8
    eave = P.eave_for(top + band, y1, half[1], rise)
    P.roof(m, half, (2.05, 0), eave, eave + rise, P.tile_mats(), sides='FBLR', lift=0.34)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
