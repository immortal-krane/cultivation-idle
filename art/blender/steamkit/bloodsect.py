"""Blood Moon Palace out on the black water (docs/world-plan/sects.md): what the hall, the towers and the oath stage have not got.

  the gate over the water  the gate with the red moon hung in it, the causeway house, the dock where captives are landed
  the outer quarter        the long hall, for a refectory, lectures, missions or guests
  the Crimson Pool         the pool house with its red lit louvre, the bath cell, the blood workshop
  the Soul Tower           the tower itself, the lantern hall, the binding workshop
  the duel ground          a stand to watch the stage from
  Ye Wushuang's court      the residence, the ancestors' shrine

Black walls between red posts, near-black tiles with long horns, red lamps, all of it on piles: every deck at 2.6 m over the water, where
the land's boardwalk comes in (mire.py). How a house is put together is sectframe.py's; the rooms are in bloodrooms.py.
"""
import math
import random

from mathutils import Matrix, Vector

import gathering as G
import kit
import kits
import lampsect as LS
import landmarks as L
import mire
import parts as P
import redland as R
import sectframe as F
from sectframe import shape

WALL, TILE, RED, WOOD, DOOR, MOON = '#463a3b', mire.TILE, mire.LACQUER, '#5a463a', '#5a2422', '#b8342a'
DECK, LIFT = 2.6, 0.32
Z = DECK + LIFT
TAU = math.tau


def _on(w, d, floors, **more):
    return shape(w, d, floors, g=Z, base='deck', **more)


SHAPES = {
    'causewayHouse': _on(12.4, 10.6, [dict(half=(3.8, 2.9), bays=(3, 2), h=3.4)], at=(0.0, 0.9), roof=dict(reach=1.4, rise=1.3, top=(1.8, 1.4), lift=0.6, horn=1.3)),
    'bloodLongHall': _on(22.4, 13.0, [dict(half=(8.8, 3.9), bays=(7, 3), h=4.0, win=(0.6, 0.5))], at=(0.0, 0.9), roof=dict(reach=1.7, rise=3.4, lift=0.9, horn=1.9, pearl=True)),
    'poolHouse': _on(20.0, 15.4, [dict(half=(7.6, 5.0), bays=(5, 3), h=4.2, win=(0.5, 0.36))], at=(0.0, 0.7), roof=dict(reach=1.7, rise=1.9, top=(4.4, 1.9), lift=0.8, horn=1.7)),
    'bloodCell': _on(7.6, 8.4, [dict(half=(2.5, 2.4), h=3.1, stone=True, slits=(0, 1, 0.3, 0.5))], at=(0.0, 0.6), door=(1.1, 2.1), roof=dict(reach=1.0, rise=2.1, lift=0.6, horn=1.1)),
    'bloodCraft': _on(12.8, 12.6, [dict(half=(4.6, 3.8), bays=(3, 2), h=3.5)], at=(0.0, 1.0), roof=dict(reach=1.4, rise=2.0, top=(1.3, 1.3), lift=0.7, horn=1.5)),
    'soulTower': _on(13.6, 13.6, [dict(half=(3.9, 3.9), bays=(3, 3), h=3.8, skirt=(1.6, 0.9)), dict(half=(3.9, 3.9), bays=(3, 3), h=3.6, skirt=(1.5, 0.9)), dict(half=(3.9, 3.9), bays=(3, 3), h=3.6, skirt=(1.4, 0.9)),
                                  dict(half=(3.9, 3.9), bays=(3, 3), h=3.6, win=(0.7, 0.3))], at=(0.0, 0.5), roof=dict(reach=2.1, rise=4.2, lift=1.1, horn=2.2, ball=True)),
    'lanternHall': _on(17.0, 13.0, [dict(half=(6.1, 4.0), bays=(5, 3), h=3.7)], at=(0.0, 0.6), roof=dict(reach=1.5, rise=1.4, top=(4.3, 2.5), lift=0.7, horn=1.5)),
    'bloodResidence': _on(21.0, 17.0, [dict(half=(7.2, 5.0), bays=(5, 3), h=4.2, skirt=(2.0, 2.1), win=(0.66, 0.5)), dict(half=(4.9, 3.1), bays=(5, 3), h=3.3, win=(0.68, 0.48))], at=(0.0, 1.0),
                          roof=dict(reach=1.8, rise=3.0, lift=1.0, horn=2.1, pearl=True)),
}
SHAPES['bloodWorkshop'] = SHAPES['bindingWorkshop'] = SHAPES['bloodCraft']


class Look(LS.Look):
    plain, tilehex = WALL, TILE

    def __init__(self):
        super().__init__()
        self.tile, self.wall, self.frame, self.wood = TILE, P.flat(WALL), P.timber(RED), P.timber(WOOD)
        self.window = kit.decal('bloodLattice', '#3a2022', P.lattice(3, 4, '#3a2022', '#d9825e'))
        self.door = kit.decal('bloodDoor', DOOR, P.door(DOOR, leaves=2, planks=3, studs=True))
        self.sign = kit.decal('bloodSign', '#2a2022', P.board('#2a2022'))

    def roof(self, lod, thatch=False):
        mats = P.tile_mats(TILE, cap=P.shade(TILE, 1.25), pan=P.shade(TILE, 0.7), fascia=RED, under='#5a2422')
        return dict(mats, pan=mats['tile'], pan_x=mats['tile']) if lod else mats


def _S():
    return L.Stones(red=True)


def _black():
    return P.stone(0.9, 0.34, hexcol='#4d484a')


def _bronze():
    return kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)


def _up(spec, lod, stone=None, **more):
    S = _S()
    S.face = stone or S.face
    return F.raised(dict(spec, **more), lod, SHAPES[spec['name'].replace('Open', '')], Look(), S)


# -- what the sect puts everywhere ----------------------------------------------------------------------------------------------

def _moon(m, at, r, lod, thick=0.14, face=0, both=False):
    """The red moon, in a bronze ring."""
    n = (32, 16, 10)[lod]
    M = Matrix.Translation(at) @ kit.rot_z(face) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    m.lathe([(0, thick), (r, thick), (r, -thick if both else 0)] + ([(0, -thick)] if both else []), G.dot(MOON), n=n, M=M, smooth=False)
    if lod < 2:
        m.lathe([(r, -thick * 1.3 if both else 0), (r + 0.12, -thick * 1.3 if both else 0), (r + 0.12, thick * 1.3), (r, thick * 1.3)], _bronze(), n=n, M=M, loop=True, smooth=False)


def _lamp(b, x, y, z, r=0.2, dead=False):
    """A red paper lantern hung from `z`."""
    if b.lod == 2:
        return
    if b.lod == 1:
        b.m.box((x - r * 0.8, y - r * 0.8, z - 0.2 - 1.8 * r), (x + r * 0.8, y + r * 0.8, z - 0.2), P.flat('#6b5a52') if dead else kit.painted('lanternPaper' + kits.LANTERN_RED.lstrip('#'), kits.LANTERN_RED, scale=7, depth=0.05))
        return
    P.lantern(b.m, (x, y, z), r=r, paper=kits.LANTERN_RED)


def _string(b, xs, y, z, r=0.2):
    for x in xs:
        _lamp(b, x, y, z, r)


def _flag(b, x, y, top, long_=3.2, w=0.9):
    R._flag(b.m, b.look.frame, (x, y), top, w, long_, mire.BLOOD, b.lod, phase=x * 2 + y)
    b.cols.append(((x - 0.13, y - 0.13, DECK), (x + 0.13, y + 0.13, top)))


def _down(b, x, y, w=1.6, face=0, to=0.35):
    """A steep stair of planks from the deck to a boat's side, a float at its foot. `y`: the deck's edge it leaves from."""
    m, n = b.m, 8
    M = Matrix.Translation((x, y, 0)) @ kit.rot_z(face)
    wood = P.planked(mire.DECK, 0.3)
    for k in range(n):
        z = DECK - (DECK - to) * (k + 1) / (n + 1)
        lo, hi = (-w / 2, -0.36 * (k + 1), z - 0.09), (w / 2, -0.36 * k + 0.02, z)
        m.box(lo, hi, wood, M=M) if b.lod < 2 else None
        b.cols.append(LS._turned(M, (lo[0], lo[1], z - 0.4), hi))
    e = -0.36 * n
    for s in (-1, 1):
        m.strut(M @ Vector((s * (w / 2 + 0.05), 0.1, DECK - 0.12)), M @ Vector((s * (w / 2 + 0.05), e, to + 0.1)), 0.1, 0.22, b.look.wood['Z'])
    lo, hi = (-w / 2 - 0.5, e - 1.7, to - 0.25), (w / 2 + 0.5, e + 0.02, to)
    m.box(lo, hi, wood, M=M)
    b.cols.append(LS._turned(M, lo, hi))
    for s in (-1, 1):
        p = M @ Vector((s * (w / 2 + 0.35), e - 1.5, 0))
        m.lathe([(0.12, mire.LOW), (0.1, 1.25)], P.timber(mire.POST)['Z'], n=6 if b.lod == 0 else 4, smooth=False, M=Matrix.Translation((p.x, p.y, 0)))
        b.cols.append(((p.x - 0.12, p.y - 0.12, -1), (p.x + 0.12, p.y + 0.12, 1.25)))
    return M @ Vector((0, e - 0.9, to))


def _boat(b, at, face=0, long_=4.2):
    """A flat black boat, tied up."""
    if b.lod == 2:
        return
    M = Matrix.Translation(at) @ kit.rot_z(face)
    q, h, wood = 0.62, 0.42, P.flat('#2f2a2a')
    ring = [(-long_ / 2, 0.24), (-long_ / 3, q), (long_ / 3, q), (long_ / 2, 0.24)]
    pts = ring + [(x, -y) for x, y in reversed(ring)]
    n = len(pts)
    top = [(x, y, h + 0.22 * (abs(x) / (long_ / 2)) ** 3) for x, y in pts]
    low = [(x * 0.86, y * 0.72, 0.0) for x, y in pts]
    inner = [(x * 0.93, y * 0.86, z - 0.02) for x, y, z in top]
    bed = [(x * 0.82, y * 0.66, 0.08) for x, y in pts]
    b.m.add(low + top, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], wood, smooth=False, M=M, hint=lambda c, M=M: (c - M.translation).normalized())
    b.m.add(top + inner, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], b.look.frame['X'], smooth=False, M=M, hint=(0, 0, 1))
    b.m.add(inner + bed, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], wood, smooth=False, M=M, hint=lambda c, M=M: (M.translation + Vector((0, 0, 0.6)) - c))
    b.m.add(bed, [tuple(range(n))], wood, smooth=False, M=M, hint=(0, 0, 1))
    b.m.box((-0.15, -q * 0.84, 0.28), (0.15, q * 0.84, 0.33), b.look.wood['Y'], M=M)
    lo, hi = LS._turned(M, (-long_ / 2, -q, -0.4), (long_ / 2, q, h))
    b.cols.append((lo, hi))


def _jars(b, spots, scale=0.95, lid='#8c2420'):
    F.jars(b, spots, scale=scale, body='#3a3436', lid=lid)


# -- the gate over the water ----------------------------------------------------------------------------------------------------

def gate(spec, lod=0):
    """Two pairs of red posts out of the water, black roofs with long horns one over another, and between them, over the heads of all
    who go through, a red moon as wide as a cart."""
    look, S, m, cols = Look(), _S(), kit.Model(L._name(spec, lod)), []
    b = F.NS(m=m, look=look, S=S, cols=cols, lod=lod, g=DECK, rnd=random.Random(spec['seed']))
    w, d, k, y = spec['w'], spec['d'], 3.6, 1.25
    mire._deck(m, cols, (-w / 2, -d / 2), (w / 2, d / 2), DECK, lod, rail='FBLR', gaps=[('F', -2.6, 2.6), ('B', -2.6, 2.6)], every=3.4)
    n = (12, 7, 4)[lod]
    for s in (-1, 1):
        for q in (-y, y):
            m.lathe([(0.44, mire.LOW), (0.42, DECK + 0.5), (0.36, 10.0)], look.frame['Z'], n=n, smooth=lod == 0, M=Matrix.Translation((s * k, q, 0)))
            m.lathe([(0.62, DECK), (0.6, DECK + 0.4), (0.44, DECK + 0.52)], S.base, n=n, smooth=False, M=Matrix.Translation((s * k, q, 0)))
            cols.append(((s * k - 0.5, q - 0.5, DECK), (s * k + 0.5, q + 0.5, 10.4)))
        x = s * 6.1  # a low post outside each pair, a roof of its own
        m.lathe([(0.3, mire.LOW), (0.26, 7.3)], look.frame['Z'], n=n, smooth=lod == 0, M=Matrix.Translation((x, 0, 0)))
        cols.append(((x - 0.3, -0.3, DECK), (x + 0.3, 0.3, 7.3)))
        for z in (6.0, 6.9):
            m.box((min(s * 3.3, s * 6.7), -0.14, z), (max(s * 3.3, s * 6.7), 0.14, z + 0.3), look.frame['X'])
        LS._hip(m, look, (s * 5.3, 0), (1.15, 0.5), 7.2, 0.8, 0.95, lod, lift=0.5, horn=1.1, plate=False)
        _lamp(b, s * 5.0, 0, 6.0, 0.34)
        for q in (-y, y):  # long banners down the inner posts
            if lod < 2:
                m.box((s * (k - 0.42) - 0.02, q - 0.42, 5.6), (s * (k - 0.42) + 0.02, q + 0.42, 9.3), kit.painted('kitCloth' + mire.BLOOD.lstrip('#'), mire.BLOOD, scale=3, depth=0.08))
        for q in (-1, 1):
            m.box((s * k - 0.16, min(0, q * y), 9.35), (s * k + 0.16, max(0, q * y), 9.65), look.frame['Y'])
            m.box((s * k - 0.14, min(0, q * y), 6.4), (s * k + 0.14, max(0, q * y), 6.64), look.frame['Y'])
    for q in (-y, y):
        for z, e in ((6.25, 4.3), (9.55, 4.15)):
            m.box((-e, q - 0.17, z), (e, q + 0.17, z + 0.42), look.frame['X'])
    _moon(m, (0, 0, 8.12), 1.35, lod, both=True, thick=0.16)
    if lod < 2:
        for s in (-1, 1):  # what holds it: four irons from the posts
            for z in (0.62, -0.62):
                m.strut((s * 1.3, 0, 8.12 + z), (s * k, 0, 8.12 + z * 2.1), 0.07, 0.07, LS._iron())
        m.box((-0.05, -0.05, 9.4), (0.05, 0.05, 9.9), LS._iron())
    e = LS._hip(m, look, (0, 0), (4.0, 1.5), 10.3, 1.7, 1.2, lod, top=(2.2, 0.75), lift=1.0, horn=2.0, plate=False)
    m.box((-2.2, -0.75, e - 0.4), (2.2, 0.75, e + 0.85), look.wall, skip=('bottom',))
    for s in (-1, 0, 1) if lod < 2 else ():
        for q in (-1, 1):
            m.box((s * 2.1 - 0.12, q * 0.75 - 0.12, e - 0.1), (s * 2.1 + 0.12, q * 0.75 + 0.12, e + 0.9), look.frame['Z'])
    end = LS._hip(m, look, (0, 0), (2.2, 0.75), e + 0.85, 1.5, 1.9, lod, lift=1.0, horn=2.1, pearl=True)
    for s in (-1, 1):
        _lamp(b, s * 2.1, -y, 6.25, 0.3)
        _lamp(b, s * 2.1, y, 6.25, 0.3)
    b.things = [LS._thing('redMoon', 'look', (0, 0, 8.1), (0, -d / 2 + 0.6, DECK), 180)]
    return L._out(m, cols, end + 1, things=b.things)


def causeway(spec, lod=0):
    """The causeway house: guards below, a drum and a red lamp in the open room over them, and beside it the stair to the boats."""
    w, d = spec['w'], spec['d']
    b = _up(spec, lod, rail='FBLR', gaps=[('F', -1.7, 1.7), ('R', -3.4, -1.4), ('L', -3.4, -1.0)])
    m, look, (cx, cy) = b.m, b.look, b.sh.at
    floor, beam = F.loft(b, (1.8, 1.4), high=2.6, bays=(1, 1), reach=1.2, rise=2.0, lift=0.7, horn=1.4, ball=True)
    M = Matrix.Translation((cx, cy, floor + 1.15)) @ Matrix.Rotation(math.pi / 2, 4, 'X')  # the drum on its stand
    n = (18, 10, 6)[lod]
    m.lathe([(0, -0.5), (0.5, -0.5), (0.62, 0), (0.5, 0.5), (0, 0.5)], look.frame['Z'], n=n, M=M, smooth=lod == 0)
    if lod < 2:
        for s in (-1, 1):
            m.lathe([(0.47, 0), (0, 0.0)], P.flat('#d8cdb2'), n=n, M=M @ Matrix.Translation((0, 0, s * 0.507)), hint=(0, -s, 0), smooth=False)
            m.box((cx + s * 0.45 - 0.06, cy - 0.4, floor), (cx + s * 0.45 + 0.06, cy + 0.4, floor + 0.78), look.wood['Z'], skip=('bottom',))
        _lamp(b, cx, cy - 1.15, beam, 0.26)
    for x in (-2.6, 2.6):
        _lamp(b, x, b.front - 0.6, Z + 2.95, 0.19)
    F.sign(b, Z + 2.8, w=1.5, h=0.34)
    e = _down(b, w / 2, -2.4, face=90)
    _boat(b, (e.x + 0.4, e.y - 2.1, 0.02), face=0)
    for y in (0.9, 3.4):  # oars and nets along the rail
        F.solid(b, (w / 2 - 0.9, y - 0.45, DECK), (w / 2 - 0.2, y + 0.45, DECK + 0.62))
        if lod < 2:
            P.barrel(m, P.planked(WOOD, 0.14), LS._iron(), r=0.34, h=0.62, M=Matrix.Translation((w / 2 - 0.55, y, DECK)))
    if lod == 0:
        for k in range(4):
            P.pole(m, (w / 2 - 1.1 - 0.12 * k, 1.6 + 0.1 * k, DECK), (w / 2 - 1.95, 2.0 + 0.1 * k, DECK + 2.7), 0.028, look.wood['Z'], n=5)
    _flag(b, w / 2 - 0.5, -d / 2 + 0.6, DECK + 5.2)
    b.things += [LS._thing('ferryStair', 'travel', (e.x, e.y, e.z + 0.3), (w / 2 - 0.6, -2.4, DECK), 90)]
    return F.done(b)


def dock(spec, lod=0):
    """Where captives are landed: a low float and a stair, a crane with a hook, an iron-bound pen with its door open and nobody in it,
    and under a lean roof the bench and the book."""
    look, S, m, cols, (w, d) = Look(), _S(), kit.Model(L._name(spec, lod)), [], (spec['w'], spec['d'])
    b = F.NS(m=m, look=look, S=S, cols=cols, lod=lod, g=DECK, rnd=random.Random(spec['seed']), things=[])
    mire._deck(m, cols, (-w / 2, -d / 2), (w / 2, d / 2), DECK, lod, rail='FBLR', gaps=[('F', -1.2, 1.2), ('B', -1.7, 1.7), ('L', -3.2, 0.4)], every=3.4)
    z, iron = DECK, LS._iron()
    e = _down(b, 0, -d / 2, w=2.0)
    _boat(b, (e.x - 2.9, e.y - 0.1, 0.02), face=90, long_=5.0)
    x0, x1, y0, y1, h = 1.6, 5.9, -1.4, 2.3, 2.5  # the pen
    for lo, hi in (((x0, y0), (x1, y0)), ((x0, y1), (x1, y1)), ((x1, y0), (x1, y1)), ((x0, y0), (x0, y0 + 1.2)), ((x0, y0 + 2.3), (x0, y1))):
        long = math.dist(lo, hi)
        n = max(2, round(long / (0.3 if lod == 0 else 0.9)))
        for i in range(n + 1):
            p = (lo[0] + (hi[0] - lo[0]) * i / n, lo[1] + (hi[1] - lo[1]) * i / n)
            big = i in (0, n)
            q = 0.11 if big else 0.055
            m.box((p[0] - q, p[1] - q, z), (p[0] + q, p[1] + q, z + h), look.wood['Z'] if big else iron, skip=('bottom', 'top')) if lod < 2 or big else None
        for t in (0.08, 1.2, h - 0.14) if lod < 2 else (h - 0.14,):
            m.box((min(lo[0], hi[0]) - 0.07, min(lo[1], hi[1]) - 0.07, z + t), (max(lo[0], hi[0]) + 0.07, max(lo[1], hi[1]) + 0.07, z + t + 0.13), look.wood['X' if lo[1] == hi[1] else 'Y'])
        cols.append(((min(lo[0], hi[0]) - 0.1, min(lo[1], hi[1]) - 0.1, z), (max(lo[0], hi[0]) + 0.1, max(lo[1], hi[1]) + 0.1, z + h)))
    m.box((x0 - 0.3, y0 - 0.3, z + h), (x1 + 0.3, y1 + 0.3, z + h + 0.12), P.planked(WOOD, 0.3))
    if lod < 2:  # its door, standing open
        for i in range(4):
            m.box((x0 - 0.12 - 0.32 * i - 0.04, y0 + 1.14, z + 0.1), (x0 - 0.12 - 0.32 * i + 0.04, y0 + 1.2, z + 2.2), iron)
        for t in (0.15, 1.2, 2.05):
            m.box((x0 - 1.16, y0 + 1.13, z + t), (x0 - 0.08, y0 + 1.21, z + t + 0.09), look.wood['X'])
    cols.append(((x0 - 1.18, y0 + 1.1, z), (x0, y0 + 1.24, z + 2.2)))
    if lod == 0:  # straw, a bowl, rings in the floor
        for k in range(26):
            a = b.rnd.uniform(0, TAU)
            G.leaf(m, (b.rnd.uniform(x1 - 1.9, x1 - 0.4), b.rnd.uniform(y1 - 1.5, y1 - 0.3), z + 0.012 + 0.002 * (k % 8)), (math.cos(a), math.sin(a), 0), 0.4, 0.035, G.dot('#a8925e'), droop=0, rise=0.03, parts=1)
        m.lathe([(0, 0), (0.07, 0), (0.13, 0.09), (0.11, 0.09), (0, 0.03)], G.dot('#8f8578'), n=10, M=Matrix.Translation((x1 - 0.5, y0 + 0.5, z)))
        for k in range(3):
            c = Vector((x0 + 1.0 + 0.9 * k, y0 + 0.45, z + 0.02))
            m.lathe([(0.1, -0.015), (0.13, -0.015), (0.13, 0.015), (0.1, 0.015)], iron, n=10, M=Matrix.Translation(c), loop=True)
    x, y = -w / 2 + 1.1, -d / 2 + 1.1  # the crane
    m.box((x - 0.17, y - 0.17, z), (x + 0.17, y + 0.17, z + 4.6), look.frame['Z'], skip=('bottom',))
    m.strut((x - 0.5, y + 1.0, z + 4.1), (x + 0.9, y - 2.4, z + 5.3), 0.2, 0.2, look.frame['Y'])
    if lod < 2:
        m.strut((x, y, z + 2.9), (x + 0.45, y - 1.3, z + 4.8), 0.13, 0.13, look.frame['Y'])
        P.pole(m, (x + 0.85, y - 2.25, z + 5.2), (x + 0.85, y - 2.25, z + 1.4), 0.02, iron, n=4)
        m.tube([((x + 0.85 + 0.16 * math.sin(t), y - 2.25, z + 1.24 + 0.16 * math.cos(t)), 0.03) for t in [0.0, 0.8, 1.6, 2.4, 3.2, 4.0]], iron, n=5, cap_end=True)
        m.lathe([(0, 0), (0.26, 0), (0.26, 0.5), (0, 0.5)], look.wood['X'], n=8, M=Matrix.Translation((x + 0.02, y + 0.42, z + 0.9)) @ Matrix.Rotation(math.pi / 2, 4, 'Y') @ Matrix.Translation((0, 0, -0.25)))
    F.solid(b, (x - 0.35, y - 0.2, z), (x + 0.35, y + 0.75, z + 4.6))
    q0, q1, r0, r1 = -5.4, -2.2, 1.0, 3.4  # the lean roof and what is under it
    for a in (q0, q1):
        for c, t in ((r0, 2.55), (r1, 3.2)):
            m.box((a - 0.09, c - 0.09, z), (a + 0.09, c + 0.09, z + t), look.frame['Z'], skip=('bottom',))
            cols.append(((a - 0.1, c - 0.1, z), (a + 0.1, c + 0.1, z + t)))
    t = look.roof(1)['tile']
    m.add([(q0 - 0.5, r0 - 0.6, z + 2.42), (q1 + 0.5, r0 - 0.6, z + 2.42), (q1 + 0.5, r1 + 0.4, z + 3.34), (q0 - 0.5, r1 + 0.4, z + 3.34)] + [(q0 - 0.5, r0 - 0.6, z + 2.54), (q1 + 0.5, r0 - 0.6, z + 2.54), (q1 + 0.5, r1 + 0.4, z + 3.46), (q0 - 0.5, r1 + 0.4, z + 3.46)],
          [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], t, smooth=False)
    mid = (q0 + q1) / 2
    if lod < 2:
        m.box((mid - 0.8, 2.0, z + 0.72), (mid + 0.8, 2.7, z + 0.8), look.wood['X'])
        for s in (-1, 1):
            m.box((mid + s * 0.65 - 0.05, 2.08, z), (mid + s * 0.65 + 0.05, 2.62, z + 0.72), look.wood['Z'], skip=('bottom', 'top'))
        m.box((mid - 0.25, 2.2, z + 0.8), (mid + 0.25, 2.5, z + 0.86), G.dot('#d8cdb2'))
    F.solid(b, (mid - 0.8, 2.0, z), (mid + 0.8, 2.7, z + 0.85))
    F.bench(b, mid, 3.2, z, w=1.6)
    _lamp(b, mid, r0 - 0.2, z + 2.6, 0.22)
    _jars(b, [(-w / 2 + 0.6, 2.6, z), (-w / 2 + 0.65, 3.3, z)])
    _flag(b, w / 2 - 0.6, -d / 2 + 0.6, z + 5.6)
    b.things += [LS._thing('openPen', 'look', (x0, y0 + 1.75, z + 1.2), (x0 - 1.3, y0 + 1.9, z), 90), LS._thing('captivesBook', 'read', (mid, 2.35, z + 0.85), (mid, 1.35, z), 180), LS._thing('dockCrane', 'work', (x, y + 0.4, z + 1.0), (x + 1.0, y + 0.5, z), -90)]
    return L._out(m, cols, z + 5.6, things=b.things)


# -- the outer quarter, the pool and the tower ---------------------------------------------------------------------------------------

def long_hall(spec, lod=0):
    """The long hall: seven bays under one great black roof, a row of red lamps along its front."""
    b = _up(spec, lod)
    F.sign(b, Z + 3.4, w=2.2, h=0.5)
    _string(b, [-7.6, -5.0, -2.5, 2.5, 5.0, 7.6], b.front - 0.75, Z + 3.5, 0.24)
    for s in (-1, 1):
        F.bench(b, s * 5.0, b.front - 0.75, DECK, w=2.0)
        b.things.append(LS._thing(f'bench{int(s > 0)}', 'sit', (s * 5.0, b.front - 0.75, DECK + 0.47), (s * 5.0, b.front - 1.35, DECK), 0))
        _flag(b, s * (spec['w'] / 2 - 0.5), -spec['d'] / 2 + 0.5, DECK + 6.4, 4.0, 1.0)
        L._cloth(b.m, s * 3.77, b.front - 0.02, Z + 3.4, 0.7, 2.3, 0, cloth=mire.BLOOD) if lod < 2 else None
    _jars(b, [(-9.9, 2.0, DECK), (-9.95, 2.8, DECK), (9.9, 3.0, DECK)])
    return F.done(b)


def pool_house(spec, lod=0):
    """The Crimson Pool's house: a broad low roof opened along its middle, and what comes up out of it by day is steam and by night red
    light. Copper pipes go down through the deck."""
    b = _up(spec, lod)
    m = b.m
    F.louvre(b, (4.4, 1.9), high=1.5, rise=2.2, reach=1.2, lit=G.lit('#c2442f'))
    F.sign(b, Z + 3.3, w=2.0, h=0.46)
    _string(b, (-6.6, -4.4, -1.8, 1.8, 4.4, 6.6), b.front - 0.7, Z + 3.65, 0.22)
    pipe = P.flat('#8a5a3c', name='bloodCopper')
    for s in (-1, 1):
        for k in range(2 if lod < 2 else 1):
            y = 1.2 + 0.7 * k
            m.tube([((s * 7.5, y, Z + 1.1), 0.13), ((s * 8.2, y, Z + 1.1), 0.13), ((s * 8.55, y, Z + 0.8), 0.13), ((s * 8.55, y, DECK - 1.2), 0.13), ((s * 8.55, y, -0.6), 0.13)], pipe, n=(10, 6, 4)[lod])
        F.solid(b, (min(s * 7.6, s * 8.75), 1.0, DECK), (max(s * 7.6, s * 8.75), 2.1, Z + 1.3))
        L._censer(m, (s * 3.0, b.front - 1.35, DECK), 1.2) if lod < 2 else None
        F.solid(b, (s * 3.0 - 0.5, b.front - 1.85, DECK), (s * 3.0 + 0.5, b.front - 0.85, DECK + 1.3))
    _jars(b, [(-8.9, -1.2, DECK), (-9.0, -0.4, DECK), (-8.4, -0.75, DECK), (8.9, -1.0, DECK)])
    b.things.append(LS._thing('copperPipes', 'look', (8.2, 1.5, Z + 1.0), (8.9, 0.35, DECK), 0))
    return F.done(b)


def cell(spec, lod=0):
    """A bath cell: one small house of black stone for one person and one tub, its fire under the deck's edge behind it."""
    b = _up(spec, lod, stone=_black(), gaps=[('F', -1.5, 1.5)])
    m, cy = b.m, b.sh.at[1]
    _lamp(b, 0, b.front - 0.55, Z + 2.98, 0.17)
    m.box((-0.05, b.front - 0.65, Z + 2.93), (0.05, b.front, Z + 3.01), b.look.frame['Y'])
    F.chimney(b, 1.6, cy + 2.75, DECK, Z + 5.4, w=0.7, stone=_black())
    F.logs(b, -1.9, 0.6, cy + 2.5, cy + 3.1, DECK, rows=5)
    x = -1.65  # a bucket yoke against the wall
    if lod < 2:
        for s in (-1, 1):
            m.lathe([(0, 0), (0.15, 0), (0.18, 0.3), (0.16, 0.3), (0.13, 0.04), (0, 0.04)], P.planked('#6a5444', 0.09), n=9 if lod == 0 else 5, smooth=False, M=Matrix.Translation((x + s * 0.3, b.front - 0.75, DECK)))
        P.pole(m, (x - 0.75, b.front - 0.7, DECK + 0.48), (x + 0.75, b.front - 0.7, DECK + 0.48), 0.03, b.look.wood['X'], n=5)
        for s in (-1, 1):
            P.pole(m, (x + s * 0.3, b.front - 0.72, DECK + 0.28), (x + s * 0.3, b.front - 0.7, DECK + 0.48), 0.012, G.dot('#a8925e'), n=4)
    F.solid(b, (x - 0.5, b.front - 0.95, DECK), (x + 0.5, b.front - 0.55, DECK + 0.4))
    b.things.append(LS._thing('yoke', 'take', (x, b.front - 0.75, DECK + 0.4), (x, b.front - 1.55, DECK), 180))
    return F.done(b)


def craft_house(spec, lod=0):
    """One shell, two crafts. Blood: two copper stills on the deck, a pair of stacks. Binding: the ribs of a lantern as tall as a man
    beside the door, and on the roof one finished, which is not lit."""
    b, craft = _up(spec, lod), spec['craft']
    m, look, y, cy, z = b.m, b.look, b.front, b.sh.at[1], b.end
    m.box((-1.42, cy - 1.42, z - 0.3), (1.42, cy + 1.42, z + 0.1), look.frame['X'], skip=('bottom',))
    F.sign(b, Z + 2.86, w=1.6, h=0.36)
    _string(b, (-1.55, 1.55), y - 0.62, Z + 3.05, 0.18)
    n = (16, 10, 6)[lod]
    if craft == 'blood':
        copper = P.flat('#8a5a3c', name='bloodCopper')
        for s in (-1, 1):
            F.chimney(b, s * 0.62, cy + 0.0, z - 0.2, z + 3.0 + 0.5 * s, w=0.72, stone=_black())
            x = s * 3.4
            M = Matrix.Translation((x, y - 1.35, DECK))
            m.lathe([(0.5, 0), (0.5, 0.4), (0.62, 0.5), (0.7, 0.85), (0.58, 1.2), (0.25, 1.4), (0.14, 1.75), (0, 1.78)], copper, n=n, M=M, smooth=lod == 0)
            if lod < 2:
                m.lathe([(0.52, 0), (0.56, 0), (0.56, 0.38), (0.52, 0.38)], _black(), n=n, M=M, loop=True, smooth=False)
                m.tube([((x, y - 1.35, DECK + 1.7), 0.08), ((x - s * 0.5, y - 1.35, DECK + 1.75), 0.07), ((x - s * 0.95, y - 1.35, DECK + 1.3), 0.05), ((x - s * 1.0, y - 1.35, DECK + 0.6), 0.04)], copper, n=6)
                P.jar(m, (x - s * 1.0, y - 1.35, DECK), scale=0.85, body='#3a3436', lid='#8c2420')
            F.solid(b, (min(x + s * 0.7, x - s * 1.3), y - 2.05, DECK), (max(x + s * 0.7, x - s * 1.3), y - 0.65, DECK + 1.7))
        b.end = z + 4.2
        b.things.append(LS._thing('copperStill', 'work', (-3.4, y - 1.35, DECK + 1.2), (-4.6, y - 1.5, DECK), 90))
        _jars(b, [(-5.7, 1.0, DECK), (-5.75, 1.8, DECK), (-5.7, 2.6, DECK), (5.7, 2.2, DECK)])
    else:
        ribs = look.wood['Z']

        def lantern(at, s, skin):
            M = Matrix.Translation(at) @ Matrix.Scale(s, 4)
            prof = [(0.45, 0.0), (0.82, 0.35), (0.95, 0.85), (0.82, 1.35), (0.45, 1.7)]
            if skin:
                m.lathe([(0.0, 0.0)] + prof + [(0, 1.7)], P.flat('#a87a68', name='bloodPaper'), n=n, M=M, smooth=False)
            for a, h in ((0.5, -0.02), (0.5, 1.66)):
                m.lathe([(0, h), (a, h), (a, h + 0.12), (0, h + 0.12)], look.frame['X'], n=n, M=M, smooth=False)
            for k in range((12, 6, 0)[lod]):
                a = TAU * k / (12, 6, 1)[lod]
                m.tube([(tuple(M @ Vector((r * 1.015 * math.cos(a), r * 1.015 * math.sin(a), h))), 0.025 * s) for r, h in prof], ribs, n=4)
        m.box((-0.12, cy - 0.12, z), (0.12, cy + 0.12, z + 0.5), look.frame['Z'], skip=('bottom',))
        lantern((0, cy, z + 0.45), 1.35, True)
        F.solid(b, (-1.2, cy - 1.2, z), (1.2, cy + 1.2, z + 3.0))
        b.end = z + 3.1
        x = 3.4
        m.box((x - 0.8, y - 2.0, DECK), (x + 0.8, y - 0.6, DECK + 0.24), look.wood['X'], skip=('bottom',))
        lantern((x, y - 1.3, DECK + 0.27), 1.0, False)
        F.solid(b, (x - 0.95, y - 2.15, DECK), (x + 0.95, y - 0.4, DECK + 2.1))
        if lod < 2:  # bundles of split cane along the wall, a tub they soak in
            for k in range(7 if lod == 0 else 2):
                P.pole(m, (-5.0 + 0.17 * k, y - 0.35 - 0.05 * (k % 2), DECK), (-4.9 + 0.16 * k, y - 0.1, DECK + 2.3), 0.05, P.flat('#a8925e'), n=5)
            P.barrel(m, P.planked(WOOD, 0.14), LS._iron(), r=0.42, h=0.6, M=Matrix.Translation((-3.1, y - 1.1, DECK)))
        F.solid(b, (-5.1, y - 0.5, DECK), (-3.7, y, DECK + 2.2))
        F.solid(b, (-3.52, y - 1.52, DECK), (-2.68, y - 0.68, DECK + 0.6))
        b.things.append(LS._thing('lanternRibs', 'work', (x, y - 1.3, DECK + 1.1), (x, y - 2.65, DECK), 180))
        _jars(b, [(5.7, 1.6, DECK), (5.7, 2.4, DECK)])
    return F.done(b)


def soul_tower(spec, lod=0):
    """The Soul Tower: four storeys straight up out of the water, a black roof round every one, and a red lantern hung at every corner of
    every roof. Whoever counts them from the boats gets a different number each night."""
    b = _up(spec, lod, gaps=[('F', -1.7, 1.7), ('B', -1.5, 1.5)])
    m, look, cy = b.m, b.look, b.sh.at[1]
    F.sign(b, Z + 3.05, w=1.8, h=0.4)
    for k, v in enumerate(b.lv):
        reach, lift = ((1.6, 0.4), (1.5, 0.4), (1.4, 0.4), (2.1, 1.1))[k]
        q, z = 3.9 + reach - 0.25, v.z + v.h - 0.12
        for sx in (-1, 1):
            for sy in (-1, 1):
                _lamp(b, sx * q, cy + sy * q, z + (0.25 if k == 3 else 0.12), 0.32)
        for s in (-1, 1):  # and two in the middle of each front
            _lamp(b, s * 1.3, cy - 3.9 - reach * 0.6, v.z + v.h - 0.35, 0.16) if lod == 0 else None
    for s in (-1, 1):  # chains from the first roof down to the deck
        for q in (-5.9, 6.1):
            p, e = Vector((s * 4.9, cy + (-4.9 if q < 0 else 4.9), Z + 3.6)), Vector((s * 6.0, q, DECK + 0.35))
            pts = [tuple(p + (e - p) * t + Vector((0, 0, -0.5 * 4 * t * (1 - t)))) for t in [i / 5 for i in range(6)]]
            LS.sectspans._chain(m, pts, 0.06, lod, LS._iron()) if lod < 2 else None
            m.box((e.x - 0.2, e.y - 0.2, DECK), (e.x + 0.2, e.y + 0.2, DECK + 0.42), _black(), skip=('bottom',))
            F.solid(b, (e.x - 0.22, e.y - 0.22, DECK), (e.x + 0.22, e.y + 0.22, DECK + 0.45))
        L._cloth(m, s * 2.6, b.front - 0.02, Z + 3.2, 0.6, 2.4, 0, cloth=mire.BLOOD) if lod < 2 else None
    b.things.append(LS._thing('towerLanterns', 'look', (0, b.front, Z + 6.0), (0, -spec['d'] / 2 + 0.7, DECK), 180))
    return F.done(b)


def lantern_hall(spec, lod=0):
    """The lantern hall: a closed house below, and over it a floor without walls where the lanterns hang in rows, lit, turning."""
    b = _up(spec, lod)
    floor, beam = F.loft(b, (4.3, 2.5), high=2.9, bays=(4, 2), reach=1.6, rise=2.9, lift=1.0, horn=1.9, pearl=True)
    cy = b.sh.at[1]
    for j in range(4):
        for i in range(8):
            drop = 0.12 + 0.75 * ((i * 5 + j * 3) % 4) / 3
            x, y = -3.75 + 7.5 * i / 7, cy - 1.9 + 3.8 * j / 3
            if (i * 3 + j) % 7 == 5:
                continue
            if lod == 0:
                P.pole(b.m, (x, y, beam - drop), (x, y, beam + 0.15), 0.01, G.dot('#2a2022'), n=3)
            _lamp(b, x, y, beam - drop, 0.17) if lod == 0 or (i + j) % 2 == 0 else None
    if lod == 2:
        b.m.box((-3.9, cy - 2.0, beam - 1.0), (3.9, cy + 2.0, beam - 0.3), G.lit(kits.LANTERN_RED))
    F.sign(b, Z + 3.05, w=1.9, h=0.42)
    _string(b, (-5.0, -1.7, 1.7, 5.0), b.front - 0.65, Z + 3.2, 0.2)
    for s in (-1, 1):
        F.bench(b, s * 3.4, b.front - 0.75, DECK, w=1.7)
        b.things.append(LS._thing(f'bench{int(s > 0)}', 'sit', (s * 3.4, b.front - 0.75, DECK + 0.47), (s * 3.4, b.front - 1.35, DECK), 0))
    _jars(b, [(-7.6, 2.0, DECK), (7.6, 1.2, DECK), (7.6, 2.0, DECK)])
    return F.done(b)


# -- the duel ground and the head's court ------------------------------------------------------------------------------------------------

def duel_stand(spec, lod=0):
    """The stand by the oath stage: black stone in the water, benches in steps, red lamps under a horned roof."""
    look, S = Look(), _S()
    S.face, S.base = _black(), P.stone(1.2, 0.45, hexcol='#5a5254')
    b = F.stand(dict(spec, d=5.4), lod, look, S, g=DECK + 0.5, z0=mire.LOW, on=DECK)
    w = spec['w']
    mire._deck(b.m, b.cols, (-w / 2 - 0.1, -5.6), (w / 2 + 0.1, -2.75), DECK, lod, rail='FLR', gaps=[('F', -2.2, 2.2), ('L', -5.0, -3.4), ('R', -5.0, -3.4)], every=3.4)
    _string(b, [(p + q) / 2 for p, q in zip(b.xs, b.xs[1:])], b.y0 - 0.1, b.beam, 0.24)
    for s in (-1, 1):
        _flag(b, s * (w / 2 - 0.35), -5.2, DECK + 5.4, 3.4)
    return F.done(b)


def residence(spec, lod=0):
    """Ye Wushuang's house: two storeys behind a gallery on the water, and set in the front of the upper one a red moon taller than a
    man, lit from behind."""
    b = _up(spec, lod, gaps=[('F', -1.9, 1.9)])
    m, look, cy = b.m, b.look, b.sh.at[1]
    v = b.lv[1]
    y = cy - v.half[1]
    n = (32, 16, 10)[lod]
    M = Matrix.Translation((0, y - 0.1, v.z + 1.42)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    m.lathe([(1.12, 0.1), (0, 0.1)], G.lit('#c2442f'), n=n, M=M, smooth=False, hint=(0, -1, 0))
    m.lathe([(1.1, -0.1), (1.3, -0.1), (1.3, 0.2), (1.1, 0.2)], _bronze(), n=n, M=M, loop=True, smooth=False)
    if lod == 0:
        for k in range(-2, 3):  # bars across it, bent a little, like reeds
            x = 0.4 * k
            h = math.sqrt(1.1 ** 2 - x * x)
            m.box((x - 0.025, y - 0.25, v.z + 1.42 - h), (x + 0.025, y - 0.2, v.z + 1.42 + h), look.frame['Z'], skip=('top', 'bottom'))
    F.sign(b, Z + 3.35, w=2.2, h=0.5)
    _string(b, (-6.2, -4.3, -1.75, 1.75, 4.3, 6.2), b.front - 0.75, Z + 3.7, 0.24)
    for s in (-1, 1):
        L._censer(m, (s * 2.6, b.front - 1.7, DECK), 1.3) if lod < 2 else None
        F.solid(b, (s * 2.6 - 0.55, b.front - 2.25, DECK), (s * 2.6 + 0.55, b.front - 1.15, DECK + 1.4))
        _flag(b, s * (spec['w'] / 2 - 0.5), -spec['d'] / 2 + 0.5, DECK + 7.4, 4.6, 1.1)
        L._cloth(m, s * 4.32, b.front - 0.02, Z + 3.5, 0.75, 2.5, 0, cloth=mire.BLOOD) if lod < 2 else None
        F.bench(b, s * 8.7, 2.0, DECK, w=1.8, face=90)
        b.things.append(LS._thing(f'gallery{int(s > 0)}', 'sit', (s * 8.7, 2.0, DECK + 0.47), (s * 9.3, 2.0, DECK), 90 * s))
    return F.done(b)


def shrine(spec, lod=0):
    """The ancestors' shrine: four red posts and a roof whose horns go up like hooks, a slab of black stone with nothing cut in it, the red
    moon behind, and before it a basin of still water with one lamp on it."""
    look, S, m, cols, (w, d) = Look(), _S(), kit.Model(L._name(spec, lod)), [], (spec['w'], spec['d'])
    b = F.NS(m=m, look=look, S=S, cols=cols, lod=lod, g=DECK, rnd=random.Random(spec['seed']), things=[])
    mire._deck(m, cols, (-w / 2, -d / 2), (w / 2, d / 2), DECK, lod, rail='FBLR', gaps=[('F', -1.6, 1.6)], every=3.4)
    cy, k, g = 1.0, 2.3, DECK + 0.36
    m.box((-k - 0.75, cy - k - 0.75, DECK), (k + 0.75, cy + k + 0.75, DECK + 0.18), S.base, skip=('bottom',))
    m.box((-k - 0.4, cy - k - 0.4, DECK + 0.18), (k + 0.4, cy + k + 0.4, g), _black(), skip=('bottom',))
    cols += [((-k - 0.75, cy - k - 0.75, DECK), (k + 0.75, cy + k + 0.75, DECK + 0.18)), ((-k - 0.4, cy - k - 0.4, DECK), (k + 0.4, cy + k + 0.4, g))]
    xs, ys = L._posts(m, look, S, (0, cy), (k, k), 1, 1, g, g + 4.0, 0.2, lod)
    cols += [((sx * k - 0.22, cy + sy * k - 0.22, g), (sx * k + 0.22, cy + sy * k + 0.22, g + 4.0)) for sx in (-1, 1) for sy in (-1, 1)]
    L._eaves(m, look, xs, ys, g + 4.0, lod, n=3, reach=0.7)
    e = LS._hip(m, look, (0, cy), (k, k), g + 4.0, 1.7, 1.5, lod, top=(1.2, 1.2), lift=1.1, horn=2.2)
    m.box((-1.2, cy - 1.2, e - 0.4), (1.2, cy + 1.2, e + 0.8), look.wall, skip=('bottom',))
    for sx in (-1, 1) if lod < 2 else ():
        for sy in (-1, 1):
            m.box((sx * 1.2 - 0.1, cy + sy * 1.2 - 0.1, e - 0.1), (sx * 1.2 + 0.1, cy + sy * 1.2 + 0.1, e + 0.8), look.frame['Z'])
    end = LS._hip(m, look, (0, cy), (1.2, 1.2), e + 0.8, 1.4, 2.6, lod, lift=1.1, horn=2.0, ball=True)
    cols.append(((-k - 0.4, cy - k - 0.4, g + 3.7), (k + 0.4, cy + k + 0.4, end)))
    y = cy + 1.2  # the slab, the moon over its shoulder
    m.box((-1.0, y - 0.35, g), (1.0, y + 0.35, g + 0.4), S.dressed, skip=('bottom',))
    m.taper((0, y), g + 0.4, g + 2.2, (1.3, 0.36), (1.1, 0.26), P.flat('#2c282b'), skip=('bottom',))
    cols.append(((-1.0, y - 0.35, g), (1.0, y + 0.35, g + 2.3)))
    _moon(m, (0, y + 0.75, g + 2.35), 1.15, lod)
    if lod < 2:
        m.box((-0.1, y + 0.68, g), (0.1, y + 0.82, g + 1.3), look.frame['Z'], skip=('bottom',))
    x0, x1, y0, y1 = -1.15, 1.15, cy - 1.75, cy - 0.35  # the basin
    for lo, hi in (((x0, y0), (x1, y0 + 0.2)), ((x0, y1 - 0.2), (x1, y1)), ((x0, y0 + 0.2), (x0 + 0.2, y1 - 0.2)), ((x1 - 0.2, y0 + 0.2), (x1, y1 - 0.2))):
        m.box((*lo, g), (*hi, g + 0.34), S.dressed, skip=('bottom',))
    m.box((x0 + 0.2, y0 + 0.2, g), (x1 - 0.2, y1 - 0.2, g + 0.24), kit.painted('stillWater', '#17121f', scale=2, depth=0.03, rough=0.5), skip=('bottom',))
    cols.append(((x0, y0, g), (x1, y1, g + 0.36)))
    if lod < 2:
        LS._cup(m, (0.35, cy - 1.0, g + 0.245), True, s=2.0)
        for s in (-1, 1):
            _lamp(b, s * 1.4, cy - k + 0.05, g + 3.55, 0.24)
    if lod == 0:  # sticks of incense in a trough on the slab's foot
        for k_ in range(9):
            P.pole(m, (-0.36 + 0.09 * k_, y - 0.25, g + 0.4), (-0.36 + 0.09 * k_, y - 0.25, g + 0.62 + 0.03 * (k_ % 3)), 0.006, G.dot('#8c2420'), n=3)
    b.things += [LS._thing('blankSlab', 'offer', (0, y - 0.2, g + 1.0), (1.55, y - 0.6, g), 220), LS._thing('stillBasin', 'look', (0, cy - 1.0, g + 0.3), (0, y0 - 0.6, DECK + 0.18), 180)]
    return L._out(m, cols, end + 1, things=b.things)


L.RECIPES.update({'bloodGate': gate, 'causewayHouse': causeway, 'captivesDock': dock, 'bloodLongHall': long_hall, 'poolHouse': pool_house, 'bloodCell': cell, 'bloodCraftHouse': craft_house,
                  'soulTower': soul_tower, 'lanternHall': lantern_hall, 'duelStand': duel_stand, 'bloodResidence': residence, 'bloodShrine': shrine})


def _row(name, recipe=None, **more):
    return name, SHAPES[name].w, SHAPES[name].d, dict({'land': recipe or name}, **more)


# name, footprint, recipe
BUILDINGS = [
    ('bloodGate', 14.4, 5.6, {'land': 'bloodGate'}),
    _row('causewayHouse'),
    ('captivesDock', 13.0, 9.0, {'land': 'captivesDock'}),
    _row('bloodLongHall'),
    _row('poolHouse'),
    _row('bloodCell'),
    _row('bloodWorkshop', 'bloodCraftHouse', craft='blood'),
    _row('soulTower'),
    _row('lanternHall'),
    _row('bindingWorkshop', 'bloodCraftHouse', craft='binding'),
    ('duelStand', 13.0, 11.2, {'land': 'duelStand'}),
    _row('bloodResidence'),
    ('bloodShrine', 8.4, 9.6, {'land': 'bloodShrine'}),
]
PROPS = []
