"""The furniture only the sect and the great public halls have (sectrooms.py): seats on the floor, high chairs, refectory
tables, sword stands, physicians' drawers, cauldrons, notice boards, banners and the tablets of the dead.

As in furniture.py, each piece stands with its back to +y and faces -y, its foot at the origin of `M`, and wears only
materials the kits already have.
"""
import math

from mathutils import Vector

import kit
import landmarks as L
import parts as P
from furniture import books, mat, shift, tea_things, wares

BLUE, RED, GREEN, STRAW, SLATE = 'kitCloth3f5873', 'kitCloth7a3b34', 'kitCloth4f6650', 'kitClothc2b28a', 'kitCloth4f6470'


# -- to sit on and at -----------------------------------------------------------------------------------------

def cushion(r, M, cloth=BLUE, look=None, way=()):
    """A round seat on the floor; `look`: who may meditate on it."""
    r.m.lathe([(0, 0), (0.3, 0), (0.34, 0.05), (0.3, 0.11), (0, 0.12)], mat(cloth), n=14, M=M)
    if look:
        r.spot('meditate', M, 0, 0, 0, z=0.11, way=way, look=look)


def chair(r, M, look=None, way=(), grand=False):
    """A high-backed chair of red wood."""
    t, w, h = r.red, 0.34 if grand else 0.28, 1.5 if grand else 1.1
    for sx in (-1, 1):
        r.m.box((sx * w - 0.035, -0.26, 0), (sx * w + 0.035, -0.19, 0.74), t['Z'], M=M, skip=('bottom',))
        r.m.box((sx * w - 0.035, 0.2, 0), (sx * w + 0.035, 0.27, h), t['Z'], M=M, skip=('bottom',))
        r.m.box((sx * w - 0.045, -0.28, 0.7), (sx * w + 0.045, 0.24, 0.76), t['Y'], M=M)
    r.m.box((-w, -0.28, 0.42), (w, 0.24, 0.5), t['X'], M=M)
    r.m.box((-w, 0.215, 0.5), (w, 0.255, h - 0.12), r.dark['X'], M=M)
    r.m.box((-w - 0.08, 0.2, h - 0.14), (w + 0.08, 0.27, h), t['X'], M=M)
    if grand:
        r.m.box((-w + 0.05, -0.25, 0.5), (w - 0.05, 0.2, 0.55), mat('kitClotha8864a'), M=M)
        P.ball(r.m, M @ Vector((0, 0.235, h + 0.08)), 0.09, mat('kitGilt'), n=8, rings=5)
    r.solid(M, (-w - 0.04, -0.24, 0), (w + 0.04, 0.27, h))
    if look:
        r.spot('sit', M, 0, -0.1, 0, way=way, look=look)


def bench(r, M, w):
    r.m.box((-w / 2, -0.15, 0.4), (w / 2, 0.15, 0.46), r.brown['X'], M=M)
    for sx in (-1, 1):
        x = sx * (w / 2 - 0.15)
        r.m.box((x - 0.04, -0.12, 0), (x + 0.04, 0.12, 0.4), r.brown['Z'], M=M, skip=('bottom', 'top'))
    r.solid(M, (-w / 2, -0.15, 0), (w / 2, 0.15, 0.46))


def long_table(r, M, w, look, way):
    """A refectory table and its two benches; somebody at every other place."""
    n = max(2, round(w / 1.6))
    r.m.box((-w / 2, -0.36, 0.7), (w / 2, 0.36, 0.76), r.brown['X'], M=M)
    for k in range(n + 1):
        x = -w / 2 + 0.15 + (w - 0.3) * k / n
        r.m.box((x - 0.04, -0.28, 0), (x + 0.04, 0.28, 0.7), r.brown['Z'], M=M, skip=('bottom', 'top'))
    r.solid(M, (-w / 2, -0.36, 0), (w / 2, 0.36, 0.76))
    seats = int((w - 0.4) / 0.8)
    for s in (-1, 1):
        bench(r, shift(M, 0, s * 0.68), w - 0.2)
        for k in range(seats):
            x = -w / 2 + 0.6 + k * (w - 1.2) / max(1, seats - 1)
            r.m.lathe([(0, 0), (0.045, 0), (0.085, 0.06), (0.075, 0.06), (0.03, 0.02), (0, 0.02)], mat('flatd8cdb2'), n=9, M=shift(M, x, s * 0.2, 0.76))
            if (k + (s > 0)) % 2 == 0:
                r.spot('sit', M, x, s * 0.6, 180 if s < 0 else 0, way=way, look=look)
    tea_things(r, M, cups=0)


def dais(r, M, w, d, h=0.18):
    """A low platform."""
    r.m.box((-w / 2, -d / 2, 0), (w / 2, d / 2, h), mat('planked7d6145_0.34'), M=M, skip=('bottom',))
    r.m.box((-w / 2 - 0.05, -d / 2 - 0.05, h - 0.05), (w / 2 + 0.05, d / 2 + 0.05, h + 0.005), r.dark['X'], M=M)
    r.solid(M, (-w / 2 - 0.05, -d / 2 - 0.05, 0), (w / 2 + 0.05, d / 2 + 0.05, h))


# -- what holds a great room up, and hangs in it ----------------------------------------------------------------

def pillar(r, M, h, radius=0.2):
    r.m.lathe([(0, 0), (radius * 1.5, 0), (radius * 1.4, 0.16), (radius * 1.05, 0.2)], mat('flata9a69c'), n=12, M=M, sharp_rings=True)
    r.m.lathe([(radius, 0.18), (radius * 0.95, h)], r.red['Z'], n=12, M=M, hint=lambda c, o=M.translation: Vector((c.x - o.x, c.y - o.y, 0)))
    r.m.box((-radius * 1.5, -radius * 1.5, h - 0.3), (radius * 1.5, radius * 1.5, h), r.dark['X'], M=M)
    r.solid(M, (-radius * 1.2, -radius * 1.2, 0), (radius * 1.2, radius * 1.2, 2.5))


def banner(r, M, w=0.7, h=2.0, cloth=BLUE):
    """Hung flat before a wall or a pillar, its top at the origin."""
    r.m.box((-w / 2, -0.02, -h), (w / 2, 0.0, 0), mat(cloth), M=M)
    r.m.box((-w / 2 - 0.08, -0.04, -0.02), (w / 2 + 0.08, 0.02, 0.05), r.dark['X'], M=M)
    r.m.box((-w / 2, -0.026, -h), (w / 2, -0.018, -h + 0.14), mat('kitClotha8864a'), M=M)


def censer(r, M, s=1.0):
    L._censer(r.m, tuple(M.translation), s)
    r.solid(M, (-0.4 * s, -0.4 * s, 0), (0.4 * s, 0.4 * s, 0.95 * s))


# -- what a hall is for -------------------------------------------------------------------------------------------

def counter(r, M, w, goods=None):
    r.m.box((-w / 2, -0.3, 0), (w / 2, 0.3, 0.94), mat('planked7d6145_0.34'), M=M, skip=('bottom',))
    r.m.box((-w / 2 - 0.06, -0.36, 0.94), (w / 2 + 0.06, 0.36, 1.0), r.red['X'], M=M)
    r.solid(M, (-w / 2, -0.33, 0), (w / 2, 0.33, 1.0))
    if goods:
        wares(r, M, -w / 2 + 0.2, -w / 2 + 1.7, 0.05, 1.0, goods, room=0.4)


def stacks(r, M, w, h=2.2):
    """Shelves of books back to back."""
    books(r, shift(M, 0, -0.18), w=w, h=h)
    books(r, shift(M, 0, 0.18) @ kit.rot_z(180), w=w, h=h)


def sword_rack(r, M, w=1.6, n=5):
    """Jians lying one over another in a stand against a wall, in their scabbards, the hilts all one way. The posts stand where the
    scabbards reach over both, however wide the place on the wall is."""
    p = min(w * 0.36, 0.4)
    for sx in (-1, 1):
        x = sx * p
        r.m.box((x - 0.04, -0.14, 0), (x + 0.04, 0.12, 1.7), r.dark['Z'], M=M, skip=('bottom',))
        r.m.box((x - 0.06, -0.24, 0), (x + 0.06, 0.16, 0.08), r.dark['Y'], M=M)
    for k in range(n):
        z = 0.42 + k * 0.26
        for sx in (-1, 1):
            r.m.box((sx * p - 0.03, -0.24, z - 0.05), (sx * p + 0.03, -0.12, z - 0.02), r.dark['Y'], M=M)
        r.m.box((-0.5, -0.215, z - 0.022), (0.5, -0.185, z + 0.022), mat(('flat3f4a52', 'flat7a3b34', 'flat3d3a36')[k % 3]), M=M)
        r.m.box((-0.54, -0.23, z - 0.05), (-0.5, -0.17, z + 0.05), mat('kitBronze'), M=M)
        r.m.box((-0.74, -0.212, z - 0.018), (-0.54, -0.188, z + 0.018), r.red['X'], M=M)
        r.m.box((0.45, -0.219, z - 0.026), (0.51, -0.181, z + 0.026), mat('kitBronze'), M=M)
    r.solid(M, (-w / 2, -0.24, 0), (w / 2, 0.14, 1.7))


def drawers(r, M, w=1.5, h=1.9):
    """A physician's chest: rows of small drawers, a ring on each."""
    r.m.box((-w / 2, -0.22, 0), (w / 2, 0.22, h), r.brown['X'], M=M, skip=('bottom',))
    r.m.box((-w / 2 - 0.04, -0.25, h), (w / 2 + 0.04, 0.24, h + 0.06), r.dark['X'], M=M)
    nx, nz = round(w / 0.25), 7
    for i in range(nx + 1):
        x = -w / 2 + w * i / nx
        r.m.box((x - 0.012, -0.235, 0.1), (x + 0.012, -0.21, h), r.dark['Z'], M=M)
    for k in range(nz + 1):
        z = 0.1 + (h - 0.12) * k / nz
        r.m.box((-w / 2, -0.236, z - 0.012), (w / 2, -0.21, z + 0.012), r.dark['X'], M=M)
        for i in range(nx if k < nz else 0):
            x = -w / 2 + w * (i + 0.5) / nx
            r.m.box((x - 0.02, -0.245, z + 0.1), (x + 0.02, -0.215, z + 0.13), mat('kitBronze'), M=M)
    r.solid(M, (-w / 2, -0.24, 0), (w / 2, 0.22, h))


def cauldron(r, M, s=1.0):
    """A pill furnace small enough for a room: three feet, a round belly, a lid with a knob, and the fire under it."""
    bronze = mat('kitBronze')
    for k in range(3):
        a = math.radians(90 + 120 * k)
        P.pole(r.m, M @ Vector((0.34 * s * math.cos(a), 0.34 * s * math.sin(a), 0)), M @ Vector((0.28 * s * math.cos(a), 0.28 * s * math.sin(a), 0.42 * s)), 0.06 * s, bronze)
    r.m.lathe([(0, 0.34 * s), (0.3 * s, 0.38 * s), (0.45 * s, 0.6 * s), (0.45 * s, 0.82 * s), (0.36 * s, 0.98 * s), (0.42 * s, 1.02 * s), (0.4 * s, 1.06 * s),
               (0.2 * s, 1.2 * s), (0, 1.24 * s)], bronze, n=16, M=M)
    P.ball(r.m, M @ Vector((0, 0, 1.3 * s)), 0.07 * s, mat('kitGilt'), n=8, rings=5)
    r.m.lathe([(0, 0.02), (0.24 * s, 0.02), (0.12 * s, 0.2 * s), (0, 0.3 * s)], mat('lanternPaperffa040'), n=9, M=M)
    r.solid(M, (-0.45 * s, -0.45 * s, 0), (0.45 * s, 0.45 * s, 1.1 * s))
    p = M @ Vector((0, -0.5 * s, 0.5 * s))
    r.light(p.x, p.y, p.z, 3.5)


def notices(r, M, w=2.6):
    """The board the errands are pinned to."""
    for sx in (-1, 1):
        r.m.box((sx * w / 2 - 0.05, -0.06, 0), (sx * w / 2 + 0.05, 0.06, 2.3), r.red['Z'], M=M, skip=('bottom',))
    r.m.box((-w / 2, -0.03, 0.75), (w / 2, 0.03, 2.05), mat('planked7d6145_0.34'), M=M)
    r.m.box((-w / 2 - 0.16, -0.14, 2.25), (w / 2 + 0.16, 0.14, 2.35), r.dark['X'], M=M)
    n = int(w / 0.36)
    for i in range(n):
        for k in range(3):
            if r.rnd.random() < 0.22:  # an errand already taken
                continue
            x, z = -w / 2 + w * (i + 0.5) / n + r.rnd.uniform(-0.04, 0.04), 0.86 + k * 0.39 + r.rnd.uniform(-0.03, 0.03)
            r.m.box((x - 0.12, -0.042, z), (x + 0.12, -0.03, z + 0.31), mat(('flate6dcc6', 'flatd8cdb2', 'flatc4b899')[(i + k) % 3]), M=M)
            r.m.box((x - 0.015, -0.05, z + 0.27), (x + 0.015, -0.04, z + 0.3), mat('flat7a3b34'), M=M)
    r.solid(M, (-w / 2, -0.08, 0), (w / 2, 0.08, 2.3))


def talisman_line(r, a, b, y, z):
    """Yellow paper drying on a line, a red stroke on each."""
    a, b = min(a, b), max(a, b)
    P.pole(r.m, (a, y, z), (b, y, z), 0.012, r.dark['X'], n=5)
    for k in range(int((b - a - 0.2) / 0.32)):
        x = a + 0.2 + k * 0.32
        r.m.box((x - 0.06, y - 0.004, z - 0.36), (x + 0.06, y + 0.004, z), mat('kitClotha8864a'))
        r.m.box((x - 0.02, y - 0.008, z - 0.3), (x + 0.02, y + 0.008, z - 0.07), mat('flat7a3b34'))


def tablet_wall(r, M, w, rows=3):
    """The names of those who went before: tablets on a stepped altar, candles before them."""
    for k in range(rows):
        y, z = 0.1 + k * 0.3, 0.85 + k * 0.28
        r.m.box((-w / 2, y - 0.16, z - 0.06), (w / 2, y + 0.16, z), r.red['X'], M=M)
        r.m.box((-w / 2, y - 0.1, 0), (w / 2, y - 0.06, z - 0.06), r.dark['X'], M=M, skip=('bottom',))
        n = int((w - 0.3) / 0.34)
        for i in range(n):
            x = -w / 2 + w * (i + 0.5) / n
            r.m.box((x - 0.07, y, z), (x + 0.07, y + 0.04, z + 0.3), r.dark['Z'], M=M, skip=('bottom',))
            r.m.box((x - 0.04, y - 0.006, z + 0.05), (x + 0.04, y, z + 0.26), mat('kitGilt'), M=M)
            if k == 0 and i % 3 == 1:
                r.m.lathe([(0, 0), (0.022, 0), (0.02, 0.14), (0, 0.14)], mat('candle'), n=7, M=shift(M, x + w / n / 2, y - 0.08, z))
    r.solid(M, (-w / 2, -0.06, 0), (w / 2, 0.1 + rows * 0.3, 1.5))


def map_table(r, M, w=4.0, d=2.0):
    """The country in little: hills and rivers on a sheet of paper."""
    r.m.box((-w / 2, -d / 2, 0.7), (w / 2, d / 2, 0.76), r.dark['X'], M=M)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * (w / 2 - 0.12), sy * (d / 2 - 0.12)
            r.m.box((x - 0.07, y - 0.07, 0), (x + 0.07, y + 0.07, 0.7), r.dark['Z'], M=M, skip=('bottom', 'top'))
    r.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, 0.76))
    r.m.box((-w / 2 + 0.3, -d / 2 + 0.2, 0.76), (w / 2 - 0.3, d / 2 - 0.2, 0.772), mat('flate6dcc6'), M=M)
    for i in range(14):
        x, y, s = r.rnd.uniform(-w / 2 + 0.5, w / 2 - 0.5), r.rnd.uniform(-d / 2 + 0.4, d / 2 - 0.4), r.rnd.uniform(0.6, 1.3)
        r.m.lathe([(0.16 * s, 0), (0.07 * s, 0.1 * s), (0, 0.17 * s)], mat(('flat5f7a3f', 'flat7b786f', 'flat6b7a4a')[i % 3]), n=7, M=shift(M, x, y, 0.772))
    s = (w / 2 - 0.3) / 1.7  # the river keeps to its paper on a table of any length
    for k in range(6):
        r.m.box((s * (-1.6 + k * 0.5), -0.06 + 0.08 * math.sin(k * 1.7), 0.772), (s * (-1.08 + k * 0.5), 0.02 + 0.08 * math.sin(k * 1.7), 0.778), mat('flat6f7f86'), M=M)
