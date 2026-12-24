"""Inside the houses of Hundred Pills Valley (pillsect.py): ten rooms in seven houses.

  the furnace houses   one brick furnace to a house, its bellows, its wood, what goes in and what comes out, and a mat for the watch
  the furnace tower    three floors round one flue: the common furnaces; the inner disciples' two; and the single one at the top
  the drying house     lines and racks of herbs over three slow braziers; under one rack somebody has scratched a few strokes
  the sick house       below, ten beds, the physicians' drawers and the pots that never go cold; above, six beds behind screens
  the testing hall     a round table under the lantern, a couch, the books of what happened, and the shelf behind bars
  the weighing house   the scale, the counter, the seals and the sacks
  the flame vault      a well in the floor with a fire nobody lit, and shelves cut in the stone

What one can use has a name that never changes (lamprooms.use), kept in `r.things`. The rooms wear only colours the shared sheet
has. This file is not named in_*.py on purpose: the shared kit's build takes every in_*.py by itself. To let a house in: a file
in_<house>.py beside this one with `from pillrooms import SICK as HOUSE`.
"""
import math

from mathutils import Matrix, Vector

import parts as P
import pillsect as PS
from furniture import HERBS, bed, books, cabinet, chest, desk, lamp, mat, pot, rack, rug, screen, shift, stool, stores, table, vat
from lamprooms import quern, rolls, standing, use
from sectframe import Nest, seat
from sectpieces import bench, cauldron, counter, cushion, drawers

BRICKS, IRON, INK, SLIP, GLOW, EMBER = 'stone8a6a58_0.5_0.2_0', 'flat3d3a36', 'slitDark', 'flate6dcc6', 'lanternPaperffcf7a', 'lanternPaperffa040'
CLAY, ASHES, GREY = 'flat7a3b34', 'flat75807f', 'flat7b786f'
PILLS = ('flat7a3b34', 'flatc9b48a', 'flat3d3a36', 'flat5a6b42', 'flatd8cdb2')


# -- the sect's own furniture, in the kits' colours ----------------------------------------------------------------------

def on(r, v, side, u, gap=0.3, z=0.0):
    """A place against a wall: F the front, B the back, L and R the sides; `u` along it, `gap` from the wall to the piece's middle."""
    return {'B': lambda: r.at(u, v.y1 - gap, v.floor + z, 0), 'F': lambda: r.at(u, v.y0 + gap, v.floor + z, 180),
            'L': lambda: r.at(-v.x + gap, u, v.floor + z, 90), 'R': lambda: r.at(v.x - gap, u, v.floor + z, -90)}[side]()


def out(M):
    return lambda c: Vector((c.x - M.translation.x, c.y - M.translation.y, 0.02))


def flue(r, M, z0, top, w=0.5, d=0.4):
    """A brick flue from a hearth to the ceiling. top: how high the ceiling is over the floor."""
    r.m.taper((0, 0), z0, z0 + 0.7, (w * 2.2, d * 2.4), (w, d), mat(BRICKS), M=M, skip=('bottom', 'top'))
    r.m.box((-w / 2, -d / 2, z0 + 0.7), (w / 2, d / 2, top), mat(BRICKS), M=M, skip=('bottom', 'top'))
    for z in (z0 + 1.0, top - 0.35):
        r.m.box((-w / 2 - 0.02, -d / 2 - 0.02, z), (w / 2 + 0.02, d / 2 + 0.02, z + 0.07), mat(IRON), M=M)


def fire(r, M, s=0.3):
    """A few coals and a low flame."""
    r.m.lathe([(s, 0), (s * 0.8, s * 0.3), (0, s * 0.42)], mat(CLAY), n=9, M=M, smooth=False)
    for k in range(5):
        a = 2.4 * k
        N = shift(M, s * 0.42 * math.cos(a) * (k > 0), s * 0.42 * math.sin(a) * (k > 0), s * 0.2)
        r.m.lathe([(s * 0.16, 0), (s * 0.24, s * 0.3), (s * 0.1, s * 0.8), (0, s * (1.3 if k == 0 else 0.95))], mat(EMBER if k % 2 else GLOW), n=5, M=N, hint=out(N))


def furnace(r, M, top, s=1.0, hot=True, grand=False):
    """A pill furnace: a drum of brick with its fire mouth to the front, the bronze belly set into it, two ears, a lid with a vent,
    and behind it the flue that goes up through the roof."""
    b, br, iron = mat(BRICKS), mat('kitBronze'), mat(IRON)
    r.m.lathe([(0.92 * s, 0), (0.92 * s, 0.1), (0.86 * s, 0.1), (0.86 * s, 0.78 * s), (0.94 * s, 0.8 * s), (0.94 * s, 0.92 * s), (0.4 * s, 0.92 * s)], b, n=16, M=M, smooth=False)
    r.m.box((-0.3 * s, -0.95 * s, 0.1), (0.3 * s, -0.8 * s, 0.62 * s), mat(INK), M=M)
    r.m.box((-0.24 * s, -0.965 * s, 0.12), (0.24 * s, -0.94 * s, 0.4 * s), mat(EMBER if hot else GREY), M=M)
    for x in (-0.36, 0.36):
        r.m.box(((x - 0.07) * s, -1.0 * s, 0), ((x + 0.07) * s, -0.78 * s, 0.7 * s), mat(GREY), M=M)
    r.m.box((-0.46 * s, -1.02 * s, 0.62 * s), (0.46 * s, -0.78 * s, 0.76 * s), mat(GREY), M=M)
    r.m.lathe([(0.45 * s, 0.9 * s), (0.7 * s, 1.12 * s), (0.78 * s, 1.42 * s), (0.7 * s, 1.72 * s), (0.52 * s, 1.88 * s), (0.6 * s, 1.95 * s), (0.6 * s, 2.02 * s), (0.5 * s, 2.02 * s)], br, n=20, M=M)
    r.m.lathe([(0.56 * s, 2.02 * s), (0.44 * s, 2.2 * s), (0.16 * s, 2.32 * s), (0.1 * s, 2.4 * s), (0.17 * s, 2.5 * s), (0, 2.56 * s)], br, n=16, M=M)
    r.m.lathe([(0.76 * s, 1.36 * s), (0.81 * s, 1.38 * s), (0.81 * s, 1.47 * s), (0.76 * s, 1.49 * s)], mat('kitGilt' if grand else 'kitBronze'), n=20, M=M)
    for sx in (-1, 1):
        r.m.box((sx * 0.62 * s - 0.05, -0.16 * s, 1.75 * s), (sx * 0.62 * s + 0.05, 0.16 * s, 2.2 * s), br, M=M)
    N = shift(M, 0, 0.98 * s)
    r.m.box((-0.55 * s, -0.25 * s, 0), (0.55 * s, 0.25, 1.2 * s), b, M=N, skip=('bottom', 'top'))
    flue(r, N, 1.2 * s, top, w=0.55 * s, d=0.42)
    r.solid(M, (-0.92 * s, -1.0 * s, 0), (0.92 * s, 0.98 * s + 0.25, 2.4 * s))
    if hot:
        p = M @ Vector((0, -1.35 * s, 0.8))
        r.light(p.x, p.y, p.z, 5.0)


def bellows(r, M):
    """A box bellows, its rod drawn out, a clay pipe to the fire."""
    r.m.box((-0.2, -0.55, 0.12), (0.2, 0.55, 0.62), mat('planked96673a_0.14'), M=M)
    for y in (-0.5, 0.42):
        r.m.box((-0.23, y, 0), (0.23, y + 0.08, 0.66), r.dark['X'], M=M, skip=('bottom',))
    r.m.box((-0.025, -1.0, 0.35), (0.025, -0.5, 0.4), r.dark['Y'], M=M)
    r.m.box((-0.12, -1.04, 0.34), (0.12, -0.98, 0.41), r.dark['X'], M=M)
    r.solid(M, (-0.23, -0.6, 0), (0.23, 0.55, 0.66))


def pills(r, M, n=3, big=False):
    """A lacquered tray of pills in rows, all of one kind."""
    r.m.box((-0.24, -0.17, 0), (0.24, 0.17, 0.03), r.red['X'], M=M)
    for i in range(n * 2):
        for k in range(n):
            what = PILLS[(int(M.translation.x * 7) + i) % 5]
            q = 0.028 if not big else 0.05
            r.m.lathe([(q * 0.8, 0), (q, q), (q * 0.6, q * 1.8), (0, q * 2)], mat(what), n=6, M=shift(M, -0.2 + 0.4 * (i + 0.5) / (n * 2), -0.12 + 0.24 * (k + 0.5) / n, 0.03))


def bunches(r, a, b, z, n, rnd=None):
    """A pole from a to b under the ceiling with stalks tied along it, heads down."""
    a, b = Vector((*a, z)), Vector((*b, z))
    P.pole(r.m, tuple(a), tuple(b), 0.025, r.brown['X'], n=5)
    for k in range(n):
        if r.rnd.random() < 0.1:
            continue
        p, s = a + (b - a) * (k + 0.5) / n, r.rnd.uniform(0.85, 1.15)
        r.m.lathe([(0.02, 0.02), (0.03, -0.1 * s), (0.11 * s, -0.34 * s), (0.075 * s, -0.5 * s), (0, -0.54 * s)], mat(HERBS[(k // 3 + int(abs(a.y) * 3)) % 4]), n=6, M=Matrix.Translation(p), smooth=False)


def tray_rack(r, M, w=1.7, levels=5):
    """Trays of what is drying, one over another on a tall rack."""
    t = r.brown
    for x in (-w / 2, w / 2):
        for y in (-0.33, 0.33):
            r.m.box((x - 0.03, y - 0.03, 0), (x + 0.03, y + 0.03, 1.95), t['Z'], M=M, skip=('bottom',))
    for k in range(levels):
        z = 0.42 + k * 0.36
        for y in (-0.33, 0.33):
            r.m.box((-w / 2, y - 0.02, z - 0.04), (w / 2, y + 0.02, z), t['X'], M=M)
        n = round(w / 0.56)
        for i in range(n):
            N = shift(M, -w / 2 + w * (i + 0.5) / n, 0, z)
            r.m.lathe([(0, 0), (0.25, 0), (0.275, 0.05), (0.25, 0.05), (0, 0.025)], mat('plankedb98a52_0.12'), n=9, M=N, smooth=False)
            r.m.lathe([(0.21, 0.03), (0.12, 0.06), (0, 0.07)], mat((*HERBS, 'flat7a3b34', 'flatc9b48a')[(i * 2 + k + r.rnd.randrange(2)) % 6]), n=7, M=N, smooth=False)
    r.solid(M, (-w / 2, -0.35, 0), (w / 2, 0.35, 1.95))


def brazier(r, M, s=1.0):
    """An iron bowl of coals on three legs."""
    for k in range(3):
        a = math.tau * k / 3 + 0.5
        P.pole(r.m, M @ Vector((0.36 * s * math.cos(a), 0.36 * s * math.sin(a), 0)), M @ Vector((0.24 * s * math.cos(a), 0.24 * s * math.sin(a), 0.42 * s)), 0.03, mat(IRON), n=5)
    r.m.lathe([(0, 0.32 * s), (0.22 * s, 0.34 * s), (0.4 * s, 0.52 * s), (0.42 * s, 0.6 * s), (0.36 * s, 0.6 * s), (0, 0.5 * s)], mat(IRON), n=12, M=M, smooth=False)
    fire(r, shift(M, 0, 0, 0.52 * s), 0.3 * s)
    r.solid(M, (-0.4 * s, -0.4 * s, 0), (0.4 * s, 0.4 * s, 0.8 * s))
    p = M @ Vector((0, 0, 1.2 * s))
    r.light(p.x, p.y, p.z, 4.5)


def scales(r, M, tall=0.5):
    """A small balance on a table."""
    br = mat('kitBronze')
    r.m.lathe([(0, 0), (0.09, 0), (0.03, 0.03), (0.015, 0.05), (0.012, tall), (0, tall)], br, n=8, M=M)
    r.m.box((-0.24, -0.01, tall - 0.02), (0.24, 0.01, tall), br, M=M)
    for s in (-1, 1):
        r.m.box((s * 0.23 - 0.004, -0.004, tall * 0.45), (s * 0.23 + 0.004, 0.004, tall), br, M=M)
        r.m.lathe([(0, 0), (0.07, 0.012), (0.08, 0.03), (0, 0.012)], br, n=9, M=shift(M, s * 0.23, 0, tall * 0.42))


def woodpile(r, M, w=1.6, rows=5):
    n = int(w / 0.16)
    for k in range(rows):
        for i in range(n - k % 2):
            x = -w / 2 + 0.08 + 0.16 * (i + 0.5 * (k % 2))
            P.pole(r.m, M @ Vector((x, -0.3 + r.rnd.uniform(-0.04, 0.04), 0.08 + 0.14 * k)), M @ Vector((x, 0.28, 0.08 + 0.14 * k)), 0.075, r.dark['Y'], n=5)
    r.solid(M, (-w / 2, -0.32, 0), (w / 2, 0.3, 0.14 * rows + 0.05))


def cage(r, M, w=2.4, h=2.0):
    """Shelves behind iron bars and a lock: small jars, each with a red strip across its lid."""
    iron = mat(IRON)
    r.m.box((-w / 2, 0.16, 0), (w / 2, 0.2, h), r.dark['X'], M=M, skip=('bottom',))
    for x in (-w / 2 + 0.03, w / 2 - 0.03):
        r.m.box((x - 0.03, -0.2, 0), (x + 0.03, 0.2, h), r.dark['Z'], M=M, skip=('bottom',))
    for k in range(5):
        z = 0.1 + k * (h - 0.14) / 4
        r.m.box((-w / 2, -0.17, z - 0.04), (w / 2, 0.18, z), r.dark['X'], M=M)
        for i in range(int(w / 0.3) if k < 4 else 0):
            if r.rnd.random() < 0.14:
                continue
            N = shift(M, -w / 2 + 0.2 + 0.3 * i, 0.02, z)
            r.m.lathe([(0, 0), (0.07, 0), (0.1, 0.1), (0.085, 0.2), (0.05, 0.23), (0.06, 0.27), (0, 0.29)], mat(('jar3f4a52', 'jar5a2f24', 'jar52604e')[(i + k) % 3]), n=8, M=N)
            r.m.box((-0.015, -0.1, 0.16), (0.015, -0.085, 0.27), mat('flat7a3b34'), M=N)
    n = int(w / 0.13)
    for i in range(n + 1):
        x = -w / 2 + w * i / n
        r.m.box((x - 0.01, -0.215, 0.06), (x + 0.01, -0.195, h), iron, M=M, skip=('bottom', 'top'))
    for z in (0.06, h * 0.5, h - 0.05):
        r.m.box((-w / 2, -0.225, z), (w / 2, -0.19, z + 0.04), iron, M=M)
    r.m.box((-0.07, -0.27, h * 0.5 - 0.06), (0.07, -0.21, h * 0.5 + 0.1), mat('kitBronze'), M=M)
    r.solid(M, (-w / 2, -0.25, 0), (w / 2, 0.2, h))


def cot(r, M, ward=0, sleeper=False):
    """A narrow bed of the ward, a basin and a stool at its side."""
    bed(r, M, w=0.95, cloth=('kitCloth5d6b55', 'kitClothc2b28a', 'kitCloth4f6650')[ward % 3])
    N = shift(M, 0.78, 0.72)
    stool(r, N, r.brown)
    r.m.lathe([(0, 0.5), (0.08, 0.5), (0.13, 0.57), (0.12, 0.57), (0.07, 0.52), (0, 0.52)], mat('flatd8cdb2'), n=10, M=N)
    if not sleeper:  # nobody in this one tonight
        r.spots[:] = [q for q in r.spots if not (q['act'] == 'sleep' and (Vector((q['x'], q['y'], 0)) - Vector((M.translation.x, M.translation.y, 0))).length < 1.3)]
    else:
        seat(r, 'petitioner')


def stand(r, M, look, x=0.0, y=0.0, face=0):
    r.spot('stand', M, x, y, face, look=look)


# -- the furnace houses --------------------------------------------------------------------------------------------------------

def furnace_room(side):
    def fit(h, r, v):
        z, up, s = v.floor, v.top - v.floor, side
        M = r.at(s * 3.4, 1.35, z)                                       # under its own chimney
        furnace(r, M, up, 1.0)
        use(r, 'furnace', 'brew', M, at=(0, 0, 1.6), stand=(0, -1.7))
        stand(r, M, 'disciple', -s * 1.35, -0.9, 180)
        bellows(r, r.at(s * 1.9, 1.7, z, 90 * s))
        M = r.at(s * 1.2, -0.75, z, 0)
        cushion(r, M, 'kitCloth7a3b34', look='disciple')                  # the watch, turned to the fire
        r.spots[-1]['face'] = 150 * s if s > 0 else -150
        use(r, 'watchMat', 'watch', M, at=(0, 0, 0.12), stand=(0, 0), look=120 * s)
        woodpile(r, on(r, v, 'R' if s > 0 else 'L', -2.2, 0.36), 1.9, 6)
        M = on(r, v, 'B', -s * 1.2, 0.3)                                  # what goes in
        drawers(r, M, w=2.0)
        use(r, 'herbDrawers', 'take', M, at=(0, -0.2, 1.2), stand=(0, -0.85))
        rack(r, on(r, v, 'B', -s * 3.6, 0.26), 2.2, 'herbs')
        M = r.at(-s * 3.3, 0.55, z, 0)                                    # and what comes out
        table(r, M, w=1.9, d=0.85, only=(0,), woods=r.brown, sitters=[(0, ())])
        seat(r, 'disciple')
        for x in (-0.62, 0.0):
            pills(r, shift(M, x, 0.1, 0.76))
        scales(r, shift(M, 0.6, 0.05, 0.76))
        use(r, 'coolingTable', 'take', M, at=(0, 0, 0.8), stand=(-s * 1.4, 0), look=90 * s)
        quern(r, r.at(-s * 4.75, -1.2, z))
        vat(r, r.at(-s * 4.8, -2.6, z), 1.0)
        vat(r, r.at(-s * 4.05, -3.3, z), 0.85)
        books(r, on(r, v, 'F', -s * 2.6, 0.22), w=1.3)
        lamp(r, -s * 2.6, -1.2, v.top, drop=0.9)
        lamp(r, s * 1.0, -2.6, v.top, drop=0.9)
    return fit


HOUSE_A = Nest('pillFurnaceHouseA', 'pillsect', PS.FURNACE, ['forge'], frame='timber4a2f26', floor='stone', dado=BRICKS, kind='')
HOUSE_A.fits = [furnace_room(1)]
HOUSE_B = Nest('pillFurnaceHouseB', 'pillsect', PS.FURNACE, ['forge'], frame='timber4a2f26', floor='stone', dado=BRICKS, kind='')
HOUSE_B.fits = [furnace_room(-1)]


# -- the tower -------------------------------------------------------------------------------------------------------------------

def trunk(r, v, w=1.3):
    """The flue all three floors stand round."""
    z, h = v.floor, v.top - v.floor
    M = r.at(0, 0, z)
    r.m.lathe([(w, 0), (w, 0.16), (w * 0.86, 0.2), (w * 0.82, h - 0.3), (w * 0.95, h - 0.2), (w * 0.95, h)], mat(BRICKS), n=20, M=M, hint=out(M), smooth=False)
    for q in (0.9, h - 1.0):
        r.m.lathe([(w * 0.83, q), (w * 0.88, q + 0.02), (w * 0.88, q + 0.12), (w * 0.83, q + 0.14)], mat(IRON), n=20, M=M, smooth=False)
    r.solid(M, (-w * 0.92, -w * 0.92, 0), (w * 0.92, w * 0.92, h))


def tower_low(h, r, v):
    z = v.floor
    trunk(r, v, 1.35)
    for k, (x, y, f) in enumerate(((-1.95, 0, -90), (1.95, 0, 90), (0, 1.9, 180))):  # three furnaces, their backs to the flue
        M = r.at(x + (-0.35 if f == -90 else 0.35 if f == 90 else 0), y + (0.3 if f == 180 else 0), z, f)
        r.m.box((-0.25, 0.5, 0.95), (0.25, 1.1, 1.35), mat(BRICKS), M=M)
        small_furnace(r, M, hot=k != 2)
        if k < 2:
            use(r, f'commonFurnace{k}', 'brew', M, at=(0, 0, 1.1), stand=(0, -1.2))
        else:  # nobody has lit this one in years
            use(r, 'oldFurnace', 'touch', M, at=(0, 0, 1.1), stand=(-1.15, 0), look=90)
        if k < 2:
            stand(r, M, 'disciple', 0.8, -0.75, 200)
    M = on(r, v, 'L', 3.4, 0.28)
    drawers(r, M, w=2.4)
    use(r, 'herbDrawers', 'take', M, at=(0, -0.2, 1.2), stand=(0, -0.85))
    rack(r, on(r, v, 'L', -3.6, 0.27), 2.6, 'herbs')
    rack(r, on(r, v, 'R', 1.6, 0.27), 2.6, 'pottery')
    woodpile(r, on(r, v, 'R', -3.9, 0.36), 2.4, 6)
    M = r.at(3.4, -4.6, z, 180)
    counter(r, M, 2.4, None)
    pills(r, shift(M, -0.6, 0, 1.0))
    scales(r, shift(M, 0.6, 0, 1.0))
    r.spot('keep', M, 0, 0.75, 0, look='clerk')
    use(r, 'towerDesk', 'ask', M, at=(0, 0, 1.0), stand=(0, -0.9))
    M = r.at(-3.6, -4.6, z)
    table(r, M, w=1.7, d=0.9, only=(2, 3), sitters=[(2, ())])
    seat(r, 'disciple')
    for x in (-0.4, 0.3):
        pills(r, shift(M, x, 0, 0.76))
    for x, y in ((-3.6, 2.2), (3.6, 2.4), (-3.2, -2.6), (3.2, -2.6)):
        lamp(r, x, y, v.top, drop=1.2)


def small_furnace(r, M, hot=True, s=0.8):
    """A furnace no higher than a man, on a square of brick."""
    r.m.box((-0.6, -0.55, 0), (0.6, 0.55, 0.42), mat(BRICKS), M=M, skip=('bottom',))
    r.m.box((-0.2, -0.57, 0.08), (0.2, -0.54, 0.34), mat(EMBER if hot else INK), M=M)
    r.m.lathe([(0.3 * s, 0.4), (0.52 * s, 0.62), (0.58 * s, 0.9), (0.48 * s, 1.14), (0.38 * s, 1.22), (0.44 * s, 1.27), (0.4 * s, 1.33), (0.16 * s, 1.46), (0.1 * s, 1.52), (0, 1.58)], mat('kitBronze'), n=16, M=M)
    for sx in (-1, 1):
        r.m.box((sx * 0.45 * s - 0.03, -0.1, 1.12), (sx * 0.45 * s + 0.03, 0.1, 1.42), mat('kitBronze'), M=M)
    r.solid(M, (-0.6, -0.57, 0), (0.6, 0.55, 1.5))
    if hot:
        p = M @ Vector((0, -0.9, 0.7))
        r.light(p.x, p.y, p.z, 3.5)


def tower_mid(h, r, v):
    z = v.floor
    trunk(r, v, 1.15)
    for k, x in enumerate((-1.95, 1.95)):
        M = r.at(x, 0, z, -90 if x < 0 else 90)
        r.m.box((-0.25, 0.5, 0.95), (0.25, 1.0, 1.35), mat(BRICKS), M=M)
        small_furnace(r, M, hot=k == 0, s=0.95)
        use(r, f'innerFurnace{k}', 'brew', M, at=(0, 0, 1.1), stand=(0, -1.2))
    stand(r, r.at(-3.2, 0.9, z, 60), 'disciple')
    M = on(r, v, 'L', -2.6, 0.28)
    drawers(r, M, w=1.8)
    use(r, 'innerDrawers', 'take', M, at=(0, -0.2, 1.2), stand=(0, -0.85))
    M = r.at(3.3, -3.0, z, 0)
    desk(r, M)
    seat(r, 'disciple')
    use(r, 'recipeDesk', 'study', M, at=(0, 0, 0.8), stand=(-1.1, 0), look=90)
    for y in (-0.9, 0.5):
        books(r, on(r, v, 'R', y, 0.22), w=1.2)
    use(r, 'recipeShelf', 'read', on(r, v, 'R', 0.5, 0.22), at=(0, -0.1, 1.2), stand=(0, -0.75))
    cabinet(r, on(r, v, 'R', 2.4, 0.3), w=1.2)
    for x in (-3.4, 3.4):
        lamp(r, x, -1.0, v.top, drop=1.0)
    lamp(r, 0, -2.6, v.top, drop=1.0)


def tower_high(h, r, v):
    """One furnace, one mat, one lamp; and on the wall the tally of who has tried."""
    z, up = v.floor, v.top - v.floor
    M = r.at(0, 0.15, z, 0)
    r.m.lathe([(1.35, 0), (1.35, 0.12), (0, 0.12)], mat(GREY), n=24, M=M, smooth=False)
    N = shift(M, 0, 0, 0.12)
    furnace(r, N, up - 0.12, 0.92, grand=True)
    r.solid(M, (-1.3, -1.0, 0), (1.3, 1.0, 0.12))
    use(r, 'highFurnace', 'brew', M, at=(0, 0, 1.6), stand=(0, -1.75))
    M = r.at(-2.7, -1.9, z, 0)
    cushion(r, M, 'kitCloth7a3b34', look='elder')
    use(r, 'highMat', 'watch', M, at=(0, 0, 0.12), stand=(0, 0), look=135)
    M = on(r, v, 'R', -0.9, 0.05)
    r.m.box((-1.2, -0.03, 0.9), (1.2, 0, 2.3), r.dark['X'], M=M)
    for i in range(17):  # strokes, in fives, and at the end a few that stop short
        for k in range(3):
            if (i * 5 + k * 3) % 11 == 0 or (k == 0 and i > 11):
                continue
            x, q = -1.05 + 0.12 * i + 0.05 * (i // 5), 1.05 + 0.42 * k
            r.m.box((x - 0.012, -0.04, q), (x + 0.012, -0.03, q + 0.26), mat(SLIP), M=M)
    use(r, 'tallyBoard', 'read', M, at=(0, 0, 1.6), stand=(0, -0.8))
    drawers(r, on(r, v, 'L', 0.6, 0.27), w=1.5)
    M = r.at(2.6, -2.3, z)
    table(r, M, w=0.9, d=0.7, seats=0, woods=r.red)
    pills(r, shift(M, 0, 0, 0.76), n=1, big=True)
    lamp(r, 0, -2.4, v.top, drop=0.9)


TOWER = Nest('pillFurnaceTower', 'pillsect', PS.TOWER, ['forge', 'forge', 'study'], frame='timber4a2f26', floor='stone', dado=BRICKS, stairs=[('back', -1, None), ('front', 1, None)])
TOWER.fits = [tower_low, tower_mid, tower_high]


# -- the drying house ------------------------------------------------------------------------------------------------------------

def drying_room(h, r, v):
    z = v.floor
    for k, x in enumerate((-5.5, -2.5, 2.5, 5.5)):
        M = r.at(x, 1.05, z, 90)
        tray_rack(r, M, w=2.2)
        if k in (0, 3):
            use(r, f'dryingTrays{k // 3}', 'take', M, at=(0, -0.3, 1.2), stand=(0, -0.85))
    M = r.at(2.5, 1.05, z, 90)                                             # under this one, cut in the board of the floor
    for i, (a, b, c, d) in enumerate(((-0.5, 0.1, -0.34, 0.13), (-0.42, 0.0, -0.39, 0.2), (-0.2, 0.05, -0.17, 0.22), (-0.24, 0.1, 0.0, 0.13), (0.14, 0.0, 0.17, 0.22), (0.1, 0.02, 0.32, 0.05), (0.26, 0.08, 0.29, 0.2), (0.44, 0.02, 0.47, 0.2))):
        r.m.box((a, b - 0.1, 0.0), (c, d - 0.1, 0.016), mat(SLIP), M=M, skip=('bottom',))
    use(r, 'underRack', 'look', M, at=(0, 0, 0.05), stand=(0, 0.85), look=0)
    for y in (-2.3, -1.25, 0.55, 1.9):
        bunches(r, (-6.9, y), (6.9, y), v.top - 0.12, 26)
    for x in (-4.0, 0.0, 4.0):
        brazier(r, r.at(x, 1.35 if x else 0.9, z), 0.9)
    M = r.at(-3.4, -1.7, z, 0)
    table(r, M, w=2.0, d=0.8, only=(1,), sitters=[(1, ())])
    seat(r, 'disciple')
    for x in (-0.6, 0.1, 0.65):
        P.basket(r.m, M @ Vector((x, 0, 0.76)), r=0.17, h=0.14, hexcol='#a6824a')
        r.m.box((x - 0.11, -0.11, 0.84), (x + 0.11, 0.11, 0.93), mat(HERBS[int(x * 4) % 4]), M=M)
    use(r, 'sortingTable', 'sort', M, at=(0, 0, 0.8), stand=(0, -0.95))
    stand(r, r.at(4.0, -0.4, z, 180), 'disciple')
    stores(r, on(r, v, 'F', 4.6, 0.3), w=2.4)
    P.ladder(r.m, (6.55, -1.9, z), (6.85, -0.4, v.top - 0.1), 0.42, r.brown, rungs=9, rail=0.05)
    r.solid(r.at(6.6, -1.6, z), (-0.25, -0.35, 0), (0.25, 0.35, 1.6))
    for x in (-5.4, 1.4):
        lamp(r, x, -0.6, v.top, drop=0.4)


DRYING = Nest('pillDryingHouse', 'pillsect', PS.DRYING, ['house'], frame='timber4a2f26')
DRYING.fits = [drying_room]


# -- the sick house -----------------------------------------------------------------------------------------------------------------

def ward(h, r, v):
    z = v.floor
    for k, y in enumerate((-2.95, -0.75, 1.45, 3.65)):                        # beds down the left, and across the way on the right
        cot(r, on(r, v, 'L', y, 1.1), k, sleeper=k in (0, 2))
        if k < 3:
            cot(r, r.at(-3.5, y, z, -90), k + 1, sleeper=k == 1)
    use(r, 'sickBed', 'treat', on(r, v, 'L', 1.45, 1.1), at=(0, 0.3, 0.6), stand=(0, -1.55), look=180)
    M = on(r, v, 'B', -3.7, 0.3)
    drawers(r, M, w=2.2)
    use(r, 'physicianDrawers', 'take', M, at=(0, -0.2, 1.2), stand=(0, -0.85))
    M = r.at(1.5, 1.6, z, 0)
    desk(r, M)
    seat(r, 'elder')
    use(r, 'physicianDesk', 'ask', M, at=(0, 0, 0.8), stand=(0, -0.9))
    r.spot('sit', r.at(3.0, 2.0, z), 0, 0, 90, look='petitioner')
    stool(r, r.at(3.05, 2.0, z), r.brown)
    # .. the pots: a long hearth on the right wall under its chimney
    M = on(r, v, 'R', 3.6, 0.5)
    r.m.box((-1.0, -0.42, 0), (1.0, 0.45, 0.62), mat(BRICKS), M=M, skip=('bottom',))
    r.m.box((-1.04, -0.46, 0.62), (1.04, 0.45, 0.7), mat(GREY), M=M)
    for x in (-0.6, 0.0, 0.6):
        r.m.box((x - 0.15, -0.435, 0.1), (x + 0.15, -0.41, 0.4), mat(EMBER), M=M)
        r.m.lathe([(0, 0.7), (0.15, 0.7), (0.22, 0.82), (0.2, 0.96), (0.11, 1.02), (0.13, 1.05), (0, 1.1)], mat('jar5a2f24'), n=12, M=shift(M, x, -0.08))
        r.m.box((x - 0.36, -0.11, 0.86), (x - 0.18, -0.05, 0.92), mat('jar5a2f24'), M=M)
    flue(r, shift(M, 0, 0.22), 0.7, v.top - z, w=0.6, d=0.36)
    r.solid(M, (-1.04, -0.46, 0), (1.04, 0.45, 1.1))
    r.light(*(M @ Vector((0, -0.9, 1.0))), 4.5)
    use(r, 'medicinePots', 'brew', M, at=(0, 0, 0.9), stand=(0, -0.95))
    stand(r, M, 'disciple', 1.35, -0.75, 160)
    rack(r, on(r, v, 'R', 0.7, 0.27), 2.2, 'herbs')
    vat(r, on(r, v, 'R', -1.3, 0.5), 1.0)
    M = r.at(4.6, -2.5, z)
    table(r, M, w=1.8, d=0.9, only=(0, 1, 3), sitters=[(1, ()), (3, ())])
    seat(r, 'petitioner')
    r.spots[-2]['look'] = 'petitioner'
    bench(r, on(r, v, 'F', 2.6, 0.25), 1.8)
    pot(r, on(r, v, 'F', 7.7, 0.4), 1.0)
    for x, y in ((-5.4, -2.6), (-5.4, 1.2), (1.6, -1.6), (5.6, 1.4)):
        lamp(r, x, y + 0.9, v.top, drop=0.9)


def quiet_ward(h, r, v):
    """Those who will be here longest: six beds behind screens, and one window kept for looking out."""
    z = v.floor
    for k, x in enumerate((-4.4, -1.5, 1.4, 4.3)):
        cot(r, on(r, v, 'F', x, 1.1), k, sleeper=k in (1, 3))
        if k < 3:
            screen(r, r.at(x + 0.9, v.y0 + 1.1, z, 90), w=1.7)
    use(r, 'quietBed', 'treat', on(r, v, 'F', -1.5, 1.1), at=(0, 0.3, 0.6), stand=(0, -1.45), look=180)
    chest(r, on(r, v, 'L', 2.5, 0.3), w=1.0, woods=r.brown)
    desk(r, r.at(4.4, 1.9, z, -90))
    seat(r, 'disciple')
    use(r, 'nightBook', 'read', r.at(4.4, 1.9, z, -90), at=(0, 0, 0.8), stand=(0, -0.9))
    for x in (-3.4, 0.8, 4.4):
        lamp(r, x, 0.9, v.top, drop=0.6)


SICK = Nest('pillSickHouse', 'pillsect', PS.SICK, ['hall', 'quarters'], frame='timber4a2f26', dado='planked7d6145_0.34', stairs=[('back', -1, -1.9)])
SICK.fits = [ward, quiet_ward]


# -- the testing hall ----------------------------------------------------------------------------------------------------------------

def testing_room(h, r, v):
    z = v.floor
    y = 0.4
    r.m.lathe([(2.35, 0), (2.35, 0.03), (0, 0.03)], mat('kitCloth5d6b55'), n=28, M=r.at(0, y, z), smooth=False)
    M = r.at(0, y, z)                                                         # the table everyone can see
    r.m.lathe([(0, 0), (0.42, 0), (0.42, 0.1), (0.2, 0.2), (0.18, 0.62), (0.78, 0.7), (0.8, 0.78), (0, 0.78)], mat(GREY), n=20, M=M, smooth=False)
    r.solid(M, (-0.72, -0.72, 0), (0.72, 0.72, 0.78))
    pills(r, shift(M, 0, 0, 0.78), n=1, big=True)
    for k in range(5):
        a = math.radians(200 + 35 * k)
        r.m.lathe([(0, 0), (0.05, 0), (0.08, 0.07), (0.07, 0.07), (0, 0.02)], mat('flatd8cdb2'), n=8, M=shift(M, 0.58 * math.cos(a), 0.58 * math.sin(a), 0.78))
    use(r, 'testingTable', 'taste', M, at=(0, 0, 0.8), stand=(0, -1.15))
    stand(r, r.at(0.35, y + 1.35, z, 0), 'elder')
    M = r.at(-2.9, 1.0, z, 90)                                                # where one lies down after
    r.m.box((-0.95, -0.42, 0.28), (0.95, 0.42, 0.42), r.brown['X'], M=M)
    for sx in (-0.85, 0.85):
        for sy in (-0.34, 0.34):
            r.m.box((sx - 0.05, sy - 0.05, 0), (sx + 0.05, sy + 0.05, 0.3), r.dark['Z'], M=M, skip=('bottom', 'top'))
    r.m.box((-0.92, -0.39, 0.42), (0.92, 0.39, 0.52), mat('kitClothd8cdb2'), M=M, skip=('bottom',))
    r.m.box((0.62, -0.26, 0.52), (0.88, 0.26, 0.62), mat('kitCloth4f6650'), M=M, skip=('bottom',))
    r.solid(M, (-0.95, -0.42, 0), (0.95, 0.42, 0.55))
    P.basket(r.m, r.at(-2.3, -0.4, z).translation, r=0.2, h=0.24)
    M = on(r, v, 'B', 2.6, 0.24)
    cage(r, M, 2.8)
    use(r, 'poisonShelf', 'open', M, at=(0, -0.22, 1.1), stand=(0, -0.9))
    M = on(r, v, 'B', -2.6, 0.27)
    drawers(r, M, w=2.4)
    use(r, 'antidoteDrawers', 'take', M, at=(0, -0.2, 1.2), stand=(0, -0.85))
    M = r.at(3.3, -1.2, z, -90)
    desk(r, M)
    seat(r, 'clerk')
    use(r, 'testBook', 'read', M, at=(0, 0, 0.8), stand=(0, -0.9))
    for u in (0.9, 2.4):
        books(r, on(r, v, 'R', u, 0.22), w=1.3)
    cabinet(r, on(r, v, 'L', -2.9, 0.3), w=1.3)
    vat(r, on(r, v, 'L', 3.4, 0.55), 1.0)
    for s in (-1, 1):
        bench(r, on(r, v, 'F', s * 3.3, 0.3), 2.2)
    r.spot('sit', on(r, v, 'F', -3.3, 0.3), 0, 0, 0, look='disciple')
    for x, yy in ((-2.6, 2.6), (2.6, 2.6), (-2.6, -2.2), (2.6, -2.2)):
        lamp(r, x, yy + 0.4, v.top, drop=1.0)


TESTING = Nest('pillTestingHall', 'pillsect', PS.TESTING, ['study'], frame='timber4a2f26', floor='stone', dado=BRICKS)
TESTING.fits = [testing_room]


# -- the weighing house ---------------------------------------------------------------------------------------------------------------

def weighing_room(h, r, v):
    z = v.floor
    M = r.at(0.3, 0.9, z, 0)
    counter(r, M, 3.2, None)
    scales(r, shift(M, 0.0, 0, 1.0), 0.62)
    pills(r, shift(M, -1.0, 0, 1.0))
    pills(r, shift(M, 1.0, 0.05, 1.0), n=1, big=True)
    r.spot('keep', M, 0.0, 0.8, 0, look='clerk')
    use(r, 'weighingCounter', 'weigh', M, at=(0, 0, 1.0), stand=(0, -0.9))
    M = on(r, v, 'B', 0.6, 0.24)
    r.m.box((-1.4, 0.0, 0.95), (1.4, 0.2, 1.0), r.dark['X'], M=M)             # the weights, greatest to least
    for k in range(9):
        s = 1.0 - 0.09 * k
        r.m.lathe([(0, 0), (0.12 * s, 0), (0.14 * s, 0.1 * s), (0.1 * s, 0.2 * s), (0.04 * s, 0.22 * s), (0.05 * s, 0.29 * s), (0, 0.3 * s)], mat('kitBronze'), n=9, M=shift(M, -1.2 + 0.29 * k, 0.1, 1.0))
    for x in (-1.2, 1.2):
        r.m.box((x - 0.04, 0.02, 0), (x + 0.04, 0.18, 0.95), r.dark['Z'], M=M, skip=('bottom', 'top'))
    r.solid(M, (-1.4, 0.0, 0), (1.4, 0.24, 1.2))
    rack(r, on(r, v, 'L', 1.9, 0.27), 2.0, 'mixed')
    stores(r, on(r, v, 'L', -1.2, 0.3), w=2.2)
    stores(r, on(r, v, 'R', -1.4, 0.3), w=2.2)
    M = r.at(2.35, 2.4, z, -90)
    desk(r, M)
    seat(r, 'clerk')
    use(r, 'sealDesk', 'ask', M, at=(0, 0, 0.8), stand=(0, -0.8))
    stand(r, r.at(-1.1, -0.95, z, 180), 'buyer')
    for x in (-2.0, 1.6):
        lamp(r, x, -0.7, v.top, drop=0.9)


WEIGHING = Nest('pillWeighingHouse', 'pillsect', PS.WEIGH, ['hall'], frame='timber4a2f26', dado='planked7d6145_0.34')
WEIGHING.fits = [weighing_room]


# -- the flame vault --------------------------------------------------------------------------------------------------------------------

def vault_room(h, r, v):
    z, top = v.floor, v.top
    dark, rough = mat('flat4a4d4c'), mat('stone8e877a_1.0_0.5_0')
    M = r.at(0, 1.6, z)                                                        # the well the fire stands in
    r.m.lathe([(1.75, 0), (1.75, 0.16), (1.35, 0.16), (1.35, 0.5), (1.0, 0.5), (0.92, 0.1), (0, 0.06)], dark, n=22, M=M, smooth=False)
    r.solid(M, (-1.3, -1.3, 0), (1.3, 1.3, 0.55))
    r.solid(M, (-1.7, -0.9, 0), (1.7, 0.9, 0.17))
    r.solid(M, (-0.9, -1.7, 0), (0.9, 1.7, 0.17))
    for k in range(12):
        a = math.tau * k / 12
        r.m.box((1.12, -0.05, 0.5), (1.24, 0.05, 0.512), mat(EMBER), M=M @ Matrix.Rotation(a, 4, 'Z'))
    fire(r, shift(M, 0, 0, 0.08), 0.85)
    r.light(0, 1.6, z + 2.0, 9.0)
    r.light(0, 0.0, z + 1.4, 5.0)
    use(r, 'earthFire', 'look', M, at=(0, 0, 0.9), stand=(0, -2.15))
    for s in (-1, 1):
        for y in (-1.6, 3.6):                                                     # four piers, and between them the shelves
            r.m.taper((s * (v.x - 0.35), y), z, top, (0.9, 1.0), (0.7, 0.8), rough)
            r.solid(r.at(s * (v.x - 0.35), y, z), (-0.45, -0.5, 0), (0.45, 0.5, 2.5))
        M = on(r, v, 'R' if s > 0 else 'L', 1.0, 0.2)
        for q in (0.9, 1.7):
            r.m.box((-1.9, -0.25, q - 0.12), (1.9, 0.2, q), dark, M=M)
        for i, x in enumerate((-1.3, 0.0, 1.3)):
            r.m.lathe([(0, 0.9), (0.14, 0.9), (0.2, 1.05), (0.16, 1.22), (0.1, 1.28), (0.12, 1.33), (0, 1.38)], mat('kitBronze'), n=12, M=shift(M, x, -0.03))
            if (i + (s > 0)) % 2:
                fire(r, shift(M, x, -0.03, 1.7), 0.14)
        r.solid(M, (-1.9, -0.25, 0), (1.9, 0.2, 1.9))
        use(r, ('flameShelfA', 'flameShelfB')[s > 0], 'take', M, at=(0, -0.05, 1.1), stand=(0, -0.85))
    M = on(r, v, 'B', 0, 0.15)
    r.m.box((-1.1, -0.1, 0), (1.1, 0.15, 2.6), dark, M=M, skip=('bottom',))    # a slab nobody has cut anything in
    r.m.box((-1.25, -0.16, 0), (1.25, 0.15, 0.3), rough, M=M, skip=('bottom',))
    r.solid(M, (-1.25, -0.16, 0), (1.25, 0.15, 2.6))
    for s in (-1, 1):
        cushion(r, r.at(s * 2.5, -2.4, z, 180), 'kitCloth7a3b34', look='elder')
    use(r, 'keeperMat', 'watch', r.at(2.5, -2.4, z, 180), at=(0, 0, 0.12), stand=(0, 0), look=0)


VAULT = Nest('pillFlameVault', 'pillsect', PS.VAULT, ['study'], frame='vaultIron', wall='stone8e877a_1.0_0.5_0', floor='stone')
VAULT.windows = []  # it has none
VAULT.fits = [vault_room]

HOUSES = [HOUSE_A, HOUSE_B, TOWER, DRYING, SICK, TESTING, WEIGHING, VAULT]
