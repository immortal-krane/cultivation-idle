"""Inside the halls on the Mother Tree's deck (wildwood.mother_tree). The plan: plans-9-12.md.

  the great hall    a hearth and mats for the sick, and a stair along the back wall to the loft under the second roof
  the side halls    herbs drying in the one, a small shrine in the other
  the watch rooms   one on each lesser tree, over the rope bridges. Their drawn doors cannot be reached past the rail, so one goes in
                    at the side, toward the bridge; the drawn ones stay shut, as they look now
It needs faults/tree-rails.patch: without it the deck has no floor at the rim, and one falls on the way to the great hall's door.
"""
from furniture import altar, bed, chest, lamp, mat, pot, rack, rug, shift, stove, table, tea_things
from insides import House, boards, roof_end, storey_windows
from sectpieces import cushion, drawers

Z, Y = 8.4, -8.2                                             # the deck, and the great hall's middle
(A, B), (C, D) = (4.6, 2.7), (3.5, 1.9)                      # its two storeys (half sizes)
V = roof_end(Z + 3.0, B, 1.3, 1.1, top=B - 0.7)              # where the second is drawn from
U, TOP, UTOP = V - 0.15, Z + 2.65, V + 2.4 - 0.35
ax, cx = A - 0.26, C - 0.26
f0, b0, f1, b1 = Y - B + 0.26, Y + B - 0.26, Y - D + 0.26, Y + D - 0.26
LANE, FOOT, HEAD = (b1 - 1.12, b1 - 0.02), -2.4, 2.02
WELL, UP = (-1.6, HEAD, b1 - 1.14, b1), (-2.35, HEAD, b1 - 1.14, b1)

h = HOUSE = House('motherTree', 'wildwood', wall=0.2)
h.windows = storey_windows((A, B), 5, 3, Z, 3.0, door='F', at=(0, Y)) + storey_windows((C, D), 5, 3, V, 2.4, at=(0, Y))

h.wing('hall', hours=(5, 22))
h.way_in(0.0, Y - B + 0.06, Z, 1.47, 2.35)
h.space(-ax, ax, f0, b0, Z, TOP, shafts=[UP])
h.shaft(*UP, TOP, U - 0.33)
h.shaft(*WELL, U - 0.33, U)
h.stairs('x', LANE, FOOT, HEAD, Z, U, rails=(-1, 1))
h.space(-cx, cx, f1, b1, U, UTOP, wells=[WELL])
h.slab(-cx, cx, f1, b1, U, holes=[WELL])
h.rails_round(*WELL, U, 'RB')
for s in (-1, 1):
    h.wing('house', hours=(5, 22))
    h.way_in(s * 7.6, 3.4 - 1.64, Z, 1.9, 1.95)
    h.space(s * 7.6 - 1.44, s * 7.6 + 1.44, 3.4 - 1.44, 3.4 + 1.44, Z, Z + 2.15)
    h.windows += storey_windows((1.7, 1.7), 1, 1, Z, 2.5, door='F', at=(s * 7.6, 3.4))

K = Z - 0.9                                                  # the lesser trees' decks
for s in (-1, 1):
    h.wing('house', hours=(5, 22))
    h.way_in(s * 26.56, -3.8, K, 1.2, 1.95, face=270 if s > 0 else 90, step=1.2, leaf='single')
    h.space(s * 28.4 - 1.64, s * 28.4 + 1.64, -5.04, -2.56, K, K + 2.1)
    beside = [w for w in storey_windows((1.9, 1.5), 1, 1, K, 2.4, door='F', at=(s * 28.4, -3.8)) if w[5] != -90 * s]
    h.windows += beside + [[s * 26.55, -3.8 + t * 0.87, K + 2.4 * 0.48, 0.4, 1.2, -90 * s] for t in (-1, 1)]  # what the door leaves of its lattice


def great(h, r):
    boards(r, UP, U - 0.33, [WELL], beams=False)              # under the loft's floor, over the stair
    z, way = Z, [(0, f0 + 0.3), (0, f0 + 1.2)]
    stove(r, r.at(ax - 0.45, -8.9, z, -90), w=1.4, way=way)
    r.spots[-1]['look'] = 'elder'
    for x in (-3.75, -2.5):  # mats for the sick
        r.m.box((x - 0.42, f0 + 0.1, z), (x + 0.42, f0 + 2.0, z + 0.09), mat('kitCloth5d6b4a'), skip=('bottom',))
        r.m.box((x - 0.3, f0 + 0.16, z + 0.09), (x + 0.3, f0 + 0.42, z + 0.19), mat('kitClothd8cdb2'))
    r.spot('stand', r.at(-1.5, -9.4, z, 90), 0, 0, 0, way=way, look='disciple')
    drawers(r, r.at(3.3, b0 - 0.26, z), w=1.5)
    pot(r, r.at(ax - 0.35, f0 + 0.35, z), 1.1)
    rug(r, r.at(0.5, -9.0, z + 0.016), 1.8, 1.6, cloth='kitCloth5d6b4a')
    lamp(r, -1.6, -8.9, TOP, drop=0.3, reach=6.0)
    lamp(r, 2.4, -9.6, TOP, drop=0.3, reach=6.0)
    # .. the loft
    bed(r, r.at(-cx + 1.06, f1 + 0.6, U, 90), w=1.0, cloth='kitCloth5d6b4a',
        way=way + [(-2.0, -8.4), (-2.8, -7.9), (-2.8, -7.13), (2.45, -7.13), (2.45, -8.2), (-0.8, -8.4), (-1.6, -8.4)])  # the stair's foot and head, and round its rail
    chest(r, r.at(cx - 0.32, f1 + 0.6, U, -90))
    table(r, r.at(0.6, f1 + 0.36, U), w=1.0, d=0.55, h=0.45, seats=0)
    lamp(r, 0.6, f1 + 0.4, UTOP, drop=0.2, reach=5.0)


def side(s):
    def furnish(h, r):
        x, z = s * 7.6, Z
        way = [(x, 2.3)]
        if s < 0:
            rack(r, r.at(x, 4.6, z), 2.4, 'herbs', h=1.8)
            for k in range(9):  # bundles hung to dry
                q = x - 1.2 + 0.3 * k
                r.m.taper((q, 4.25), z + 1.75, z + 2.1, (0.16, 0.1), (0.05, 0.05), mat(('kitCloth5d6b4a', 'kitClotha8864a')[k % 2]))
            r.spot('stand', r.at(x + 0.3, 3.5, z, 180), 0, 0, 0, way=way, look='disciple')
        else:
            altar(r, r.at(x, 4.5, z))
            cushion(r, r.at(x, 3.3, z), cloth='kitCloth5d6b4a', look='elder', way=way)
        lamp(r, x + s * 1.05, 2.4, z + 2.15, drop=0.15, reach=4.5)
    return furnish


def watch(s):
    def furnish(h, r):
        x, z = s * 28.4, K
        bed(r, r.at(x + s * 1.15, -3.8 + 0.18, z, 180), w=0.9, cloth='kitCloth5d6b4a', way=[(s * 27.1, -3.8), (s * 28.6, -3.8)])
        chest(r, r.at(x - s * 0.2, -5.04 + 0.28, z, 180), w=0.8)
        r.spot('stand', r.at(x - s * 0.3, -3.5, z, -90 * s), 0, 0, 0, way=[(s * 27.1, -3.8)], look='guard')
        lamp(r, x + s * 1.2, -4.7, z + 2.1, drop=0.1, reach=4.5)
    return furnish


h.furnish = [great, side(-1), side(1), watch(-1), watch(1)]
