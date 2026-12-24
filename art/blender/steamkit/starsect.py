"""The Nine Star Formation Pavilion (docs/world-plan/sects.md): what the star terrace, the pavilion and the hall that stand have not got.

  the hidden gate       a ring of pale stone one walks through; the false ones are the same ring with a slab in it. The gate house
  the pavilion terraces the star tower with its great sphere, the instrument house under a bronze dome, the chart hall
  Seventy Gates garden  the hedge in four pieces (straight, corner, end, moon gate), and the pavilion at its heart
  the array works       flags, discs and stone figures: one shell told apart by its roof and its terrace; the ground where they are tried
  the Master's court    the tower she has not come out of in a hundred years

Pale walls, night blue tiles, bronze hoops. Every house stands on a terrace of eight points, with lines cut in the floor: it is turned
to the stars and not to the street. How a house is put together is sectframe.py's; the rooms are in starrooms.py. No word stands anywhere.
"""
import math
import random

from mathutils import Matrix, Vector

import gathering as G
import kit
import lampsect as LS
import landmarks as L
import parts as P
import sect
import sectframe as F
from sectframe import shape

WALL, NIGHT, FRAME, WOOD, DOOR = '#d3d1c8', '#2f4258', '#4a4136', '#6f5a44', '#3b5566'
LINE, SKYLIT, DUSK = '#8a6f3a', G.SKY, '#3a4652'
TAU = math.tau

SHAPES = {
    'starGateHouse': shape(8.0, 7.6, [dict(half=(2.8, 2.5), h=3.1, stone=True, slits=(1, 1, 0.34, 0.6))], g=0.45, base='star', at=(0.0, 0.4), stair=1.8, door=(1.1, 2.1), roof=dict(reach=1.0, rise=2.3, lift=0.35, horn=0.8)),
    'starTower': shape(12.2, 12.2, [dict(half=(3.9, 3.9), h=3.7, stone=True, slits=(2, 2, 0.34, 0.8)), dict(half=(3.9, 3.9), h=3.7, stone=True, slits=(3, 3, 0.34, 0.8)), dict(half=(3.9, 3.9), h=3.7, stone=True, slits=(3, 3, 0.34, 0.8))],
                       g=0.8, base='star', at=(0.0, 0.3), stair=2.6, door=(1.4, 2.3), roof=dict(top='none')),
    'instrumentHouse': shape(15.0, 12.6, [dict(half=(5.4, 4.2), bays=(4, 3), h=3.9)], g=0.6, base='star', at=(0.0, 0.3), roof=dict(reach=1.4, rise=1.6, top=(2.6, 2.6))),
    'chartHall': shape(22.0, 17.0, [dict(half=(8.2, 5.6), bays=(5, 3), h=4.8, skirt=(2.0, 2.0), win=(0.66, 0.5)), dict(half=(5.8, 3.6), bays=(5, 3), h=3.4, win=(0.7, 0.5))],
                       g=1.1, base='star', at=(0.0, 0.4), stair=4.4, roof=dict(reach=1.7, rise=2.0, top=(3.4, 0.5))),
    'starCraft': shape(12.6, 11.4, [dict(half=(4.6, 3.8), bays=(3, 2), h=3.5)], g=0.5, base='star', at=(0.0, 0.5), roof=dict(reach=1.3, rise=1.9, top=(1.3, 1.3))),
    'masterTower': shape(13.6, 13.6, [dict(half=(4.9, 4.9), h=3.7, stone=True, skirt=(1.4, 1.0), slits=(2, 3, 0.3, 0.7)), dict(half=(3.9, 3.9), h=3.6, stone=True, skirt=(1.3, 1.1), slits=(2, 2, 0.3, 0.7)),
                                      dict(half=(2.7, 2.7), h=3.4, stone=True, slits=(1, 1, 0.3, 0.9))], g=1.0, base='star', at=(0.0, 0.3), stair=2.4, door=(1.3, 2.3), roof=dict(top='none')),
}
for _n in ('starFlagHouse', 'starDiscFoundry', 'starPuppetHouse'):
    SHAPES[_n] = SHAPES['starCraft']


class Look(LS.Look):
    plain, tilehex = WALL, NIGHT

    def __init__(self):
        super().__init__()
        self.tile, self.wall, self.frame, self.wood = NIGHT, P.flat(WALL), P.timber(FRAME), P.timber(WOOD)
        self.window = kit.decal('starLattice', FRAME, P.lattice(4, 4, FRAME, '#dfe6e6'))
        self.door = kit.decal('starDoor', DOOR, P.door(DOOR, leaves=2, planks=3, studs=True))
        self.sign = kit.decal('starSign', DUSK, P.board(DUSK))

    def roof(self, lod, thatch=False):
        mats = P.tile_mats(NIGHT, cap=P.shade(NIGHT, 1.35), pan=P.shade(NIGHT, 0.7), fascia=FRAME, under=FRAME)
        return dict(mats, pan=mats['tile'], pan_x=mats['tile']) if lod else mats


def _S():
    return L.Stones(white=True)


def _bronze():
    return sect._bronze()


def _up(spec, lod):
    b = F.raised(spec, lod, SHAPES[spec['name'].replace('Open', '')], Look(), _S())
    _lines(b)
    return b


# -- what the sect puts everywhere ------------------------------------------------------------------------------------------

def _flat(m, p, q, w, z, mat):
    """A line let into a floor."""
    p, q = Vector((*p, z)), Vector((*q, z))
    n = (q - p).cross(Vector((0, 0, 1))).normalized() * w / 2
    m.add([p - n, q - n, q + n, p + n], [(0, 1, 2, 3)], mat, smooth=False, hint=(0, 0, 1))


def _lines(b):
    """Round the terrace a line, and from its corners and its points one to the house: the floor is an array too."""
    if b.lod == 2:
        return
    m, sh, z = b.m, b.sh, b.g + 0.006
    mat, x, y = G.dot(LINE), sh.w / 2 - 0.42, sh.d / 2 - 0.42
    (hx, hy), cy = b.lv[0].half, sh.at[1]
    for k, (p, q) in enumerate((((-x, -y), (x, -y)), ((-x, y), (x, y)), ((-x, -y), (-x, y)), ((x, -y), (x, y)))):
        _flat(m, p, q, 0.07, z + 0.003 * (k // 2), mat)
    for sx in (-1, 1):
        for sy in (-1, 1):
            _flat(m, (sx * x, sy * y), (sx * (hx + 0.2), cy + sy * (hy + 0.2)), 0.05, z + 0.006, mat)
            c = Matrix.Translation((sx * x, sy * y, z + 0.004))
            m.lathe([(0.2, 0), (0.2, 0.012), (0, 0.012)], _bronze(), n=8 if b.lod == 0 else 5, M=c, smooth=False)


def _hoop(m, M, r, w, lod, mat=None):
    n = (30, 14, 8)[lod]
    m.lathe([(r - w, -w * 0.6), (r, -w * 0.6), (r, w * 0.6), (r - w, w * 0.6)], mat or _bronze(), n=n, M=M, loop=True, smooth=lod == 0)


def sphere(m, at, r, lod, w=0.09, stand=True, turn=0.0, light=True):
    """An armillary sphere: hoops one in another, an arrow through them, a small light in the middle."""
    T = Matrix.Translation(at) @ kit.rot_z(turn)
    X = Matrix.Rotation(math.pi / 2, 4, 'X')
    turns = [(X, 1.0), (kit.rot_z(90) @ X, 0.985), (Matrix.Rotation(0.41, 4, 'X'), 1.04), (Matrix.Rotation(0.41, 4, 'X') @ kit.rot_z(40) @ X, 0.8), (Matrix.Rotation(-0.6, 4, 'Y'), 0.74)]
    for R, q in turns[:(5, 3, 2)[lod]]:
        _hoop(m, T @ R, r * q, w * r, lod)
    if lod < 2:
        a = T @ Matrix.Rotation(0.41, 4, 'X')
        P.pole(m, a @ Vector((0, 0, -r * 1.22)), a @ Vector((0, 0, r * 1.22)), w * r * 0.3, P.flat(P.BRASS, name='kitGilt'), n=5)
    P.ball(m, T @ Vector((0, 0, 0)), r * 0.2, G.lit(SKYLIT) if light else P.flat(P.BRASS, name='kitGilt'), n=(12, 7, 5)[lod], rings=(8, 4, 3)[lod])
    if stand:  # three legs that hold the outer hoop
        for k in range(3 if lod < 2 else 0):
            c = T @ kit.rot_z(120 * k + 30)
            m.strut(c @ Vector((0, -r * 0.55, -r * 1.42)), c @ Vector((0, -r * 0.62, -r * 0.8)), w * r, w * r, _bronze())


def _globe(b, x, y, z, r=0.15, drop=0.42):
    """The sect's lamp: a ball of pale blue glass in a bronze ring, from `z` down."""
    if b.lod == 2:
        return
    m, c = b.m, Vector((x, y, z - drop - r))
    P.pole(m, (x, y, z), (x, y, z - drop), 0.012, _bronze(), n=4) if b.lod == 0 else None
    P.ball(m, c, r, G.lit(SKYLIT), n=10 if b.lod == 0 else 5, rings=7 if b.lod == 0 else 3)
    if b.lod == 0:
        _hoop(m, Matrix.Translation(c) @ kit.rot_z(35) @ Matrix.Rotation(math.pi / 2, 4, 'X'), r * 1.3, 0.025, 1)
        m.lathe([(r * 1.04, -0.02), (r * 1.12, -0.02), (r * 1.12, 0.02), (r * 1.04, 0.02)], _bronze(), n=12, M=Matrix.Translation(c), loop=True)


def _cone(m, look, at, r, z, rise, lod, n=18, ribs=9, ball=0.3):
    """A round roof: tiles in rings, ribs down it, a bead of bronze on its point. `z`: the height of its eave."""
    k = (n, max(9, n // 2), 9)[lod]
    mats = look.roof(lod)
    M = Matrix.Translation((*at, z))
    prof = [(r, 0.0), (r * 0.72, rise * 0.17), (r * 0.42, rise * 0.45), (r * 0.18, rise * 0.76), (0.1, rise)] if lod < 2 else [(r, 0), (r * 0.42, rise * 0.45), (0.1, rise)]
    m.lathe(prof, mats['tile'], n=k, M=M, smooth=False, hint=lambda c: Vector((c.x - at[0], c.y - at[1], 1.0)))
    m.lathe([(0.0, -0.14), (r - 0.03, -0.14), (r, 0.0)], look.frame['X'], n=k, M=M, smooth=False, hint=lambda c: Vector((0, 0, -1)))
    if lod < 2:
        for j in range(ribs):
            a = TAU * j / ribs
            q = [(at[0] + p * math.cos(a), at[1] + p * math.sin(a), z + h + 0.03) for p, h in prof]
            m.tube([(p, 0.075 if i < len(q) - 1 else 0.05) for i, p in enumerate(q)], mats['ridge'], n=5, cap_start=True)
    if ball:
        P.ball(m, (*at, z + rise + ball * 0.7), ball, _bronze(), n=(12, 7, 5)[lod], rings=(8, 5, 3)[lod])
    return z + rise + ball * 1.7


def _urn(b, x, y, s=1.0):
    """A stone bowl on a foot with a floating light in it, by a door."""
    m, S, g, n = b.m, b.S, b.g, (14, 8, 6)[b.lod]
    m.lathe([(0, 0), (0.26 * s, 0), (0.26 * s, 0.1), (0.13 * s, 0.18), (0.12 * s, 0.5), (0.34 * s, 0.72), (0.34 * s, 0.8), (0.28 * s, 0.8), (0.2 * s, 0.7), (0, 0.68)], S.dressed, n=n, M=Matrix.Translation((x, y, g)), smooth=False)
    P.ball(m, (x, y, g + 0.86 * s), 0.13 * s, G.lit(SKYLIT), n=max(5, n - 4), rings=5 if b.lod == 0 else 3) if b.lod < 2 else None
    F.solid(b, (x - 0.32 * s, y - 0.32 * s, g), (x + 0.32 * s, y + 0.32 * s, g + 0.95 * s))


def _disc(m, M, r, lod, thick=0.09, holes=9):
    """A formation disc: bronze, a raised rim, two rings, a stud for each of nine stars and the lines between them."""
    n = (28, 14, 8)[lod]
    m.lathe([(0, 0), (r, 0), (r, thick), (r * 0.93, thick), (r * 0.91, thick * 0.55), (0, thick * 0.55)], _bronze(), n=n, M=M, smooth=False)
    if lod:
        return
    gilt, z = P.flat(P.BRASS, name='kitGilt'), thick * 0.56
    star = [Vector((r * 0.66 * math.cos(TAU * k / 8), r * 0.66 * math.sin(TAU * k / 8), z + 0.004)) for k in range(8)] + [Vector((0, 0, z + 0.004))]
    for a, w in ((0.8, 0.025), (0.34, 0.02)):
        m.lathe([(r * a, z), (r * a, z + 0.012), (r * (a - w), z + 0.012), (r * (a - w), z)], gilt, n=n, M=M, smooth=False)
    walked = (5, 2, 7, 4, 8, 1, 6, 3, 0)
    for i, (p, q) in enumerate(zip(walked, walked[1:])):
        u, v = star[p], star[q]
        t = (v - u).cross(Vector((0, 0, 1))).normalized() * r * 0.014
        up = Vector((0, 0, 0.002 * (i % 4)))
        m.add([u - t + up, v - t + up, v + t + up, u + t + up], [(0, 1, 2, 3)], gilt, smooth=False, M=M, hint=M.to_3x3() @ Vector((0, 0, 1)))
    for p in star[:holes]:
        m.lathe([(r * 0.065, 0), (r * 0.05, 0.03), (0, 0.034)], gilt, n=8, M=M @ Matrix.Translation((p.x, p.y, z)), smooth=False)


# -- the hidden gate -----------------------------------------------------------------------------------------------------------

def star_gate(spec, lod=0):
    """A ring of pale stone twice as high as a person, set in a low wall with a hoop of bronze about it. One walks through, or one
    walks up to a slab with the same nine lines cut in it: from the road the gates cannot be told apart."""
    look, S, m, cols, shut = Look(), _S(), kit.Model(L._name(spec, lod)), [], spec['shut']
    w, d, g, rnd = spec['w'], spec['d'], 0.3, random.Random(spec['seed'])
    b = F.NS(m=m, look=look, S=S, rnd=rnd, cols=cols, lod=lod, g=g)
    m.box((-w / 2, -1.1, -1.2), (w / 2, 1.1, g), S.base, skip=('bottom',))  # one low step, long across the road
    cols.append(((-w / 2, -1.1, -1.2), (w / 2, 1.1, g)))
    for s in (-1, 1):
        m.box((-1.7, s * 1.1 - (0.75 if s < 0 else 0), -0.8), (1.7, s * 1.1 + (0 if s < 0 else 0.75), g / 2), S.dressed, skip=('bottom',))
        cols.append(((-1.7, s * 1.1 - (0.75 if s < 0 else 0), -0.8), (1.7, s * 1.1 + (0 if s < 0 else 0.75), g / 2)))
    ro, ri, zc, t, n = 3.05, 2.0, g + 1.62, 0.44, (40, 20, 12)[lod]
    X = Matrix.Translation((0, 0, zc)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    m.lathe([(ri, -t), (ro, -t), (ro, t), (ri, t)], S.dressed, n=n, M=X, loop=True, smooth=False)
    if lod < 2:
        m.lathe([(ri + 0.16, t), (ri + 0.16, t + 0.05), (ri + 0.3, t + 0.05), (ri + 0.3, t)], _bronze(), n=n, M=X, smooth=False)
        m.lathe([(ri + 0.3, -t), (ri + 0.3, -t - 0.05), (ri + 0.16, -t - 0.05), (ri + 0.16, -t)], _bronze(), n=n, M=X, smooth=False)
        for k in range(9):  # nine studs on each face; one wants its light
            a = math.radians(-24 + 228 * k / 8)
            for s in (-1, 1):
                c = Vector((2.7 * math.cos(a), s * (t + 0.02), zc + 2.7 * math.sin(a)))
                P.ball(m, c, 0.115, G.lit(SKYLIT) if (k * 5) % 9 != 4 else _bronze(), n=8 if lod == 0 else 5, rings=5 if lod == 0 else 3)
    for k in range(12):  # what stops you: the ring in boxes, open where one walks
        a0, a1 = TAU * k / 12, TAU * (k + 1) / 12
        pts = [(q * math.cos(a), q * math.sin(a)) for q in (ri + 0.05, ro) for a in (a0, (a0 + a1) / 2, a1)]
        x0, x1, z0, z1 = min(p[0] for p in pts), max(p[0] for p in pts), zc + min(p[1] for p in pts), zc + max(p[1] for p in pts)
        if z1 > g + 0.3 and not (abs(x0 + x1) / 2 < 1.0 and z0 < g + 1.0):
            cols.append(((x0, -t, max(z0, g)), (x1, t, z1)))
    if shut:  # the slab: dark, polished by hands, the nine lines on both faces
        m.lathe([(0, -0.16), (ri + 0.05, -0.16)], P.flat(DUSK), n=n, M=X, smooth=False, hint=(0, 1, 0))
        m.lathe([(ri + 0.05, 0.16), (0, 0.16)], P.flat(DUSK), n=n, M=X, smooth=False, hint=(0, -1, 0))
        if lod < 2:
            _disc(m, X @ Matrix.Translation((0, 0, 0.15)), 1.35, lod, thick=0.05)
            _disc(m, X @ Matrix.Rotation(math.pi, 4, 'X') @ Matrix.Translation((0, 0, 0.15)), 1.35, lod, thick=0.05)
        cols.append(((-1.6, -0.17, g), (1.6, 0.17, zc + 1.9)))
    for s in (-1, 1):  # the wall to either side, a coping of blue tile, a pillar at its end with a sphere on it
        x0, x1 = sorted((s * 2.72, s * (w / 2 - 0.9)))
        m.box((x0 + 0.01, -0.26, g), (x1 - 0.01, 0.26, g + 1.75), look.wall, skip=('bottom', 'top'))
        m.box((x0, -0.3, g), (x1, 0.3, g + 0.35), S.face, skip=('bottom',))
        m.taper(((x0 + x1) / 2, 0), g + 1.75, g + 2.12, (x1 - x0, 1.0), (x1 - x0, 0.14), look.roof(1)['tile'])
        x = s * (w / 2 - 0.55)
        m.box((x - 0.4, -0.4, g), (x + 0.4, 0.4, g + 2.2), S.face, skip=('bottom',))
        m.box((x - 0.5, -0.5, g + 2.2), (x + 0.5, 0.5, g + 2.4), S.dressed)
        cols += [((x0, -0.3, g), (x1, 0.3, g + 2.1)), ((x - 0.45, -0.45, g), (x + 0.45, 0.45, g + 3.4))]
        sphere(m, (x, 0, g + 3.0), 0.44, lod, turn=20 * s)
    sphere(m, (0, 0, zc + ro + 0.86), 0.62, lod, turn=30)
    if lod < 2:
        m.taper((0, 0), zc + ro - 0.1, zc + ro + 0.06, (1.1, 0.7), (0.9, 0.6), S.dressed)
    b.things = [LS._thing('starRing', 'look', (0, 0, g + 1.5), (0, -1.0 if shut else -1.55, g if shut else g / 2), 180)]
    return L._out(m, cols, zc + ro + 1.5, things=b.things)


def gate_house(spec, lod=0):
    """The gatekeeper's: a stone room, a pointed roof with a sphere on it, a chair outside that nobody is ever seen to leave."""
    b = _up(spec, lod)
    m, g, y = b.m, b.g, b.front
    sphere(m, (0, b.sh.at[1], b.end + 0.75), 0.52, lod)
    _globe(b, 0, y - 0.5, g + 2.95, r=0.13, drop=0.2)
    m.box((-0.05, y - 0.6, g + 2.9), (0.05, y, g + 2.98), b.look.frame['Y'])
    x, w = 1.75, b.look.wood
    if lod < 2:
        m.box((x - 0.26, y - 0.72, g + 0.42), (x + 0.26, y - 0.2, g + 0.48), w['X'])
        m.box((x - 0.26, y - 0.24, g + 0.48), (x + 0.26, y - 0.18, g + 1.05), w['X'])
        for sx in (-1, 1):
            for q in (-0.68, -0.24):
                m.box((x + sx * 0.21 - 0.03, y + q - 0.03, g), (x + sx * 0.21 + 0.03, y + q + 0.03, g + 0.42), w['Z'], skip=('bottom', 'top'))
    if lod == 0:  # its cup, still full, on the step beside it
        LS._cup(m, (x + 0.42, y - 0.4, g), True, s=1.3)
    F.solid(b, (x - 0.28, y - 0.74, g), (x + 0.28, y - 0.18, g + 1.05))
    F.broom(b, -1.6, y - 0.2, g)
    b.things.append(LS._thing('keepersChair', 'sit', (x, y - 0.46, g + 0.48), (x, y - 1.15, g), 0))
    F.patches(b, 3, mat=P.flat(P.shade(WALL, 0.9)))
    return F.done(b)


# -- the pavilion terraces ------------------------------------------------------------------------------------------------------------

def star_tower(spec, lod=0):
    """A straight shaft of pale stone, three rooms high, and on its flat top a sphere as tall as a house, tilted to the pole."""
    b = _up(spec, lod)
    m, S, g, (cx, cy) = b.m, b.S, b.g, b.sh.at
    z = b.end
    m.box((-4.25, cy - 4.25, z - 0.3), (4.25, cy + 4.25, z + 0.16), S.dressed)
    F.solid(b, (-4.25, cy - 4.25, z - 0.3), (4.25, cy + 4.25, z + 0.16))
    k = 4.05
    for p, q in (((-k, -k), (k, -k)), ((k, -k), (k, k)), ((-k, k), (k, k)), ((-k, -k), (-k, k))):
        L._balustrade(m, S, (p[0], cy + p[1]), (q[0], cy + q[1]), z + 0.16, lod) if lod < 2 else None
    m.lathe([(2.3, 0), (2.1, 0.4), (1.3, 0.6), (1.2, 1.0), (0, 1.0)], S.face, n=(20, 12, 8)[lod], M=Matrix.Translation((0, cy, z + 0.16)), smooth=False)
    sphere(m, (0, cy, z + 4.0), 2.55, lod, w=0.055, turn=24)
    F.solid(b, (-2.4, cy - 2.4, z), (2.4, cy + 2.4, z + 6.6))
    b.end = z + 6.7
    if lod < 2:  # a hoop of bronze round the shaft at each floor, and a bronze line of the meridian up its front
        for v in b.lv[1:]:
            for lo, hi in (((-4.06, cy - 4.06, v.z - 0.24), (4.06, cy - 3.9, v.z - 0.08)), ((-4.06, cy + 3.9, v.z - 0.24), (4.06, cy + 4.06, v.z - 0.08)), ((-4.06, cy - 3.9, v.z - 0.24), (-3.9, cy + 3.9, v.z - 0.08)), ((3.9, cy - 3.9, v.z - 0.24), (4.06, cy + 3.9, v.z - 0.08))):
                m.box(lo, hi, _bronze())
        for v in b.lv[1:]:
            m.box((-0.05, cy - 4.02, v.z), (0.05, cy - 3.75, v.z + 3.05), _bronze())
            if lod == 0:
                for j in range(8):
                    m.box((-0.05 - 0.1 * (1 + j % 2), cy - 4.0, v.z + 0.35 + 0.33 * j), (-0.05, cy - 3.8, v.z + 0.38 + 0.33 * j), _bronze())
    y = b.front  # a hood over the door, on two brackets
    for s in (-1, 1):
        m.box((s * 1.1 - 0.08, y - 1.0, g + 2.92), (s * 1.1 + 0.08, y - 0.1, g + 3.06), b.look.frame['Y'])
        if lod < 2:
            m.strut((s * 1.1, y - 0.14, g + 2.25), (s * 1.1, y - 0.8, g + 2.94), 0.1, 0.1, b.look.frame['Y'])
        _urn(b, s * 1.7, y - 0.75, 1.15)
    m.box((-1.3, y - 1.02, g + 3.05), (1.3, y - 0.88, g + 3.17), b.look.frame['X'])
    m.add([(-1.5, y - 1.2, g + 3.1), (1.5, y - 1.2, g + 3.1), (1.5, y - 0.09, g + 3.5), (-1.5, y - 0.09, g + 3.5), (-1.5, y - 1.2, g + 3.2), (1.5, y - 1.2, g + 3.2), (1.5, y - 0.09, g + 3.6), (-1.5, y - 0.09, g + 3.6)],
          [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7)], b.look.roof(1)['tile'], smooth=False)
    b.things.append(LS._thing('meridianLine', 'look', (0, b.front, g + 4.6), (0.9, b.front - 2.0, g), 180))
    return F.done(b)


def instruments(spec, lod=0):
    """The instrument house: out of the middle of its roof comes a dome of bronze staves, open on one side, and out of the opening
    the long tube that is turned on the stars."""
    b = _up(spec, lod)
    m, look, S, g, (cx, cy), z = b.m, b.look, b.S, b.g, b.sh.at, b.end
    n = (30, 15, 10)[lod]
    m.box((-2.75, cy - 2.75, z - 0.35), (2.75, cy + 2.75, z + 0.02), look.frame['X'], skip=('bottom',))
    m.lathe([(2.6, 0.0), (2.6, 0.75), (2.72, 0.8), (2.72, 0.95), (2.4, 0.95)], look.wall, n=n, M=Matrix.Translation((0, cy, z)), smooth=False)
    # the dome, staves with a slot left out toward the front and to the right
    r, slot = 2.45, math.radians(-62)
    T = Matrix.Translation((0, cy, z + 0.95))
    rows, k = (7, 5, 3)[lod], n
    green, inner = kit.painted('starDome', '#6f7f6a', scale=5, depth=0.14, rough=0.5), P.flat('#2b2f33')
    for i in range(k):
        a0, a1 = TAU * i / k, TAU * (i + 1) / k
        mid = ((a0 + a1) / 2 - slot + math.pi) % TAU - math.pi
        lit = abs(mid) < math.radians(17)
        for j in range(rows):
            p0, p1 = math.pi / 2 * j / rows, math.pi / 2 * (j + 1) / rows
            if lit and j < rows - 1:
                continue
            v = [(r * math.cos(p) * math.cos(a), r * math.cos(p) * math.sin(a), r * math.sin(p)) for p, a in ((p0, a0), (p0, a1), (p1, a1), (p1, a0))]
            f = [(0, 1, 2, 3)] if j < rows - 1 else [(0, 1, 2)]
            c = Vector((math.cos((a0 + a1) / 2), math.sin((a0 + a1) / 2), 0.6))
            m.add(v[:4 if j < rows - 1 else 3], f, green, smooth=False, M=T, hint=c)
            if lod < 2:
                m.add([tuple(q * 0.97 for q in p) for p in v[:4 if j < rows - 1 else 3]], f, inner, smooth=False, M=T, hint=-c)
        if lod == 0 and i % 3 == 0 and not lit:
            m.tube([(T @ Vector((r * 1.01 * math.cos(p) * math.cos(a0), r * 1.01 * math.cos(p) * math.sin(a0), r * 1.01 * math.sin(p))), 0.045) for p in [math.pi / 2 * j / 6 for j in range(7)]], _bronze(), n=4)
    m.lathe([(r - 0.05, -0.02), (r + 0.12, -0.02), (r + 0.12, 0.16), (r - 0.05, 0.16)], _bronze(), n=n, M=T, loop=True, smooth=False)
    P.ball(m, T @ Vector((0, 0, r + 0.12)), 0.2, _bronze(), n=8, rings=5)
    d = Vector((math.cos(slot) * 0.78, math.sin(slot) * 0.78, 0.62)).normalized()
    c = T @ Vector((0, 0, 0.55))
    m.tube([(tuple(c + d * q), w) for q, w in ((0.2, 0.2), (1.9, 0.2), (1.9, 0.25), (2.3, 0.25), (2.3, 0.2), (3.7, 0.18), (3.7, 0.24), (3.95, 0.24))], _bronze(), n=(12, 7, 5)[lod], cap_end=True, smooth=lod == 0)
    F.solid(b, (-2.75, cy - 2.75, z - 0.3), (2.75, cy + 2.75, z + 3.4))
    b.end = z + 0.95 + r + 0.3
    F.sign(b, g + 3.05, w=1.6, h=0.38)
    for x in (-1.75, 1.75, -4.4, 4.4):
        _globe(b, x, b.front - 0.62, g + 3.45)
    # a gnomon on the terrace: a dial of stone, its bronze blade
    x, y = -4.9, b.front - 1.25
    m.taper((x, y), g, g + 0.75, (0.7, 0.7), (0.5, 0.5), S.face, skip=('bottom',))
    M = Matrix.Translation((x, y, g + 0.86)) @ Matrix.Rotation(math.radians(38), 4, 'X')
    m.lathe([(0, -0.09), (0.62, -0.09), (0.62, 0.05), (0, 0.05)], S.dressed, n=(20, 10, 6)[lod], M=M, smooth=False)
    if lod < 2:
        P.pole(m, M @ Vector((0, 0, 0.02)), M @ Vector((0, 0, 0.62)), 0.022, _bronze(), n=5)
        for k in range(12 if lod == 0 else 0):
            t = M @ kit.rot_z(30 * k)
            m.box((-0.012, 0.44, 0.05), (0.012, 0.58, 0.062), _bronze(), M=t, skip=('bottom',))
    F.solid(b, (x - 0.62, y - 0.62, g), (x + 0.62, y + 0.62, g + 1.3))
    b.things.append(LS._thing('sundial', 'look', (x, y, g + 0.95), (x + 0.1, y - 1.2, g), 180))
    F.bench(b, 4.6, b.front - 0.45, g, w=1.8)
    b.things.append(LS._thing('bench', 'sit', (4.6, b.front - 0.45, g + 0.47), (4.6, b.front - 1.05, g), 0))
    F.patches(b, 5, shade=0.9)
    return F.done(b)


def chart_hall(spec, lod=0):
    """The chart hall and archive: two storeys, and on the ridge a bronze ring as high as the roof it stands on, nine balls round it,
    for the nine stars the sect is named after."""
    b = _up(spec, lod)
    m, S, g, (cx, cy), (w, d), z = b.m, b.S, b.g, b.sh.at, (b.sh.w, b.sh.d), b.end
    X = Matrix.Translation((0, cy, z + 2.15)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    m.box((-1.0, cy - 0.45, z - 0.35), (1.0, cy + 0.45, z + 0.3), S.dressed, skip=('bottom',))
    _hoop(m, X, 1.95, 0.17, lod)
    _hoop(m, X, 1.2, 0.09, lod) if lod < 2 else None
    for k in range(9):
        a = math.pi / 2 + TAU * k / 9
        P.ball(m, X @ Vector((1.87 * math.cos(a), 1.87 * math.sin(a), 0)), 0.24, G.lit(SKYLIT) if k else P.flat(P.BRASS, name='kitGilt'), n=(10, 6, 4)[lod], rings=(6, 4, 2)[lod])
        if lod == 0 and k % 3 == 0:
            m.strut(X @ Vector((0.2 * math.cos(a), 0.2 * math.sin(a), 0)), X @ Vector((1.8 * math.cos(a), 1.8 * math.sin(a), 0)), 0.05, 0.05, _bronze())
    F.solid(b, (-2.1, cy - 0.45, z - 0.3), (2.1, cy + 0.45, z + 4.3))
    b.end = z + 4.4
    F.sign(b, g + 3.6, w=2.6, h=0.6)
    for x in (-6.2, -3.3, -1.75, 1.75, 3.3, 6.2):
        _globe(b, x, b.front - 0.8, g + 4.35, r=0.17)
    e, f = w / 2 - 0.2, d / 2 - 0.2
    for s in (-1, 1):
        for p, q in (((s * (w * 0.31), -f), (s * e, -f)), ((s * e, -f), (s * e, -d * 0.31)), ((s * e, d * 0.31), (s * e, f)), ((s * (w * 0.31), f), (s * e, f))):  # open to every point of the terrace
            L._balustrade(m, S, min(p, q), max(p, q), g, lod) if lod < 2 else None
            F.solid(b, (min(p[0], q[0]) - 0.12, min(p[1], q[1]) - 0.12, g), (max(p[0], q[0]) + 0.12, max(p[1], q[1]) + 0.12, g + 0.95))
        q = (s * (w / 2 + d * 0.31 * 0.72 * 0.45), 0.0)  # a small sphere out on each side point
        m.lathe([(0.55, 0), (0.42, 0.5), (0.5, 0.62), (0, 0.62)], S.face, n=(12, 8, 6)[lod], M=Matrix.Translation((*q, g)), smooth=False)
        sphere(m, (*q, g + 1.5), 0.62, lod, turn=40 * s)
        F.solid(b, (q[0] - 0.55, -0.55, g), (q[0] + 0.55, 0.55, g + 2.1))
        b.things.append(LS._thing(f'smallSphere{int(s > 0)}', 'look', (*q, g + 1.4), (q[0] - s * 1.15, 0, g), 90 * s))
        _urn(b, s * 2.1, b.front - 1.3, 1.2)
    return F.done(b)


# -- Seventy Gates garden ------------------------------------------------------------------------------------------------------------------

LEAVES = ('#546e46', '#688353', '#445c3b')
HEDGE = 2.9


def _hedge(m, rnd, x0, x1, y0, y1, lod, ends='LR', h=HEDGE):
    """A clipped wall of yew: straight faces that are not quite straight, every facet its own green, sprays standing out of it."""
    mats = [P.flat(c, name='yew%d' % i) for i, c in enumerate(LEAVES)]
    if lod == 2:
        m.taper(((x0 + x1) / 2, (y0 + y1) / 2), -0.3, h, (x1 - x0, y1 - y0), (x1 - x0, (y1 - y0) * 0.88), mats[0], skip=('bottom',))
        return
    g = 0.42 if lod == 0 else 1.0
    seen, wob = {}, 0.04 if lod == 0 else 0.03

    def at(x, y, z):  # the same place gives the same point, whichever face asks; what meets the next piece keeps its line
        key = (round(x, 3), round(y, 3), round(z, 3))
        if key not in seen:
            k = 0.0 if (abs(x - x0) < 1e-4 and 'L' not in ends) or (abs(x - x1) < 1e-4 and 'R' not in ends) or z < 0 else 1.0
            pull = 0.05 * max(0, z) / h
            yy = y + (pull if y < (y0 + y1) / 2 else -pull)
            seen[key] = (x + k * rnd.uniform(-wob, wob), yy + k * rnd.uniform(-wob, wob), z + k * rnd.uniform(-wob, wob) * (1 if z > h - 0.01 else 1.6))
        return seen[key]

    def sheet(o, u, v, nu, nv, out):
        for i in range(nu):
            for j in range(nv):
                q = [at(*(o + u * a / nu + v * b / nv)) for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]
                low = j < nv * 0.3 and abs(out[2]) < 0.5
                m.add(q, [(0, 1, 2), (0, 2, 3)] if (i + j) % 2 else [(0, 1, 3), (1, 2, 3)], mats[2 if low and rnd.random() < 0.7 else rnd.choice((0, 0, 1, 0, 2)) if out[2] < 0.5 else rnd.choice((0, 1, 1))], smooth=False, hint=out)
    X, Y, Z = Vector((x1 - x0, 0, 0)), Vector((0, y1 - y0, 0)), Vector((0, 0, h - 0.1))
    nx, ny, nz = max(1, round(X.x / g)), max(1, round(Y.y / g)), max(2, round(h / g))
    o = Vector((x0, y0, 0.1))
    sheet(o, X, Z, nx, nz, (0, -1, 0))
    sheet(o + Y, X, Z, nx, nz, (0, 1, 0))
    if lod == 0 or 'L' in ends:
        sheet(o, Y, Z, ny, nz, (-1, 0, 0))
    if lod == 0 or 'R' in ends:
        sheet(o + X, Y, Z, ny, nz, (1, 0, 0))
    sheet(o + Z, X, Y, nx, ny, (0, 0, 1))
    area = (x1 - x0) * h * 2
    for _ in range(int(area * (13 if lod == 0 else 2))):  # sprays: small blades lying on the face, none the same way
        s, big = rnd.choice((-1, 1)), 1.0 if lod == 0 else 2.2
        z = rnd.uniform(0.1, h - 0.05)
        c = Vector((rnd.uniform(x0 + 0.2, x1 - 0.2), (y0 - 0.02 if s < 0 else y1 + 0.02) - s * 0.05 * z / h, z))
        t = rnd.uniform(0.2, math.pi - 0.2)
        u = Vector((math.cos(t), s * rnd.uniform(0.1, 0.5), math.sin(t))).normalized() * rnd.uniform(0.1, 0.17) * big
        v = u.cross(Vector((0, s, 0))).normalized() * rnd.uniform(0.045, 0.075) * big
        m.add([c - u, c - u * 0.1 - v, c + u, c - u * 0.1 + v], [(0, 1, 2, 3)], mats[rnd.choice((0, 1, 1, 2))], smooth=False, hint=(0, s, 0.2))


def _kerb(m, S, cols, x0, x1, y0, y1, lod):
    m.box((x0, y0, -0.8), (x1, y1, 0.16), S.dressed, skip=('bottom',)) if lod < 2 else None
    cols.append(((x0, y0, -0.8), (x1, y1, 0.16)))


def star_hedge(spec, lod=0):
    """The maze: 'straight' (six metres), 'corner' (three and three, from its middle to -x and to +y), 'end' (a rounded pillar of
    stone one metre and a half on), 'gate' (a moon ring to walk through, in six metres of hedge). Each arm's end lies on its cell's edge."""
    look, S, m, rnd, cols, part = Look(), _S(), kit.Model(L._name(spec, lod)), random.Random(spec['seed']), [], spec['part']
    a, k = 0.55, 0.72  # half the hedge's thickness, half its kerb's

    def arm(x0, x1, ends=''):
        _hedge(m, rnd, x0, x1, -a, a, lod, ends)
        cols.append(((x0, -a - 0.05, 0), (x1, a + 0.05, HEDGE)))
    if part == 'straight':
        _kerb(m, S, cols, -3, 3, -k, k, lod)
        arm(-3, 3)
    elif part == 'corner':
        _kerb(m, S, cols, -3, k, -k, k, lod)
        m.box((-k, k, -0.8), (k, 3, 0.16), S.dressed, skip=('bottom', 'front')) if lod < 2 else None
        cols += [((-k, k, -0.8), (k, 3, 0.16)), ((-a - 0.05, a, 0), (a + 0.05, 3, HEDGE))]
        arm(-3, a, 'R')
        whole = m
        part_ = kit.Model('arm')  # the other arm, drawn along x and turned
        _hedge(part_, rnd, a - 0.05, 3, -a, a, lod, '')
        import mire
        mire._graft(whole, part_, kit.rot_z(90))
    elif part == 'end':
        _kerb(m, S, cols, -1.5, 1.0, -k, k, lod)
        arm(-1.5, 0.45)
        n = (18, 10, 6)[lod]
        M = Matrix.Translation((0.45, 0, 0))
        m.lathe([(0.66, 0), (0.66, 0.3), (0.58, 0.36), (0.56, 2.72), (0.7, 2.8), (0.7, 2.98), (0.4, 3.1), (0, 3.1)], S.face, n=n, M=M, smooth=False)
        cols.append(((-0.2, -0.66, 0), (1.1, 0.66, 3.1)))
        P.ball(m, (0.45, 0, 3.4), 0.36, _bronze(), n=(12, 7, 5)[lod], rings=(8, 5, 3)[lod])
        if lod == 0:
            _hoop(m, Matrix.Translation((0.45, 0, 3.4)) @ Matrix.Rotation(0.41, 4, 'X'), 0.52, 0.045, 0)
    else:
        ri, ro, zc, t, n = 1.45, 1.95, 1.3, 0.62, (32, 16, 10)[lod]
        _kerb(m, S, cols, -3, 3, -k, k, lod)
        X = Matrix.Translation((0, 0, zc + 0.16)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
        m.lathe([(ri, -t), (ro, -t), (ro, t), (ri, t)], S.dressed, n=n, M=X, loop=True, smooth=False)
        if lod < 2:
            for s in (-1, 1):
                m.lathe([(ri + 0.12, s * t), (ri + 0.12, s * (t + 0.04)), (ri + 0.22, s * (t + 0.04)), (ri + 0.22, s * t)], _bronze(), n=n, M=X, smooth=False)
        for s in (-1, 1):
            x0, x1 = sorted((s * 1.62, s * 3))
            arm(x0, x1, '')
            cols.append(((min(s * 1.4, s * 1.7), -t, 0.16), (max(s * 1.4, s * 1.7), t, HEDGE)))
            cols.append(((min(s * 1.05, s * 1.45), -t, 1.95 + 0.16), (max(s * 1.05, s * 1.45), t, HEDGE)))
        cols.append(((-1.1, -t, 2.75), (1.1, t, 3.4)))
        P.ball(m, (0, 0, zc + 0.16 + ro + 0.2), 0.26, G.lit(SKYLIT), n=(10, 6, 4)[lod], rings=(6, 4, 2)[lod])
    return L._out(m, cols, 3.7)


def heart(spec, lod=0):
    """The heart of the garden: nine posts in a ring and a round roof, open to every way in; in the middle a table with the garden
    itself on it, its hedges as high as a finger, and a bead that is where you are."""
    look, S, m, cols = Look(), _S(), kit.Model(L._name(spec, lod)), []
    r, g = spec['w'] / 2 - 0.6, 0.62
    z = 0.0
    for i, (q, top) in enumerate(((r + 0.6, 0.2), (r + 0.25, 0.41), (r - 0.1, g))):
        sect._round(m, q, -0.9 if i == 0 else z - 0.05, top, (S.base, S.face, S.dressed)[i], lod)
        cols += sect._round_cols(q, -0.9 if i == 0 else z, top)
        z = top
    k, h = r - 0.75, 3.3
    ring = [(k * math.cos(TAU * (j + 0.5) / 9 - math.pi / 2), k * math.sin(TAU * (j + 0.5) / 9 - math.pi / 2)) for j in range(9)]
    for x, y in ring:
        m.lathe([(0.27, 0), (0.27, 0.14), (0.19, 0.2)], S.dressed, n=8, M=Matrix.Translation((x, y, g)), smooth=False) if lod == 0 else None
        m.lathe([(0.15, 0), (0.13, h)], look.frame['Z'], n=(10, 6, 4)[lod], M=Matrix.Translation((x, y, g)), smooth=lod == 0)
        cols.append(((x - 0.17, y - 0.17, g), (x + 0.17, y + 0.17, g + h)))
    for p, q in zip(ring, ring[1:] + ring[:1]):
        if lod < 2:
            m.strut((*p, g + h - 0.12), (*q, g + h - 0.12), 0.24, 0.16, look.frame['X'])
            m.strut((*p, g + h - 0.62), (*q, g + h - 0.62), 0.12, 0.1, look.frame['X'])
        mid = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
        _globe(F.NS(m=m, lod=lod), *mid, g + h - 0.62, r=0.13, drop=0.12)
    end = _cone(m, look, (0, 0), k + 1.15, g + h - 0.22, 2.7, lod, n=36, ribs=18, ball=0.0)
    sphere(m, (0, 0, end + 0.62), 0.62, lod, turn=15)
    cols.append(((-k - 0.5, -k - 0.5, g + h - 0.2), (k + 0.5, k + 0.5, end)))
    if lod < 2:  # nine lines from the posts to the middle
        for x, y in ring:
            u = Vector((x, y)).normalized()
            _flat(m, tuple(u * 1.3), tuple(u * (k - 0.35)), 0.06, g + 0.006, G.dot(LINE))
        m.lathe([(1.3, 0.008), (1.22, 0.008)], G.dot(LINE), n=28 if lod == 0 else 14, M=Matrix.Translation((0, 0, g)), hint=(0, 0, 1))
    n = (24, 12, 8)[lod]
    m.lathe([(0, 0), (0.6, 0), (0.45, 0.16), (0.4, 0.6), (0.95, 0.74), (0.95, 0.86), (0, 0.86)], S.face, n=n, M=Matrix.Translation((0, 0, g)), smooth=False)
    cols.append(((-0.8, -0.8, g), (0.8, 0.8, g + 0.9)))
    if lod == 0:
        yew = P.flat(LEAVES[0], name='yew0')
        for j, q in enumerate((0.34, 0.52, 0.7, 0.86)):  # the garden in small: rings of hedge with a gap each
            for i in range(14):
                if (i * 3 + j * 5) % 14 in (0, 1):
                    continue
                a0, a1 = TAU * i / 14, TAU * (i + 1) / 14
                m.strut((q * math.cos(a0), q * math.sin(a0), g + 0.89), (q * math.cos(a1), q * math.sin(a1), g + 0.89), 0.05, 0.07, yew)
        P.ball(m, (0.12, -0.1, g + 0.91), 0.05, G.lit(SKYLIT), n=8, rings=5)
    things = [LS._thing('gardenInSmall', 'read', (0, 0, g + 0.9), (0, -1.35, g), 180)]
    for i, a in enumerate((150, 30)):  # two stone seats
        x, y = 1.95 * math.cos(math.radians(a)), 1.95 * math.sin(math.radians(a))
        m.lathe([(0, 0), (0.24, 0), (0.3, 0.2), (0.24, 0.42), (0, 0.42)], S.face, n=(12, 8, 5)[lod], M=Matrix.Translation((x, y, g)), smooth=False)
        cols.append(((x - 0.26, y - 0.26, g), (x + 0.26, y + 0.26, g + 0.42)))
        things.append(LS._thing(f'heartSeat{i}', 'sit', (x, y, g + 0.42), (x * 0.99, y - 0.65, g), 90 if a > 90 else -90))
    return L._out(m, cols, end + 1.3, things=things)


# -- the array works --------------------------------------------------------------------------------------------------------------------------

def craft_house(spec, lod=0):
    """One shell, three crafts. Flags: nine poles on the roof, their flags at nine heights. Discs: a kiln's stack, and a disc taller than
    a man set up to cool. Puppets: a row of stone guards on the terrace and a crane over them."""
    b, craft = _up(spec, lod), spec['craft']
    m, look, S, g, y, cy = b.m, b.look, b.S, b.g, b.front, b.sh.at[1]
    F.sign(b, g + 2.86, w=1.6, h=0.36)
    for x in (-1.5, 1.5):
        _globe(b, x, y - 0.6, g + 3.05)
    z = b.end
    m.box((-1.42, cy - 1.42, z - 0.3), (1.42, cy + 1.42, z + 0.1), look.frame['X'], skip=('bottom',))
    if craft == 'flags':
        cloths = ('#7a3b34', '#3f5873', '#a8864a')
        spots = [(-1.1, -1.1), (0, -1.1), (1.1, -1.1), (-1.1, 0), (0, 0), (1.1, 0), (-1.1, 1.1), (0, 1.1), (1.1, 1.1)]
        for k, (x, q) in enumerate(spots):
            h = 2.2 + 0.42 * ((k * 4) % 9)
            P.pole(m, (x, cy + q, z), (x, cy + q, z + h + 0.25), 0.045, look.wood['Z'], n=6 if lod == 0 else 4)
            fab = kit.painted('kitCloth' + cloths[k % 3].lstrip('#'), cloths[k % 3], scale=3, depth=0.08)
            n = (7, 3, 1)[lod]
            pts = [(x + 0.05 + 0.95 * i / n, cy + q + 0.13 * math.sin(2.4 * i / n + k) * (i / n), z + h - 0.07 * math.sin(3 * i / n)) for i in range(n + 1)]
            v = [p for p in pts] + [(p[0], p[1] + 0.012, p[2] - 0.62 + 0.3 * i / n) for i, p in enumerate(pts)]
            f = [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]
            m.add(v, f, fab, smooth=lod == 0, hint=(0, -1, 0))
            m.add([(p[0], p[1] + 0.006, p[2]) for p in v], f, fab, smooth=lod == 0, hint=(0, 1, 0))
        F.solid(b, (-1.42, cy - 1.42, z - 0.3), (1.42, cy + 1.42, z + 4.5))
        b.end = z + 5.9
        if lod < 2:  # cloth on a trestle outside, poles stacked against the wall
            for s in (-1, 1):
                m.strut((-3.4 + s * 0.8, y - 0.95, g), (-3.4 + s * 0.8, y - 0.6, g + 1.25), 0.06, 0.06, look.wood['Z'])
                m.strut((-3.4 + s * 0.8, y - 0.3, g), (-3.4 + s * 0.8, y - 0.55, g + 1.25), 0.06, 0.06, look.wood['Z'])
            m.box((-4.35, y - 0.61, g + 1.2), (-2.45, y - 0.55, g + 1.26), look.wood['X'])
            for k, c in enumerate(cloths):
                q, fab = -4.1 + 0.55 * k, kit.painted('kitCloth' + c.lstrip('#'), c, scale=3, depth=0.08)
                m.box((q, y - 0.63, g + 0.55 + 0.1 * (k % 2)), (q + 0.46, y - 0.615, g + 1.275), fab)
                m.box((q, y - 0.545, g + 0.6), (q + 0.46, y - 0.53, g + 1.275), fab)
                m.box((q, y - 0.615, g + 1.262), (q + 0.46, y - 0.545, g + 1.275), fab)
            for k in range(6 if lod == 0 else 2):
                P.pole(m, (3.2 + 0.12 * k, y - 0.55 + 0.03 * (k % 2), g), (3.3 + 0.1 * k, y - 0.1, g + 2.5), 0.03, look.wood['Z'], n=5)
        F.solid(b, (-4.4, y - 0.98, g), (-2.4, y - 0.28, g + 1.27))
        F.solid(b, (3.1, y - 0.6, g), (3.95, y, g + 2.4))
        b.things.append(LS._thing('flagTrestle', 'work', (-3.4, y - 0.6, g + 1.1), (-3.4, y - 1.65, g), 180))
    elif craft == 'discs':
        sphere(m, (0, cy, z + 1.1), 0.8, lod)
        F.solid(b, (-0.9, cy - 0.9, z), (0.9, cy + 0.9, z + 2.0))
        b.end = z + 2.1
        F.chimney(b, 3.0, cy + 4.3, g, 8.4, w=1.05)
        x = -3.5
        M = Matrix.Translation((x, y - 0.75, g + 1.42)) @ Matrix.Rotation(math.radians(78), 4, 'X')
        _disc(m, M, 1.22, lod, thick=0.12)
        if lod < 2:
            for s in (-1, 1):
                m.box((x + s * 0.7 - 0.09, y - 1.05, g), (x + s * 0.7 + 0.09, y - 0.25, g + 0.22), look.wood['Y'], skip=('bottom',))
                m.strut((x + s * 0.7, y - 0.3, g + 0.15), (x + s * 0.7, y - 0.42, g + 1.7), 0.1, 0.1, look.wood['Z'])
        F.solid(b, (x - 1.25, y - 1.08, g), (x + 1.25, y - 0.25, g + 2.6))
        for k in range(3):  # small ones, stacked flat
            _disc(m, Matrix.Translation((3.5 + 0.03 * k, y - 0.75 - 0.02 * k, g + 0.1 * k)), 0.5 - 0.05 * k, 1 if k < 2 else lod, thick=0.09)
        F.solid(b, (3.0, y - 1.25, g), (4.0, y - 0.25, g + 0.3))
        F.logs(b, -2.6, 1.8, cy + 3.95, cy + 4.65, g, rows=5)
        b.things.append(LS._thing('greatDisc', 'look', (x, y - 0.8, g + 1.4), (x, y - 1.95, g), 180))
    else:
        sphere(m, (0, cy, z + 1.0), 0.7, lod)
        F.solid(b, (-0.8, cy - 0.8, z), (0.8, cy + 0.8, z + 1.8))
        b.end = z + 1.9
        for k, x in enumerate((-4.5, -3.2, 3.2, 4.5)):  # stone guards: two done, one without its head, one still half a block
            _guard(m, S, Matrix.Translation((x, y - 0.95, g)), lod, ('whole', 'headless', 'block', 'whole')[k])
            F.solid(b, (x - 0.42, y - 1.3, g), (x + 0.42, y - 0.6, g + 2.0))
        b.things.append(LS._thing('stoneGuard', 'look', (-4.5, y - 0.95, g + 1.4), (-4.5, y - 2.0, g), 180))
        x, q = -6.3, cy + 0.4  # the crane beside the house
        if lod < 2:
            m.box((x - 0.12, q - 0.12, g), (x + 0.12, q + 0.12, g + 3.9), look.wood['Z'], skip=('bottom',))
            m.strut((x, q + 0.9, g + 3.7), (x, q - 2.3, g + 4.2), 0.16, 0.16, look.wood['Y'])
            m.strut((x, q, g + 2.6), (x, q - 1.3, g + 3.95), 0.1, 0.1, look.wood['Y'])
            P.pole(m, (x, q - 2.1, g + 4.15), (x, q - 2.1, g + 0.95), 0.018, LS._iron(), n=4)
            m.box((x - 0.34, q - 2.42, g + 0.32), (x + 0.34, q - 1.78, g + 0.95), S.face)
            m.box((x - 0.05, q - 2.44, g + 0.3), (x + 0.05, q - 1.76, g + 0.97), LS._iron())
        F.solid(b, (x - 0.15, q - 0.15, g), (x + 0.15, q + 0.15, g + 3.9))
        F.solid(b, (x - 0.34, q - 2.42, g), (x + 0.34, q - 1.78, g + 1.0))
    F.patches(b, 5, shade=0.9)
    return F.done(b)


def _guard(m, S, M, lod, state='whole'):
    """A guard of stone, plain as a chess piece: skirts of a coat, hands folded on a staff."""
    n = (10, 6, 4)[lod]
    m.box((-0.42, -0.34, 0), (0.42, 0.34, 0.14), S.dressed, M=M, skip=('bottom',))
    if state == 'block':
        m.taper((0, 0), 0.14, 1.0, (0.62, 0.48), (0.5, 0.38), S.face, M=M, skip=('bottom',))
        m.box((-0.36, -0.28, 1.0), (0.36, 0.28, 1.9), S.face, M=M)
        return
    m.lathe([(0.31, 0.14), (0.24, 0.62), (0.2, 0.98), (0.27, 1.3), (0.2, 1.5), (0.08, 1.54), (0, 1.54)], S.face, n=n, M=M @ Matrix.Diagonal((1.15, 0.82, 1, 1)), smooth=lod == 0)
    if state == 'whole':
        P.ball(m, M @ Vector((0, 0, 1.7)), 0.15, S.face, n=n, rings=(7, 4, 3)[lod])
        m.lathe([(0.17, 1.76), (0.17, 1.8), (0.06, 1.93), (0, 1.95)], S.dressed, n=n, M=M, smooth=False)
    if lod < 2:
        P.pole(m, M @ Vector((0, -0.31, 0.14)), M @ Vector((0, -0.31, 1.75)), 0.03, _bronze(), n=5)
        for s in (-1, 1):
            P.pole(m, M @ Vector((s * 0.29, 0, 1.32)), M @ Vector((s * 0.33, -0.12, 1.02)), 0.075, S.face, n=6)
            P.pole(m, M @ Vector((s * 0.33, -0.12, 1.02)), M @ Vector((s * 0.03, -0.3, 1.1)), 0.06, S.face, n=6)


def test_ground(spec, lod=0):
    """Where a formation is tried: a round floor sunk two steps under its rim, eight lines to eight stones and a ninth stone in the
    middle, sockets for flags, and one quarter of it burnt black by something that worked too well."""
    look, S, m, rnd, cols = Look(), _S(), kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []
    R, g, n = spec['w'] / 2 - 0.5, 0.5, (40, 20, 12)[lod]
    m.lathe([(R + 0.35, -1.0), (R + 0.35, g - 0.16), (R + 0.45, g - 0.16), (R + 0.45, g), (R - 0.9, g), (R - 0.9, g * 0.66), (R - 1.4, g * 0.66), (R - 1.4, g * 0.3), (0, g * 0.3)], S.dressed, n=n, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)) * (1 if math.hypot(c.x, c.y) > R else -1) * 0.2 + Vector((0, 0, 1 if abs(c.z - g) < 0.01 or abs(c.z - g * 0.66) < 0.01 or abs(c.z - g * 0.3) < 0.01 else 0)))
    f = g * 0.3
    cols.append(((-R, -R, -1.0), (R, R, f)))
    for k in range(24):  # the rim in boxes, open to walk over on all sides: half a metre is a step or two
        a = TAU * (k + 0.5) / 24
        for q0, q1, top in ((R - 0.9, R + 0.4, g), (R - 1.4, R - 0.9, g * 0.66)):
            x, y, w = (q0 + q1) / 2 * math.cos(a), (q0 + q1) / 2 * math.sin(a), (q1 - q0) / 2
            hx, hy = abs(math.cos(a)) * w + abs(math.sin(a)) * q1 * 0.1, abs(math.sin(a)) * w + abs(math.cos(a)) * q1 * 0.1
            cols.append(((x - hx, y - hy, -0.6), (x + hx, y + hy, top)))
    for s, c in ((0, 0), (180, 0)):
        M = kit.rot_z(s)
        for j in range(2):
            lo, hi = (-1.5, -R - 0.44 - 0.36 * (j + 1), -0.8), (1.5, -R - 0.43 - 0.36 * j, g * (2 - j) / 3)
            m.box(lo, hi, S.face, M=M, skip=('bottom',))
            cols.append(LS._turned(M, lo, hi))
    bronze, line, z = _bronze(), G.dot(LINE), f + 0.006
    burnt = P.flat('#4a4a48')
    a0, a1, q1 = math.radians(18), math.radians(80), R - 1.55
    k = (12, 6, 3)[lod]
    rim = [(q1 * (0.86 + 0.14 * math.sin(i * 2.3)) * math.cos(a0 + (a1 - a0) * i / k), q1 * (0.86 + 0.14 * math.sin(i * 2.3)) * math.sin(a0 + (a1 - a0) * i / k), z) for i in range(k + 1)]
    m.add([(0.9 * math.cos((a0 + a1) / 2), 0.9 * math.sin((a0 + a1) / 2), z)] + rim, [(0, i + 1, i + 2) for i in range(k)], burnt, smooth=False, hint=(0, 0, 1))
    things = []
    if lod < 2:
        for q, w in ((R - 1.9, 0.09), (2.2, 0.07)):
            m.lathe([(q, z - f + 0.004), (q - w, z - f + 0.004)], line, n=n, M=Matrix.Translation((0, 0, f)), smooth=False, hint=(0, 0, 1))
    for j in range(9):
        a = TAU * j / 8
        x, y = (0.0, 0.0) if j == 8 else ((R - 1.9 - 0.045) * math.cos(a + math.pi / 8), (R - 1.9 - 0.045) * math.sin(a + math.pi / 8))
        h = 1.15 if j == 8 else 0.85
        m.lathe([(0.34, 0), (0.3, 0.12), (0.2, 0.16), (0.17, h - 0.1), (0.24, h), (0, h)], S.face, n=(10, 6, 4)[lod], M=Matrix.Translation((x, y, f)), smooth=False)
        P.ball(m, (x, y, f + h + 0.1), 0.15, G.lit(SKYLIT) if j in (8, 2, 5) else bronze, n=(10, 6, 4)[lod], rings=(6, 4, 2)[lod])
        cols.append(((x - 0.25, y - 0.25, f), (x + 0.25, y + 0.25, f + h + 0.2)))
        if j < 8 and lod < 2:
            u = Vector((x, y)).normalized()
            _flat(m, tuple(u * 2.2), tuple(u * (R - 2.35)), 0.06, z + 0.008, line)
        if j in (0, 3):  # two flags left standing in their sockets
            v = Vector((x, y)).normalized()
            px, py = x * 0.8, y * 0.8
            P.pole(m, (px, py, f), (px, py, f + 2.5), 0.03, look.wood['Z'], n=5)
            c = ('#7a3b34', '#3f5873')[j == 3]
            fab = kit.painted('kitCloth' + c.lstrip('#'), c, scale=3, depth=0.08)
            m.box((px + 0.03, py - 0.008, f + 1.8), (px + 0.75, py + 0.008, f + 2.42), fab)
            cols.append(((px - 0.05, py - 0.05, f), (px + 0.05, py + 0.05, f + 2.5)))
            if lod == 0:
                m.lathe([(0.13, 0), (0.1, 0.09), (0, 0.09)], bronze, n=10, M=Matrix.Translation((px, py, f)), smooth=False)
            things.append(LS._thing(f'flagSocket{int(j == 3)}', 'place', (px, py, f + 1.2), (px - v.x * 0.8, py - v.y * 0.8, f), 0))
    things.append(LS._thing('ninthStone', 'work', (0, 0, f + 1.2), (0, -1.0, f), 180))
    return L._out(m, cols, f + 2.6, things=things)


# -- the Master's court --------------------------------------------------------------------------------------------------------------------------

def master_tower(spec, lod=0):
    """Three storeys of pale stone, each smaller, a round roof on the last and a crown of nine hoops that no longer turn. What a hundred
    years have left at her door has not been moved: boxes with their cords tied, lamps gone cold, leaves."""
    b = _up(spec, lod)
    m, look, S, g, (cx, cy), y = b.m, b.look, b.S, b.g, b.sh.at, b.front
    z = b.end
    m.box((-2.95, cy - 2.95, z - 0.02), (2.95, cy + 2.95, z + 0.2), S.dressed)
    end = _cone(m, look, (0, cy), 4.55, z + 0.2, 3.1, lod, n=36, ribs=16, ball=0)
    P.pole(m, (0, cy, end - 0.2), (0, cy, end + 3.1), 0.09, _bronze(), n=8 if lod == 0 else 4)
    for k in range(9 if lod < 2 else 3):
        j = k if lod < 2 else k * 4
        _hoop(m, Matrix.Translation((0, cy, end + 0.2 + 0.3 * j)) @ Matrix.Rotation(0.12 * math.sin(j * 1.7), 4, 'X'), 0.95 - 0.085 * j, 0.08, max(lod, 1))
    P.ball(m, (0, cy, end + 3.2), 0.2, P.flat(P.BRASS, name='kitGilt'), n=8, rings=5)
    F.solid(b, (-2.9, cy - 2.9, z), (2.9, cy + 2.9, end))
    b.end = end + 3.4
    if lod < 2:  # a vine that has had the time to go up two storeys
        stem, green = P.flat('#6a5a48'), [P.flat(c, name='yew%d' % i) for i, c in enumerate(LEAVES)]
        rnd = b.rnd
        for x0, tall, lean in ((-4.2, 3.1, 0.25), (-3.6, 2.5, -0.1), (3.9, 2.75, -0.2)):
            pts = [Vector((x0 + lean * t * 3 + 0.12 * math.sin(6 * t + x0), y - 0.05 - 0.02 * math.sin(9 * t), g + tall * t)) for t in [i / 8 for i in range(9)]]
            m.tube([(tuple(p), 0.035 * (1.15 - i / 9)) for i, p in enumerate(pts)], stem, n=4)
            for i in range(70 if lod == 0 else 14):
                p = pts[0].lerp(pts[-1], 0) if False else pts[min(8, int(rnd.random() * 9))] + Vector((rnd.uniform(-0.55, 0.55), -0.03, rnd.uniform(-0.25, 0.3)))
                if p.z > g + 3.05 or p.z < g + 0.15:
                    continue
                G.leaf(m, tuple(p), (rnd.uniform(-1, 1), -0.45, 0), 0.2 if lod == 0 else 0.4, 0.15 if lod == 0 else 0.3, green[rnd.randrange(3)], droop=0.7, rise=0.2, parts=1)
    # what was left for her
    boxes = [(-1.55, 0.6, 0.42, 0.34), (-1.5, 0.52, 0.34, 0.26), (-2.35, 0.55, 0.5, 0.4), (1.6, 0.58, 0.46, 0.3), (2.3, 0.62, 0.38, 0.44), (1.62, 0.56, 0.36, 0.22)]
    at = {}
    for k, (x, q, w, h) in enumerate(boxes):
        z0 = at.get(round(x), 0.0)
        if lod < 2:
            c = P.flat(('#7a5a3a', '#6b2f2a', '#8a6238')[k % 3])
            M = Matrix.Translation((x, y - q - 0.1, g + z0)) @ kit.rot_z(9 * ((k * 5) % 5 - 2))
            m.box((-w / 2, -w * 0.4, 0), (w / 2, w * 0.4, h), c, M=M, skip=('bottom',))
            if lod == 0:
                cord = G.dot('#d8cdb2')
                m.box((-0.02, -w * 0.4 - 0.008, 0), (0.02, w * 0.4 + 0.008, h + 0.008), cord, M=M, skip=('bottom',))
                m.box((-w / 2 - 0.008, -0.02, 0), (w / 2 + 0.008, 0.02, h + 0.006), cord, M=M, skip=('bottom',))
        at[round(x)] = z0 + h
    for s in (-1, 1):
        F.solid(b, (min(s * 1.25, s * 2.65), y - 1.0, g), (max(s * 1.25, s * 2.65), y - 0.3, g + 0.6))
    if lod == 0:
        for k in range(5):
            LS._cup(m, (-0.7 + 0.36 * k, y - 1.65 - 0.12 * (k % 2), g), False, s=1.4)
        dry = [G.dot(c) for c in ('#9a7a4a', '#8a5a3a', '#b08a46')]
        for k in range(70):  # leaves blown against the wall
            x = b.rnd.uniform(-4.6, 4.6)
            if abs(x) < 0.7:
                continue
            q = y - 0.2 - abs(b.rnd.gauss(0, 0.5))
            G.leaf(m, (x, q, g + 0.012 + 0.002 * (k % 9)), (b.rnd.uniform(-1, 1), b.rnd.uniform(-1, 1), 0), 0.15, 0.08, dry[k % 3], droop=0.0, rise=0.06, parts=1)
    b.things += [LS._thing('gifts', 'offer', (1.9, y - 0.65, g + 0.4), (1.9, y - 1.6, g), 180), LS._thing('coldLamps', 'light', (0, y - 1.7, g + 0.1), (0.1, y - 2.35, g), 180)]
    return F.done(b)


L.RECIPES.update({'starGate': star_gate, 'starGateHouse': gate_house, 'starTower': star_tower, 'instrumentHouse': instruments, 'chartHall': chart_hall, 'starHedge': star_hedge, 'heartPavilion': heart,
                  'starCraftHouse': craft_house, 'starTestGround': test_ground, 'masterTower': master_tower})


def _row(name, recipe=None, **more):
    s = SHAPES[name]
    return name, round(s.w + 0.62 * 0.72 * s.d, 1), round(s.d + 0.62 * 0.72 * s.w, 1), dict({'land': recipe or name}, **more)


# name, footprint, recipe
BUILDINGS = [
    ('starGate', 11.0, 3.8, {'land': 'starGate', 'shut': False}),
    ('starGateFalse', 11.0, 3.8, {'land': 'starGate', 'shut': True}),
    _row('starGateHouse'),
    _row('starTower'),
    _row('instrumentHouse'),
    _row('chartHall'),
    ('starHedge', 6.0, 1.5, {'land': 'starHedge', 'part': 'straight'}),
    ('starHedgeCorner', 6.0, 6.0, {'land': 'starHedge', 'part': 'corner'}),
    ('starHedgeEnd', 3.0, 1.5, {'land': 'starHedge', 'part': 'end'}),
    ('starHedgeGate', 6.0, 1.5, {'land': 'starHedge', 'part': 'gate'}),
    ('heartPavilion', 9.6, 9.6, {'land': 'heartPavilion'}),
    _row('starFlagHouse', 'starCraftHouse', craft='flags'),
    _row('starDiscFoundry', 'starCraftHouse', craft='discs'),
    _row('starPuppetHouse', 'starCraftHouse', craft='puppets'),
    ('starTestGround', 17.0, 17.0, {'land': 'starTestGround'}),
    _row('masterTower'),
]
PROPS = []
