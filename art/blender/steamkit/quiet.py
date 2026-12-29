"""The last rows of the overhaul's kit list (--set quiet): a hamlet on a cliff, a book room behind a bookcase, the grotto under the Well Into the Sky, a
shape of stones that is read only from the air, and small scenes that say what happened without a word.
Fronts look to -Y, metres, zero at the ground's middle, unless a piece says otherwise:
  cliffHamlet   brings its own rock, 35 m deep and 21 high; its foot is at y -14.5 and its steps begin at (-15, -15.5); its back wants a slope.
  wellGrotto    its mouth looks to -Y; the rock over it is closed, and wants a slope or a needle's foot behind it.
"""
import math
import random

from mathutils import Matrix, Vector, noise

import country as C
import finds
import frost
import gathering as G
import highland as K
import hotworks
import kit
import kits
import landmarks as L
import parts as P
import redland as R
import wildsouth
from wayside import T, UP, grid, iron, lump, turn

STONES = ('#6d6f69', '#7d7f78', '#8e9088')
FLOORS = (4.8, 9.6, 14.4)
Y0 = (0.0, 7.0, 14.0)  # each terrace's lip
Y1 = (6.3, 13.3, 20.3)  # and the foot of the rock behind it


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='qu' + tag + hexcol.lstrip('#'), bands=bands)


def rocks():
    return [paint('Rock', c, True) for c in STONES]


def streak(x, z, y=0.0):
    q = noise.noise(Vector((x * 0.42, y * 0.42, z * 0.09 + 7.1)))
    return 0 if abs(q) < 0.1 else 1 if q < 0.12 else 2


# -- a hamlet on a cliff (L4186) -------------------------------------------------------------------------------------------------------------

def _rail(m, cols, a, b, z, post, lod):
    if lod == 0:
        P.railing(m, a, b, z, post, height=0.95)
    else:
        for h in (0.9, 0.45)[:3 - lod]:
            m.strut((*a, z + h), (*b, z + h), 0.09, 0.09, post['X'])
        n = max(1, round(math.dist(a, b) / 2.2))
        for k in range(n + 1 if lod == 1 else 0):
            x, y = a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n
            m.box((x - 0.06, y - 0.06, z), (x + 0.06, y + 0.06, z + 0.95), post['Z'], skip=('bottom',))
    cols.append(((min(a[0], b[0]) - 0.05, min(a[1], b[1]) - 0.05, z), (max(a[0], b[0]) + 0.05, max(a[1], b[1]) + 0.05, z + 1.0)))


def _flight(m, cols, x0, way, y0, y1, z0, z1, mat, lod, low=None):
    """Steps along the rock, from x0 toward `way`, and a landing at their head."""
    n = round((z1 - z0) / 0.2)
    for k in range(n):
        a, b = x0 + way * 0.3 * k, x0 + way * 0.3 * (k + 1)
        z = z0 + 0.2 * (k + 1)
        lo, hi = (min(a, b), y0, z0 - 0.4 if low is None else low), (max(a, b), y1, z)
        cols.append((lo, hi))
        if lod < 2:
            m.box((lo[0], lo[1], max(lo[2], z - 1.4)), hi, mat, skip=('bottom',))
    e = x0 + way * 0.3 * n
    if lod == 2:
        m.add([(x0, y0, z0), (e, y0, z1), (e, y1, z1), (x0, y1, z0), (e, y0, z0), (e, y1, z0)], [(0, 1, 2, 3), (0, 4, 1)], mat, smooth=False, hint=(0, -0.4, 1))
    elif lod < 2:  # what fills it under the steps
        m.add([(x0, y0 + 0.02, z0 - 0.4), (e, y0 + 0.02, z0 - 0.4), (e, y0 + 0.02, z1 - 0.3), (x0 + way * 0.6, y0 + 0.02, z0)], [(0, 1, 2, 3)], mat, smooth=False, hint=(0, -1, 0))
    return e


def _roof(m, look, at, half, z, reach, rise, lod, **more):
    """Its tiled hip roof; from far off four plain slopes."""
    if lod == 0:
        return L._hip(m, look, at, half, z, reach, rise, 0, **more)
    tile = kit.painted('tile' + look.tile.lstrip('#'), look.tile, scale=2)
    a, b, top = half[0] + reach, half[1] + reach, more.get('top') or (max(0.2, half[0] - half[1]), 0.05)
    v = [(at[0] + s * x, at[1] + r * y, h) for x, y, h in ((a, b, z - 0.25), (top[0], top[1], z + rise)) for s, r in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    m.add(v, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], tile, smooth=False, hint=lambda c: Vector((c.x - at[0], c.y - at[1], 1)))
    for i in range(4 if lod == 1 else 0):  # the ridges, and the ends that turn up
        p, q = Vector(v[i]), Vector(v[4 + i])
        m.tube([(p + (p - q).normalized() * 0.25 + UP * 0.35, 0.05), (p + UP * 0.08, 0.1), (q + UP * 0.05, 0.1)], tile, n=4, cap_start=True)
    if lod == 1:
        m.strut(v[4], v[5], 0.24, 0.24, tile)
        m.strut(v[7], v[6], 0.24, 0.24, tile)
    m.add(v, [(0, 1, 2, 3)], look.frame['X'], smooth=False, hint=(0, 0, -1))
    return z + rise


def _home(m, cols, look, x0, x1, y0, y1, z, h, lod, door=0.35, upper=False, lit=True):
    """A white house under grey tiles, its back to the rock."""
    post = look.frame
    P.shell(m, x0, x1, y0, y1, z, z + h, look.wall, post, post=0.14, beam=0.2, posts_x=[x0 + (x1 - x0) * t for t in (0.33, 0.67)] if lod < 2 else [], sill=lod == 0)
    cols.append(((x0, y0, z), (x1, y1, z + h)))
    at, half = ((x0 + x1) / 2, (y0 + y1) / 2), ((x1 - x0) / 2, (y1 - y0) / 2)
    if upper:
        _roof(m, look, at, half, z + h, 0.8, 0.8, lod, top=(half[0] - 0.9, half[1] - 0.8), lift=0.3, horn=0.8)
        a, b, zz = half[0] - 1.0, half[1] - 0.9, z + h + 0.6
        P.shell(m, at[0] - a, at[0] + a, at[1] - b, at[1] + b, zz, zz + 1.9, look.wall, post, post=0.13, beam=0.18, posts_x=[at[0]] if lod < 2 else [], sill=False)
        end = _roof(m, look, at, (a, b), zz + 1.9, 0.75, 1.35, lod, lift=0.35, horn=0.9)
        cols.append(((at[0] - a, at[1] - b, z + h), (at[0] + a, at[1] + b, zz + 2.2)))
        if lod < 2:
            for s in (-1, 0.0, 1):
                P.panel(m, look.window, (at[0] + s * a * 0.62, at[1] - b - 0.03, zz + 1.05), 1.0, 1.0)
    else:
        end = _roof(m, look, at, half, z + h, 0.8, 1.45, lod, lift=0.35, horn=0.9)
    if lod < 2:
        d = x0 + (x1 - x0) * door
        P.panel(m, look.door, (d, y0 - 0.03, z + 1.05), 1.35, 2.1, depth=0.07)
        w = x0 + (x1 - x0) * (0.76 if door < 0.5 else 0.24)
        P.panel(m, look.window, (w, y0 - 0.03, z + 1.4), 1.25, 1.1)
        if lit:
            m.strut((d + 1.0, y0, z + 2.3), (d + 1.0, y0 - 0.6, z + 2.3), 0.06, 0.06, post['Y'])
            P.lantern(m, (d + 1.0, y0 - 0.55, z + 2.28), r=0.2, paper=kits.LANTERN_CREAM)
        m.box((d - 0.8, y0 - 0.55, z), (d + 0.8, y0, z + 0.12), paint('Step', '#9b9a90'), skip=('bottom',))
    return end


def cliff_hamlet(spec, lod):
    """Six houses on three shelves of a cliff, one over the other, with stone steps along the face between them, rails at every edge, a deck
    out over the drop with a winch for what is too heavy to carry up, and a small open roof at the top to sit under."""
    look, m, rnd = frost._begin(spec, lod)
    look.frame = P.timber('#5a4636')
    cols, mats, half = [], rocks(), 20.0
    post, wood, flag = look.frame, P.timber('#75614a'), paint('Flag', '#a3a094', True)
    n = (34, 18, 8)[lod]
    xs = [-half + 2 * half * i / n for i in range(n + 1)]
    rough = lambda x, z, s: s * (0.5 + noise.noise(Vector((x * 0.55, z * 0.35, 2.0)))) + 0.5 * s * noise.noise(Vector((x * 1.7, z * 1.1, 5.0)))
    rows = [lambda x: (-1.5 - rough(x, 0, 0.9), -4.0), lambda x: (-0.95 - rough(x, 1, 0.8), 0.5), lambda x: (-0.35 - rough(x, 3, 0.6), 2.6), lambda x: (-0.05 - rough(x, 4, 0.25), 4.45), lambda x: (0.0, FLOORS[0])]
    for k in (0, 1):
        z = FLOORS[k]
        rows += [lambda x, k=k, z=z: (Y1[k], z), lambda x, k=k, z=z: (Y1[k] + 0.12 + max(0, rough(x, z + 1.6, 0.35)), z + 1.7), lambda x, k=k, z=z: (Y1[k] + 0.35 + max(0, rough(x, z + 3.4, 0.3)), z + 3.5), lambda x, k=k: (Y0[k + 1], FLOORS[k + 1])]
    crown = lambda x: 5.2 + 3.2 * noise.noise(Vector((x * 0.13, 0.4, 9.0))) + 1.3 * noise.noise(Vector((x * 0.5, 0.4, 3.0))) - 2.6 * (abs(x) / half) ** 3
    rows += [lambda x: (Y1[2], FLOORS[2]), lambda x: (20.6 + max(0, rough(x, 16, 0.8)), 16.4), lambda x: (21.2 + max(0, rough(x, 18, 1.0)), FLOORS[2] + crown(x) * 0.7), lambda x: (22.6, FLOORS[2] + crown(x)), lambda x: (27.5, FLOORS[2] + crown(x) * 0.8), lambda x: (28.5, -4.0)]
    pts = [[(x, *r(x)) for x in xs] for r in rows]
    v, q = [p for row in pts for p in row], n + 1
    flat = {4, 8, 12}  # the rows that run from a lip to the foot of the rock behind
    faces = {0: [], 1: [], 2: [], 'floor': [], 'top': []}
    for j in range(len(rows) - 1):
        for i in range(n):
            key = 'floor' if j in flat else 'top' if j in (15, 16) else streak((xs[i] + xs[i + 1]) / 2, pts[j][i][2])
            faces[key].append((j * q + i, j * q + i + 1, (j + 1) * q + i + 1, (j + 1) * q + i))
    for key, f in faces.items():
        m.add(v, f, flag if key == 'floor' else paint('Turf', '#6f7d56', True) if key == 'top' else mats[key], smooth=False, hint=(0, 0, 1) if key in ('floor', 'top') else lambda c: Vector((0, -1 if c.y < 26 else 1, 0.25)))
    for s, i in ((-1, 0), (1, n)):  # the two ends, and boulders that hide how true they are
        e = [row[i] for row in pts]
        k = len(e)
        back = [(p[0], 28.5, p[2]) for p in e]
        m.add(e + back, [(j, j + 1, k + j + 1, k + j) for j in range(k - 1)], mats[1], smooth=False, hint=(s, 0, 0))
        for y, z, r in ((-0.6, 0.4, 2.6), (3.0, 3.0, 2.9), (7.4, 5.4, 3.0), (10.5, 8.0, 2.8), (14.6, 10.8, 3.0), (18.0, 13.4, 3.1), (21.8, 16.4, 3.3), (25.0, 9.0, 4.0))[::1 if lod < 2 else 2]:
            lump(m, rnd, (s * (half + rnd.uniform(0.5, 1.6)), y, z - r * 0.9), (r * rnd.uniform(0.85, 1.15), r * rnd.uniform(1.15, 1.5), r * 1.35), mats[rnd.randrange(3)], n=(9, 7, 5)[lod], rings=(4, 3, 2)[lod])
    cols += [((-half, -0.4, -4), (half, 28.4, FLOORS[0])), ((-half, 6.45, FLOORS[0]), (half, 28.4, FLOORS[1])), ((-half, 13.45, FLOORS[1]), (half, 28.4, FLOORS[2])), ((-half, 20.5, FLOORS[2]), (half, 28.4, FLOORS[2] + 3.6))]
    cols += [((s * 20.9 - 1.6, -2.4, -4), (s * 20.9 + 1.6, 9.0, 7.6)) for s in (-1, 1)] + [((s * 20.9 - 1.6, 9.0, -4), (s * 20.9 + 1.6, 28, 16.5)) for s in (-1, 1)]
    # the way up: along the foot of the cliff, then on each shelf against the rock behind it
    stone = P.stone(0.6, 0.2, hexcol='#8e8d86')
    e = _flight(m, cols, -15.0, 1, -2.7, -1.1, 0.0, FLOORS[0], stone, lod, low=-3.0)
    m.box((e, -2.7, -3.0), (e + 1.7, 0.1, FLOORS[0]), stone, skip=('bottom',))
    cols.append(((e, -2.7, -3.0), (e + 1.7, 0.1, FLOORS[0])))
    m.box((-15.0, -1.12, -3.0), (e, -0.3, 0.1), stone, skip=('bottom',)) if lod < 2 else None
    b = _flight(m, cols, 6.0, 1, 4.75, 6.35, FLOORS[0], FLOORS[1], stone, lod)
    c = _flight(m, cols, -6.0, -1, 11.75, 13.35, FLOORS[1], FLOORS[2], stone, lod)
    for x, w, y, k in ((b, 1, 4.75, 1), (c, -1, 11.75, 2)):
        lo, hi = (min(x, x + w * 1.7), y, FLOORS[k - 1]), (max(x, x + w * 1.7), y + 2.4, FLOORS[k])
        m.box(lo, hi, stone, skip=('bottom',))
        cols.append((lo, hi))
    # rails: at every lip, round each landing, and slanting on the steps' open side
    land = (e, e + 1.7)
    for a0, a1, y, z in ((-19.4, land[0], 0.1, 0), (land[1], 7.6, 0.1, 0), (15.4, 19.4, 0.1, 0), (-19.4, b, 7.1, 1), (b + 1.7, 19.4, 7.1, 1), (-19.4, c - 1.7, 14.1, 2), (c, 19.4, 14.1, 2)):
        _rail(m, cols, (a0, y), (a1, y), FLOORS[z], post, lod)
    _rail(m, cols, (land[0] + 0.1, -2.6), (land[1] - 0.05, -2.6), FLOORS[0], post, lod)
    _rail(m, cols, (land[1] - 0.05, -2.6), (land[1] - 0.05, 0.1), FLOORS[0], post, lod)
    for x, w, y, k in ((b, 1, 4.85, 1), (c, -1, 11.85, 2)):
        _rail(m, cols, (x, y), (x + w * 1.65, y), FLOORS[k], post, lod)
        _rail(m, cols, (x + w * 1.65, y), (x + w * 1.65, y + 2.3), FLOORS[k], post, lod)
    for x0, w, y, z in ((-15.0, 1, -2.62, 0.0), (6.0, 1, 4.83, FLOORS[0]), (-6.0, -1, 11.83, FLOORS[1])):
        if lod < 2:
            m.strut((x0 + w * 0.3, y, z + 1.1), (x0 + w * 7.2, y, z + 5.75), 0.08, 0.08, post['X'])
            for k in range(5):
                x, zz = x0 + w * (0.35 + 1.68 * k), z + 0.2 + 1.12 * k
                m.box((x - 0.05, y - 0.05, zz - 0.2), (x + 0.05, y + 0.05, zz + 0.98), post['Z'], skip=('bottom',))
        for k in range(8):
            x, zz = x0 + w * 0.9 * k, z + 0.6 * k
            cols.append(((min(x, x + w * 0.9), y - 0.05, zz), (max(x, x + w * 0.9), y + 0.05, zz + 1.5)))
    # the houses
    top = 0
    for x0, x1, y0, y1, k, h, door, up in ((-18.0, -11.6, 2.5, 6.4, 0, 2.5, 0.35, False), (-9.4, -3.6, 2.6, 6.4, 0, 2.5, 0.62, False), (-3.6, 3.2, 9.5, 13.4, 1, 2.5, 0.35, False),
                                           (5.0, 11.2, 9.6, 13.4, 1, 2.5, 0.62, False), (-10.4, -1.4, 16.3, 20.4, 2, 2.6, 0.5, True), (1.4, 7.6, 16.5, 20.4, 2, 2.5, 0.35, False)):
        top = max(top, _home(m, cols, look, x0, x1, y0, y1, FLOORS[k], h, lod, door, up))
    # an open roof at the end of the top shelf
    z = FLOORS[2]
    for x in (12.4, 16.4):
        for y in (15.3, 18.9):
            m.box((x - 0.1, y - 0.1, z), (x + 0.1, y + 0.1, z + 2.6), post['Z'], skip=('bottom',))
            cols.append(((x - 0.1, y - 0.1, z), (x + 0.1, y + 0.1, z + 2.6)))
    _roof(m, look, (14.4, 17.1), (2.0, 1.8), z + 2.6, 0.8, 1.5, lod, lift=0.45, horn=1.0, ball=True)
    if lod < 2:
        for y in (18.6,):
            m.box((12.6, y - 0.22, z + 0.4), (16.2, y + 0.22, z + 0.47), wood['X'])
            for x in (12.9, 14.4, 15.9):
                m.box((x - 0.06, y - 0.16, z), (x + 0.06, y + 0.16, z + 0.4), wood['Z'], skip=('bottom',))
            cols.append(((12.6, y - 0.22, z), (16.2, y + 0.22, z + 0.47)))
    # the deck over the drop and its winch
    z = FLOORS[0]
    m.box((7.6, -2.6, z - 0.14), (15.4, 0.05, z), wood['X'])
    cols.append(((7.6, -2.6, z - 0.2), (15.4, 0.05, z)))
    for x in (8.0, 10.5, 13.0, 15.0):
        m.box((x - 0.13, -2.8, z - 0.42), (x + 0.13, 0.4, z - 0.14), post['Y'])
        m.strut((x, -2.3, z - 0.4), (x, -0.6, z - 3.0), 0.18, 0.18, post['Z'])
    for a, c_ in (((7.65, -2.5), (10.9, -2.5)), ((12.3, -2.5), (15.35, -2.5)), ((7.65, -2.5), (7.65, 0.05)), ((15.35, -2.5), (15.35, 0.05))):
        _rail(m, cols, a, c_, z, post, lod)
    cols.append(((10.9, -2.6, z), (12.3, -2.45, z + 1.0)))  # the gap the basket comes up by: nobody walks out of it
    if lod < 2:
        for x in (10.8, 12.4):
            m.strut((x, -1.2, z), (11.6, -2.9, z + 3.0), 0.13, 0.13, post['Z'])
        m.strut((11.6, -2.95, z + 2.95), (11.6, -0.5, z + 0.1), 0.12, 0.12, post['Z'])
        m.lathe([(0.2, -0.12), (0.15, 0), (0.2, 0.12)], wood['X'], n=10, smooth=False, M=T(11.6, -2.95, z + 2.75) @ turn(90, 'Y'))
        m.tube([((11.6, -3.15, z + 2.75), 0.022), ((11.6, -3.15, z - 1.2), 0.022)], paint('Rope', '#a8905f'), n=4)
        m.lathe([(0, -1.75), (0.34, -1.75), (0.46, -1.2), (0.42, -1.2), (0.3, -1.68), (0, -1.68)], paint('Wicker', '#93784c', True), n=10, smooth=False, M=T(11.6, -3.15, z))
        for s in (-1, 1):
            m.tube([((11.6 + 0.43 * s, -3.15, z - 1.22), 0.014), ((11.6, -3.15, z - 0.75), 0.014)], paint('Rope', '#a8905f'), n=3)
        m.lathe([(0.13, -0.5), (0.13, 0.5)], wood['X'], n=8, smooth=False, M=T(11.6, -0.75, z + 0.75) @ turn(90, 'Y'))
        for x in (11.05, 12.15):
            m.box((x - 0.06, -0.95, z), (x + 0.06, -0.55, z + 0.95), post['Z'], skip=('bottom',))
        cols.append(((10.95, -1.0, z), (12.25, -0.5, z + 1.0)))
        # what stands about: water, wood, washing, a plot of greens in a trough, a drum of grain
        for x, y, k in ((-10.6, 6.0, 0), (-3.0, 5.7, 0), (3.9, 12.9, 1), (0.6, 19.8, 2), (8.3, 19.6, 2)):
            P.barrel(m, wood['Z'], iron(), r=0.36, h=0.95, M=T(x, y, FLOORS[k]))
            cols.append(((x - 0.36, y - 0.36, FLOORS[k]), (x + 0.36, y + 0.36, FLOORS[k] + 0.95)))
        for x0, y, k in ((-1.6, 5.6, 0), (12.4, 12.7, 1)):
            for j in range(3):
                for i in range(6 - j):
                    P.pole(m, (x0 + 0.26 * i + 0.13 * j, y - 0.45, FLOORS[k] + 0.13 + 0.22 * j), (x0 + 0.26 * i + 0.13 * j, y + 0.45, FLOORS[k] + 0.13 + 0.22 * j), 0.125, wood['Y'], n=6)
            cols.append(((x0 - 0.15, y - 0.45, FLOORS[k]), (x0 + 1.5, y + 0.45, FLOORS[k] + 0.7)))
        for x0, x1, y, k in ((14.6, 18.8, 8.6, 1), (-19.0, -15.4, 9.0, 1)):
            z = FLOORS[k]
            for x in (x0, x1):
                m.box((x - 0.05, y - 0.05, z), (x + 0.05, y + 0.05, z + 2.0), post['Z'], skip=('bottom',))
                cols.append(((x - 0.05, y - 0.05, z), (x + 0.05, y + 0.05, z + 2)))
            m.tube([((x0, y, z + 1.95), 0.012), (((x0 + x1) / 2, y, z + 1.86), 0.012), ((x1, y, z + 1.95), 0.012)], paint('Rope', '#a8905f'), n=3)
            for j, tone in enumerate(('#d9d3c3', '#5d7a8a', '#b9a98c')):
                a = x0 + 0.4 + 1.05 * j
                for s in (1, -1):
                    m.add([(a, y + 0.005 * s, z + 1.87), (a + 0.8, y + 0.005 * s, z + 1.87), (a + 0.76, y + 0.05, z + 0.95), (a + 0.05, y - 0.04, z + 1.02)], [(0, 1, 2, 3)], paint('Cloth', tone), smooth=False, hint=(0, s, 0))
        for x0, k, y in ((-18.6, 1, 11.6), (9.6, 2, 19.4)):
            z = FLOORS[k]
            m.box((x0, y, z), (x0 + 2.6, y + 0.8, z + 0.4), wood['X'], skip=('bottom',))
            m.box((x0 + 0.07, y + 0.07, z + 0.3), (x0 + 2.53, y + 0.73, z + 0.42), paint('Soil', '#51443a'), skip=('bottom',))
            cols.append(((x0, y, z), (x0 + 2.6, y + 0.8, z + 0.5)))
            for j in range(7 if lod == 0 else 0):
                P.ball(m, (x0 + 0.3 + 0.33 * j, y + 0.4, z + 0.5), 0.17, paint('Greens', '#6f8a4a'), n=6, rings=4, squash=(1, 1, 0.8))
        for i in range(26 if lod == 0 else 10):  # what holds on in the cracks
            x, k = rnd.uniform(-18, 18), rnd.randrange(3)
            y, z = ((-0.7, rnd.uniform(1.2, 4.0)), (Y1[0] + 0.4, rnd.uniform(6.9, 9.2)), (Y1[1] + 0.4, rnd.uniform(11.8, 14.0)))[k]
            P.ball(m, (x, y, z), rnd.uniform(0.25, 0.55), paint('Bush', ('#5f7048', '#6d7d4e')[i % 2], True), n=7, rings=4, squash=(1.2, 0.7, 0.8))
    return L._out(m, cols, FLOORS[2] + 6.5)


# -- a room behind a bookcase (L3372) --------------------------------------------------------------------------------------------------------

SPINES = ('#7a3b30', '#3f5663', '#8d7a4e', '#5c6a4c', '#4b3f4f', '#b8a888')


def _case(m, cols, rnd, x0, x1, y, z, h, w, lod, full=1.0):
    """A bookcase to look at from -Y: its front at y, 0.42 deep, its back boarded."""
    d, n = 0.42, max(1, round((x1 - x0) / 1.1))
    m.box((x0, y + d - 0.05, z), (x1, y + d, z + h), w['Z'], skip=('bottom',))
    for i in range(n + 1):
        x = x0 + (x1 - x0 - 0.07) * i / n
        m.box((x, y, z), (x + 0.07, y + d - 0.04, z + h), w['Z'], skip=('bottom',))
    rows = [z + 0.12 + (h - 0.2) * k / 5 for k in range(6)]
    for zz in rows:
        m.box((x0, y - 0.01, zz - 0.045), (x1, y + d - 0.03, zz), w['X'])
    cols.append(((x0, y, z), (x1, y + d, z + h)))
    if lod == 2:
        return
    for zz, up in zip(rows, rows[1:]):
        for i in range(n):
            a, b = x0 + (x1 - x0) * i / n + 0.09, x0 + (x1 - x0) * (i + 1) / n - 0.05
            if rnd.random() > full:
                continue
            if rnd.random() < 0.3:  # scrolls, their ends out
                for k in range(5 if lod == 0 else 2):
                    for j in range(2 if k < 4 else 1):
                        c = (a + 0.07 + (0.125 if lod == 0 else 0.3) * k + 0.06 * j, zz + 0.055 + 0.1 * j)
                        P.pole(m, (c[0], y + 0.03, c[1]), (c[0], y + 0.34, c[1]), 0.05, paint('Scroll', '#d8c9a4'), n=6)
                continue
            x = a
            while x < b - 0.16:  # books lie flat in piles
                t, high = rnd.uniform(0.16, 0.26), rnd.uniform(0.35, 0.92) * (up - zz - 0.06)
                s = 0
                while s < high - 0.02:
                    q = rnd.uniform(0.035, 0.075) if lod == 0 else high
                    g = rnd.uniform(0, 0.02)
                    m.box((x + g, y + 0.03 + g, zz + s), (min(x + t, b), y + 0.33, zz + min(s + q, high)), paint('Book', SPINES[rnd.randrange(6)]), skip=('bottom', 'back'))
                    s += q + 0.004
                x += t + 0.02


def book_pavilion(spec, lod):
    """A reading house with an open front, its back wall all books. The case on the right stands a man's width out from the wall, and one sees it only from
    the left: behind it is a doorway, and behind that a narrow room somebody kept for themself."""
    look, m, rnd = frost._begin(spec, lod)
    look.frame = P.timber('#5d4030')
    post, dark, floor, cols, z = look.frame, P.timber('#4a372a'), P.timber('#80684c'), [], 0.45
    solid = lambda lo, hi, mat, **k: R._solid(m, cols, lo, hi, mat, **k)
    solid((-5.2, -4.0, -0.8), (5.2, 4.6, z - 0.08), P.stone(0.6, 0.2, hexcol='#8e8d86'), skip=('bottom',))
    m.box((-5.0, -3.8, z - 0.09), (5.0, 4.4, z), floor['X'], skip=('bottom',))
    cols.append(((-5.0, -3.8, 0), (5.0, 4.4, z)))
    for k in range(2):
        solid((-1.3, -4.0 - 0.34 * (k + 1), -0.6), (1.3, -4.0 - 0.34 * k, z - 0.15 * (k + 1)), P.stone(0.6, 0.2, hexcol='#8e8d86'), skip=('bottom',))
    h = 3.0
    # the walls: two sides, the back, and the one the books stand before, with its doorway at x 2.6 to 3.7
    for lo, hi in (((-4.7, -1.2, z), (-4.56, 4.1, z + h)), ((4.56, -1.2, z), (4.7, 4.1, z + h)), ((-4.7, 3.96, z), (4.7, 4.1, z + h)), ((-4.6, 1.75, z), (2.5, 1.89, z + h)), ((3.7, 1.75, z), (4.6, 1.89, z + h))):
        solid(lo, hi, look.wall, skip=('bottom',))
    m.box((2.5, 1.75, z + 2.1), (3.7, 1.89, z + h), look.wall)
    for x in (2.5, 3.62):
        m.box((x, 1.7, z), (x + 0.08, 1.94, z + 2.1), post['Z'], skip=('bottom',))
    for x in (-4.63, -1.7, 1.7, 4.63):
        for y in (-3.3,) + ((-1.2, 4.03) if abs(x) > 2 else ()):
            m.lathe([(0.13, z), (0.12, z + h)], post['Z'], n=(10, 6, 4)[lod], smooth=lod == 0, M=T(x, y, 0))
            m.lathe([(0.22, z), (0.2, z + 0.16), (0.14, z + 0.2)], P.stone(0.6, 0.2, hexcol='#8e8d86'), n=8, smooth=False, M=T(x, y, 0)) if lod < 2 else None
            cols.append(((x - 0.12, y - 0.12, z), (x + 0.12, y + 0.12, z + h)))
    for y in (-3.3, 4.03):
        m.box((-4.8, y - 0.1, z + h - 0.24), (4.8, y + 0.1, z + h), post['X'])
    for x in (-4.63, 4.63):
        m.box((x - 0.1, -3.4, z + h - 0.24), (x + 0.1, 4.1, z + h), post['Y'])
    end = L._hip(m, look, (0, 0.37), (4.7, 3.75), z + h, 1.0, 2.3, 2 if lod else 0, lift=0.5, horn=1.2, ball=True)
    # the books
    _case(m, cols, rnd, -4.5, 0.75, 1.3, z, 2.45, dark, lod)
    _case(m, cols, rnd, 0.55, 4.5, 0.05, z, 2.45, dark, lod)  # this one stands out from the wall: its back is 1.28 m from it
    if lod < 2:
        for s in (-1, 1):  # low tables, a cushion each
            x = s * 2.6
            m.box((x - 0.7, -1.95, z + 0.36), (x + 0.7, -1.35, z + 0.42), dark['X'])
            for u in (-0.6, 0.6):
                m.box((x + u - 0.05, -1.9, z), (x + u + 0.05, -1.4, z + 0.36), dark['Z'], skip=('bottom',))
            cols.append(((x - 0.7, -1.95, z), (x + 0.7, -1.35, z + 0.42)))
            m.taper((x, -2.45), z, z + 0.1, (0.62, 0.62), (0.52, 0.52), paint('Cushion', '#7d4a3a'), skip=('bottom',))
            m.box((x - 0.24, -1.8, z + 0.42), (x + 0.22, -1.5, z + 0.435), paint('Page', '#e4dabd'), skip=('bottom',))
            P.ball(m, (x + 0.5, -1.62, z + 0.47), 0.05, paint('Ink', '#2a2a2c'), n=6, rings=4)
        # the room behind: a bench to sleep on, a table under a lamp, a chest, a scroll half unrolled
        m.box((-4.4, 2.0, z + 0.34), (-2.5, 2.9, z + 0.42), dark['X'])
        m.box((-4.35, 2.05, z + 0.42), (-2.55, 2.85, z + 0.5), paint('Quilt', '#5d6f7b', True), skip=('bottom',))
        m.box((-4.3, 2.1, z), (-2.6, 2.8, z + 0.34), dark['Z'], skip=('bottom',))
        cols.append(((-4.4, 2.0, z), (-2.5, 2.9, z + 0.5)))
        m.box((-1.6, 3.2, z + 0.66), (0.4, 3.9, z + 0.73), dark['X'])
        for x in (-1.5, 0.24):
            m.box((x, 3.25, z), (x + 0.07, 3.85, z + 0.66), dark['Z'], skip=('bottom',))
        cols.append(((-1.6, 3.2, z), (0.4, 3.9, z + 0.73)))
        m.box((-1.1, 3.35, z + 0.73), (-0.2, 3.65, z + 0.742), paint('Page', '#e4dabd'), skip=('bottom',))
        for x in (-1.13, -0.17):
            P.pole(m, (x, 3.32, z + 0.765), (x, 3.68, z + 0.765), 0.035, dark['Y'], n=7)
        m.lathe([(0.07, 0), (0.03, 0.04), (0.025, 0.16), (0.09, 0.19), (0.1, 0.23)], iron(), n=8, M=T(0.15, 3.6, z + 0.73))
        m.lathe([(0.075, 0.2), (0.09, 0.3), (0.05, 0.42), (0, 0.44)], P.flat('#efe2c0', name='lanternPaperefe2c0'), n=8, M=T(0.15, 3.6, z + 0.73))
        P.crate(m, (1.3, 3.35, z), (2.1, 3.9, z + 0.5), dark['X'], post['Z'])
        cols.append(((1.3, 3.35, z), (2.1, 3.9, z + 0.5)))
        m.box((3.75, 2.05, z + 1.1), (4.55, 2.35, z + 1.15), dark['X'])
        for k in range(5):
            m.box((3.8 + 0.14 * k, 2.08, z + 1.15), (3.92 + 0.14 * k, 2.3, z + 1.3 + 0.04 * (k % 3)), paint('Book', SPINES[k % 6]), skip=('bottom',))
        for x in (-3.2, 3.2):
            P.lantern(m, (x, -2.6, z + h - 0.25), r=0.22, paper=kits.LANTERN_CREAM)
    return L._out(m, cols, end + 0.4)


# -- under the Well Into the Sky (L2754) -----------------------------------------------------------------------------------------------------

def well_grotto(spec, lod):
    """A hollow at the needle's foot, open to the front. High in its roof is a round hole with daylight in it, whatever the hour, and in the pool beneath lies the
    same noon sky with its clouds that the well above shows."""
    _, m, rnd = frost._begin(spec, lod)
    cols, mats = [], rocks()
    n, seed = (30, 20, 12)[lod], Vector((3.1, 8.4, 0))
    mouth = math.radians(27)  # half of what is open, seen from the middle, up to 3.6 m
    ang = [-math.pi / 2 + mouth + (2 * math.pi - 2 * mouth) * i / (n - 1) for i in range(n)]
    rn = lambda a, z, s: noise.noise(Vector((math.cos(a) * 2.1, math.sin(a) * 2.1, z * 0.4)) + seed) * s
    hs = (-1.0, 0.0, 1.2, 2.4, 3.6, 4.6, 5.4)
    rin = lambda z: 4.7 if z < 0.5 else 4.7 * math.sqrt(max(0.05, 1 - (max(0, z) / 5.9) ** 2.6))
    pin = lambda a, z: (rin(z) * (1 + rn(a, z, 0.16)) * math.cos(a), 0.6 + rin(z) * (1 + rn(a, z, 0.16)) * math.sin(a), z)
    # inside: walls from side to side of the mouth, and over 3.6 m all the way round, up to the hole
    v = [pin(a, z) for z in hs for a in ang]
    for t in range(3):
        m.add(v, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(4) for i in range(n - 1) if streak(ang[i] * 5, hs[j]) == t], mats[t], smooth=False, hint=lambda c: Vector((-c.x, 0.6 - c.y, 0)))
    full = ang + [-math.pi / 2 - mouth + 2 * mouth * i / 5 for i in range(1, 5)]
    N = len(full)
    hole = lambda a, z: (1.35 * math.cos(a), 0.9 + 1.35 * math.sin(a), z)
    vv = [pin(a, z) for z in hs[4:] for a in full] + [hole(a, 5.7) for a in full] + [hole(a, 7.4) for a in full]
    for t in range(3):
        m.add(vv, [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(4) for i in range(N) if streak(full[i] * 5, 4 + j) == t], mats[t], smooth=False, hint=lambda c: Vector((-c.x, 0.9 - c.y, -0.6 if c.z < 5.75 else 0)))
    day = P.flat('#d9ecff', name='lanternPaperd9ecff')
    m.add([hole(a, 7.3) for a in full], [tuple(range(N))], day, smooth=False, hint=(0, 0, -1))
    # outside: a shoulder of rock, its mouth framed by two leaning slabs and a third across them
    def out(a, z):
        r = (6.7 - 0.05 * z - 0.05 * z * z) * (1 + rn(a, z + 4, 0.3) + 0.09 * noise.noise(Vector((math.cos(a) * 5, math.sin(a) * 5, z))))
        return (r * math.cos(a), 0.9 + r * math.sin(a), z + (1.5 * noise.noise(Vector((math.cos(a) * 1.7, math.sin(a) * 1.7, z + 0.5))) if z > 3.7 else 0))
    zs = (-3.0, 0.0, 1.8, 3.6, 5.6, 7.4, 8.8)
    o = [out(a, z) for z in zs[:4] for a in ang]
    for t in range(3):
        m.add(o, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(3) for i in range(n - 1) if streak(ang[i] * 6, zs[j], 4) == t], mats[t], smooth=False, hint=lambda c: Vector((c.x, c.y - 0.9, 0)))
    o = [out(a, z) for z in zs[3:] for a in full] + [(0.3, 1.2, 9.6)]
    for t in range(3):
        m.add(o, [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(3) for i in range(N) if streak(full[i] * 6, zs[3 + j], 4) == t], mats[t], smooth=False, hint=lambda c: Vector((c.x, c.y - 0.9, 0.3)))
    m.add(o, [(3 * N + i, 3 * N + (i + 1) % N, 4 * N) for i in range(N)], paint('Turf', '#6f7d56', True), smooth=False, hint=(0, 0, 1))
    for i, s in ((0, -1), (n - 1, 1)):  # the mouth's two cheeks (ang starts on the right of -Y), and its lintel
        a = ang[i]
        w = [pin(a, z) for z in (-1.0, 0.0, 1.8, 3.6)] + [out(a, z) for z in (-1.0, 0.0, 1.8, 3.6)]
        m.add(w, [(k, k + 1, 5 + k, 4 + k) for k in range(3)], mats[1], smooth=False, hint=(-math.cos(a), 0, 0))
    k = 6
    arc = [-math.pi / 2 - mouth + 2 * mouth * i / k for i in range(k + 1)]
    m.add([pin(a, 3.6) for a in arc] + [out(a, 3.6) for a in arc], [(i, i + 1, k + 2 + i, k + 1 + i) for i in range(k)], mats[0], smooth=False, hint=(0, 0, -1))
    for x, y, r, h in ((-4.4, -4.7, 1.5, 3.7), (4.5, -4.6, 1.65, 3.2), (-6.2, -2.8, 1.9, 2.4), (6.5, -2.2, 2.0, 2.7), (-7.6, 1.4, 2.3, 3.0), (7.5, 2.6, 2.3, 3.6), (-3.8, 8.0, 2.4, 3.6), (3.9, 8.1, 2.6, 4.4)):
        lump(m, rnd, (x, y, -0.2), (r, r * 1.05, h), mats[rnd.randrange(3)], n=(9, 7, 5)[lod], rings=(4, 3, 2)[lod])
        cols.append(((x - r * 0.75, y - r * 0.75, -1), (x + r * 0.75, y + r * 0.75, h * 0.8)))
    for i in range(12):  # what stops one: short boxes round the wall, never before the mouth
        a = -math.pi / 2 + mouth + 0.16 + (2 * math.pi - 2 * mouth - 0.32) * i / 11
        x, y = 5.65 * math.cos(a), 0.6 + 5.65 * math.sin(a)
        cols.append(((x - 0.95, y - 0.95, -1), (x + 0.95, y + 0.95, 5)))
    cols.append(((-6, -5, 3.9), (6, 6.5, 8.5)))
    # its floor, the pool and the sky in it
    m.lathe([(5.0, -0.3), (5.0, 0.03), (0, 0.05)], paint('Path', '#8b897e', True), n=n, smooth=False, M=T(0, 0.6, 0))
    cols.append(((-4.2, -3.4, -0.6), (4.2, 4.6, 0.04)))
    m.lathe([(2.05, 0.0), (2.0, 0.34), (1.62, 0.4), (1.55, 0.2), (1.55, 0.05)], P.stone(0.6, 0.2, hexcol='#a5a39a'), n=(20, 14, 9)[lod], smooth=False, M=T(0, 0.9, 0))
    cols += [((-1.9, 0.1, 0), (1.9, 1.7, 0.4)), ((-0.8, -1.0, 0), (0.8, 2.8, 0.4)), ((-1.42, -0.5, 0), (1.42, 2.3, 0.4))]
    sky = kit.painted('lanternPaper7cc4f2', '#7cc4f2', scale=1.4, depth=0.05)
    c = (20, 14, 9)[lod]
    m.add([(1.58 * math.cos(2 * math.pi * k / c), 0.9 + 1.58 * math.sin(2 * math.pi * k / c), 0.26) for k in range(c)], [tuple(range(c))], sky, smooth=False, hint=(0, 0, 1))
    if lod < 2:
        for x, y, s in ((-0.5, 0.35, 0.42), (-0.1, 0.5, 0.34), (0.3, 0.38, 0.28), (0.6, -0.55, 0.32), (0.25, -0.62, 0.26), (-0.75, -0.6, 0.2)):
            m.lathe([(s, 0.0), (s * 0.8, 0.012), (0, 0.016)], day, n=10, smooth=False, M=T(x, 0.9 + y, 0.265) @ Matrix.Diagonal((1.4, 0.7, 1, 1)))
        for i in range(14):  # moss where the light reaches
            a, r = rnd.uniform(0, 6.28), rnd.uniform(2.3, 3.4)
            m.lathe([(rnd.uniform(0.2, 0.5), 0), (0.12, 0.05), (0, 0.06)], paint('Moss', '#6d8a52', True), n=7, smooth=False, M=T(r * math.cos(a), 0.9 + r * math.sin(a), 0.04) @ Matrix.Diagonal((1.3, 0.8, 1, 1)))
        m.box((2.1, 3.0, 0.02), (3.4, 3.5, 0.42), P.stone(0.6, 0.2, hexcol='#a5a39a'), skip=('bottom',), M=T(0, 0, 0))
        cols.append(((2.1, 3.0, 0), (3.4, 3.5, 0.42)))
    return L._out(m, cols, 9.4)


# -- small scenes and small things -----------------------------------------------------------------------------------------------------------

def pale_slabs(m, rnd):
    """Five white slabs in a row, sunk almost to their tops. Sixty of these rows make one great crane, which nobody on the ground can read (L2926)."""
    for k in range(5):
        a, w, d = -2.56 + 1.28 * k, rnd.uniform(1.12, 1.24), rnd.uniform(1.25, 1.5)
        m.taper((a, rnd.uniform(-0.06, 0.06)), -0.55, rnd.uniform(0.1, 0.2), (w, d), (w - 0.1, d - 0.12), paint('Pale', ('#dcd8cb', '#cfcabb')[k % 2], True), skip=('bottom',), M=turn(rnd.uniform(-2, 2)))


def meal_left(m, rnd):
    """A meal for two that nobody finished: one bowl full, one stool thrown over, the pot boiled dry on dead coals (L4327)."""
    w, clay, dark = P.timber('#6f5a42'), paint('Clay', '#8a5f45'), paint('Soot', '#2d2a28')
    m.box((-0.62, -0.42, 0.4), (0.62, 0.42, 0.46), w['X'])
    for x in (-0.52, 0.52):
        m.box((x - 0.05, -0.34, -0.05), (x + 0.05, 0.34, 0.4), w['Z'], skip=('bottom',))
    bowl = [(0, 0), (0.045, 0), (0.1, 0.07), (0.09, 0.07), (0.05, 0.02), (0, 0.02)]
    for x, y, full in ((-0.3, -0.18, True), (0.3, 0.16, False)):
        m.lathe(bowl, paint('Bowl', '#c9cfc8'), n=10, M=T(x, y, 0.46))
        if full:
            m.lathe([(0.088, 0.062), (0.05, 0.085), (0, 0.09)], paint('Rice', '#e6dfc8'), n=8, smooth=False, M=T(x, y, 0.46))
    for a, b in (((-0.14, -0.3, 0.468), (-0.12, -0.06, 0.468)), ((-0.11, -0.3, 0.468), (-0.1, -0.06, 0.468)), ((0.42, 0.02, 0.468), (0.56, 0.2, 0.468)), ((0.7, 0.1, 0.012), (0.86, -0.08, 0.012))):
        P.pole(m, a, b, 0.007, w['Y'], n=4)
    m.lathe([(0, 0), (0.15, 0), (0.16, 0.025), (0, 0.02)], paint('Bowl', '#c9cfc8'), n=12, M=T(0.02, 0.05, 0.46))
    m.tube([((-0.06, 0.04, 0.5), 0.022), ((0.03, 0.06, 0.505), 0.03), ((0.1, 0.07, 0.5), 0.012), ((0.14, 0.09, 0.5), 0.024)], paint('Fish', '#a08f78'), n=6, cap_start=True, cap_end=True)
    m.lathe([(0, 0), (0.03, 0), (0.042, 0.05), (0.036, 0.05), (0, 0.01)], paint('Bowl', '#c9cfc8'), n=8, M=T(0.44, -0.2, 0.5) @ turn(96, 'X'))
    for M in (T(0, -0.85, 0), T(0.35, 0.98, 0.17) @ turn(94, 'X') @ turn(20)):
        m.lathe([(0.17, 0.3), (0.18, 0.34), (0, 0.35)], w['X'], n=10, smooth=False, M=M)
        for k in range(3):
            a = 2.1 * k + 0.4
            q = M @ Vector((0.14 * math.cos(a), 0.14 * math.sin(a), 0))
            m.strut(tuple(q), tuple(M @ Vector((0.09 * math.cos(a), 0.09 * math.sin(a), 0.31))), 0.04, 0.04, w['Z'])
    for k in range(8):
        a = math.pi * k / 4
        lump(m, rnd, (-1.35 + 0.34 * math.cos(a), 0.5 + 0.34 * math.sin(a), 0), (0.13, 0.12, 0.13), paint('Hearth', '#77756e', True), n=6, rings=2)
    m.lathe([(0.3, 0.0), (0.2, 0.05), (0, 0.06)], dark, n=9, smooth=False, M=T(-1.35, 0.5, 0))
    m.lathe([(0, 0.16), (0.14, 0.16), (0.22, 0.27), (0.2, 0.42), (0.215, 0.44), (0.18, 0.44), (0.18, 0.28), (0, 0.2)], dark, n=12, M=T(-1.35, 0.5, 0))


def sword_by_grave(m, rnd):
    """A low mound with an unwritten stone, a broken sword stood in the earth before it, and the rest of the blade laid on top (L4327)."""
    earth, stone, steel = paint('Earth', '#6b5d49', True), paint('Slab', '#85847c', True), paint('Steel', '#9aa3a8')
    grid(m, 10, 7, lambda u, v: ((u - 0.5) * 2.5, (v - 0.5) * 1.5 + 0.1, 0.5 * max(0, math.cos(math.pi * (u - 0.5)) * math.cos(math.pi * (v - 0.5))) ** 0.7 - 0.08 + 0.02 * math.sin(9 * u + 7 * v)), earth)
    m.box((-0.3, -0.09, -0.3), (0.3, 0.09, 0.95), stone, M=T(0, 1.02, 0) @ turn(-5, 'X') @ turn(3, 'Y'), skip=('bottom',))
    m.taper((0, 0), 0.95, 1.08, (0.6, 0.18), (0.3, 0.14), stone, M=T(0, 1.02, 0) @ turn(-5, 'X') @ turn(3, 'Y'))
    M = T(0.05, -0.95, 0) @ turn(-9, 'Y') @ turn(6, 'X')
    m.taper((0, 0), -0.12, 0.42, (0.05, 0.012), (0.055, 0.014), steel, M=M, skip=('bottom',))
    m.box((-0.11, -0.025, 0.42), (0.11, 0.025, 0.46), paint('Brass', '#a98440'), M=M)
    m.lathe([(0.018, 0.46), (0.021, 0.54), (0.018, 0.64), (0.028, 0.66), (0.02, 0.7), (0, 0.705)], paint('Grip', '#4a2f2a'), n=7, M=M)
    m.tube([(tuple(M @ Vector(p)), 0.009) for p in ((0, 0, 0.69), (0.07, -0.03, 0.6), (0.09, -0.04, 0.42), (0.12, -0.03, 0.27))], paint('Tassel', '#8a3a33'), n=4)
    B = T(-0.1, 0.12, 0.44) @ turn(24) @ turn(4, 'Y')
    v = [(-0.36, -0.027, 0), (0.28, -0.025, 0), (0.4, 0, 0), (0.28, 0.025, 0), (-0.32, 0.027, 0)]
    m.add([(x, y, 0.012) for x, y, _ in v] + v, [(0, 1, 2, 3, 4)] + [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)], steel, smooth=False, M=B, hint=lambda c: c - (B @ Vector((0, 0, -0.1))))
    m.lathe([(0, 0), (0.035, 0), (0.05, 0.05), (0.042, 0.05), (0, 0.012)], paint('Bowl', '#c9cfc8'), n=8, M=T(-0.42, -0.72, 0.0))
    for k in range(3):
        P.pole(m, (0.36 + 0.05 * k, -0.7, -0.02), (0.37 + 0.055 * k, -0.7 + 0.01 * k, 0.2 - 0.05 * k), 0.006, paint('Incense', '#7d4234'), n=4)


def broken_circle(m, rnd):
    """A formation that failed: a ring of carved slabs heaved up from one side, its lamp posts down, the stone in its middle burst (L4327)."""
    st, cut, burnt = paint('Slab', '#85847c', True), paint('Cut', '#4f6a72'), paint('Burnt', '#3b3734', True)
    for k in range(12):
        a, up = math.pi * k / 6, max(0, math.cos(math.pi * k / 6 - 0.7))
        M = turn(math.degrees(a)) @ T(2.9, 0, 0.05 + 0.3 * up) @ turn(-38 * up * rnd.uniform(0.7, 1.1), 'Y') @ turn(rnd.uniform(-7, 7) * up, 'X') @ turn(rnd.uniform(-3, 3) + 8 * up)
        m.box((-0.62, -0.68, -0.3), (0.62, 0.68, 0.06), st, M=M, skip=('bottom',))
        for lo, hi in (((-0.5, -0.03), (0.5, 0.03)), ((0.18, -0.5), (0.24, 0.5)), ((-0.3, 0.2 * (k % 3 - 1) - 0.03), (0.2, 0.2 * (k % 3 - 1) + 0.03))):
            m.box((*lo, 0.055), (*hi, 0.066), cut, M=M, skip=('bottom',))
    m.lathe([(1.7, 0.0), (0.9, 0.025), (0, 0.03)], burnt, n=13, smooth=False)
    for k in range(9):
        a, r = 0.7 * k, rnd.uniform(0.35, 1.7)
        lump(m, rnd, (r * math.cos(a), r * math.sin(a), 0), (rnd.uniform(0.12, 0.34), 0.2, rnd.uniform(0.14, 0.5)), st, n=6, rings=2)
    for k, down in ((2, True), (5, False), (8, True), (11, False)):
        a = math.pi * k / 6 + 0.26
        x, y = 3.9 * math.cos(a), 3.9 * math.sin(a)
        M = T(x, y, 0.16) @ turn(math.degrees(a) + 24) @ turn(88, 'Y') if down else T(x, y, 0) @ turn(5, 'X')
        m.lathe([(0.2, -0.2 if not down else 0), (0.17, 0.2), (0.12, 0.3), (0.12, 1.0), (0.22, 1.1), (0.22, 1.18), (0, 1.2)], st, n=8, smooth=False, M=M)


def bones_at_chess(m, rnd):
    """Two who sat down to a game and never got up, the board between them unfinished (L3369)."""
    wildsouth.sands_thing(m, {'thing': 'chessTable', 'seed': 'bonesAtChess'})
    for name, s, bow in (('gameA', 1, 0.0), ('gameB', -1, 0.12)):  # one still upright, one bent over the board
        at = lambda x, y, z: (x * s, y * s, z)
        finds.POSES[name] = (at(0, 0.84 - bow, 0.92 - bow * 0.4), at(0, 0.8, 0.42), at(0, -1, 0.1), at(0.02, 0.77 - bow * 1.5, 1.07 - bow * 0.8), at(0.1, -1, -0.6 - bow * 3),
                             (at(-0.17, 0.82 - bow, 0.88 - bow * 0.4), at(-0.28, 0.64, 0.64), at(-0.13, 0.38, 0.535)), (at(0.17, 0.82 - bow, 0.88 - bow * 0.4), at(0.29, 0.7, 0.62), at(0.18, 0.5, 0.5)),
                             (at(-0.09, 0.77, 0.4), at(-0.16, 0.42, 0.41), at(-0.17, 0.47, 0.04)), (at(0.09, 0.77, 0.4), at(0.17, 0.41, 0.42), at(0.2, 0.52, 0.04)), at(0, -1, 0))
        finds.dead(m, rnd, name)


def mat_ring(m, rnd):
    """Eight old straw mats in a ring round a flat stone, most of them worn through at the knees, one new; snow lies on those nobody uses (L1992)."""
    straw, worn, snow = [paint('Mat', c, True) for c in ('#a08a5c', '#8f7c55')], paint('MatWorn', '#6b5c43', True), paint('Snow', '#e9eef2')
    m.lathe([(0.75, -0.1), (0.72, 0.12), (0, 0.14)], paint('Slab', '#85847c', True), n=11, smooth=False)
    m.lathe([(0.16, 0), (0.2, 0.12), (0.17, 0.14), (0.14, 0.1), (0, 0.1)], paint('Bronze', '#6f6a4c'), n=9, M=T(0, 0, 0.14))
    for k in range(8):
        a = 45 * k + rnd.uniform(-4, 4)
        M = turn(a) @ T(0, -2.35 + rnd.uniform(-0.08, 0.08), 0) @ turn(rnd.uniform(-9, 9))
        for j, r in enumerate((0.44, 0.33, 0.22, 0.11)):
            m.lathe([(r, -0.03), (r, 0.05), (r - 0.05, 0.068), (r - 0.11, 0.05)], straw[(j + k) % 2], n=12, smooth=False, M=M)
        if k == 3:
            m.lathe([(0.4, 0.06), (0.3, 0.1), (0, 0.12)], paint('MatNew', '#c8b071', True), n=12, smooth=False, M=M)
        elif k in (1, 6):
            m.lathe([(0.4, 0.055), (0.31, 0.11), (0.15, 0.15), (0, 0.16)], snow, n=12, M=M)
        else:
            for x in (-0.13, 0.13):
                m.lathe([(0.1, 0.07), (0, 0.072)], worn, n=8, smooth=False, M=M @ T(x, 0.05, 0) @ Matrix.Diagonal((0.9, 1.5, 1, 1)))


def tamers_floor(spec, lod):
    """Where the beast sect's novices practise: a round floor with a ring of nine stones cut in it, four bowls of real fire at its edge, and in the middle a boar
    of wood and rope on a post, much bitten and much mended (L1244)."""
    _, m, rnd = frost._begin(spec, lod)
    cols, st, cut = [], P.stone(0.6, 0.2, hexcol='#8b8c80'), paint('Cut', '#5d7d58')
    n = (30, 18, 10)[lod]
    m.lathe([(4.6, -0.8), (4.6, 0.16)], st, n=n, smooth=False)
    m.lathe([(4.6, 0.16), (0, 0.16)], paint('Path', '#8b897e', True), n=n, smooth=False, hint=(0, 0, 1))
    a, b, c = 4.4, 1.7, 3.3
    cols += [((-a, -b, -0.8), (a, b, 0.16)), ((-b, -a, -0.8), (b, a, 0.16)), ((-c, -c, -0.8), (c, c, 0.16))]
    if lod < 2:
        for r in (3.5, 1.7):
            m.lathe([(r + 0.06, 0.163), (r + 0.06, 0.172), (r - 0.06, 0.172), (r - 0.06, 0.163)], cut, n=n, smooth=False)
        for k in range(9):
            q = 2 * math.pi * k / 9 + 0.35
            x, y = 3.5 * math.cos(q), 3.5 * math.sin(q)
            m.lathe([(0.32, 0.16), (0.3, 0.2), (0, 0.21)], paint('Slab', '#85847c', True), n=9, smooth=False, M=T(x, y, 0))
            p = 2 * math.pi * (k + 4) / 9 + 0.35
            m.strut((x, y, 0.166), (3.5 * math.cos(p), 3.5 * math.sin(p), 0.166), 0.05, 0.012, cut)
    for k in range(4):
        q = math.pi / 4 + math.pi * k / 2
        x, y = 4.1 * math.cos(q), 4.1 * math.sin(q)
        m.lathe([(0.24, 0.16), (0.2, 0.24), (0.1, 0.34), (0.1, 0.78), (0.36, 0.98), (0.42, 1.1), (0.36, 1.1), (0.3, 1.02), (0, 1.0)], paint('Bronze', '#6f6a4c'), n=(12, 8, 5)[lod], smooth=False, M=T(x, y, 0))
        hotworks.flames(m, (x, y, 1.02), 0.28, 0.75, lod, seed=k + 1)
        cols.append(((x - 0.36, y - 0.36, 0.16), (x + 0.36, y + 0.36, 1.6)))
    w, dark, line = P.timber('#7d6547'), P.timber('#5a4735'), paint('Rope', '#a8905f')
    m.lathe([(0.12, 0), (0.1, 0.8)], dark['Z'], n=8, smooth=False)
    body = [((-0.8, 0, 0.98), 0.2), ((-0.55, 0, 1.04), 0.33), ((0.0, 0, 1.08), 0.37), ((0.42, 0, 1.1), 0.36), ((0.66, 0, 1.06), 0.27)]
    m.tube(body, P.logged('#7d6547', 0.2), n=(10, 7, 5)[lod], cap_start=True, cap_end=True, smooth=False)
    m.tube([((0.6, 0, 1.08), 0.25), ((0.84, 0, 1.0), 0.2), ((1.12, 0, 0.88), 0.11), ((1.2, 0, 0.86), 0.1)], w['X'], n=(9, 6, 4)[lod], cap_end=True, smooth=False)
    if lod < 2:
        for x in (-0.5, 0.42):
            for s in (-1, 1):
                m.strut((x, 0.22 * s, 0.9), (x + 0.06, 0.26 * s, 0.34), 0.11, 0.11, dark['Z'])
        for s in (-1, 1):
            m.tube([((1.02, 0.1 * s, 0.86), 0.028), ((1.12, 0.19 * s, 0.9), 0.024), ((1.14, 0.21 * s, 1.03), 0.008)], paint('Tusk', '#ddd2b4'), n=5)
            m.taper((0, 0), 0, 0.17, (0.12, 0.03), (0.03, 0.02), dark['Z'], M=T(0.7, 0.15 * s, 1.26) @ turn(-14 * s, 'X'))
            P.ball(m, (0.86, 0.165 * s, 1.07), 0.028, paint('Ink', '#2a2a2c'), n=5, rings=3)
        for x, r in ((-0.55, 0.345), (-0.42, 0.355), (0.2, 0.385), (0.3, 0.38)):
            m.lathe([(r, -0.03), (r + 0.025, 0), (r, 0.03)], line, n=11, smooth=False, M=T(x, 0, 1.06 + 0.03 * x) @ turn(90, 'Y'))
        m.box((-0.2, -0.385, 0.98), (0.06, -0.35, 1.22), paint('Patch', '#9a5a3a'), M=turn(4))
        for k in range(9):
            m.tube([((-0.6 + 0.13 * k, 0, 1.38 + 0.02 * math.sin(k)), 0.02), ((-0.66 + 0.13 * k, 0, 1.54), 0.004)], line, n=3)
    cols.append(((-0.95, -0.4, 0.16), (1.2, 0.4, 1.5)))
    return L._out(m, cols, 1.9)


_OPEN = []
_SMALL = [
    ('paleSlabs', pale_slabs, 6.5, 1.5, _OPEN),
    ('mealLeft', meal_left, 3.2, 2.4, [((-0.62, -0.42, 0), (0.62, 0.42, 0.46)), ((-1.7, 0.15, 0), (-1.0, 0.85, 0.44))]),
    ('swordByGrave', sword_by_grave, 2.6, 2.4, [((-0.9, -0.4, 0), (0.9, 0.6, 0.36)), ((-0.32, 0.9, 0), (0.32, 1.14, 1.0))]),
    ('brokenCircle', broken_circle, 8.6, 8.6, [((x - 0.2, y - 0.2, 0), (x + 0.2, y + 0.2, 1.2)) for x, y in ((3.9 * math.cos(math.pi * k / 6 + 0.26), 3.9 * math.sin(math.pi * k / 6 + 0.26)) for k in (5, 11))]),
    ('bonesAtChess', bones_at_chess, 1.4, 3.0, [((-0.44, -0.44, 0), (0.44, 0.44, 0.5))]),
    ('matRing', mat_ring, 5.8, 5.8, [((-0.6, -0.6, 0), (0.6, 0.6, 0.14))]),
]
_LAND = [('cliffHamlet', cliff_hamlet, 50.0, 35.0), ('bookPavilion', book_pavilion, 11.6, 11.0), ('wellGrotto', well_grotto, 19.4, 17.4), ('tamersFloor', tamers_floor, 9.4, 9.4)]
MAKE = {row[0]: row[1] for row in _SMALL}
STAND = {row[0]: row[1] for row in _LAND}

SHIFT = {'cliffHamlet': -13.5, 'wellGrotto': -2.1}  # both are drawn from their front; a land claims ground round the middle


def middled(spec, lod=0):
    m, info = STAND[spec['name']](dict(spec, seed=spec['name']), lod)
    by = SHIFT.get(spec['name'])
    if by:
        assert not set(info) - {'cols', 'doors', 'storeys', 'bays', 'roofTop'} and not info.get('doors'), sorted(info)
        for v in m.bm.verts:
            v.co.y += by
        info['cols'] = [((a[0], a[1] + by, a[2]), (b[0], b[1] + by, b[2])) for a, b in info['cols']]
    return m, info


L.RECIPES['quiet'] = middled
kits.PROPS['quiet'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['seed']))
BUILDINGS = [(name, w, d, {'land': 'quiet'}) for name, _, w, d in _LAND]
PROPS = [(name, w, d, {'prop': 'quiet'}, list(cols)) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
