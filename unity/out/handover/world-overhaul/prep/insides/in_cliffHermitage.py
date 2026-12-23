"""Inside the hermit's hut over the drop (cloudland.cliff_hermitage): one room. A bed, a lamp, a kettle, a cushion at the
window, and a shelf of what was carried up here one load at a time."""
from furniture import bed, books, chest, lamp, stove, table, tea_things
from insides import House
from sectpieces import BLUE, cushion

Z, TOP, DOOR = 1.0, 3.2, 1.15
X, Y0, Y1 = 2.42, -1.72, 1.92

h = HOUSE = House('cliffHermitage', 'cloudland', frame='timber9c3027', wall=0.18)
h.windows += [[-1.4, -1.9, Z + 1.4, 1.5, 1.2, 0]]
h.wing('house')
h.way_in(DOOR, -1.9, Z, 1.2, 2.1, leaf='single')
h.space(-X, X, Y0, Y1, Z, TOP)


def hermit(h, r):
    door = [(DOOR, -3.0), (DOOR, -0.4)]
    bed(r, r.at(-X + 1.06, Y1 - 0.52, Z, 90), w=0.95, cloth='kitCloth5f6e7a', way=[*door, (-0.6, 0.3)])
    stove(r, r.at(1.75, Y1 - 0.44, Z), w=1.1)
    T = r.at(-1.45, -1.2, Z)
    table(r, T, w=0.9, d=0.7, h=0.6, seats=0)
    tea_things(r, T, h=0.6, cups=1)
    cushion(r, r.at(-1.45, -0.45, Z, 0), BLUE, look='pilgrim', way=[*door, (0.0, -0.4)])
    books(r, r.at(0.45, Y1 - 0.2, Z), w=0.9, h=1.7)
    chest(r, r.at(X - 0.3, -0.1, Z, -90), w=0.8)
    lamp(r, -1.45, -1.25, TOP, drop=0.3, reach=5.0)


h.furnish = [hermit]
