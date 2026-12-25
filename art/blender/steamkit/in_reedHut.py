"""Inside a fowler's reed hut (mire.reed_hut): one room to sleep, cook and mend snares in. The plan: plans-9-12.md."""
from furniture import bed, chest, lamp, rack, stove
from insides import House

Z = 1.7                                                      # its deck
h = HOUSE = House('reedHut', 'mire', wall=0.2)
h.apart = 'its deck stands on posts in the marsh, and its ladder goes down into the water'
h.wing('house', hours=(6, 21))
h.way_in(0.5, -1.2, Z, 1.2, 1.95, step=1.0, leaf='single')
h.voids[0] = ((-0.1, -1.29, Z), (1.1, -0.999, Z + 1.95))          # no further out than the drawn door: the thatch hangs low before it
h.space(-2.0, 2.0, -1.0, 2.0, Z, Z + 2.12, wall='planked7d6145_0.34', dark=True)


def furnish(h, r):
    z, way = Z, [(0.5, -0.6), (0.5, 0.4)]
    bed(r, r.at(-1.5, 0.95, z), w=0.9, cloth='kitCloth5d6b4a', way=way + [(-0.6, 0.5)])
    stove(r, r.at(0.5, 1.55, z), w=1.2, way=way)
    r.spots[-1]['look'] = 'petitioner'
    rack(r, r.at(1.75, 0.35, z, -90), 1.3, 'basket', h=1.6, levels=3)
    chest(r, r.at(-1.4, -0.72, z, 180), w=0.8)
    lamp(r, -1.45, 0.9, Z + 2.12, drop=0.1, reach=4.5)


h.furnish = [furnish]
