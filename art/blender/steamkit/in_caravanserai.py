"""Inside a caravanserai (redland.caravanserai): the gallery's eleven rooms, where the drivers sleep over their beasts.

  the back      the master's, a room of six bunks, the common room, the keeper's by the stair, the strong room
  the left      two beds, four beds, the saddles
  the right     a merchant's, two beds, the linen

The yard, the arch and the gallery stay under the sky. Each room has a door of its own on the gallery, where one is drawn today. The
closed yard's steps hold nobody up and a post stands in their mouth: the open one makes them a quarter of a metre wider, away from the
post, gives them a slope to climb with a hand rail, opens the gallery's rail there and at the two corners, and makes the rest of it solid.
Eight are built, so all eleven rooms are one model.
"""
import math

import parts as P
from furniture import bed, chest, desk, lamp, mat, pot, rack, rug, shift, stores, stove, table, tea_things
from insides import House
from sectpieces import counter, long_table

W, D, DEEP, Z, UP = 15.0, 13.0, 5.0, 3.3, 2.9  # the closed yard's own numbers: half sizes, a range's depth, the gallery's floor, the storey
WALL, TOP = 0.2, Z + UP - 0.24
BACK, SIDE = D - 0.5 - DEEP + 1.3, W - 0.5 - DEEP + 1.3  # the rooms' fronts, on the gallery
FAR_Y, FAR_X = D - 0.5 - 0.2, W - 0.5 - 0.2             # and their back walls
B_DOOR = [-W + 0.65 + (2 * W - 1.3) / 9 * k + (2 * W - 1.0) / 18 for k in range(9)]
S_DOOR = [-D + 3.15 + 17.2 / 5 * k + 1.75 for k in range(5)]
CUTS = (-14.3, -8.06, -1.61, 4.83, 11.28, 14.3)
SIDES = ((-9.8, -3.1), (-2.9, 3.9), (4.1, 7.3))
STAIR = (8.15, 9.35, 2.8, 7.3)


class Inn(House):
    """A house whose rooms are let by the night."""
    def opened(self, spec, lod=0):
        m, sk = super().opened(spec, lod)
        for q in sk.get('insides', ()):
            q['kind'] = 'inn'
        return m, sk


h = HOUSE = Inn('caravanserai', 'redland', wall=WALL)
for k in (1, 3, 5, 7):
    h.windows.append([B_DOOR[k], BACK - 0.02, Z + 1.35, 1.5, 1.1, 0])
for s in (-1, 1):
    for k in (1, 3):
        h.windows.append([s * (SIDE - 0.02), S_DOOR[k], Z + 1.35, 1.5, 1.1, -90 * s])

h.wing('quarters')


def back(k):
    x0, x1 = CUTS[k] + (0.1 if k else 0), CUTS[k + 1] - (0.1 if k < 4 else 0)
    h.way_in(B_DOOR[2 * k], BACK, Z, 1.2, 2.2, face=0, step=0.8, leaf='single')
    h.space(x0, x1, BACK + WALL, FAR_Y, Z, TOP)


for k in (3, 0, 1, 2, 4):  # the keeper's first: a yard is known by it
    back(k)
for s in (-1, 1):
    for k, (y0, y1) in enumerate(SIDES):
        h.way_in(s * SIDE, S_DOOR[2 * k], Z, 1.2, 2.2, face=90 if s < 0 else 270, step=0.8, leaf='single')
        h.space(*sorted((s * (SIDE + WALL), s * FAR_X)), y0, y1, Z, TOP)

# .. the gallery: its rail opened at the stair and where the side galleries meet the back one, and solid everywhere else
RAIL = D - 0.5 - DEEP + 0.15
h.voids += [((STAIR[0] - 0.02, RAIL - 0.13, Z + 0.01), (SIDE - 0.01, RAIL + 0.13, Z + 1.2)), ((-SIDE + 0.01, RAIL - 0.13, Z + 0.01), (-SIDE + 1.19, RAIL + 0.13, Z + 1.2))]
solid = [((-SIDE + 1.15, RAIL - 0.05, Z), (STAIR[0], RAIL + 0.05, Z + 0.95))]
for s in (-1, 1):
    x = s * (W - 0.5 - DEEP + 0.15)
    solid.append(((x - 0.05, -D + 3.0, Z), (x + 0.05, RAIL, Z + 0.95)))
h.cols += solid
for s in (-1, 1):  # nothing keeps one from walking off the side galleries' ends today
    a, b = sorted((s * (W - 0.5 - DEEP + 0.15), s * SIDE))
    h.rail((a, -D + 3.08), (b, -D + 3.08), Z)

# .. the stair up from the yard
x0, x1, y0, y1 = STAIR
h.cols += [((x0, y0, 0.0), (x1, y1, Z), 'ramp'), ((x0, y1, Z - 0.25), (x1, y1 + 0.22, Z))]
for x in (x0, x1):
    for k in range(5):
        a, b = y0 + 0.3 + (y1 - y0 - 0.3) * k / 5, y0 + 0.3 + (y1 - y0 - 0.3) * (k + 1) / 5
        top = Z * (b - y0) / (y1 - y0)
        h.cols.append(((x - 0.04, a, max(0.0, top - 0.9)), (x + 0.04, b, top + 0.85)))
    h.cols.append(((x - 0.04, y1, Z), (x + 0.04, RAIL + 0.05, Z + 0.95)))


def wider(m, cols):
    """The drawn steps, a quarter of a metre wider to the right, in their own wood, and a board over the gap at their head."""
    on = next(f for f in m.bm.faces if all(8.0 < v.co.x + 0.15 < 9.3 and 3.0 < v.co.y < 7.32 and v.co.z < Z for v in f.verts) and f.calc_center_median().z > 0.1)
    what = m.mats[on.material_index]
    P.steps(m, (9.1 + x1) / 2, y1, x1 - 9.1, 14, Z, what, run=0.3)
    m.box((x0, y1 - 0.02, Z - 0.2), (x1, y1 + 0.21, Z), what)
    return cols


h.mend = wider


def hand_rails(r):
    for x in (x0, x1):
        foot, head = (x, y0 + 0.35, 0.95), (x, y1 + 0.1, Z + 0.92)
        r.m.strut(foot, head, 0.08, 0.07, r.red['Y'])
        for k in range(5):
            y = y0 + 0.35 + (y1 + 0.1 - y0 - 0.35) * k / 4
            z = 0.95 + (Z + 0.92 - 0.95) * k / 4
            r.m.box((x - 0.045, y - 0.045, max(0.0, z - 1.05)), (x + 0.045, y + 0.045, z), r.red['Z'], skip=('bottom',))


h._draw(hand_rails)


# -- what stands in the rooms ---------------------------------------------------------------------------------------

def bunk(r, M, cloth, way):
    """Two beds one over the other, for people who will be gone in the morning."""
    bed(r, M, w=0.95, cloth=cloth, way=way)
    t = r.dark
    for sx in (-1, 1):
        for y in (-0.975, 0.975):
            r.m.box((sx * 0.425 - 0.05, y - 0.05, 0.5), (sx * 0.425 + 0.05, y + 0.05, 1.9), t['Z'], M=M)
        r.m.box((sx * 0.475 - 0.03, -1.02, 1.3), (sx * 0.475 + 0.03, 1.02, 1.52), t['Y'], M=M)
    r.m.box((-0.45, -1.0, 1.34), (0.45, 1.0, 1.42), r.brown['X'], M=M)
    r.m.box((-0.42, -0.95, 1.42), (0.42, 0.5, 1.52), mat(cloth), M=M)
    r.m.box((-0.25, 0.6, 1.42), (0.25, 0.9, 1.52), mat('kitClothc2b28a'), M=M)
    r.solid(M, (-0.48, -1.02, 1.3), (0.48, 1.02, 1.9))


def bundle(r, x, y, cloth, s=1.0):
    """A driver's belongings, tied in a cloth."""
    M = r.at(x, y, Z, r.rnd.uniform(0, 90))
    r.m.lathe([(0, 0), (0.2 * s, 0), (0.25 * s, 0.12 * s), (0.16 * s, 0.25 * s), (0.04 * s, 0.29 * s), (0.08 * s, 0.36 * s), (0, 0.33 * s)], mat(cloth), n=8, M=M)


def saddle(r, x, y, z, along, cloth):
    """A pack saddle over a rail: a pad bent over it, and a raised rim before and behind."""
    ux, uy = (1, 0) if along == 'x' else (0, 1)
    for u, rad, what in ((-0.2, 0.05, 'flat7a5a3a'), (0.2, 0.05, 'flat7a5a3a'), (-0.08, 0.075, cloth), (0.06, 0.075, cloth)):
        arc = []
        for k in range(9):
            a = math.pi * (k / 8)
            side, up = 0.24 * math.cos(a), 0.2 * math.sin(a) + (0.06 if abs(u) == 0.2 else 0)
            arc.append(((x + ux * u + uy * side, y + uy * u + ux * side, z - 0.1 + up), rad))
        r.m.tube(arc, mat(what), n=6, cap_start=True, cap_end=True)


def rooms(h, r):
    # one turns only when past the open leaf, 1.5 m in
    def door(k):
        return [(B_DOOR[2 * k], BACK - 0.6), (B_DOOR[2 * k], BACK + 1.5)]

    def side(s, k):
        return [(s * (SIDE - 0.6), S_DOOR[2 * k]), (s * (SIDE + 1.5), S_DOOR[2 * k])]
    y = FAR_Y

    # .. the keeper, by the stair: a counter across the way in, and the bed behind it
    counter(r, r.at(7.5, 10.1, Z, -90), 1.4)
    tea_things(r, r.at(7.5, 9.9, Z), h=1.0, cups=2)
    r.spot('keep', r.at(8.3, 10.1, Z, -90), 0, 0, 0, way=[*door(3), (6.3, 11.4), (8.2, 11.4)], look='host')
    bed(r, r.at(10.0, y - 0.62, Z, -90), w=1.05, cloth='kitCloth5d6b55', way=[*door(3), (6.3, 11.4), (8.4, 11.4)])
    rack(r, r.at(5.2, 10.8, Z, 90), 1.6, 'mixed', h=1.8)
    chest(r, r.at(10.75, 9.9, Z, -90), w=0.85)
    lamp(r, 7.0, 11.7, TOP, drop=0.3, reach=6.0)  # off to the side: it hung before the keeper's face

    # .. the master of a caravan: a bed to himself and somewhere to write
    master = [door(0)[0], (B_DOOR[0] + 0.3, BACK + 0.6), (-12.4, BACK + 1.55)]
    bed(r, r.at(-13.55, y - 1.06, Z), w=1.4, cloth='kitCloth7a3b34', canopy=True, way=master)
    desk(r, r.at(-10.3, 11.1, Z, 0), way=[*master, (-11.5, 11.7)])
    rug(r, r.at(-11.6, 10.1, Z + 0.016), 2.2, 1.3)
    chest(r, r.at(-8.55, 11.5, Z, -90), w=1.0)
    lamp(r, -11.2, 10.4, TOP, drop=0.3, reach=5.5)

    # .. the drivers, six of them
    for k, cloth in enumerate(('kitCloth5f6e7a', 'kitCloth8f6a4a', 'kitCloth5d6b55')):
        bunk(r, r.at(-7.35 + 1.95 * k, y - 1.04, Z), cloth, door(1))
        bundle(r, -6.45 + 1.95 * k, y - 0.4, ('kitClothb8954e', 'kitCloth4f6470', 'kitCloth8f4a3c')[k])
    bundle(r, -2.2, 9.35, 'kitCloth4f6650', 1.3)
    lamp(r, -4.6, 9.9, TOP, drop=0.3, reach=5.5)

    # .. the common room: the one fire up here, and a table for whoever is still awake
    stove(r, r.at(-0.62, y - 0.44, Z), w=1.25, way=[*door(2), (-0.5, 10.6)])
    long_table(r, r.at(2.65, 10.45, Z), 2.4, None, [*door(2), (0.9, 10.4)])
    rack(r, r.at(-1.25, 10.1, Z, 90), 1.0, 'pottery', h=1.7)
    lamp(r, 0.4, 10.4, TOP, drop=0.3, reach=6.5)
    lamp(r, 3.2, 10.9, TOP, drop=0.3, reach=5.0)

    # .. the strong room: what merchants would rather not sleep beside
    for x, z in ((11.95, 0), (13.1, 0), (12.5, 0.51)):
        chest(r, r.at(x, y - 0.3, Z + z), w=1.0, woods=r.dark)
    chest(r, r.at(FAR_X - 0.28, 10.2, Z, -90), w=1.0, woods=r.dark)
    rack(r, r.at(11.65, 10.9, Z, 90), 1.3, 'box', h=1.7)

    # .. the left: two beds, four, and the saddles over the stalls they belong to
    def beds(s, k, cloths, tiers=False):
        a, b = SIDES[k]
        for q, cloth in zip((a + 0.62, b - 0.62), cloths):
            M = r.at(s * (FAR_X - 1.06), q, Z, 90 if s < 0 else -90)
            bunk(r, M, cloth, side(s, k)) if tiers else bed(r, M, w=1.0, cloth=cloth, way=side(s, k))
    beds(-1, 0, ('kitCloth5f6e7a', 'kitCloth8f6a4a'))
    beds(-1, 1, ('kitCloth5d6b55', 'kitCloth4f6470'), tiers=True)
    for s, k in ((-1, 0), (-1, 1), (1, 1)):
        mid = sum(SIDES[k]) / 2
        chest(r, r.at(s * (FAR_X - 0.28), mid + 0.2, Z, 90 if s < 0 else -90), w=0.85, woods=r.brown)
        lamp(r, s * 12.3, mid, TOP, drop=0.3, reach=5.0)
    bundle(r, -11.5, 3.3, 'kitCloth8f4a3c')
    bundle(r, -11.5, -9.3, 'kitClothb8954e')
    for z in (0.75, 1.55):
        P.pole(r.m, (-13.75, 4.2, Z + z), (-13.75, 7.2, Z + z), 0.055, r.brown['Y'], n=6)
        for q, cloth in ((4.75, 'kitCloth7a3b34'), (5.7, 'kitClotha8864a'), (6.65, 'kitCloth3f5873')):
            saddle(r, -13.75, q, Z + z, 'y', cloth)
    for q in (4.25, 7.15):
        r.m.box((-13.82, q - 0.05, Z), (-13.68, q + 0.05, Z + 1.75), r.dark['Z'])
    r.cols.append([-14.1, 4.2, Z, -13.45, 7.2, Z + 1.8])

    # .. the right: a merchant's, two beds, the linen
    bed(r, r.at(FAR_X - 1.06, -9.0, Z, -90), w=1.4, cloth='kitCloth3f5873', way=[side(1, 0)[0], (SIDE + 0.6, S_DOOR[0] + 0.3), (SIDE + 1.55, S_DOOR[0] + 0.35)])
    rug(r, r.at(12.5, -6.2, Z + 0.016), 2.0, 2.4, cloth='kitCloth3f5873')
    table(r, r.at(12.6, -5.9, Z), w=0.8, d=0.8, seats=2, woods=r.dark)
    tea_things(r, r.at(12.6, -5.9, Z), cups=2)
    chest(r, r.at(FAR_X - 0.3, -7.4, Z, -90), w=1.1)
    chest(r, r.at(13.4, -3.4, Z), w=1.1)
    pot(r, r.at(11.45, -3.5, Z), 1.0)
    lamp(r, 12.5, -7.0, TOP, drop=0.3, reach=5.0)
    beds(1, 1, ('kitCloth8f6a4a', 'kitCloth5f6e7a'))
    rack(r, r.at(FAR_X - 0.24, 5.7, Z, -90), 2.6, 'cloth', h=1.9)
    stores(r, r.at(12.6, 7.0, Z), w=1.2)

    for x, q in ((12.8, 10.4), (-12.4, 5.7), (12.4, 5.7)):  # the strong room, the saddles, the linen
        lamp(r, x, q, TOP, drop=0.3, reach=4.5)


h.furnish = [rooms]
