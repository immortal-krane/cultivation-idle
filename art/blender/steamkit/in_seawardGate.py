"""Inside the seaward gate (fens.seaward_gate): a watchman's cell in one foot of the tower, the lamp oil in the other, each with a door on the
landward side. The arch between stays open. The plan: plans-9-12.md. The lamp room above is not reached: a foot is 1.8 m wide inside, too
narrow for a stair that turns, and the arch is in the way of a straight one."""
from furniture import bed, chest, lamp, rack, stores, vat
from insides import House
from sectpieces import bench

Z = 1.2
h = HOUSE = House('seawardGate', 'fens', wall=0.25)
for s in (1, -1):
    h.wing('house' if s > 0 else 'store', hours=(6, 21))
    h.way_in(s * 3.05, -3.6, Z, 1.2, 2.2, step=1.2, leaf='single')
    h.space(*sorted((s * 2.15, s * 3.95)), -3.35, 3.35, Z, Z + 2.6)


def watch(h, r):
    way = [(3.05, -3.0), (2.75, -1.3)]
    bed(r, r.at(3.45, 2.25, Z), w=0.9, cloth='kitCloth4f6470', way=way + [(3.1, 0.6)])
    chest(r, r.at(3.68, 0.5, Z, -90), w=0.9)
    bench(r, r.at(3.7, -0.8, Z, -90), 1.1)
    r.spot('stand', r.at(2.7, 0.2, Z), 0, 0, 0, way=way, look='guard')
    lamp(r, 2.75, 0.9, Z + 2.6, drop=0.3, reach=6.0)


def oil(h, r):
    way = [(-3.05, -3.0), (-2.75, -1.3)]
    rack(r, r.at(-3.72, -0.3, Z, 90), 2.2, 'pottery', h=1.8, levels=3)
    for y in (1.5, 2.3):
        vat(r, r.at(-3.55, y, Z), 1.0)
    stores(r, r.at(-2.95, 3.02, Z), 1.3)
    r.spot('stand', r.at(-2.75, 0.3, Z, 90), 0, 0, 0, way=way, look='pilgrim')
    lamp(r, -2.75, 0.9, Z + 2.6, drop=0.3, reach=6.0)


h.furnish = [watch, oil]
