"""The sect's long pieces: the grand stair between its terraces, the chain bridges and the stair bridges between its peaks.

The world build (FoothillsSect.cs) measures each and writes sectspans.json; long ones come in lengths of about 80 m that
meet end to end. Like the city's bridges, what is built here follows the same line you walk on, so when the sect moves,
run build.py and build the world again.

x runs from the first end (-x) to the second, which on a stair is the higher one; z 0 is halfway between the two ends.
"""
import json
import math
import os
import random

from mathutils import Matrix, Vector

import kit
import parts as P
import bridges as B

HERE = os.path.dirname(os.path.abspath(__file__))
FLIGHT = 20  # steps between landings (FoothillsSect.cs uses the same)
# Openings in a grand stair's balustrade where a way meets it from the side: name -> (side, x along the stair, width).
# Azure's first climb: the trail from Mountain village to its lookout comes in through the east rail (side +1) about
# 10.8 m above the stair's middle and leaves over its top end (owner's choice 2026-12-19: open the stair's side, so
# nothing else in the land moves). Only this model changes; no other land has a stair of this name.
OPENINGS = {'sectStair_0': [(1, 10.8, 2.6)]}


def load():
    path = os.path.join(HERE, 'sectspans.json')
    if not os.path.exists(path):
        return []
    with open(path) as f:
        return [(b['name'], b['span'], b['width'], {'land': 'sectSpan', 'line': b}) for b in json.load(f)['spans']]


def steps_of(b):
    """Each step as (x0, x1, height of its tread); every twentieth reaches on as a landing."""
    n, half = b['steps'], b['span'] / 2
    rise = (b['yb'] - b['ya']) / n
    tread = (b['span'] - (n // FLIGHT) * b['land']) / n
    out, x, y = [], -half, -(b['yb'] - b['ya']) / 2
    for k in range(n):
        y += rise
        ln = tread + (b['land'] if (k + 1) % FLIGHT == 0 else 0)
        out.append((x, x + ln, y))
        x += ln
    return out, tread, rise


def _sections(steps, tread, rise):
    """The stair's own line, along the noses of its steps: flights that climb and landings that don't."""
    pts = [(steps[0][0], steps[0][2] - rise)]
    for k, (x0, x1, y) in enumerate(steps):
        if (k + 1) % FLIGHT == 0:
            pts.append((x0 + tread, y))
            pts.append((x1, y))
    if pts[-1][0] < steps[-1][1] - 0.01:
        pts.append((steps[-1][1], steps[-1][2]))
    return pts


def _along(pts):
    def line(x):
        for (xa, za), (xb, zb) in zip(pts, pts[1:]):
            if x <= xb:
                return za + (zb - za) * max(0.0, x - xa) / max(1e-6, xb - xa)
        return pts[-1][1]
    return line


def _chain(m, pts, r, lod, iron):
    """A heavy chain: links that swell and narrow along it; a plain bar from farther off."""
    if lod == 2:
        for p, q in zip(pts, pts[1:]):
            m.strut(p, q, r * 1.7, r * 1.7, iron)
        return
    st, step = [], 0.34 if lod == 0 else 2.0
    for p, q in zip(pts, pts[1:]):
        p, q = Vector(p), Vector(q)
        n = max(1, round((q - p).length / step))
        for i in range(n):
            st.append((p.lerp(q, i / n), r * (1.35 if lod == 0 and len(st) % 2 else 0.8 if lod == 0 else 1.0)))
    st.append((Vector(pts[-1]), r))
    m.tube(st, iron, n=5 if lod == 0 else 4, smooth=lod > 0)


def _grand(m, S, b, lod, cols):
    """The grand stair: broad dressed steps on a stone bed, a smooth carved way up the middle, balustrades, and a pair of
    stone lanterns at each landing."""
    h = b['width'] / 2
    steps, tread, rise = steps_of(b)
    pts = _sections(steps, tread, rise)
    line = _along(pts)
    xs = [p[0] for p in pts]
    if lod < 2:
        # Each step is four long cut stones, their joints staggered from one to the next.
        tones = [P.flat(c, name='kitTread%d' % i) for i, c in enumerate(('#928c80', '#88837a', '#9a9488'))]
        for k, (x0, x1, y) in enumerate(steps):
            if lod:
                m.box((x0, -h, y - rise - 0.12), (x1 + 0.05, h, y), tones[k % 3], skip=('bottom',))
                continue
            cuts = [-h, -h * (0.62 if k % 2 else 0.44), 0.0, h * (0.44 if k % 2 else 0.62), h]
            for i in range(4):
                m.box((x0, cuts[i] + (0.008 if i else 0), y - rise - 0.12), (x1 + 0.05, cuts[i + 1] - (0.008 if i < 3 else 0), y), tones[(k * 2 + i) % 3], skip=('bottom',))
    else:
        B._run(m, S.dressed, xs, line, -h, h, -0.4, 0.06)
    for side, c, g in OPENINGS.get(b['name'], ()):  # where a way comes in from the side, its steps run out through the opening
        for k, (x0, x1, y) in enumerate(steps):
            if x1 < c - g / 2 or x0 > c + g / 2:
                continue
            for j in range(6):  # terraces 0.25 m wide, each 0.2 m lower outward, so trail ground up to ~1.2 m below a tread steps on
                lo, hi = sorted((side * (h + 0.25 * j), side * (h + 0.25 * (j + 1))))
                top = y - 0.2 * j
                if lod < 2:
                    m.box((x0, lo, top - 1.5), (x1 + 0.05, hi, top), tones[k % 3], skip=('bottom',))
                cols.append(((x0, lo, top - 1.5), (x1 + 0.05, hi, top)))
    for s in (-1, 1):  # the bed's two sides, down into the hill
        lo, hi = sorted((s * h, s * (h + 0.75)))
        B._run(m, S.face, xs, line, lo, hi, -7.0, 0.1)
        if lod < 2:
            lo, hi = sorted((s * (h - 0.02), s * (h + 0.9)))
            B._run(m, S.dressed, xs, line, lo, hi, 0.1, 0.3)
        gaps = [(c - g / 2, c + g / 2) for side, c, g in OPENINGS.get(b['name'], ()) if side == s]
        for (xa, za), (xb, zb) in zip(pts, pts[1:]):
            climbs = zb - za > 0.05
            if not (xb - xa > 1.4 and (climbs or lod < 2)):
                continue
            runs = [(xa + 0.2, xb - 0.2)]
            for g0, g1 in gaps:  # a way comes in from the side here: the balustrade stops either side of it
                runs = [r for a, e in runs for r in ((a, min(e, g0)), (max(a, g1), e)) if r[1] - r[0] > 0.3] if any(a < g1 and e > g0 for a, e in runs) else runs
            for a, e in runs:
                B._stone_rail(m, S, a, e, s * (h + 0.42), lambda x: line(x) + 0.28, lod, cols)
    w = min(0.95, h * 0.3)
    for (xa, za), (xb, zb) in zip(pts, pts[1:]):
        if zb - za > 0.05:  # carved cloud slabs up the middle
            B._run(m, P.flat('#a39c8e', name='kitTreadSlab'), [xa + 0.15, xb - 0.1], line, -w, w, -0.2, 0.07 if lod < 2 else 0.12)
            if lod == 0:
                for s in (-1, 1):
                    B._run(m, S.dark, [xa + 0.15, xb - 0.1], line, s * w - 0.09, s * w + 0.09, -0.2, 0.15)
        elif lod < 2 and xb < b['span'] / 2 - 0.5:  # a landing: lanterns either side
            x = (xa + xb) / 2
            for s in (-1, 1):
                _stone_lantern(m, S, x, s * (h - 0.55), za, lod)
                cols.append(((x - 0.3, s * (h - 0.55) - 0.3, za), (x + 0.3, s * (h - 0.55) + 0.3, za + 1.8)))


def _stone_lantern(m, S, x, y, z, lod):
    paper = kit.painted('lanternPaperffcf7a', '#ffcf7a', scale=7, depth=0.05)
    m.box((x - 0.28, y - 0.28, z), (x + 0.28, y + 0.28, z + 0.2), S.dark, skip=('bottom',))
    m.taper((x, y), z + 0.2, z + 1.05, (0.3, 0.3), (0.24, 0.24), S.dressed, skip=('bottom',))
    m.box((x - 0.27, y - 0.27, z + 1.05), (x + 0.27, y + 0.27, z + 1.16), S.dark)
    m.box((x - 0.17, y - 0.17, z + 1.16), (x + 0.17, y + 0.17, z + 1.5), paper, skip=('bottom', 'top'))
    if lod == 0:
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.box((x + sx * 0.18 - 0.04, y + sy * 0.18 - 0.04, z + 1.14), (x + sx * 0.18 + 0.04, y + sy * 0.18 + 0.04, z + 1.52), S.dressed)
    m.taper((x, y), z + 1.5, z + 1.82, (0.78, 0.78), (0.16, 0.16), S.dark)
    if lod == 0:
        P.ball(m, (x, y, z + 1.88), 0.1, S.dressed, n=7, rings=4)


def _chain_bridge(m, b, lod, cols, rnd):
    """Boards on two great chains that sag a little, two more chains for a handrail, posts and ties between them."""
    h, half = b['width'] / 2, b['span'] / 2

    def line(x):
        t = min(1.0, max(0.0, (x + half) / b['span']))
        return (b['yb'] - b['ya']) * (t - 0.5) + b['rise'] * 4 * t * (1 - t)

    _hung(m, line, B._spaced(-half, half, 3.0), h, half, lod, cols)
    board = P.timber(B.BOARDS)
    if lod == 0:
        n = round(b['span'] / 0.36)
        step = b['span'] / n
        for i in range(n):
            x = -half + (i + 0.5) * step
            R = Matrix.Translation((x, rnd.uniform(-0.05, 0.05), line(x) - rnd.uniform(0, 0.02))) @ Matrix.Rotation(-math.atan2(line(x + 0.1) - line(x - 0.1), 0.2), 4, 'Y') @ kit.rot_z(rnd.uniform(-0.8, 0.8))
            m.box((-step / 2 + 0.018, -h + 0.08, -0.09), (step / 2 - 0.018, h - 0.08, 0), board['Y'], M=R)
    else:
        B._run(m, P.planked(B.BOARDS, 0.36), B._spaced(-half, half, 3.0), line, -h + 0.08, h - 0.08, -0.09, 0)


def _hung(m, line, xs, h, half, lod, cols, drop=0.0):
    """What carries a hanging deck: chains under it, cross timbers, lacquered posts, and the handrail's chains."""
    iron, red, dark = P.flat('#3a3633', name='hoopIron'), P.timber(P.RED), P.timber(P.WOOD_DARK)
    far = xs if lod < 2 else xs[::3] + ([xs[-1]] if (len(xs) - 1) % 3 else [])
    for s in (-1, 1):
        y = s * (h - 0.14)
        _chain(m, [(x, s * (h - 0.45), line(x) - 0.3 - drop) for x in far], 0.075, lod, iron)
        _chain(m, [(x, y, line(x) + 1.06) for x in far], 0.05, lod, iron)
        if lod < 2:
            B._run(m, dark['X'], xs, line, *sorted((s * (h - 0.06), s * (h - 0.24))), -0.04, 0.1)
            _chain(m, [(x, y, line(x) + 0.6) for x in xs], 0.032, max(1, lod), iron)
            for x in xs:
                z = line(x)
                m.box((x - 0.075, y - 0.075, z - 0.34 - drop), (x + 0.075, y + 0.075, z + 1.18), red['Z'])
                if lod == 0:
                    m.taper((x, y), z + 1.18, z + 1.28, (0.21, 0.21), (0.09, 0.09), iron)
        for p, q in zip(xs, xs[1:]):
            za, zb = line(p), line(q)
            cols.append(((p, min(y, y + s * 0.12), min(za, zb) - 0.3), (q, max(y, y + s * 0.12), max(za, zb) + 1.1)))
    if lod < 2:
        for x in xs:
            z = line(x) - drop
            m.box((x - 0.1, -h - 0.02, z - 0.25), (x + 0.1, h + 0.02, z - 0.1), dark['Y'])
    if lod == 0:  # a lantern every fifth post, turn about
        for i, x in enumerate(xs[2::5]):
            s = -1 if i % 2 else 1
            m.box((x - 0.04, min(s * (h - 0.14), s * (h - 0.6)), line(x) + 2.02), (x + 0.04, max(s * (h - 0.14), s * (h - 0.6)), line(x) + 2.1), dark['Y'])
            m.box((x - 0.05, s * (h - 0.14) - 0.05, line(x) + 1.1), (x + 0.05, s * (h - 0.14) + 0.05, line(x) + 2.16), dark['Z'])
            P.lantern(m, (x, s * (h - 0.55), line(x) + 2.02), r=0.19, paper='#c2442f')


def _stair_bridge(m, b, lod, cols):
    """A climb too steep to hang slack: timber steps on two long notched beams, slung on chains like the level bridges."""
    h, half = b['width'] / 2, b['span'] / 2
    steps, tread, rise = steps_of(b)
    pts = _sections(steps, tread, rise)
    line, xs = _along(pts), [p[0] for p in pts]
    board, dark = P.timber(B.BOARDS), P.timber(P.WOOD_DARK)
    if lod < 2:
        for x0, x1, y in steps:
            n = max(1, round((x1 - x0) / 0.6)) if lod == 0 else 1
            for i in range(n):
                a, e = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
                m.box((a - (0.05 if i == 0 else -0.01), -h + 0.2, y - 0.08), (e, h - 0.2, y), board['Y'])
            if lod == 0:
                m.box((x0, -h + 0.22, y - rise), (x0 + 0.04, h - 0.22, y - 0.07), dark['Y'])
    else:
        B._run(m, P.planked(B.BOARDS, 0.36), xs, line, -h + 0.2, h - 0.2, -0.2, 0.0)
    for s in (-1, 1):
        B._run(m, dark['X'], xs, line, *sorted((s * (h - 0.2), s * (h - 0.02))), -0.42, 0.12)
    posts = []
    for (xa, _), (xb, _) in zip(pts, pts[1:]):
        posts += B._spaced(xa, xb, 3.2)[:-1]
    _hung(m, line, posts + [half], h, half, lod, cols, drop=0.22)


def span(spec, lod=0):
    import landmarks as L
    S, m, b, cols = L.Stones(), kit.Model(L._name(spec, lod)), spec['line'], []
    if b['kind'] in ('grand', 'cliff'):  # a cliff stair is a grand one made narrow
        _grand(m, S, b, lod, cols)
    elif b['kind'] == 'stair':
        _stair_bridge(m, b, lod, cols)
    else:
        _chain_bridge(m, b, lod, cols, random.Random(spec['seed']))
    return L._out(m, cols if lod == 0 else [], abs(b['yb'] - b['ya']) / 2 + 2.2, form='bridge', eave=round(b['yb'] - b['ya'], 3))
