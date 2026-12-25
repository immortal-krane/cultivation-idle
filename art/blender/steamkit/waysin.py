"""Ways up to places that stand on steep ground: flights of steps, the landings they turn on, and a ledge for whoever comes through the air.

A set of its own (`--set waysin`, sheet steamKit_waysin). scripts/spots-layout.py lays them (`entries.climbs`, docs/world-plan/improve/LAYOUT-FIXES.md).
Three kinds, one measure: `stepsStone`, `stepsLog` and `stepsCliff`, each climbing 0.5, 1, 2 or 3 m (`05 10 20 30`) toward +Y, a metre and a half along
for each metre up, six steps to the metre, 1.8 m wide; and each kind's `Pad`, 1.8 by 1.8.
The origin is the middle of the piece on the ground plan, at the height of its LOWER end; a landing's is on its top. So a flight laid from a
landing at 12.0 to one at 14.0 is put at 12.0. All stand on footings that go 3.2 m down, so that uneven ground never shows a gap under them.
"""
import math

from mathutils import Matrix, Vector

import country as C
import landmarks as L
import parts as P
import twolands as TL
from twolands import DARK, MID, OLD, T, begin, out, point, rope, wood
from wildsouth import flat

HALF, RUN, STEPS, FOOT = 0.9, 1.5, 6, 3.2
RISES = {'05': 0.5, '10': 1.0, '20': 2.0, '30': 3.0}


def _ends(rise):
    run = rise * RUN
    return [point('foot', (0, -run / 2, 0), (0, -run / 2 - 0.5, 0), 180), point('top', (0, run / 2, rise), (0, run / 2 + 0.5, rise), 0)]


def _walked(rise):
    """What is stood on: one slope from edge to edge, and the mass under it."""
    run = rise * RUN
    return [((-HALF, -run / 2, 0.0), (HALF, run / 2, rise), 'ramp'), ((-HALF, -run / 2, -FOOT), (HALF, run / 2, 0.0))]


def _wedge(m, x0, x1, run, z0, z1, low, mat, hint=None):
    """A side under a slope, or the whole body of it."""
    v = [(x, y, z) for x in (x0, x1) for y, z in ((-run / 2, low), (run / 2, low), (run / 2, z1), (-run / 2, z0))]
    m.add(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 3, 7, 4), (1, 2, 6, 5), (2, 3, 7, 6)], mat, smooth=False)


# -- stone: old slabs let into the hill, a low kerb of field stone at both sides ------------------------------------------------------

def _tread_stone(k):
    return P.flat(('#8d8a80', '#97938a', '#827f77')[k % 3], name='wayTread%d' % (k % 3), bands=True)


def steps_stone(spec, lod=0):
    m, rnd, _ = begin(spec, lod)
    rise = spec['rise']
    run, n = rise * RUN, round(rise * STEPS)
    body = P.stone(0.62, 0.3, hexcol='#77756c')
    if lod == 2:
        _wedge(m, -HALF - 0.16, HALF + 0.16, run, 0.08, rise + 0.04, -FOOT, body)
        return out(m, _walked(rise), rise, _ends(rise))
    _wedge(m, -HALF, HALF, run, -0.16, rise - 0.2, -FOOT, body)
    r, t = rise / n, run / n
    for k in range(n):
        z, y = r * (k + 1), -run / 2 + t * k
        a, b = -HALF + rnd.uniform(-0.03, 0.05), HALF + rnd.uniform(-0.05, 0.03)
        cut = rnd.uniform(-0.45, 0.45)
        for x0, x1, e in ((a, cut - 0.008, 0), (cut + 0.008, b, 1)) if lod == 0 else ((a, b, 0),):
            m.box((x0, y - 0.035, z - r - 0.05), (x1, y + t + 0.02, z - rnd.uniform(0, 0.012)), _tread_stone(k * 2 + e + rnd.randrange(3)), skip=('bottom', 'back'))
    for s in (-1, 1):  # the kerb: stones of every size, sunk to their shoulders
        y = -run / 2 + 0.1
        while y < run / 2 - 0.05:
            q = rnd.uniform(0.16, 0.27) * (1 if lod == 0 else 1.35)
            TL.boulder(m, rnd, (s * (HALF + 0.12), y, (y / run + 0.5) * rise + 0.03), (q * 0.75, q * 1.1, q * 0.9), C._rockmat(), n=6 if lod == 0 else 5)
            y += q * (1.75 if lod == 0 else 2.1)
        _wedge(m, s * (HALF + 0.13) - 0.12, s * (HALF + 0.13) + 0.12, run, -0.02, rise - 0.04, -FOOT, body)
    return out(m, _walked(rise), rise + 0.2, _ends(rise))


def pad_stone(spec, lod=0):
    m, rnd, _ = begin(spec, lod)
    m.box((-HALF, -HALF, -FOOT), (HALF, HALF, -0.1), P.stone(0.62, 0.3, hexcol='#77756c'), skip=('bottom',))
    if lod == 2:
        m.box((-HALF, -HALF, -0.1), (HALF, HALF, 0.0), _tread_stone(0), skip=('bottom',))
    else:
        for y0, y1, xs in ((-0.9, -0.28, (-0.9, 0.15, 0.9)), (-0.28, 0.35, (-0.9, -0.4, 0.45, 0.9)), (0.35, 0.9, (-0.9, 0.05, 0.9))):
            for a, b in zip(xs, xs[1:]):
                m.box((a + 0.008, y0 + 0.008, -0.16), (b - 0.008, y1 - 0.008, -rnd.uniform(0, 0.012)), _tread_stone(rnd.randrange(3)), skip=('bottom',))
    return out(m, [((-HALF, -HALF, -FOOT), (HALF, HALF, 0.0))], 0.1, [])


# -- logs: a round of wood pegged across the path at every step, trodden earth behind it -------------------------------------------------

def steps_log(spec, lod=0):
    m, rnd, _ = begin(spec, lod)
    rise = spec['rise']
    run, n = rise * RUN, round(rise * STEPS)
    r, t = rise / n, run / n
    earth, trod, log, peg = flat('dugEarth', '#7f6d52', bands=True), flat('trodden', '#6f5d48', bands=True), wood(OLD), wood(DARK)
    ends = P.flat('#a88a5e', name='wayLogEnd')
    _wedge(m, -HALF - 0.05, HALF + 0.05, run, 0.0 if lod == 2 else -0.1, rise - (0.0 if lod == 2 else 0.17), -FOOT, trod if lod == 2 else earth)
    if lod < 2:
        for k in range(n):
            z, y, q = r * (k + 1), -run / 2 + t * k, rnd.uniform(0.068, 0.085)
            m.add([(-HALF, y + 0.03, z - 0.015), (HALF, y + 0.03, z - 0.015), (HALF, y + t + 0.05, z - 0.004), (-HALF, y + t + 0.05, z - 0.004)], [(0, 1, 2, 3)], trod, smooth=False, hint=(0, 0, 1))
            for s in (-1, 1):  # the cheek of the earth behind the log
                m.add([(s * HALF, y + 0.03, z - r - 0.12), (s * HALF, y + t + 0.05, z - r - 0.05), (s * HALF, y + t + 0.05, z - 0.004), (s * HALF, y + 0.03, z - 0.015)], [(0, 1, 2, 3)], earth, smooth=False, hint=(s, 0, 0))
            over = rnd.uniform(0.04, 0.14)
            tilt = rnd.uniform(-0.008, 0.008)
            a, b = (-HALF - over, y + 0.05, z - q + tilt), (HALF + 0.18 - over, y + 0.05, z - q - tilt)
            m.tube([(a, q), (b, q * 0.93)], log['X'], n=8 if lod == 0 else 5, smooth=lod == 0, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
            if lod == 0:
                m.box((-HALF - over - 0.004, y + 0.05 - q * 0.62, z - q * 1.62), (-HALF - over + 0.01, y + 0.05 + q * 0.62, z - q * 0.38), ends)
                for s in (-1, 1):
                    m.strut((s * (HALF - 0.1), y - 0.045, z - r - 0.3), (s * (HALF - 0.1), y - 0.05, z - 0.02), 0.05, 0.045, peg['Z'])
    return out(m, _walked(rise), rise + 0.1, _ends(rise))


def pad_log(spec, lod=0):
    m, rnd, _ = begin(spec, lod)
    m.box((-HALF, -HALF, -FOOT), (HALF, HALF, -0.005), flat('dugEarth', '#7f6d52', bands=True), skip=('bottom', 'top'))
    m.add([(-HALF, -HALF, -0.005), (HALF, -HALF, -0.005), (HALF, HALF, -0.005), (-HALF, HALF, -0.005)], [(0, 1, 2, 3)], flat('trodden', '#6f5d48', bands=True), smooth=False, hint=(0, 0, 1))
    if lod < 2:
        log = wood(OLD)
        for s in (-1, 1):
            for z in (-0.075, -0.225, -0.375)[:3 if lod == 0 else 1]:
                m.tube([((-HALF - 0.1, s * HALF, z), 0.078), ((HALF + 0.1, s * HALF, z), 0.074)], log['X'], n=7, smooth=True, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
                m.tube([((s * HALF, -HALF - 0.1, z - 0.02), 0.074), ((s * HALF, HALF + 0.1, z - 0.02), 0.078)], log['Y'], n=7, smooth=True, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    return out(m, [((-HALF, -HALF, -FOOT), (HALF, HALF, 0.0))], 0.1, [])


# -- timber against a cliff: boards between two beams, on posts, a rail of rope at both sides -----------------------------------------------

def _post(m, x, y, top, mat, lod, rail=True):
    m.box((x - 0.065, y - 0.065, -FOOT), (x + 0.065, y + 0.065, top + (0.98 if rail else -0.1)), mat, skip=('bottom',))
    if rail and lod == 0:
        m.box((x - 0.085, y - 0.085, top + 0.98), (x + 0.085, y + 0.085, top + 1.03), mat)


def steps_cliff(spec, lod=0):
    m, rnd, _ = begin(spec, lod)
    rise = spec['rise']
    run, n = rise * RUN, round(rise * STEPS)
    r, t = rise / n, run / n
    old, dark, edge = wood(MID), wood(DARK), HALF - 0.03
    dir_ = Vector((0, run, rise)).normalized()
    for s in (-1, 1):
        m.strut((s * edge, -run / 2 - 0.02, -0.1), (s * edge, run / 2 + 0.02, rise - 0.1), 0.09, 0.26, dark['Y'])
        posts = [-run / 2 + 0.12, run / 2 - 0.12] if rise < 1.6 else [-run / 2 + 0.12, 0, run / 2 - 0.12]
        for y in posts:
            _post(m, s * (edge + 0.09), y, (y / run + 0.5) * rise, dark['Z'], lod)
        for a, b in zip(posts, posts[1:]) if lod < 2 else ():
            for h in ((0.9, 0.48) if lod == 0 else (0.9,)):
                p, q = Vector((s * (edge + 0.09), a, (a / run + 0.5) * rise + h)), Vector((s * (edge + 0.09), b, (b / run + 0.5) * rise + h))
                rope(m, TL.slack(p, q, 0.04 * (b - a), k=6 if lod == 0 else 3), r=0.018, n=5)
    for k in range(n):
        z, y = r * (k + 1), -run / 2 + t * k
        m.box((-HALF + rnd.uniform(-0.03, 0.02), y - 0.03, z - 0.055), (HALF + rnd.uniform(-0.02, 0.03), y + t + (0.0 if lod else -0.012), z), old['X'])
    if rise > 1.6 and lod < 2:
        for s in (-1, 1):
            m.strut((s * edge, run / 2 - 0.12, -1.0), (s * edge, -0.1, rise * 0.45 - 0.1), 0.09, 0.09, dark['Y'])
    cols = [((-HALF, -run / 2, 0.0), (HALF, run / 2, rise), 'ramp')] if rise < 0.6 else _walked(rise)[:1] + [((-HALF, 0, -FOOT), (HALF, run / 2, rise * 0.45))]
    return out(m, cols, rise + 1.0, _ends(rise))


def pad_cliff(spec, lod=0):
    m, rnd, _ = begin(spec, lod)
    old, dark = wood(MID), wood(DARK)
    w = 0.2 if lod == 0 else 0.45 if lod == 1 else 1.8
    k = round(2 * HALF / w)
    for i in range(k):
        x = -HALF + i * 2 * HALF / k
        m.box((x + 0.006, -HALF + rnd.uniform(-0.02, 0.02), -0.055), (x + 2 * HALF / k - 0.006, HALF + rnd.uniform(-0.02, 0.02), 0.0), old['Y'])
    for y in (-0.72, 0.72):
        m.box((-HALF - 0.02, y - 0.07, -0.24), (HALF + 0.02, y + 0.07, -0.055), dark['X'])
        for s in (-1, 1):
            _post(m, s * 0.8, y, -0.14, dark['Z'], lod, rail=False)
        if lod < 2:
            m.strut((-0.8, y, -0.9), (0.8, y, -0.24), 0.07, 0.07, dark['X'])
    return out(m, [((-HALF, -HALF, -0.24), (HALF, HALF, 0.0))], 0.1, [])


# -- where one comes down out of the air ---------------------------------------------------------------------------------------------------

def alight(spec, lod=0):
    """A round of old slabs five metres over, level, on a footing: a sword or a crane can be set down on it. A ring is cut round its middle,
    and four low stones mark the quarters."""
    m, rnd, _ = begin(spec, lod)
    n, R = (24, 16, 10)[lod], 2.5
    body = P.stone(0.62, 0.3, hexcol='#77756c')
    m.lathe([(R - 0.04, -FOOT), (R, -0.14)], body, n=n, smooth=False)
    ring = lambda r, z, k=0: [(r * math.cos(2 * math.pi * (i + k) / n), r * math.sin(2 * math.pi * (i + k) / n), z) for i in range(n)]
    m.add(ring(R, -0.14) + ring(R - 0.03, 0.0), [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], _tread_stone(2), smooth=False, hint=lambda c: Vector((c.x, c.y, 0.2)))
    if lod == 2:
        m.add(ring(R - 0.03, 0.0), [tuple(range(n))], _tread_stone(0), smooth=False, hint=(0, 0, 1))
        return out(m, [((-2.3, -2.3, -FOOT), (2.3, 2.3, 0.0))], 0.1, [point('alight', (0, 0, 0))])
    dark = P.flat('#5c5b55', name='wayGroove')
    m.add(ring(R - 0.03, -0.018), [tuple(range(n))], dark, smooth=False, hint=(0, 0, 1))
    for r0, r1, k in ((0.0, 0.62, 6), (0.66, 1.5, 12), (1.62, R - 0.03, 12 if lod else 24)):
        for i in range(k):
            a0, a1 = 2 * math.pi * i / k, 2 * math.pi * (i + 1) / k
            g = 0.012 / max(r1, 0.5)
            s = 3
            q = [(r1, a0 + g + (a1 - a0 - 2 * g) * j / s) for j in range(s + 1)] + ([(r0, a1 - 2 * g), (r0, a0 + 2 * g)] if r0 else [(0.02, (a0 + a1) / 2)])
            z = -rnd.uniform(0, 0.008)
            m.add([(r * math.cos(a), r * math.sin(a), z) for r, a in q], [tuple(range(len(q)))], _tread_stone(rnd.randrange(3)), smooth=False, hint=(0, 0, 1))
    cols = [((-R * c, -R * s, -FOOT), (R * c, R * s, 0.0)) for c, s in ((0.98, 0.2), (0.85, 0.53), (0.53, 0.85), (0.2, 0.98))]
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        x, y = 2.28 * math.cos(a), 2.28 * math.sin(a)
        TL.boulder(m, rnd, (x, y, 0.06), (0.17, 0.15, 0.24), C._rockmat(), n=7)
    return out(m, cols, 0.3, [point('alight', (0, 0, 0))])


# -- the list -----------------------------------------------------------------------------------------------------------------------------------

L.RECIPES.update({'wayStone': steps_stone, 'wayLog': steps_log, 'wayCliff': steps_cliff, 'wayStonePad': pad_stone, 'wayLogPad': pad_log, 'wayCliffPad': pad_cliff, 'wayAlight': alight})

BUILDINGS = [(f'steps{kind}{key}', 2.2, rise * RUN, {'land': f'way{kind}', 'rise': rise}) for kind in ('Stone', 'Log', 'Cliff') for key, rise in RISES.items()]
BUILDINGS += [(f'steps{kind}Pad', 1.8, 1.8, {'land': f'way{kind}Pad'}) for kind in ('Stone', 'Log', 'Cliff')]
BUILDINGS += [('alightStone', 5.0, 5.0, {'land': 'wayAlight'})]
PROPS = []
