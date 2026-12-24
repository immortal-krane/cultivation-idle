"""Inside one of the Blood Moon's six watch pavilions (mire.blood_tower): one small box of a room on posts, and a lookout.

  the watch room   a table for two, a sword stand, a chest; the stair goes up round two sides of it in three short flights
  the lookout      windows on all four sides over the black water, a stool, the horn that calls the others

The upper floor lies 0.6 m under the upper windows' own floor, in the timbers one cannot see from outside: only so is there
headroom on the stair, and the sills come out a metre and a quarter high, right to look out over.
"""
from furniture import chest, lamp, mat, stool, stores, table, tea_things, vat
from insides import House, roof_end, storey_windows
from sectpieces import banner, sword_rack

CLOTH, DARK, WALL, LAMP = 'kitCloth7a3b34', 'timber4a4136X', 'flat74473f', '#b8402e'

# The closed tower's own numbers (mire.py): its deck, and its two storeys (half sizes, height).
Z, A, B = 2.6, 2.6, 1.8
E = roof_end(Z + 3.3, A, 1.6, 1.3, top=B)
U, TOP, UTOP = E - 0.82, Z + 2.7, E + 2.0
a, b = A - 0.26, B - 0.26
BACK = b                                                     # the room ends behind the stair; what is left to the wall is closed off

h = HOUSE = House('bloodTower', 'mire', frame='timber8e2f27')
h.apart = 'it stands on posts in the water; one comes to its deck by the land\'s boardwalk, or by boat'
h.windows = [w for w in storey_windows((A, A), 3, 3, Z, 3.3, door='F') if w[5] != 180] + storey_windows((B, B), 3, 3, E, 2.4, win=(0.8, 0.6))

W = 1.1                                                      # the stair is as narrow as a stair may be
X0, X1, Y0 = -b + W, a - W, b - W                            # its two corners: at the back right, and at the back left
Z1 = Z + 0.72
Z2 = Z1 + (X1 - X0) * 0.77
RUN = (U - Z2) / 0.775
END = Y0 - RUN

h.wing('house')
h.way_in(0.0, -A, Z, 1.4, 2.3, step=1.0)
PARTS = [(-b, X0, END, b), (X0, b, Y0, b)]                   # the way through the upper floor: the last flight, and the one before it
CORNER, LID = (b, a, -0.15, b), Z + 2.9
h.space(-a, a, -a, BACK, Z, TOP, wall=WALL, dado=DARK, shafts=[*PARTS, CORNER])
h.shaft_round([*PARTS, CORNER], TOP, LID, wall=WALL)         # headroom at the first corner too, up to the roof's timbers
h.shaft_round(PARTS, LID, U, wall=WALL)
h.stairs('y', (X1, a), Y0 - (Z1 - Z) / 0.775, Y0, Z, Z1, rails=(-1,))
h.landing(X1, a, Y0, b, Z1)
h.stairs('x', (Y0, b), X1, X0, Z1, Z2, rails=(-1,))
h.landing(-b, X0, Y0, b, Z2)
h.stairs('y', (-b, X0), Y0, END, Z2, U, rails=())
h.cols.append(((X0, Y0, Z), (a, b, Z1 - 0.2)))               # closed in under the flight and the corner

h.space(-b, b, -b, b, U, UTOP, wall=WALL, dado=DARK, wells=PARTS)
h.slab(-b, b, -b, b, U, holes=PARTS, thick=0.3)
h.rail((X0, END + 0.45), (X0, Y0), U)
h.rail((X0, Y0), (b, Y0), U)


def watch(h, r):
    z = Z
    r.m.box((X0, Y0 + 0.04, z), (a, b, Z1 + 0.01), r.brown['X'], skip=('bottom', 'top'))
    r.m.box((CORNER[0], CORNER[2], LID), (CORNER[1], CORNER[3], LID + 0.03), r.brown['X'], skip=('top',))
    way = [(0, -a + 0.35), (0, -1.0)]
    T = r.at(-1.35, -0.75, z)
    table(r, T, w=0.8, d=0.8, woods=r.dark, only=(3,), sitters=[(3, way)])
    r.spots[-1]['look'] = 'guard'
    tea_things(r, T, cups=2)
    sword_rack(r, r.at(-1.55, -a + 0.22, z, 180), w=1.2, n=4)
    chest(r, r.at(-1.95, 0.9, z, 90), w=0.8)
    stores(r, r.at(-0.99, BACK - 0.34, z), w=1.0)               # the corner under the landing is too low to stand in
    vat(r, r.at(-1.05, 0.78, z), 0.85)
    lamp(r, -1.35, -1.15, TOP - 0.2, drop=0.3, reach=5.0, paper=LAMP)
    # .. the lookout
    stool(r, r.at(0.9, -0.9, U), r.dark)
    r.m.lathe([(0.03, 0), (0.05, 0.3), (0.13, 0.62), (0.11, 0.62), (0.04, 0.3), (0.0, 0.05)], mat('kitBronze'), n=10, M=r.at(b - 0.1, 0.1, U + 1.3))
    lamp(r, 1.0, -1.0, UTOP - 0.2, drop=0.3, reach=4.5, paper=LAMP)


h.furnish = [watch]
