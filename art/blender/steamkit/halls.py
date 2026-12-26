"""Rooms for the houses wider than they are deep (rooms.py has the deep ones and the shops): a cottage of one room, a
house of two, and the old plan of a hall in the middle with rooms either side of it, one or more bays of the frame each.
The same three-bay houses serve the city as barracks, cultivators' halls and clerks' offices: `household` says which.

Every partition has its doorway a metre in from the front, so one walks along the front from room to room and what
stands in a room stands behind that.
"""
import kits
import rooms as R  # its walls, floors and stairs; it imports this file in turn, so nothing of it is used until a room is built
from furniture import (altar, bed, books, cabinet, chest, desk, lamp, lamp_stand, loom, pot, rack, rug, shift, stool,
                       stores, stove, table, tea_things, vat)

IN, WAY = 0.2, 1.0  # the walls' inner face; how far from the front the doorways between rooms are
LIVING = {'farmer': 'mixed', 'hunter': 'herbs', 'miner': 'box'}  # what a country household has on its shelves
WOOL = ('kitCloth8f6a4a', 'kitCloth5d6b55', 'kitCloth5f6e7a')


# -- one room, seen as a box: xi the wall towards the hall, xo the outer one, yf to yb from front to back ---------

class Part:
    def __init__(self, xi, xo, yf, yb, z, top, way, last=True):
        self.last = last  # no doorway in its outer wall
        self.xi, self.xo, self.yf, self.yb, self.z, self.top, self.way = xi, xo, yf, yb, z, top, way
        self.out, self.w = (1 if xo > xi else -1), abs(xo - xi)

    def i(self, m):
        return self.xi + self.out * m

    def o(self, m):
        return self.xo - self.out * m


def bedroom(r, p, spec, beds=3):
    bed(r, r.at(p.o(0.78), p.yb - 1.06, p.z), w=1.35, way=p.way, both=True, canopy=spec['wealth'] > 0)
    x, n = 2.2, 1
    while x + 0.5 < p.w and n < beds:
        bed(r, r.at(p.o(x), p.yb - 1.06, p.z), w=0.9, cloth=WOOL[n % 3], way=p.way)
        x, n = x + 1.3, n + 1
    chest(r, r.at(p.o(0.3), p.yf + 0.7, p.z, -90 * p.out), w=0.85)
    if p.yb - p.yf > 4.9 or p.w > 3.3:
        cabinet(r, r.at(p.i(0.3), p.yf + 2.2, p.z, 90 * p.out), w=1.0)
    lamp_stand(r, r.at(p.o(0.3), p.yf + 1.45, p.z))
    lamp(r, (p.xi + p.xo) / 2, p.yf + 1.6, p.top - 0.2, reach=5.0)


def bunks(r, p):
    for k in range(max(1, int((p.w - 0.1) / 1.12))):
        bed(r, r.at(p.o(0.55 + k * 1.12), p.yb - 1.06, p.z), w=0.88, cloth=WOOL[2], way=p.way)
    for y in (0.6, 1.55) if p.last else (2.15,):  # clear of the doorway to the next room
        chest(r, r.at(p.o(0.3), p.yf + y, p.z, -90 * p.out), w=0.8, woods=r.brown)
    lamp(r, (p.xi + p.xo) / 2, p.yf + 1.6, p.top - 0.2, reach=5.0)


def kitchen(r, p, who=None):
    stove(r, r.at(p.o(0.75), p.yb - 0.45, p.z), w=1.2, way=p.way, logs=-p.out)
    vat(r, r.at(p.i(0.4), p.yb - 0.4, p.z), 0.9)
    rack(r, r.at(p.o(0.24), p.yf + 1.35, p.z, -90 * p.out), 1.3, LIVING.get(who, 'pottery'), h=1.0, levels=2)
    if who in LIVING and p.yb - p.yf > 4.9:
        stores(r, r.at(p.i(0.3), p.yf + 2.5, p.z, 90 * p.out), w=1.5)
    elif p.yb - p.yf > 4.9:
        rack(r, r.at(p.i(0.24), p.yf + 2.5, p.z, 90 * p.out), 1.3, 'mixed', h=1.7, levels=3)
    lamp(r, (p.xi + p.xo) / 2, p.yf + 1.8, p.top - 0.2, reach=5.0)


def work(r, p, who):
    """The household's own work: a loom, or somebody's desk and books."""
    if who in LIVING:
        stores(r, r.at(p.o(0.3), p.yf + 2.15, p.z, -90 * p.out), w=1.9)  # a quarter metre clear of the doorway, or nobody gets round it to the bedroom
        for x in (0.75, 2.05):
            if x + 0.7 < p.w:
                rack(r, r.at(p.o(x), p.yb - 0.24, p.z), 1.2, LIVING[who], h=1.7, levels=3)
    elif who == 'weaver' and p.yb - p.yf > 3.6:
        loom(r, r.at(p.o(1.0), p.yb - 1.0, p.z), way=p.way)
        rack(r, r.at(p.i(0.24), p.yf + 2.5, p.z, 90 * p.out), 1.2, 'cloth', h=1.7)
    else:
        deep = p.yb - p.yf > 3.2
        desk(r, r.at(p.o(0.85), p.yb - (1.55 if deep else 1.1), p.z), way=p.way)
        if deep:
            books(r, r.at(p.o(0.6), p.yb - 0.2, p.z), w=0.9)
        if p.yb - p.yf > 4.0:
            books(r, r.at(p.i(0.2), p.yf + 2.4, p.z, 90 * p.out), w=1.1)
    lamp(r, (p.xi + p.xo) / 2, p.yf + 1.3, p.top - 0.2, reach=5.0)


def pantry(r, p):
    stores(r, r.at(p.o(0.3), p.yf + 1.3, p.z, -90 * p.out), w=1.8)
    rack(r, r.at(p.o(0.65), p.yb - 0.24, p.z), 1.2, 'mixed', h=1.7, levels=3)
    lamp(r, (p.xi + p.xo) / 2, p.yf + 1.3, p.top - 0.2, reach=4.5)


# -- the plans -------------------------------------------------------------------------------------------------

def frame(spec, sockets, r, well=None):
    """The floor and what is overhead, and where everything is measured from."""
    X, y0, y1 = spec['w'] / 2 - IN, -spec['d'] / 2 + IN, spec['d'] / 2 - IN
    z = sockets['storeys'][0]
    top = z + kits.STOREY
    R.floor(r, -X, X, y0, y1, z, 'wood' if spec['wealth'] else 'earth')
    if well:
        R.joists(r, -X, X, y0, y1, top - 0.18, well)
    else:
        R.ceiling(r, -X, X, y0, y1, top - 0.02)
    return X, y0, y1, z, top, sockets['doors'][0]['x']


def one_room(spec, sockets, r, plaster):
    X, y0, y1, z, top, dx = frame(spec, sockets, r)
    way = [(dx, y0 + 0.5), (dx, y0 + 1.5)]
    bed(r, r.at(-X + 0.74, y1 - 1.06, z), w=1.25, way=way, both=True)
    stove(r, r.at(X - 0.6, y1 - 0.45, z), w=1.0, way=way, logs=-1)
    chest(r, r.at(-X + 0.3, y0 + 0.65, z, 90), w=0.8)
    T = r.at(X - 0.5, y0 + 0.75, z)
    table(r, T, w=0.75, d=0.75, only=(1,), sitters=[(1, way)])
    tea_things(r, T, cups=2)
    lamp(r, 0.1, y0 + 2.0, top - 0.2, reach=6.0)


def two_rooms(spec, sockets, r, plaster):
    X, y0, y1, z, top, dx = frame(spec, sockets, r)
    s, yd = (1 if dx >= 0 else -1), y0 + WAY
    side = 3 if s > 0 else 2
    R.wall(r, -0.05, 0.05, y0, y1, z, top - 0.02, [(yd, 0.95)], plaster)
    way = [(dx, y0 + 0.5), (dx, yd)]
    hall = Part(0.05 * s, s * X, y0, y1, z, top, way)
    stove(r, r.at(hall.o(0.65), y1 - 0.45, z), w=1.0, way=way, logs=-s)
    T = r.at(hall.i(0.8), y0 + 2.6, z)
    table(r, T, w=0.8, d=0.8, only=(0, side), sitters=[(0, way), (side, way)])
    tea_things(r, T)
    altar(r, r.at(hall.i(0.95), y1 - 0.24, z))
    vat(r, r.at(hall.o(0.36), y0 + 1.5, z), 0.8)
    lamp(r, (hall.xi + hall.xo) / 2, y0 + 1.9, top - 0.2, reach=6.0)
    bedroom(r, Part(-0.05 * s, -s * X, y0, y1, z, top, way + [(0, yd), (-0.6 * s, yd)]), spec)


def great_hall(r, who, ha, hb, y0, y1, z, top, dx, way):
    """A hall of several bays: a family's, a hall where disciples are taught, or clerks at their desks."""
    c, W, yd = (ha + hb) / 2, hb - ha, y0 + WAY
    if who == 'office':
        for x in (-1, 1):
            desk(r, r.at(c + x * W / 4, y0 + 3.6, z), way=way)
            books(r, r.at(c + x * W / 4, y1 - 0.2, z), w=2.0, h=2.1)
        rug(r, r.at(c, y0 + 2.0, z + 0.016), 2.0, 2.0)
        lamp(r, c - 1.4, y0 + 2.4, top - 0.2, reach=7.0)
        lamp(r, c + 1.4, y0 + 4.2, top - 0.2, reach=7.0)
        return
    altar(r, r.at(c, y1 - 0.26, z))
    for x in (-1.25, 1.25):
        pot(r, r.at(c + x, y1 - 0.36, z), 1.1)
    if who == 'hall':
        lessons(r, c, (-1.9, -0.95, 0.95, 1.9), (1.9, 3.0), y0, y1, z, way)
        for x in (-1, 1):
            books(r, r.at(c + x * (W / 2 - 0.8), y1 - 0.2, z), w=1.2)
        lamp(r, c - 1.0, y0 + 2.4, top - 0.2, reach=7.0)
        lamp(r, c + 1.0, y1 - 1.6, top - 0.2, reach=7.0)
        return
    sg = 1 if dx > c else -1
    T = r.at(c - sg * W * 0.26, y0 + 3.7, z)
    rug(r, shift(T, z=0.016), 2.7, 2.7)
    table(r, T, w=1.2, d=1.2, woods=r.dark, sitters=[(0, way), (2 if sg > 0 else 3, way), (3 if sg > 0 else 2, way)])
    tea_things(r, T, cups=4)
    T = r.at(c + sg * W * 0.28, y0 + 3.7, z)
    table(r, T, w=0.7, d=0.9, woods=r.dark, only=(2, 3), sitters=[(2, way)])
    tea_things(r, T, cups=2)
    books(r, r.at(ha + 1.0, y1 - 0.2, z), w=1.4)
    cabinet(r, r.at(hb - 1.0, y1 - 0.28, z), w=1.3)
    for x in (-1, 1):
        lamp(r, c + x * W * 0.24, y0 + 3.0, top - 0.2, reach=7.0)


def lessons(r, c, across, back, y0, y1, z, way):
    """Stools in rows before a master's desk."""
    desk(r, r.at(c, y1 - 1.75, z), way=way + [(c, y0 + WAY + 0.4)])
    rug(r, r.at(c, y0 + sum(back) / len(back), z + 0.016), 2 * across[-1] + 0.9, back[-1] - back[0] + 1.1)
    for y in back:
        for x in across:
            M = r.at(c + x, y0 + y, z)
            stool(r, M, r.dark)
            r.spot('sit', M, 0, 0.1, 180, way=way + [(c, y0 + WAY)])


def small_hall(r, who, ha, hb, y0, y1, z, top, way):
    """A hall of one bay: the table, and the altar (a guard post's gear) against the back wall."""
    c, W, D = (ha + hb) / 2, hb - ha, y1 - y0
    lamp(r, c, y0 + 2.0, top - 0.2, reach=6.5)
    if who == 'guard':
        rack(r, r.at(c, y1 - 0.24, z), 1.7, 'box', h=1.7, levels=3)
    else:
        altar(r, r.at(c, y1 - 0.26, z))
    if who == 'hall':
        lessons(r, c, (-0.95, 0.95), (1.8, 2.75), y0, y1, z, way)
        return
    T = r.at(c, y0 + max(2.6, D * 0.54), z)
    if D > 5.2:
        rug(r, shift(T, z=0.016), min(2.3, W - 0.3), 2.3)
    table(r, T, w=0.9, d=0.9, only=(0, 1, 2, 3) if D > 5.2 else (2, 3), sitters=[(2, way), (3, way)])
    tea_things(r, T)


def hall_rooms(spec, sockets, r, plaster):
    """A hall, and rooms either side of it."""
    who, nx, well = spec['household'], sockets['bays'][0], kits.stairwell(spec)
    gap = 1.3 if spec['wealth'] == 2 else 1.0  # great houses fill the odder plots, so their doorways are cut wide
    X, y0, y1, z, top, dx = frame(spec, sockets, r, well)
    bx, yd = spec['w'] / nx, y0 + WAY
    lines = [-X] + [-spec['w'] / 2 + bx * i for i in range(1, nx)] + [X]
    k = int((dx + spec['w'] / 2) / bx)
    a, b = (1, nx - 1) if spec['wealth'] == 2 else (k, k + 1)  # a great house's hall is all but its end bays
    for i in range(1, nx):
        if i <= a or i >= b:
            R.wall(r, lines[i] - 0.05, lines[i] + 0.05, y0, y1, z, top - 0.02, [(yd, gap)], plaster)
    way = [(dx, y0 + 0.5), (dx, yd)]
    if b - a > 1:
        great_hall(r, who, lines[a] + 0.05, lines[b] - 0.05, y0, y1, z, top, dx, way)
    else:
        small_hall(r, who, lines[a] + 0.05, lines[b] - 0.05, y0, y1, z, top, way)

    def side(first, step, count):  # from the hall outwards
        out, at = [], list(way)
        for n in range(count):
            i = first + step * n
            at = at + [(lines[i] - step * 0.5, yd), (lines[i] + step * 0.6, yd)]
            out.append(Part(lines[i] + step * 0.05, lines[i + step] - (step * 0.05 if n < count - 1 else 0), y0, y1, z, top, at, n == count - 1))
        return out

    left, right = side(a, -1, a), side(b, 1, nx - b)
    if well:
        upstairs(spec, r, plaster, well, (right if spec['stair'] > 0 else left)[0], X, y0, y1, z, top)
        kitchen(r, (left if spec['stair'] > 0 else right)[0])
        return
    few, many = (right, left) if len(right) <= len(left) else (left, right)
    if who == 'guard':
        plan = [(p, 'bunks') for p in left + right]
    elif who in ('hall', 'office'):
        plan = [(p, 'work') for p in left + right]
    else:
        plan = [(few[0], 'kitchen')] + [(p, 'bedroom' if p is many[-1] else 'work') for p in many]
    for p, use in plan:
        if y1 - y0 > 6.4:  # deep enough to be two rooms, one behind the other
            ym, xg = y0 + 2.75, p.i(0.8)
            R.wall(r, min(p.xi, p.xo), max(p.xi, p.xo), ym - 0.05, ym + 0.05, z, top - 0.02, [(xg, 1.2)], plaster)
            front = Part(p.xi, p.xo, y0, ym - 0.05, z, top, p.way)
            if use == 'kitchen':
                pantry(r, front)
            else:
                work(r, front, 'scholar')
            p = Part(p.xi, p.xo, ym + 0.05, y1, z, top, p.way + [(xg, ym - 0.5), (xg, ym + 0.6)])
        if use == 'kitchen':
            kitchen(r, p, who)
        elif use == 'bedroom':
            bedroom(r, p, spec)
        elif use == 'bunks':
            bunks(r, p)
        else:
            work(r, p, who)


def upstairs(spec, r, plaster, well, p, X, y0, y1, z, top):
    """The bay with the stair in it, and the bedroom it leads up to."""
    rack(r, r.at(p.i(0.24), y0 + 2.9, z, 90 * p.out), 1.5, 'mixed', h=1.8)
    stores(r, r.at(p.i(0.95), y1 - 0.3, z), w=1.3)
    lamp(r, p.i(1.0), y0 + 1.8, top - 0.2, reach=4.5)
    z2, t2, x = top + 0.02, top + kits.STOREY, p.xi - p.out * 0.05
    R.stair(r, well, z, z2)
    R.floor_over(r, -X, X, y0, y1, z2, well)
    R.ceiling(r, -X, X, y0, y1, t2 - 0.02)
    R.wall(r, x - 0.05, x + 0.05, y0, y1, z2, t2 - 0.02, [(y0 + WAY, 1.0)], plaster)
    mid = (well[0] + well[1]) / 2
    up = p.way + [(mid, y0 + 0.45), (mid, well[2])]
    bedroom(r, Part(x - p.out * 0.05, -p.out * X, y0, y1, z2, t2, up), spec)
    table(r, r.at(x - p.out * 1.5, y0 + 2.2, z2), w=0.8, d=0.8, only=(0, 1))
    lamp(r, p.i(0.8), y0 + 2.4, t2 - 0.2, reach=5.0)


def home(spec, sockets, r, plaster):
    (one_room if spec['w'] < 5 else two_rooms if spec['w'] < 8 else hall_rooms)(spec, sockets, r, plaster)
