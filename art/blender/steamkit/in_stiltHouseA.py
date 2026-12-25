"""Inside the stilt house A (willow.stilt_house): one fisher's room. The plan: plans-9-12.md."""
from furniture import bed, chest, lamp, rack, stove
from insides import House

F = 1.15                                                     # its deck
A, Y0, Y1 = 3.5 - 0.8, -3.5 + 2.4, 3.5 - 0.5                    # the room, from the recipe's own numbers
h = HOUSE = House('stiltHouseA', 'willow', wall=0.2)
h.apart = 'it stands in the lake; its gangway comes down to the shore, whose height the land gives'
h.wing('house', hours=(6, 21))
h.way_in(0, Y0, F, 1.2, 1.95, step=1.2, leaf='single')
h.space(-A + 0.2, A - 0.2, Y0 + 0.2, Y1 - 0.2, F, F + 2.12, wall='planked7d6145_0.34', dark=True)
h.windows = [[s * A * 0.66, Y0, F + 1.45, 0.8, 0.9, 0] for s in (-1, 1)] + [[s * A, (Y0 + Y1) / 2, F + 1.45, 1.0, 0.9, s * 90 % 360] for s in (-1, 1)]


def furnish(h, r):
    z, way = F, [(0, Y0 + 0.6), (0, Y0 + 1.9)]
    bed(r, r.at(-2.0, 1.7, z), w=0.9, cloth='kitCloth3f5873', way=way + [(-1.1, 0.8)])
    stove(r, r.at(0.3, 2.35, z), w=1.4, way=way)
    r.spots[-1]['look'] = 'petitioner'
    rack(r, r.at(2.25, 0.9, z, -90), 1.7, 'basket', h=1.7, levels=3)
    chest(r, r.at(-1.9, -0.6, z, 180), w=0.9)
    lamp(r, -1.95, 1.5, F + 2.12, drop=0.1, reach=5.0)


h.furnish = [furnish]
