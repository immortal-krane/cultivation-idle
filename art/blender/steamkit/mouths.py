"""The way into each land's mine, so that one knows from the door whose mine it is, and ore heaps and carts in the tones that were missing. A set
of its own (--set mouths): the Foothills' `mineMouth` (country.py) and yonder.py's heaps stay as they are.

Each `mineMouth_<land>` stands where `mineMouth` stands: the same 13 x 7, the same way in (country.mine's width, height, depth and floor) and the
same six boxes in the same order, for a cavern's door is tied to them. Posts, floors and colours follow the mine behind (mines.py, cave_*.py).
  redDust           round red sandstone domes in two bands, a frame of round logs, a pick
  emberWastes       black clinker in jagged teeth, charred timber held in iron, a fire basket
  frostpeak         a tall blue-grey crag under snow, grey timber with braces and icicles
  kunlun            a quarry: sawn blocks in steps, jambs and lintel of cut stone with ram's horns, a pillar on rollers
  mirageSands       flat-topped banded ledges, jambs of mud brick and a palm trunk across, water jars
  leviathanCoast    low leaning sea rock, two ship's ribs meeting over the door, planking, weed, an anchor
  soulValley        two tall green fins with a cleft between, old cut stone, a stone lamp, jade in the face
  fallenBattlefield a low slumped hill of ash, a frame knocked askew, black iron in the face, old spears
  cloudpiercer      white pinnacles, trestle legs of pine lashed with rope, pale crystals

Zero at the ground's middle of the way in, the front to -Y, metres.
"""
import math
import random

from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

import kit
import parts as P
import kits
import country as C
import landmarks as L
import yonder as Y
from wayside import T, turn

G, HIGH, BACK, FRONT, DEEPER = 1.45, 2.75, 3.4, -1.7, 2.0  # country.mine's passage, to the number


def tone(h):
    return P.flat(h)


def wood(h):
    return P.timber(h)


def iron():
    return P.flat('#3a3633', name='hoopIron')


# yonder.ore_heap and ore_cart look their colours up by name: rock, seam, dust
Y.ORES.update({'Frost': ('#74808a', '#a9c6d4', '#8fa3b0'), 'Black': ('#57504e', '#2f3238', '#453d39'),
               'Gold': ('#958d7a', '#d9a73a', '#a8733f'), 'Jade': ('#5c7567', '#63b394', '#6a8375')})


# -- rock ----------------------------------------------------------------------------------------------------------

def clip(v, cx):
    """No rock in the way in: a point that strays there goes back to the wall or up to the roof."""
    if abs(v.x) < G + 0.02 and v.z < HIGH + 0.02 and v.y < BACK + 0.02:
        if abs(cx) > G:
            v.x = math.copysign(G + 0.02, cx)
        else:
            v.z = HIGH + 0.02
    return v


def mass(m, rnd, box, mats, levels, n, lod, square=0.5, jit=0.12, lean=(0, 0), spin=0.0):
    """One piece of rock filling `box` (x0, x1, y0, y1, z0, z1). `levels`: (height 0..1, breadth 0..1) from the foot up; a last breadth of 0 is a
    point. `mats`: one paint, or one for each band. `square`: 1 a sawn block, 0.3 nearly round. Far off it is a plain block of the same outline."""
    x0, x1, y0, y1, z0, z1 = box
    cx, cy, hx, hy = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    mats = mats if isinstance(mats, (list, tuple)) else (mats,)
    if lod == 2:
        n, square, jit = 4, 1.0, 0.0
        levels = (levels[0], (levels[-1][0], max(levels[-1][1], 0.45)))
    elif lod == 1:
        n = 4 if square >= 0.9 else 5
        if len(levels) > 3:
            levels = (levels[0], levels[len(levels) // 2], levels[-1])
    side = 1 if x1 <= 0 and z0 < HIGH else -1 if x0 >= 0 and z0 < HIGH else 0  # which way its face to the way in looks
    lx, ly = lean
    lx = min(lx, 0) if side == 1 else max(lx, 0) if side == -1 else lx
    ly = max(ly, 0) if y0 >= BACK else ly
    rings = []
    for t, b in levels:
        if b == 0:
            rings.append([clip(Vector((cx + lx, cy + ly, z0 + (z1 - z0) * t)), cx)])
            continue
        ring = []
        for k in range(n):
            a = 2 * math.pi * (k + 0.5) / n + spin
            c, s = math.cos(a), math.sin(a)
            if n == 4 and square >= 0.9:
                c, s = math.copysign(1, c), math.copysign(1, s)
            else:
                c, s = math.copysign(abs(c) ** (1 - square * 0.6), c), math.copysign(abs(s) ** (1 - square * 0.6), s)
            q = b * (1 - jit * rnd.random())
            z = z0 + (z1 - z0) * t
            if side * c > 0.5 and z < HIGH + 0.6:
                q = max(q, 0.96)
            ring.append(clip(Vector((cx + hx * c * q + lx * t, cy + hy * s * q + ly * t, z)), cx))
        rings.append(ring)
    for j, (a, b) in enumerate(zip(rings, rings[1:])):
        mat = mats[j % len(mats)]
        mid = Vector((cx, cy, (a[0].z + b[0].z) / 2))
        if len(b) == 1:
            faces = [(k, (k + 1) % n, n) for k in range(n)]
        else:
            faces = [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)]
        m.add(a + b, faces, mat, smooth=False, hint=lambda c, o=mid: c - o)
    if len(rings[-1]) > 1:
        m.add(rings[-1], [tuple(range(n))], mats[(len(rings) - 2) % len(mats)], smooth=False, hint=(0, 0, 1))
    if z0 > 1.0:
        m.add(rings[0], [tuple(range(n))], mats[0], smooth=False, hint=(0, 0, -1))


# -- the way in ----------------------------------------------------------------------------------------------------

def passage(m, floor, jamb):
    """country.mine's adit: inside faces only, black further in, and boards at the mouth's two sides."""
    dark, black = P.flat('#231f1c', name='mineDark'), P.flat('#0b0b0c', name='caveDark3')
    for s in (-1, 1):
        for y0, y1, wall in ((FRONT, DEEPER, dark), (DEEPER, BACK, black)):
            m.add([(s * G, y0, 0), (s * G, y1, 0), (s * G, y1, HIGH), (s * G, y0, HIGH)], [(0, 1, 2, 3)], wall, smooth=False, hint=(-s, 0, 0))
        m.box((min(s * G, s * (G + 0.12)), FRONT, -0.3), (max(s * G, s * (G + 0.12)), 0.6, HIGH), jamb, skip=('bottom',))
    for y0, y1, roof in ((FRONT, DEEPER, dark), (DEEPER, BACK, black)):
        m.add([(-G, y0, HIGH), (G, y0, HIGH), (G, y1, HIGH), (-G, y1, HIGH)], [(0, 1, 2, 3)], roof, smooth=False, hint=(0, 0, -1))
    m.add([(-G, BACK, 0), (G, BACK, 0), (G, BACK, HIGH), (-G, BACK, HIGH)], [(0, 1, 2, 3)], black, smooth=False, hint=(0, -1, 0))
    m.add([(-G, FRONT, 0.05), (G, FRONT, 0.05), (G, BACK, 0.05), (-G, BACK, 0.05)], [(0, 1, 2, 3)], floor, smooth=False, hint=(0, 0, 1))


def track(m, sleeper):
    for k in range(12):
        y = BACK - 0.4 - k * 0.72
        m.box((-0.62, y - 0.09, 0.02), (0.62, y + 0.09, 0.1), sleeper, skip=('bottom',))
    for s in (-1, 1):
        m.box((s * 0.42 - 0.03, BACK - 8.6, 0.1), (s * 0.42 + 0.03, BACK - 0.1, 0.17), iron(), skip=('bottom',))


def posts(m, mat, ys=(-0.2, 1.4), half=0.15):
    """The frames further in: only their legs are ever seen."""
    for y in ys:
        for s in (-1, 1):
            x = s * (G - 0.02)
            m.box((x - half, y - half, -0.4), (x + half, y + half, HIGH), mat, skip=('bottom', 'top'))


def lamp(m, x, y, z, lod, r=0.19):
    """A lantern on a bent iron, its top at z."""
    if lod == 0:
        m.strut((x, y + 0.45, z + 0.12), (x, y - 0.03, z + 0.12), 0.05, 0.05, iron())
        m.strut((x, y, z + 0.13), (x, y, z - 0.02), 0.04, 0.04, iron())
        P.lantern(m, (x, y, z), r=r, paper=kits.LANTERN_CREAM)


def lying(m, rnd, at, n, spread, size, mats, lod):
    """Broken ore or stone lying by the way in."""
    if lod == 2:
        return
    for k in range(n if lod == 0 else 3):
        s = size * rnd.uniform(0.6, 1.25)
        C._rock(m, rnd, (at[0] + rnd.uniform(-spread, spread), at[1] + rnd.uniform(-spread, spread) * 0.6, at[2] + s * 0.45), (s, s * 0.85, s * 0.75), mats[k % len(mats)])


def face(m, x, z, y):
    """Where the rock's face is at this place, seen from the front; `y` if nothing is there."""
    hit = BVHTree.FromBMesh(m.bm).ray_cast(Vector((x, -6.0, z)), Vector((0, 1, 0)))[0]
    return hit.y if hit else y


def vein(m, rnd, at, mat, lod, n=5, r=0.11, long_=0.6):
    """A cluster of the ore standing out of the face."""
    at = (at[0], face(m, at[0], at[2], at[1]) + 0.08, at[2])
    for k in range(n if lod == 0 else 2 if lod == 1 else 1):
        way = Vector((rnd.uniform(-0.6, 0.6), -rnd.uniform(0.5, 1.0), rnd.uniform(0.0, 0.9))).normalized()
        ln = long_ * rnd.uniform(0.6, 1.2) * (1.6 if lod == 2 else 1)
        M = Matrix.Translation(Vector(at) + Vector((rnd.uniform(-0.3, 0.3), 0, rnd.uniform(-0.25, 0.25)))) @ way.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        m.lathe([(r, 0), (r * 0.9, ln * 0.7), (0, ln)], mat, n=5 if lod == 0 else 4, smooth=False, M=M)


def dice(land, k):
    return random.Random(f'mineMouth_{land}-{k}')


def heaped(m, rnd, land, rows, mats, levels, n, lod, far, **more):
    """The crag: each row a box for one mass; those whose index is in `far` are all that is left a long way off."""
    for k, box in enumerate(rows):
        if lod < 2 or k in far:
            mass(m, dice(land, k), box, mats[k % len(mats)] if isinstance(mats, list) else mats, levels, n, lod, **more)


# every crag lists its masses the same way: left, right, over, behind, then the outliers

# -- the nine mouths -----------------------------------------------------------------------------------------------

def red_dust(m, rnd, lod):
    a, b = tone('#8a4430'), tone('#a65c3c')
    rows = [(-4.9, -1.5, -1.0, 4.6, -0.3, 5.3), (1.5, 4.4, -0.8, 4.4, -0.3, 3.9), (-2.4, 2.3, -0.7, 4.6, HIGH + 0.3, 6.0), (-3.0, 3.2, 3.45, 6.6, -0.3, 5.0),
            (-6.8, -4.2, -0.2, 3.8, -0.3, 2.9), (3.9, 6.7, 0.0, 4.6, -0.3, 2.5), (1.6, 4.0, 0.8, 4.2, 3.2, 5.0), (-5.4, -2.8, 1.0, 4.4, 4.6, 6.5)]
    round_ = ((0, 0.86), (0.22, 1.0), (0.42, 0.88), (0.62, 0.93), (0.86, 0.62), (1.0, 0.25))
    heaped(m, rnd, 'redDust', rows, (a, b), round_, 8, lod, (0, 1, 2, 3, 4, 5, 7), square=0.3, jit=0.07)
    w = wood(P.WOOD)
    passage(m, tone('#a65c3c'), w['Y'])
    if lod < 2:
        for s in (-1, 1):
            P.pole(m, (s * G, FRONT, -0.3), (s * (G - 0.03), FRONT, HIGH + 0.05), 0.2, w['Z'], n=8 if lod == 0 else 5)
        for k, (y, z, e) in enumerate(((FRONT, HIGH + 0.22, 2.35), (FRONT + 0.4, HIGH + 0.22, 2.1), (FRONT + 0.2, HIGH + 0.55, 1.85))):
            P.pole(m, (-e, y, z), (e, y, z), 0.21 - 0.02 * k, w['X'], n=8 if lod == 0 else 5)
        m.box((-G - 0.3, FRONT, HIGH), (G + 0.3, 0.8, HIGH + 0.12), w['X'])
        posts(m, w['Z'])
    else:
        m.box((-2.3, FRONT - 0.2, HIGH), (2.3, 0.8, HIGH + 0.7), w['X'])
    ore, seam, _ = Y._ores('Red')
    vein(m, rnd, (-2.6, -0.9, 2.0), seam, lod, n=6)
    lying(m, rnd, (3.0, -1.5, 0), 11, 0.75, 0.3, (seam, ore, ore), lod)
    lamp(m, G + 0.4, FRONT - 0.2, HIGH - 0.05, lod)
    if lod == 0:
        track(m, w['X'])
        m.strut((-2.5, -1.45, 0.0), (-1.95, -1.15, 1.25), 0.07, 0.07, w['Z'])  # a pick against the rock
        for s in (-1, 1):
            m.strut((-1.95, -1.15, 1.22), (-1.95 + 0.36 * s, -1.15, 1.04), 0.07, 0.06, iron())


def ember(m, rnd, lod):
    black, cut = tone('#2d2826'), tone('#453d39')
    rows = [(-3.4, -1.47, -0.9, 4.4, -0.3, 5.6), (1.47, 3.0, -0.7, 4.0, -0.3, 4.2), (-2.2, 2.0, -0.6, 4.2, HIGH + 0.35, 5.2), (-3.0, 3.0, 3.45, 6.2, -0.3, 5.4),
            (-5.2, -3.0, -0.5, 3.0, -0.3, 4.1), (2.7, 4.7, 0.0, 4.4, -0.3, 6.6), (-6.7, -4.8, 0.3, 3.4, -0.3, 2.4), (4.4, 6.6, -0.4, 3.2, -0.3, 3.0),
            (-1.9, 0.2, 0.6, 3.2, 4.4, 6.4), (0.6, 2.4, 1.4, 4.0, 4.2, 5.8)]
    teeth = ((0, 1.0), (0.45, 0.82), (0.55, 0.9), (1.0, 0.0))
    for k, box in enumerate(rows):
        if lod < 2 or k in (0, 1, 3, 4, 5, 8):
            r = dice('emberWastes', k)
            stubby = k in (0, 1, 2, 3)
            mass(m, r, box, [cut, black, black] if k % 3 == 0 else black, ((0, 1.0), (0.55, 0.92), (0.8, 0.55), (1.0, 0.3)) if stubby else teeth, 6, lod,
                 square=0.45, jit=0.3, lean=(r.uniform(-0.7, 0.7), r.uniform(-0.3, 0.5)), spin=r.random())
    w, fe = wood('#352d29'), iron()
    passage(m, cut, w['Y'])
    for s in (-1, 1):
        x = s * (G - 0.01)
        if lod < 2:
            m.box((x - 0.19, FRONT - 0.17, -0.3), (x + 0.19, FRONT + 0.17, HIGH), w['Z'], skip=('bottom',))
            m.strut((s * (G + 1.15), FRONT - 0.1, 0.0), (s * (G + 0.1), FRONT, HIGH - 0.55), 0.22, 0.22, w['Z'])  # set aslant against the push of the ground
        if lod == 0:
            for z in (0.5, HIGH - 0.4):
                m.box((x - 0.21, FRONT - 0.19, z), (x + 0.21, FRONT + 0.19, z + 0.1), fe)
    m.box((-G - 0.55, FRONT - 0.2, HIGH), (G + 0.55, 0.8, HIGH + 0.34), w['X'])
    if lod < 2:
        m.box((-G - 0.8, FRONT + 0.05, HIGH + 0.34), (G + 0.35, FRONT + 0.4, HIGH + 0.62), w['X'])
        posts(m, w['Z'])
    ore, seam, _ = Y._ores('Rust')
    lying(m, rnd, (-3.1, -1.6, 0), 10, 0.7, 0.3, (seam, ore), lod)
    vein(m, rnd, (2.2, -0.8, 1.7), seam, lod, n=5)
    if lod == 0:
        track(m, w['X'])
        x, y = 2.9, -1.9  # a fire basket on three legs
        for k in range(3):
            a = 2 * math.pi * k / 3
            m.strut((x + 0.45 * math.cos(a), y + 0.45 * math.sin(a), 0), (x + 0.22 * math.cos(a), y + 0.22 * math.sin(a), 1.25), 0.06, 0.06, fe)
        for z, r in ((1.0, 0.27), (1.55, 0.4)):
            m.lathe([(r, z), (r + 0.04, z), (r + 0.04, z + 0.07), (r, z + 0.07)], fe, n=8, smooth=False, loop=True, M=T(x, y))
        for k in range(8):
            a = 2 * math.pi * k / 8
            m.strut((x + 0.27 * math.cos(a), y + 0.27 * math.sin(a), 1.02), (x + 0.42 * math.cos(a), y + 0.42 * math.sin(a), 1.6), 0.035, 0.035, fe)
        lying(m, rnd, (x, y, 1.05), 4, 0.14, 0.16, (black,), 0)


def frost(m, rnd, lod):
    stone, deep, rime, ice = tone('#74808a'), tone('#8fa3b0'), tone('#dfe8ec'), tone('#a9c6d4')
    rows = [(-4.6, -1.47, -0.9, 4.6, -0.3, 4.6), (1.47, 4.8, -0.9, 4.6, -0.3, 5.0), (-2.6, 2.6, -0.5, 4.8, HIGH + 0.35, 6.4), (-3.6, 3.6, 3.45, 6.6, -0.3, 6.9),
            (-6.7, -4.1, 0.2, 4.0, -0.3, 2.7), (4.3, 6.7, 0.1, 4.2, -0.3, 3.1)]
    crag = ((0, 1.0), (0.4, 0.93), (0.72, 0.84), (1.0, 0.66))
    heaped(m, rnd, 'frostpeak', rows, [stone, deep, stone, deep], crag, 7, lod, range(6), square=0.75, jit=0.14)
    for k, (x0, x1, y0, y1, _, z1) in enumerate(rows):  # snow on whatever looks up
        if lod < 2 or k in (2, 3):
            hx, hy, cx, cy = (x1 - x0) * 0.37, (y1 - y0) * 0.37, (x0 + x1) / 2, (y0 + y1) / 2
            mass(m, dice('frostpeak', 20 + k), (cx - hx, cx + hx, cy - hy, cy + hy, z1 - 0.06, z1 + (1.2 if k == 3 else 0.6)), rime, ((0, 1.0), (0.5, 0.7), (1.0, 0.0)), 7, lod, square=0.5, jit=0.2)
    w = wood('#77736c')
    passage(m, deep, w['Y'])
    for s in (-1, 1):
        x = s * (G - 0.01)
        if lod < 2:
            m.box((x - 0.17, FRONT - 0.15, -0.3), (x + 0.17, FRONT + 0.15, HIGH), w['Z'], skip=('bottom',))
            m.strut((x, FRONT, HIGH - 0.75), (x - s * 0.65, FRONT, HIGH), 0.15, 0.15, w['X'])
            mass(m, dice('frostpeak', 30 + s), (s * 2.3 - 0.85, s * 2.3 + 0.85, FRONT - 0.3, -0.6, -0.1, 0.55), rime, ((0, 1.0), (0.6, 0.7), (1.0, 0.0)), 7, lod, square=0.3)
    m.box((-G - 0.45, FRONT - 0.2, HIGH), (G + 0.45, 0.8, HIGH + 0.34), w['X'])
    m.box((-G - 0.48, FRONT - 0.24, HIGH + 0.24), (G + 0.48, 0.8, HIGH + 0.46), rime)
    if lod < 2:
        posts(m, w['Z'])
    if lod == 0:
        track(m, w['X'])
        r = dice('frostpeak', 40)
        for k in range(16):
            x = -1.75 + 0.233 * k + r.uniform(-0.05, 0.05)
            ln = r.uniform(0.18, 0.75 if abs(x) > 0.9 else 0.35)
            m.lathe([(0.05, 0.02), (0.028, -ln * 0.5), (0, -ln)], ice, n=5, smooth=False, M=T(x, FRONT - 0.22, HIGH + 0.02))
    ore, seam, _ = Y._ores('Frost')
    vein(m, rnd, (-2.7, -0.85, 1.6), seam, lod, n=6, r=0.13)
    lying(m, rnd, (3.0, -1.5, 0), 7, 0.6, 0.27, (ore, seam), lod)
    lamp(m, -G - 0.45, FRONT - 0.2, HIGH - 0.05, lod)


def kunlun(m, rnd, lod):
    old, fresh = tone('#958d7a'), tone('#b9ae96')
    rows = [(-4.2, -1.47, -0.8, 4.6, -0.3, 2.6), (1.47, 4.2, -0.8, 4.6, -0.3, 1.9), (-2.7, 2.7, -0.4, 4.8, HIGH + 0.45, 4.7), (-3.4, 3.4, 3.45, 6.4, -0.3, 5.4),
            (-6.6, -4.2, -0.6, 3.8, -0.3, 1.4), (4.2, 6.6, 0.0, 4.4, -0.3, 1.2), (-4.4, -1.6, -0.2, 4.4, 2.6, 4.2), (1.7, 3.9, -0.1, 4.2, 1.9, 3.5),
            (-3.3, -0.4, 0.5, 4.4, 4.2, 6.1), (1.9, 5.6, 0.8, 4.6, 1.2, 2.6)]
    sawn = ((0, 1.0), (1.0, 0.98))
    for k, box in enumerate(rows):
        if lod < 2 or k in (0, 1, 2, 3, 6, 8):
            mass(m, dice('kunlun', k), box, fresh if k in (6, 9) else old, sawn, 4, lod, square=1.0, jit=0.035)
    passage(m, old, fresh)
    for s in (-1, 1):
        for j in range(4 if lod < 2 else 1):  # jambs of cut stone, course on course
            z0, z1 = (HIGH * j / 4, HIGH * (j + 1) / 4 - 0.02) if lod < 2 else (0, HIGH)
            o = 0.06 if j % 2 else 0.0
            m.box((min(s * (G - 0.17), s * (G + 0.45 + o)), FRONT - 0.18, z0 - (0.3 if j == 0 else 0)), (max(s * (G - 0.17), s * (G + 0.45 + o)), FRONT + 0.25, z1),
                  fresh if j % 2 == 0 else old, skip=('bottom',))
    m.box((-G - 0.85, FRONT - 0.24, HIGH), (G + 0.85, 0.8, HIGH + 0.55), fresh)
    if lod < 2:
        posts(m, fresh)
    if lod == 0:
        track(m, wood(P.WOOD)['X'])
        for side in (-1, 1):  # ram's horns on the lintel
            pts = []
            for k in range(13):
                a, q = math.radians(200 - 30 * k), 0.24 * (1 - 0.055 * k)
                pts.append((Vector((side * (0.62 - q * math.cos(a)), FRONT - 0.27, HIGH + 0.28 + q * math.sin(a))), 0.08 - 0.0045 * k))
            m.tube(pts, old, n=5, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
    if lod < 2:  # a pillar that was never fetched, on its rollers
        n = 10 if lod == 0 else 5
        P.pole(m, (-5.6, -2.3, 0.55), (-2.2, -1.9, 0.55), 0.34, fresh, n=n)
        for x in (-5.0, -3.9, -2.8):
            P.pole(m, (x + 0.05, -2.7, 0.12), (x - 0.05, -1.5, 0.12), 0.12, wood(P.WOOD)['Y'], n=6 if lod == 0 else 4)
    ore, seam, _ = Y._ores('Gold')
    vein(m, rnd, (3.0, -0.9, 1.2), seam, lod, n=4, r=0.09, long_=0.45)
    lying(m, rnd, (3.0, -1.6, 0), 7, 0.6, 0.24, (ore, seam, ore), lod)
    lamp(m, G + 0.55, FRONT - 0.3, HIGH - 0.15, lod)


def mirage(m, rnd, lod):
    pale, dark = tone('#c79c5e'), tone('#a8733f')
    rows = [(-5.0, -1.47, -0.7, 4.6, -0.3, 3.9), (1.47, 5.4, -0.6, 4.6, -0.3, 3.9), (-2.5, 2.5, -0.3, 4.8, HIGH + 0.45, 3.9), (-3.4, 3.4, 3.45, 6.4, -0.3, 3.9),
            (-6.7, -4.5, -0.4, 3.6, -0.3, 1.7), (4.8, 6.7, -0.3, 3.4, -0.3, 2.3), (-5.6, -1.0, 0.1, 5.4, 3.9, 4.6), (-4.6, -1.8, 0.4, 4.8, 4.6, 5.8),
            (0.2, 6.0, 0.3, 5.2, 3.9, 4.4)]
    ledge = ((0, 0.9), (0.24, 0.98), (0.27, 0.86), (0.6, 0.92), (0.64, 1.0), (1.0, 0.97))
    for k, box in enumerate(rows):
        if lod < 2 or k in (0, 1, 2, 3, 6, 7, 8):
            mass(m, dice('mirageSands', k), box, pale if k in (6, 8) else dark if k in (2, 7) else [pale, pale, dark], ledge, 7, lod, square=0.7, jit=0.1)
    brick, w = tone('#b58a55'), wood(P.WOOD_DARK)
    passage(m, pale, brick)
    for s in (-1, 1):
        for j in range(8 if lod == 0 else 2 if lod == 1 else 1):
            n = 8 if lod == 0 else 2 if lod == 1 else 1
            z0, z1 = HIGH * j / n, HIGH * (j + 1) / n - (0.02 if lod == 0 else 0)
            o = 0.05 if j % 2 else 0.0
            x0, x1 = G - 0.17 + o, G + 0.62 - o
            m.box((min(s * x0, s * x1), FRONT - 0.24 + o, z0 - (0.3 if j == 0 else 0)), (max(s * x0, s * x1), FRONT + 0.3, z1), dark if j % 3 == 2 else brick, skip=('bottom',))
    if lod < 2:
        for y in (FRONT - 0.05, FRONT + 0.3):
            P.pole(m, (-G - 0.95, y, HIGH + 0.14), (G + 0.95, y, HIGH + 0.14), 0.15, w['X'], n=8 if lod == 0 else 5)
        for k, e in enumerate((1.9, 1.4, 0.9)):  # the brick above steps in to a point
            m.box((-e, FRONT - 0.1, HIGH + 0.29 + 0.24 * k), (e, 0.8, HIGH + 0.51 + 0.24 * k), brick if k % 2 == 0 else dark)
        posts(m, brick, half=0.17)
    else:
        m.box((-1.9, FRONT - 0.2, HIGH), (1.9, 0.8, HIGH + 0.8), brick)
    if lod == 0:
        track(m, w['X'])
    if lod < 2:  # water jars in the shade
        for k, (x, y, s) in enumerate(((-2.85, -1.45, 1.35), (-3.6, -1.2, 1.05), (-3.25, -2.05, 0.8))):
            m.lathe([(0, 0), (0.14 * s, 0), (0.34 * s, 0.36 * s), (0.28 * s, 0.72 * s), (0.13 * s, 0.86 * s), (0.18 * s, 0.98 * s), (0.11 * s, 0.96 * s)],
                    dark if k != 1 else brick, n=10 if lod == 0 else 5, M=T(x, y))
    ore, seam, _ = Y._ores('Gold')
    vein(m, rnd, (2.9, -0.75, 1.5), seam, lod, n=5, r=0.09, long_=0.45)
    lying(m, rnd, (3.0, -1.6, 0), 8, 0.7, 0.26, (ore, seam), lod)
    lamp(m, G + 0.6, FRONT - 0.35, HIGH - 0.2, lod)


def coast(m, rnd, lod):
    wet, weed, shell = tone('#4f5652'), tone('#4c5a34'), tone('#cfc7b4')
    rows = [(-4.2, -1.47, -0.8, 4.4, -0.3, 4.1), (1.47, 4.6, -0.8, 4.4, -0.3, 3.5), (-2.3, 2.3, -0.3, 4.6, HIGH + 0.35, 4.9), (-3.4, 3.4, 3.45, 6.4, -0.3, 4.6),
            (-6.7, -4.4, -0.8, 2.4, -0.3, 1.9), (4.4, 6.7, -0.2, 3.6, -0.3, 2.6), (-6.0, -3.4, 1.8, 5.0, -0.3, 3.4)]
    stack = ((0, 1.0), (0.3, 0.8), (0.55, 0.92), (0.8, 0.72), (1.0, 0.5))
    for k, box in enumerate(rows):
        if lod < 2 or k in (0, 1, 2, 3, 4, 5):
            mass(m, dice('leviathanCoast', k), box, wet, stack, 7, lod, square=0.45, jit=0.2, lean=(0.45, 0.25))
    old, plank = wood('#77736c'), wood(P.WOOD_DARK)
    passage(m, wet, plank['Y'])
    for s in (-1, 1):  # two ribs of a great hull, meeting high over the door
        pts = ((s * (G + 0.05), -0.3), (s * (G + 0.4), 1.2), (s * (G + 0.3), 2.5), (s * 1.15, 3.7), (s * 0.35, 4.6), (-s * 0.45, 5.35))
        y = FRONT - 0.12 - 0.05 * s
        if lod == 2:
            pts = (pts[0], pts[2], pts[5])
        elif lod == 1:
            pts = (pts[0], pts[1], pts[3], pts[5])
        for k, ((x0, z0), (x1, z1)) in enumerate(zip(pts, pts[1:])):
            thick = 0.34 - 0.035 * k
            m.strut((x0, y, z0), (x1, y, z1 + 0.04), thick, thick * 0.8, old['Z'])
    for k in range(2):
        m.box((-G - 0.3, FRONT - 0.05 + 0.02 * k, HIGH + 0.3 * k), (G + 0.3 - 0.35 * k, 0.8, HIGH + 0.28 + 0.3 * k), plank['X'] if k == 0 else old['X'])
    if lod < 2:
        posts(m, old['Z'])
    if lod == 0:
        track(m, old['X'])
        r = dice('leviathanCoast', 40)
        for k in range(14):
            x, ln, y = r.uniform(-1.7, 1.7), r.uniform(0.2, 0.65), FRONT - 0.08
            v = [(x - 0.07, y, HIGH + 0.08), (x + 0.07, y, HIGH + 0.08), (x + r.uniform(-0.08, 0.08), y - 0.05, HIGH + 0.08 - ln)]
            for way in (-1, 1):
                m.add(v, [(0, 1, 2)], weed, smooth=False, hint=(0, way, 0))
        for k in range(26):  # barnacles as high as the tide once came
            s = -1 if k % 2 else 1
            x, z, q = s * r.uniform(2.0, 4.0), r.uniform(0.15, 1.3), r.uniform(0.05, 0.1)
            m.lathe([(q, 0), (q * 0.5, q), (0, q * 0.7)], shell, n=5, smooth=False, M=T(x, face(m, x, z, -0.78), z) @ turn(90, 'X'))
    if lod < 2:  # an anchor nobody came back for
        fe, x, y = iron(), 3.1, -1.6
        m.strut((x, y, 0.1), (x + 0.5, y + 0.55, 1.75), 0.13, 0.13, fe)
        m.strut((x + 0.07, y + 0.35, 1.4), (x + 0.85, y + 0.35, 1.5), 0.09, 0.09, fe)
        for s in (-1, 1):
            m.strut((x, y, 0.12), (x + 0.6 * s, y - 0.12, 0.45), 0.12, 0.1, fe)
    ore, seam, _ = Y._ores('Jade')
    vein(m, rnd, (-2.4, -0.8, 2.1), seam, lod, n=4)
    lying(m, rnd, (-3.0, -1.5, 0), 8, 0.7, 0.26, (ore, shell, weed), lod)
    if lod < 2:
        for x in (-3.0, -4.6):
            mass(m, dice('leviathanCoast', int(x * 10)), (x - 0.5, x + 0.5, -1.4, -0.7, -0.1, 0.45), weed, ((0, 1.0), (1.0, 0.0)), 7, lod, square=0.3, jit=0.4)
    lamp(m, G + 0.75, FRONT - 0.2, HIGH - 0.1, lod)


def soul(m, rnd, lod):
    green, light, old = tone('#5c7567'), tone('#6a8375'), tone('#b9ae96')
    rows = [(-3.7, -1.47, -0.9, 4.4, -0.3, 8.0), (1.47, 3.9, -0.7, 4.4, -0.3, 7.2), (-1.7, 1.7, 0.2, 4.6, HIGH + 0.4, 4.6), (-2.8, 2.8, 3.45, 6.2, -0.3, 5.6),
            (-5.6, -3.2, -0.2, 3.8, -0.3, 5.2), (3.5, 5.8, 0.0, 4.0, -0.3, 4.3), (-6.7, -4.9, 0.4, 3.4, -0.3, 2.6), (5.2, 6.7, 0.5, 3.2, -0.3, 2.2)]
    fin = ((0, 1.0), (0.3, 0.9), (0.62, 0.84), (0.66, 0.66), (1.0, 0.16))
    for k, box in enumerate(rows):
        if lod < 2 or k in (0, 1, 2, 3, 4, 5):
            mass(m, dice('soulValley', k), box, light if k in (2, 4, 5) else green, fin, 7, lod, square=0.8, jit=0.13,
                 lean=(-0.35 if k in (0, 4) else 0.35 if k in (1, 5) else 0, 0.3))
    w = wood(P.WOOD_DARK)
    passage(m, green, old)
    for s in (-1, 1):
        x = s * (G + 0.1)
        m.box((x - 0.27, FRONT - 0.2, -0.3), (x + 0.27, FRONT + 0.2, HIGH), old, skip=('bottom',))
        if lod == 0:
            m.box((x - 0.36, FRONT - 0.28, -0.3), (x + 0.36, FRONT + 0.28, 0.32), light, skip=('bottom',))
            m.box((x - 0.34, FRONT - 0.26, HIGH - 0.22), (x + 0.34, FRONT + 0.26, HIGH), light)
    m.box((-G - 0.6, FRONT - 0.22, HIGH), (G + 0.6, 0.8, HIGH + 0.4), old)
    if lod < 2:
        m.taper((0, FRONT + 0.05), HIGH + 0.4, HIGH + 0.85, (2.9, 0.55), (0.9, 0.3), light)  # a low gable stone
        posts(m, w['Z'])
    if lod == 0:
        track(m, w['X'])
    x, y = -2.9, -1.7  # a stone lamp, for those the diggers broke in upon
    if lod < 2:
        n = 6 if lod == 0 else 4
        m.lathe([(0, 0), (0.34, 0), (0.24, 0.22), (0.12, 0.3), (0.12, 0.95), (0.3, 1.05), (0.3, 1.13), (0, 1.13)], old, n=n, smooth=False, M=T(x, y))
        for s in (-1, 1):
            for t in (-1, 1):
                if lod == 0:
                    m.box((x + s * 0.18 - 0.045, y + t * 0.18 - 0.045, 1.13), (x + s * 0.18 + 0.045, y + t * 0.18 + 0.045, 1.46), old)
        m.lathe([(0, 1.44), (0.44, 1.46), (0.1, 1.72), (0, 1.86)], light, n=n, smooth=False, M=T(x, y))
    if lod == 0:
        P.lantern(m, (x, y, 1.6), r=0.13, paper=kits.LANTERN_CREAM)
    else:
        m.box((x - 0.2, y - 0.2, 0 if lod == 2 else 1.13), (x + 0.2, y + 0.2, 1.46), old, skip=('bottom',))
    ore, seam, _ = Y._ores('Jade')
    vein(m, rnd, (2.5, -0.8, 2.3), seam, lod, n=7, r=0.14, long_=0.75)
    vein(m, rnd, (-2.4, -0.85, 4.2), seam, lod, n=4, r=0.11)
    lying(m, rnd, (3.1, -1.5, 0), 7, 0.6, 0.27, (ore, seam), lod)


def fallen(m, rnd, lod):
    ash, black = tone('#57504e'), tone('#2f3238')
    rows = [(-5.6, -1.47, -0.9, 4.6, -0.3, 3.7), (1.47, 5.0, -0.8, 4.6, -0.3, 3.2), (-2.9, 2.7, -0.4, 4.8, HIGH + 0.25, 4.7), (-4.2, 4.0, 3.45, 6.6, -0.3, 4.4),
            (-6.9, -4.6, -1.0, 2.8, -0.3, 1.5), (4.4, 6.9, -0.4, 3.8, -0.3, 1.8)]
    slump = ((0, 1.0), (0.3, 0.95), (0.65, 0.78), (0.9, 0.52), (1.0, 0.3))
    heaped(m, rnd, 'fallenBattlefield', rows, ash, slump, 9, lod, range(6), square=0.35, jit=0.16)
    w = wood(P.WOOD_DARK)
    passage(m, ash, w['Y'])
    if lod < 2:
        for s, z, lean in ((-1, HIGH + 0.05, 0.0), (1, HIGH - 0.3, 0.28)):
            m.strut((s * (G + lean), FRONT, -0.3), (s * (G - 0.01), FRONT, z), 0.32, 0.3, w['Z'])
        m.strut((-G - 1.0, FRONT, HIGH + 0.45), (G + 0.7, FRONT, HIGH - 0.05), 0.34, 0.34, w['X'])  # the cap has dropped at one end
        m.strut((G + 1.6, FRONT - 0.15, 0.05), (G + 0.35, FRONT - 0.1, HIGH + 1.1), 0.2, 0.2, w['Z'])
        m.strut((-G - 1.5, FRONT - 0.3, 0.2), (-0.7, FRONT - 0.1, HIGH + 0.75), 0.17, 0.17, w['Z'])
        posts(m, w['Z'])
    else:
        m.strut((-G - 1.0, FRONT, HIGH + 0.45), (G + 0.7, FRONT, HIGH - 0.05), 0.34, 0.34, w['X'])
    m.box((-G - 0.2, FRONT, HIGH), (G + 0.2, 0.8, HIGH + 0.3), w['X'])
    ore, seam, _ = Y._ores('Black')
    if lod < 2:
        for k, (at, long_) in enumerate((((-3.0, -0.9, 1.7), 2.1), ((2.9, -0.85, 1.3), 1.5), ((-0.4, -0.55, 3.9), 1.8))):  # black iron in the face
            y = face(m, at[0], at[2], at[1])
            m.strut((at[0] - long_ / 2, y, at[2] - 0.3 + 0.25 * k), (at[0] + long_ / 2, y, at[2] + 0.35), 0.3, 0.14, black)
    else:
        m.box((-3.8, -0.95, 1.5), (-2.2, -0.8, 1.9), black)
    vein(m, rnd, (-2.7, -0.95, 1.7), black, lod, n=5)
    lying(m, rnd, (3.2, -1.7, 0), 8, 0.7, 0.26, (ore, seam, ore), lod)
    if lod == 0:
        track(m, w['X'])
    if lod < 2:  # spears left standing
        for x, y, dx, dy, h in ((-4.6, -1.8, 0.35, 0.1, 2.6), (-3.9, -2.2, -0.2, 0.25, 2.1), (-5.3, -1.5, -0.5, 0.0, 1.8), (4.4, -1.6, 0.3, 0.2, 2.3)):
            tip = Vector((x + dx, y + dy, h))
            m.strut((x, y, -0.1), tip, 0.06, 0.06, w['Z'])
            way = (tip - Vector((x, y, 0))).normalized()
            m.lathe([(0.03, -0.05), (0.09, 0.1), (0, 0.45)], iron(), n=4, smooth=False, M=Matrix.Translation(tip) @ way.to_track_quat('Z', 'Y').to_matrix().to_4x4())
    lamp(m, -G - 0.4, FRONT - 0.3, HIGH - 0.35, lod, r=0.16)


def cloud(m, rnd, lod):
    white, shade, pale = tone('#c9c6bb'), tone('#a9a69d'), tone('#a9a6cf')
    rows = [(-3.8, -1.47, -0.8, 4.4, -0.3, 3.8), (1.47, 3.6, -0.8, 4.4, -0.3, 4.2), (-2.3, 2.3, -0.3, 4.6, HIGH + 0.35, 4.6), (-3.0, 3.0, 3.45, 6.2, -0.3, 4.8),
            (-4.9, -2.7, 0.2, 3.0, 2.4, 8.0), (-6.6, -4.4, -0.4, 2.4, -0.3, 5.2), (2.4, 4.2, 0.9, 3.4, 3.0, 7.0), (4.2, 6.6, -0.2, 3.0, -0.3, 6.0),
            (-1.0, 0.9, 2.2, 4.4, 3.8, 6.2), (-6.2, -3.6, 2.6, 5.4, -0.3, 3.4), (3.4, 5.6, 2.6, 5.4, -0.3, 3.2)]
    spire = ((0, 1.0), (0.28, 0.72), (0.5, 0.82), (0.74, 0.55), (1.0, 0.18))
    for k, box in enumerate(rows):
        if lod < 2 or k in (0, 1, 2, 3, 4, 5, 7):
            mass(m, dice('cloudpiercer', k), box, white if k >= 4 else shade if k % 2 else white, spire, 7, lod, square=0.45, jit=0.22)
    pine, rope = wood(P.WOOD), tone('#b58a55')
    passage(m, shade, pine['Y'])
    for s in (-1, 1):
        x = s * (G + 0.05)
        if lod < 2:
            for y in (FRONT - 0.42, FRONT + 0.3):
                P.pole(m, (x + s * 0.22, y, -0.2), (x, FRONT + (y - FRONT) * 0.25, HIGH + 0.05), 0.12, pine['Z'], n=8 if lod == 0 else 4)
        else:
            m.strut((x + s * 0.22, FRONT, -0.2), (x, FRONT, HIGH), 0.3, 0.4, pine['Z'])
        if lod == 0:
            for z in (HIGH - 0.3, HIGH - 0.18):
                m.lathe([(0.21, -0.045), (0.24, 0), (0.21, 0.045)], rope, n=8, smooth=False, M=T(x + s * 0.03, FRONT - 0.03, z))
            P.pole(m, (x + s * 0.14, FRONT - 0.3, 0.95), (x + s * 0.14, FRONT + 0.22, 0.95), 0.06, pine['Y'], n=6)
    if lod < 2:
        P.pole(m, (-G - 0.75, FRONT, HIGH + 0.18), (G + 0.75, FRONT, HIGH + 0.18), 0.18, pine['X'], n=8 if lod == 0 else 5)
        for k in range(8):
            x = -1.68 + 0.48 * k
            P.pole(m, (x, FRONT - 0.5, HIGH + 0.43), (x, 0.2, HIGH + 0.43), 0.085, pine['Y'], n=6 if lod == 0 else 4)
        posts(m, pine['Z'], half=0.11)
    else:
        m.box((-G - 0.7, FRONT - 0.4, HIGH), (G + 0.7, 0.8, HIGH + 0.5), pine['X'])
    if lod == 0:
        track(m, pine['X'])
        stakes = ((2.4, -1.4), (3.5, -1.85), (4.7, -1.55))  # a rope to hold by
        for x, y in stakes:
            m.strut((x, y, -0.2), (x, y, 1.05), 0.08, 0.08, iron())
        pts = [(stakes[0][0], stakes[0][1], 1.0), (2.95, -1.63, 0.86), (3.5, -1.85, 1.0), (4.1, -1.7, 0.86), (4.7, -1.55, 1.0)]
        m.tube([(Vector(p), 0.03) for p in pts], rope, n=5)
    vein(m, rnd, (-2.6, -0.8, 1.5), pale, lod, n=8, r=0.12, long_=0.7)
    vein(m, rnd, (2.6, -0.75, 3.0), pale, lod, n=4, r=0.1, long_=0.55)
    ore, seam, _ = Y._ores('Frost')
    lying(m, rnd, (-3.1, -1.6, 0), 6, 0.6, 0.24, (white, pale), lod)
    lamp(m, G + 0.6, FRONT - 0.45, HIGH - 0.05, lod)


MOUTHS = {'redDust': red_dust, 'emberWastes': ember, 'frostpeak': frost, 'kunlun': kunlun, 'mirageSands': mirage, 'leviathanCoast': coast,
          'soulValley': soul, 'fallenBattlefield': fallen, 'cloudpiercer': cloud}


# What stands on the ground before the rock, so that nobody walks through it: always beside the way in, and after country.mine's six.
BESIDE = {'emberWastes': [((2.5, -2.3, 0), (3.3, -1.5, 1.6))], 'kunlun': [((-5.6, -2.6, 0), (-2.2, -1.5, 0.9))], 'mirageSands': [((-3.9, -2.3, 0), (-2.45, -1.0, 1.2))],
          'leviathanCoast': [((2.5, -1.8, 0), (3.9, -1.0, 1.7))], 'soulValley': [((-3.25, -2.05, 0), (-2.55, -1.35, 1.8))]}


def mouth(spec, lod=0):
    m = kit.Model(L._name(spec, lod))
    MOUTHS[spec['of']](m, random.Random(spec['name'] + ' about'), lod)
    g, H, front = G, HIGH, FRONT
    cols = [((-6.5, -1, 0), (-g - .05, 5, 6)), ((g + .05, -1, 0), (6.5, 5, 6)), ((-g - .25, front, 0), (-g, 0, H)), ((g, front, 0), (g + .25, 0, H)),
            ((-g - .2, 2.2, 0), (g + .2, 5, 6)), ((-g - .8, front - .1, H), (g + .8, 3, 6.5))]  # country.mine's, to the number
    return L._out(m, cols + BESIDE.get(spec['of'], []), 8)


# -- the lists -----------------------------------------------------------------------------------------------------

L.RECIPES['mouth'] = mouth
BUILDINGS = [('mineMouth_' + land, 13.0, 7.0, {'land': 'mouth', 'of': land}) for land in MOUTHS]

_HEAP, _CART = [((-0.9, -0.9, 0), (0.9, 0.9, 0.55))], [((-0.8, -0.5, 0), (0.8, 0.5, 1.05))]
_SMALL = [('oreHeap' + t, lambda m, rnd, t=t: Y.ore_heap(m, rnd, t), 2.6, 2.6, _HEAP) for t in ('Frost', 'Black', 'Gold', 'Jade')]
_SMALL += [('oreCart' + t, lambda m, rnd, t=t: Y.ore_cart(m, rnd, t), 1.7, 1.2, _CART) for t in ('Rust', 'Frost', 'Black', 'Gold', 'Jade')]
MAKE = {row[0]: row[1] for row in _SMALL}
kits.PROPS['mouthOre'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['name']))
PROPS = [(name, w, d, {'prop': 'mouthOre'}, list(cols)) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
