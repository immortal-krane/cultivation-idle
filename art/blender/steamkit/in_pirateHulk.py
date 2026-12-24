"""Inside the pirates' hulk (isles.pirate_hulk): one hall in her hold, and their plunder forward. The plan: plans-9-12.md.

One goes in by the door cut in her ribs, on the low x side. Her sides slope, so the hall is a boarded room as wide as she is at the floor,
and the way in is 2 m deep. The deck above, under the sails, stays shut: today's solid box fills it."""
from furniture import chest, lamp, mat, rack, rug, stores
from insides import House
from sectpieces import banner, bench, chair, long_table, sword_rack

Z, TOP, HULL = 0.05, 2.95, 'planked7d6145_0.34'
# Her side curves in under the way, so its frame shows from outside behind the posts: the posts' own dark timber, not the deck's.
h = HOUSE = House('pirateHulk', 'isles', frame='timber5b4433', wall=2.0)
h.wing('hall')
h.way_in(-4.2, -2.5, Z, 2.0, 2.15, face=270, step=1.4, leaf='none')
h.space(-2.2, 2.2, -5.0, 6.2, Z, TOP, wall=HULL, gaps=[('F', 0, Z, 1.4, 2.2)])
h.space(-1.8, 1.8, -8.4, -5.0, Z, TOP, wall=HULL, gaps=[('B', 0, Z, 1.4, 2.2)])


def furnish(h, r):
    m, way = r.m, [(-3.4, -2.5), (-1.6, -2.5)]
    x0, x1, y0, y1, z1 = -4.2, -2.2, -3.5, -1.5, Z + 2.15    # the way through her side: boards all round
    for v, hint in (([(x0, y0, Z), (x1, y0, Z), (x1, y0, z1), (x0, y0, z1)], (0, 1, 0)), ([(x0, y1, Z), (x1, y1, Z), (x1, y1, z1), (x0, y1, z1)], (0, -1, 0)),
                    ([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], (0, 0, -1)), ([(x0, y0, Z), (x1, y0, Z), (x1, y1, Z), (x0, y1, Z)], (0, 0, 1))):
        m.add(v, [(0, 1, 2, 3)], mat(HULL), smooth=False, hint=hint)
    m.box((-4.56, -3.6, -0.42), (x0, -1.4, Z), r.dark['Y'])   # a plank for a sill, and thin boards round the way, over the
    m.box((-4.56, -3.6, z1), (x0, -1.4, z1 + 0.12), r.dark['Y'])  # dark that the closed door has behind it
    for a, b in ((-3.6, y0), (y1, -1.4)):
        m.box((-4.56, a, Z), (x0, b, z1), r.dark['Z'], skip=('bottom', 'top'))
    for y in (-1.2, 4.2):                                    # her ribs
        for s in (-1, 1):
            m.box((s * 2.12 - 0.08, y - 0.1, Z), (s * 2.12 + 0.08, y + 0.1, TOP), r.dark['Z'], skip=('bottom',))
    long_table(r, r.at(0.2, 1.4, Z, 90), 3.2, 'sword', way)
    rug(r, r.at(0, 4.5, Z + 0.016), 2.2, 1.6)
    chair(r, r.at(0, 5.5, Z), look='sword', way=way + [(-1.5, 0.0), (-1.5, 3.7), (0, 4.0)], grand=True)
    for s in (-1, 1):
        banner(r, r.at(s * 1.3, 6.13, TOP - 0.35), cloth='kitCloth7a3b34')
        chest(r, r.at(s * 1.7, 5.8, Z), w=0.8)
    sword_rack(r, r.at(1.9, -2.5, Z, -90), 1.6)
    bench(r, r.at(1.9, -4.2, Z, -90), 1.2)
    stores(r, r.at(-1.2, -8.05, Z, 180), 1.3)
    rack(r, r.at(1.55, -6.8, Z, -90), 2.0, 'cloth', h=1.8, levels=3)
    chest(r, r.at(0.3, -8.05, Z, 180), w=1.0)
    r.spot('stand', r.at(-0.6, -6.6, Z), 0, 0, 0, way=way + [(-0.2, -4.2), (0, -5.6)], look='sword')
    for y in (-2.4, 1.4, 4.6):
        lamp(r, 0.2, y, TOP, drop=0.4, reach=6.0)
    lamp(r, 0, -6.8, TOP, drop=0.4, reach=5.0)


h.furnish = [furnish]
