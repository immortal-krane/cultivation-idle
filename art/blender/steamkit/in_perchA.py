"""Inside the higher houses of Nineleaf Camp (wildwood.perch). The plan: plans-9-12.md.

Its drawn front door cannot be reached: the rail touches both front corners of the house. So one goes in at the side, and the drawn door
stays shut, as it looks now. Here somebody cooks and dries herbs; in the lower houses somebody weaves.
"""
from furniture import bed, chest, lamp, rack, stove
from insides import House, storey_windows

Z = 4.6                                                      # its deck
h = HOUSE = House('perchA', 'wildwood', wall=0.2)
h.wing('house', hours=(6, 21))
h.way_in(2.54, -2.6, Z, 1.2, 1.95, face=90, step=1.2, leaf='single')
h.space(-2.34, 2.34, -4.24, -0.96, Z, Z + 2.15)
h.windows = [w for w in storey_windows((2.6, 1.9), 3, 1, Z, 2.5, door='F', at=(0, -2.6)) if w[5] != 90]
h.windows += [[2.55, -2.6 + s * 1.0, Z + 1.2, 0.7, 1.25, 90] for s in (-1, 1)]  # what the door leaves of its lattice


def furnish(h, r):
    z, way = Z, [(2.0, -2.6), (1.2, -2.6)]
    bed(r, r.at(-1.75, -2.0, z), w=1.0, cloth='kitCloth5d6b4a', way=way + [(-0.8, -2.5)])
    stove(r, r.at(0.35, -1.42, z), w=1.3, way=way)
    r.spots[-1]['look'] = 'pilgrim'
    chest(r, r.at(-1.75, -3.95, z, 180), w=0.9)
    rack(r, r.at(0.1, -4.0, z, 180), 1.6, 'herbs', h=1.7, levels=3)
    lamp(r, -1.6, -3.3, Z + 2.15, drop=0.1, reach=5.0)


h.furnish = [furnish]
