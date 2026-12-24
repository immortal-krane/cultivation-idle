"""Inside the houses of Heavenly Thunder Monastery (thundersect.py): ten rooms in nine houses.

  the cell houses     a passage with one stove, and six cells off it: a mat, a shelf, a slit of sky. In the other of the two, the last
                      cell is kept by somebody who has not come out of it for a long time
  the Iron Hall       below, posts, stones and an iron man to strike; above, where its master sits, eats and mends things
  the weight house    weights in rows, from what a child lifts to what nobody has
  the cold pool       the pool under the open roof, steps down on two sides, the water always running
  the bell foundry    the furnace, moulds in halves, wax bells in a row, and the wall where strikes are listened to
  the chant hall      cushions in eight rows, a leader's step, the great wooden fish and a stone chime
  the bell house      a bed, a sand clock, a cord through the ceiling
  the storm watch     one bed, one stove, one stool turned to the door, and marks for the strikes

What one can use has a name that never changes (lamprooms.use), kept in `r.things`. The rooms wear only colours the shared sheet
has. in_thundersect.py lets the houses in."""
import math

from mathutils import Matrix, Vector

import parts as P
import thundersect as TS
from furniture import books, cabinet, chest, desk, lamp, mat, rack, shift, stool, table, vat
from guestrooms import bell
from lamprooms import use
from pillrooms import BRICKS, GREY, IRON, SLIP, bellows, brazier, fire, flue, on, out, scales, stand, woodpile
from sectframe import Nest, seat
from sectpieces import bench, cushion, dais, pillar

STONE, DARK, WATER, ROPE = 'stone8e877a_1.0_0.5_0', 'flat4a4d4c', 'vatWater', 'flatb59a5e'
ROBE = 'kitCloth8f6a4a'


# -- the sect's own furniture, in the kits' colours ---------------------------------------------------------------------

def wall_x(r, x0, x1, y, z, top, thick=0.16, doors=()):
    """A wall of stone along x, open where doors (middle, width) say."""
    at, high = x0, 2.1
    for c, w in sorted(doors):
        r.m.box((at, y - thick / 2, z), (c - w / 2, y + thick / 2, top), mat(STONE), skip=('bottom', 'top'))
        r.solid(r.at(0, 0, z), (at, y - thick / 2, 0), (c - w / 2, y + thick / 2, 2.4))
        r.m.box((c - w / 2, y - thick / 2, z + high), (c + w / 2, y + thick / 2, top), mat(STONE), skip=('top',))
        r.m.box((c - w / 2 - 0.1, y - thick / 2 - 0.03, z + high - 0.12), (c + w / 2 + 0.1, y + thick / 2 + 0.03, z + high + 0.02), r.dark['X'])
        at = c + w / 2
    r.m.box((at, y - thick / 2, z), (x1, y + thick / 2, top), mat(STONE), skip=('bottom', 'top'))
    r.solid(r.at(0, 0, z), (at, y - thick / 2, 0), (x1, y + thick / 2, 2.4))


def wall_y(r, x, y0, y1, z, top, thick=0.14):
    r.m.box((x - thick / 2, y0, z), (x + thick / 2, y1, top), mat(STONE), skip=('bottom', 'top'))
    r.solid(r.at(0, 0, z), (x - thick / 2, y0, 0), (x + thick / 2, y1, 2.4))


def mat_bed(r, M, look=None, k=0):
    """A mat on a board, a blanket folded at its foot, a block of wood for the head."""
    r.m.box((-0.42, -0.95, 0), (0.42, 0.95, 0.12), r.dark['Y'], M=M, skip=('bottom',))
    r.m.box((-0.39, -0.92, 0.12), (0.39, 0.92, 0.17), mat('reedMat'), M=M, skip=('bottom',))
    r.m.box((-0.17, 0.66, 0.17), (0.17, 0.84, 0.28), r.brown['X'], M=M)
    if look:
        r.m.box((-0.4, -0.93, 0.17), (0.4, 0.3, 0.24), mat('kitCloth5f6e7a'), M=M, skip=('bottom',))
        r.spot('sleep', M, 0, 0, 0, look=look)
    else:
        r.m.box((-0.36, -0.9, 0.17), (0.36, -0.5, 0.32), mat(('kitCloth5f6e7a', 'kitCloth4f6470')[k % 2]), M=M, skip=('bottom',))
    r.solid(M, (-0.42, -0.95, 0), (0.42, 0.95, 0.3))


def lock(r, M, s=1.0, k=0):
    """A stone with a grip cut through it."""
    c = mat((GREY, DARK, 'flat8a969a')[k % 3])
    r.m.taper((0, 0), 0, 0.3 * s, (0.62 * s, 0.24 * s), (0.56 * s, 0.22 * s), c, M=M, skip=('bottom',))
    for e in (-1, 1):
        r.m.box((e * 0.2 * s - 0.06 * s, -0.09 * s, 0.3 * s), (e * 0.2 * s + 0.06 * s, 0.09 * s, 0.46 * s), c, M=M, skip=('bottom',))
    r.m.box((-0.26 * s, -0.09 * s, 0.46 * s), (0.26 * s, 0.09 * s, 0.56 * s), c, M=M)
    r.solid(M, (-0.31 * s, -0.14 * s, 0), (0.31 * s, 0.14 * s, 0.5 * s))


def bar(r, M, w=1.7, k=0):
    """An iron bar with a stone wheel at each end, on two rests."""
    P.pole(r.m, M @ Vector((-w / 2, 0, 0.62)), M @ Vector((w / 2, 0, 0.62)), 0.026, mat(IRON), n=7)
    q = 0.2 + 0.05 * k
    for s in (-1, 1):
        N = M @ Matrix.Translation((s * (w / 2 - 0.12), 0, 0.62)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
        r.m.lathe([(0.03, -0.07), (q, -0.07), (q + 0.015, 0), (q, 0.07), (0.03, 0.07)], mat((GREY, DARK)[k % 2]), n=14, M=N, smooth=False)
        r.m.box((s * w * 0.27 - 0.04, -0.2, 0), (s * w * 0.27 + 0.04, 0.2, 0.08), r.dark['Y'], M=M, skip=('bottom',))
        r.m.box((s * w * 0.27 - 0.035, -0.035, 0.08), (s * w * 0.27 + 0.035, 0.035, 0.595), r.dark['Z'], M=M)
    r.solid(M, (-w / 2, -q, 0), (w / 2, q, 0.85))


def post(r, M, k=0, high=1.8):
    r.m.lathe([(0.15, 0), (0.145, high), (0, high + 0.02)], r.brown['Z'], n=9, M=M, smooth=False)
    r.m.lathe([(0.28, 0), (0.25, 0.12), (0.15, 0.14)], mat(DARK), n=8, M=M, smooth=False)
    for a, b in ((0.8, 1.4),) if k % 2 else ((0.95, 1.5), (0.35, 0.6)):
        r.m.lathe([(0.15, a - 0.02), (0.185, a), (0.18, (a + b) / 2), (0.185, b), (0.15, b + 0.02)], mat(ROPE), n=9, M=M, smooth=False)
    r.solid(M, (-0.2, -0.2, 0), (0.2, 0.2, high))


def iron_man(r, M):
    """A man of iron on a turning foot, arms out, the chest and the hands beaten bright."""
    i, worn = mat(IRON), mat('kitSteel')
    r.m.lathe([(0.42, 0), (0.42, 0.1), (0.16, 0.16), (0.12, 0.7)], i, n=14, M=M, smooth=False)
    r.m.taper((0, 0), 0.7, 1.42, (0.34, 0.24), (0.56, 0.3), i, M=M)
    r.m.box((-0.15, -0.165, 1.05), (0.15, -0.12, 1.32), worn, M=M)
    P.pole(r.m, M @ Vector((0, 0, 1.4)), M @ Vector((0, 0, 1.52)), 0.07, i, n=8)
    P.ball(r.m, M @ Vector((0, 0, 1.64)), 0.145, i, n=10, rings=7, squash=(0.9, 1, 1.1))
    for s, (e, h) in ((-1, ((-0.5, -0.16, 1.12), (-0.34, -0.55, 1.2))), (1, ((0.52, -0.1, 1.42), (0.42, -0.52, 1.6)))):
        a = M @ Vector((s * 0.28, 0, 1.36))
        P.pole(r.m, a, M @ Vector(e), 0.06, i, n=7)
        P.pole(r.m, M @ Vector(e), M @ Vector(h), 0.05, i, n=7)
        P.ball(r.m, M @ Vector(e), 0.065, i, n=7, rings=4)
        P.ball(r.m, M @ Vector(h), 0.075, worn, n=8, rings=5)
    r.solid(M, (-0.55, -0.5, 0), (0.55, 0.3, 1.8))


def small_bell(r, M, s=0.2, what='kitBronze'):
    """A bell standing on its mouth."""
    h = 2.3 * s
    r.m.lathe([(s, 0), (s * 0.86, h * 0.28), (s * 0.78, h * 0.8), (s * 0.5, h * 0.98), (0, h)], mat(what), n=12, M=M)
    r.m.box((-0.12 * s, -0.05 * s, h), (0.12 * s, 0.05 * s, h * 1.12), mat(what), M=M)


def stove(r, M, top):
    """A stove of stone with a kettle on it, and its flue."""
    r.m.box((-0.45, -0.38, 0), (0.45, 0.38, 0.6), mat(BRICKS), M=M, skip=('bottom',))
    r.m.box((-0.5, -0.43, 0.6), (0.5, 0.4, 0.67), mat(GREY), M=M)
    r.m.box((-0.15, -0.395, 0.1), (0.15, -0.37, 0.4), mat('lanternPaperffa040'), M=M)
    r.m.lathe([(0, 0.67), (0.13, 0.67), (0.17, 0.77), (0.12, 0.88), (0.05, 0.9), (0.04, 0.94), (0, 0.95)], mat(IRON), n=11, M=shift(M, -0.2, -0.1))
    r.m.box((0.08, -0.02, 0.67), (0.36, 0.26, top), mat(BRICKS), M=M, skip=('bottom', 'top'))
    r.solid(M, (-0.5, -0.43, 0), (0.5, 0.4, 0.95))
    r.light(*(M @ Vector((0, -0.8, 0.8))), 3.5)


# -- the cells ---------------------------------------------------------------------------------------------------------------

def cells(silent):
    def fit(h, r, v):
        z, y, n = v.floor, 0.3, 6
        w = 2 * v.x / n
        doors = [(-v.x + w * k + 0.95, 1.12) for k in range(n)]
        wall_x(r, -v.x, v.x, y, z, v.top, doors=doors)
        for k in range(1, n):
            wall_y(r, -v.x + w * k, y + 0.08, v.y1, z, v.top)
        for k in range(n):
            x0, x1 = -v.x + w * k, -v.x + w * (k + 1)
            last = silent and k == n - 1
            M = r.at(x1 - 0.62, v.y1 - 1.05, z, 0)
            if last:
                # nothing to lie on; a floor worn into two hollows, a bowl put in through the wall, and somebody with his back to the door
                N = r.at((x0 + x1) / 2 + 0.05, v.y1 - 1.35, z, 180)
                for s in (-1, 1):
                    r.m.lathe([(0.2, 0.012), (0, 0.006)], mat(DARK), n=12, M=shift(N, s * 0.22, 0.0), hint=(0, 0, 1))
                r.spot('sit', N, 0, 0, 0, look='monk')
                r.m.box((7.2, v.y1 - 0.42, z), (7.8, v.y1 - 0.02, z + 0.42), mat(STONE), skip=('bottom',))
                r.solid(r.at(7.5, v.y1 - 0.22, z), (-0.3, -0.2, 0), (0.3, 0.2, 0.5))
                r.m.lathe([(0, 0), (0.07, 0), (0.11, 0.07), (0.095, 0.07), (0, 0.02)], mat('flatd8cdb2'), n=10, M=r.at(7.5, v.y1 - 0.24, z + 0.42))
                B = r.at(x0 + 0.42, v.y1 - 0.3, z)          # his bell, its mouth bound shut with cloth
                r.m.box((-0.2, -0.16, 0), (0.2, 0.16, 0.3), r.dark['X'], M=B, skip=('bottom',))
                small_bell(r, shift(B, 0, 0, 0.3), 0.13)
                r.m.lathe([(0.138, 0.0), (0.142, 0.1), (0.122, 0.12)], mat('kitClothd8cdb2'), n=12, M=shift(B, 0, 0, 0.3), smooth=False)
                r.solid(B, (-0.2, -0.16, 0), (0.2, 0.16, 0.6))
                use(r, 'silentMonk', 'sit', N, at=(0, 0, 0.8), stand=(0, 1.15), look=0)
                use(r, 'boundBell', 'look', B, at=(0, 0, 0.45), stand=(0.3, -0.75), look=20)
                for i in range(30):                          # strokes low on the wall: one a year
                    q = y + 1.0 + 0.055 * i + 0.05 * (i // 5)
                    r.m.box((x1 - 0.079, q, z + 0.7), (x1 - 0.07, q + 0.012, z + 0.86), mat(SLIP))
                use(r, 'yearMarks', 'look', r.at(x1 - 0.08, y + 1.9, z, -90), at=(0, 0, 0.8), stand=(0, -0.7))
                continue
            mat_bed(r, M, 'monk' if k == 1 else None, k)
            N = r.at(x0 + 0.62, v.y1 - 0.2, z)               # a shelf: a bowl, a book, a lamp
            r.m.box((-0.45, -0.14, 0.86), (0.45, 0.16, 0.9), r.brown['X'], M=N)
            r.m.lathe([(0, 0.9), (0.06, 0.9), (0.09, 0.97), (0.08, 0.97), (0, 0.92)], mat('flatd8cdb2'), n=9, M=shift(N, -0.25))
            r.m.box((0.02, -0.08, 0.9), (0.24, 0.08, 0.945), mat(('flat3f4a52', 'flat7a3b34', 'flat5d6b45')[k % 3]), M=N)
            cushion(r, r.at(x0 + 0.72, v.y1 - 1.35, z, 0), ROBE, look='monk' if k == 3 else None)
            r.m.box((x0 + 0.09, y + 1.55, z + 1.5), (x0 + 0.13, y + 2.1, z + 1.55), r.dark['Y'])   # one peg, one robe
            if k % 2 == 0:
                r.m.taper((x0 + 0.16, y + 1.82), z + 0.5, z + 1.5, (0.1, 0.42), (0.08, 0.26), mat(ROBE))
        use(r, 'cellMat', 'sit', r.at(-v.x + w * 2 + 0.72, v.y1 - 1.35, z, 0), at=(0, 0, 0.12), stand=(0, 0), look=180)
        stove(r, r.at(-6.9, v.y0 + 0.42, z, 180), v.top - z)
        bench(r, on(r, v, 'F', -4.0, 0.25), 3.0)
        r.spot('sit', on(r, v, 'F', -4.6, 0.25), 0, 0, 0, look='monk')
        rack(r, on(r, v, 'F', 3.4, 0.27), 1.9, 'pottery')
        vat(r, on(r, v, 'F', 5.6, 0.5), 0.95)
        for x in (-5.8, 0.0, 5.8):
            lamp(r, x, -1.1, v.top, drop=0.4)
    return fit


KEEP = dict(frame='timber4a4136', wall=STONE, floor='stone')
CELL = Nest('thunderCellHouse', 'thundersect', TS.CELLS, ['quarters'], **KEEP)
CELL.fits = [cells(False)]
SILENT = Nest('thunderSilentCells', 'thundersect', TS.CELLS, ['quarters'], **KEEP)
SILENT.fits = [cells(True)]


# -- the Iron Hall ----------------------------------------------------------------------------------------------------------------

def iron_low(h, r, v):
    z, up = v.floor, v.top - v.floor
    for x in (-5.0, 5.0):
        for y in (-1.9, 2.6):
            pillar(r, r.at(x, y, z), up, 0.26)
    r.m.box((-3.6, -2.6, z), (3.6, 2.7, z + 0.03), mat('reedMat'), skip=('bottom',))   # the mats where they wrestle
    for k, (x, f) in enumerate(((-1.4, 90), (1.4, -90))):
        r.spot('stand', r.at(x, 0.4, z, f), 0, 0, 0, look='disciple')
    use(r, 'ironMats', 'train', r.at(0, 0.4, z), at=(0, 0, 0.6), stand=(0, -1.6))
    M = r.at(-7.4, 0.4, z, 90)
    iron_man(r, M)
    use(r, 'ironMan', 'strike', M, at=(0, -0.2, 1.2), stand=(0, -1.05))
    for k in range(4):
        post(r, r.at(-8.0 + 1.5 * k, -4.1 + 0.25 * (k % 2), z), k)
    use(r, 'ropePost', 'strike', r.at(-6.5, -3.85, z), at=(0, 0, 1.2), stand=(0, 0.75), look=0)
    for k in range(5):
        lock(r, r.at(8.9, -3.4 + 0.95 * k, z, 90), 0.75 + 0.14 * k, k)
    use(r, 'stoneLocks', 'lift', r.at(8.9, -0.6, z, 90), at=(0, 0, 0.5), stand=(0, 0.95), look=-90)
    stand(r, r.at(7.4, -2.6, z, 90), 'disciple')
    bar(r, r.at(7.2, 2.6, z, 90), 1.9, 2)
    M = on(r, v, 'B', -6.2, 0.7)                                          # a trough of iron sand for the hands, a fire under it
    r.m.box((-1.1, -0.42, 0), (1.1, 0.42, 0.5), mat(BRICKS), M=M, skip=('bottom',))
    r.m.box((-1.15, -0.47, 0.5), (1.15, 0.47, 0.78), mat(IRON), M=M)
    r.m.box((-1.02, -0.35, 0.78), (1.02, 0.35, 0.79), mat('oreDust'), M=M, skip=('bottom',))
    r.m.box((-0.3, -0.435, 0.08), (0.3, -0.41, 0.34), mat('lanternPaperffa040'), M=M)
    r.solid(M, (-1.15, -0.47, 0), (1.15, 0.47, 0.8))
    r.light(*(M @ Vector((0, -0.9, 0.9))), 4.0)
    use(r, 'ironSand', 'train', M, at=(0, 0, 0.8), stand=(0, -1.0))
    bench(r, on(r, v, 'B', 5.6, 0.3), 3.0)
    cabinet(r, on(r, v, 'B', 2.6, 0.3), w=1.3)
    for x, y in ((-3.6, -3.4), (3.6, -3.4), (-3.4, 1.0), (3.4, 1.0)):
        lamp(r, x, y, v.top, drop=1.4)


def iron_high(h, r, v):
    z = v.floor
    dais(r, r.at(4.6, 1.0, z, -90), 3.0, 2.2)
    M = r.at(4.7, 1.0, z + 0.18, -90)
    cushion(r, M, 'kitCloth5f6e7a', look='elder')
    use(r, 'masterSeat', 'ask', M, at=(0, 0, 0.8), stand=(0, -1.85))
    M = r.at(-3.6, -0.9, z)
    table(r, M, w=1.4, d=0.9, only=(0, 2), sitters=[(0, ())])
    seat(r, 'monk')
    r.m.lathe([(0, 0), (0.1, 0), (0.15, 0.1), (0.13, 0.1), (0, 0.03)], mat('flatd8cdb2'), n=10, M=shift(M, -0.3, 0, 0.76))
    r.m.box((0.05, -0.12, 0.76), (0.5, 0.12, 0.8), mat('hideB'), M=M)      # a glove being mended
    use(r, 'mendingTable', 'look', M, at=(0.3, 0, 0.8), stand=(0, 1.05), look=180)
    books(r, on(r, v, 'L', 0.9, 0.22), w=1.6)
    use(r, 'bodyBooks', 'read', on(r, v, 'L', 0.9, 0.22), at=(0, -0.1, 1.2), stand=(0, -0.8))
    chest(r, on(r, v, 'L', -1.4, 0.3), w=1.1, woods=r.brown)
    r.m.box((-3.2, 0.9, z), (0.4, 2.9, z + 0.03), mat('reedMat'), skip=('bottom',))
    brazier(r, r.at(2.4, -1.6, z), 0.9)
    M = on(r, v, 'B', -4.6, 0.2)                                           # staffs of iron, each thicker than the last
    for q in (0.45, 1.25):
        r.m.box((-1.0, -0.06, q), (1.0, 0.06, q + 0.09), r.dark['X'], M=M)
    for x in (-0.95, 0.95):
        r.m.box((x - 0.05, -0.12, 0), (x + 0.05, 0.12, 1.5), r.dark['Z'], M=M, skip=('bottom',))
    for k in range(5):
        P.pole(r.m, M @ Vector((-0.7 + 0.35 * k, -0.2, 0.0)), M @ Vector((-0.7 + 0.35 * k, -0.075 - 0.012 * k, 1.85)), 0.014 + 0.007 * k, mat(IRON), n=7)
    r.solid(M, (-1.0, -0.25, 0), (1.0, 0.12, 1.6))
    use(r, 'ironStaffs', 'take', M, at=(0, -0.1, 1.2), stand=(0, -0.85))
    mat_bed(r, r.at(v.x - 0.7, -1.4, z, 0))
    M = on(r, v, 'F', 1.6, 0.3)
    for k in range(4):                                                     # four stones, each with a hand in it, smaller to greater
        N = shift(M, -1.05 + 0.7 * k)
        s = 0.62 + 0.13 * k
        r.m.taper((0, 0), 0, 0.95 * s, (0.5 * s, 0.34 * s), (0.42 * s, 0.28 * s), mat(DARK), M=N, skip=('bottom',))
        r.m.box((-0.07 * s, -0.165 * s, 0.45 * s), (0.07 * s, -0.12 * s, 0.6 * s), mat('slitDark'), M=N)
        for i in range(4):
            r.m.box((-0.07 * s + 0.037 * s * i, -0.16 * s, 0.6 * s), (-0.045 * s + 0.037 * s * i, -0.12 * s, 0.7 * s), mat('slitDark'), M=N)
        r.solid(N, (-0.26 * s, -0.18 * s, 0), (0.26 * s, 0.18 * s, 0.95 * s))
    use(r, 'printStones', 'touch', M, at=(0, 0, 0.6), stand=(0, -0.95))
    for x, y in ((-3.4, 0.6), (2.0, 0.2)):
        lamp(r, x, y, v.top, drop=0.8)


HALL = Nest('thunderIronHall', 'thundersect', TS.IRONHALL, ['hall', 'quarters'], stairs=[('back', 1, None)], **KEEP)
HALL.fits = [iron_low, iron_high]


# -- the weight house, the pool ------------------------------------------------------------------------------------------------------

def weight_room(h, r, v):
    z = v.floor
    for k in range(6):
        lock(r, on(r, v, 'L', -1.9 + 1.0 * k, 0.42), 0.6 + 0.13 * k, k)
    use(r, 'lockRow', 'lift', on(r, v, 'L', 0.1, 0.42), at=(0, 0, 0.5), stand=(0, -0.95))
    for k, (x, y) in enumerate(((-1.7, 3.1), (0.9, 3.1), (3.4, 3.1))):
        bar(r, r.at(x, y, z), 1.8, k)
    use(r, 'greatBar', 'lift', r.at(3.4, 3.1, z), at=(0, 0, 0.62), stand=(0, -0.9))
    M = r.at(-0.3, 0.9, z)                                                 # the platform with two worn places
    r.m.box((-1.3, -0.9, 0), (1.3, 0.9, 0.1), mat(GREY), M=M, skip=('bottom',))
    for s in (-1, 1):
        r.m.box((s * 0.3 - 0.07, -0.16, 0.1), (s * 0.3 + 0.07, 0.16, 0.104), mat(DARK), M=M, skip=('bottom',))
    stand(r, r.at(-0.3, 0.9, z + 0.1, 0), 'disciple')
    M = on(r, v, 'R', 0.6, 0.35)                                           # iron rings in a rack, by size
    for x in (-1.3, 1.3):
        r.m.box((x - 0.05, -0.2, 0), (x + 0.05, 0.2, 1.1), r.dark['Z'], M=M, skip=('bottom',))
    r.m.box((-1.3, -0.05, 0.98), (1.3, 0.05, 1.08), r.dark['X'], M=M)
    for k in range(7):
        N = M @ Matrix.Translation((-1.05 + 0.34 * k, 0, 0.98 - 0.1 - 0.025 * k)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
        q = 0.14 + 0.025 * k
        r.m.lathe([(q - 0.035, -0.03), (q, -0.03), (q, 0.03), (q - 0.035, 0.03), (q - 0.035, -0.03)], mat(IRON), n=13, M=N, smooth=False)
    r.solid(M, (-1.35, -0.25, 0), (1.35, 0.2, 1.1))
    use(r, 'ironRings', 'take', M, at=(0, 0, 0.9), stand=(0, -0.85))
    M = r.at(3.3, -1.5, z)                                                 # what nobody has lifted: chained, dust on it, one handle bright
    r.m.taper((0, 0), 0, 0.95, (1.0, 0.8), (0.85, 0.66), mat(IRON), M=M, skip=('bottom',))
    for s in (-1, 1):
        r.m.box((s * 0.5 - 0.05, -0.05, 0.45), (s * 0.5 + 0.05, 0.05, 0.75), mat('kitSteel' if s > 0 else IRON), M=M)
        r.m.box((s * 0.5 - 0.05, -0.16, 0.7), (s * 0.5 + 0.05, 0.16, 0.77), mat('kitSteel' if s > 0 else IRON), M=M)
    r.solid(M, (-0.55, -0.42, 0), (0.55, 0.42, 0.95))
    use(r, 'unliftedIron', 'lift', M, at=(0.5, 0, 0.7), stand=(0, 0.95), look=0)
    bench(r, on(r, v, 'F', -3.4, 0.25), 2.4)
    r.spot('sit', on(r, v, 'F', -3.4, 0.25), 0, 0, 0, look='monk')
    for x, y in ((-2.4, 0.6), (2.4, 0.6)):
        lamp(r, x, y, v.top, drop=0.9)


WEIGHT = Nest('thunderWeightHouse', 'thundersect', TS.WEIGHTS, ['hall'], **KEEP)
WEIGHT.fits = [weight_room]


def pool_room(h, r, v):
    z, cy = v.floor, 0.8
    M = r.at(0, cy + 0.4, z)
    a, b, up = 2.6, 1.9, 0.55                                              # a wide curb, the water a hand below it
    for lo, hi in (((-a, -b), (a, -b + 0.5)), ((-a, b - 0.5), (a, b)), ((-a, -b + 0.5), (-a + 0.5, b - 0.5)), ((a - 0.5, -b + 0.5), (a, b - 0.5))):
        r.m.box((*lo, 0), (*hi, up), mat(STONE), M=M, skip=('bottom',))
    for lo, hi in (((-a - 0.05, -b - 0.05), (a + 0.05, -b + 0.52)), ((-a - 0.05, b - 0.52), (a + 0.05, b + 0.05)), ((-a - 0.05, -b + 0.52), (-a + 0.52, b - 0.52)), ((a - 0.52, -b + 0.52), (a + 0.05, b - 0.52))):
        r.m.box((*lo, up), (*hi, up + 0.08), mat(GREY), M=M)
    r.m.box((-a + 0.5, -b + 0.5, 0.3), (a - 0.5, b - 0.5, 0.42), mat(WATER), M=M, skip=('bottom',))
    r.solid(M, (-a - 0.05, -b - 0.05, 0), (a + 0.05, b + 0.05, up + 0.08))
    for k in range(5):                                                     # ice that comes back every night
        t = (0.7, 1.9, 2.8, 4.0, 5.5)[k]
        r.m.lathe([(0.26 + 0.07 * (k % 3), 0.424), (0, 0.43)], mat('frostIce'), n=6, M=shift(M, 1.5 * math.cos(t), 0.95 * math.sin(t)), hint=(0, 0, 1), smooth=False)
    r.m.box((-a - 0.05, -b - 0.42, 0), (-a + 1.3, -b - 0.05, 0.3), mat(GREY), M=M, skip=('bottom',))
    r.solid(M, (-a - 0.05, -b - 0.42, 0), (-a + 1.3, -b - 0.05, 0.3))
    for s in (-1, 1):                                                      # the spout: from the wall over the left curb, always running
        r.m.box((-v.x + 0.02, cy + 1.6 + s * 0.3 - 0.07, z + 1.35), (-2.1, cy + 1.6 + s * 0.3 + 0.07, z + 1.75), mat(GREY))
    r.m.box((-v.x + 0.02, cy + 1.37, z + 1.2), (-2.1, cy + 1.83, z + 1.38), mat(GREY))
    r.m.box((-v.x + 0.02, cy + 1.37, z + 1.38), (-2.12, cy + 1.83, z + 1.6), mat('springWater'), skip=('bottom',))
    r.m.box((-2.1, cy + 1.4, z + 0.42), (-2.02, cy + 1.8, z + 1.6), mat('springWater'), skip=('bottom',))
    r.m.box((-3.9, cy + 1.42, z), (-3.5, cy + 1.78, z + 1.2), mat(STONE), skip=('bottom', 'top'))
    r.solid(r.at(0, 0, z), (-v.x, cy + 1.3, 0), (-2.6, cy + 1.9, 1.75))
    use(r, 'coldPool', 'bathe', M, at=(0, 0, 0.5), stand=(0.6, -b - 0.5))
    r.spot('sit', r.at(1.6, cy + 0.4 - 1.65, z + up + 0.08, 180), 0, 0, 0, look='monk')
    use(r, 'mountainWater', 'drink', r.at(-3.1, cy + 1.6, z), at=(0, -0.3, 1.5), stand=(0, -0.75))
    r.light(0, cy + 0.4, z + 2.4, 5.0)
    for k in range(5):                                                     # what they came in: folded, in a row, on a shelf of stone
        r.m.box((2.05 + 0.5 * k, v.y0 + 0.1, z + 0.45), (2.4 + 0.5 * k, v.y0 + 0.42, z + 0.45 + 0.1 + 0.04 * (k % 2)), mat((ROBE, 'kitCloth5f6e7a')[k == 3]))
    r.m.box((1.9, v.y0 + 0.02, z), (4.7, v.y0 + 0.5, z + 0.45), mat(STONE), skip=('bottom',))
    r.solid(r.at(3.3, v.y0 + 0.25, z), (-1.4, -0.24, 0), (1.4, 0.26, 0.6))
    brazier(r, r.at(-4.3, -2.4, z), 0.95)
    bench(r, on(r, v, 'L', -0.9, 0.3), 2.0)
    r.spot('sit', on(r, v, 'L', -0.9, 0.3), 0, 0, 0, look='disciple')
    lamp(r, 3.9, 3.6, v.top, drop=0.8)


POOL = Nest('thunderColdPool', 'thundersect', TS.POOL, ['hall'], **KEEP)
POOL.fits = [pool_room]


# -- the bell quarter --------------------------------------------------------------------------------------------------------------------

def foundry_room(h, r, v):
    z, top = v.floor, v.top
    M = r.at(3.4, v.y1 - 1.15, z)                                          # the furnace under its stack
    r.m.taper((0, 0), 0, 1.9, (2.6, 1.9), (2.1, 1.5), mat(BRICKS), M=M, skip=('bottom',))
    r.m.taper((0, 0.1), 1.9, top - z, (2.1, 1.3), (1.5, 1.1), mat(BRICKS), M=M, skip=('bottom', 'top'))
    for q in (0.5, 1.5):
        r.m.box((-1.28 + 0.12 * q, -0.93 + 0.1 * q, q), (1.28 - 0.12 * q, 0.9, q + 0.09), mat(IRON), M=M)
    r.m.box((-0.34, -0.97, 0.2), (0.34, -0.7, 1.0), mat('slitDark'), M=M)
    r.m.box((-0.28, -0.98, 0.22), (0.28, -0.95, 0.66), mat('lanternPaperffa040'), M=M)
    r.m.box((-0.5, -1.0, 1.0), (0.5, -0.7, 1.18), mat(GREY), M=M)
    r.solid(M, (-1.3, -0.98, 0), (1.3, 0.98, 2.4))
    r.light(*(M @ Vector((0, -1.5, 0.9))), 6.0)
    use(r, 'bellFurnace', 'smelt', M, at=(0, -0.9, 0.7), stand=(0, -1.75))
    bellows(r, r.at(1.35, v.y1 - 1.1, z, 90))
    stand(r, r.at(0.2, v.y1 - 1.3, z, 90), 'disciple')
    woodpile(r, on(r, v, 'R', 1.4, 0.36), 1.8, 6)
    # moulds: cores of clay on blocks, and their coats in halves
    for k, (x, y, s) in enumerate(((-4.6, 4.2, 0.55), (-2.8, 4.3, 0.42), (-1.5, 4.5, 0.3))):
        M = r.at(x, y, z)
        r.m.box((-s, -s, 0), (s, s, 0.12), r.dark['X'], M=M, skip=('bottom',))
        r.m.lathe([(s * 0.95, 0.12), (s * 0.86, s * 0.9), (s * 0.78, s * 1.8), (s * 0.45, s * 2.25), (0, s * 2.35)], mat('flat84604a'), n=16, M=M)
        r.solid(M, (-s, -s, 0), (s, s, s * 2.4))
    for s in (-1, 1):
        N = r.at(-4.6 + s * 0.75, 2.75, z, 0)
        n = 9
        ring = [(0.62 * math.cos(math.pi * i / n), 0.62 * math.sin(math.pi * i / n)) for i in range(n + 1)] if s > 0 else [(0.62 * math.cos(math.pi + math.pi * i / n), 0.62 * math.sin(math.pi + math.pi * i / n)) for i in range(n + 1)]
        inner = [(p * 0.76, q * 0.76) for p, q in reversed(ring)]
        side = ring + inner
        m = len(side)
        r.m.add([(p, q, zz) for zz in (0, 1.15) for p, q in side], [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)] + [tuple(range(m, 2 * m))], mat('flat84604a'), M=N, smooth=False)
        r.solid(N, (-0.62, -0.1 if s > 0 else -0.62, 0), (0.62, 0.62 if s > 0 else 0.1, 1.15))
    use(r, 'bellMoulds', 'look', r.at(-2.8, 4.3, z), at=(0, 0, 0.8), stand=(0, -1.0))
    M = on(r, v, 'L', -1.1, 0.45)                                          # the bench of wax bells, one for every size
    r.m.box((-1.5, -0.38, 0.72), (1.5, 0.38, 0.8), r.brown['X'], M=M)
    for x in (-1.35, 1.35):
        r.m.box((x - 0.05, -0.32, 0), (x + 0.05, 0.32, 0.72), r.dark['Z'], M=M, skip=('bottom', 'top'))
    for k in range(8):
        small_bell(r, shift(M, -1.3 + 0.36 * k, 0.08, 0.8), 0.13 - 0.01 * k, 'flatc9b48a')
    r.solid(M, (-1.5, -0.38, 0), (1.5, 0.38, 1.0))
    use(r, 'waxBells', 'sort', M, at=(0, 0, 0.9), stand=(0, -0.9))
    r.spot('stand', M, 0.95, -0.85, 180, look='elder')
    # five bells on a beam, and a bench before them
    M = on(r, v, 'R', -1.3, 0.5)
    for x in (-1.45, 1.45):
        r.m.box((x - 0.07, -0.3, 0), (x + 0.07, 0.3, 0.1), r.dark['Y'], M=M, skip=('bottom',))
        r.m.box((x - 0.06, -0.06, 0.1), (x + 0.06, 0.06, 1.75), r.dark['Z'], M=M)
    r.m.box((-1.6, -0.07, 1.75), (1.6, 0.07, 1.9), r.dark['X'], M=M)
    for k in range(5):
        s = 0.3 - 0.045 * k
        N = shift(M, -1.02 + 0.525 * k, 0, 1.68 - 2.3 * s)
        small_bell(r, N, s)
        r.m.box((-0.012, -0.012, 2.3 * s), (0.012, 0.012, 2.3 * s + 0.12), mat(ROPE), M=N)
    r.solid(M, (-1.55, -0.3, 0), (1.55, 0.3, 1.9))
    use(r, 'trialBells', 'strike', M, at=(0, 0, 1.3), stand=(0, -0.9))
    vat(r, on(r, v, 'F', 5.2, 0.55), 1.0)
    M = r.at(-0.6, 0.9, z, 20)                                             # a sledge, with one cast and scoured on it
    for s in (-1, 1):
        r.m.box((-0.9, s * 0.42 - 0.06, 0), (0.9, s * 0.42 + 0.06, 0.14), r.dark['X'], M=M, skip=('bottom',))
    for k in range(5):
        r.m.box((-0.75 + 0.33 * k, -0.52, 0.14), (-0.57 + 0.33 * k, 0.52, 0.19), r.brown['Y'], M=M)
    small_bell(r, shift(M, 0, 0, 0.19), 0.4)
    r.solid(M, (-0.9, -0.52, 0), (0.9, 0.52, 1.1))
    for x, y in ((-3.0, 0.8), (2.6, 0.6)):
        lamp(r, x, y, v.top, drop=1.2)


FOUNDRY = Nest('thunderBellFoundry', 'thundersect', TS.FOUNDRY, ['forge'], **KEEP)
FOUNDRY.fits = [foundry_room]


def chant_room(h, r, v):
    z, up = v.floor, v.top - v.floor
    for x in (-5.4, 5.4):
        for y in (-2.0, 1.4):
            pillar(r, r.at(x, y, z), up, 0.24)
    seats = [('monk', (-2.35, 0.0)), ('monk', (1.55, -1.1)), ('disciple', (-3.15, -2.2)), ('monk', (3.15, 0.0)), ('disciple', (2.35, -2.2))]
    for j in range(4):                                                     # two blocks of cushions, an aisle between and one at each side
        for i in range(3):
            for s in (-1, 1):
                x, y = s * (1.55 + 0.8 * i), 1.1 - 1.1 * j
                who = next((q for q, (a, b) in seats if abs(a - x) < 0.05 and abs(b - y) < 0.05), None)
                cushion(r, r.at(x, y, z, 180), (ROBE, 'kitCloth5f6e7a')[j == 3], look=who)
    use(r, 'chantCushion', 'chant', r.at(-1.55, 0.0, z, 180), at=(0, 0, 0.12), stand=(0.75, 0), look=180)
    dais(r, r.at(0, 4.3, z), 7.0, 2.6)
    M = r.at(0, 3.75, z + 0.18, 0)
    cushion(r, M, 'kitClotha8864a', look='elder')
    use(r, 'chantLeader', 'ask', M, at=(0, 0, 0.8), stand=(0, -1.5))
    M = r.at(-2.2, 4.3, z + 0.18, 0)                                       # the wooden fish, as big as a sleeping dog, on its cushion
    r.m.lathe([(0, 0), (0.46, 0), (0.55, 0.1), (0.46, 0.2), (0, 0.2)], mat('kitCloth7a3b34'), n=14, M=M)
    P.ball(r.m, M @ Vector((0, 0, 0.5)), 0.42, r.brown['X'], n=14, rings=9, squash=(1.05, 0.95, 0.82))
    r.m.box((-0.36, -0.45, 0.4), (0.36, -0.3, 0.455), mat('slitDark'), M=M)
    P.pole(r.m, M @ Vector((0.62, -0.3, 0.05)), M @ Vector((0.75, 0.35, 0.05)), 0.022, r.dark['Y'], n=6)
    r.solid(M, (-0.55, -0.5, 0), (0.55, 0.5, 0.9))
    use(r, 'woodenFish', 'strike', M, at=(0, 0, 0.6), stand=(0, -1.35))
    bell(r, r.at(2.6, 4.6, z + 0.18), 1.0)
    use(r, 'chantBell', 'strike', r.at(2.6, 4.6, z + 0.18), at=(0, 0, 1.4), stand=(0, -1.75))
    M = on(r, v, 'L', 0.6, 0.35)                                           # slabs of stone on cords, tuned
    for x in (-1.35, 1.35):
        r.m.box((x - 0.06, -0.28, 0), (x + 0.06, 0.28, 0.1), r.dark['Y'], M=M, skip=('bottom',))
        r.m.box((x - 0.05, -0.05, 0.1), (x + 0.05, 0.05, 1.8), r.dark['Z'], M=M)
    for q in (1.0, 1.72):
        r.m.box((-1.45, -0.05, q), (1.45, 0.05, q + 0.09), r.dark['X'], M=M)
        for k in range(6):
            x, s = -1.05 + 0.42 * k, 0.17 - 0.012 * k
            r.m.add([(x + p * s, y, q - 0.1 - w * s) for y in (-0.03, 0.03) for p, w in ((-1, 0.9), (-0.7, 1.5), (0.0, 0.75), (0.9, 1.6), (1.15, 1.05), (0, 0))], [(0, 1, 2, 5), (2, 3, 4, 5), (6, 7, 8, 11), (8, 9, 10, 11), (0, 1, 7, 6), (1, 2, 8, 7), (2, 3, 9, 8), (3, 4, 10, 9), (4, 5, 11, 10), (5, 0, 6, 11)], mat(GREY), M=M, smooth=False)
            r.m.box((x - 0.008, -0.008, q - 0.12), (x + 0.008, 0.008, q), mat(ROPE), M=M)
    r.solid(M, (-1.45, -0.28, 0), (1.45, 0.28, 1.8))
    use(r, 'stoneChime', 'strike', M, at=(0, 0, 1.2), stand=(0, -0.85))
    books(r, on(r, v, 'R', 0.0, 0.22), w=1.8)
    books(r, on(r, v, 'R', 2.0, 0.22), w=1.8)
    for s in (-1, 1):
        bench(r, on(r, v, 'F', s * 4.6, 0.25), 3.0)
    for x, y in ((-3.4, -3.2), (3.4, -3.2), (-3.6, 2.4), (3.6, 2.4)):
        lamp(r, x, y, v.top, drop=1.5)


CHANT = Nest('thunderChantHall', 'thundersect', TS.CHANT, ['hall'], **KEEP)
CHANT.fits = [chant_room]


def bell_room(h, r, v):
    z = v.floor
    mat_bed(r, r.at(v.x - 0.62, v.y1 - 1.1, z, 0), 'monk')
    M = r.at(v.x - 1.55, v.y1 - 0.4, z)                                    # the cord to the bell, by the head of the bed
    r.m.box((-0.16, -0.16, v.top - z - 0.04), (0.16, 0.16, v.top - z - 0.005), mat('slitDark'), M=M)
    r.m.box((-0.014, -0.014, 0.95), (0.014, 0.014, v.top - z - 0.03), mat(ROPE), M=M)
    r.m.lathe([(0, 0.8), (0.035, 0.82), (0.045, 0.9), (0.02, 0.97), (0, 0.97)], r.brown['Z'], n=8, M=M)
    use(r, 'bellCord', 'ring', M, at=(0, 0, 1.0), stand=(-0.55, -0.45), look=30)
    M = r.at(-1.3, 0.8, z)                                                 # sand from a high bowl to a low one, and a rule beside it
    r.m.box((-0.36, -0.36, 0), (0.36, 0.36, 0.1), r.dark['X'], M=M, skip=('bottom',))
    for sx in (-1, 1):
        for sy in (-1, 1):
            r.m.box((sx * 0.3 - 0.025, sy * 0.3 - 0.025, 0.1), (sx * 0.3 + 0.025, sy * 0.3 + 0.025, 1.25), r.dark['Z'], M=M)
    r.m.box((-0.36, -0.36, 1.25), (0.36, 0.36, 1.31), r.dark['X'], M=M)
    r.m.lathe([(0, 0.78), (0.03, 0.78), (0.24, 1.05), (0.27, 1.25), (0, 1.25)], mat('kitBronze'), n=14, M=M)
    r.m.lathe([(0, 0.1), (0.2, 0.1), (0.27, 0.3), (0.25, 0.3), (0.2, 0.2), (0, 0.24)], mat('kitBronze'), n=14, M=M, smooth=False)
    r.m.lathe([(0.2, 0.24), (0.1, 0.3), (0, 0.38)], mat('flatc2a366'), n=12, M=M)
    r.m.box((-0.006, -0.006, 0.36), (0.006, 0.006, 0.79), mat('flatc2a366'), M=M)
    r.solid(M, (-0.36, -0.36, 0), (0.36, 0.36, 1.3))
    use(r, 'sandClock', 'look', M, at=(0, 0, 0.8), stand=(0, -0.9))
    stove(r, on(r, v, 'L', 2.2, 0.45), v.top - z)
    M = r.at(1.7, -0.6, z, 90)
    table(r, M, w=0.9, d=0.7, only=(0,), sitters=[(0, ())])
    seat(r, 'clerk')
    r.m.box((-0.2, -0.12, 0.76), (0.12, 0.12, 0.79), mat(SLIP), M=M)
    use(r, 'hourBook', 'read', M, at=(0, 0, 0.8), stand=(0, 0.85), look=180)
    chest(r, on(r, v, 'L', -0.8, 0.3), w=0.9, woods=r.brown)
    lamp(r, 0.1, 0.4, v.top, drop=0.7)


BELLS = Nest('thunderBellHouse', 'thundersect', TS.BELLHOUSE, ['quarters'], **KEEP)
BELLS.fits = [bell_room]


# -- the storm watch -------------------------------------------------------------------------------------------------------------------------

def storm_room(h, r, v):
    z = v.floor
    mat_bed(r, r.at(v.x - 0.62, v.y1 - 1.15, z, 0))
    stove(r, r.at(-2.4, v.y1 - 0.45, z), v.top - z)
    woodpile(r, on(r, v, 'L', 0.5, 0.36), 1.5, 5)
    M = r.at(0.5, 0.35, z, 0)
    stool(r, M, r.brown)
    r.spot('sit', M, 0, 0, 0, look='monk')
    M = on(r, v, 'B', 0.4, 0.03)                                           # the board of strikes: long marks and short, and one burnt right through
    r.m.box((-1.1, -0.03, 0.62), (1.1, 0, 1.72), r.dark['X'], M=M)
    for i in range(16):
        for k in range(3):
            if (i * 5 + k * 7) % 9 in (0, 4) or (i, k) in ((9, 1), (10, 1)):
                continue
            x, q = -0.98 + 0.125 * i, 0.72 + 0.34 * k
            r.m.box((x - 0.01, -0.038, q), (x + 0.01, -0.03, q + (0.22 if (i + k) % 3 else 0.12)), mat(SLIP), M=M)
    r.m.lathe([(0.1, 0.032), (0, 0.036)], mat('slitDark'), n=9, M=M @ Matrix.Translation((0.2, 0, 1.17)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), hint=(0, -1, 0))
    use(r, 'strikeBoard', 'read', M, at=(0, 0, 1.2), stand=(0, -0.8))
    M = on(r, v, 'F', 2.5, 0.3)                                            # boots, a coat of oiled hide, a staff with no iron in it
    chest(r, M, w=1.1, woods=r.brown)
    r.m.taper((v.x - 0.12, -0.5), z + 0.55, z + 1.75, (0.12, 0.62), (0.08, 0.4), mat('hideB'))
    r.m.box((v.x - 0.08, -0.62, z + 1.75), (v.x - 0.02, -0.38, z + 1.8), r.dark['Y'])
    cabinet(r, on(r, v, 'L', -1.1, 0.3), w=1.0)
    use(r, 'stormStores', 'take', on(r, v, 'L', -1.1, 0.3), at=(0, -0.2, 1.1), stand=(0, -0.8))
    lamp(r, -0.8, 0.6, v.top, drop=0.4)


STORM = Nest('thunderStormWatch', 'thundersect', TS.WATCH, ['quarters'], **KEEP)
STORM.fits = [storm_room]

HOUSES = [CELL, SILENT, HALL, WEIGHT, POOL, FOUNDRY, CHANT, BELLS, STORM]
