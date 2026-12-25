"""Inside the stilt house B (willow.stilt_house): a family's room, with a table. The plan: plans-9-12.md."""
from furniture import bed, chest, lamp, stove, table, tea_things, vat
from insides import House

F = 1.15                                                     # its deck
A, Y0, Y1 = 4.3 - 0.8, -3.9 + 2.4, 3.9 - 0.5                    # the room, from the recipe's own numbers
h = HOUSE = House('stiltHouseB', 'willow', wall=0.2)
h.apart = 'it stands in the lake; its gangway comes down to the shore, whose height the land gives'
h.wing('house', hours=(6, 21))
h.way_in(0, Y0, F, 1.2, 1.95, step=1.2, leaf='single')
h.space(-A + 0.2, A - 0.2, Y0 + 0.2, Y1 - 0.2, F, F + 2.12, wall='planked7d6145_0.34', dark=True)
h.windows = [[s * A * 0.66, Y0, F + 1.45, 0.8, 0.9, 0] for s in (-1, 1)] + [[s * A, (Y0 + Y1) / 2, F + 1.45, 1.0, 0.9, s * 90 % 360] for s in (-1, 1)]


def furnish(h, r):
    z, way = F, [(0, Y0 + 0.6), (0, Y0 + 1.9)]
    for x in (-2.8, -0.95):
        bed(r, r.at(x, 2.1, z), w=0.9, cloth='kitCloth3f5873' if x < -2 else 'kitCloth4f6470', way=way + [(-1.9, 0.8) if x < -2 else (-0.2, 0.7)])
    stove(r, r.at(0.85, 2.75, z), w=1.4, way=way)
    r.spots[-1]['look'] = 'petitioner'
    M = r.at(2.3, 0.4, z)
    table(r, M, w=0.9, d=0.9, only=(0, 1), sitters=[(1, way)])
    tea_things(r, M)
    vat(r, r.at(2.6, 2.75, z), 1.0)
    chest(r, r.at(-2.6, -1.0, z, 180), w=0.9)
    lamp(r, 2.3, 0.4, F + 2.12, drop=0.1, reach=5.0)
    lamp(r, -0.95, 1.7, F + 2.12, drop=0.1, reach=4.5)


h.furnish = [furnish]
