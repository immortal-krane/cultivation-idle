"""Inside the houses of Myriad Beast Mountain (beastsect.py): seven rooms in six houses.

  the tree house      one log room with the bole for its back wall: a bed of hides, a table, and a door for something small
  the bird loft       below, the keeper's room and the feed; above, the letters, each in its hole, and the table where they are read
  the jar hall        one side the keepers', the other, behind a wall with a line across its door, the jars
  the serpent house   warm stones along the back over a hot flue, three pits of sand, and a pole to lift what will not move
  the sick house      four stalls of straw, a table for the drawing of teeth, the poultices, and a stool beside the one that is worst
  the watch house     two beds that are never both slept in, meat hooks, spears for show, and what falls out of a nest

What one can use has a name that never changes (lamprooms.use), kept in `r.things`. The rooms wear only colours the shared sheet
has. in_beastsect.py lets the houses in."""
import math

from mathutils import Matrix, Vector

import beastsect as BS
import parts as P
from furniture import books, cabinet, chest, desk, lamp, mat, pot, rack, shift, stool, stores, table, vat
from lamprooms import rolls, use
from pillrooms import BRICKS, CLAY, GREY, IRON, SLIP, brazier, bunches, fire, on, out, scales, stand, woodpile
from sectframe import Nest, seat
from sectpieces import bench, counter, cushion, drawers

LOGS, HAY, WATER = 'planked7d6145_0.36', 'straw', 'vatWater'
JARS = ('jar5a4636', 'jar52604e', 'jar3f4a52', 'jar7a6a4a')


# -- the sect's own furniture, in the kits' colours ---------------------------------------------------------------------

def tusk(r, M, long=0.6, w=0.05, turn=1):
    """A tusk fixed to a wall or lying on a shelf: along x, curling up."""
    n = 6
    pts = [(tuple(M @ Vector((turn * long * (math.sin(1.5 * i / n) / 1.0), 0, long * (1 - math.cos(1.5 * i / n)) * 0.8))), max(0.008, w * (1 - i / n) ** 0.7)) for i in range(n + 1)]
    r.m.tube(pts, mat('bone'), n=6, smooth=True, cap_start=True, side_ref=(0, 1, 0))


def skull(r, M, s=0.3):
    P.ball(r.m, M @ Vector((0, 0, 0)), 0.5 * s, mat('bone'), n=8, rings=5, squash=(0.9, 0.8, 0.75))
    r.m.taper((0, -0.3 * s), -0.95 * s, 0.0, (0.3 * s, 0.24 * s), (0.6 * s, 0.5 * s), mat('bone'), M=M)
    for q in (-1, 1):
        r.m.box((q * 0.2 * s - 0.09 * s, -0.6 * s, -0.2 * s), (q * 0.2 * s + 0.09 * s, -0.52 * s, 0.0), mat('slitDark'), M=M)


def pelt(r, M, w=1.6, d=1.1, k=0):
    """A hide on the floor, still the shape of what wore it."""
    a, b = w / 2, d / 2
    ring = [(-a, -b * 0.6), (-a * 0.75, -b), (-a * 0.45, -b * 0.62), (a * 0.4, -b * 0.62), (a * 0.7, -b), (a * 0.95, -b * 0.7), (a * 0.78, -b * 0.2), (a * 1.12, 0), (a * 0.78, b * 0.2), (a * 0.95, b * 0.7), (a * 0.7, b), (a * 0.4, b * 0.62), (-a * 0.45, b * 0.62), (-a * 0.75, b), (-a, b * 0.6), (-a * 0.8, 0)]
    r.m.add([(x, y, 0.028) for x, y in ring] + [(x, y, 0.004) for x, y in ring], [tuple(range(16))] + [(i, (i + 1) % 16, 16 + (i + 1) % 16, 16 + i) for i in range(16)], mat(('hideA', 'hideB')[k % 2]), M=M, smooth=False)


def hide_bed(r, M, look='disciple', way=()):
    """A low bed of logs with straw in it and hides over."""
    for s in (-1, 1):
        P.pole(r.m, M @ Vector((s * 0.58, -1.02, 0.16)), M @ Vector((s * 0.58, 1.02, 0.16)), 0.13, r.dark['Y'], n=8)
        P.pole(r.m, M @ Vector((-0.7, s * 0.95, 0.3)), M @ Vector((0.7, s * 0.95, 0.3)), 0.1, r.dark['X'], n=8)
    r.m.box((-0.48, -0.86, 0.02), (0.48, 0.86, 0.34), mat(HAY), M=M, skip=('bottom',))
    r.m.box((-0.62, -0.9, 0.34), (0.62, 0.42, 0.42), mat('hideA'), M=M)
    r.m.box((-0.5, -0.9, 0.42), (0.55, 0.1, 0.46), mat('hideB'), M=M)
    r.m.taper((0, 0.66), 0.34, 0.5, (0.62, 0.34), (0.5, 0.22), mat('kitClothb8954e'), M=M)
    r.solid(M, (-0.72, -1.05, 0), (0.72, 1.05, 0.5))
    if look:
        r.spot('sleep', M, 0, 0, 0, look=look)


def straw(r, M, w, d, deep=0.18):
    """Bedding, thicker at its edges."""
    n = max(2, round(w / 0.6))
    for i in range(n):
        for j in range(max(1, round(d / 0.7))):
            q = max(1, round(d / 0.7))
            a, b = -w / 2 + w * i / n, -d / 2 + d * j / q
            r.m.taper((a + w / n / 2, b + d / q / 2), 0, deep * r.rnd.uniform(0.6, 1.2), (w / n, d / q), (w / n * 0.7, d / q * 0.6), mat(HAY), M=M, skip=('bottom',))


def rail(r, a, b, z, high=1.1, rails=3):
    """Log rails between two posts, as high as a man leans on."""
    a, b = Vector((*a, z)), Vector((*b, z))
    for c in (a, b):
        P.pole(r.m, tuple(c), tuple(c + Vector((0, 0, high + 0.12))), 0.085, r.dark['Z'], n=7)
    for k in range(rails):
        h = Vector((0, 0, high * (k + 0.7) / rails))
        P.pole(r.m, tuple(a + h), tuple(b + h), 0.05, r.brown['X' if abs(a.y - b.y) < 0.1 else 'Y'], n=6)
    lo, hi = (min(a.x, b.x) - 0.08, min(a.y, b.y) - 0.08, 0), (max(a.x, b.x) + 0.08, max(a.y, b.y) + 0.08, high)
    r.solid(r.at(0, 0, z), lo, hi)


def gu_jar(r, M, s=1.0, k=0, sealed=True):
    """Clay, a wooden lid with a stone on it, and a red cord."""
    r.m.lathe([(0, 0), (0.2 * s, 0), (0.33 * s, 0.24 * s), (0.34 * s, 0.42 * s), (0.25 * s, 0.66 * s), (0.19 * s, 0.7 * s), (0.19 * s, 0.75 * s), (0, 0.75 * s)], mat(JARS[k % 4]), n=12, M=M)
    if not sealed:
        return
    r.m.lathe([(0.23 * s, 0.75 * s), (0.24 * s, 0.8 * s), (0, 0.82 * s)], r.dark['X'], n=10, M=M, smooth=False)
    r.m.taper((0.01, 0), 0.81 * s, 0.91 * s, (0.18 * s, 0.15 * s), (0.13 * s, 0.1 * s), mat(GREY), M=M)
    r.m.lathe([(0.262 * s, 0.6 * s), (0.292 * s, 0.61 * s), (0.262 * s, 0.63 * s)], mat('flat8f3a2e'), n=12, M=M, smooth=False)


def jar_shelf(r, M, w=2.4, levels=3, name=None, gap=0.42):
    """Gu jars in rows, each with a slip on it, and here and there a gap."""
    for x in (-w / 2, 0, w / 2) if w > 2 else (-w / 2, w / 2):
        r.m.box((x - 0.04, -0.24, 0), (x + 0.04, 0.24, 0.35 + 0.62 * (levels - 1) + 0.5), r.dark['Z'], M=M, skip=('bottom',))
    for k in range(levels):
        z = 0.32 + 0.62 * k
        r.m.box((-w / 2 - 0.04, -0.27, z - 0.05), (w / 2 + 0.04, 0.25, z), r.brown['X'], M=M)
        n = int(w / gap)
        for i in range(n):
            x = -w / 2 + w * (i + 0.5) / n
            if abs(x) < 0.12 and w > 2 or r.rnd.random() < 0.1:
                continue
            N = shift(M, x, -0.02, z)
            gu_jar(r, N, 0.52, i + 2 * k)
            r.m.box((-0.035, -0.187, 0.14), (0.035, -0.178, 0.28), mat(SLIP), M=N)
    r.solid(M, (-w / 2 - 0.05, -0.28, 0), (w / 2 + 0.05, 0.25, 0.4 + 0.62 * levels))


def holes(r, M, w=2.6, h=1.9, cols=10, rows=6):
    """A wall of small square holes, a rolled letter in most of them."""
    r.m.box((-w / 2, 0.1, 0.2), (w / 2, 0.16, 0.2 + h), r.dark['X'], M=M)
    for i in range(cols + 1):
        x = -w / 2 + w * i / cols
        r.m.box((x - 0.014, -0.16, 0.2), (x + 0.014, 0.1, 0.2 + h), r.brown['Z'], M=M, skip=('back',))
    for k in range(rows + 1):
        z = 0.2 + h * k / rows
        r.m.box((-w / 2 - 0.02, -0.17, z - 0.014), (w / 2 + 0.02, 0.1, z + 0.014), r.brown['X'], M=M, skip=('back',))
    for i in range(cols):
        for k in range(rows):
            if (i * 7 + k * 5) % 11 in (0, 3, 6):
                continue
            x, z = -w / 2 + w * (i + 0.5) / cols, 0.2 + h * k / rows + 0.045
            P.pole(r.m, M @ Vector((x, -0.13, z)), M @ Vector((x, 0.08, z)), 0.028, mat(('flate6dcc6', 'flatd8cdb2', 'flatc9b48a')[(i + k) % 3]), n=6)
    r.m.box((-w / 2, -0.12, 0), (w / 2, 0.14, 0.19), r.dark['X'], M=M, skip=('bottom',))
    r.solid(M, (-w / 2, -0.17, 0), (w / 2, 0.16, 0.2 + h))


def perch(r, M, high=1.4, w=0.7, tray=True):
    """A T of wood on a heavy foot, for a bird to sit on, and a tray under it."""
    r.m.lathe([(0.24, 0), (0.22, 0.08), (0.05, 0.12), (0.035, 0.14), (0.03, high), (0, high)], r.dark['Z'], n=9, M=M, smooth=False)
    P.pole(r.m, M @ Vector((-w / 2, 0, high)), M @ Vector((w / 2, 0, high)), 0.035, r.brown['X'], n=7)
    if tray:
        for s in (-1, 1):
            r.m.lathe([(0, 0), (0.06, 0), (0.08, 0.05), (0.07, 0.05), (0, 0.02)], mat('kitBronze'), n=8, M=shift(M, s * (w / 2 - 0.03), 0, high + 0.03))
    r.solid(M, (-0.24, -0.24, 0), (0.24, 0.24, high))


def bird_box(r, M):
    """A wicker carrier with a door of slats."""
    r.m.box((-0.24, -0.2, 0), (0.24, 0.2, 0.36), mat('wickera6824a'), M=M, skip=('bottom',))
    for k in range(5):
        r.m.box((-0.2 + 0.1 * k - 0.012, -0.215, 0.05), (-0.2 + 0.1 * k + 0.012, -0.2, 0.31), r.dark['Z'], M=M)
    r.m.box((-0.04, -0.03, 0.36), (0.04, 0.03, 0.44), r.dark['X'], M=M)


# -- the tree house ------------------------------------------------------------------------------------------------------------

def tree_room(h, r, v):
    z = v.floor
    r.m.lathe([(0.95, 0), (0.85, 0.5), (0.8, v.top - z)], mat('dot7a6a50'), n=14, M=r.at(0, v.y1 + 0.5, z), smooth=True)  # the bole comes through the wall
    r.solid(r.at(0, v.y1, z), (-0.75, -0.4, 0), (0.75, 0.1, 2.5))
    M = on(r, v, 'L', -0.35, 0.8)
    hide_bed(r, r.at(-v.x + 0.78, v.y1 - 1.15, z, 0))
    use(r, 'treeBed', 'rest', r.at(-v.x + 0.78, v.y1 - 1.15, z, 0), at=(0, 0, 0.5), stand=(1.15, 0), look=-90)
    M = r.at(1.95, -0.65, z, 0)
    table(r, M, w=1.0, d=0.8, only=(0,), woods=r.brown, sitters=[(0, ())])
    seat(r, 'disciple')
    for x in (-0.25, 0.2):
        tusk(r, shift(M, x, 0.05, 0.79), 0.3, 0.025)
    use(r, 'carvingTable', 'look', M, at=(0, 0, 0.8), stand=(-0.95, 0), look=90)
    rack(r, on(r, v, 'R', -3.0, 0.26), 1.5, 'mixed')
    chest(r, on(r, v, 'L', -3.2, 0.3), w=1.0, woods=r.brown)
    pelt(r, r.at(-0.4, -2.0, z, 12), 1.9, 1.3)
    skull(r, r.at(1.45, v.y1 - 0.16, z + 1.75), 0.36)
    M = r.at(2.55, v.y1 - 0.02, z)                     # a door for something small
    r.m.box((-0.26, -0.05, 0.0), (0.26, 0.02, 0.5), r.dark['X'], M=M)
    r.m.box((-0.19, -0.062, 0.0), (0.19, -0.05, 0.42), mat('slitDark'), M=M)
    r.m.lathe([(0, 0), (0.1, 0), (0.14, 0.06), (0.12, 0.06), (0, 0.03)], mat('flatd8cdb2'), n=9, M=r.at(2.0, v.y1 - 0.35, z))
    use(r, 'smallDoor', 'look', M, at=(0, 0, 0.3), stand=(-0.55, -0.75), look=0)
    lamp(r, -0.3, -1.6, v.top, drop=0.35)


TREE = Nest('beastTreeHouse', 'beastsect', BS.TREE, ['quarters'], frame='timber6e5236', wall=LOGS, kind='')
TREE.fits = [tree_room]


# -- the bird loft ----------------------------------------------------------------------------------------------------------------

def loft_low(h, r, v):
    z = v.floor
    hide_bed(r, r.at(v.x - 0.8, -0.35, z, 0), look='clerk')
    M = on(r, v, 'L', -1.3, 0.3)
    stores(r, M, w=2.2)
    use(r, 'grainBins', 'take', M, at=(0, 0, 0.8), stand=(0, -0.85))
    M = r.at(-1.4, 0.3, z, 0)
    table(r, M, w=1.6, d=0.8, only=(0,), sitters=[(0, ())])
    seat(r, 'clerk')
    bird_box(r, shift(M, 0.42, 0, 0.76))
    r.m.box((-0.45, -0.12, 0.765), (-0.2, 0.1, 0.775), mat(SLIP), M=M)
    use(r, 'keeperTable', 'ask', M, at=(0, 0, 0.8), stand=(0, -1.0))
    for k in range(3):
        bird_box(r, r.at(2.0 + 0.62 * k, v.y0 + 0.35, z + (0.36 if k == 3 else 0), 180))
    r.solid(r.at(2.6, v.y0 + 0.35, z), (-0.9, -0.24, 0), (0.9, 0.24, 0.4))
    perch(r, r.at(1.15, -0.9, z, 25))
    use(r, 'tamePerch', 'pet', r.at(1.15, -0.9, z, 25), at=(0, 0, 1.45), stand=(0, -0.8))
    pot(r, on(r, v, 'F', -3.3, 0.45), 0.9)
    lamp(r, 0.2, -0.7, v.top, drop=0.8)
    lamp(r, 2.9, -0.9, v.top, drop=0.8)


def loft_high(h, r, v):
    z = v.floor
    M = on(r, v, 'F', 1.7, 0.2)
    holes(r, M, 2.7, 1.8, 11, 6)
    use(r, 'letterHoles', 'read', M, at=(0, -0.1, 1.2), stand=(0, -0.8))
    M = on(r, v, 'F', -1.9, 0.2)
    holes(r, M, 1.8, 1.8, 7, 6)
    M = r.at(1.7, 0.35, z, 90)
    desk(r, M)
    seat(r, 'clerk')
    use(r, 'letterDesk', 'ask', M, at=(0, 0, 0.8), stand=(0, -0.95))
    rolls(r, on(r, v, 'R', 0.4, 0.22), 1.4)
    perch(r, r.at(-2.6, -0.6, z, 90), 1.3)
    P.ladder(r.m, (v.x - 0.35, 2.1, z), (v.x - 0.35, 2.75, v.top - 0.05), 0.42, r.brown, rungs=8, rail=0.045)  # up to where they sit
    r.solid(r.at(v.x - 0.35, 2.4, z), (-0.28, -0.4, 0), (0.28, 0.4, 1.6))
    r.m.box((v.x - 0.75, 2.3, v.top - 0.05), (v.x - 0.02, v.y1 - 0.02, v.top - 0.01), mat('slitDark'))
    lamp(r, 0.2, -0.9, v.top, drop=0.7)


LOFT = Nest('beastBirdLoft', 'beastsect', BS.LOFT, ['hall', 'study'], frame='timber6e5236', wall=LOGS)
LOFT.fits = [loft_low, loft_high]


# -- the jar hall --------------------------------------------------------------------------------------------------------------------

def jar_room(h, r, v):
    z, top = v.floor, v.top
    W, gap = 1.1, (1.0, 2.15)                            # the wall between: where it stands, and the way through it
    for a, b in ((v.y0, gap[0]), (gap[1], v.y1)):
        r.m.box((W - 0.14, a, z), (W + 0.14, b, top), mat('stone8e877a_1.0_0.5_0'), skip=('bottom', 'top'))
        r.solid(r.at(0, 0, z), (W - 0.14, a, 0), (W + 0.14, b, 2.4))
    r.m.box((W - 0.14, gap[0], z + 2.1), (W + 0.14, gap[1], top), mat('stone8e877a_1.0_0.5_0'), skip=('top',))
    r.m.box((W - 0.2, gap[0] - 0.12, z + 1.96), (W + 0.2, gap[1] + 0.12, z + 2.12), r.dark['Y'])
    r.m.box((W - 0.05, gap[0], z), (W + 0.05, gap[1], z + 0.012), mat('flate6dcc6'), skip=('bottom',))            # the line one does not smudge
    # .. the keepers' side
    M = r.at(-2.6, 0.2, z, 0)
    table(r, M, w=2.0, d=0.95, only=(0,), woods=r.brown, sitters=[(0, ())])
    seat(r, 'elder')
    gu_jar(r, shift(M, 0.55, 0.05, 0.76), 0.6, 1, sealed=False)
    scales(r, shift(M, -0.6, 0.05, 0.76), 0.4)
    r.m.lathe([(0, 0), (0.12, 0), (0.17, 0.08), (0.15, 0.08), (0, 0.03)], mat('flatd8cdb2'), n=10, M=shift(M, 0.05, -0.1, 0.76))
    use(r, 'guTable', 'keep', M, at=(0.5, 0, 1.1), stand=(0, -1.0))
    M = on(r, v, 'B', -3.6, 0.27)
    drawers(r, M, w=2.6)
    use(r, 'guFeed', 'take', M, at=(0, -0.2, 1.2), stand=(0, -0.85))
    books(r, on(r, v, 'L', -0.6, 0.22), w=1.4)
    use(r, 'guBook', 'read', on(r, v, 'L', -0.6, 0.22), at=(0, -0.1, 1.2), stand=(0, -0.75))
    M = on(r, v, 'F', -3.2, 0.35)
    bench(r, M, 2.0)
    r.spot('sit', M, 0, 0, 0, look='disciple')
    for k in range(3):
        gu_jar(r, r.at(-5.4 + 0.72 * k * 0, 2.3 + 0.75 * k, z), 0.9, k, sealed=k != 1)
    r.solid(r.at(-5.4, 3.05, z), (-0.35, -1.1, 0), (0.35, 1.1, 0.8))
    lamp(r, -2.6, 0.9, top, drop=0.6)
    # .. and theirs: no lamp, one covered brazier, jars to the ceiling
    for y, s, name in ((-2.0, 'R', 'guShelfA'), (3.0, 'R', None)):
        M = on(r, v, s, y, 0.3)
        jar_shelf(r, M, 2.4, 3)
        if name:
            use(r, name, 'listen', M, at=(0, -0.1, 1.2), stand=(0, -0.9))
    jar_shelf(r, on(r, v, 'B', 2.7, 0.3), 1.7, 3)
    jar_shelf(r, on(r, v, 'F', 3.0, 0.3), 2.4, 3)
    M = r.at(3.6, 0.7, z, 0)                             # one jar by itself in a ring of ash, larger than the rest
    r.m.lathe([(0.78, 0), (0.7, 0.03), (0.6, 0.03), (0.55, 0)], mat('ash'), n=20, M=M, smooth=False)
    gu_jar(r, M, 1.35, 2)
    r.solid(M, (-0.5, -0.5, 0), (0.5, 0.5, 1.2))
    use(r, 'greatJar', 'listen', M, at=(0, 0, 1.0), stand=(-1.0, 0.45), look=70)
    brazier(r, r.at(1.95, -0.85, z), 0.7)


JARHALL = Nest('beastJarHall', 'beastsect', BS.JARS, ['study'], frame='timber6e5236', wall='stone8e877a_1.0_0.5_0', floor='stone')
JARHALL.fits = [jar_room]


# -- the serpent house ---------------------------------------------------------------------------------------------------------------

def serpent_room(h, r, v):
    z = v.floor
    # the warm shelf: brick below, great flat stones on it, the whole length of the back
    for k, x in enumerate((-5.3, 0.0, 5.3)):
        M = on(r, v, 'B', x, 0.62)
        r.m.box((-2.3, -0.6, 0), (2.3, 0.6, 0.5), mat(BRICKS), M=M, skip=('bottom',))
        for i in range(4):
            r.m.taper((-1.7 + 1.13 * i, 0), 0.5, 0.64 + 0.04 * ((i + k) % 2), (1.08, 1.16), (0.98, 1.02), mat(GREY), M=M, skip=('bottom',))
        for q in (-1.4, 1.4):
            r.m.box((q - 0.2, -0.615, 0.08), (q + 0.2, -0.6, 0.32), mat('lanternPaperffa040' if k != 1 else 'slitDark'), M=M)
        r.solid(M, (-2.3, -0.6, 0), (2.3, 0.6, 0.68))
        if k != 1:
            r.light(x, v.y1 - 1.5, z + 0.9, 4.0)
    M = on(r, v, 'B', 0.0, 0.62)
    n = 40                                               # a skin, whole, laid along the middle one
    pts = [(tuple(M @ Vector((-2.0 + 4.0 * i / n, 0.28 * math.sin(i * 0.55), 0.72))), 0.085 * (1 - abs(2 * i / n - 1) ** 5) + 0.012) for i in range(n + 1)]
    r.m.tube(pts, mat('flatcdbf9c'), n=6, smooth=True, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    use(r, 'shedSkin', 'touch', M, at=(0, 0, 0.7), stand=(0, -0.98))
    for k, x in enumerate((-5.0, 5.0)):                 # the pits: a ring of stone, sand, a dead branch
        M = r.at(x, 0.1, z)
        r.m.lathe([(1.35, 0), (1.35, 0.5), (1.12, 0.54), (1.08, 0.12), (0, 0.16)], mat('stone8e877a_1.0_0.5_0'), n=22, M=M, smooth=False)
        r.m.lathe([(1.09, 0.17), (0.5, 0.2), (0, 0.19)], mat('flatc2a366'), n=20, M=M, smooth=False)
        r.solid(M, (-1.25, -1.25, 0), (1.25, 1.25, 0.55))
        r.m.tube([(tuple(M @ Vector(p)), w) for p, w in (((-0.7, 0.1, 0.2), 0.1), ((-0.1, 0.0, 0.7), 0.085), ((0.3, 0.2, 1.25), 0.06), ((0.7, 0.1, 1.5), 0.03))], mat('frostBark'), n=7, smooth=True, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
        r.m.tube([(tuple(M @ Vector(p)), w) for p, w in (((-0.05, 0.0, 0.72), 0.06), ((-0.3, 0.3, 1.1), 0.045), ((-0.6, 0.35, 1.3), 0.02))], mat('frostBark'), n=6, smooth=True, cap_end=True, side_ref=(0, 1, 0))
        for i in range(3):
            a = 2.1 * i + k
            P.ball(r.m, tuple(M @ Vector((0.6 * math.cos(a), 0.6 * math.sin(a), 0.24))), 0.08, mat('bone'), n=8, rings=5, squash=(0.8, 0.8, 1.15))
        use(r, f'serpentPit{k}', 'look', M, at=(0, 0, 0.6), stand=(0, -1.7))
    stand(r, r.at(3.1, -0.2, z, 90), 'disciple')
    M = on(r, v, 'F', -1.9, 0.05)                        # hooks and poles on the front wall, by the door
    r.m.box((-0.45, -0.05, 1.55), (0.45, 0, 1.63), r.dark['X'], M=M)
    for i in range(3):
        x = -0.32 + 0.32 * i
        P.pole(r.m, M @ Vector((x, -0.09, 0.3)), M @ Vector((x, -0.09, 1.95)), 0.018, r.brown['Z'], n=5)
        r.m.tube([(tuple(M @ Vector((x + 0.09 * math.sin(a), -0.09, 1.95 + 0.09 - 0.09 * math.cos(a)))), 0.012) for a in (0, 1, 2, 3, 4)], mat(IRON), n=4, smooth=True, side_ref=(0, 1, 0))
    use(r, 'serpentHooks', 'take', M, at=(0, 0, 1.4), stand=(0, -0.8))
    rack(r, on(r, v, 'R', -0.6, 0.27), 2.0, 'pottery')
    vat(r, on(r, v, 'L', -1.6, 0.55), 1.0)
    vat(r, on(r, v, 'L', -0.4, 0.5), 0.85)
    M = r.at(0.0, 0.55, z)
    cushion(r, M, 'kitCloth5d6b55', look='elder')
    use(r, 'serpentMat', 'sit', M, at=(0, 0, 0.12), stand=(0, 0), look=180)
    for x in (-2.6, 2.6):
        lamp(r, x, 0.2, v.top, drop=0.7)


SERPENT = Nest('beastSerpentHouse', 'beastsect', BS.SERPENT, ['hall'], frame='timber6e5236', wall=LOGS, dado=BRICKS, floor='stone')
SERPENT.fits = [serpent_room]


# -- the sick house ---------------------------------------------------------------------------------------------------------------------

def sick_room(h, r, v):
    z = v.floor
    for k, x in enumerate((-6.6, -3.2, 3.2, 6.6)):       # four stalls along the back, their gates to the front
        x0, x1, y0 = x - 1.6, x + 1.6, v.y1 - 3.0
        straw(r, r.at(x, v.y1 - 1.35, z), 2.9, 2.3, 0.2)
        for a in (x0, x1):
            if abs(a) < v.x - 0.4:
                rail(r, (a, y0), (a, v.y1 - 0.12), z, 1.25)
        rail(r, (x0, y0), (x0 + 0.9, y0), z, 1.25)
        rail(r, (x1 - 0.9, y0), (x1, y0), z, 1.25)
        r.m.lathe([(0.2, 0), (0.27, 0.13), (0.23, 0.13), (0, 0.05)], mat(GREY), n=10, M=r.at(x1 - 0.45, y0 + 0.5, z), smooth=False)
        if k in (0, 2):
            pelt(r, r.at(x, v.y1 - 1.3, z + 0.2, 20 * (k - 1)), 1.7, 1.1, k // 2)
    M = r.at(3.2, v.y1 - 2.2, z)                         # beside the one that is worst
    stool(r, shift(M, -1.0, 0.0), r.brown)
    r.spot('sit', shift(M, -1.0, 0.0), 0, 0, 135, look='disciple')
    use(r, 'sickStall', 'watch', M, at=(0, 0.9, 0.5), stand=(0.0, -0.3), look=180)
    M = r.at(-3.6, -1.35, z, 0)                          # the great table, low, with a gutter and straps
    r.m.box((-1.4, -0.7, 0.5), (1.4, 0.7, 0.66), r.brown['X'], M=M)
    for s in (-1, 1):
        for e in (-1, 1):
            r.m.box((s * 1.2 - 0.09, e * 0.55 - 0.09, 0), (s * 1.2 + 0.09, e * 0.55 + 0.09, 0.5), r.dark['Z'], M=M, skip=('bottom', 'top'))
        r.m.box((s * 0.7 - 0.05, -0.72, 0.655), (s * 0.7 + 0.05, 0.72, 0.68), mat('hideB'), M=M)
        r.m.box((s * 0.7 - 0.06, -0.75, 0.45), (s * 0.7 + 0.06, -0.7, 0.68), mat('hideB'), M=M)
    r.solid(M, (-1.4, -0.72, 0), (1.4, 0.72, 0.7))
    tusk(r, shift(M, -0.2, 0.3, 0.7), 0.45, 0.05)
    use(r, 'treatmentTable', 'treat', M, at=(0, 0, 0.7), stand=(0, -1.15))
    stand(r, M, 'elder', 0.4, 1.15, 180)
    M = on(r, v, 'L', 0.4, 0.27)
    drawers(r, M, w=2.0)
    use(r, 'poulticeDrawers', 'take', M, at=(0, -0.2, 1.2), stand=(0, -0.85))
    M = on(r, v, 'L', -2.5, 0.55)
    r.m.box((-0.75, -0.42, 0), (0.75, 0.5, 0.62), mat(BRICKS), M=M, skip=('bottom',))
    r.m.box((-0.2, -0.435, 0.1), (0.2, -0.41, 0.42), mat('lanternPaperffa040'), M=M)
    r.m.lathe([(0, 0.6), (0.2, 0.62), (0.42, 0.72), (0.46, 0.94), (0.4, 0.94), (0, 0.84)], mat(IRON), n=14, M=M)
    r.solid(M, (-0.75, -0.44, 0), (0.75, 0.5, 1.0))
    r.light(*(M @ Vector((0, -0.9, 0.9))), 4.0)
    M = r.at(4.6, -0.85, z, 0)
    table(r, M, w=1.9, d=0.9, only=(0,), sitters=[(0, ())])
    seat(r, 'disciple')
    for x in (-0.6, -0.2, 0.25, 0.65):
        r.m.lathe([(0, 0), (0.07, 0), (0.1, 0.08), (0.08, 0.16), (0.05, 0.18), (0.055, 0.21), (0, 0.22)], mat(JARS[int(x * 10) % 4]), n=9, M=shift(M, x, 0.1, 0.76))
    use(r, 'poulticeTable', 'sort', M, at=(0, 0, 0.8), stand=(0, -1.0))
    rack(r, on(r, v, 'R', -0.6, 0.27), 2.2, 'herbs')
    bunches(r, (2.6, -2.6), (7.8, -2.6), v.top - 0.15, 20)
    for k in range(5):
        r.m.box((6.4 - 0.98 * (k % 3) + 0.49 * (k // 3), v.y0 + 0.1, z + 0.46 * (k // 3)), (7.32 - 0.98 * (k % 3) + 0.49 * (k // 3), v.y0 + 0.7, z + 0.46 * (k // 3) + 0.44), mat(HAY))
    r.solid(r.at(5.88, v.y0 + 0.4, z), (-1.45, -0.32, 0), (1.45, 0.32, 0.92))
    for x, y in ((-5.0, 0.1), (0.0, 1.0), (4.6, 0.1)):
        lamp(r, x, y, v.top, drop=1.1)


SICK = Nest('beastInfirmary', 'beastsect', BS.SICKBEASTS, ['hall'], frame='timber6e5236', wall=LOGS, floor='stone')
SICK.fits = [sick_room]


# -- the watch house ----------------------------------------------------------------------------------------------------------------------

def watch_room(h, r, v):
    z = v.floor
    hide_bed(r, r.at(-v.x + 0.8, v.y1 - 1.15, z, 0), look='guard')
    hide_bed(r, r.at(v.x - 0.8, v.y1 - 1.15, z, 0), look=None)
    M = r.at(0.0, 0.9, z, 0)
    table(r, M, w=1.3, d=0.9, only=(1, 3), woods=r.brown, sitters=[(1, ())])
    seat(r, 'guard')
    use(r, 'watchTable', 'ask', M, at=(0, 0, 0.8), stand=(0, -1.0))
    M = on(r, v, 'B', 0.0, 0.18)                         # what fell out of the nest: three scales as long as an arm, on pegs
    r.m.box((-0.85, 0.1, 1.0), (0.85, 0.16, 1.95), r.dark['X'], M=M)
    for i, s in enumerate((0.8, 1.0, 0.7)):
        x = -0.55 + 0.55 * i
        r.m.add([(x, 0.02, 1.05), (x + 0.2 * s, 0.07, 1.3), (x + 0.17 * s, 0.08, 1.3 + 0.42 * s), (x, 0.06, 1.3 + 0.52 * s), (x - 0.17 * s, 0.08, 1.3 + 0.42 * s), (x - 0.2 * s, 0.07, 1.3)], [(0, 1, 2, 3), (0, 3, 4, 5)], mat('potGlaze3f5a6e'), M=M, smooth=False, hint=(0, -1, 0))
    use(r, 'fallenScales', 'look', M, at=(0, 0, 1.4), stand=(0, -0.75))
    M = on(r, v, 'R', -0.9, 0.12)                        # meat hooks, one of them used
    r.m.box((-0.9, 0.0, 1.8), (0.9, 0.08, 1.92), r.dark['X'], M=M)
    for i in range(4):
        x = -0.66 + 0.44 * i
        r.m.box((x - 0.012, -0.05, 1.5), (x + 0.012, -0.026, 1.8), mat(IRON), M=M)
        if i % 2:
            r.m.lathe([(0, 0), (0.09, 0.05), (0.13, 0.25), (0.06, 0.5), (0.02, 0.6)], mat('flat7a3b34'), n=8, M=shift(M, x, -0.06, 0.98))
    r.solid(M, (-0.9, -0.15, 0.9), (0.9, 0.1, 2.0))
    M = on(r, v, 'L', -1.4, 0.2)                         # spears, which nobody believes would help
    r.m.box((-0.7, -0.05, 0.9), (0.7, 0.05, 0.98), r.dark['X'], M=M)
    r.m.box((-0.7, -0.12, 0), (0.7, 0.12, 0.1), r.dark['X'], M=M)
    for i in range(4):
        x = -0.52 + 0.35 * i
        P.pole(r.m, M @ Vector((x, -0.02, 0.1)), M @ Vector((x, 0.08, 1.95)), 0.018, r.brown['Z'], n=5)
        r.m.taper((x, 0.09), 1.95, 2.2, (0.07, 0.02), (0.01, 0.01), mat('kitSteel'), M=M)
    r.solid(M, (-0.72, -0.14, 0), (0.72, 0.14, 1.9))
    use(r, 'watchSpears', 'look', M, at=(0, 0, 1.3), stand=(0, -0.85))
    brazier(r, r.at(1.7, -1.2, z), 0.8)
    pelt(r, r.at(0.0, -1.1, z, 90), 1.7, 1.2, 1)
    chest(r, on(r, v, 'F', 2.9, 0.3), w=1.0, woods=r.brown)
    lamp(r, 0.0, 0.7, v.top, drop=0.8)


WATCH = Nest('beastPerchWatch', 'beastsect', BS.WATCH, ['quarters'], frame='timber6e5236', wall='stone8e877a_1.0_0.5_0', floor='stone')
WATCH.fits = [watch_room]

HOUSES = [TREE, LOFT, JARHALL, SERPENT, SICK, WATCH]
