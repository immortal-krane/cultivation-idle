"""Inside the lower houses of Nineleaf Camp (wildwood.perch). The plan: plans-9-12.md.

Its drawn front door cannot be reached: the rail touches both front corners of the house. So one goes in at the side, and the drawn door
stays shut, as it looks now. Here somebody weaves; in the higher houses somebody cooks and dries herbs.
"""
from furniture import bed, lamp, loom, rack
from insides import House, storey_windows

Z = 3.8                                                      # its deck
h = HOUSE = House('perchB', 'wildwood', wall=0.2)
h.wing('house', hours=(6, 21))
h.way_in(2.54, -2.6, Z, 1.2, 1.95, face=90, step=1.2, leaf='single')
h.space(-2.34, 2.34, -4.24, -0.96, Z, Z + 2.15)
h.windows = [w for w in storey_windows((2.6, 1.9), 3, 1, Z, 2.5, door='F', at=(0, -2.6)) if w[5] != 90]
h.windows += [[2.55, -2.6 + s * 1.0, Z + 1.2, 0.7, 1.25, 90] for s in (-1, 1)]  # what the door leaves of its lattice


def furnish(h, r):
    z, way = Z, [(2.0, -2.6), (1.2, -2.6)]
    loom(r, r.at(-1.6, -1.75, z), way=way)
    r.spots[-1]['look'] = 'pilgrim'
    bed(r, r.at(0.2, -3.75, z, 90), w=0.9, cloth='kitCloth7a3b34', way=way + [(1.2, -2.8)])
    rack(r, r.at(0.9, -1.2, z), 1.5, 'cloth', h=1.7, levels=3)
    lamp(r, -1.6, -3.6, Z + 2.15, drop=0.1, reach=5.0)


h.furnish = [furnish]
