"""The mine the Foothills lent to five lands, once more for each of them: `cavern_<land>`, a set with its own colour sheet, `--set mines`.
The tunnels, the seams, the places to stand and what one is asked to look at are the shared mine's to the centimetre (the same plan, the same dice for the
rock), so nothing in the game that knows a spot by its number has to change. What differs is what one sees: how the gallery is shored up, what lies on
its floor, what grows or stands along its walls, and how many lamps there are.
"""
import math
import random

from mathutils import Matrix, Vector

import caverns
import country as C
import kit
import kits
import parts as P
from caves import mat
from wayside import UP

ADIT = [(0, 0, 0), (0, 22, 0)]
WEST = [(0, 27, 0), (-13, 30, 0.6), (-21, 38, 1.2)]
EAST = [(0, 27, 0), (12, 26, -0.6), (25, 33, -4.2)]
UNDER = [(25, 33, -4.2), (23, 45, -6.0), (10, 51, -6.4)]
BACK = [(10, 51, -6.4), (0, 45, -3.6), (0, 32, 0)]
WAYS = (ADIT, WEST, EAST, UNDER, BACK)
HALLS = ((0, 28, 0, 6.6), (-23, 40, 1.2, 4.6), (27, 35, -4.2, 5.2), (9, 52.5, -6.4, 5.4))


def paint(tag, hexcol):
    return P.flat(hexcol, name='mi' + tag + hexcol.lstrip('#'))


def along(way, step=0.9, start=0.0, end=0.0):
    """Points down the middle of a gallery, with the way it runs and its right-hand side."""
    run = [(Vector(a), Vector(b)) for a, b in zip(way, way[1:])]
    whole = sum((b - a).length for a, b in run)
    t = start
    while t <= whole - end:
        left = t
        for a, b in run:
            ln = (b - a).length
            if left <= ln:
                d = (b - a) / ln
                flat = Vector((d.x, d.y, 0)).normalized()
                yield a + d * left, flat, Vector((flat.y, -flat.x, 0))
                break
            left -= ln
        t += step


def kept(c, x, y, r):
    """Whether a thing of this width would lie where somebody stands or works, on a way to it, or in a box that is there."""
    if any((s['x'] - x) ** 2 + (s['y'] - y) ** 2 < (r + 1.1) ** 2 for s in c.spots):
        return True
    return any(b[0] - r < x < b[3] + r and b[1] - r < y < b[4] + r for b in c.cols)


def drift(c, rnd, way, m, high, wide, both=True):
    """What the wind or the water left along the foot of both walls: highest at the rock, nothing where one walks."""
    for s in (-1, 1) if both else (1,):
        rows = []
        for p, d, side in along(way, 0.95):
            w = c.reach(p + UP * 0.35, side * s, 6.0)
            far = (w - p).dot(side * s)
            h, b = high * rnd.uniform(0.55, 1.15), wide * rnd.uniform(0.7, 1.15)
            if far > 3.4:  # out in a hall: it runs out
                rows.append(None)
                continue
            at = lambda q, z, p=p, side=side: p + side * (s * q) + UP * z
            rows.append([at(far + 0.35, h * 1.15), at(far - b * 0.28, h * 0.72), at(far - b * 0.62, h * 0.26), at(far - b, -0.03)])
        for a, b in zip(rows, rows[1:]):
            if a and b:
                c.m.add(a + b, [(k, k + 1, k + 5, k + 4) for k in range(3)], m, smooth=True, hint=(0, 0, 1))


def patches(c, rnd, m, n, size, up=0.012, ways=WAYS, edge=None):
    """Flat ragged places on the floor: ice, mud, spilt ash."""
    pts = [q for w in ways for q in along(w, 0.5, 1.5)]
    for k in range(n):
        p, d, side = pts[int((k + rnd.random()) / n * len(pts))]
        r = size * rnd.uniform(0.55, 1.15)
        q = p + side * rnd.uniform(-0.9, 0.9)
        slope = (along_slope(ways, p) or 0)
        ring = [(r * rnd.uniform(0.7, 1.1), 2 * math.pi * j / 11) for j in range(11)]
        for grow, z, mm in (((1.12, up * 0.6, edge),) if edge else ()) + ((1.0, up, m),):
            v = [q + d * (e * grow * math.sin(a) * 1.5) + side * (e * grow * math.cos(a) * 0.75) + UP * (z + slope * e * grow * math.sin(a) * 1.5) for e, a in ring]
            c.m.add(v, [tuple(range(11))], mm, smooth=False, hint=(0, 0, 1))


def along_slope(ways, p):
    for w in ways:
        for a, b in zip(w, w[1:]):
            a, b = Vector(a), Vector(b)
            d = b - a
            t = (p - a).dot(d) / d.length_squared
            if -0.001 <= t <= 1.001 and (a + d * t - p).length < 0.02:
                return d.z / math.hypot(d.x, d.y)
    return 0


def wall_spots(c, rnd, n, room=0.5, halls=True):
    """`n` places at the foot of a wall where nobody walks: the floor's point there, and the way out of the rock."""
    out, pts = [], [q for w in WAYS for q in along(w, 0.6, 5.0)]
    for _ in range(n * 14):
        if halls and rnd.random() < 0.6:
            x, y, z, r = rnd.choice(HALLS)
            a = rnd.uniform(0, 6.28)
            at, way = Vector((x, y, z)), Vector((math.cos(a), math.sin(a), 0))
        else:
            at, _, side = rnd.choice(pts)
            way = side * rnd.choice((-1, 1))
        w = c.reach(at + UP * 0.5, way, 9.0)
        foot = Vector((w.x, w.y, at.z))
        if (w - at).length > 1.2 and not kept(c, *(foot - way * room * 0.5).to_2d(), room) and not c._trodden(*(foot - way * room).to_2d(), 1.15) and all((foot - f).length > 1.6 for f, _ in out):
            out.append((foot, -way))
            if len(out) == n:
                break
    return out


def dark_lamps(c, spots):
    """Lanterns set down by the wall on the long stretches between the hung ones, each on a stone. (x, y) and which side."""
    for way, at, s in spots:
        p, d, side = list(along(way, at, at))[0]
        w = c.reach(p + UP * 0.6, side * s, 5.0)
        q = w - side * (s * 0.42)
        C._rock(c.m, random.Random(at), (q.x, q.y, p.z + 0.05), (0.26, 0.24, 0.2), C._rockmat())
        P.lantern(c.m, (q.x, q.y, p.z + 0.84), r=0.16, paper=kits.LANTERN_CREAM)
        c.light(q.x, q.y, p.z + 1.05, 8.0)


FAR = ((UNDER, 9.0, 1), (UNDER, 18.5, -1), (BACK, 5.5, 1), (BACK, 15.0, -1), (EAST, 18.0, 1), (WEST, 9.0, -1))


# -- how each shores up its galleries --------------------------------------------------------------------------------

def _posts(c, M, r, h):
    for s in (-1, 1):
        c.solid(M, (s * (r - 0.16) - 0.14, -0.14, 0), (s * (r - 0.16) + 0.14, 0.14, h))


def charred(c, M, r, h, k):
    """Ember: black timber held in iron, a leg set aslant against the push of the ground."""
    wood, fe = P.timber('#352d29'), mat('hoopIron')
    for s in (-1, 1):
        x = s * (r - 0.14)
        c.m.box((x - 0.13, -0.13, -0.3), (x + 0.13, 0.13, h), wood['Z'], M=M, skip=('bottom',))
        for z in (0.5, h - 0.35):
            c.m.box((x - 0.145, -0.145, z), (x + 0.145, 0.145, z + 0.09), fe, M=M, skip=())
        c.m.box((x - s * 0.13 - 0.02, -0.06, h - 0.5), (x - s * 0.13 + 0.02, 0.06, h + 0.02), fe, M=M)
    c.m.box((-r - 0.05, -0.15, h), (r + 0.05, 0.15, h + 0.28), wood['X'], M=M)
    if k % 2:
        c.m.box((-r - 0.05, 0.2, h + 0.02), (r + 0.05, 0.42, h + 0.24), wood['X'], M=M)
    for x in (-1.2, -0.62, 0.05, 0.7, 1.25):
        c.m.box((x - 0.2, -1.0, h + 0.28), (x + 0.2, 1.0 - 0.35 * (k % 3), h + 0.33), wood['Y'], M=M)
    _posts(c, M, r, h)


def masoned(c, M, r, h, k):
    """Mirage: no timber grows there. Piers of mud brick, a palm trunk across, matting over it."""
    brick, dark, palm = paint('Brick', '#b58a55'), paint('Brick', '#96703f'), P.timber('#7d6242')
    for s in (-1, 1):
        for j in range(8):
            z0, z1 = h * j / 8, h * (j + 1) / 8 - 0.012
            o = 0.02 if j % 2 else 0.0
            x0, x1 = (r - 0.36 + o, r + 0.3)
            c.m.box((min(s * x0, s * x1), -0.24 + o, z0 - (0.3 if j == 0 else 0)), (max(s * x0, s * x1), 0.24 - o, z1), brick if (j + k) % 3 else dark, M=M, skip=('bottom',))
        c.m.box((min(s * (r - 0.62), s * (r + 0.1)), -0.2, h - 0.16), (max(s * (r - 0.62), s * (r + 0.1)), 0.2, h), palm['X'], M=M)
        c.solid(M, (min(s * (r - 0.36), s * (r + 0.1)), -0.26, 0), (max(s * (r - 0.36), s * (r + 0.1)), 0.26, h))
    for y in (-0.13, 0.15):  # apart: two that share a corner pass for a lump of ore (MineOre.Lumps)
        P.pole(c.m, tuple(M @ Vector((-r - 0.1, y, h + 0.11))), tuple(M @ Vector((r + 0.1, y, h + 0.11))), 0.125, palm['X'], n=8)
    c.m.box((-r - 0.1, -1.0, h + 0.23), (r + 0.1, 1.0, h + 0.26), paint('Mat', '#b99c62'), M=M)
    for y in (-0.8, -0.3, 0.3, 0.8):
        c.m.box((-r - 0.1, y - 0.02, h + 0.215), (r + 0.1, y + 0.02, h + 0.235), paint('Mat', '#8d7444'), M=M)


def frozen(c, M, r, h, k):
    """Frostpeak: grey wood with rime on what looks up, icicles along the cap."""
    wood, rime, ice = P.timber('#77736c'), paint('Rime', '#dfe8ec'), paint('Ice', '#a9c6d4')
    rnd = random.Random(k * 31 + round(M.translation.y * 10))
    for s in (-1, 1):
        x = s * (r - 0.16)
        c.m.box((x - 0.12, -0.12, -0.3), (x + 0.12, 0.12, h), wood['Z'], M=M, skip=('bottom',))
        c.m.strut(M @ Vector((x, 0, h - 0.6)), M @ Vector((x - s * 0.55, 0, h)), 0.11, 0.11, wood['X'])
        c.m.taper((x, 0), 0, 0.34 + 0.2 * rnd.random(), (0.42, 0.42), (0.25, 0.25), rime, M=M, skip=('bottom', 'top'))
        n = rnd.randint(4, 6)
        for j in range(n):
            q = s * (r - 0.25 - 0.11 * j - rnd.uniform(0, 0.05))
            ln = rnd.uniform(0.12, 0.42) * (1 - 0.1 * j)
            c.m.lathe([(0.032, 0.02), (0.02, -ln * 0.45), (0, -ln)], ice, n=5, M=M @ Matrix.Translation((q, -0.11 + 0.2 * (j % 2), h)), smooth=False)
    c.m.box((-r - 0.05, -0.14, h), (r + 0.05, 0.14, h + 0.26), wood['X'], M=M)
    c.m.box((-r - 0.04, -0.152, h + 0.17), (r + 0.04, 0.152, h + 0.275), rime, M=M)
    for x in (-0.95, -0.3, 0.35, 1.0):
        c.m.box((x - 0.25, -0.9, h + 0.275), (x + 0.25, 0.9, h + 0.32), wood['Y'], M=M)
    _posts(c, M, r, h)


def propped(c, M, r, h, k):
    """Cloudpiercer: round pine with the bark off, two legs to a side set apart like the trestles of the cliff walks, lashed with rope."""
    pine, rope = P.timber('#94764f'), mat('flatb59a6a')
    for s in (-1, 1):
        x = s * (r - 0.14)
        for y in (-0.3, 0.3):
            P.pole(c.m, tuple(M @ Vector((x, y, -0.2))), tuple(M @ Vector((x - s * 0.06, y * 0.32, h + 0.05))), 0.1, pine['Z'], n=8)
        c.m.lathe([(0.2, -0.09), (0.22, 0), (0.2, 0.09)], rope, n=8, M=M @ Matrix.Translation((x - s * 0.05, 0, h - 0.12)) @ Matrix.Diagonal((0.75, 1.1, 1, 1)), smooth=False)
        P.pole(c.m, tuple(M @ Vector((x, -0.3, 0.95))), tuple(M @ Vector((x, 0.3, 0.95))), 0.05, pine['Y'], n=6)
        c.solid(M, (x - 0.13, -0.36, 0), (x + 0.13, 0.36, h))
    P.pole(c.m, tuple(M @ Vector((-r - 0.1, 0, h + 0.13))), tuple(M @ Vector((r + 0.1, 0, h + 0.13))), 0.14, pine['X'], n=8)
    for x in (-1.3, -0.8, -0.3, 0.25, 0.75, 1.25):
        P.pole(c.m, tuple(M @ Vector((x, -1.15, h + 0.33))), tuple(M @ Vector((x, 1.15, h + 0.33))), 0.075, pine['Y'], n=6)


def salvaged(c, M, r, h, k):
    """The coast: ship's timber. Curved ribs for legs, a length of planking with its nails for a cap, weed hung from it."""
    wood, plank, weed = P.timber('#6f675a'), P.timber('#8b8371'), paint('Weed', '#4c5a34')
    rnd = random.Random(k * 17 + round(M.translation.x * 10))
    for s in (-1, 1):
        pts = [(r - 0.12, -0.3), (r - 0.05, 0.6), (r - 0.09, 1.4), (r - 0.24, 2.0), (r - 0.6, h)]
        for (a, z0), (b, z1) in zip(pts, pts[1:]):
            c.m.strut(M @ Vector((s * a, 0, z0)), M @ Vector((s * b, 0, z1 + 0.03)), 0.24, 0.2, wood['Z'])
        for z in (0.5, 1.3):
            c.m.box((min(s * (r - 0.2), s * (r - 0.17)), -0.05, z), (max(s * (r - 0.2), s * (r - 0.17)), 0.05, z + 0.1), mat('hoopIron'), M=M)
        for j in range(3):
            q, ln = s * (r - 0.35 - 0.3 * j * rnd.random()), rnd.uniform(0.18, 0.5)
            for y in (-0.171, 0.171):
                c.m.add([M @ Vector((q - 0.05, y, h + 0.1)), M @ Vector((q + 0.05, y, h + 0.1)), M @ Vector((q + 0.02, y * 1.1, h + 0.1 - ln))], [(0, 1, 2)], weed, smooth=False, hint=M.to_3x3() @ Vector((0, y, 0)))
                c.m.add([M @ Vector((q - 0.05, y, h + 0.1)), M @ Vector((q + 0.05, y, h + 0.1)), M @ Vector((q + 0.02, y * 1.1, h + 0.1 - ln))], [(0, 1, 2)], weed, smooth=False, hint=M.to_3x3() @ Vector((0, -y, 0)))
    for y in (-0.17, 0.02):
        c.m.box((-r - 0.05, y, h), (r + 0.05, y + 0.15, h + 0.24), plank['X'], M=M)
    for x in (-1.05, -0.45, 0.2, 0.85):
        c.m.box((x - 0.28, -0.95, h + 0.24), (x + 0.28, 0.95, h + 0.29), plank['Y'], M=M)
    _posts(c, M, r, h)


# -- what is on the floor and along the walls -----------------------------------------------------------------------

def prism(m, at, r, z0, z1, mm, top, lean=(0, 0), n=6, turn=0.0):
    ring = [(r * math.cos(turn + 2 * math.pi * k / n), r * math.sin(turn + 2 * math.pi * k / n)) for k in range(n)]
    v = [at + Vector((x, y, z0)) for x, y in ring] + [at + Vector((x + lean[0], y + lean[1], z1)) for x, y in ring]
    m.add(v, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], mm, smooth=False)
    m.add(v[n:], [tuple(range(n))], top, smooth=False, hint=(0, 0, 1))


def ember(c, rnd):
    """Ash along the walls, columns of black basalt, charred duckboards where the ground is hot."""
    for w in WAYS:
        drift(c, rnd, w, paint('Ash', '#4b423d'), 0.2, 0.7)
    patches(c, rnd, paint('Ash', '#5c534c'), 22, 0.7)
    black, cut = paint('Basalt', '#2d2826'), paint('Basalt', '#453d39')
    for at, out in wall_spots(c, rnd, 15, 0.7):
        side = Vector((-out.y, out.x, 0))
        for k in range(rnd.randint(4, 7)):
            q = at + side * (0.3 * (k - 2.5)) + out * rnd.uniform(-0.25, 0.22)
            prism(c.m, q, 0.19, -0.3, rnd.uniform(0.35, 1.0) * (2.2 - 0.35 * abs(k - 2.5)), black, cut, turn=rnd.uniform(0, 0.4))
        c.cols.append([at.x - 0.6, at.y - 0.6, at.z, at.x + 0.6, at.y + 0.6, at.z + 1.2])
    boards(c, rnd, [ADIT], '#3f3530', 0.95, 2.5, 1.0)
    boards(c, rnd, [UNDER], '#3f3530', 0.0, 3.0, 5.0)


def boards(c, rnd, ways, hexcol, off, start, end, wide=0.62, sides=(-1, 1)):
    """Planks laid on battens; off to both sides of the rails, or down the middle where there are none."""
    wood = P.timber(hexcol)
    for w in ways:
        for s in sides if off else (1,):
            for p, d, side in along(w, 0.36, start, end):
                if rnd.random() < 0.05:
                    continue  # one is gone
                k = along_slope(ways, p)
                M = Matrix.Translation(p + side * (s * off)) @ kit.rot_z(math.degrees(math.atan2(-d.x, d.y)) + rnd.uniform(-3, 3)) @ Matrix.Rotation(math.atan(k), 4, 'X')
                half = wide * (1.0 if not off else 0.5) * rnd.uniform(0.94, 1.05)
                c.m.box((-half, -0.155, 0.02), (half, 0.155, 0.055), wood['X'], M=M, skip=('bottom',))


def mirage(c, rnd):
    """Sand blown in and never swept out, ledges of banded stone, water jars where the shade is deepest."""
    sand, pale = paint('Sand', '#c4a067'), paint('Sand', '#d6b67c')
    for w in WAYS:
        drift(c, rnd, w, sand, 0.42, 1.15)
    patches(c, rnd, pale, 26, 0.95)
    fan = [Vector((-1.9, 0.4, 0.34)), Vector((1.9, 0.4, 0.34)), Vector((-1.6, 1.8, 0.14)), Vector((1.6, 1.8, 0.14)), Vector((-1.1, 3.9, 0.012)), Vector((0.8, 3.4, 0.012))]
    c.m.add(fan, [(0, 1, 3, 2), (2, 3, 5, 4)], pale, smooth=True, hint=(0, 0, 1))
    bands = [paint('Band', h) for h in ('#c79c5e', '#a8733f', '#d2b27c', '#9a6a3c')]
    for at, out in wall_spots(c, rnd, 13, 0.6):
        side, z = Vector((-out.y, out.x, 0)), -0.2
        for k in range(rnd.randint(4, 6)):
            t, half, deep = rnd.uniform(0.16, 0.38), rnd.uniform(0.7, 1.25), rnd.uniform(0.08, 0.42)
            f = [(-half, -0.6), (half, -0.6), (half * 0.86, deep * 0.6), (half * 0.3, deep), (-half * 0.5, deep * 0.9), (-half * 0.92, deep * 0.4)]
            v = [at + side * x + out * y + UP * h for h in (z, z + t) for x, y in f]
            c.m.add(v, [(j, (j + 1) % 6, 6 + (j + 1) % 6, 6 + j) for j in range(6)], bands[k % 4], smooth=False)
            c.m.add(v[6:], [tuple(range(6))], bands[k % 4], smooth=False, hint=(0, 0, 1))
            z += t
        c.cols.append([at.x - 0.6, at.y - 0.6, at.z, at.x + 0.6, at.y + 0.6, at.z + z])
    clay = (mat('jar8a5a3c'), mat('jara67a4c'))
    for at, out in wall_spots(c, rnd, 5, 0.8):
        side = Vector((-out.y, out.x, 0))
        for k in range(3):
            q = at + out * (0.5 + 0.12 * (k == 1)) + side * (0.46 * (k - 1))
            s = rnd.uniform(0.75, 1.05)
            c.m.lathe([(0, 0), (0.12 * s, 0), (0.23 * s, 0.26 * s), (0.2 * s, 0.5 * s), (0.1 * s, 0.6 * s), (0.13 * s, 0.67 * s), (0.08 * s, 0.66 * s)], clay[k % 2], n=11, M=Matrix.Translation(q))
        c.cols.append([at.x + out.x * 0.5 - 0.6, at.y + out.y * 0.5 - 0.6, at.z, at.x + out.x * 0.5 + 0.6, at.y + out.y * 0.5 + 0.6, at.z + 0.6])


def frost(c, rnd):
    """Sheets of ice on the floor, snow blown in at the mouth, a frozen fall down the wall here and there."""
    ice, rim, snow = paint('Ice', '#b4d0dd'), paint('Rime', '#dfe8ec'), paint('Snow', '#eef3f5')
    patches(c, rnd, ice, 30, 1.0, up=0.016, edge=rim)
    drift(c, rnd, [(0, 0.4, 0), (0, 8.5, 0)], snow, 0.46, 1.1)
    for w in WAYS[1:]:
        drift(c, rnd, w, rim, 0.14, 0.45)
    deep = paint('Ice', '#8fb4c8')
    for at, out in wall_spots(c, rnd, 14, 0.5):
        side = Vector((-out.y, out.x, 0))
        for k in range(rnd.randint(4, 6)):  # a fall of ice: rounded ribs side by side, broad at the foot
            q, h, r = at + side * (0.27 * (k - 2)) + out * rnd.uniform(-0.12, 0.1), rnd.uniform(1.3, 2.5), rnd.uniform(0.15, 0.24)
            c.m.lathe([(r * 1.5, -0.25), (r * 1.15, 0.18), (r * 0.8, h * 0.45), (r * 0.9, h * 0.75), (r * 0.3, h)], (ice, deep, rim)[k % 3], n=7, M=Matrix.Translation(q))
        c.cols.append([at.x - 0.5, at.y - 0.5, at.z, at.x + 0.5, at.y + 0.5, at.z + 1.6])


def cloud(c, rnd):
    """A boarded floor beside the rails, a rope to hold on to, pale crystals in the walls."""
    boards(c, rnd, [ADIT], '#a08458', 1.0, 1.0, 1.0)
    boards(c, rnd, [UNDER, BACK], '#a08458', 0.0, 3.0, 5.5)
    rope = mat('flatb59a6a')
    for w, a, b in ((UNDER, 3.0, 4.0), (BACK, 4.5, 4.0), (ADIT, 3.0, 1.5)):
        pts = []
        for k, (p, d, side) in enumerate(along(w, 1.5, a, b)):
            far = c.reach(p + UP * 0.95, side, 5.0)
            if (far - p).dot(side) > 3.2:
                continue
            q = far - side * 0.14
            pts.append(q if k % 2 == 0 else q - UP * 0.09 - side * 0.03)
            if k % 2 == 0:
                c.m.strut(far + side * 0.15, q - side * 0.03, 0.035, 0.035, mat('hoopIron'))
        if len(pts) > 2:
            c.m.tube([(q, 0.024) for q in pts], rope, n=5)
    pale, lit = paint('Crystal', '#a9a6cf'), paint('Crystal', '#cfcde8')
    for at, out in wall_spots(c, rnd, 17, 0.5):
        side = Vector((-out.y, out.x, 0))
        for k in range(rnd.randint(5, 8)):
            way = (out * rnd.uniform(0.5, 1.1) + side * rnd.uniform(-0.7, 0.7) + UP * rnd.uniform(0.35, 1.2)).normalized()
            ln, r = rnd.uniform(0.3, 0.95), rnd.uniform(0.05, 0.12)
            M = Matrix.Translation(at - out * 0.12 + side * rnd.uniform(-0.3, 0.3) + UP * rnd.uniform(0.0, 0.5)) @ way.to_track_quat('Z', 'Y').to_matrix().to_4x4()
            c.m.lathe([(r, 0), (r * 1.05, ln * 0.78), (0, ln)], lit if k % 3 == 0 else pale, n=6, smooth=False, M=M)
        c.cols.append([at.x - 0.4, at.y - 0.4, at.z, at.x + 0.4, at.y + 0.4, at.z + 0.9])


def coast(c, rnd):
    """Mud with water standing in it, planks over the worst, barnacles and shells as high as the tide once came."""
    mud, wet, shell = paint('Mud', '#5d5546'), paint('Pool', '#3b4644'), paint('Shell', '#cfc7b4')
    for w in WAYS:
        drift(c, rnd, w, mud, 0.16, 0.6)
    patches(c, rnd, wet, 30, 0.85, edge=mud)
    boards(c, rnd, [ADIT], '#8b8371', 1.02, 1.6, 1.0, sides=(1,))
    boards(c, rnd, [UNDER], '#8b8371', 0.0, 3.0, 5.0)
    weed = paint('Weed', '#4c5a34')
    for at, out in wall_spots(c, rnd, 18, 0.35):
        side = Vector((-out.y, out.x, 0))
        for k in range(rnd.randint(9, 15)):
            p = at + side * rnd.uniform(-0.8, 0.8) + UP * rnd.uniform(0.1, 1.25)
            hit = c.reach(p + out * 0.8, -out, 3.0)
            r = rnd.uniform(0.035, 0.08)
            c.m.lathe([(r, -0.03), (r * 0.6, r), (r * 0.3, r * 0.8)], shell, n=6, smooth=False, M=Matrix.Translation(hit + out * 0.01) @ out.to_track_quat('Z', 'Y').to_matrix().to_4x4())
        for k in range(4):
            hit = c.reach(at + side * rnd.uniform(-0.7, 0.7) + out * 0.8 + UP * rnd.uniform(1.2, 1.7), -out, 3.0) + out * 0.03
            ln, b = rnd.uniform(0.3, 0.7), rnd.uniform(0.05, 0.09)
            v = [hit - side * b, hit + side * b, hit + side * b * 0.7 - UP * ln * 0.6 + out * 0.06, hit - UP * ln + out * 0.02, hit - side * b * 0.8 - UP * ln * 0.5 + out * 0.05]
            c.m.add(v, [(0, 1, 2, 3, 4)], weed, smooth=False, hint=out)


# land: how it shores up, what lies in it, the colour of what its carts carry before the game puts its own ore there
LANDS = {'emberWastes': (charred, ember), 'mirageSands': (masoned, mirage), 'frostpeak': (frozen, frost), 'cloudpiercer': (propped, cloud), 'leviathanCoast': (salvaged, coast)}


def _plan(land):
    frame, dress = LANDS[land]

    def plan(c):
        P.flat('#4c4e48', name='caveDark1')  # the shared kit's places.py and landmarks.py make these two there; this set has to make its own, for the mine it shares
        kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)
        c.frame = frame
        caverns.mine(c)
        c.frame = None
        before = [dict(s) for s in c.spots]
        dark_lamps(c, FAR)
        dress(c, random.Random('mine ' + land))
        assert c.spots == before, 'a dress moves no spot'
    return plan


# -- the chamber under the Mother Tree -------------------------------------------------------------------------------
# It lies behind `rootDoor`, which stands between the two roots before the bole; `rootDoorShut` hangs over it until the hollow root has been found.

BARK, HEART, FINE = '#5c4f3a', '#7c6a4e', '#8b7a5a'


def _root(c, pts, r0, r1, m, n=8):
    ends = len(pts) - 1
    c.m.tube([(Vector(p), r0 + (r1 - r0) * k / ends) for k, p in enumerate(pts)], m, n=n, cap_start=True, cap_end=True)


def mother(c):
    """Under the bole: a way down inside a root, and a round chamber the roots have closed over. The tap root stands in the middle of it, beads of warm
    resin all down it, and clear water has gathered at its foot. Nobody has carried anything in."""
    rnd = random.Random('mother')
    c.tunnel([(0, 0, 0), (0.7, 4.5, -0.5), (-1.0, 9.0, -1.5), (0, 13.0, -2.0)], 1.35, 2.5, 2.0)
    c.chamber((0, 18.5, -2.0), 5.6, 5.4)
    c.bowl(1.9, 20.2, -2.0, 2.5, 0.6)
    c.carve(P.flat('#4c3b29', name='caveWoodFloor'), kit.painted('caveWood', '#6a5038', scale=2.2, depth=0.2))
    c.mouth(1.35, 2.5, 10.0, 2.0)
    c.water(0, 0.12)
    bark, heart, fine = P.flat(BARK, name='miBark5c4f3a', bands=True), P.flat(HEART, name='miHeart7c6a4e', bands=True), paint('Fine', FINE)
    z, amber = -2.0, mat('lanternPaperffcf7a')
    # the tap root: down through the roof, parting into five as it meets the floor
    x, y = 0.2, 19.4
    top = c.roof(x, y, z)
    _root(c, [(x + 0.3, y + 0.2, top + 0.8), (x + 0.1, y, z + 3.6), (x - 0.1, y + 0.1, z + 2.2), (x, y, z + 1.1), (x, y, z + 0.2)], 0.95, 0.62, heart, 11)
    for k in range(5):
        a = 0.4 + 2 * math.pi * k / 5
        d = Vector((math.cos(a), math.sin(a), 0))
        _root(c, [Vector((x, y, z + 1.5)) + d * 0.3, Vector((x, y, z + 0.75)) + d * 0.75, Vector((x, y, z + 0.18)) + d * 1.3, Vector((x, y, z - 0.25)) + d * 1.9], 0.34, 0.12, heart, 8)
    c.cols.append([x - 0.75, y - 0.75, z, x + 0.75, y + 0.75, z + 3.5])
    for k in range(26):  # resin
        a, h = rnd.uniform(0, 6.28), rnd.uniform(0.7, 3.4)
        r = 0.66 + 0.09 * h / 3.4 if h > 1.2 else 0.72
        P.ball(c.m, (x + r * math.cos(a), y + r * math.sin(a), z + h), rnd.uniform(0.035, 0.085), amber, n=7, rings=4, squash=(0.8, 0.8, 1.35))
    for a, h, reach in ((-2.1, 1.7, 9.0), (-0.4, 2.3, 8.0), (1.9, 2.0, 9.0)):
        c.light(x + 1.35 * math.cos(a), y + 1.35 * math.sin(a), z + h, reach)
    # roots down the wall all round, and one that follows the way in
    for k in range(13):
        a = 2 * math.pi * (k + 0.5) / 13 + rnd.uniform(-0.12, 0.12)
        if abs((a - 1.5 * math.pi + math.pi) % (2 * math.pi) - math.pi) < 0.42:
            continue  # the way in
        d, pts = Vector((math.cos(a), math.sin(a), 0)), []
        for j in range(6):
            h = 4.4 - 0.9 * j
            bend = Vector((-d.y, d.x, 0)) * 0.35 * math.sin(1.7 * j + k)
            w = c.reach(Vector((0, 18.5, z + max(h, 0.3))), d + bend * 0.15, 9.0)
            pts.append(Vector((w.x, w.y, z + h if j < 5 else z - 0.2)) - d * (0.02 if j < 5 else 0.5))
        _root(c, pts, rnd.uniform(0.2, 0.34), 0.12, bark if k % 3 else heart, 7)
    for s in (-1, 1):
        pts = [c.reach(p + UP * (0.6 + 0.7 * (k % 2)), side * s, 4.0) + side * (s * 0.04) for k, (p, d, side) in enumerate(along([(0, 1.0, -0.1), (0.7, 4.5, -0.5), (-1.0, 9.0, -1.5), (0, 13.0, -2.0)], 1.6))]
        _root(c, pts, 0.13, 0.2, bark, 7)
    for px, py, r in ((0.2, 5.6, 6.0), (-0.9, 10.2, 6.5)):  # resin along the way, or one would go down in the dark
        p = c.reach((px, py, z * min(1, py / 12) + 1.7), (1, 0, 0), 4.0)
        for k in range(5):
            P.ball(c.m, (p.x - 0.03, p.y + 0.16 * (k - 2), p.z + 0.1 * math.sin(k * 2.2)), 0.05 + 0.02 * (k % 2), amber, n=7, rings=4, squash=(0.8, 0.8, 1.35))
        c.light(p.x - 0.45, p.y, p.z, r)
    for k in range(34):  # fine ones hang from the roof
        a, q = rnd.uniform(0, 6.28), 4.4 * math.sqrt(rnd.random())
        px, py = q * math.cos(a), 18.5 + q * math.sin(a)
        if not c.open(px, py, z + 1.5):
            continue
        t, ln = c.roof(px, py, z), rnd.uniform(0.4, 1.5)
        if t - ln < z + 2.5:
            continue
        c.m.tube([(Vector((px, py, t + 0.1)), 0.022), (Vector((px + 0.05, py, t - ln * 0.5)), 0.015), (Vector((px, py + 0.05, t - ln)), 0.005)], fine, n=4)
    # a knee of root before the water, worn flat
    _root(c, [(-2.6, 16.6, z - 0.2), (-2.2, 16.9, z + 0.2), (-1.5, 17.1, z + 0.24), (-0.9, 17.0, z + 0.16), (-0.5, 16.7, z - 0.2)], 0.24, 0.2, heart, 9)
    c.m.lathe([(0.42, z + 0.3), (0.36, z + 0.46), (0, z + 0.47)], fine, n=12, smooth=False, M=Matrix.Translation((-1.7, 17.0, 0)))
    c.cols.append([-2.1, 16.65, z, -1.3, 17.4, z + 0.46])
    c.spot('meditate', Matrix.Identity(4), -1.7, 17.0, 142, z=z + 0.47)
    moss = paint('Moss', '#6a7a3e')
    for at, out in [(c.reach((0, 18.5, z + 0.5), (math.cos(a), math.sin(a), 0), 9.0), None) for a in (0.3, 0.9, 2.2, 2.9, 3.6, 5.6)]:
        P.ball(c.m, (at.x * 0.96, 18.5 + (at.y - 18.5) * 0.96, z + 0.05), rnd.uniform(0.35, 0.6), moss, n=9, rings=4, squash=(1.2, 1.1, 0.32))


def root_door(m, rnd, shut=False):
    """A hollow in the roots before the bole: two grown together over a gap a man goes into stooping. Its back stands against the tree; the dark is at +0.3."""
    bark, heart, dark = P.flat(BARK, name='miBark5c4f3a', bands=True), P.flat(HEART, name='miHeart7c6a4e', bands=True), P.flat('#17120e', name='miDark17120e')
    arch = [(-1.05, -1.0, -0.25), (-0.86, -0.75, 0.55), (-0.74, -0.45, 1.25), (-0.36, -0.22, 1.86), (0.22, -0.12, 2.12), (0.7, 0.2, 2.5), (0.95, 0.8, 3.0)]
    m.tube([(Vector(p), r) for p, r in zip(arch, (0.42, 0.36, 0.3, 0.28, 0.3, 0.34, 0.4))], bark, n=9, cap_start=True, cap_end=True)
    other = [(1.15, -1.05, -0.25), (0.92, -0.7, 0.6), (0.8, -0.35, 1.3), (0.42, -0.02, 1.8), (-0.2, 0.25, 2.2), (-0.6, 0.8, 2.7)]
    m.tube([(Vector(p), r) for p, r in zip(other, (0.44, 0.36, 0.3, 0.27, 0.3, 0.4))], heart, n=9, cap_start=True, cap_end=True)
    for s in (-1, 1):  # the gap's sides, in to the bole
        m.add([(s * 0.72, -0.6, 0), (s * 0.55, 0.75, 0), (s * 0.45, 0.75, 1.7), (s * 0.6, -0.35, 1.6)], [(0, 1, 2, 3)], heart, smooth=False, hint=(-s, 0, 0))
        m.tube([(Vector((s * 1.35, -0.75, -0.2)), 0.3), (Vector((s * 1.2, 0.1, 0.7)), 0.34), (Vector((s * 0.95, 0.9, 1.7)), 0.4)], bark, n=7, cap_start=True, cap_end=True)
    m.add([(-0.62, 0.3, 0), (0.62, 0.3, 0), (0.6, 0.3, 1.95), (-0.6, 0.3, 1.95)], [(0, 1, 2, 3)], dark, smooth=False, hint=(0, -1, 0))
    m.add([(-0.6, -0.4, 1.7), (0.6, -0.4, 1.7), (0.6, 0.4, 1.8), (-0.6, 0.4, 1.8)], [(0, 1, 2, 3)], dark, smooth=False, hint=(0, 0, -1))
    m.add([(-0.7, -0.9, 0.015), (0.7, -0.9, 0.015), (0.6, 0.32, 0.015), (-0.6, 0.32, 0.015)], [(0, 1, 2, 3)], P.flat('#4c3b29', name='miEarth4c3b29'), smooth=False, hint=(0, 0, 1))


def root_door_shut(m, rnd):
    """What hangs over it: thin roots grown to and fro across the gap, and the moss on them."""
    fine, bark = paint('Fine', FINE), P.flat(BARK, name='miBark5c4f3a', bands=True)
    for k in range(13):
        x, lean = -0.78 + 0.13 * k, rnd.uniform(-0.28, 0.28)
        m.tube([(Vector((x + lean, -0.36, 1.95)), 0.05), (Vector((x + lean * 0.3 + rnd.uniform(-0.06, 0.06), -0.62 + 0.05 * (k % 2), 1.05)), 0.065), (Vector((x, -0.86, -0.1)), 0.085)], bark if k % 3 else fine, n=6)
    for k in range(5):  # and a few that wandered across, no two alike
        z, up = 0.3 + 0.33 * k, rnd.choice((-1, 1)) * rnd.uniform(0.25, 0.6)
        m.tube([(Vector((-0.86, -0.82 + 0.24 * z, z - up / 2)), 0.055), (Vector((rnd.uniform(-0.3, 0.3), -0.9 + 0.24 * z, z + rnd.uniform(-0.1, 0.1))), 0.05), (Vector((0.86, -0.82 + 0.24 * z, z + up / 2)), 0.03)], bark if k % 2 else fine, n=6)
    for x, z, r in ((-0.5, 0.3, 0.2), (0.35, 0.75, 0.17), (-0.15, 1.35, 0.15), (0.6, 0.15, 0.22)):
        P.ball(m, (x, -0.86 + 0.24 * z, z), r, paint('Moss', '#6a7a3e'), n=8, rings=4, squash=(1.2, 0.5, 0.8))


PLANS = {'mine_' + land: _plan(land) for land in LANDS}
PLANS['mother'] = mother
caverns.PLANS.update(PLANS)
CAVERNS = [('cavern_' + land, 10.0, 10.0, {'cavern': 'mine_' + land, 'rough': 0.2, 'base': 'cavernMine'}) for land in LANDS] + [('cavernMother', 10.0, 10.0, {'cavern': 'mother', 'rough': 0.3})]
BUILDINGS = []
_SMALL = [('rootDoor', root_door, 3.4, 2.8, [((-1.5, -1.0, 0), (-0.78, 0.9, 2.2)), ((0.78, -1.0, 0), (1.5, 0.9, 2.2)), ((-0.78, 0.35, 0), (0.78, 0.9, 2.2))]), ('rootDoorShut', root_door_shut, 2.2, 1.4, [((-0.8, -0.9, 0), (0.8, -0.5, 1.9))])]
MAKE = {row[0]: row[1] for row in _SMALL}
kits.PROPS['roots'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['name']))
PROPS = [(name, w, d, {'prop': 'roots'}, list(cols)) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
