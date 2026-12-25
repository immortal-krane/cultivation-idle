"""Inside the stern house of a junk at anchor (coast.junk), the skipper's. The plan: plans-9-12.md.
The same room is in in_junk.py, in_junkRed.py and in_junkReefed.py, since each model needs a file of its name; only what is kept there differs."""
from furniture import bed, chest, desk, lamp, rack
from insides import House

DECK, Z, Y = 1.35, 1.225, 4.725                              # one steps down 12 cm from the deck: 2.1 m under the beams
h = HOUSE = House('junkReefed', 'coast', wall=0.22)
h.apart = 'the ship lies at anchor'
h.wing('house', hours=(6, 21))
h.way_in(0, Y, DECK, 1.2, 1.95, step=1.2, leaf='single')
h.space(-2.4, 2.4, Y + 0.22, 9.8, Z, 3.33, wall='planked7d6145_0.34', dark=True)
h.windows = [[s * 2.42, 10.5 * (0.55 + 0.15 * k), 2.45, 1.0, 0.9, s * 90 % 360] for s in (-1, 1) for k in range(3)]


def furnish(h, r):
    way = [(0, 5.4), (0, 6.6)]
    bed(r, r.at(-1.9, 8.65, Z), w=0.9, cloth='kitCloth7a3b34', way=way + [(-1.0, 7.5)])
    desk(r, r.at(0.6, 8.6, Z, 180), way=way)
    r.spots[-1]['look'] = 'miner'
    rack(r, r.at(2.15, 6.4, Z, -90), 1.7, 'basket', h=1.7, levels=3)
    chest(r, r.at(-2.1, 6.0, Z, 90), w=0.9)
    lamp(r, 0.6, 8.65, 3.33, drop=0.1, reach=5.5)


h.furnish = [furnish]
