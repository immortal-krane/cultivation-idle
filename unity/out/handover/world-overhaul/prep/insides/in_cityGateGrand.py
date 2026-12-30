"""Inside a great gate of the city (landmarks.city_gate): four floors, and the wall's top. The door is on the city's side (+y), in
the right-hand bastion, and never on the road.

  the guardroom   the guard's table and stove; behind a wall, the toll office
  the barracks    four beds, a chest to each man
  the arsenal     blades, arrows, oil
  the hall        over the arch, as wide as the road and wider: the captain's table with the country in little on it. It is open
                  to the roof's own windows, and a door at its far end gives out on the top of the left bastion, between the merlons

The way under the arch (x -5 to 5) is not touched. The red gate (in_redGate.py) is this one in its own stone.
"""
import insides
import parts as P
from furniture import bed, chest, desk, lamp, mat, rack, rug, stores, stove, table, tea_things
from insides import House, storey_windows
from sectpieces import BLUE, RED, banner, bench, chair, map_table, notices, stacks, sword_rack

X0, X1, Y = 7.4, 17.6, 5.2                                    # the bastion's inside
FLOORS, TOPS = (0.12, 3.6, 7.0, 10.37), (3.3, 6.7, 9.6, 13.35)
HX, HY = 8.74, 3.04                                           # the hall's
UX, UY, UPPER, ROOF = 7.34, 2.04, 14.48, 16.75                 # its open middle, up into the second storey
DOOR = 14.0
A, WAY_A = (16.35, 17.55), (16.35, 17.55, -2.75, 0.9)         # the three stairs: each one's lane, and the opening it comes up in
B, WAY_B = (-5.15, -3.95), (11.2, 14.95, -5.15, -3.95)  # long enough that a head coming down clears the floor's edge
C, WAY_C = (7.5, 8.62), (7.5, 8.62, -2.35, 1.95)


def gate(name, set_, stone, cloths, step='stonea6a196_1.6_0.6_0'):  # `step`: the stone of the step outside. It must be on the shared sheet, as every colour of a room
    h = House(name, set_, wall=0.26)
    h.windows += [w for w in storey_windows((9.0, 3.3), 5, 2, 10.35, 3.4, door='B') if not (w[5] == -90 and w[1] > 0)]
    h.windows += storey_windows((7.6, 2.3), 5, 2, UPPER, 2.7)
    Z, F1, F2, F3 = FLOORS

    h.wing('hall')  # no hours: whoever stands on the wall's top would be locked out up there
    h.way_in(DOOR, 6.08, Z, 1.8, 2.5, face=180, wall=6.08 - Y)
    h.space(X0, X1, -Y, Y, Z, TOPS[0], wall=stone, floor='stone', shafts=[WAY_A])
    h.wall_y(-Y, Y, 11.6, Z, TOPS[0], gaps=[(2.6, 1.3)])
    h.stairs('y', A, -3.6, 0.9, Z, F1, rails=(-1,))
    h.shaft(*WAY_A, TOPS[0], F1)
    h.space(X0, X1, -Y, Y, F1, TOPS[1], wells=[WAY_A], shafts=[WAY_B])
    h.rails_round(*WAY_A, F1, 'B')
    h.stairs('x', B, 15.6, 11.2, F1, F2, rails=(1,))
    h.shaft(*WAY_B, TOPS[1], F2)
    h.space(X0, X1, -Y, Y, F2, TOPS[2], wall=stone, wells=[WAY_B], shafts=[WAY_C])
    h.rails_round(*WAY_B, F2, 'L')
    h.stairs('y', C, -2.4, 1.95, F2, F3)
    h.shaft(*WAY_C, TOPS[2], F3)

    h.way_in(-8.94, 1.65, F3, 1.3, 2.3, face=270, wall=8.94 - HX)  # out on the wall
    h.space(-HX, HX, -HY, HY, F3, TOPS[3], wells=[WAY_C], shafts=[(-UX, UX, -UY, UY)])
    h.rails_round(*WAY_C, F3, 'B')
    h.shaft(-UX, UX, -UY, UY, TOPS[3], ROOF)  # for light, not for a stair: try.sh says a floor lies across it, and that is its ceiling
    h.wings[-1]['spaces'].append(((-UX, -UY, UPPER), (UX, UY, ROOF)))

    # What stops one up there: the gate's foot of stone and a step to it, the parapets, the watch houses.
    h.cols += [((-9.5, -3.8, 10.0), (-8.94, 3.8, 10.35)), ((-9.95, 0.8, 10.0), (-9.5, 2.5, 10.18))]
    for s in (-1, 1):
        a, b = sorted((s * 7.0, s * 18.0))
        h.cols += [((a, -5.5, 10.0), (b, -5.05, 11.6)), ((a, 5.05, 10.0), (b, 5.5, 11.6))]
        a, b = sorted((s * 17.55, s * 18.0))
        h.cols.append(((a, -5.5, 10.0), (b, 5.5, 11.6)))
        a, b = sorted((s * 6.7, s * 7.0))
        h.cols += [((a, -5.5, 10.0), (b, -4.05, 11.6)), ((a, 4.05, 10.0), (b, 5.5, 11.6))]
        h.cols.append(((s * 14.1 - 1.95, -1.95, 10.0), (s * 14.1 + 1.95, 1.95, 12.7)))
    h.cols += [((-7.0, -4.5, 10.0), (7.0, -4.05, 11.6)), ((-7.0, 4.05, 10.0), (7.0, 4.5, 11.6))]
    h.furnish = [lambda h, r: guard(h, r, cloths, step)]
    return h


def guard(h, r, cloths, step):
    Z, F1, F2, F3 = FLOORS
    door = [(DOOR, 6.9), (DOOR, 3.2)]

    # .. the guardroom
    z = Z
    T = r.at(13.9, -0.7, z)
    table(r, T, w=1.5, d=1.1, seats=4, sitters=[(0, [*door, (15.7, 1.6), (15.7, -1.7), (13.9, -2.0)]), (1, door)])
    tea_things(r, T)
    sword_rack(r, r.at(11.95, -1.2, z, 90))
    stove(r, r.at(13.4, -Y + 0.45, z, 180), w=1.4)
    bench(r, r.at(16.6, Y - 0.26, z), 1.7)
    r.spot('stand', r.at(12.4, 4.4, z, 180), 0, 0, 0, way=door, look='guard')
    lamp(r, 14.0, 1.8, TOPS[0], drop=0.4, reach=6.5)
    lamp(r, 14.0, -2.6, TOPS[0], drop=0.4, reach=6.5)

    # .. the toll office
    way = [*door, (12.6, 2.6), (10.7, 2.6)]
    desk(r, r.at(9.0, 0.6, z, 90), way=[*way, (9.9, 2.4), (8.2, 2.2)])
    r.spots[-1]['look'] = 'clerk'
    notices(r, r.at(9.5, Y - 0.12, z), w=2.6)
    for k in range(3):
        chest(r, r.at(X0 + 0.35, -1.4 - 1.1 * k, z, 90), w=0.9)
    stores(r, r.at(10.2, -Y + 0.45, z, 180), w=2.0)
    lamp(r, 9.4, 1.4, TOPS[0], drop=0.4, reach=6.0)

    # .. the barracks
    z, up = F1, [(16.95, 1.5), (15.2, 2.0)]  # from the stair's head
    for k in range(4):
        bed(r, r.at(8.1 + 2.1 * k, Y - 1.1, z), w=0.95, cloth=('kitCloth5f6e7a', 'kitCloth5d6b55')[k % 2], way=[*up, (9.15 + 2.1 * k, 2.4)])
    for k in range(4):
        chest(r, r.at(X0 + 0.35, 1.6 - 1.2 * k, z, 90), w=0.95)
    T = r.at(11.4, -0.8, z)
    table(r, T, w=1.8, d=0.9, seats=4)
    tea_things(r, T)
    rack(r, r.at(9.0, -Y + 0.26, z, 180), 2.4, 'cloth', h=1.8)
    lamp(r, 10.2, 1.0, TOPS[1], drop=0.4, reach=6.5)
    lamp(r, 14.4, 0.4, TOPS[1], drop=0.4, reach=6.5)

    # .. the arsenal
    z = F2
    for x in (11.0, 13.2, 15.4):
        sword_rack(r, r.at(x, Y - 0.3, z), w=1.7)
    for y in (3.2, 1.2, -0.8):
        rack(r, r.at(X1 - 0.26, y, z, -90), 1.7, 'box', h=1.9)  # arrows, by the hundred
    for k in range(7):  # oil for the wall
        P.jar(r.m, (12.2 + 0.62 * (k % 4), 0.2 + 0.62 * (k // 4), z), 0.9)
    r.cols.append([11.85, -0.15, z, 14.4, 1.2, z + 0.8])
    for k in range(5):  # spears, leaning on the wall
        P.pole(r.m, (8.6 + 0.16 * k, -Y + 0.55, z), (8.6 + 0.16 * k, -Y + 0.12, z + 2.2), 0.022, mat('flat84604a'), n=5)
    r.cols.append([8.5, -Y, z, 9.35, -Y + 0.6, z + 2.0])
    lamp(r, 10.4, 1.4, TOPS[2], drop=0.35, reach=6.0)
    lamp(r, 14.6, -1.6, TOPS[2], drop=0.35, reach=6.5)

    # .. the hall over the arch
    z, up = F3, [(8.1, 2.5), (6.4, 2.35)]
    rug(r, r.at(0, 0, z + 0.016), 9.0, 3.6, cloth=cloths[0])
    map_table(r, r.at(0, 0, z), w=3.6, d=1.7)
    r.spot('stand', r.at(0.2, 1.4, z, 0), 0, 0, 0, way=[*up, (2.4, 2.2)], look='')
    for x in (-1.0, 1.0):
        r.spot('stand', r.at(x * 1.4, -1.45, z, 180), 0, 0, 0, way=[*up, (2.6, 2.2), (2.6, -1.4)] if x > 0 else [*up, (-2.6, 2.2), (-2.6, -1.4)], look='')
    chair(r, r.at(-5.2, 0, z, 90), grand=True)
    for x in (-5.4, -1.8, 1.8, 5.4):
        banner(r, r.at(x, HY - 0.04, z + 2.75), h=2.1, cloth=cloths[1])
    sword_rack(r, r.at(-3.6, -HY + 0.3, z, 180))
    stacks(r, r.at(3.4, -HY + 0.3, z, 180), 1.8, h=1.9)
    desk(r, r.at(5.7, -1.6, z, 0))
    for x in (-5.4, 0.0, 5.4):
        lamp(r, x, 0, ROOF, drop=3.6, reach=7.5)
    insides.boards(r, (-UX, UX, -UY, UY), ROOF)
    r.m.box((-9.95, 0.8, 10.0), (-9.5, 2.5, 10.18), mat(step))  # the step outside


HOUSE = gate('cityGateGrand', None, 'stone97938a_0.9_0.34_0', ('kitCloth3f5873', BLUE))
