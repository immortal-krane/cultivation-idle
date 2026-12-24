"""Inside the Nine Star Formation Pavilion's later houses (starsect.py). The outside's own numbers, SHAPES, give the walls and floors.

  the gate house        the gatekeeper's: tea poured, brazier lit, the bed made, and nobody
  the star tower        where one is received; the readers' desks; the reckoning room under the great sphere
  the instrument house  the foot of the great tube, and the wheel that turns the dome
  the chart hall        the tables where the valley is drawn; above it the archive
  the array works       flags; discs; stone figures
  the Master's tower    what is carried in for her each morning; above it a mat before a door that has not opened in a hundred years
"""
import math

from mathutils import Matrix, Vector

import parts as P
import sectcraft as Q
import starsect as S
from furniture import bed, books, cabinet, chest, desk, lamp, mat, pot, rack, rug, screen, shift, stores, table, tea_things, vat
from lamprooms import cup, rolls
from sectframe import Nest, use
from sectpieces import STRAW, bench as seat, cushion, drawers, map_table

NIGHT, PALE, GILT, BRONZE, SKY = 'kitCloth3f5873', 'flate6dfcd', 'kitGilt', 'kitBronze', 'lanternPaper9cc4ee'
LAMP, BLUE = '#e8d9b4', '#9cc4ee'
TAU, UP = math.tau, (0, 0, 1)
HOUSES = []


def nest(name, uses, *fits, **more):
    h = Nest(name, 'starsect', S.SHAPES[name], uses, **dict({'frame': 'timber4a4136', 'wall': PALE}, **more))
    h.fits = list(fits)
    HOUSES.append(h)
    return h


def lights(r, v, spots, drop=0.6, reach=6.0, paper=LAMP):
    for x, y in spots:
        lamp(r, x, y, v.top - 0.2, drop=drop, reach=reach, paper=paper)


# -- the sect's own things ---------------------------------------------------------------------------------------------------

STAR = [(math.cos(TAU * k / 8 + TAU / 16), math.sin(TAU * k / 8 + TAU / 16)) for k in range(8)] + [(0.0, 0.0)]
WALKED = (5, 2, 7, 4, 8, 1, 6, 3, 0)


def array(r, M, a, base=None, line=GILT, z=0.0, lit=()):
    """A formation: two rings and nine stars, joined in the order in which they are walked. Flat, on a floor, a table or a disc."""
    if base:
        r.m.lathe([(a, z), (a - 0.03, z + 0.015), (0, z + 0.016)], mat(base), n=32, M=M, smooth=False, hint=UP)
        z += 0.018
    for q, w in ((0.93, 0.03), (0.4, 0.025)):
        r.m.lathe([(a * q, z), (a * (q - w), z)], mat(line), n=32, M=M, smooth=False, hint=tuple(M.to_3x3() @ Vector(UP)))
    p = [Vector((x * a * 0.74, y * a * 0.74, z)) for x, y in STAR]
    for i, (j, k) in enumerate(zip(WALKED, WALKED[1:])):
        t = (p[k] - p[j]).cross(Vector(UP)).normalized() * a * 0.012
        e = Vector((0, 0, 0.001 + 0.001 * (i % 4)))
        r.m.add([p[j] - t + e, p[k] - t + e, p[k] + t + e, p[j] + t + e], [(0, 1, 2, 3)], mat(line), smooth=False, M=M, hint=tuple(M.to_3x3() @ Vector(UP)))
    for k, q in enumerate(p):
        r.m.lathe([(a * 0.06, 0), (a * 0.05, 0.016), (0, 0.018)], mat(SKY if k in lit else line), n=8, M=M @ Matrix.Translation(q), smooth=False)


def sphere(r, M, s=1.0, foot=0.8):
    """An armillary sphere on a stand, as high as the chest."""
    b, X = mat(BRONZE), Matrix.Rotation(math.pi / 2, 4, 'X')
    r.m.lathe([(0, 0), (0.3 * s, 0), (0.3 * s, 0.05), (0.08, 0.14), (0.05, foot - 0.1), (0.13 * s, foot), (0, foot)], r.dark['Z'], n=10, M=M, smooth=False)
    T, a = shift(M, 0, 0, foot + 0.42 * s), 0.4 * s
    for R, q in ((X, 1.0), (Matrix.Rotation(0.41, 4, 'X'), 1.03), (Matrix.Rotation(math.pi / 2, 4, 'Z') @ X, 0.97), (Matrix.Rotation(-0.7, 4, 'Y'), 0.75)):
        w = 0.035 * s
        r.m.lathe([(a * q - w, -w / 2), (a * q, -w / 2), (a * q, w / 2), (a * q - w, w / 2)], b, n=20, M=T @ R, loop=True, smooth=False)
    P.ball(r.m, T @ Vector((0, 0, 0)), 0.085 * s, mat(SKY), n=9, rings=6)
    r.solid(M, (-0.42 * s, -0.42 * s, 0), (0.42 * s, 0.42 * s, foot + 0.84 * s))


def disc(r, M, a, t=0.05):
    """A bronze formation disc, lying at M."""
    r.m.lathe([(0, 0), (a, 0), (a, t), (0, t)], mat(BRONZE), n=20, M=M, smooth=False)
    array(r, M, a, z=t + 0.002)


def globe(r, x, y, z, s=0.12, reach=4.5, light=True):
    P.ball(r.m, (x, y, z), s, mat(SKY), n=10, rings=7)
    if light:
        r.light(x, y, z, reach)


def chart(r, M, w, h, stand=0.0):
    """A sky chart on a wall: night blue, with stars and the lines between them. M: the wall's face, its middle at the bottom.
    `stand`: it stands on two feet of its own instead, its lower edge so high."""
    if stand:
        for s in (-1, 1):
            r.m.box((s * (w / 2 - 0.25) - 0.04, 0, 0), (s * (w / 2 - 0.25) + 0.04, 0.07, stand + h * 0.8), r.dark['Z'], M=M, skip=('bottom',))
            r.m.box((s * (w / 2 - 0.25) - 0.05, -0.26, 0), (s * (w / 2 - 0.25) + 0.05, 0.3, 0.09), r.dark['Y'], M=M, skip=('bottom',))
        r.solid(M, (-w / 2, -0.26, 0), (w / 2, 0.3, stand + h))
        r.m.box((-w / 2, 0.0, stand), (w / 2, 0.02, stand + h), r.dark['X'], M=M)
        M = shift(M, 0, 0, stand)
    r.m.box((-w / 2, -0.03, 0), (w / 2, 0, h), mat('flat2f3a44'), M=M, skip=('back',))
    for x in (-w / 2 - 0.03, w / 2 - 0.03):
        r.m.box((x, -0.05, -0.03), (x + 0.06, -0.002, h + 0.03), r.dark['Z'], M=M, skip=('back',))
    for q in (-0.05, h):
        r.m.box((-w / 2 - 0.06, -0.055, q), (w / 2 + 0.06, -0.001, q + 0.06), r.dark['X'], M=M, skip=('back',))
    pts = [Vector((w * 0.86 * (((k * 0.7549) % 1) - 0.5), -0.033, h * (0.08 + 0.84 * ((k * 0.5698 + 0.13) % 1)))) for k in range(26)]
    for k, p in enumerate(pts):
        a = 0.022 if k % 5 == 0 else 0.011
        r.m.box(tuple(p - Vector((a, 0.004, a))), tuple(p + Vector((a, 0.0, a))), mat(GILT if k % 5 == 0 else 'flate6dcc6'), M=M, skip=('back',))
    order = sorted(range(26), key=lambda k: pts[k].x)
    for j, k in zip(order[::2], order[2::2]):
        if (pts[j] - pts[k]).length < h * 0.7:
            u = (pts[k] - pts[j]).normalized()
            t = Vector((-u.z, 0, u.x)) * 0.004
            r.m.add([pts[j] - t, pts[k] - t, pts[k] + t, pts[j] + t], [(0, 1, 2, 3)], mat('flat8a969a'), smooth=False, M=M, hint=tuple(M.to_3x3() @ Vector((0, -1, 0))))


def post(r, M, h):
    """A pillar of the sect's dark timber on a pale foot, a ring of bronze at the height of a hand."""
    r.m.lathe([(0.32, 0), (0.32, 0.12), (0.24, 0.18)], mat('flata9a69c'), n=12, M=M, smooth=False)
    r.m.lathe([(0.2, 0.14), (0.18, h)], r.dark['Z'], n=12, M=M)
    r.m.lathe([(0.19, 1.3), (0.215, 1.3), (0.215, 1.38), (0.19, 1.38)], mat(BRONZE), n=12, M=M, loop=True, smooth=False)
    r.solid(M, (-0.24, -0.24, 0), (0.24, 0.24, h))


def brazier(r, M, s=1.0):
    r.m.lathe([(0, 0), (0.2 * s, 0), (0.12 * s, 0.1), (0.12 * s, 0.24), (0.3 * s, 0.4), (0.32 * s, 0.52), (0.26 * s, 0.52), (0.22 * s, 0.44), (0, 0.42)], mat(BRONZE), n=12, M=M, smooth=False)
    r.m.lathe([(0.23 * s, 0.455), (0.1 * s, 0.5), (0, 0.49)], mat(Q.FIRE), n=9, M=M, smooth=False)
    r.solid(M, (-0.32 * s, -0.32 * s, 0), (0.32 * s, 0.32 * s, 0.55))
    p = M @ Vector((0, 0, 0.95))
    r.light(p.x, p.y, p.z, 4.0)


# -- the rooms ------------------------------------------------------------------------------------------------------------------

def keeper(h, r, v):
    z = v.floor
    bed(r, r.at(-v.x + 0.5, v.y1 - 1.08, z), w=0.9, cloth=NIGHT)
    r.spots.pop()  # nobody has ever been seen in it
    M = r.at(1.25, 1.25, z)
    table(r, M, w=0.9, d=0.7, woods=r.dark, only=(0, 1))
    tea_things(r, M, cups=2)
    use(r, 'keepersTea', 'look', M, at=(0, 0, 0.85), stand=(-0.95, 0), look=90)
    brazier(r, r.at(0.1, v.y1 - 0.45, z), 0.9)
    M = r.at(v.x - 0.02, -0.85, z, -90)  # nine keys on nine nails, and one nail with none
    r.m.box((-0.75, -0.04, 1.35), (0.75, 0, 1.75), r.brown['X'], M=M, skip=('back',))
    for k in range(10):
        x = -0.66 + 0.147 * k
        r.m.box((x - 0.008, -0.09, 1.66), (x + 0.008, -0.04, 1.68), mat(Q.SOOT), M=M)
        if k != 6:
            r.m.box((x - 0.012, -0.075, 1.42), (x + 0.012, -0.055, 1.66), mat(BRONZE), M=M)
            r.m.box((x - 0.03, -0.075, 1.42), (x + 0.03, -0.055, 1.46), mat(BRONZE), M=M)
    use(r, 'gateKeys', 'look', M, at=(0, 0, 1.55), stand=(0, -0.75))
    chest(r, r.at(-v.x + 0.32, -1.1, z, 90), w=0.9)
    globe(r, 0, 0.1, v.top - 0.55, 0.12)
    P.pole(r.m, (0, 0.1, v.top - 0.45), (0, 0.1, v.top), 0.008, r.dark['Z'], n=4)


nest('starGateHouse', ['quarters'], keeper, leaf='single', floor='stone')


def received(h, r, v):
    z = v.floor
    array(r, r.at(0, -0.6, z + 0.036), 1.35, 'flat2f3a44', lit=(8,))
    use(r, 'floorStars', 'look', r.at(0, -0.6, z), at=(0, 0, 0.1), stand=(0, 0))
    M = r.at(-2.3, -0.7, z, 90)
    desk(r, M)
    r.spots[-1]['look'] = 'clerk'
    use(r, 'askReading', 'ask', M, at=(0, 0, 0.9), stand=(0, -0.85))
    M = r.at(v.x - 0.24, -1.0, z, -90)
    seat(r, M, 2.0)
    r.spot('sit', M, 0.45, 0.02, 0, look='petitioner')
    pot(r, r.at(v.x - 0.4, v.y0 + 0.4, z), 0.9)
    pot(r, r.at(-v.x + 0.4, v.y0 + 0.4, z), 0.9)
    lights(r, v, ((0, -0.6),), drop=0.8, reach=7.0)


def readers(h, r, v):
    z = v.floor
    for k, y in enumerate((-0.9, 0.95)):
        M = r.at(1.5, y, z, -90 if k else -90)
        desk(r, M)
        r.spots[-1]['look'] = 'disciple'
        use(r, f'readersDesk{k}', 'read', M, at=(0, 0, 0.8), stand=(0, -0.85))
    rolls(r, r.at(-v.x + 0.2, 0.2, z, 90), 2.4)
    use(r, 'skyRolls', 'search', r.at(-v.x + 0.2, 0.2, z, 90), at=(0, -0.1, 1.2), stand=(0, -0.62))
    lights(r, v, ((0, 0.2),), drop=0.7, reach=7.0)


def reckoning(h, r, v):
    z = v.floor
    M = r.at(-0.2, 0.55, z)
    table(r, M, w=1.8, d=1.3, woods=r.dark, only=())
    array(r, shift(M, 0, 0, 0.762), 0.55, 'flat2f3a44', lit=(2, 5, 8))
    use(r, 'reckoningTable', 'work', M, at=(0, 0, 0.85), stand=(-0.3, -1.05))
    r.spot('stand', M, 1.35, 0.1, 90, look='elder')
    chart(r, r.at(0.0, v.y1, z + 0.72), 3.0, 1.25)
    use(r, 'skyChart', 'read', r.at(1.7, v.y1, z), at=(-1.0, 0, 1.6), stand=(-0.1, -0.75))
    sphere(r, r.at(v.x - 0.6, 0.1, z), 0.95)
    Q.hatch_ladder(r, r.at(-v.x + 0.35, 0.9, z, 90), v.top - z)
    use(r, 'sphereLadder', 'look', r.at(-v.x + 0.35, 0.9, z, 90), at=(0, -0.3, 1.5), stand=(0, -1.05))
    lights(r, v, ((-0.2, 0.4),), drop=0.6, reach=6.5)
    globe(r, 2.4, v.y1 - 0.3, z + 1.7, 0.1, reach=3.5)
    P.pole(r.m, (2.4, v.y1 - 0.3, z + 1.8), (2.4, v.y1 - 0.3, v.top), 0.008, r.dark['Z'], n=4)


nest('starTower', ['office', 'study', 'study'], received, readers, reckoning, floor='stone', hours=(8, 20))


def great_tube(h, r, v):
    z, b = v.floor, mat(BRONZE)
    M = r.at(0, 0.6, z)  # the column that carries the dome's instrument, a ring gear round it, a winch to turn it by
    r.m.lathe([(0, 0), (1.35, 0), (1.35, 0.14), (0.85, 0.22), (0.7, 0.3), (0.62, 1.1), (0.62, v.top - z)], mat(Q.STONE), n=20, M=M, smooth=False)
    r.m.lathe([(0.63, 1.2), (1.05, 1.2), (1.05, 1.32), (0.63, 1.32)], b, n=24, M=M, loop=True, smooth=False)
    for k in range(24):
        a = TAU * k / 24
        r.m.box((1.03, -0.05, 1.2), (1.13, 0.05, 1.32), b, M=M @ Matrix.Rotation(a, 4, 'Z'))
    for k in range(9):
        a = TAU * (k + 0.5) / 9
        P.ball(r.m, M @ Vector((0.64 * math.cos(a), 0.64 * math.sin(a), 1.9)), 0.07, mat(SKY if k % 2 == 0 else GILT), n=7, rings=5)
    r.solid(M, (-1.1, -1.1, 0), (1.1, 1.1, 2.4))
    N = r.at(1.75, 0.6, z)
    for s in (-1, 1):
        r.m.box((-0.08, s * 0.36 - 0.06, 0), (0.08, s * 0.36 + 0.06, 1.34), r.dark['Z'], M=N, skip=('bottom',))
    P.pole(r.m, N @ Vector((0, -0.5, 1.2)), N @ Vector((0, 0.42, 1.2)), 0.07, r.brown['Y'], n=8)
    for k in range(4):
        a = TAU * k / 4 + 0.4
        P.pole(r.m, N @ Vector((0, -0.52, 1.2)), N @ Vector((0.38 * math.cos(a), -0.52, 1.2 + 0.38 * math.sin(a))), 0.022, r.brown['Z'], n=5)
    r.solid(N, (-0.4, -0.55, 0), (0.4, 0.45, 1.55))
    use(r, 'domeWinch', 'work', N, at=(0, -0.5, 1.2), stand=(0, -1.15))
    use(r, 'greatTube', 'look', M, at=(0, -0.6, 1.6), stand=(-0.35, -1.75))
    r.spot('stand', M, -1.75, -0.4, -60, look='elder')
    for k, x in enumerate((-3.9, 3.9)):
        sphere(r, r.at(x, v.y1 - 0.75, z), 1.0 + 0.1 * k)
    use(r, 'oldSphere', 'look', r.at(-3.9, v.y1 - 0.75, z), at=(0, 0, 1.2), stand=(0, -1.05))
    M = r.at(v.x - 0.32, -0.9, z, -90)
    t = Q.bench(r, M, 2.6, d=0.6)
    for k in range(3):
        disc(r, shift(M, -0.85 + 0.8 * k, 0, t), 0.2, 0.03)
    Q.tools(r, M, t, (-0.45, 0.4, 1.05))
    Q.worker(r, M, 'disciple', x=0.35, d=0.6)
    use(r, 'lensBench', 'work', M, at=(0, 0, 0.95), stand=(-0.7, -0.75))
    M = r.at(-3.6, -1.9, z, 90)
    desk(r, M)
    r.spots[-1]['look'] = 'clerk'
    use(r, 'nightLog', 'read', M, at=(0, 0, 0.8), stand=(0, -0.85))
    rolls(r, r.at(-v.x + 0.2, 0.9, z, 90), 1.9)
    chart(r, r.at(0, v.y1 - 0.4, z), 2.8, 1.4, stand=0.7)
    lights(r, v, ((-3.0, 0.3), (2.9, -1.6)), reach=6.0)


nest('instrumentHouse', ['study'], great_tube, hours=(8, 23), floor='stone')


def charts(h, r, v):
    z = v.floor
    M = r.at(0, 0.0, z)  # the valley, drawn as it is this year, pins where the qi runs backwards
    map_table(r, M, w=4.6, d=2.0)
    for k in range(9):
        x, y = -1.9 + 0.47 * k, 0.55 * math.sin(k * 2.2)
        P.pole(r.m, M @ Vector((x, y, 0.77)), M @ Vector((x, y, 1.02)), 0.006, r.dark['Z'], n=3)
        r.m.box((x, y - 0.003, 0.95), (x + 0.09, y + 0.003, 1.02), mat('kitCloth7a3b34' if k % 2 else NIGHT), M=M)
    use(r, 'valleyChart', 'read', M, at=(0, 0, 0.85), stand=(-0.8, -1.5))
    r.spot('stand', M, 1.2, -1.45, 180, look='elder')
    r.spot('stand', M, -1.5, 1.45, 0, look='disciple')
    for s in (-1, 1):
        for y in (-2.9, 2.5):
            post(r, r.at(s * 3.9, y, z), v.top - z)
        for k, y in enumerate((-2.3, 1.4)):
            M = r.at(s * 5.9, y, z, 90 * s)
            desk(r, M)
            if (k + (s > 0)) % 2:
                r.spots.pop()
            else:
                r.spots[-1]['look'] = 'clerk'
        chart(r, r.at(s * (v.x - 0.4), -0.4, z, -90 * s), 2.0, 1.4, stand=0.7)
        lights(r, v, ((s * 2.4, -0.4), (s * 6.0, 0.6)), drop=1.3, reach=6.5)
    use(r, 'draughtDesk', 'work', r.at(5.9, 1.4, z, 90), at=(0, 0, 0.8), stand=(0, -0.85))
    use(r, 'skyChart', 'read', r.at(-v.x + 0.4, -0.4, z, 90), at=(0, 0, 1.4), stand=(0, -0.85))
    array(r, r.at(0, -3.45, z + 0.036), 1.2, 'flat2f3a44', lit=(8,))
    rolls(r, r.at(5.2, v.y0 + 0.2, z, 180), 2.6)
    rolls(r, r.at(-5.2, v.y0 + 0.2, z, 180), 2.6)


def archive(h, r, v):
    z = v.floor
    for k, x in enumerate((-4.0, -2.2, -0.4)):  # shelves stand in rows out from the front wall, a gate of lattice before the last
        for s, f in ((-1, -90), (1, 90)):
            books(r, r.at(x + 0.2 * s, v.y0 + 1.15, z, 90 if s > 0 else -90), w=2.1, h=2.1)
    use(r, 'archiveShelves', 'search', r.at(-2.0, v.y0 + 1.15, z, 90), at=(0, 0, 1.3), stand=(0, -0.7))
    M = r.at(3.9, -0.9, z, 0)
    desk(r, M)
    r.spots[-1]['look'] = 'elder'
    use(r, 'archivistsDesk', 'ask', M, at=(0, 0, 0.9), stand=(0, -0.85))
    sphere(r, r.at(v.x - 0.6, v.y0 + 0.6, z), 0.85)
    M = r.at(3.6, v.y1 - 0.26, z)
    drawers(r, M, w=1.8)
    use(r, 'arrayDrawers', 'search', M, at=(0, -0.2, 1.1), stand=(0, -0.75))
    lights(r, v, ((-3.0, 0.6), (3.2, 0.2)), reach=6.0)
    globe(r, 1.55, v.y0 + 0.5, z + 1.75, 0.11, reach=3.5)
    P.pole(r.m, (1.55, v.y0 + 0.5, z + 1.85), (1.55, v.y0 + 0.5, v.top), 0.008, r.dark['Z'], n=4)


nest('chartHall', ['study', 'study'], charts, archive, hours=(8, 20))


# -- the array works --------------------------------------------------------------------------------------------------------------

def flags(h, r, v):
    z = v.floor
    cloths = ('kitCloth7a3b34', NIGHT, 'kitClotha8864a')
    M = r.at(-0.3, 0.5, z)  # the cutting table: a length of cloth across it, a flag pinned out
    r.m.box((-1.5, -0.6, 0.72), (1.5, 0.6, 0.8), r.brown['X'], M=M)
    for sx in (-1, 1):
        for sy in (-1, 1):
            r.m.box((sx * 1.35 - 0.06, sy * 0.46 - 0.06, 0), (sx * 1.35 + 0.06, sy * 0.46 + 0.06, 0.72), r.brown['Z'], M=M, skip=('bottom', 'top'))
    r.solid(M, (-1.5, -0.6, 0), (1.5, 0.6, 0.8))
    r.m.box((-1.3, -0.42, 0.8), (0.1, 0.42, 0.812), mat(NIGHT), M=M, skip=('bottom',))
    r.m.box((0.4, -0.3, 0.8), (1.2, 0.3, 0.812), mat(cloths[0]), M=M, skip=('bottom',))
    array(r, shift(M, 0.8, 0, 0.812), 0.25, line='flate6dcc6')
    Q.worker(r, M, '', side=1, x=0.5, d=1.2)
    use(r, 'flagTable', 'work', M, at=(0, 0, 0.9), stand=(0.2, -1.0))
    for k in range(9):  # nine finished, in a stand along the back wall
        x = -3.9 + 0.42 * k
        P.pole(r.m, (x, v.y1 - 0.25, z + 0.06), (x, v.y1 - 0.2, z + 2.3), 0.02, r.brown['Z'], n=5)
        r.m.box((x + 0.02, v.y1 - 0.225, z + 1.75), (x + 0.36, v.y1 - 0.213, z + 2.24), mat(cloths[k % 3]))
    r.m.box((-4.1, v.y1 - 0.42, z), (-0.1, v.y1 - 0.06, z + 0.12), r.dark['X'], skip=('bottom',))
    r.solid(r.at(0, 0, z), (-4.1, v.y1 - 0.42, 0), (-0.1, v.y1, 2.0))
    use(r, 'nineFlags', 'take', r.at(-2.1, v.y1 - 0.2, z), at=(0, 0, 1.6), stand=(0, -0.95))
    rack(r, r.at(v.x - 0.24, 0.7, z, -90), 2.6, 'cloth')
    use(r, 'clothShelf', 'search', r.at(v.x - 0.24, 0.7, z, -90), at=(0, 0, 1.1), stand=(0, -0.8))
    M = r.at(-3.0, -1.7, z, 90)
    table(r, M, w=1.2, d=0.8, only=(0,), sitters=[(0, ())])
    r.spots[-1]['look'] = ''
    for k in range(3):
        r.m.lathe([(0, 0), (0.05, 0), (0.05, 0.1), (0, 0.1)], mat(cloths[k]), n=8, M=shift(M, -0.3 + 0.2 * k, 0.05, 0.76), smooth=False)
    chest(r, r.at(2.8, v.y1 - 0.3, z), w=1.2)
    stores(r, r.at(2.9, v.y0 + 0.3, z, 180), w=1.3)
    lights(r, v, ((-1.8, -0.6), (1.9, -0.4)))


nest('starFlagHouse', ['shop'], flags, hours=(8, 19))


def discs(h, r, v):
    z = v.floor
    M = r.at(3.0, v.y1 - 0.66, z)
    Q.furnace(r, M, v.top - z, w=1.7, d=1.2)
    use(r, 'discFurnace', 'work', M, at=(0, -0.7, 0.8), stand=(0, -1.3))
    M = r.at(0.2, 0.6, z)  # the casting bed: sand in a frame, a disc just turned out of it
    r.m.box((-1.0, -0.8, 0), (1.0, 0.8, 0.42), mat(Q.BRICK), M=M, skip=('bottom',))
    r.m.box((-0.88, -0.68, 0.42), (0.88, 0.68, 0.45), mat('flatc2b89f'), M=M, skip=('bottom',))
    r.solid(M, (-1.0, -0.8, 0), (1.0, 0.8, 0.5))
    disc(r, shift(M, 0, 0, 0.45), 0.58, 0.07)
    use(r, 'castingBed', 'work', M, at=(0, 0, 0.55), stand=(0, -1.2))
    r.spot('stand', M, 1.4, 0.0, 90, look='')
    M = r.at(-v.x + 0.02, 0.3, z, 90)  # finished discs on pegs along the left wall, large and small
    for k, (x, q, a) in enumerate(((-1.5, 1.5, 0.42), (-0.5, 1.7, 0.5), (0.65, 1.55, 0.55), (1.7, 1.65, 0.4))):
        disc(r, shift(M, x, -0.03, q) @ Matrix.Rotation(math.pi / 2, 4, 'X'), a, 0.05)
    use(r, 'discWall', 'look', M, at=(0, 0, 1.6), stand=(0, -0.85))
    M = r.at(-2.5, v.y1 - 0.4, z)
    t = Q.bench(r, M, 2.4, d=0.7)
    disc(r, shift(M, -0.5, 0, t), 0.27, 0.03)
    Q.tools(r, M, t, (0.05, 0.4, 0.8))
    Q.worker(r, M, '', x=-0.4, d=0.7)
    use(r, 'gravingBench', 'work', M, at=(0.4, 0, 0.95), stand=(0.5, -0.8))
    vat(r, r.at(v.x - 0.5, -0.6, z), 0.95)
    stores(r, r.at(2.7, v.y0 + 0.3, z, 180), w=1.4)
    lights(r, v, ((-2.0, -0.8), (1.8, -1.4)))


nest('starDiscFoundry', ['shop'], discs, hours=(8, 19), floor='stone')


def _figure(r, M, state='whole'):
    """A stone guard as they stand outside (starsect._guard), in the room's own colours."""
    a, b = mat('flata39a86'), mat(Q.STONE)
    r.m.box((-0.4, -0.32, 0), (0.4, 0.32, 0.12), b, M=M, skip=('bottom',))
    if state == 'block':
        r.m.taper((0, 0), 0.12, 0.95, (0.6, 0.46), (0.5, 0.38), a, M=M, skip=('bottom',))
        r.m.box((-0.35, -0.27, 0.95), (0.35, 0.27, 1.75), a, M=M)
    else:
        r.m.lathe([(0.31, 0.12), (0.24, 0.6), (0.2, 0.95), (0.27, 1.25), (0.2, 1.45), (0.08, 1.49), (0, 1.49)], a, n=10, M=M @ Matrix.Diagonal((1.15, 0.82, 1, 1)))
        if state == 'whole':
            P.ball(r.m, M @ Vector((0, 0, 1.64)), 0.15, a, n=10, rings=7)
    r.solid(M, (-0.42, -0.36, 0), (0.42, 0.34, 1.8))


def figures(h, r, v):
    z = v.floor
    for k, x in enumerate((-3.7, -2.5, 2.6, 3.8)):
        _figure(r, r.at(x, v.y1 - 0.45, z), ('whole', 'whole', 'headless', 'block')[k])
    use(r, 'stoneGuards', 'look', r.at(-3.1, v.y1 - 0.45, z), at=(0, 0, 1.3), stand=(0, -1.1))
    M = r.at(0.0, v.y1 - 0.4, z)  # heads on a shelf, waiting
    t = Q.bench(r, M, 2.4, d=0.6, h=0.9)
    for k in range(5):
        P.ball(r.m, M @ Vector((-0.9 + 0.45 * k, 0, t + 0.14)), 0.145, mat('flata39a86'), n=10, rings=7)
    use(r, 'headShelf', 'look', M, at=(0, 0, 1.05), stand=(0, -0.75))
    M = r.at(-0.6, 0.0, z)  # one on trestles, its back open: the disc that drives it goes in there
    for s in (-1, 1):
        r.m.box((s * 0.7 - 0.08, -0.4, 0), (s * 0.7 + 0.08, 0.4, 0.55), r.brown['Y'], M=M, skip=('bottom',))
    r.m.lathe([(0.3, -0.85), (0.24, -0.3), (0.2, 0.1), (0.27, 0.45), (0.18, 0.7), (0, 0.72)], mat('flata39a86'), n=10, M=shift(M, 0, 0, 0.8) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
    r.m.lathe([(0.3, -0.85), (0, -0.85)], mat('flata39a86'), n=10, M=shift(M, 0, 0, 0.8) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), hint=(-1, 0, 0))
    disc(r, shift(M, 0.3, 0, 1.035), 0.15, 0.03)
    r.solid(M, (-0.9, -0.42, 0), (0.8, 0.42, 1.1))
    r.spot('stand', M, 0.2, 0.8, 0, look='')
    use(r, 'openPuppet', 'work', M, at=(0, 0, 1.0), stand=(0.2, -0.85))
    M = r.at(v.x - 0.34, 0.2, z, -90)
    t = Q.bench(r, M, 2.2, d=0.6)
    Q.tools(r, M, t, (-0.8, -0.4, 0.0))
    disc(r, shift(M, 0.6, 0, t), 0.22, 0.03)
    Q.worker(r, M, '', x=-0.3, d=0.6)
    rack(r, r.at(-v.x + 0.24, -0.7, z, 90), 2.4, 'box')
    stores(r, r.at(2.8, v.y0 + 0.3, z, 180), w=1.3)
    lights(r, v, ((-1.9, -0.9), (1.9, -0.7)))


nest('starPuppetHouse', ['shop'], figures, hours=(8, 19))


# -- the Master's tower ---------------------------------------------------------------------------------------------------------------

def carried(h, r, v):
    """A table is laid for her each morning and cleared, untouched, each night."""
    z = v.floor
    M = r.at(-1.9, 0.6, z)
    table(r, M, w=1.3, d=0.9, only=(1,), woods=r.dark)
    tea_things(r, M, cups=1)
    for x in (-0.4, 0.42):
        r.m.lathe([(0, 0), (0.06, 0), (0.13, 0.08), (0.11, 0.08), (0, 0.03)], mat('flate6dfcd'), n=10, M=shift(M, x, -0.15, 0.76))
    use(r, 'untouchedTable', 'look', M, at=(0, 0, 0.8), stand=(0, -0.95))
    r.spot('stand', r.at(-3.3, -0.7, z, 60), 0, 0, 0, look='disciple')
    desk_ = r.at(2.6, -1.2, z, -90)
    desk(r, desk_)
    r.spots[-1]['look'] = 'clerk'
    use(r, 'lettersToHer', 'read', desk_, at=(0, 0, 0.8), stand=(0, -0.85))
    M = r.at(v.x - 0.26, 1.6, z, -90)  # a hundred years of letters, tied by the year
    rolls(r, M, 2.2)
    use(r, 'hundredYears', 'search', M, at=(0, -0.1, 1.2), stand=(0, -0.62))
    cabinet(r, r.at(-v.x + 0.3, 2.0, z, 90), w=1.2)
    sphere(r, r.at(-v.x + 0.6, -3.2, z), 0.9)
    pot(r, r.at(v.x - 0.4, v.y0 + 0.4, z), 1.0)
    lights(r, v, ((0, -0.9),), drop=0.9, reach=8.0)


def before(h, r, v):
    z, x, y = v.floor, 1.5, -0.6
    # her door: dark wood, nine bronze studs, dust on the sill; it has no handle on this side
    M = r.at(x - 0.07, y, z, -90)
    r.m.box((-0.95, -0.12, 0), (0.95, 0.0, 2.45), r.dark['X'], M=M, skip=('back', 'bottom'))
    r.m.box((-0.78, -0.16, 0.04), (-0.01, -0.12, 2.28), mat('flat2f3a44'), M=M)
    r.m.box((0.01, -0.16, 0.04), (0.78, -0.12, 2.28), mat('flat2f3a44'), M=M)
    array(r, shift(M, 0, -0.165, 1.35) @ Matrix.Rotation(math.pi / 2, 4, 'X'), 0.55)
    use(r, 'mastersDoor', 'knock', M, at=(0, -0.16, 1.3), stand=(0, -0.85))
    N = r.at(-1.1, y, z)
    array(r, shift(N, 0, 0, 0.036), 1.2, 'flat2f3a44', lit=(0, 1, 2, 3, 4, 5, 6, 7, 8))
    cushion(r, shift(N, 0, 0, 0.05), NIGHT)
    use(r, 'trialMat', 'sit', N, at=(0, 0, 0.17), stand=(0, 0), look=90)
    cushion(r, r.at(-2.9, -2.6, z, 150), STRAW, 'elder')
    for s in (-1, 1):
        for k in range(3):
            cup(r, shift(M, s * (1.3 + 0.35 * k), -0.25), k == 0, 1.5)
    chart(r, r.at(-v.x, y, z + 0.95, 90), 2.2, 1.0)
    chest(r, r.at(0.4, v.y0 + 0.3, z, 180), w=1.0)
    lights(r, v, ((-1.1, 0.0),), drop=0.7, reach=7.0, paper=BLUE)


t = nest('masterTower', ['quarters', 'hall'], carried, before, floor='stone')
t.wall_y(t.lv[1].y0, t.lv[1].y1, 1.5, t.lv[1].floor, t.lv[1].top, what=PALE)
