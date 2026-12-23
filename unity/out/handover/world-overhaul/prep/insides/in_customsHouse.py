"""Inside the Old Customs House (redland.customs_house): the one corner of its counting room that still has a roof.

The counting room itself has no front and little roof, and is walked into as it is. Between the two posts that hold up what is
left of the roof somebody has put boards, and hung a door: behind it the counter and the ledgers have stayed dry.
The chest before the arch, and the way round behind the back wall, are as they were.
"""
from furniture import bed, books, chest, lamp
from insides import House
from sectpieces import counter

Z, TOP = 0.3, 3.05             # its floor, and the new boards' top: the old roof is at 4.9 and up here
X0, X1, Y0, Y1 = 0.88, 4.74, 1.12, 5.12
DOOR = 3.6

h = HOUSE = House('customsHouse', 'redland', wall=0.14)


def boarded(m, cols):
    """The boards between the posts, in the open model: they are seen from the yard."""
    wood = {q.name[-1]: q for q in m.mats if q.name.startswith('timber')}
    for lo, hi, grain in (((X0 - 0.06, Y0 - 0.12, Z), (X1 + 0.12, Y0, TOP), 'Z'), ((X1, Y0, Z), (X1 + 0.12, Y1 + 0.06, TOP), 'Z')):
        m.box(lo, hi, wood[grain], skip=('bottom',))
        cols.append((lo, hi))
    m.box((X0 - 0.06, Y0 - 0.2, TOP), (X1 + 0.2, Y1 + 0.06, TOP + 0.1), wood['X'])  # and boards over them
    cols.append(((X0 - 0.06, Y0 - 0.2, TOP), (X1 + 0.2, Y1 + 0.06, TOP + 0.1)))
    for z in (0.5, 1.9):
        m.box((X1 + 0.12, Y0 - 0.12, Z + z), (X1 + 0.18, Y1 + 0.06, Z + z + 0.14), wood['Z'])
    return cols


h.mend = boarded
h.wing('office')
h.way_in(DOOR, Y0 - 0.12, Z, 1.2, 2.2, leaf='single', wall=0.12)
h.space(X0, X1, Y0, Y1, Z, TOP - 0.05, wall='planked7d6145_0.34', floor='stone')


def ledgers(h, r):
    way = [(DOOR, 0.6), (DOOR, 2.7)]
    counter(r, r.at(1.9, 3.3, Z), 1.9, 'book')
    r.spot('stand', r.at(1.8, 4.05, Z), 0, 0, 0, way=[*way, (3.45, 4.15), (2.4, 4.15)], look='clerk')
    for x in (1.5, 2.65):
        books(r, r.at(x, Y1 - 0.2, Z), w=1.1, h=2.1)
    chest(r, r.at(4.2, Y1 - 0.3, Z), w=0.8)
    bed(r, r.at(X0 + 1.06, 1.68, Z, 90), w=0.9, cloth='kitCloth8f6a4a', way=[*way, (2.6, 2.6)])
    r.spot('stand', r.at(2.9, 2.55, Z, 150), 0, 0, 0, way=way, look='petitioner')
    lamp(r, 2.6, 2.7, TOP - 0.07, reach=6.0)


h.furnish = [ledgers]
