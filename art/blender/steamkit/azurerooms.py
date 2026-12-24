"""Inside what Azure Cloud Sword still missed (azuremore.py). The outside's own numbers, SHAPES, give the walls and the floors.

  the hall of past heads  their seats, a sword laid before each; behind, the tablets and an empty scabbard
  the guest house         a hall to be received in, the steward's room; above, two bedrooms on a passage
  the seclusion house     a mat, a low bed, a shelf, a hatch, and how long it has been
  the sealed one          the same room, as it was left
"""
import math

from mathutils import Matrix, Vector

import azuremore as A
import parts as P
import sectcraft as Q
from furniture import bed, books, cabinet, chest, desk, lamp, lamp_stand, mat, pot, rack, rug, screen, shift, table, tea_things, vat
from lamprooms import rolls
from sectframe import Nest, use
from sectpieces import banner, bench as seat, censer, chair, cushion, dais, pillar, sword_rack, tablet_wall

BLUE, WHITE, PLASTER = 'kitCloth3f5873', 'stonededbd1_1.6_0.6_0', 'flate6dfcd'
HOUSES = []


def nest(name, uses, *fits, **more):
    h = Nest(name, 'azuremore', A.SHAPES[name], uses, **dict({'frame': 'timber9c3027'}, **more))
    h.fits = list(fits)
    HOUSES.append(h)
    return h


def lights(r, v, spots, drop=0.6, reach=6.0):
    for x, y in spots:
        lamp(r, x, y, v.top - 0.2, drop=drop, reach=reach)


def blade(r, M, long=1.1, scabbard=False):
    """A sword laid along x on two forks."""
    for s in (-1, 1):
        r.m.box((s * long * 0.3 - 0.03, -0.05, 0), (s * long * 0.3 + 0.03, 0.05, 0.12), r.dark['Z'], M=M, skip=('bottom',))
    a = -long / 2
    if scabbard:
        r.m.box((a + 0.24, -0.035, 0.12), (long / 2, 0.035, 0.165), mat('flat3a2a22'), M=M)
        for x in (a + 0.24, long / 2 - 0.05):
            r.m.box((x, -0.042, 0.113), (x + 0.06, 0.042, 0.172), mat('kitGilt'), M=M)
        return
    r.m.add([(a + 0.24, -0.03, 0.14), (a + 0.24, 0, 0.15), (a + 0.24, 0.03, 0.14), (a + 0.24, 0, 0.13), (long / 2, 0, 0.14)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], mat('kitSteel'), smooth=False, M=M)
    r.m.box((a + 0.2, -0.08, 0.115), (a + 0.24, 0.08, 0.165), mat('kitGilt'), M=M)
    r.m.box((a, -0.018, 0.122), (a + 0.2, 0.018, 0.158), mat('flat3a2a22'), M=M)


def heads(h, r, v):
    z = v.floor
    rug(r, r.at(0, -0.9, z + 0.014), 2.2, 4.3, BLUE)
    for s in (-1, 1):
        for y in (-2.0, 1.1):
            pillar(r, r.at(s * 2.3, y, z), v.top - z, radius=0.23)
        for k in range(3):  # a seat nobody sits in, and the sword of who did
            M = r.at(s * 5.6, -2.3 + 1.75 * k, z, -90 * s)
            dais(r, M, 1.45, 1.3, h=0.14)
            chair(r, shift(M, 0, 0.25, 0.14), None, grand=True)
            N = shift(M, 0, -0.95)
            r.m.box((-0.6, -0.16, 0), (0.6, 0.16, 0.42), mat(WHITE), M=N, skip=('bottom',))
            r.solid(N, (-0.6, -0.16, 0), (0.6, 0.16, 0.5))
            if (s, k) != (1, 0):
                blade(r, shift(N, 0, 0, 0.42))
        banner(r, r.at(s * 1.75, 2.1, v.top - 0.3), w=0.8, h=2.6, cloth=BLUE)
    use(r, 'pastSeats', 'read', r.at(-4.6, -0.55, z, 90), at=(0, 0, 0.6), stand=(0, -0.95))
    use(r, 'nextSeat', 'look', r.at(4.6, -2.3, z, -90), at=(0, 0, 0.5), stand=(0, -0.95))
    r.spot('stand', r.at(-1.1, 1.3, z), 0, 0, 0, look='elder')
    lights(r, v, ((-3.4, -0.4), (3.4, -0.4)), drop=1.0, reach=8.0)
    # .. behind: the tablets, the scabbard of the sword that stands in the stone outside
    M = r.at(-3.2, v.y1 - 0.98, z)
    tablet_wall(r, M, 4.6, rows=3)
    use(r, 'headsTablets', 'offer', M, at=(0, 0, 1.0), stand=(0, -0.75))
    M = r.at(2.2, 5.4, z)
    r.m.box((-1.7, -0.35, 0), (1.7, 0.35, 0.16), mat(WHITE), M=M, skip=('bottom',))
    r.m.box((-1.45, -0.24, 0.16), (1.45, 0.24, 0.72), mat(WHITE), M=M, skip=('bottom',))
    r.solid(M, (-1.7, -0.35, 0), (1.7, 0.35, 0.95))
    blade(r, shift(M, 0, 0, 0.72), long=2.7, scabbard=True)
    use(r, 'emptyScabbard', 'look', M, at=(0, 0, 0.9), stand=(0, -0.85))
    rolls(r, r.at(5.3, v.y1 - 0.2, z), 2.0)
    censer(r, r.at(-0.2, v.y1 - 0.6, z), 0.9)
    lights(r, v, ((-3.2, 5.0), (2.6, 4.4)), drop=1.0, reach=6.0)


k = nest('pastHeadsHall', ['hall'], heads, hours=(6, 21))
k.wall_x(-k.lv[0].x, k.lv[0].x, 2.3, k.lv[0].floor, k.lv[0].top, gaps=[(0.0, 1.8)], what=PLASTER)


def received(h, r, v):
    z = v.floor
    T = r.at(-3.6, 0.1, z)
    table(r, T, w=1.3, d=1.3, woods=r.red, only=(0, 1, 2, 3), sitters=[(1, ())])
    r.spots[-1]['look'] = 'host'
    tea_things(r, T)
    use(r, 'guestTea', 'eat', T, at=(0, 0, 0.8), stand=(0.4, -1.25))
    for s, y in ((-1, 1.0), (1, -1.2)):
        chair(r, r.at(-v.x + 0.45, y, z, 90), 'buyer' if s > 0 else None)
    screen(r, r.at(-3.7, 3.2, z), w=1.8)
    pot(r, r.at(-v.x + 0.45, v.y0 + 0.45, z), 1.0)
    banner(r, r.at(-4.0, v.y1 - 0.03, v.top - 0.25), w=0.7, h=1.8, cloth=BLUE)
    # .. the steward
    M = r.at(4.6, -0.2, z, 90)
    desk(r, M)
    r.spots[-1]['look'] = 'clerk'
    use(r, 'guestBook', 'ask', M, at=(0, 0, 0.8), stand=(1.1, 0), look=-90)
    rack(r, r.at(v.x - 0.24, 0.6, z, -90), 2.4, 'box')
    cabinet(r, r.at(4.6, v.y0 + 0.3, z, 180), w=1.1)
    sword_rack(r, r.at(5.0, v.y1 - 0.22, z), w=1.6, n=4)  # what a guest carries stays here
    use(r, 'guestSwords', 'store', r.at(5.0, v.y1 - 0.22, z), at=(0, 0, 1.0), stand=(0, -0.85))
    lights(r, v, ((-3.4, -0.6), (0.4, -0.8), (4.4, 1.0)), reach=6.0)


def beds(h, r, v):
    z = v.floor
    for s in (-1, 1):
        bed(r, r.at(s * (v.x - 1.1), v.y0 + 0.8, z, -90 * s), w=1.3, cloth=(BLUE, 'kitCloth4f6650')[s > 0], canopy=True)
        chest(r, r.at(s * 0.75, v.y0 + 0.3, z, 180), w=0.8)
        T = r.at(s * 2.0, v.y0 + 0.62, z)
        table(r, T, w=0.7, d=0.6, woods=r.dark, only=())
        lamp_stand(r, r.at(s * (v.x - 0.35), v.y0 + 2.55, z)) if s < 0 else pot(r, r.at(v.x - 0.4, v.y0 + 2.5, z), 0.8)
        lights(r, v, ((s * 2.4, v.y0 + 1.9),), reach=4.5)
    use(r, 'guestBed', 'sleep', r.at(-v.x + 1.1, v.y0 + 0.8, z), at=(0, 0, 0.6), stand=(0.2, 1.15), look=0)
    seat(r, r.at(v.x - 0.24, v.y1 - 0.9, z, -90), 1.1)
    lights(r, v, ((0.0, v.y0 + 4.0),), reach=4.5)


k = nest('azureGuestHouse', ['quarters', 'quarters'], received, beds)
_a, _b = k.lv
k.on(0).wall_y(_a.y0, _a.y1, 2.6, _a.floor, _a.top, gaps=[(-1.3, 1.3)], what=PLASTER)
_y = _b.y0 + 3.15
k.on(1).wall_x(-_b.x, _b.x, _y, _b.floor, _b.top, gaps=[(-1.5, 1.1), (1.5, 1.1)], what=PLASTER)
k.on(1).wall_y(_b.y0, _y, 0.0, _b.floor, _b.top, what=PLASTER)


def _cell(r, v, kept):
    z = v.floor
    cushion(r, r.at(0.2, 2.7, z), BLUE, 'elder' if kept else None)
    M = r.at(-v.x + 0.62, 2.9, z, 90)  # a plank bed
    r.m.box((-0.95, -0.42, 0), (0.95, 0.42, 0.3), r.brown['X'], M=M, skip=('bottom',))
    r.m.box((-0.9, -0.38, 0.3), (0.9, 0.38, 0.37), mat('reedMat'), M=M, skip=('bottom',))
    r.solid(M, (-0.95, -0.42, 0), (0.95, 0.42, 0.4))
    if kept:
        r.m.box((0.45, -0.34, 0.37), (0.85, 0.34, 0.46), mat(BLUE), M=M, skip=('bottom',))
    return M


def sitting(h, r, v):
    z = v.floor
    use(r, 'seclusionMat', 'meditate', r.at(0.2, 2.7, z), at=(0, 0, 0.12), stand=(0, -0.9))
    _cell(r, v, True)
    books(r, r.at(1.75, v.y1 - 0.2, z), w=1.1, h=1.9)
    use(r, 'seclusionBooks', 'read', r.at(1.75, v.y1 - 0.2, z), at=(0, 0, 1.2), stand=(0, -0.8))
    vat(r, r.at(v.x - 0.5, 0.6, z), 0.75)
    M = r.at(-2.0, v.y0 + 0.02, z, 180)  # where the bowls come in
    r.m.box((-0.4, -0.32, 0.78), (0.4, 0, 0.84), r.brown['X'], M=M)
    r.m.lathe([(0, 0), (0.07, 0), (0.13, 0.09), (0.11, 0.09), (0, 0.03)], mat('flat6f7f86'), n=10, M=shift(M, -0.1, -0.16, 0.84))
    r.solid(M, (-0.4, -0.32, 0.6), (0.4, 0, 0.9))
    M = r.at(v.x - 0.02, 2.5, z, -90)
    Q.scratches(r, M, 1.7, 1.7, n=75)
    use(r, 'countedDays', 'read', M, at=(0, 0, 1.3), stand=(0, -0.7))
    censer(r, r.at(0.2, v.y1 - 0.45, z), 0.55)
    lights(r, v, ((0.2, 1.5),), drop=0.5, reach=5.0)


nest('seclusionHouse', ['quarters'], sitting, leaf='single', wall='flatc4b899', floor='stone')


def left(h, r, v):
    """Nobody. A trowel, the bricks that were left over, more days counted than a life has, and the mat worn through."""
    z = v.floor
    M = r.at(-v.x + 0.62, -2.6, z, 90)
    r.m.box((-0.95, -0.42, 0), (0.95, 0.42, 0.3), r.brown['X'], M=M, skip=('bottom',))
    r.m.box((-0.9, -0.38, 0.3), (0.9, 0.38, 0.35), mat('reedMat'), M=M, skip=('bottom',))
    r.solid(M, (-0.95, -0.42, 0), (0.95, 0.42, 0.4))
    cushion(r, r.at(0.3, -1.9, z, 180), 'kitCloth4f6470')
    use(r, 'wornMat', 'look', r.at(0.3, -1.9, z, 180), at=(0, 0, 0.12), stand=(0, -0.9))
    N = r.at(0, v.y1 - 0.01, z)  # the door from within: brick, and the mortar struck smooth on this side
    r.m.box((-0.55, -0.06, 0), (0.55, 0, 2.1), mat('stone8a6a58_0.5_0.2_0'), M=N, skip=('bottom', 'back'))
    for s in (-1, 1):
        r.m.box((s * 0.61 - 0.06, -0.09, 0), (s * 0.61 + 0.06, 0, 2.16), r.dark['Z'], M=N, skip=('bottom', 'back'))
    r.m.box((-0.75, -0.1, 2.16), (0.75, 0, 2.3), r.dark['X'], M=N, skip=('back',))
    use(r, 'brickedFromInside', 'look', N, at=(0, 0, 1.3), stand=(0, -0.9))
    M = r.at(1.75, v.y1 - 0.55, z, 12)  # the bricks left over, the trough, the trowel
    for k in range(7):
        r.m.box((-0.3 + 0.27 * (k % 3), -0.13, 0.115 * (k // 3)), (-0.06 + 0.27 * (k % 3), 0.0, 0.11 + 0.115 * (k // 3)), mat('stone8a6a58_0.5_0.2_0'), M=M)
    r.solid(M, (-0.35, -0.2, 0), (0.55, 0.05, 0.36))
    r.m.box((0.62, -0.32, 0), (1.0, 0.0, 0.16), r.brown['X'], M=M, skip=('bottom',))
    r.m.box((0.66, -0.28, 0.16), (0.96, -0.04, 0.164), mat('flatc4b899'), M=M, skip=('bottom',))
    r.m.add([(0.7, -0.45, 0.012), (0.86, -0.4, 0.012), (0.84, -0.56, 0.012)], [(0, 1, 2)], mat('kitSteel'), smooth=False, M=M, hint=(0, 0, 1))
    r.solid(M, (0.62, -0.32, 0), (1.0, 0.0, 0.2))
    Q.scratches(r, r.at(v.x - 0.02, -1.9, z, -90), 4.2, 2.3, n=330)
    use(r, 'tooManyDays', 'read', r.at(v.x - 0.02, -1.9, z, -90), at=(0, 0, 1.3), stand=(0, -0.8))
    books(r, r.at(-1.75, v.y1 - 0.2, z), w=1.0, h=1.9)
    use(r, 'leftBooks', 'search', r.at(-1.75, v.y1 - 0.2, z), at=(0, 0, 1.2), stand=(0, -0.8))
    for k in range(9):  # stone and dust by the gap
        x, y, s = 0.35 + 0.27 * (k % 4), v.y0 + 0.3 + 0.19 * (k // 3) + 0.05 * (k % 2), 0.1 + 0.05 * ((k * 5) % 4)
        r.m.box((-s / 2, -s / 2, 0), (s / 2, s / 2, s * 0.6), mat(WHITE), M=r.at(x + 0.4, y, z, 31 * k), skip=('bottom',))
    r.light(0.0, v.y0 + 0.9, z + 1.6, 4.5)


nest('seclusionHouseSealed', ['quarters'], left, leaf='none', wall='flatb7a57c', floor='stone')
