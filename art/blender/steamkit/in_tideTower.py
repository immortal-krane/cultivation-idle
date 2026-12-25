"""Inside a tide tower (coast.tide_tower): the keepers' store and stove below, their beds and the watch over it. The plan: plans-9-12.md.

Its door is drawn 1.2 m over the ground with nothing before it, and nobody can jump. The open tower gets five steps there, 1.5 m out,
in its own trim stone; the closed one is not touched. The gallery with the fire is not reached: that would take two more flights."""
from furniture import bed, chest, lamp, rack, stores, stove, table, tea_things
from insides import House

Z, UP, A = 1.2, 3.6, 2.5
STAIR = (-2.45, 1.55, 1.4, A)                                 # the opening over it
h = HOUSE = House('tideTower', 'coast', wall=0.6)
h.wing('house')
h.way_in(0, -3.1, Z, 1.2, 2.1, step=0.7, leaf='single')
h.space(-A, A, -A, A, Z, UP - 0.3, shafts=[STAIR])
h.stairs('x', (1.4, A), -1.55, 1.55, Z, UP, rails=(-1,))
h.shaft(*STAIR, UP - 0.3, UP)
h.wing('house', entry=(2.05, 1.95, UP))
h.space(-A, A, -A, A, UP, UP + 2.6, wells=[STAIR])
h.rails_round(*STAIR, UP, 'RB')
h.windows = [[0, -2.6, UP + 0.95, 0.6, 1.1, 0], [2.6, 0, UP + 0.95, 0.6, 1.1, 90], [0, 2.6, UP + 0.95, 0.6, 1.1, 180], [-2.6, 0, UP + 0.95, 0.6, 1.1, 270]]


def steps(m, cols):
    import coast
    stone = coast._trim()
    for k in range(5):
        lo, hi = (-1.0, -4.2 - 0.3 * k, -0.6), (1.0, -3.9 + (0.25 if k == 0 else 0.0) - 0.3 * k, 1.0 - 0.2 * k)
        m.box(lo, hi, stone, skip=('bottom',))
        cols.append([list(lo), list(hi)])
    return cols


def furnish(h, r):
    way = [(0, -2.2), (0, -0.4)]
    stove(r, r.at(2.1, -1.1, Z, -90), w=1.4, way=way)
    r.spots[-1]['look'] = 'miner'
    rack(r, r.at(-2.27, -0.4, Z, 90), 1.8, 'pottery', h=1.7, levels=3)
    stores(r, r.at(-1.6, -2.1, Z, 180), 1.3)
    lamp(r, 2.0, -1.1, UP - 0.3, drop=0.1, reach=5.5)


def beds(h, r):
    for x in (-2.0, 0.0):
        bed(r, r.at(x, -1.4, UP, 180), w=0.9, cloth='kitCloth3f5873', way=[(2.05, 1.95), (2.05, 0.8), (x + 0.9, -0.1)])
    M = r.at(1.8, -1.6, UP)
    table(r, M, w=0.9, d=0.9, only=(1,), seats=4)
    tea_things(r, M)
    chest(r, r.at(-2.2, 0.55, UP, 90), w=0.9)
    r.spot('stand', r.at(1.9, 0.2, UP, -90), 0, 0, 0, way=[(2.05, 1.95), (2.05, 0.8)], look='guard')
    lamp(r, 0.6, -0.4, UP + 2.6, drop=0.3, reach=6.0)


h.mend = steps
h.furnish = [furnish, beds]
