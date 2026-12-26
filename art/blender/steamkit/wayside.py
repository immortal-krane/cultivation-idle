"""What lies and stands by the way in every land: the first twenty pieces of the finish checklist but the houses (prep/KIT-D2.md, weathered.py).
A set of its own (--set wayside), so the shared sheet and every model that stands stay as they are.

Fronts look to -Y, metres, zero at the ground's middle, unless a piece says otherwise:
  sign*       hang from a wall: zero is where the arm leaves the wall, the arm runs to -Y.
  vineHang*   hang over an edge: zero is the edge, the vine falls to -Z.
  mouthFire*  stand before a mouth that is a flat board today: zero is the wall's face at the board's foot, in its middle.
  ditch*, fieldSluice  lie in a trench the land digs, 0.7 m deep and 2 m wide at the top: zero is the field's level.
  trunkBridge its ends rest on both banks at zero, the stream goes under its middle.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import parts as P
import kits
import country as C
import hotworks as H
import landmarks as L

UP = Vector((0, 0, 1))
MOSS, BARK, OLD, PALE = '#66743f', '#6b5743', '#8d8373', '#c2a273'
ROCK, STONE, WEED, SAND = '#8b887d', '#8d887c', '#4f5a34', '#c9b58a'


def T(x=0, y=0, z=0):
    return Matrix.Translation((x, y, z))


def turn(deg, axis='Z'):
    return Matrix.Rotation(math.radians(deg), 4, axis)


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='way' + tag + hexcol.lstrip('#'), bands=bands)


def bark(hexcol=BARK):
    return paint('Bark', hexcol, True)


def iron():
    return P.flat('#3a3633', name='hoopIron')


def lump(m, rnd, at, half, mat, n=7, rings=3, M=None):
    """A stone: a squashed ball with every point pushed about, sunk a little."""
    x, y, z = at
    v, top = [], []
    for j in range(rings + 1):
        a = -0.45 + (math.pi / 2 + 0.2) * j / rings
        for k in range(n):
            b, q = 2 * math.pi * k / n + 0.35 * j, rnd.uniform(0.82, 1.12)
            v.append((x + half[0] * math.cos(a) * math.cos(b) * q, y + half[1] * math.cos(a) * math.sin(b) * q, z + half[2] * math.sin(a) * rnd.uniform(0.9, 1.05)))
    f = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(rings) for k in range(n)]
    f += [tuple(range(n)), tuple(rings * n + k for k in range(n))]
    m.add(v, f, mat, smooth=False, M=M)


def leafy(m, at, along, wide, long_, mat, both=True):
    """One flat leaf from `at` along a direction, seen from both sides."""
    at, along = Vector(at), Vector(along).normalized()
    s = along.cross(UP)
    s = s.normalized() if s.length > 0.05 else Vector((1, 0, 0))
    v = [at, at + along * long_ * 0.45 - s * wide / 2, at + along * long_, at + along * long_ * 0.45 + s * wide / 2]
    n = s.cross(along)
    m.add(v, [(0, 1, 2, 3)], mat, smooth=False, hint=tuple(n))
    if both:
        m.add([p + n * 0.004 * (-1) for p in v], [(0, 1, 2, 3)], mat, smooth=False, hint=tuple(-n))


def grid(m, nx, ny, at, mat, hint=(0, 0, 1), smooth=True):
    """A sheet of nx by ny squares; at(u, v) gives its points."""
    v = [at(i / nx, j / ny) for j in range(ny + 1) for i in range(nx + 1)]
    m.add(v, [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)], mat, smooth=smooth, hint=hint)


# -- 1. shop signs: a thing for the trade, no letter ---------------------------------------------------------------------

def _arm(m):
    """An iron arm out from the wall with a curl under it and two short chains; the sign's head is at y -0.5, z -0.16."""
    fe = iron()
    m.box((-0.05, -0.03, -0.2), (0.05, 0, 0.12), fe)
    m.box((-0.018, -0.86, -0.02), (0.018, 0, 0.02), fe)
    m.tube([((0, -0.02, -0.17), 0.012), ((0, -0.13, -0.13), 0.012), ((0, -0.2, -0.02), 0.012)], fe, n=4)
    for y in (-0.36, -0.64):
        m.box((-0.007, y - 0.007, -0.16), (0.007, y + 0.007, -0.01), fe)
    m.box((-0.03, -0.7, -0.2), (0.03, -0.3, -0.155), P.timber(P.WOOD_DARK)['Y'])
    return T(0, -0.5, -0.2)


def sign_gourd(m, rnd):  # physic
    A = _arm(m)
    m.lathe([(0, -0.66), (0.12, -0.62), (0.19, -0.48), (0.14, -0.33), (0.07, -0.28), (0.12, -0.18), (0.08, -0.08), (0.025, -0.04), (0.02, 0)], paint('Gourd', '#b8863c'), n=10, M=A)
    m.lathe([(0.075, -0.3), (0.1, -0.28), (0.075, -0.26)], paint('Red', '#a03a2e'), n=10, M=A, loop=True)


def sign_cloth(m, rnd):  # cloth: three lengths over a rod
    A = _arm(m)
    for k, (tone, long_) in enumerate((('#a03a2e', 0.62), ('#d8c9a0', 0.5), ('#3f5873', 0.66))):
        y = -0.18 + 0.18 * k
        for s in (-1, 1):
            grid(m, 2, 4, lambda u, v, y=y, s=s, l=long_: tuple(A @ Vector((s * (0.012 + 0.03 * math.sin(math.pi * v)), y - 0.08 + 0.16 * u, -l * v + 0.02))), paint('Cloth', tone), hint=(s, 0, 0))


def sign_sword(m, rnd):  # the smith's, for blades
    A, steel, gilt = _arm(m), kit.painted('kitSteel', '#8f9aa0', scale=4, depth=0.1, rough=0.45), P.flat(P.BRASS, name='kitGilt')
    v = [(x, y, z) for z, w, t in ((-0.2, 0.05, 0.016), (-0.6, 0.042, 0.014)) for x, y in ((0, -w), (t, 0), (0, w), (-t, 0))] + [(0, 0, -0.7)]
    m.add(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8), (3, 2, 1, 0)], steel, smooth=False, M=A)
    m.box((-0.03, -0.12, -0.2), (0.03, 0.12, -0.165), gilt, M=A)
    m.lathe([(0.022, -0.165), (0.026, -0.03)], P.flat('#5a2f24'), n=6, M=A)
    P.ball(m, (0, 0, -0.02), 0.035, gilt, n=6, M=A, rings=3)
    m.tube([(A @ Vector((0, 0.02, -0.03)), 0.01), (A @ Vector((0.02, 0.1, -0.12)), 0.012), (A @ Vector((0.01, 0.11, -0.34)), 0.022)], paint('Red', '#a03a2e'), n=4, cap_end=True)


def sign_cup(m, rnd):  # wine and tea
    A = _arm(m)
    m.lathe([(0, -0.5), (0.09, -0.5), (0.09, -0.46), (0.06, -0.44), (0.14, -0.36), (0.18, -0.2), (0.165, -0.2), (0.12, -0.33), (0, -0.38)], paint('Glaze', '#5f8a7a'), n=12, M=A)
    for a in (0, 120, 240):
        p = A @ Vector((0.17 * math.cos(math.radians(a)), 0.17 * math.sin(math.radians(a)), -0.2))
        m.tube([(p, 0.006), (A @ Vector((0, 0, 0.01)), 0.006)], iron(), n=3)


def sign_pot(m, rnd):  # potter and cook
    A, clay = _arm(m), paint('Clay', '#8a5a3c')
    m.lathe([(0, -0.6), (0.1, -0.6), (0.19, -0.46), (0.17, -0.3), (0.09, -0.22), (0.11, -0.16), (0.09, -0.16), (0, -0.25)], clay, n=10, M=A)
    for s in (-1, 1):
        m.tube([(A @ Vector((0, s * 0.1, -0.23)), 0.012), (A @ Vector((0, s * 0.2, -0.25)), 0.014), (A @ Vector((0, s * 0.18, -0.36)), 0.012)], clay, n=4)
        m.tube([(A @ Vector((0, s * 0.09, -0.18)), 0.006), (A @ Vector((0, s * 0.02, 0.01)), 0.006)], iron(), n=3)


def sign_coin(m, rnd):  # money: a coin with its square hole, a small one under it
    A, gilt = _arm(m), P.flat(P.BRASS, name='kitGilt')
    for z, r, n in ((-0.25, 0.2, 16), (-0.56, 0.1, 8)):
        q, v = r * 0.3, []
        ways = [(math.cos(2 * math.pi * (k + 0.5 * (n == 8)) / n), math.sin(2 * math.pi * (k + 0.5 * (n == 8)) / n)) for k in range(n)]
        for x in (-0.018, 0.018):
            v += [(x, r * c, r * s) for c, s in ways]
            v += [(x, q * c / max(abs(c), abs(s)), q * s / max(abs(c), abs(s))) for c, s in ways]
        f = []
        for k in range(n):
            j = (k + 1) % n
            f += [(k, j, n + j, n + k), (2 * n + k, 3 * n + k, 3 * n + j, 2 * n + j), (k, 2 * n + k, 2 * n + j, j), (n + k, n + j, 3 * n + j, 3 * n + k)]
        m.add(v, f, gilt, smooth=False, M=A @ T(0, 0, z))
    m.box((-0.006, -0.006, -0.06), (0.006, 0.006, 0), iron(), M=A)
    m.box((-0.006, -0.006, -0.47), (0.006, 0.006, -0.44), iron(), M=A)


# -- 2. carts that will not go again ------------------------------------------------------------------------------------

def _cart(m, M, wheels=(True, True), boards=6, side=True, spokes=6):
    """A two-wheeled cart in its own frame: its bed 0.7 m up, its shafts to -X; `boards` of its six floor boards are left."""
    wood, r = P.timber('#6a4a32'), 0.55
    for k in range(boards):
        y = -0.5 + k * 0.17
        m.box((-0.85, y, 0.68), (0.85, y + 0.155, 0.72), wood['X'], M=M)
    for y in (-0.47, 0.47):
        m.box((-0.9, y - 0.04, 0.6), (0.9, y + 0.04, 0.68), wood['X'], M=M)
        a, b = M @ Vector((-0.85, y, 0.64)), M @ Vector((-1.75, y * 0.75, 0.6))
        P.pole(m, a, b, 0.032, wood['X'], n=5)
        if side:
            m.box((-0.85, y * 1.06 - 0.02, 0.92), (0.85, y * 1.06 + 0.02, 1.0), wood['X'], M=M)
            for x in (-0.8, 0, 0.8):
                m.box((x - 0.025, y * 1.06 - 0.025, 0.7), (x + 0.025, y * 1.06 + 0.025, 0.94), wood['Z'], M=M)
    P.pole(m, M @ Vector((0, -0.7, r)), M @ Vector((0, 0.7, r)), 0.04, wood['Y'], n=5)
    for on, y in zip(wheels, (-0.62, 0.62)):
        if on:
            P.wheel(m, M @ T(0, y, r) @ turn(90, 'X'), r, wood['X'], spokes=spokes, t=0.08, rim=0.08, hub=0.09)


def cart_broken(m, rnd):
    """One wheel off: the bed down on that corner, the wheel lying by it, a sack spilt."""
    _cart(m, T(0.35, 0, -0.03) @ turn(24, 'X') @ T(0, 0.15, -0.05), wheels=(False, True), boards=5)
    P.wheel(m, T(0.95, -1.05, 0.07) @ turn(5, 'X'), 0.55, P.timber('#6a4a32')['X'], spokes=5, t=0.08, rim=0.08, hub=0.09)
    P.sack(m, paint('Sack', '#a8966c'), w=0.5, h=0.6, M=T(-0.45, -0.85, 0.2) @ turn(80, 'Y'))


def cart_overturned(m, rnd):
    """On its side, a wheel in the air."""
    _cart(m, T(0.3, 0.55, 0.5) @ turn(97, 'X') @ T(0, 0, -0.35), boards=6)


def cart_sunk(m, rnd):
    """Nose down, half under sand: a heap has gathered against its bed."""
    _cart(m, T(0.35, 0, -0.42) @ turn(-14, 'Y') @ turn(9, 'X'), wheels=(True, True), boards=4, side=False, spokes=4)
    grid(m, 6, 4, lambda u, v: (-1.35 + 2.7 * u, -0.95 + 1.9 * v, -0.06 + 0.42 * math.sin(math.pi * u) ** 1.3 * math.sin(math.pi * v) * (1 + 0.25 * math.sin(7 * u + 3 * v))), paint('Sand', SAND))


# -- 3. stumps, 4. fallen trunks, 5. litter ------------------------------------------------------------------------------

def _rings(m, c, r, n, M=None):
    """The cut face of a trunk: pale wood, a darker heart."""
    M = M or T(*c)
    m.lathe([(r, 0), (r * 0.45, 0.004)], paint('Cut', PALE), n=n, M=M, hint=(0, 0, 1), smooth=False)
    m.lathe([(r * 0.45, 0.004), (0, 0.008)], paint('Heart', '#94713f'), n=n, M=M, hint=(0, 0, 1), smooth=False)


def _foot(m, rnd, r, high, mat, n, toes):
    """A stump's body: it spreads to `toes` roots at the ground."""
    v = []
    for z, out, wave in ((-0.15, 1.75, 0.34), (0.06, 1.45, 0.26), (high * 0.45, 1.08, 0.08), (high, 1.0, 0.03)):
        for k in range(n):
            a = 2 * math.pi * k / n
            q = r * out * (1 + wave * math.cos(toes * a + 0.4) + rnd.uniform(-0.03, 0.03))
            v.append((q * math.cos(a), q * math.sin(a), z))
    m.add(v, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(3) for k in range(n)], mat, hint=lambda c: Vector((c.x, c.y, 0.2)))
    return v[-n:]


def stump_fresh(m, rnd):
    top = _foot(m, rnd, 0.3, 0.42, bark(), 15, 5)
    m.add([*top, (0, 0, 0.43)], [(k, (k + 1) % 15, 15) for k in range(15)], paint('Cut', PALE), smooth=False, hint=(0, 0, 1))
    m.lathe([(0.13, 0.436), (0, 0.44)], paint('Heart', '#94713f'), n=10, hint=(0, 0, 1), smooth=False)
    for k in range(5):  # chips round it
        a = 1.3 * k
        m.box((-0.05, -0.02, 0), (0.05, 0.02, 0.012), paint('Cut', PALE), M=T(0.42 * math.cos(a), 0.42 * math.sin(a), 0.03) @ turn(50 * k) @ turn(12, 'X'), skip=('bottom',))


def stump_old(m, rnd):
    """Hollow with rot, its rim broken, moss on it and two mushrooms at its foot."""
    top = _foot(m, rnd, 0.38, 0.48, bark('#5d5145'), 14, 5)
    rim = [Vector(p) + UP * rnd.uniform(-0.12, 0.1) for p in top]
    inner = [Vector((p.x * 0.68, p.y * 0.68, p.z - 0.03)) for p in rim]
    deep = [Vector((p.x * 0.5, p.y * 0.5, 0.2)) for p in rim]
    m.add([*top, *rim, *inner, *deep], [(a * 14 + k, a * 14 + (k + 1) % 14, (a + 1) * 14 + (k + 1) % 14, (a + 1) * 14 + k) for a in range(3) for k in range(14)] + [tuple(range(42, 56))], bark('#5d5145'), smooth=False,
          hint=lambda c: Vector((c.x, c.y, 0.3)) if c.length > 0.5 and c.z > 0.4 else Vector((-c.x, -c.y, 1)))
    for a in (0.55, 1.8, 4.3):
        lump(m, rnd, (0.5 * math.cos(a), 0.5 * math.sin(a), 0.1), (0.2, 0.17, 0.05), paint('Moss', MOSS), n=5, rings=2)
    for x, y, s in ((0.5, -0.24, 1.0), (0.58, -0.1, 0.7)):
        _mushroom(m, (x, y, 0), 0.11 * s, 0.05 * s, '#b08a5a')


def _log(m, rnd, long_, r, n, seg, lod, hexcol=BARK, bend=0.12, rise=None, cuts=(True, False)):
    """A trunk lying along X, thicker at -X, sunk a hand deep; moss along its back. Gives back its line."""
    line = []
    for k in range(seg + 1):
        t = k / seg
        q = r * (1.12 - 0.36 * t) * (1 + rnd.uniform(-0.05, 0.05))
        z = (rise(t) if rise else q * 0.78)
        line.append((Vector((-long_ / 2 + long_ * t, bend * math.sin(math.pi * t * 1.3), z)), q))
    m.tube(line, bark(hexcol), n=n, cap_start=True, cap_end=True)
    ends = ((line[0], line[1], -1), (line[-1], line[-2], 1))
    for (p, q), (o, _), s in ends:
        if cuts[0 if s < 0 else 1]:
            axis = (p - o).normalized()
            _rings(m, None, q * 0.94, n, M=Matrix.Translation(p + axis * 0.006) @ axis.to_track_quat('Z', 'Y').to_matrix().to_4x4())
        elif lod == 0:  # broken: splinters
            for j in range(5):
                a = 1.257 * j
                b = p + Vector((0, q * 0.6 * math.cos(a), q * 0.6 * math.sin(a)))
                m.tube([(b, q * 0.24), (b + Vector((s * rnd.uniform(0.15, 0.42), 0, 0)), 0.012)], paint('Heart', '#94713f'), n=4, side_ref=(0, 0, 1))
    return line


def _mossed(m, rnd, line, n, runs):
    """Moss lying on a log's back between two shares of its length."""
    seg = len(line) - 1
    for a, b in runs:
        ks = [k for k in range(seg + 1) if a * seg - 0.01 <= k <= b * seg + 0.01]
        st = [(line[k][0] + UP * 0.012, line[k][1] * (1.05 if 0 < i < len(ks) - 1 else 0.9)) for i, k in enumerate(ks)]
        if len(st) > 1:
            m.tube(st, paint('Moss', MOSS), n=n, half=True)


def _stubs(m, rnd, line, spots, mat):
    for t, a, long_ in spots:
        p, q = line[round(t * (len(line) - 1))]
        d = Vector((0.45, math.cos(math.radians(a)), math.sin(math.radians(a)))).normalized()
        m.tube([(p + d * q * 0.6, q * 0.34), (p + d * (q + long_), q * 0.2)], mat, n=5, cap_end=True, side_ref=(1, 0, 0))


def trunk(spec, lod=0):
    """A fallen trunk: 3.2 m, 6.5 m with its root plate, or 14 m from bank to bank with a way hewn flat along its back."""
    m, rnd, cols = kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []
    kind, n = spec['kind'], (9, 7, 5)[lod]
    if kind == 'short':
        line = _log(m, rnd, 3.0, 0.38, n, (5, 3, 2)[lod], lod, cuts=(True, True))
        if lod < 2:
            _mossed(m, rnd, line, 4, ((0.15, 0.85),))
        if lod == 0:
            _stubs(m, rnd, line, ((0.4, 60, 0.25), (0.8, 130, 0.18)), bark())
        cols = [((-1.5, -0.38, -0.2), (1.5, 0.42, 0.68))]
        top = 0.8
    elif kind == 'long':
        line = _log(m, rnd, 6.1, 0.44, n, (7, 4, 2)[lod], lod, bend=0.2)
        if lod < 2:
            _mossed(m, rnd, line, 4, ((0.12, 0.45), (0.55, 1.0)) if lod == 0 else ((0.2, 1.0),))
            for k in range(7 if lod == 0 else 4):  # the roots it tore out of the ground
                a = 2 * math.pi * k / (7 if lod == 0 else 4) + 0.3
                b = Vector((-2.95, 0, 0.42))
                d = Vector((-0.25, math.cos(a), math.sin(a)))
                m.tube([(b, 0.22), (b + d * 0.6, 0.12), (b + d * rnd.uniform(0.85, 1.15) + Vector((rnd.uniform(-0.3, 0.05), -d.z, d.y)) * rnd.choice((-1, 1)) * rnd.uniform(0.25, 0.5), 0.02)], bark('#5d4a38'), n=5, side_ref=(1, 0, 0))
            lump(m, rnd, (-3.02, 0, 0.35), (0.2, 0.62, 0.55), paint('Earth', '#7a6a50', True), n=8 if lod == 0 else 5, rings=2)  # the earth it took with it
        if lod == 0:
            _stubs(m, rnd, line, ((0.45, 50, 0.4), (0.6, 150, 0.5), (0.85, 80, 0.3)), bark())
        cols = [((-3.1, -0.45, -0.2), (0, 0.55, 0.85)), ((0, -0.3, -0.2), (3.1, 0.5, 0.68))]
        top = 1.3
    else:
        # Its back is level at 0.55: one steps onto it from a root at either end.
        lie = (lambda t: 0.55 - 0.62 * (1.12 - 0.36 * t) * 0.86)
        line = _log(m, rnd, 13.6, 0.62, n + (3 if lod == 0 else 1), (9, 5, 3)[lod], lod, bend=0.0, rise=lie, cuts=(False, False))
        m.box((-6.2, -0.34, 0.46), (6.2, 0.34, 0.57), paint('Cut', '#a08a68'))
        if lod == 0:
            for k in range(12):  # notches for the feet
                m.box((-5.8 + k * 1.04, -0.33, 0.57), (-5.72 + k * 1.04, 0.33, 0.585), paint('Heart', '#94713f'), skip=('bottom',))
            _stubs(m, rnd, line, ((0.25, -20, 0.6), (0.5, 200, 0.5), (0.7, -30, 0.9)), bark())
            for x, y in ((-5.0, 0.42), (-2.1, -0.44), (1.2, 0.42), (3.8, -0.4)):
                lump(m, rnd, (x, y, 0.33), (0.6, 0.16, 0.16), paint('Moss', MOSS), n=6, rings=2)
        if lod < 2:
            for s in (-1, 1):
                for k in range(4):
                    a = 0.5 + 0.7 * k
                    b = Vector((s * 6.5, 0, 0.1))
                    m.tube([(b, 0.24), (b + Vector((s * 0.2, math.cos(a) * 0.75, math.sin(a) * 0.15)), 0.12), (b + Vector((s * 0.3, math.cos(a) * 1.05, -0.35)), 0.03)], bark(), n=5, side_ref=(1, 0, 0))
        cols = [((-6.9, -0.4, -0.35), (6.9, 0.4, 0.57)), ((-7.15, -0.5, -0.35), (-6.9, 0.5, 0.28)), ((6.9, -0.5, -0.35), (7.15, 0.5, 0.28))]
        top = 0.6
    return L._out(m, cols, top)


def litter_twigs(m, rnd):
    for k in range(9):
        a, long_ = rnd.uniform(0, 6.28), rnd.uniform(0.25, 0.6)
        c = Vector((rnd.uniform(-0.28, 0.28), rnd.uniform(-0.28, 0.28), 0.02))
        d = Vector((math.cos(a), math.sin(a), rnd.uniform(-0.02, 0.05))) * long_ / 2
        s = Vector((-d.y, d.x, 0.02)) * 0.2
        m.tube([(c - d, 0.012), (c + s, 0.01), (c + d, 0.004)], bark(rnd.choice((BARK, '#7d6a52'))), n=3)


def litter_leaves(m, rnd):
    """Blown together in three loose drifts, thick in their middle, a few strays between."""
    tones = [paint('Fall', c) for c in ('#a8763a', '#8a5a2e', '#b8923f', '#6b5a34')]
    heaps = ((-0.2, 0.12, 0.27), (0.2, -0.1, 0.24), (0.12, 0.3, 0.16), (0, 0, 0.5))
    for k in range(64):
        x, y, r = heaps[(0, 1, 0, 1, 2, 0, 1, 3)[k % 8]]
        a, q = rnd.uniform(0, 6.28), r * rnd.random() ** 0.8
        b, size = rnd.uniform(0, 6.28), rnd.uniform(0.85, 1.5)
        leafy(m, (x + q * math.cos(a), y + q * math.sin(a), 0.006 + 0.035 * max(0, 1 - q / r) * rnd.random()), (math.cos(b), math.sin(b), rnd.uniform(-0.05, 0.25)), 0.05 * size, 0.085 * size, tones[(k * 7 + k // 5) % 4], both=False)


def litter_bark(m, rnd):
    """Curled strips of bark, torn to a point at one end."""
    for k in range(9):
        a, long_, w = 0.7 * k, rnd.uniform(0.14, 0.34), rnd.uniform(0.022, 0.045)
        M = T(0.27 * math.cos(a) * rnd.uniform(0.25, 1), 0.27 * math.sin(a) * rnd.uniform(0.25, 1), 0.003) @ turn(rnd.uniform(0, 180))
        v = [M @ Vector((x * long_ + rnd.uniform(-0.015, 0.015), y * w * q, z * w * q)) for x, q in ((-0.5, 0.75), (0.1, 1), (0.5, 0.25)) for y, z in ((-1, 0), (0, 0.5), (1, 0.06))]
        m.add(v, [(3 * i + j, 3 * i + j + 1, 3 * i + j + 4, 3 * i + j + 3) for i in range(2) for j in range(2)], bark(('#6b5743', '#8a7358', '#57473a')[k % 3]), smooth=False, hint=(0, 0, 1))


# -- 6. mushrooms ------------------------------------------------------------------------------------------------------------

def cap_paint(hexcol):
    """Caps carry a name of their own, so that code can let them glow after dark (L2383)."""
    return P.flat(hexcol, name='mushCap' + hexcol.lstrip('#'))


def _mushroom(m, at, high, r, tone, lean=0.0, n=7):
    M = T(*at) @ turn(math.degrees(lean), 'X')
    m.lathe([(r * 0.3, -0.02), (r * 0.22, high)], paint('Stem', '#d8cdb2'), n=4, M=M)
    m.lathe([(r * 0.2, high * 0.94), (r, high * 0.9), (r * 0.72, high + r * 0.42), (0, high + r * 0.62)], cap_paint(tone), n=n, M=M)


def mushrooms_floor(m, rnd):
    for x, y, h, r in ((0, 0, 0.17, 0.085), (0.13, 0.07, 0.11, 0.06), (-0.12, 0.09, 0.13, 0.065), (0.05, -0.15, 0.08, 0.05), (-0.17, -0.09, 0.07, 0.045)):
        _mushroom(m, (x, y, 0), h, r, '#b5653a', rnd.uniform(-0.2, 0.2))


def mushrooms_log(m, rnd):
    """Shelves one over another, to be set against a trunk or a wall: flat side at y 0, they grow to -Y."""
    for k, (x, z, r) in enumerate(((0, 0.1, 0.16), (0.17, 0.2, 0.12), (-0.16, 0.24, 0.13), (0.03, 0.34, 0.1), (-0.08, 0.44, 0.07))):
        n = 7
        edge = [(x + r * math.cos(math.pi * (1 + i / (n - 1))), r * 0.95 * math.sin(math.pi * (1 + i / (n - 1))), z) for i in range(n)]
        v = [(x, 0.02, z + r * 0.45), *edge, (x, 0.02, z - r * 0.18)]
        m.add(v, [(0, i, i + 1) for i in range(1, n)], cap_paint('#c98a3e'), hint=(0, -0.3, 1))
        m.add(v, [(n + 1, i + 1, i) for i in range(1, n)], paint('Stem', '#d8cdb2'), hint=(0, -0.2, -1))


# -- 7. what is left of walls ------------------------------------------------------------------------------------------------

def old_stone(width=0.7, row=0.32):
    return P.stone(width, row, hexcol=STONE)


def _block(m, rnd, at, size, mat, tip=25):
    M = T(*at) @ turn(rnd.uniform(0, 180)) @ turn(rnd.uniform(-tip, tip), 'X') @ turn(rnd.uniform(-tip, tip), 'Y')
    a, b, c = (s / 2 for s in size)
    m.box((-a, -b, -c), (a, b, c), mat, M=M)


def rubble_heap(m, rnd):
    st, raw = old_stone(), paint('Rock', ROCK, True)
    lump(m, rnd, (0, 0, -0.05), (0.92, 0.78, 0.5), raw, n=9, rings=3)
    for k in range(20):
        a, r = 2.4 * k, 1.05 * math.sqrt((k + 0.5) / 20)
        s = rnd.uniform(0.75, 1.15)
        _block(m, rnd, (r * math.cos(a), r * 0.85 * math.sin(a), 0.12 + 0.5 * (1 - (r / 1.1) ** 2)), (0.46 * s, 0.32 * s, 0.24 * s), st)
    for k in range(4):
        a = 1.5 * k + 0.6
        lump(m, rnd, (0.95 * math.cos(a), 0.8 * math.sin(a), 0), (0.2, 0.17, 0.16), raw, n=5, rings=2)


def _stump_wall(m, rnd, long_, thick, high, low, step=0.5):
    """A wall broken down in steps from `high` to `low`, its foot whole, and what fell lying by it."""
    st, n = old_stone(), round(long_ / step)
    m.box((-long_ / 2 - 0.06, -thick / 2 - 0.07, -0.5), (long_ / 2 + 0.06, thick / 2 + 0.07, 0.2), st, skip=('bottom',))
    for k in range(n):
        t = (k + 0.5) / n
        h = max(0.32, (high + (low - high) * t) * rnd.uniform(0.82, 1.1))
        h = min(high, round(h / 0.16) * 0.16)
        m.box((-long_ / 2 + k * step, -thick / 2 + rnd.uniform(0, 0.03), 0.2), (-long_ / 2 + (k + 1) * step, thick / 2 - rnd.uniform(0, 0.03), h), st, skip=('bottom',))
    for k in range(7):
        _block(m, rnd, (rnd.uniform(-0.2, 0.5) * long_ * 0.8, rnd.choice((-1, 1)) * (thick / 2 + rnd.uniform(0.02, 0.1)), 0.1), (0.34, 0.2, 0.2), st, 18)


def wall_stump_a(m, rnd):
    _stump_wall(m, rnd, 3.8, 0.5, 1.5, 0.5)
    for x in (-1.2, -0.2, 0.9):
        lump(m, rnd, (x, -0.22, 0.2), (0.3, 0.1, 0.12), paint('Moss', MOSS), n=5, rings=2)


def wall_stump_b(m, rnd):
    _stump_wall(m, rnd, 2.8, 0.5, 0.9, 0.35)


def paving_broken(m, rnd):
    """Slabs of an old road, sunk, tipped and split, three gone: earth shows between. Its middle is walked on."""
    st, size = paint('Slab', '#99948a', True), 0.94
    for i in range(4):
        for j in range(4):
            if (i, j) in ((0, 3), (3, 0), (2, 3)):
                continue
            M = T(-1.47 + 0.98 * i, -1.47 + 0.98 * j, rnd.uniform(-0.09, -0.03)) @ turn(rnd.uniform(-4, 4)) @ turn(rnd.uniform(-3.5, 3.5), 'X') @ turn(rnd.uniform(-3.5, 3.5), 'Y')
            h = size / 2
            if (i + 2 * j) % 3 == 0:  # cracked across
                c = rnd.uniform(-0.15, 0.15)
                for v in ([(-h, -h), (c - 0.02, -h), (-c - 0.02, h), (-h, h)], [(c + 0.03, -h), (h, -h), (h, h), (-c + 0.03, h)]):
                    m.add([(x, y, z) for z in (-0.1, 0.1) for x, y in v], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], st, smooth=False, M=M)
            else:
                m.box((-h, -h, -0.1), (h, h, 0.1), st, M=M, skip=('bottom',))


def gate_post_stump(m, rnd):
    st, top = old_stone(0.9, 0.4), paint('Slab', '#99948a', True)
    m.box((-0.5, -0.5, -0.5), (0.5, 0.5, 0.3), st, skip=('bottom',))
    m.box((-0.36, -0.36, 0.3), (0.36, 0.36, 1.35), st, skip=('bottom',))
    v = [(-0.36, -0.36, 1.35), (0.36, -0.36, 1.35), (0.36, 0.36, 1.35), (-0.36, 0.36, 1.35), (-0.3, -0.3, 1.98), (0.34, -0.34, 1.5), (0.34, 0.34, 1.42), (-0.34, 0.33, 1.72)]
    m.add(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6), (4, 6, 7)], st, smooth=False)
    m.box((-0.42, -0.42, 0.72), (0.42, 0.42, 0.82), top)
    for x in (-0.12, 0.12):  # where the gate's bar went in
        m.box((0.355, x - 0.05, 1.0), (0.37, x + 0.05, 1.14), paint('Dark', '#2f2b27'))
    _block(m, rnd, (0.28, -0.3, 0.38), (0.3, 0.22, 0.18), st, 10)


# -- 8. broken pillars -------------------------------------------------------------------------------------------------------

def pillar(spec, lod=0):
    m, rnd, cols = kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []
    kind, n = spec['kind'], (12, 8, 6)[lod]
    st, dressed = paint('Shaft', '#8f8a7d', True), paint('Slab', '#99948a', True)

    def snapped(r, z0, z1, at=(0, 0)):
        """A shaft broken off aslant."""
        v = [(at[0] + r * math.cos(2 * math.pi * k / n), at[1] + r * math.sin(2 * math.pi * k / n), z) for z in (z0, z1) for k in range(n)]
        v = v[:n] + [(x, y, z + 0.45 * r * math.cos(2 * math.pi * k / n) + rnd.uniform(-0.12, 0.12)) for k, (x, y, z) in enumerate(v[n:])] + [(at[0], at[1], z1 - 0.1)]
        m.add(v, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [(n + k, n + (k + 1) % n, 2 * n) for k in range(n)], st, smooth=False, hint=lambda c: Vector((c.x - at[0], c.y - at[1], 0.35)))
    if kind == 'broken':
        m.box((-0.78, -0.78, -0.8), (0.78, 0.78, 0.35), dressed, skip=('bottom',))
        m.lathe([(0.68, 0.35), (0.7, 0.45), (0.55, 0.62)], dressed, n=n, smooth=False)
        snapped(0.52, 0.6, 3.0)
        for z in (1.35, 2.1) if lod < 2 else ():  # where its drums meet
            m.lathe([(0.523, z), (0.523, z + 0.025)], paint('Dark', '#2f2b27'), n=n, smooth=False)
        if lod == 0:
            for a in (0.4, 2.2, 4.4):
                _block(m, rnd, (0.68 * math.cos(a), 0.68 * math.sin(a), 0.42), (0.26, 0.2, 0.16), st, 15)
            lump(m, rnd, (0.3, -0.3, 0.6), (0.25, 0.25, 0.12), paint('Moss', MOSS), n=6, rings=2)
        cols, top = [((-0.8, -0.8, -0.8), (0.8, 0.8, 0.35)), ((-0.54, -0.54, 0.35), (0.54, 0.54, 3.0))], 3.4
    elif kind == 'drums':  # one that fell across the road and came apart: one passes between its lengths
        r, x = 0.85, -4.4
        for k, long_ in enumerate((2.3, 1.7, 1.5, 1.2)):
            y, yaw = (0.0, 0.12, -0.2, 0.3)[k], (0, 4, -7, 15)[k]
            mid = x + long_ / 2
            q = r * (1 - 0.04 * k)
            m.lathe([(0, -long_ / 2), (q, -long_ / 2), (q * 0.97, long_ / 2), (0, long_ / 2)], st, n=n, smooth=False, M=T(mid, y, q * 0.9) @ turn(yaw) @ turn(90, 'Y'))
            if lod < 2:  # the pin's hole in the drum's end
                m.lathe([(0.14, 0.004), (0, 0.004)], paint('Dark', '#2f2b27'), n=6, M=T(mid, y, q * 0.9) @ turn(yaw) @ T(-long_ / 2, 0, 0) @ turn(-90, 'Y'), hint=(0, 0, 1))
            cols.append(((mid - long_ / 2, y - q, -0.2), (mid + long_ / 2, y + q, q * 1.75)))
            x += long_ + (0.12, 0.95, 0.2, 0)[k]
        if lod == 0:
            for k in range(9):
                _block(m, rnd, (rnd.uniform(-4.0, 3.8), rnd.choice((-1, 1)) * rnd.uniform(0.75, 0.95), 0.08), (0.3, 0.22, 0.18), st, 20)
            for q in (-3.4, -1.0):
                lump(m, rnd, (q, 0, 1.52), (0.6, 0.35, 0.12), paint('Moss', MOSS), n=6, rings=2)
        top = 1.7
    else:  # a base for a pillar no hall here could have held
        for a, z0, z1 in ((2.45, -1.0, 0.35), (2.05, 0.35, 0.7)):
            m.box((-a, -a, z0), (a, a, z1), dressed, skip=('bottom',))
            cols.append(((-a, -a, z0), (a, a, z1)))
        m.lathe([(1.95, 0.7), (2.0, 0.85), (1.9, 1.0), (1.6, 1.08), (1.5, 1.2)], dressed, n=n * 2, smooth=False)
        snapped(1.45, 1.1, 1.38)
        cols.append(((-1.45, -1.45, 0.7), (1.45, 1.45, 1.3)))
        if lod == 0:
            for k in range(6):
                _block(m, rnd, (rnd.uniform(-1.7, 1.7), rnd.choice((-1, 1)) * 1.8, 0.8), (0.4, 0.3, 0.22), st, 14)
        top = 1.8
    return L._out(m, cols, top)


# -- 10. statues, worn faceless ------------------------------------------------------------------------------------------------

def _figure(m, M, lod, low=0.0, high=3.0):
    """A robed stone figure 3 m tall in its own frame, hands in its sleeves, no face left; only what lies between two heights."""
    st, n = paint('Statue', '#93907f', True), (12, 8, 6)[lod]
    body = ((0.0, 0.56, 0.46), (0.25, 0.5, 0.42), (1.0, 0.42, 0.35), (1.45, 0.4, 0.33), (1.9, 0.46, 0.34), (2.25, 0.5, 0.31), (2.42, 0.3, 0.24), (2.5, 0.15, 0.15))
    rows = [r for r in body if low - 1e-6 <= r[0] <= high + 1e-6]
    if len(rows) > 1:
        v = [M @ Vector((a * math.cos(2 * math.pi * k / n) * (1 + (0.05 if k % 2 and z < 1.5 else 0)), b * math.sin(2 * math.pi * k / n), z)) for z, a, b in rows for k in range(n)]
        c = len(rows)
        m.add(v, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(c - 1) for k in range(n)] + [tuple(range(n)), tuple((c - 1) * n + k for k in range(n))], st, smooth=False)
    if high > 2.6:
        P.ball(m, (0, 0, 2.68), 0.23, st, n=n, squash=(0.88, 0.95, 1.15), M=M, rings=(6, 4, 3)[lod])
        m.lathe([(0.17, 2.86), (0.15, 2.98), (0.07, 3.02), (0, 3.03)], st, n=n, smooth=False, M=M)
    if low < 1.7 < high and lod < 2:  # the sleeves, joined before the chest, hanging deep
        for s in (-1, 1):
            m.tube([(M @ Vector((s * 0.46, -0.02, 2.2)), 0.13), (M @ Vector((s * 0.5, -0.16, 1.85)), 0.15), (M @ Vector((s * 0.12, -0.42, 1.68)), 0.14)], st, n=6, cap_start=True, cap_end=True, side_ref=M.to_3x3() @ Vector((0, 0, 1)) if s else UP)
        m.add([(-0.2, -0.5, 1.7), (0.2, -0.5, 1.7), (0.16, -0.48, 1.1), (-0.16, -0.48, 1.1), (-0.2, -0.36, 1.7), (0.2, -0.36, 1.7), (0.16, -0.38, 1.1), (-0.16, -0.38, 1.1)],
              [(0, 1, 2, 3), (7, 6, 5, 4), (1, 0, 4, 5), (2, 1, 5, 6), (3, 2, 6, 7), (0, 3, 7, 4)], st, smooth=False, M=M)
    if low < 1.4 < high and lod == 0:
        m.lathe([(0.41, 1.36), (0.45, 1.4), (0.45, 1.48), (0.41, 1.52)], st, n=n, smooth=False, M=M @ Matrix.Scale(0.98, 4), hint=lambda c, o=M.translation: c - o)


def statue(spec, lod=0):
    m, rnd, cols = kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []
    st, moss, kind = paint('Statue', '#93907f', True), paint('Moss', MOSS), spec['kind']
    if kind == 'fallen':  # on its back, broken at the waist, the head rolled clear
        _figure(m, T(-0.55, 0.1, 0.34) @ turn(90, 'Y') @ turn(90) @ T(0, 0, -1.4), lod, 0.0, 1.45)
        _figure(m, T(0.25, -0.12, 0.33) @ turn(9) @ turn(90, 'Y') @ turn(90) @ T(0, 0, -1.45), lod, 1.45, 2.5)
        P.ball(m, (1.75, -0.45, 0.2), 0.24, st, n=(12, 8, 6)[lod], squash=(1.12, 0.9, 0.92), rings=(6, 4, 3)[lod])
        if lod < 2:
            m.box((-2.3, -0.55, -0.3), (-2.05, 0.65, 0.85), st, M=T(0, 0, 0) @ turn(4))
        if lod == 0:
            for k in range(6):
                _block(m, rnd, (rnd.uniform(-1.0, 1.6), rnd.choice((-0.72, 0.72)), 0.05), (0.24, 0.18, 0.14), st, 20)
            for x in (-1.3, 0.6):
                lump(m, rnd, (x, 0.05, 0.62), (0.32, 0.22, 0.08), moss, n=6, rings=2)
        cols, top = [((-2.3, -0.5, -0.3), (1.35, 0.6, 0.7)), ((1.5, -0.7, -0.1), (2.0, -0.2, 0.42))], 0.95
    elif kind == 'sunk':  # up to its sleeves in the ground, leaning
        _figure(m, T(0, 0.08, -0.72) @ turn(13, 'X') @ turn(-7, 'Y'), lod, 0.25, 3.0)
        cols, top = [((-0.52, -0.6, -0.3), (0.52, 0.35, 2.2))], 2.35
    else:  # only the feet are left on the stone they stood on
        m.box((-1.1, -0.9, -0.7), (1.1, 0.9, 0.5), old_stone(0.9, 0.4), skip=('bottom',))
        m.box((-0.95, -0.78, 0.5), (0.95, 0.78, 0.66), st, skip=('bottom',))
        _figure(m, T(0, 0.1, 0.66), lod, 0.0, 0.25)
        if lod < 2:
            n = 12 if lod == 0 else 8
            v = [(0.5 * math.cos(2 * math.pi * k / n), 0.1 + 0.42 * math.sin(2 * math.pi * k / n), z) for z in (0.9, 1.25) for k in range(n)]
            v = v[:n] + [(x * 0.95, y, z - 0.1 + 0.28 * x + rnd.uniform(-0.05, 0.05)) for x, y, z in v[n:]] + [(0, 0.1, 1.12)]
            m.add(v, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [(n + k, n + (k + 1) % n, 2 * n) for k in range(n)], st, smooth=False, hint=lambda c: Vector((c.x, c.y - 0.1, 0.3)))
            for s in (-1, 1):
                lump(m, rnd, (s * 0.2, -0.48, 0.66), (0.15, 0.22, 0.17), st, n=7, rings=3)
        cols, top = [((-1.1, -0.9, -0.7), (1.1, 0.9, 0.66)), ((-0.5, -0.4, 0.66), (0.5, 0.55, 1.4))], 1.6
    return L._out(m, cols, top)


# -- 11. an open smithy ----------------------------------------------------------------------------------------------------------

def smithy(spec, lod=0):
    """A shed open to the street: a hearth that burns, its bellows, anvil, trough and tools. The smith stands at x 0.55, y -0.55, looking to +X."""
    m, cols = kit.Model(L._name(spec, lod)), []
    wood, x, y, st = P.timber(P.WOOD_DARK), 2.8, 1.9, P.stone(0.7, 0.32, hexcol='#8a857a')
    board, fe = P.planked('#6e5236'), iron()
    m.box((-x - 0.15, -y - 0.15, -0.6), (x + 0.15, y + 0.15, 0.12), st, skip=('bottom',))
    cols.append(((-x - 0.15, -y - 0.15, -0.6), (x + 0.15, y + 0.15, 0.12)))
    hi, lo = 3.25, 2.45  # the roof falls to the back
    for px in (-x, 0, x):
        m.box((px - 0.09, -y - 0.09, 0.12), (px + 0.09, -y + 0.09, hi), wood['Z'], skip=('bottom',))
        cols.append(((px - 0.12, -y - 0.12, 0.12), (px + 0.12, -y + 0.12, hi)))
        if lod < 2:
            m.box((px - 0.09, y - 0.09, 0.12), (px + 0.09, y + 0.09, lo), wood['Z'], skip=('bottom',))
    m.box((-x, y - 0.06, 0.12), (x, y + 0.04, lo), board, skip=('bottom',))
    cols.append(((-x, y - 0.1, 0.12), (x, y + 0.08, lo)))
    for s in (-1, 1):  # the sides are boarded from the back to the middle
        a, b = sorted((s * x - 0.05, s * x + 0.05))
        m.add([(q, yy, z) for q in (a, b) for yy, z in ((0, 0.12), (y, 0.12), (y, lo), (0, (hi + lo) / 2))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (3, 2, 6, 7), (1, 5, 6, 2)], board, smooth=False)
        cols.append(((a - 0.03, 0, 0.12), (b + 0.03, y, 2.6)))
    m.box((-x - 0.15, -y - 0.08, hi - 0.02), (x + 0.15, -y + 0.08, hi + 0.16), wood['X'])
    pitch = math.atan2(hi - lo, 2 * y)
    R = T(0, 0, (hi + lo) / 2 + 0.24) @ turn(-math.degrees(pitch), 'X')
    tile = P.tile_mats('#4a443d', '#403b35', '#4a443d', P.WOOD_DARK, P.WOOD_DARK)
    long_ = 2 * y / math.cos(pitch) / 2 + 0.42
    m.box((-x - 0.32, -long_, 0), (x + 0.32, long_, 0.1), tile['tile'], M=R)
    if lod == 0:
        for k in range(11):  # ribs of tile
            q = -x - 0.2 + k * (2 * x + 0.4) / 10
            m.box((q - 0.045, -long_, 0.1), (q + 0.045, long_, 0.15), tile['ridge'], M=R, skip=('bottom',))
        for k in range(5):
            q = -x + k * x / 2
            m.box((q - 0.05, -long_ + 0.06, -0.12), (q + 0.05, long_ - 0.06, 0), wood['Y'], M=R)
    # the hearth, at the right of the back wall, its hood and flue
    brick = P.stone(0.42, 0.16, hexcol='#8a6a58')
    hx, hy = 1.75, 1.15
    m.box((hx - 0.7, hy - 0.6, 0.12), (hx + 0.7, hy + 0.65, 0.92), brick, skip=('bottom',))
    cols.append(((hx - 0.7, hy - 0.6, 0.12), (hx + 0.7, hy + 0.65, 1.0)))
    if lod < 2:
        for s in (-1, 1):
            m.box((hx + s * 0.62 - 0.08, hy - 0.6, 0.92), (hx + s * 0.62 + 0.08, hy + 0.65, 1.08), brick, skip=('bottom',))
        H.flames(m, (hx, hy, 0.93), 0.34, 0.62, lod=1, seed=4)
        m.taper((hx, hy + 0.1), 1.75, 2.45, (1.35, 1.1), (0.55, 0.5), brick)
        m.box((hx - 0.63, hy - 0.4, 0.92), (hx - 0.55, hy + 0.6, 1.78), brick)
        m.box((hx + 0.55, hy - 0.4, 0.92), (hx + 0.63, hy + 0.6, 1.78), brick)
    m.box((hx - 0.25, hy - 0.15, 2.4), (hx + 0.25, hy + 0.35, 3.55), brick)
    if lod < 2:
        P.pole(m, (1.2, -0.55, 0.12), (1.2, -0.55, 0.62), 0.24, bark(), n=8)  # the anvil on its block
        m.box((1.08, -0.68, 0.62), (1.32, -0.42, 0.74), fe)
        m.box((0.92, -0.65, 0.74), (1.46, -0.45, 0.9), fe)
        m.add([(1.46, -0.65, 0.74), (1.46, -0.45, 0.74), (1.46, -0.45, 0.9), (1.46, -0.65, 0.9), (1.76, -0.55, 0.88)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], fe, smooth=False, hint=(1, 0, 0))
        cols.append(((0.95, -0.8, 0.12), (1.5, -0.3, 0.9)))
        m.box((0.05, 0.75, 0.3), (0.95, 1.3, 0.8), wood['X'])  # the box bellows, its pipe to the hearth
        P.pole(m, (0.06, 1.02, 0.55), (-0.4, 1.02, 0.55), 0.025, wood['X'], n=5)
        m.box((-0.44, 0.85, 0.52), (-0.38, 1.19, 0.58), wood['Y'])
        P.pole(m, (0.9, 1.02, 0.5), (1.1, 1.05, 0.7), 0.05, paint('Clay', '#8a5a3c'), n=6)
        cols.append(((-0.42, 0.72, 0.12), (1.05, 1.32, 0.82)))
        P.barrel(m, wood['Z'], fe, r=0.33, h=0.7, M=T(-0.35, -1.0, 0.12))
        m.lathe([(0.3, 0.76), (0, 0.76)], P.flat('#2e3b40', name='vatWater'), n=12, M=T(-0.35, -1.0, 0), hint=(0, 0, 1))
        cols.append(((-0.68, -1.33, 0.12), (-0.02, -0.67, 0.82)))
        lump(m, random.Random(3), (-2.1, 1.2, 0.12), (0.5, 0.45, 0.4), paint('Coal', '#2b2a2c'), n=8, rings=3)
        cols.append(((-2.55, 0.8, 0.12), (-1.65, 1.6, 0.45)))
    if lod == 0:  # what hangs on the back wall and lies ready
        m.box((-2.5, y - 0.12, 1.75), (0.4, y - 0.06, 1.85), wood['X'])
        for k, long_ in enumerate((0.7, 0.55, 0.8, 0.6, 0.5, 0.75)):
            q = -2.3 + 0.48 * k
            m.box((q - 0.015, y - 0.17, 1.78 - long_), (q + 0.015, y - 0.14, 1.78), fe if k % 2 else wood['Z'])
            if k % 2:
                m.box((q + 0.04, y - 0.17, 1.78 - long_), (q + 0.065, y - 0.14, 1.72), fe)
            else:
                m.box((q - 0.08, y - 0.2, 1.72 - long_), (q + 0.08, y - 0.11, 1.8 - long_), fe)
        for k in range(4):  # bars of iron against the side wall
            m.strut((-2.35 + 0.09 * k, 0.35, 0.12), (-2.66, 0.35 + 0.05 * k, 1.5), 0.035, 0.035, fe)
        P.lantern(m, (0, -y, hi - 0.2), r=0.18, paper='#efe2c0')
    return L._out(m, cols, 3.6)


# -- 12. blades left to rust --------------------------------------------------------------------------------------------------------

def _blade(m, M, long_, wide=0.055):
    rust, wrap = paint('Rust', '#7a4a32'), P.flat('#3a2a22')
    v = [(x, y, z) for z, w in ((0, wide), (-long_ * 0.82, wide * 0.8)) for x, y in ((-w / 2, 0), (0, -0.008), (w / 2, 0), (0, 0.008))] + [(0, 0, -long_)]
    m.add(v, [(k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k) for k in range(4)] + [(4 + k, 4 + (k + 1) % 4, 8) for k in range(4)], rust, smooth=False, M=M)
    m.box((-wide * 1.3, -0.02, 0), (wide * 1.3, 0.02, 0.03), rust, M=M)
    m.box((-0.014, -0.012, 0.03), (0.014, 0.012, 0.2), wrap, M=M, skip=('bottom',))


def blade_rack(m, rnd):
    wood = P.timber('#5a4230')
    for x in (-1, 1):
        m.box((x - 0.05, -0.06, -0.1), (x + 0.05, 0.06, 1.5), wood['Z'], skip=('bottom',))
        m.box((x - 0.05, -0.28, 0), (x + 0.05, 0.28, 0.09), wood['Y'], skip=('bottom',))
    for z in (0.55, 1.12):
        m.box((-1.08, -0.05, z), (1.08, 0.05, z + 0.08), wood['X'])
    for k in range(9):
        if k in (3, 7):  # two are gone
            continue
        _blade(m, T(-0.84 + 0.21 * k, -0.09, 1.2 + rnd.uniform(-0.02, 0.03)) @ turn(rnd.uniform(-3, 3), 'Y'), rnd.uniform(0.8, 0.98))
    _blade(m, T(0.25, -0.2, 0.05) @ turn(75) @ turn(88, 'X'), 0.8)


def blades_ground(m, rnd):
    for k in range(6):
        a = 1.05 * k + 0.3
        r = 0.35 + 0.5 * (k % 3) / 2
        _blade(m, T(r * math.cos(a) * 1.15, r * math.sin(a) * 0.72, 0.62 + rnd.uniform(-0.1, 0.12)) @ turn(rnd.uniform(0, 180)) @ turn(rnd.uniform(-17, 17), 'Y'), 0.9)
    for k in range(3):
        lump(m, rnd, (0.7 * math.cos(2.1 * k), 0.45 * math.sin(2.1 * k), -0.02), (0.18, 0.15, 0.1), paint('Earth', '#7a6a50', True), n=6, rings=2)


# -- 13. a wreck in halves --------------------------------------------------------------------------------------------------------------

def hull(spec, lod=0):
    """An old hull broken in two. Bow and stern lie apart and heeled over, their broken ends to -X and +X; the ribs alone stand out of sand."""
    m, rnd, cols, kind = kit.Model(L._name(spec, lod)), random.Random(spec['seed']), [], spec['kind']
    plank, dark = paint('Hull', '#5a4d40', True), P.timber('#4a2f22')
    long_, half, deep = {'bow': (5.6, 1.6, 2.3), 'stern': (6.0, 1.7, 2.6), 'ribs': (6.6, 1.6, 2.1)}[kind]
    M = {'bow': T(0, 0.1, -0.25) @ turn(14, 'X'), 'stern': T(0, -0.1, -0.3) @ turn(-11, 'X'), 'ribs': T(0, 0, -0.35)}[kind]

    def at(u, v, out=0.0):
        """u 0 at the break, 1 at the end; v -1 to 1 from one gunwale round the keel to the other."""
        if kind == 'ribs':
            w = half * (0.35 + 0.65 * math.sin(math.pi * (0.12 + 0.76 * u)))
        else:
            w = half * (1 - (u ** 2.6 if kind == 'bow' else 0.45 * u ** 3))
        a = v * math.pi / 2
        lift = (0.7 if kind == 'bow' else 0.4) * u ** 2 * deep if kind != 'ribs' else 0
        s = 1 if kind == 'bow' else -1
        x = s * (-long_ / 2 + long_ * u) if kind != 'ribs' else -long_ / 2 + long_ * u
        return M @ Vector((x, (w + out) * math.sin(a) ** 1 * (1 if w > 0.02 else 0.4), deep + lift * 0.45 - (deep + out) * (math.cos(a) ** 0.8 if math.cos(a) > 1e-6 else 0) + lift * 0.35))
    seg, strakes = (8, 5, 3)[lod], (6, 4, 3)[lod]
    if kind != 'ribs':
        for side in (-1, 1):
            for j in range(strakes):
                v0, v1 = j / strakes, (j + 0.93) / strakes if lod == 0 else (j + 1) / strakes
                end = rnd.uniform(0.0, 0.2) if lod < 2 else 0  # each plank tore off where it liked
                for k in range(seg):
                    if lod == 0 and j > 1 and rnd.random() < 0.13:
                        continue
                    u0, u1 = max(end, k / seg), (k + 1) / seg
                    if u1 <= u0 + 0.01:
                        continue
                    q = [at(u0, side * v0), at(u1, side * v0), at(u1, side * v1), at(u0, side * v1)]
                    c = (q[0] + q[1] + q[2] + q[3]) / 4
                    n = c - M @ Vector((c.x, 0, deep))  # the hulls heel about X only, so x is the same in both frames
                    m.add(q, [(0, 1, 2, 3)], plank, smooth=False, hint=tuple(n))
                    if lod < 2:
                        m.add([p - n.normalized() * 0.05 for p in q], [(0, 1, 2, 3)], plank, smooth=False, hint=tuple(-n))
    if lod < 2 or kind == 'ribs':
        for k in range((9 if kind == 'ribs' else 5) if lod == 0 else 5 if kind == 'ribs' else 4):
            u = (k + 0.5) / ((9 if kind == 'ribs' else 5) if lod == 0 else 5 if kind == 'ribs' else 4) * (0.95 if kind == 'ribs' else 0.8)
            for s in (-1, 1):
                top = rnd.uniform(0.72, 1.0) if kind == 'ribs' else 1.0
                pts = [(at(u, s * top * t, -0.09), (0.1 if kind == 'ribs' else 0.075) - 0.025 * t) for t in ((0.02, 0.35, 0.7, 1.0) if lod == 0 else (0.02, 0.5, 1.0))]
                m.tube(pts, dark['Z'], n=4 if lod < 2 else 3, cap_end=lod < 2, side_ref=(1, 0, 0))
        ks = (6, 3, 1)[lod]
        m.tube([(at(k / ks, 0, 0.06), 0.11) for k in range(ks + 1)], dark['X'], n=(5, 5, 3)[lod], cap_start=True, cap_end=True, side_ref=(0, 1, 0))
    if kind == 'bow' and lod < 2:
        a, b = at(0.98, 0, 0.05), at(1.0, 1, 0)
        m.tube([(a, 0.12), (a.lerp(b, 0.5) + Vector((0.12, 0, 0)), 0.11), (b + Vector((0.14, 0, 0.35)), 0.09)], dark['Z'], n=5, cap_end=True, side_ref=(0, 1, 0))
        for k in range(3):  # what is left of its deck
            u = 0.62 + 0.12 * k
            m.add([at(u, -0.86), at(u, 0.86), at(u + 0.1, 0.86), at(u + 0.1, -0.86)], [(0, 1, 2, 3)], dark['Y'], smooth=False, hint=(0, 0, 1))
            m.add([at(u, -0.86), at(u, 0.86), at(u + 0.1, 0.86), at(u + 0.1, -0.86)], [(0, 1, 2, 3)], dark['Y'], smooth=False, hint=(0, 0, -1))
    if kind == 'stern' and lod < 2:
        e = [at(1.0, v) for v in (-1, -0.66, -0.33, 0, 0.33, 0.66, 1)]
        for h in ((-1, 0, 0), (1, 0, 0)):
            m.add(e, [tuple(range(7))], plank, smooth=False, hint=h)
        r = at(1.0, 0) + Vector((-0.14, 0, 0))  # the rudder, still on its post
        m.box((-0.55, -0.05, 0.05), (0, 0.05, 1.7), dark['Z'], M=T(*r) @ turn(-11, 'X') @ turn(16))
    if lod == 0:
        for k in range(4):
            c = Vector((rnd.uniform(-0.45, 0.35) * long_, rnd.choice((-1, 1)) * rnd.uniform(0.6, 0.9) * half, 0.05))
            m.box((-0.6, -0.09, -0.025), (0.6, 0.09, 0.025), plank, M=T(*c) @ turn(rnd.uniform(0, 180)) @ turn(6, 'X'))
        for k in range(5):
            c = at(rnd.uniform(0.2, 0.8), rnd.choice((-1, 1)) * rnd.uniform(0.35, 0.6), 0.03) if kind != 'ribs' else Vector((-2.6 + 1.2 * k, 0.4 * (-1) ** k, 0))
            lump(m, rnd, tuple(c), (0.14, 0.1, 0.09), paint('Weed', WEED), n=5, rings=2)
    if kind == 'ribs':
        cols = [((-long_ / 2, s * 1.35 - 0.25, -0.3), (long_ / 2, s * 1.35 + 0.25, 1.4)) for s in (-1, 1)]
    else:
        t = 1 if kind == 'bow' else -1
        cols = [((-long_ / 2, y0, -0.3), (long_ / 2, y1, z)) for y0, y1, z in ((-1.7, -1.05, 2.0), (1.05, 1.7, 2.0), (-1.05, 1.05, 0.12))]
        x = sorted((t * long_ / 2, t * (long_ / 2 - 1.3)))
        cols.append(((x[0], -1.05, 0.12), (x[1], 1.05, 2.2)))
    return L._out(m, cols, {'bow': 3.6, 'stern': 3.4, 'ribs': 1.9}[kind])


# -- 14. what the tide leaves, 15. weed and pools ---------------------------------------------------------------------------------------

def _shell(m, at, r, tone, yaw=0.0):
    m.lathe([(r, 0), (r * 0.7, r * 0.45), (0, r * 0.7)], paint('Shell', tone), n=5, smooth=False, M=T(*at) @ turn(yaw) @ turn(18, 'X'), hint=(0, 0, 1))


def _drift(m, rnd, long_, r, arms):
    wood = paint('Drift', '#b3a892', True)
    line = [(Vector((-long_ / 2 + long_ * t, 0.16 * math.sin(4 * t), r * 0.7 + 0.12 * t * t)), r * (1.1 - 0.75 * t)) for t in (0, 0.2, 0.4, 0.6, 0.8, 1)]
    m.tube(line, wood, n=7, cap_start=True, cap_end=True)
    for k, a, reach in arms:
        p, q = line[k]
        d = Vector((0.6, math.cos(math.radians(a)), math.sin(math.radians(a)))).normalized()
        m.tube([(p, q * 0.6), (p + d * reach * 0.6, q * 0.4), (p + d * reach + Vector((0.08, 0, 0.05)), 0.012)], wood, n=5, side_ref=(1, 0, 0))


def driftwood_a(m, rnd):
    _drift(m, rnd, 2.5, 0.14, ((1, 40, 0.4), (2, 160, 0.45), (3, 60, 0.35), (4, 10, 0.3)))
    for k in range(4):
        a = math.radians(90 * k + 30)
        m.tube([((-1.2, 0, 0.12), 0.07), ((-1.28, 0.26 * math.cos(a), 0.14 + 0.24 * math.sin(a)), 0.02)], paint('Drift', '#b3a892', True), n=4, side_ref=(1, 0, 0))


def driftwood_b(m, rnd):
    _drift(m, rnd, 1.45, 0.085, ((2, 50, 0.3), (3, 170, 0.34)))
    lump(m, rnd, (0.2, -0.2, 0), (0.16, 0.1, 0.06), paint('Weed', WEED), n=6, rings=2)


def tide_line(m, rnd):
    """Five metres of what the last tide left: weed in a wavering line, shells, a stick or two. It lies on any slope of sand."""
    weed = [paint('Weed', c) for c in (WEED, '#6b5a34')]
    for k in range(26):
        x = -2.3 + 4.6 * k / 25
        y = 0.22 * math.sin(1.7 * x) + rnd.uniform(-0.18, 0.18)
        a = rnd.uniform(-0.8, 0.8)
        d = Vector((math.cos(a), math.sin(a), 0)) * rnd.uniform(0.16, 0.3)
        s = Vector((-d.y, d.x, 0)).normalized() * rnd.uniform(0.04, 0.08)
        c = Vector((x, y, 0.012))
        m.add([c - d, c - s, c + d, c + s, c + UP * rnd.uniform(0.025, 0.05)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], weed[k % 2], smooth=False, hint=(0, 0, 1))
    for k in range(18):
        x = rnd.uniform(-2.3, 2.3)
        _shell(m, (x, 0.22 * math.sin(1.7 * x) + rnd.uniform(-0.35, 0.35), 0.0), rnd.uniform(0.025, 0.05), ('#e0d2b8', '#c9a08a', '#f0e8da')[k % 3], 40 * k)
    for x in (-1.4, 1.1):
        m.tube([((x - 0.25, 0.1, 0.02), 0.014), ((x + 0.25, 0.22, 0.03), 0.008)], paint('Drift', '#b3a892', True), n=4)


def _fronds(m, rnd, at, out, count, long_, mat):
    """Weed hanging down a face from `at`, spread along it."""
    out = Vector(out).normalized()
    s = Vector((-out.y, out.x, 0))
    for k in range(count):
        p = Vector(at) + s * (k - (count - 1) / 2) * 0.09 + s * rnd.uniform(-0.03, 0.03) + out * 0.02
        l, w, q = long_ * rnd.uniform(0.45, 1), rnd.uniform(0.022, 0.06), s * rnd.uniform(-0.07, 0.07)
        v = [p - s * w * 0.6, p + s * w * 0.6, p + q + s * w - UP * l * 0.6 + out * 0.05, p + q * 1.6 + s * w * 0.3 - UP * l + out * 0.03, p + q * 0.7 - s * w - UP * l * 0.7 + out * 0.05]
        m.add(v, [(0, 1, 2, 3, 4)], mat, smooth=False, hint=tuple(out))
        m.add([q - out * 0.006 for q in v], [(0, 1, 2, 3, 4)], mat, smooth=False, hint=tuple(-out))


def weed_line(m, rnd):
    """Weed hung to dry between two posts."""
    wood = P.timber('#6a4a32')
    for x in (-1.6, 1.6):
        P.pole(m, (x, 0, -0.2), (x, 0, 1.6), 0.045, wood['Z'], n=6)
        m.strut((x, 0.28, 0), (x, 0.02, 0.8), 0.04, 0.04, wood['Z'])
    m.tube([((-1.6 + 3.2 * t, 0, 1.5 - 0.5 * t * (1 - t)), 0.012) for t in (0, 0.25, 0.5, 0.75, 1)], paint('Rope', '#a08a5c'), n=4)
    for k in range(11):
        t = (k + 0.7) / 11.4
        _fronds(m, rnd, (-1.6 + 3.2 * t, 0, 1.52 - 0.5 * t * (1 - t)), (0, -1, 0), 3, rnd.uniform(0.7, 1.0), paint('Weed', (WEED, '#6b5a34', '#5f6b3a')[k % 3]))


def tide_pool(m, rnd):
    """Water caught in a ring of rock: weed, shells, a red star. One can step into it; its rim is knee high at most."""
    rock = paint('Rock', '#6f6e66', True)
    m.lathe([(1.45, 0.03), (0.9, -0.1), (0, -0.16)], paint('Floor', '#8a8468'), n=12, smooth=False, hint=(0, 0, 1), M=Matrix.Diagonal((1, 0.82, 1, 1)))
    m.lathe([(1.4, 0.13), (0, 0.13)], kit.painted('pondWater', '#3f6266', scale=2, depth=0.1), n=14, M=Matrix.Diagonal((1, 0.82, 1, 1)), hint=(0, 0, 1))
    a, k = 0.0, 0
    while a < 6.1:  # great and small, no two alike, some doubled
        s = (1.35, 0.7, 1.0, 0.6, 1.2, 0.85)[k % 6] * rnd.uniform(0.9, 1.1)
        q = rnd.uniform(0.97, 1.08)
        lump(m, rnd, (1.4 * q * math.cos(a), 1.15 * q * math.sin(a), -0.02), (0.38 * s, 0.3 * s, 0.3 * s ** 1.3), rock, n=7 if s > 1 else 5, rings=2)
        a, k = a + 0.42 * s + 0.06, k + 1
    for a in (0.7, 2.1, 2.9, 4.4, 5.3):
        lump(m, rnd, (1.08 * math.cos(a), 0.88 * math.sin(a), 0.11), (0.2, 0.13, 0.06), paint('Weed', (WEED, '#5f6b3a')[int(a) % 2]), n=6, rings=2)
    for k in range(6):
        _shell(m, (1.74 * math.cos(1.05 * k + 0.3), 1.44 * math.sin(1.05 * k + 0.3), 0.0), 0.045, '#e0d2b8', 50 * k)
    v = [(0, 0, 0.05)] + [((0.12 if k % 2 == 0 else 0.045) * math.cos(math.pi * k / 5), (0.12 if k % 2 == 0 else 0.045) * math.sin(math.pi * k / 5), 0) for k in range(10)]
    m.add(v, [(0, 1 + k, 1 + (k + 1) % 10) for k in range(10)], paint('Red', '#a03a2e'), smooth=False, M=T(0.72, -0.3, 0.135), hint=(0, 0, 1))


# -- 16. roots round a big tree, 17. vines over an edge ----------------------------------------------------------------------------------------

def _root_ring(m, rnd, free, reach, thick, count):
    """Roots running out from a trunk of radius `free` that Unity stands in the middle; each dives, comes up once more and is gone."""
    for k in range(count):
        a = 2 * math.pi * k / count + rnd.uniform(-0.15, 0.15)
        far, sway, q = reach * rnd.uniform(0.84, 1.0), rnd.uniform(-0.35, 0.35), thick * rnd.uniform(0.75, 1.05)
        pts = []
        for t, z, s in ((0, 1.9, 1.15), (0.18, 0.75, 1.0), (0.4, 0.3, 0.8), (0.62, 0.45, 0.62), (0.82, 0.12, 0.42), (1, -0.5, 0.18)):
            r, b = free * 0.8 + (far - free * 0.8) * t, a + sway * t
            pts.append((Vector((r * math.cos(b), r * math.sin(b), z * q)), q * s))
        m.tube(pts, bark(), n=5, half=False, side_ref=UP)
        if k % 2 == 0:  # it forks
            p, _ = pts[2]
            b = a + (0.45 if sway < 0 else -0.45)
            e = Vector((math.cos(b), math.sin(b), 0)) * (far - p.length) * 0.75
            m.tube([(p, q * 0.6), (p + e * 0.5 + UP * q * 0.2, q * 0.45), (p + e - UP * q * 0.6, q * 0.12)], bark(), n=4)
        if k % 3 == 1:
            lump(m, rnd, tuple(pts[1][0] + UP * q * 0.6), (q * 1.3, q * 1.1, q * 0.5), paint('Moss', MOSS), n=5, rings=2)


def root_ring_a(m, rnd):
    _root_ring(m, rnd, 0.45, 1.7, 0.17, 8)


def root_ring_b(m, rnd):
    _root_ring(m, rnd, 0.9, 2.55, 0.25, 11)


def _vine_fall(m, rnd, wide, drop, count):
    """Stems that come over an edge at zero and hang to `drop`, in leaf on both sides."""
    stem, leaves = P.flat('#56753a', name='wayVine'), [paint('Leaf', c) for c in ('#4f7236', '#5f843c', '#3f5f30')]
    for k in range(count):
        x = -wide / 2 + wide * (k + 0.5) / count + rnd.uniform(-0.08, 0.08)
        l = drop * rnd.uniform(0.55, 1.0) if k != count // 2 else drop * 0.97
        n = max(3, round(l / 0.7))
        pts = [(Vector((x, 0.16, 0.05)), 0.022)] + [(Vector((x + 0.06 * math.sin(2.2 * j + k), -0.1 - 0.05 * math.sin(j + k), -l * j / n)), 0.02 - 0.012 * j / n) for j in range(n + 1)]
        m.tube(pts, stem, n=3, side_ref=(1, 0, 0))
        z, j = 0.0, k
        while z < l:
            s = 1 if j % 2 else -1
            leafy(m, (x + 0.05 * math.sin(3 * z + k), -0.12, -z), (s * rnd.uniform(0.5, 0.9), -0.35, -0.9), rnd.uniform(0.2, 0.27), rnd.uniform(0.27, 0.36), leaves[j % 3])
            z, j = z + rnd.uniform(0.17, 0.25), j + 1


def vine_a(m, rnd):
    _vine_fall(m, rnd, 2.1, 3.0, 7)


def vine_b(m, rnd):
    _vine_fall(m, rnd, 0.85, 5.0, 3)


# -- 18. snow --------------------------------------------------------------------------------------------------------------------------------------------

def snow():
    return paint('Snow', '#e9eef2')


def _snow_bank(m, long_, deep, high, nx, ny, seed):
    """Blown against a wall at +Y: it climbs to the wall, thins out at both ends, and has a lip on its crest."""
    def at(u, v):
        end = math.sin(math.pi * u) ** 0.6 if 0 < u < 1 else 0
        z = high * end * (v ** 1.7) * (1 + 0.16 * math.sin(5 * u + seed) + 0.08 * math.sin(11 * u))
        return (-long_ / 2 + long_ * u, deep / 2 - deep * (1 - v) * (0.72 + 0.28 * end), min(high, z) - 0.05)
    grid(m, nx, ny, at, snow())


def drift_a(m, rnd):
    _snow_bank(m, 5.0, 1.8, 0.92, 14, 5, 1.0)


def drift_b(m, rnd):
    _snow_bank(m, 3.0, 1.2, 0.62, 10, 5, 2.4)


def drift_corner(m, rnd):
    """For the corner of two walls, at +X and +Y."""
    def at(u, v):
        fade = lambda t: math.sin(math.pi / 2 * min(1, t / 0.75)) if t > 0 else 0  # noqa: E731
        a, b = v ** 1.8 * fade(u), u ** 1.8 * fade(v)
        z = (a + b - a * b) * (1 + 0.06 * math.sin(6 * u + 4 * v))
        return (-1.3 + 2.6 * u, -1.3 + 2.6 * v, 1.1 * min(1, z) - 0.05)
    grid(m, 9, 9, at, snow())


def snow_blocks(m, rnd):
    """What a slide leaves: blocks of hard snow thrown on one another."""
    for k in range(17):
        a, r = 2.4 * k, 1.3 * math.sqrt((k + 0.5) / 17)
        s = rnd.uniform(0.55, 1.15) * (1.2 - 0.45 * r)
        _block(m, rnd, (r * math.cos(a) * 1.05, r * 0.72 * math.sin(a), 0.14 + 0.42 * (1 - (r / 1.4) ** 2)), (0.72 * s, 0.56 * s, 0.42 * s), snow() if k % 3 else paint('Ice', '#c3d6e0'), 30)
    lump(m, rnd, (0, 0, -0.08), (1.45, 1.05, 0.42), snow(), n=10, rings=3)


# -- 19. fire in a mouth ------------------------------------------------------------------------------------------------------------------------------------

def _mouth(m, wide, high, seed, back=True):
    """A deep iron-lipped mouth set before a flat one: dark behind, coals on its sill, flames, two bars. All of it stands before y -0.15, where the old board ends.
    Without `back` one looks past the flames into the mouth behind, and its lip reaches to the wall (sect.py: forge)."""
    fe, dark = iron(), paint('Dark', '#2f2b27')
    h = wide / 2
    to = -0.15 if back else 0.03
    if back:
        m.box((-h, -0.2, 0), (h, -0.15, high), dark)
    for s in (-1, 1):
        a, b = sorted((s * h, s * (h - 0.09)))
        m.box((a, -0.44, 0), (b, to, high), fe)
    m.box((-h, -0.44, high - 0.09), (h, to, high), fe)
    m.box((-h - 0.03, -0.47, 0), (h + 0.03, to, 0.09), fe)
    k = h * 0.39
    for j, x in enumerate((-k, k) if wide > 1.1 else (0,)):
        H.flames(m, (x, -0.31, 0.1), 0.15, high * (0.62 - 0.06 * j), lod=1, seed=seed + j)
    for s in (-1, 1):
        m.box((s * h * 0.36 - 0.015, -0.455, 0.09), (s * h * 0.36 + 0.015, -0.425, high - 0.09), fe, skip=('top', 'bottom'))


def mouth_fire(m, rnd):  # the artifact forge's: its mouth is 1.15 x 1.0 and goes 0.7 m in
    _mouth(m, 1.27, 1.12, 5, back=False)


def mouth_fire_low(m, rnd):  # the alchemy furnace's four: 0.9 x 0.8
    _mouth(m, 1.0, 0.9, 9)


# -- 20. a field ditch and its sluice ---------------------------------------------------------------------------------------------------------------------------

BED = ((-1.2, 0.03), (-1.0, 0.09), (-0.72, 0.0), (-0.42, -0.5), (0.42, -0.5), (0.72, 0.0), (1.0, 0.09), (1.2, 0.03))  # across: how far from the middle, how high


def _ditch(m, rnd, path, closed=False, shoulders=False):
    """Banks and bed along a line of (point, way across); water a hand and a half under the field."""
    earth, grass = paint('Mud', '#5f5240', True), paint('Turf', '#6f7d42')
    rows = [[Vector(p) + Vector(a) * o + UP * (z + (0.02 * math.sin(3.1 * k + 5 * o) if abs(o) > 0.5 and 0 < k < len(path) - 1 else 0)) for o, z in BED] for k, (p, a) in enumerate(path)]
    for a, b in zip(rows, rows[1:]):
        for j in range(len(BED) - 1):
            m.add([a[j], a[j + 1], b[j + 1], b[j]], [(0, 1, 2, 3)], grass if j in (0, 1, 5, 6) else earth, hint=(0, 0, 1))
    if shoulders:  # turf laid over the edge of the cut: the ground is a net of one metre, and showed gaps or stood in the ditch
        side = ((1.2, 0.03), (1.9, 0.03), (2.5, -0.08))
        for s in (-1, 1):
            for (p, w), (q, x) in zip(path, path[1:]):
                for (o, z), (o2, z2) in zip(side, side[1:]):
                    P0, P1, W0, W1 = Vector(p), Vector(q), Vector(w) * s, Vector(x) * s
                    m.add([P0 + W0 * o + UP * z, P0 + W0 * o2 + UP * z2, P1 + W1 * o2 + UP * z2, P1 + W1 * o + UP * z], [(0, 1, 2, 3)], grass, hint=(0, 0, 1))
    water = kit.painted('pondWater', '#3f6266', scale=2, depth=0.1)
    e = [(Vector(p) - Vector(a) * 0.56 - UP * 0.26, Vector(p) + Vector(a) * 0.56 - UP * 0.26) for p, a in path]
    for a, b in zip(e, e[1:]):
        m.add([a[0], a[1], b[1], b[0]], [(0, 1, 2, 3)], water, smooth=False, hint=(0, 0, 1))
    if closed:  # the end bank
        p, a = Vector(path[-1][0]), Vector(path[-1][1])
        n = a.cross(UP).normalized()
        n = n if n.dot(p - Vector(path[-2][0])) > 0 else -n
        v = [p + a * o + UP * z for o, z in BED] + [p + n * 0.35 + a * o * 0.96 + UP * (0.09 if abs(o) < 1.1 else 0.03) for o, _ in BED]
        m.add(v, [(j, j + 1, 9 + j, 8 + j) for j in range(7)], grass, hint=tuple(-n + UP))


def _reeds(m, rnd, spots):
    leaf = [paint('Leaf', c) for c in ('#5f843c', '#8a8f4a')]
    for k, (x, y) in enumerate(spots):
        for j in range(4):
            a = 1.57 * j + k
            leafy(m, (x, y, -0.3), (0.16 * math.cos(a), 0.16 * math.sin(a), 1), 0.035, rnd.uniform(0.55, 0.85), leaf[(j + k) % 2])


def ditch_length(m, rnd):
    _ditch(m, rnd, [((-3 + 1.2 * k, 0, 0), (0, 1, 0)) for k in range(6)], shoulders=True)
    _reeds(m, rnd, ((-2.1, 0.46), (-0.4, -0.48), (0.2, -0.45), (1.9, 0.47)))


def ditch_bend(m, rnd):
    """A quarter turn: in at -Y, out at +X. Both ends are square to the piece's edge at 1.7 m from its middle."""
    path = []
    for k in range(7):
        a = math.pi - math.pi / 2 * k / 6
        path.append(((1.7 + 1.7 * math.cos(a), -1.7 + 1.7 * math.sin(a), 0), (math.cos(a), math.sin(a), 0)))
    _ditch(m, rnd, path)


def ditch_end(m, rnd):
    _ditch(m, rnd, [((-1.3, 0, 0), (0, 1, 0)), ((-0.4, 0, 0), (0, 1, 0)), ((0.5, 0, 0), (0, 1, 0)), ((0.95, 0, 0), (0, 1, 0))], closed=True)
    _reeds(m, rnd, ((0.6, 0.3), (0.7, -0.25)))


def field_sluice(m, rnd):
    """A gate of boards in a stone frame across a ditch (the water runs along Y): drawn up a hand, held by a peg."""
    st, wood = P.stone(0.6, 0.3, hexcol='#8a857a'), P.timber('#6a4a32')
    for s in (-1, 1):
        a, b = sorted((s * 0.5, s * 0.86))
        m.box((a, -0.24, -0.75), (b, 0.24, 0.62), st, skip=('bottom',))
        a, b = sorted((s * 0.86, s * 1.28))
        m.box((a, -0.16, -0.5), (b, 0.16, 0.14), st, skip=('bottom',))
        m.box((s * 0.56 - 0.05, -0.06, 0.62), (s * 0.56 + 0.05, 0.06, 1.72), wood['Z'], skip=('bottom',))
    m.box((-0.5, -0.24, -0.75), (0.5, 0.24, -0.5), st, skip=('bottom',))
    m.box((-0.86, -0.08, 1.7), (0.86, 0.08, 1.84), wood['X'])
    for k in range(4):
        m.box((-0.5, -0.035, -0.32 + 0.22 * k), (0.5, 0.035, -0.115 + 0.22 * k), wood['X'])
    m.box((-0.05, -0.075, -0.3), (0.05, -0.035, 1.9), wood['Z'])
    for z in (0.9, 1.15, 1.4):
        m.box((-0.03, -0.08, z), (0.03, -0.074, z + 0.05), paint('Dark', '#2f2b27'))
    P.pole(m, (0, -0.16, 1.67), (0, 0.13, 1.67), 0.022, iron(), n=5)
    P.pole(m, (-0.24, -0.055, 1.52), (0.24, -0.055, 1.52), 0.025, wood['X'], n=5)
    for s in (-1, 1):
        lump(m, rnd, (s * 0.95, -0.2, 0.1), (0.2, 0.1, 0.07), paint('Moss', MOSS), n=5, rings=2)


# -- the lists build.py reads ---------------------------------------------------------------------------------------------------------------------------------------

L.RECIPES.update({'wayTrunk': trunk, 'wayPillar': pillar, 'wayStatue': statue, 'waySmithy': smithy, 'wayHull': hull})
BUILDINGS = [
    ('trunkShort', 3.2, 1.0, {'land': 'wayTrunk', 'kind': 'short'}), ('trunkLong', 6.9, 2.6, {'land': 'wayTrunk', 'kind': 'long'}), ('trunkBridge', 14.4, 2.4, {'land': 'wayTrunk', 'kind': 'bridge'}),
    ('pillarBroken', 1.8, 1.8, {'land': 'wayPillar', 'kind': 'broken'}), ('pillarDrums', 9.0, 2.4, {'land': 'wayPillar', 'kind': 'drums'}), ('pillarBaseGiant', 5.0, 5.0, {'land': 'wayPillar', 'kind': 'base'}),
    ('statueFallen', 4.6, 1.8, {'land': 'wayStatue', 'kind': 'fallen'}), ('statueHalfSunk', 2.2, 2.0, {'land': 'wayStatue', 'kind': 'sunk'}), ('statueFeet', 2.4, 2.0, {'land': 'wayStatue', 'kind': 'feet'}),
    ('smithyFront', 6.4, 4.8, {'land': 'waySmithy'}),
    ('wreckBow', 6.4, 4.0, {'land': 'wayHull', 'kind': 'bow'}), ('wreckStern', 7.4, 4.2, {'land': 'wayHull', 'kind': 'stern'}), ('wreckRibs', 7.0, 3.8, {'land': 'wayHull', 'kind': 'ribs'}),
]
_OPEN = ()  # nobody bumps into it
# name, its recipe, w, d, what stops one
_SMALL = [
    ('signGourd', sign_gourd, 0.5, 0.9, _OPEN), ('signCloth', sign_cloth, 0.3, 0.9, _OPEN), ('signSword', sign_sword, 0.3, 0.9, _OPEN),
    ('signCup', sign_cup, 0.5, 0.9, _OPEN), ('signPot', sign_pot, 0.5, 0.9, _OPEN), ('signCoin', sign_coin, 0.3, 0.9, _OPEN),
    ('cartBroken', cart_broken, 3.2, 3.4, [((-0.6, -0.65, 0), (1.3, 0.75, 1.0))]), ('cartOverturned', cart_overturned, 3.0, 2.2, [((-0.6, -0.2, 0), (1.2, 0.95, 1.1))]),
    ('cartHalfSunk', cart_sunk, 3.4, 2.0, [((-0.6, -0.65, 0), (1.3, 0.65, 0.6))]),
    ('stumpFresh', stump_fresh, 1.1, 1.1, [((-0.32, -0.32, 0), (0.32, 0.32, 0.42))]), ('stumpOld', stump_old, 1.8, 1.8, [((-0.4, -0.4, 0), (0.4, 0.4, 0.5))]),
    ('litterTwigs', litter_twigs, 1.2, 1.2, _OPEN), ('litterLeaves', litter_leaves, 1.2, 1.2, _OPEN), ('litterBark', litter_bark, 0.9, 0.9, _OPEN),
    ('mushroomsFloor', mushrooms_floor, 0.6, 0.6, _OPEN), ('mushroomsLog', mushrooms_log, 0.7, 0.4, _OPEN),
    ('rubbleHeap', rubble_heap, 2.8, 2.4, [((-0.95, -0.8, 0), (0.95, 0.8, 0.6))]), ('wallStumpA', wall_stump_a, 4.2, 1.1, [((-1.95, -0.28, 0), (0, 0.28, 1.3)), ((0, -0.28, 0), (1.95, 0.28, 0.75))]),
    ('wallStumpB', wall_stump_b, 3.2, 1.1, [((-1.45, -0.28, 0), (1.45, 0.28, 0.6))]), ('pavingBroken', paving_broken, 4.2, 4.2, _OPEN),
    ('gatePostStump', gate_post_stump, 1.1, 1.1, [((-0.5, -0.5, 0), (0.5, 0.5, 0.3)), ((-0.4, -0.4, 0.3), (0.4, 0.4, 1.8))]),
    ('bladeRackRusted', blade_rack, 2.3, 1.2, [((-1.08, -0.15, 0), (1.08, 0.1, 1.45))]), ('bladesInGround', blades_ground, 2.4, 1.8, _OPEN),
    ('driftwoodA', driftwood_a, 2.9, 1.2, [((-1.25, -0.14, 0), (0.6, 0.2, 0.25))]), ('driftwoodB', driftwood_b, 1.7, 0.9, _OPEN), ('tideLine', tide_line, 5.2, 1.4, _OPEN),
    ('weedLine', weed_line, 3.5, 0.7, [((-1.66, -0.06, 0), (-1.54, 0.06, 1.6)), ((1.54, -0.06, 0), (1.66, 0.06, 1.6))]),
    ('tidePool', tide_pool, 3.9, 3.3, _OPEN),
    ('rootRingA', root_ring_a, 3.6, 3.6, _OPEN), ('rootRingB', root_ring_b, 5.4, 5.4, _OPEN), ('vineHangA', vine_a, 2.8, 0.7, _OPEN), ('vineHangB', vine_b, 1.5, 0.7, _OPEN),
    ('snowDriftA', drift_a, 5.0, 1.8, _OPEN), ('snowDriftB', drift_b, 3.0, 1.2, _OPEN), ('snowDriftCorner', drift_corner, 2.6, 2.6, _OPEN),
    ('snowBlocks', snow_blocks, 3.8, 3.0, [((-1.0, -0.65, 0), (1.0, 0.65, 0.65))]),
    ('mouthFire', mouth_fire, 1.4, 1.0, _OPEN), ('mouthFireLow', mouth_fire_low, 1.1, 1.0, _OPEN),
    ('ditchLength', ditch_length, 6.0, 5.0, _OPEN), ('ditchBend', ditch_bend, 5.8, 5.8, _OPEN), ('ditchEnd', ditch_end, 2.7, 2.6, _OPEN),
    ('fieldSluice', field_sluice, 2.7, 0.8, [((-1.28, -0.24, -0.5), (-0.5, 0.24, 0.62)), ((0.5, -0.24, -0.5), (1.28, 0.24, 0.62)), ((-0.5, -0.05, -0.32), (0.5, 0.05, 1.8))]),
]
MAKE = {row[0]: row[1] for row in _SMALL}
kits.PROPS['wayside'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['seed']))
PROPS = [(name, w, d, {'prop': 'wayside'}, list(cols)) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
