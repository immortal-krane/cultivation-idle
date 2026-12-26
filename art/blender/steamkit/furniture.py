"""The furniture of the Steam world's rooms (rooms.py), built by code from the kits' own materials.

Each piece stands with its back to +y and faces -y, its foot at the origin of the matrix `M` it is given. It adds
itself to the room's model, the boxes that stop a walker to `r.cols`, and the places somebody may sit, stand or
sleep to `r.spots`.
"""
import math
import random

import bpy
from mathutils import Matrix, Vector

import jars
import kit
import parts as P


def mat(name):
    """One of the kits' materials by name. Any other is refused: the shared sheet has no squares to spare."""
    m = bpy.data.materials.get(name)
    if m is None:
        raise RuntimeError(f'furniture.py: {name} is not a material of the kits')
    return m


def wood(hexcol):
    return {a: mat('timber' + hexcol.lstrip('#') + a) for a in 'XYZ'}


def shift(M, x=0.0, y=0.0, z=0.0):
    return M @ Matrix.Translation((x, y, z))


class Room:
    def __init__(self, name, seed):
        self.m, self.rnd = kit.Model(name), random.Random(seed)
        self.cols, self.spots, self.lights = [], [], []
        self.dark, self.brown, self.red = wood(P.WOOD_DARK), wood(P.WOOD), wood(P.RED)

    def at(self, x, y, z, face=0):
        return Matrix.Translation((x, y, z)) @ kit.rot_z(face)

    def solid(self, M, lo, hi):
        """A box that stops you, given in a piece of furniture's own frame."""
        pts = [M @ Vector((x, y, z)) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]
        self.cols.append([round(f(p[i] for p in pts), 3) for f in (min, max) for i in range(3)])

    def spot(self, act, M, x, y, face=0, z=0.0, way=(), look=''):
        p = M @ Vector((x, y, z))
        d = M.to_3x3() @ (kit.rot_z(face).to_3x3() @ Vector((0, -1, 0)))
        self.spots.append({'act': act, 'look': look, 'x': round(p.x, 3), 'y': round(p.y, 3), 'z': round(p.z, 3),
                           'face': round(math.degrees(math.atan2(d.x, -d.y)), 1), 'way': [round(v, 3) for q in way for v in q]})

    def light(self, x, y, z, reach):
        self.lights.append({'x': round(x, 3), 'y': round(y, 3), 'z': round(z, 3), 'reach': reach})


# -- to sit and eat at ---------------------------------------------------------------------------------------

def stool(r, M, t):
    r.m.lathe([(0, 0.44), (0.19, 0.44), (0.2, 0.5), (0, 0.5)], t['X'], n=10, M=M, sharp_rings=True)
    for a in range(4):
        c, s = math.cos(a * math.pi / 2 + 0.785), math.sin(a * math.pi / 2 + 0.785)
        r.m.box((c * 0.12 - 0.025, s * 0.12 - 0.025, 0), (c * 0.12 + 0.025, s * 0.12 + 0.025, 0.45), t['Z'], M=M, skip=('bottom', 'top'))
    r.solid(M, (-0.17, -0.17, 0), (0.17, 0.17, 0.5))


def table(r, M, w=1.1, d=1.1, h=0.76, seats=4, woods=None, sitters=(), only=None):
    """A table with up to four stools round it: front, back, left, right (or just those in `only`). `sitters` are the
    seats somebody may take, each with the way to it."""
    t, m = woods or r.brown, r.m
    m.box((-w / 2, -d / 2, h - 0.06), (w / 2, d / 2, h), t['X'], M=M)
    m.box((-w / 2 + 0.06, -d / 2 + 0.06, h - 0.16), (w / 2 - 0.06, d / 2 - 0.06, h - 0.06), t['X'], M=M)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * (w / 2 - 0.08), sy * (d / 2 - 0.08)
            m.box((x - 0.04, y - 0.04, 0), (x + 0.04, y + 0.04, h - 0.06), t['Z'], M=M, skip=('bottom',))
    r.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h))
    ring = [(0, -d / 2 - 0.42, 180), (0, d / 2 + 0.42, 0), (-w / 2 - 0.42, 0, 90), (w / 2 + 0.42, 0, -90)]
    for i, (x, y, f) in enumerate(ring[:seats]):
        if only is not None and i not in only:
            continue
        stool(r, shift(M, x, y), t)
        for k, way in sitters:
            if k == i:
                fwd = kit.rot_z(f).to_3x3() @ Vector((0, -1, 0))
                r.spot('sit', M, x + fwd.x * 0.1, y + fwd.y * 0.1, f, way=way)


def tea_things(r, M, h=0.76, cups=3):
    r.m.lathe([(0, 0), (0.07, 0), (0.1, 0.06), (0.08, 0.13), (0.03, 0.15), (0.02, 0.18), (0, 0.18)], mat('jar3f4a52'), n=10, M=shift(M, z=h))
    for k in range(cups):
        a = k * 2.1 + 0.5
        r.m.lathe([(0, 0), (0.03, 0), (0.045, 0.05), (0.038, 0.05), (0.02, 0.015), (0, 0.015)], mat('flatd8cdb2'), n=8,
                  M=shift(M, 0.28 * math.cos(a), 0.28 * math.sin(a), h))


# -- to sleep in, and to keep things in ------------------------------------------------------------------------

def bed(r, M, w=1.3, cloth='kitCloth5f6e7a', canopy=False, way=(), both=False, closer=(0.0, 0.0)):
    """A timber bed 2.05 m long, its head to the wall (+y), a quilt over it. `both`: it sleeps two; `closer`: metres the left and the
    right one lie nearer the middle. Whoever lies by a wall is reached over the other, and in a house set wider that is further."""
    t, m, y0, y1 = r.dark, r.m, -1.025, 1.025
    for sx in (-1, 1):
        x = sx * (w / 2 - 0.05)
        for y in (y0 + 0.05, y1 - 0.05):
            m.box((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, 2.05 if canopy else (0.95 if y > 0 else 0.6)), t['Z'], M=M, skip=('bottom',))
        m.box((sx * w / 2 - 0.04, y0, 0.28), (sx * w / 2 + 0.04, y1, 0.46), t['Y'], M=M)
    m.box((-w / 2, y1 - 0.07, 0.3), (w / 2, y1 - 0.03, 0.9), t['X'], M=M)
    m.box((-w / 2, y0 + 0.02, 0.28), (w / 2, y0 + 0.07, 0.5), t['X'], M=M)
    m.box((-w / 2 + 0.04, y0 + 0.07, 0.34), (w / 2 - 0.04, y1 - 0.07, 0.5), mat('kitClothd8cdb2'), M=M)
    q, n = mat(cloth), 5
    for k in range(n):  # the quilt, a low swell, its edges over the sides
        a, b = y0 + 0.1 + k * 1.35 / n, y0 + 0.1 + (k + 1) * 1.35 / n
        m.box((-w / 2 - 0.05, a, 0.4), (w / 2 + 0.05, b, 0.6 + 0.035 * math.sin((k + 0.6) * 1.3)), q, M=M, skip=('bottom',))
    m.box((-w / 2 - 0.055, y0 + 1.36, 0.42), (w / 2 + 0.055, y0 + 1.52, 0.625), mat('kitClothc2b28a'), M=M)  # turned back
    for sx in ((-1, 1) if w > 1.15 else (0,)):
        m.box((sx * w / 4 - 0.22, y1 - 0.42, 0.5), (sx * w / 4 + 0.22, y1 - 0.14, 0.6), mat('kitClothc2b28a'), M=M)
    if canopy:
        m.box((-w / 2 - 0.03, y0, 2.0), (w / 2 + 0.03, y1, 2.08), t['Y'], M=M)
        for sx in (-1, 1):
            m.box((sx * w / 2 - 0.02, y1 - 0.5, 0.55), (sx * w / 2 + 0.02, y1 - 0.06, 2.0), q, M=M)
    r.solid(M, (-w / 2, y0, 0), (w / 2, y1, 0.6))
    for sx in ((-1, 1) if both else (0,)):
        r.spot('sleep', M, sx * (w / 4 - closer[sx > 0]), y1 - 0.2, 0, z=0.5, way=way)


def chest(r, M, w=0.9, d=0.48, h=0.5, woods=None):
    t = woods or r.red
    r.m.box((-w / 2, -d / 2, 0.05), (w / 2, d / 2, h - 0.1), t['X'], M=M)
    r.m.box((-w / 2 - 0.02, -d / 2 - 0.02, h - 0.1), (w / 2 + 0.02, d / 2 + 0.02, h), t['X'], M=M)
    for sx in (-1, 1):
        r.m.box((sx * w * 0.4 - 0.04, -d / 2 - 0.028, 0.0), (sx * w * 0.4 + 0.04, d / 2 + 0.012, h + 0.008), r.dark['Z'], M=M)
    r.m.box((-0.06, -d / 2 - 0.035, h - 0.2), (0.06, -d / 2, h - 0.04), mat('kitBronze'), M=M)
    r.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h))


def cabinet(r, M, w=1.1, d=0.5, h=1.8):
    """A wardrobe with two doors and bronze pulls."""
    t = r.red
    r.m.box((-w / 2, -d / 2, 0.1), (w / 2, d / 2, h), t['Z'], M=M)
    r.m.box((-w / 2 - 0.05, -d / 2 - 0.05, h), (w / 2 + 0.05, d / 2 + 0.02, h + 0.07), r.dark['X'], M=M)
    for sx in (-1, 1):
        r.m.box((sx * w / 2 - 0.04, -d / 2 - 0.02, 0), (sx * w / 2 + 0.04, d / 2, h), r.dark['Z'], M=M)
        r.m.box((sx * 0.07 - 0.015, -d / 2 - 0.04, 0.95), (sx * 0.07 + 0.015, -d / 2, 1.12), mat('kitBronze'), M=M)
    for z in (0.1, 0.62, h - 0.08):
        r.m.box((-w / 2, -d / 2 - 0.022, z), (w / 2, -d / 2, z + 0.06), r.dark['X'], M=M)
    r.m.box((-0.012, -d / 2 - 0.01, 0.12), (0.012, -d / 2 + 0.01, h), r.dark['Z'], M=M)
    r.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h))


# -- a trade's goods -------------------------------------------------------------------------------------------

JARS = (('#5a2f24', '#a83a2a'), ('#3f4a52', '#c9bfa4'), ('#7a6a4a', '#5a2f24'), ('#8a3a2a', '#c2b28a'), ('#52604e', '#a83a2a'))
BOLTS = ('kitCloth7a3b34', 'kitCloth3f5873', 'kitCloth5d6b4a', 'kitClotha8864a', 'kitCloth7a4f5a', 'kitClothd8cdb2', 'kitCloth4f6470')
HERBS = ('flat6b7a4a', 'flat8a7a4a', 'flat5a6b42', 'flat7f8f4a')


def wares(r, M, x0, x1, y, z, trade, room=0.5):
    """A row of goods along a shelf, none taller than `room`."""
    x, rnd, m, k_ = x0 + 0.2, r.rnd, r.m, -1  # k_: which place on the shelf this is
    while x < x1 - 0.16:
        k_ += 1
        kind = trade if trade != 'mixed' else rnd.choice(('pottery', 'cloth', 'herbs', 'basket', 'box'))
        if kind == 'pottery':
            body, lid = rnd.choice(JARS)
            jars.jar(m, M @ Vector((x, y, z)), min(room / 0.78, 0.36 + 0.28 * rnd.random()), body, lid, shape=k_ * 2 + int(z * 7), turned=math.degrees(math.atan2(M[1][0], M[0][0])))
            x += 0.38
        elif kind == 'tea':  # its order is by the shelf, no lot is drawn
            x += jars.tea(m, M, x, y, z, room, k_ + int(z * 9) + round(M[0][3] * 2))
            continue
        elif kind == 'cloth':
            for k in range(min(rnd.randint(2, 4), max(1, int(room / 0.1)))):
                m.box((x - 0.2, y - 0.17, z + k * 0.09), (x + 0.2, y + 0.17, z + (k + 1) * 0.09 - 0.008), mat(rnd.choice(BOLTS)), M=M)
            x += 0.46
        elif kind == 'herbs':
            if rnd.random() < 0.5:
                P.basket(m, M @ Vector((x, y, z)), r=0.18, h=0.15, hexcol='#a6824a')
                m.box((x - 0.12, y - 0.12, z + 0.08), (x + 0.12, y + 0.12, z + 0.18), mat(rnd.choice(HERBS)), M=M)
            else:
                for k in range(3):
                    m.box((x - 0.17 + k * 0.12, y - 0.14, z), (x - 0.08 + k * 0.12, y + 0.14, z + 0.07), mat(rnd.choice(HERBS)), M=M)
            x += 0.42
        elif kind == 'basket':
            P.basket(m, M @ Vector((x, y, z)), r=0.19, h=min(room * 0.8, 0.24))
            x += 0.44
        else:
            w = 0.16 + 0.08 * rnd.random()
            m.box((x - w, y - 0.14, z), (x + w, y + 0.14, z + min(room * 0.8, 0.14 + 0.12 * rnd.random())), r.dark['X'], M=M)
            x += 0.48
        if rnd.random() < 0.18:
            x += 0.25  # something sold


def rack(r, M, w, trade, h=1.95, levels=4, d=0.42):
    """Open shelves against a wall, stocked."""
    t = r.brown
    for sx in (-1, 1):
        for y in (-d / 2 + 0.03, d / 2 - 0.03):
            r.m.box((sx * (w / 2 - 0.03) - 0.03, y - 0.03, 0), (sx * (w / 2 - 0.03) + 0.03, y + 0.03, h), t['Z'], M=M, skip=('bottom',))
    step = (h - 0.12) / levels
    for k in range(levels):
        z = 0.12 + k * step
        r.m.box((-w / 2, -d / 2, z - 0.04), (w / 2, d / 2, z), t['X'], M=M)
        wares(r, M, -w / 2, w / 2, 0, z, trade, room=step - 0.08)
    r.m.box((-w / 2, -d / 2, h - 0.04), (w / 2, d / 2, h), t['X'], M=M)
    r.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h))


def display(r, M, w, d, trade, h=0.74):
    """A low counter in the middle of a shop, goods on it."""
    r.m.box((-w / 2, -d / 2, h - 0.05), (w / 2, d / 2, h), r.brown['X'], M=M)
    r.m.box((-w / 2 + 0.05, -d / 2 + 0.05, 0), (w / 2 - 0.05, d / 2 - 0.05, h - 0.05), mat('plankedb98a52_0.12'), M=M, skip=('bottom',))
    wares(r, M, -w / 2, w / 2, 0, h, trade, room=0.4)
    r.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h))


def stores(r, M, w=1.4):
    """Sacks, a crate and a barrel along a wall."""
    x, k = -w / 2 + 0.25, 0
    while x < w / 2 - 0.1:
        N = shift(M, x)
        if k % 3 == 0:
            P.sack(r.m, mat('flatc9b48a'), w=0.44, h=0.6, M=N)
        elif k % 3 == 1:
            P.crate(r.m, (-0.24, -0.22, 0), (0.24, 0.22, 0.42), mat('plankedb98a52_0.12'), mat('flat6f4827'), M=N)
        else:
            P.barrel(r.m, mat('planked96673a_0.14'), mat('flat3d3a36'), r=0.25, h=0.66, M=N)
        x += 0.54
        k += 1
    r.solid(M, (-w / 2, -0.25, 0), (w / 2, 0.25, 0.6))


# -- the kitchen ---------------------------------------------------------------------------------------------

def stove(r, M, w=1.5, way=(), logs=1):
    """A brick range with two pans, its fire mouth in front, firewood beside it (`logs`: on which side)."""
    m, brick = r.m, mat('stone8a6a58_0.5_0.2_0')
    m.box((-w / 2, -0.4, 0), (w / 2, 0.4, 0.78), brick, M=M, skip=('bottom',))
    m.box((-w / 2 - 0.03, -0.43, 0.78), (w / 2 + 0.03, 0.42, 0.84), mat('flat7b786f'), M=M)
    m.box((-w / 4 - 0.16, -0.41, 0.12), (-w / 4 + 0.16, -0.35, 0.44), mat('slitDark'), M=M)
    for x in (-w / 4, w / 4):
        m.lathe([(0, 0.845), (0.1, 0.845), (0.27, 0.93), (0.29, 0.93), (0.29, 0.9), (0.12, 0.84)], mat('flat3d3a36'), n=14, M=shift(M, x))
    m.lathe([(0, 0.93), (0.25, 0.93), (0.12, 1.02), (0, 1.04)], mat('plankedb98a52_0.12'), n=14, M=shift(M, w / 4))
    m.box((-w / 2, 0.3, 0.84), (w / 2, 0.4, 1.15), brick, M=M)
    for k in range(7):
        x, z = w / 2 + 0.14 + 0.11 * (k % 4) + (0.05 if k > 3 else 0), 0.06 + 0.1 * (k // 4)
        P.pole(m, M @ Vector((logs * x, -0.3, z)), M @ Vector((logs * x, 0.25, z)), 0.05, r.dark['Y'], n=6)
    r.solid(M, (-w / 2, -0.43, 0), (w / 2, 0.42, 0.9))
    r.solid(M, (min(logs * w / 2, logs * (w / 2 + 0.55)), -0.32, 0), (max(logs * w / 2, logs * (w / 2 + 0.55)), 0.28, 0.25))
    r.spot('stand', M, -w / 4, -0.82, 180, way=way)


def vat(r, M, s=1.0):
    r.m.lathe([(0, 0), (0.26 * s, 0), (0.36 * s, 0.3 * s), (0.34 * s, 0.62 * s), (0.3 * s, 0.62 * s), (0.3 * s, 0.52 * s), (0, 0.52 * s)],
              mat('vat4a4740'), n=14, M=M, sharp_rings=(1, 3))
    r.m.lathe([(0, 0.53 * s), (0.3 * s, 0.53 * s)], mat('vatWater'), n=14, M=M, hint=(0, 0, 1))
    r.solid(M, (-0.3 * s, -0.3 * s, 0), (0.3 * s, 0.3 * s, 0.62 * s))


# -- a household's own -----------------------------------------------------------------------------------------

def altar(r, M):
    """A household altar: a long narrow table, a name tablet, a censer and two candles."""
    t = r.red
    r.m.box((-0.75, -0.2, 0.88), (0.75, 0.2, 0.94), t['X'], M=M)
    for sx in (-1, 1):
        for sy in (-1, 1):
            r.m.box((sx * 0.66 - 0.035, sy * 0.14 - 0.035, 0), (sx * 0.66 + 0.035, sy * 0.14 + 0.035, 0.88), t['Z'], M=M, skip=('bottom',))
        r.m.box((sx * 0.75 - 0.03, -0.2, 0.94), (sx * 0.75 + 0.03, 0.2, 1.0), t['Y'], M=M)
        r.m.lathe([(0, 0.94), (0.05, 0.94), (0.02, 0.98), (0.02, 1.06), (0.04, 1.08), (0, 1.08)], mat('kitBronze'), n=8, M=shift(M, sx * 0.42))
        r.m.lathe([(0, 1.08), (0.022, 1.08), (0.02, 1.24), (0, 1.24)], mat('candle'), n=7, M=shift(M, sx * 0.42))
    r.m.box((-0.62, -0.16, 0.74), (0.62, -0.13, 0.88), t['X'], M=M)
    r.m.box((-0.11, 0.05, 0.94), (0.11, 0.12, 0.98), r.dark['X'], M=M)
    r.m.box((-0.08, 0.07, 0.98), (0.08, 0.1, 1.32), r.dark['Z'], M=M)
    r.m.lathe([(0, 0.94), (0.06, 0.94), (0.09, 1.0), (0.075, 1.05), (0.06, 1.02), (0, 1.02)], mat('kitBronze'), n=10, M=shift(M, 0, -0.08))
    r.solid(M, (-0.75, -0.2, 0), (0.75, 0.2, 1.0))


def desk(r, M, way=()):
    """A writing desk: paper, an inkstone, brushes in a pot and rolled scrolls; a stool behind it."""
    table(r, M, w=1.35, d=0.62, seats=0, woods=r.dark)
    z = 0.76
    r.m.box((-0.3, -0.16, z), (0.2, 0.16, z + 0.008), mat('flate6dcc6'), M=M)
    r.m.box((0.3, -0.12, z), (0.46, 0.0, z + 0.03), mat('flat3d3a36'), M=M)
    r.m.lathe([(0, z), (0.05, z), (0.055, z + 0.12), (0.045, z + 0.12), (0.045, z + 0.02), (0, z + 0.02)], mat('jar3f5563'), n=9, M=shift(M, 0.5, 0.16))
    for k in range(3):
        a = k * 2.1
        P.pole(r.m, M @ Vector((0.5, 0.16, z + 0.03)), M @ Vector((0.5 + 0.05 * math.cos(a), 0.16 + 0.05 * math.sin(a), z + 0.27)), 0.008, r.brown['Z'], n=5)
    for k in range(4):
        x, zz = -0.6 + 0.07 * (k % 3), z + 0.035 + 0.06 * (k // 3)
        P.pole(r.m, M @ Vector((x, -0.18, zz)), M @ Vector((x, 0.2, zz)), 0.032, mat('scroll'), n=7)
    stool(r, shift(M, 0, 0.62), r.dark)
    r.spot('sit', M, 0, 0.52, 0, way=way)


def books(r, M, w=1.1, h=1.9):
    """Shelves of folded books and scrolls."""
    t = r.dark
    for sx in (-1, 1):
        r.m.box((sx * w / 2 - 0.03, -0.17, 0), (sx * w / 2 + 0.03, 0.17, h), t['Z'], M=M, skip=('bottom',))
    for k in range(5):
        z = 0.1 + k * (h - 0.14) / 4
        r.m.box((-w / 2, -0.17, z - 0.035), (w / 2, 0.17, z), t['X'], M=M)
        x = -w / 2 + 0.08
        while k < 4 and x < w / 2 - 0.2:
            if r.rnd.random() < 0.65:
                b, n = r.rnd.choice(('flat3f5563', 'flat7a3b34', 'flatb7a57c', 'flat4f5d6a')), r.rnd.randint(2, 5)
                r.m.box((x, -0.12, z), (x + 0.17, 0.12, z + n * 0.045), mat(b), M=M)
                x += 0.21
            else:
                for j in range(3):
                    xx, zz = x + 0.04 + 0.07 * (j % 2), z + 0.035 + 0.06 * (j // 2)
                    P.pole(r.m, M @ Vector((xx, -0.13, zz)), M @ Vector((xx, 0.13, zz)), 0.032, mat('scroll'), n=6)
                x += 0.2
    r.solid(M, (-w / 2, -0.17, 0), (w / 2, 0.17, h))


def loom(r, M, way=()):
    """A floor loom with half a cloth on it, and its stool in front."""
    t, m = r.brown, r.m
    for sx in (-1, 1):
        x = sx * 0.55
        for y, h in ((-0.6, 0.85), (0.6, 1.5)):
            m.box((x - 0.04, y - 0.04, 0), (x + 0.04, y + 0.04, h), t['Z'], M=M, skip=('bottom',))
        m.box((x - 0.035, -0.64, 0.6), (x + 0.035, 0.64, 0.7), t['Y'], M=M)
    for y, z in ((-0.6, 0.78), (0.6, 0.78), (0.6, 1.42), (0.1, 1.2)):
        P.pole(m, M @ Vector((-0.6, y, z)), M @ Vector((0.6, y, z)), 0.045, t['X'], n=8)
    m.box((-0.45, -0.6, 0.8), (0.45, 0.1, 0.815), mat('kitCloth3f5873'), M=M)
    m.box((-0.45, 0.1, 0.803), (0.45, 0.6, 0.812), mat('kitClothd8cdb2'), M=M)
    m.box((-0.5, 0.07, 0.7), (0.5, 0.13, 1.2), r.dark['X'], M=M)
    stool(r, shift(M, 0, -1.0), t)
    r.solid(M, (-0.6, -0.65, 0), (0.6, 0.65, 1.2))
    r.spot('sit', M, 0, -0.9, 180, way=way)


def screen(r, M, w=1.5, h=1.7):
    """A folding screen of three leaves, plain cloth in a dark frame."""
    for k in range(3):
        N = shift(M, (k - 1) * w / 3, 0.06 * (k % 2)) @ kit.rot_z(14 if k % 2 else -14)
        a = w / 6
        for x in (-a, a):
            r.m.box((x - 0.02, -0.02, 0), (x + 0.02, 0.02, h), r.dark['Z'], M=N)
        for z in (0.12, 0.55, h - 0.04):
            r.m.box((-a, -0.018, z), (a, 0.018, z + 0.04), r.dark['X'], M=N)
        r.m.box((-a, -0.006, 0.15), (a, 0.006, h - 0.03), mat('kitClothd8cdb2'), M=N)
    r.solid(M, (-w / 2, -0.1, 0), (w / 2, 0.15, h))


def rug(r, M, w, d, cloth='kitCloth7a3b34', edge='kitClotha8864a'):
    r.m.box((-w / 2, -d / 2, 0), (w / 2, d / 2, 0.012), mat(edge), M=M, skip=('bottom',))
    r.m.box((-w / 2 + 0.12, -d / 2 + 0.12, 0), (w / 2 - 0.12, d / 2 - 0.12, 0.016), mat(cloth), M=M, skip=('bottom',))


def pot(r, M, s=1.0):
    """A glazed pot with a leafy plant."""
    r.m.lathe([(0, 0), (0.16 * s, 0), (0.23 * s, 0.3 * s), (0.25 * s, 0.32 * s), (0.2 * s, 0.32 * s), (0.19 * s, 0.26 * s), (0, 0.26 * s)],
              mat('potGlaze3f5a6e'), n=12, M=M, sharp_rings=(1, 3))
    for k in range(11):
        a, lean = k * 2.4, 0.12 + 0.2 * ((k * 7) % 5) / 5
        base = Vector((0.06 * math.cos(a), 0.06 * math.sin(a), 0.25 * s))
        tip = base + Vector((lean * math.cos(a), lean * math.sin(a), (0.55 + 0.07 * (k % 4)) * s))
        side = Vector((-math.sin(a), math.cos(a), 0)) * 0.05
        mid = (base + tip) / 2 + Vector((0.03 * math.cos(a), 0.03 * math.sin(a), 0.06))
        green = mat(('vegLeaf57733f', 'vegLeaf6f8a4a')[k % 2])
        for f in (1, -1):
            r.m.add([base, mid - side, tip, mid + side], [(0, 1, 2, 3)], green, smooth=False, hint=(f * math.cos(a), f * math.sin(a), f * 0.6), M=M)
    r.solid(M, (-0.2, -0.2, 0), (0.2, 0.2, 0.5))


# -- light ---------------------------------------------------------------------------------------------------

def lamp(r, x, y, top, drop=0.5, reach=5.5, paper='#efe2c0'):
    """A paper lantern hung from the ceiling on a cord, and its light. Close up to the beams: the camera follows at head height."""
    drop *= 0.35
    r.m.box((x - 0.008, y - 0.008, top - drop), (x + 0.008, y + 0.008, top), r.dark['Z'])
    P.lantern(r.m, (x, y, top - drop), r=0.15, paper=paper)
    r.light(x, y, top - drop - 0.45, reach)


def lamp_stand(r, M):
    """A standing oil lamp with a paper shade."""
    r.m.lathe([(0, 0), (0.16, 0), (0.05, 0.05), (0.02, 0.08), (0.02, 1.1), (0.09, 1.13), (0.1, 1.17), (0, 1.17)], r.dark['Z'], n=8, M=M)
    r.m.lathe([(0.07, 1.17), (0.1, 1.28), (0.07, 1.42)], mat('lanternPaperefe2c0'), n=10, M=M, hint=lambda c, o=M.translation: Vector((c.x - o.x, c.y - o.y, 0)))
    p = M @ Vector((0, 0, 1.3))
    r.light(p.x, p.y, p.z, 4.0)
