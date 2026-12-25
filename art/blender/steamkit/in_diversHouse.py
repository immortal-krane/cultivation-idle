"""Inside the pearl divers' house (isles.divers_house): three reed huts on one deck, each with a door of its own. The plan: plans-9-12.md."""
import parts as P
from furniture import bed, chest, lamp, mat, rack, rug, shift, stores, stove, table, tea_things, vat
from insides import House
from sectpieces import bench, counter

G = 1.7
HUTS = [((-4.6, 1.8), (3.6, 3.2), 2.55, 'house', 1.8), ((4.8, 2.4), (3.0, 2.6), 2.4, 'house', 1.2), ((3.6, -4.2), (2.6, 1.8), 2.4, 'house', 0.9)]

h = HOUSE = House('diversHouse', 'isles', wall=0.2)
h.apart = 'its deck stands in the water; the divers\' boardwalk, which the land builds, comes to the deck and not to the ground'
for (x, y), (a, b), high, use, step in HUTS:
    h.wing(use, hours=(6, 21))
    h.way_in(x, y - b, G, 1.2, 1.95, step=step, leaf='single')
    h.space(x - a + 0.2, x + a - 0.2, y - b + 0.2, y + b - 0.2, G, G + high, wall='planked7d6145_0.34')
    h.windows += [[x + s * a * 0.62, y - b, G + 1.3, 0.95, 0.8, 0] for s in (-1, 1)]


def rope(r, M, s=1.0):
    """A coil of rope."""
    for k in range(3):
        r.m.lathe([(0.16 * s, 0.07 * k), (0.27 * s, 0.07 * k), (0.27 * s, 0.07 * k + 0.06), (0.16 * s, 0.07 * k + 0.06)], mat('kitClothc2b28a'), n=12, M=M)


def family(h, r):
    z, way = G, [(-4.6, -0.8), (-4.6, 0.2)]
    stove(r, r.at(-7.35, 0.9, z, 90), w=1.5, way=way)
    r.spots[-1]['look'] = 'petitioner'
    for x in (-7.35, -5.35):
        bed(r, r.at(x, 3.7, z), w=0.9, cloth='kitCloth4f6470' if x < -6.5 else 'kitCloth3f5873', way=way + [(-6.7, 2.2) if x < -6.5 else (-5.0, 2.0)])
    M = r.at(-2.8, 1.6, z)
    table(r, M, w=1.0, d=1.0, only=(0, 1), sitters=[(1, way)])
    tea_things(r, M)
    chest(r, r.at(-3.0, 4.5, z))
    lamp(r, -2.8, 1.6, G + 2.35, drop=0.3, reach=6.0)


def drying(h, r):
    z, way = G, [(4.8, 0.3), (4.8, 1.2)]
    m = r.m
    for y, end in ((3.2, 5.7), (4.5, 7.3)):  # two lines of split fish and weed over poles; one walks round the end of the first
        for x in (2.3, end):
            m.box((x - 0.04, y - 0.04, z), (x + 0.04, y + 0.04, z + 1.85), r.brown['Z'], skip=('bottom',))
        m.box((2.2, y - 0.03, z + 1.8), (end + 0.1, y + 0.03, z + 1.86), r.brown['X'])
        for k in range(round((end - 2.5) / 0.3)):
            x = 2.55 + 0.3 * k
            m.box((x, y - 0.02, z + 1.25 - 0.08 * (k % 3)), (x + 0.16, y + 0.02, z + 1.8), mat(('kitClothc2b28a', 'kitCloth5d6b4a', 'kitClothd8cdb2')[k % 3]))
        r.solid(r.at(0, y, z), (2.2, -0.1, 0), (end + 0.1, 0.1, 1.86))
    rack(r, r.at(7.3, 1.7, z, -90), 1.9, 'basket', h=1.7, levels=3)
    vat(r, r.at(2.5, 0.6, z), 1.1)
    r.spot('stand', r.at(4.2, 2.3, z, 180), 0, 0, 0, way=way, look='miner')
    lamp(r, 6.3, 0.7, G + 2.2, drop=0.2, reach=5.0)


def gear(h, r):
    z, way = G, [(3.6, -5.4), (3.6, -4.4)]
    counter(r, r.at(4.4, -2.95, z), 2.6)
    for x in (3.6, 4.4, 5.2):  # the stones that take a diver down
        r.m.lathe([(0, 0), (0.13, 0), (0.16, 0.1), (0.1, 0.24), (0, 0.26)], mat('flata9a69c'), n=8, M=r.at(x, -2.95, z + 1.0))
    for x, s in ((1.8, 1.0), (2.4, 0.8)):
        rope(r, r.at(x, -2.95, z), s)
    r.solid(r.at(2.1, -2.95, z), (-0.6, -0.3, 0), (0.6, 0.3, 0.25))
    bench(r, r.at(1.6, -4.4, z, 90), 1.2)
    r.spot('stand', r.at(4.4, -4.0, z, 180), 0, 0, 0, way=way, look='miner')
    lamp(r, 5.6, -5.4, G + 2.2, drop=0.2, reach=4.5)


h.furnish = [family, drying, gear]
