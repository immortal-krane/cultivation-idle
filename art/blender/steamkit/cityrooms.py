"""Inside Cloudrest's great buildings (cityhalls.py, and the governor's halls of landmarks.py): the auction floor under its
gallery of private boxes, the pagoda's three floors, the governor's audience hall, his registry and his archive.

As in sectrooms.py, a plan furnishes one hall from its own measurements; its name is what Unity goes by, and each place's
`look` says who takes it (Household.cs, Looks).
"""
import cityhalls as C
import parts as P
import rooms as R  # it imports this file in turn: nothing of it is used until a room is built
from furniture import altar, books, cabinet, chest, desk, lamp, lamp_stand, mat, pot, rug, screen, shift, stores, table, tea_things
from sectpieces import (BLUE, GREEN, RED, SLATE, STRAW, banner, bench, cauldron, censer, chair, counter, cushion, dais, drawers,
                        map_table, notices, pillar, stacks, sword_rack)

OAK = 'planked7d6145_0.34'


# -- the auction house -------------------------------------------------------------------------------------------------

def pedestal(r, M, h=0.82):
    """What a lot stands on, with a cloth over it; returns its top."""
    r.m.box((-0.3, -0.3, 0), (0.3, 0.3, h), r.dark['Z'], M=M, skip=('bottom',))
    r.m.box((-0.34, -0.34, h - 0.3), (0.34, 0.34, h + 0.03), mat(RED), M=M, skip=('bottom',))
    r.solid(M, (-0.34, -0.34, 0), (0.34, 0.34, h))
    return shift(M, z=h + 0.03)


def private_box(r, M, way, taken):
    """Two chairs and a tea table, looking to -y over the gallery's rail."""
    for s in (-1, 1):
        chair(r, shift(M, s * 0.62), 'buyer' if taken and s < 0 else None, way)
    r.m.box((-0.2, -0.2, 0), (0.2, 0.2, 0.62), r.dark['X'], M=M, skip=('bottom',))
    r.solid(M, (-0.2, -0.2, 0), (0.2, 0.2, 0.62))
    tea_things(r, M, h=0.62, cups=1)


def upper_gallery(h):
    """The gallery itself: its boards, the stair up to it, the rail and the pillars that carry it."""
    r, f, up, E = h.r, h.f, h.z + C.UP, h.X - C.SIDE
    well, floors, rails = C.gallery(h.X, f, h.b)
    for lo, hi in floors:
        if hi[0] - lo[0] > 0.1 and hi[1] - lo[1] > 0.1:
            R.floor(r, lo[0], hi[0], lo[1], hi[1], up)
            r.m.box((*lo, up - C.THICK), (*hi, up - 0.02), mat(OAK), skip=('top',))
    R.stair(r, well, h.z, up)
    for a, c in rails:
        P.railing(r.m, a, c, up, r.red, height=0.95, posts=max(1, round((abs(a[0] - c[0]) + abs(a[1] - c[1])) / 2.0)))
        r.m.box((a[0] - 0.08, a[1] - 0.08, up - C.THICK - 0.1), (c[0] + 0.08, c[1] + 0.08, up + 0.02), r.red['X' if a[1] == c[1] else 'Y'])
    for s in (-1, 1):
        for x, y in ((E, f + C.FRONT), (E, f + h.deep * 0.6), (2.6, f + C.FRONT)):
            pillar(r, h.at(s * x, y), h.top - h.z, radius=0.17)
        banner(r, r.at(s * 4.75, f + C.FRONT + 0.12, up - 0.05, 180), w=1.1, h=1.0, cloth=RED)


def rostrum(h):
    """The auctioneer's lectern on two steps, and tonight's lots either side: a small furnace and an old jar, raw jade and a sword."""
    r, y0 = h.r, h.b - 1.45
    dais(r, h.at(0, y0), 7.4, 2.7)
    top = shift(h.at(0, y0), z=0.18)
    dais(r, shift(top, 0, 0.35), 2.6, 1.7)
    M = shift(top, 0, -0.1, 0.18)
    r.m.box((-0.5, -0.24, 0), (0.5, 0.24, 1.02), r.red['Z'], M=M, skip=('bottom',))
    r.m.box((-0.58, -0.3, 1.02), (0.58, 0.3, 1.08), r.dark['X'], M=M)
    P.ball(r.m, shift(M, 0.28, -0.05, 1.13).translation, 0.05, mat('kitBronze'), n=8, rings=5)
    r.solid(M, (-0.58, -0.3, 0), (0.58, 0.3, 1.08))
    r.spot('stand', M, 0, 0.62, 0, way=h.way + [(0, y0 - 1.7), (1.2, y0 - 1.7), (1.2, y0 + 0.5)], look='auctioneer')
    screen(r, shift(top, 0, 1.0), w=3.6, h=2.3)
    for s in (-1, 1):
        banner(r, r.at(s * 4.2, h.b - 0.05, h.z + C.UP + 1.6), w=0.7, h=3.4, cloth=RED if s > 0 else BLUE)
        r.spot('stand', h.at(s * 4.2, y0 - 1.75), 0, 0, 0, way=h.way + [(0, y0 - 1.75)], look='guard')
    cauldron(r, pedestal(r, shift(top, -2.2, 0.1), 0.5), 0.5)
    r.m.lathe([(0, 0), (0.12, 0), (0.2, 0.16), (0.16, 0.36), (0.07, 0.44), (0.1, 0.52), (0, 0.52)], mat('flat3f5563'), n=12, M=pedestal(r, shift(top, -3.2, 0.1)))
    T = pedestal(r, shift(top, 2.2, 0.1))
    for x, y, size in ((-0.1, -0.06, 0.11), (0.1, 0.02, 0.08), (0.02, 0.1, 0.06)):
        P.ball(r.m, shift(T, x, y, size * 0.8).translation, size, P.flat('#63b394', name='jadeVein'), n=7, rings=4)
    T = pedestal(r, shift(top, 3.2, 0.1))
    r.m.box((-0.28, -0.07, 0), (0.28, 0.07, 0.07), r.dark['X'], M=T)
    r.m.box((-0.34, -0.02, 0.08), (0.3, 0.02, 0.12), mat('kitGilt'), M=T)


def auction(h):
    """The floor's benches before the rostrum, the clerk who enters the bids, and up the stair a gallery of boxes for those
    who would rather not be seen."""
    r, f, up, E = h.r, h.f, h.z + C.UP, h.X - C.SIDE
    h.shell()
    upper_gallery(h)
    rostrum(h)
    rug(r, shift(h.at(0, f + 2.9), z=0.016), 1.7, 5.0)
    for k in range(3):
        y = f + 2.75 + k * 1.05
        for s in (-1, 1):
            bench(r, h.at(s * 2.75, y, 180), 2.9)
            for i, dx in enumerate((-0.95, 0.0, 0.95)):
                if (i + k + (s > 0)) % 2 == 0:
                    r.spot('sit', h.at(s * 2.75 + dx, y, 180), 0, 0, 0, way=h.way + [(0, y - 0.5)], look='buyer')

    # Under the right gallery the clerk's counter and the chests behind it; under the left, what waits to be fetched.
    counter(r, h.at(E + 0.9, f + 3.6, -90), 2.6)
    r.spot('keep', h.at(E + 0.9, f + 3.6, -90), 0, 0.75, 0, way=h.way + [(5.4, f + 1.0), (E + 0.7, f + 1.2), (E + 1.7, f + 1.7)], look='clerk')
    for k in range(2):
        cabinet(r, h.at(h.X - 0.3, f + 6.0 + k * 1.3, -90), w=1.2, h=2.1)
    chest(r, h.at(E + 0.75, h.b - 0.5), w=1.0)
    stores(r, h.at(-E - 0.7, h.b - 0.4), w=1.3)
    notices(r, h.at(5.0, f + 0.2, 180), w=2.2)
    for x in (-1.95, 1.95):
        pot(r, h.at(x, f + 0.4), 1.2)

    # The boxes, a screen between each and the next one's company.
    way = h.way + [(-5.0, f + 1.0), (-h.X + 0.6, f + 0.7)]
    for k in range(3):
        y = f + 2.9 + k * 2.1
        private_box(r, r.at(E + 0.7, y, up, -90), way, k != 1)
        if k:
            screen(r, r.at(E + 0.75, y - 1.05, up), w=1.1, h=1.7)
    for x in (-4.4, 0.0, 4.4):
        private_box(r, r.at(x, f + C.FRONT - 0.62, up, 180), way, x == 0.0)
    private_box(r, r.at(-E - 0.62, h.b - 1.0, up, 90), way, True)

    for s in (-1, 1):
        lamp(r, s * (E + 1.3), f + 5.4, up - C.THICK, reach=6.0, drop=0.3)
        lamp(r, s * (E + 1.3), f + 4.6, h.top - 0.2, reach=6.5, drop=0.3)
        lamp(r, s * 3.4, f + 5.0, h.top - 0.2, reach=10.0, paper='#b8402e', drop=1.2)
    lamp(r, 0, f + 1.0, h.top - 0.2, reach=6.0, drop=0.3)
    lamp(r, 0, f + 3.2, h.top - 0.2, reach=9.0, drop=1.2)


# -- the pagoda ----------------------------------------------------------------------------------------------------------

def pagoda(h):
    """Incense and a quiet word below; a ring of cushions above; at the top, tea and the city in little."""
    r, frames = h.r, h.sockets['frames']
    h.climb(C.PAGODA['wells'])
    z, hx, hy, top = frames[0]
    x, y = hx - 0.26, hy - 0.26
    rug(r, r.at(0, -1.6, z + 0.016), 2.4, 4.4, cloth=SLATE)
    altar(r, r.at(0, 1.75, z))
    censer(r, r.at(0, 0.3, z), 1.3)
    for s in (-1, 1):
        for k in range(2):
            cushion(r, r.at(s * 1.7, -1.9 + k * 1.2, z, 180), STRAW if k else RED, 'pilgrim' if (k + (s > 0)) % 2 else None, h.way + [(s * 0.9, -2.6 + k * 1.2)])
        pillar(r, r.at(s * 2.6, 1.6, z), top - z - 0.3)
        lamp_stand(r, r.at(s * 1.35, 1.6, z))
        pot(r, r.at(s * (x - 0.5), -y + 0.5, z), 1.2)
        books(r, r.at(s * (x - 0.2), -0.9, z, -90 * s), w=1.6, h=1.9)
    r.spot('stand', r.at(-2.5, 0.2, z, 60), 0, 0, 0, way=h.way + [(-2.6, -2.9)], look='monk')
    for at in ((-2.2, -1.6), (2.2, -1.6), (0, 0.9)):
        lamp(r, *at, top - 0.3, reach=6.5)
    up = h.way + [(-3.0, -3.2), (-3.2, 1.0), (-3.9, 3.1)]

    z, hx, hy, top = frames[1]
    x = hx - 0.26
    rug(r, r.at(0.2, 0.35, z + 0.016), 3.6, 3.0, cloth=GREEN)
    for k, (cx, cy, face, look) in enumerate(((-1.3, 0.35, 90, 'monk'), (1.7, 0.35, -90, None), (-0.5, 1.5, 0, 'pilgrim'), (0.9, 1.5, 0, None))):
        cushion(r, r.at(cx, cy, z, face), (BLUE, STRAW)[k % 2], look, up)
    censer(r, r.at(0.2, 0.35, z), 0.8)
    for k in range(2):
        books(r, r.at(x - 0.2, -0.6 + k * 1.9, z, -90), w=1.5, h=1.8)
    lamp(r, 0.2, -0.6, top - 0.3, reach=7.0)

    z, hx, hy, top = frames[2]
    x, y = hx - 0.26, hy - 0.26
    map_table(r, r.at(0.9, 1.2, z), w=2.2, d=1.3)
    T = r.at(-1.7, 1.5, z)
    table(r, T, w=0.9, d=0.9, seats=2, woods=r.dark, sitters=[(0, up)])
    h.who('clerk')
    tea_things(r, T, cups=2)
    lamp_stand(r, r.at(x - 0.4, y - 0.5, z))
    lamp(r, 0, 0.3, top - 0.5, reach=6.5)


# -- the governor's compound -----------------------------------------------------------------------------------------------

def seat_of_office(h):
    """The governor's chair behind a broad desk, on two steps of white stone."""
    r, white = h.r, mat('stonededbd1_1.6_0.6_0')
    for k in range(2):
        lo, hi = (-5.0 + k * 0.6, h.b - 4.4 + k * 0.9, h.z + k * 0.2), (5.0 - k * 0.6, h.b, h.z + k * 0.2 + 0.2)
        r.m.box(lo, hi, white, skip=('bottom',))
        r.cols.append([*lo, *hi])
    seat = shift(h.at(0, h.b - 1.5), z=0.4)
    chair(r, seat, 'governor', h.way + [(0, h.b - 5.0), (2.4, h.b - 3.0), (1.9, h.b - 1.5)], grand=True)
    screen(r, shift(seat, 0, 0.95), w=5.6, h=2.8)
    T = shift(seat, 0, -0.95)
    r.m.box((-1.3, -0.35, 0.72), (1.3, 0.35, 0.8), r.red['X'], M=T)
    for s in (-1, 1):
        r.m.box((s * 1.2 - 0.06, -0.3, 0), (s * 1.2 + 0.06, 0.3, 0.72), r.red['Z'], M=T, skip=('bottom',))
    r.m.box((-1.15, -0.33, 0.14), (1.15, -0.29, 0.72), r.dark['X'], M=T)
    r.m.box((-0.9, -0.12, 0.8), (-0.45, 0.14, 0.83), mat('flate6dcc6'), M=T)
    r.m.box((0.5, -0.1, 0.8), (0.66, 0.06, 0.92), mat('kitGilt'), M=T)  # the seal of office
    r.solid(T, (-1.3, -0.35, 0), (1.3, 0.35, 0.8))


def audience(h):
    """The governor's seat under its screen, his officers in two lines, the country on a table in one wing and the
    records of the land in the other."""
    r, mid = h.r, h.f + h.deep / 2
    h.shell('stone')
    for x in (-14.6, -10.2, -5.8, 5.8, 10.2, 14.6):
        for y in (h.f + 3.3, h.b - 3.3):
            pillar(r, h.at(x, y), h.top - h.z, radius=0.3)
        banner(r, r.at(x, h.f + 2.85, h.top - 0.4), w=1.0, h=2.6, cloth=GREEN if abs(x) < 6 else SLATE)
    rug(r, shift(h.at(0, h.f + 4.3), z=0.016), 3.2, 8.2)
    seat_of_office(h)
    for s in (-1, 1):
        censer(r, h.at(s * 6.2, h.b - 4.6), 1.2)
        r.spot('stand', h.at(s * 4.4, h.b - 5.0), 0, 0, 0, way=h.way + [(s * 1.8, h.f + 1.0), (s * 1.8, h.b - 5.2)], look='guard')
        r.spot('stand', h.at(s * 2.8, h.f + 0.9), 0, 0, 0, way=h.way, look='guard')
        for k in range(4):
            y = h.f + 2.2 + k * 1.55
            chair(r, h.at(s * 3.1, y, -90 * s), 'clerk' if (k + (s > 0)) % 3 == 0 else None, h.way + [(s * 1.7, y)])
        desk(r, h.at(s * 7.6, h.b - 1.8), way=h.way + [(s * 4.6, h.f + 1.0), (s * 7.6, h.f + 2.0)])
        h.who('clerk')
        pot(r, h.at(s * 1.9, h.f + 0.5), 1.4)
        stacks(r, h.at(-12.4, mid + s * 1.6), 3.2, h=2.2)
        sword_rack(r, h.at(11.3 + s * 1.5, h.b - 0.2))
        cabinet(r, h.at(-11.3 + s * 1.5, h.b - 0.3), w=1.7, h=2.2)
    T = h.at(12.4, mid)
    map_table(r, T, w=3.2, d=2.0)
    r.spot('stand', T, -0.6, 1.5, 0, way=h.way + [(8.0, h.f + 1.0), (8.0, mid + 1.5)], look='clerk')
    for k in range(4):
        books(r, h.at(h.X - 0.2, h.f + 2.0 + k * 3.0, -90), w=2.2, h=2.4)
        drawers(r, h.at(-h.X + 0.26, h.f + 2.0 + k * 3.0, 90), w=2.0, h=2.0)
    for x in (-12.4, -6.2, 0.0, 6.2, 12.4):
        h.lamps((x, h.f + h.deep * 0.42), reach=13.0, paper='#b8402e' if x == 0 else '#efe2c0')


def registry(h):
    """Where a deed is stamped and a complaint written down: the clerks at the long counter, those who wait along the wall."""
    r = h.r
    h.shell('stone')
    counter(r, h.at(0, h.b - 1.75), 5.2)
    for s in (-1, 1):
        r.spot('keep' if s < 0 else 'stand', h.at(s * 1.3, h.b - 1.05), 0, 0, 0, way=h.way + [(3.6, h.f + 1.4), (3.5, h.b - 1.05)], look='clerk')
        drawers(r, h.at(s * 1.5, h.b - 0.26), w=2.4, h=2.1)
        bench(r, h.at(s * 4.2, h.f + 0.4, 180), 2.6)
        r.spot('sit', h.at(s * 4.7, h.f + 0.4, 180), 0, 0, 0, way=h.way + [(s * 4.7, h.f + 1.1)], look='petitioner')
        notices(r, h.at(s * (h.X - 0.2), h.f + h.deep * 0.5, -90 * s), w=2.8)
        for k in range(2):
            x = s * (6.2 + k * 2.6)
            desk(r, h.at(x, h.b - 1.5), way=h.way + [(x, h.f + 1.3)])
            h.who('clerk' if k == 0 else '')
            books(r, h.at(x, h.b - 0.2), w=2.0, h=2.1)
        pillar(r, h.at(s * 4.6, h.b - 2.3), h.top - h.z, radius=0.16)
        h.lamps((s * 8.2, h.f + 2.2), (s * 2.6, h.f + 2.0))
    r.spot('stand', h.at(0.6, h.b - 2.6, 180), 0, 0, 0, way=h.way, look='petitioner')
    r.spot('stand', h.at(-2.0, h.f + 0.8), 0, 0, 0, way=h.way, look='guard')
    rug(r, shift(h.at(0, h.f + 1.7), z=0.016), 2.4, 2.0, cloth=SLATE)


def archive(h):
    """The city's papers: stacks at both ends, the copyists' tables between them."""
    r = h.r
    h.shell()
    for s in (-1, 1):
        for k in range(3):
            stacks(r, h.at(s * (5.6 + k * 2.2), h.f + h.deep * 0.6, 90), 2.9, h=2.3)
        books(r, h.at(s * (h.X - 0.2), h.f + h.deep * 0.5, -90 * s), w=3.0, h=2.3)
        desk(r, h.at(s * 2.3, h.b - 2.0), way=h.way + [(s * 2.3, h.f + 1.2)])
        h.who('clerk')
        cabinet(r, h.at(s * 1.9, h.b - 0.3), w=1.5, h=2.1)
        h.lamps((s * 7.8, h.f + 2.0), (s * 2.6, h.f + 2.0))
    lamp_stand(r, h.at(0, h.b - 0.5))
    stores(r, h.at(-3.4, h.f + 0.45), w=1.8)
    chest(r, h.at(3.4, h.f + 0.5), w=1.1)
    rug(r, shift(h.at(0, h.f + 2.2), z=0.016), 2.0, 2.4, cloth=GREEN)


PLANS = {f.__name__: f for f in (auction, pagoda, audience, registry, archive)}

#   the building, and what its rooms may be (as sectrooms.OPEN)
OPEN = [
    ('auctionHouse', ('auction',)),
    ('cloudPagoda', ('pagoda',)),
    ('govGreatHall', ('audience',)),
    ('govOuterHall', ('registry', 'archive')),
]
