"""The world's bridges, Cloudrest's and the country roads': stone arches and timber beams, each built to the crossing the Unity layout measured.

The world build (FoothillsBridges.cs) writes bridges.json: every bridge's length, width, the heights of its two
ends and its rise. A bridge here follows that same line, so the deck you see is the deck you walk on. Change a road and
the world report says which bridge no longer fits; run build.py and build the world again.

x runs along the bridge from its first end (-x) to its second, y across it; z 0 is halfway between the two ends.
"""
import json
import math
import os
import random

from mathutils import Matrix, Vector

import kit
import parts as P

PAVING = '#8e877a'
BOARDS = '#7d6145'
HERE = os.path.dirname(os.path.abspath(__file__))

# How each is built. arches/piers: places along x; abut: how long the solid stone at each end is; gaps: openings in
# both balustrades (from, to); quay: (side, x), on that side the balustrade ends there, where a quay leads off (GateLanding.cs); rails: where the balustrades run; body: where the stonework ends (the gatehouse covers the rest).
STYLE = {
    # The avenue's stone bridge, its last stretch inside the East Gate's arch; the wall walk joins it either side.
    'bridge_avenueEW': {'kind': 'stone', 'arches': [-9.7, -1.4, 6.9], 'r': 3.3, 'gaps': [(-1.0, 5.0)], 'rails': (-20.0, 10.2), 'quay': (1, 7.9), 'body': (-20.0, 11.2), 'narrow': 9.7, 'lamps': (-19.4, -1.2, 5.2)},
    'bridge_cityEW1': {'kind': 'stone', 'arches': [-8.6, 0.0, 8.6], 'r': 3.4, 'lamps': (-18.4, 18.4)},
    'bridge_cityEW0': {'kind': 'timber', 'piers': [-9.0, 0.5, 10.0], 'abut': (6.5, 5.5), 'lamps': (-23.4, 23.4)},
    'bridge_cityNS4a': {'kind': 'trestle', 'step': 6.4, 'abut': (7.0, 0.0), 'lamps': (-35.6, 0.0)},
    'bridge_cityNS4b': {'kind': 'trestle', 'step': 6.4, 'abut': (0.0, 9.5), 'lamps': (0.0, 39.6)},
}


# The country's bridges take their shape from the crossing itself: how long it is and how high over the water.
COUNTRY = {'bridge_willowmere': 'stone', 'bridge_soulValley': 'stone', 'bridge_sectRoad': 'stone', 'bridge_hunterRiverside': 'stone', 'bridge_merchantMountain': 'stone',
           'bridge_riversideFarm': 'trestle'}  # the rest are timber on stone piers
PAVILION = ('bridge_hunterRiverside2',)  # a roofed rest in the middle of the long bridge by the riverside town


def style_of(b):
    """A bridge's row from STYLE, or one worked out for a country crossing."""
    if b['name'] in STYLE:
        return STYLE[b['name']]
    half, kind = b['span'] / 2, COUNTRY.get(b['name'], b.get('style', 'timber'))
    lamps = () if b['width'] < 3.5 else (-half + 0.8, half - 0.8)
    under = (b['ya'] + b['yb']) / 2 - b['water']  # how far down the water lies
    if kind == 'stone' and under > 14 and b['span'] > 16:  # over a gorge: one great arch from rim to rim
        r = min(half * 0.84, under * 0.9)
        return {'kind': 'stone', 'r': r, 'arches': [0.0], 'lamps': lamps}
    if kind == 'stone':
        crown = b['rise'] - 0.9 - (b['water'] - (b['ya'] + b['yb']) / 2)  # over the water, at the middle
        r = min(4.4, max(1.7, crown + 0.5), b['span'] * 0.2)
        n = max(1, int((b['span'] * 0.8 + 1.7) / (2 * r + 1.7)))
        return {'kind': 'stone', 'r': r, 'arches': [(k - (n - 1) / 2) * (2 * r + 1.7) for k in range(n)], 'lamps': lamps}
    if kind == 'trestle':
        return {'kind': 'trestle', 'step': 5.6, 'abut': (4.5, 4.5), 'lamps': lamps}
    abut = min(5.0, b['span'] * 0.16)
    n = max(0, round((b['span'] - 2 * abut) / 10.5) - 1) if b['span'] > 15 else 0
    if b['name'] in PAVILION:
        n = 2
        return {'kind': 'timber', 'piers': [-5.0, 5.0] + ([-15.0, 15.0] if half - abut > 19 else []), 'abut': (abut, abut), 'lamps': lamps}
    return {'kind': 'timber', 'piers': [-half + abut + (b['span'] - 2 * abut) * (k + 1) / (n + 1) for k in range(n)], 'abut': (abut, abut), 'lamps': lamps}


def load():
    """The LANDMARKS rows for every measured bridge."""
    path = os.path.join(HERE, 'bridges.json')
    if not os.path.exists(path):
        return []
    with open(path) as f:
        rows = json.load(f)['bridges']
    return [(b['name'], b['span'], b['width'], {'land': 'bridge', 'line': b}) for b in rows]


def _run(m, mat, xs, line, y0, y1, lo, hi, floor=None, smooth=False):
    """A long piece following the deck: from `lo` to `hi` over the line (from `floor`, a fixed height, if given)."""
    v, uv = [], []
    for x in xs:
        z = line(x)
        a, b = (floor if floor is not None else z + lo), z + hi
        v += [(x, y0, a), (x, y1, a), (x, y1, b), (x, y0, b)]
    f = []
    for i in range(len(xs) - 1):
        a, b = 4 * i, 4 * i + 4
        f += [(a + k, a + (k + 1) % 4, b + (k + 1) % 4, b + k) for k in range(4)]
    n = 4 * (len(xs) - 1)
    f += [(0, 1, 2, 3), (n, n + 1, n + 2, n + 3)]
    m.add(v, f, mat, smooth=smooth)


def _spaced(a, b, step):
    n = max(1, round((b - a) / step))
    return [a + (b - a) * i / n for i in range(n + 1)]


def _spans(rails, gaps):
    out, at = [], rails[0]
    for g0, g1 in gaps:
        out.append((at, g0))
        at = g1
    out.append((at, rails[1]))
    return out


def _lamp(m, x, y, z, inward, lod):
    """A lantern on an arm from a rail post, hung over the deck's edge."""
    dark = P.timber(P.WOOD_DARK)
    if lod == 2:
        return
    m.box((x - 0.07, y - 0.07, z), (x + 0.07, y + 0.07, z + 2.75), dark['Z'], skip=('bottom',))
    m.box((x - 0.045, min(y - inward * 0.2, y + inward * 0.75), z + 2.52), (x + 0.045, max(y - inward * 0.2, y + inward * 0.75), z + 2.62), dark['Y'])
    if lod == 0:
        m.strut((x, y, z + 2.15), (x, y + inward * 0.42, z + 2.53), 0.06, 0.06, dark['Z'])
    P.lantern(m, (x, y + inward * 0.6, z + 2.52), r=0.25, paper='#c2442f')


def _stone_rail(m, S, a, b, y, line, lod, cols):
    """A carved stone balustrade: square posts with rounded heads, a solid panel with a raised field, a rail, and a
    drum stone leaning on the last post at either end."""
    posts = _spaced(a, b, 2.1)
    _run(m, S.dressed, posts, line, y - 0.08, y + 0.08, 0.0, 0.6)
    for p, q in zip(posts, posts[1:]):
        zs = [line(p), line(q)]
        cols.append(((p, y - 0.16, min(zs) - 0.3), (q, y + 0.16, max(zs) + 1.0)))
    if lod == 2:
        return
    _run(m, S.dressed, posts, line, y - 0.11, y + 0.11, 0.74, 0.9)
    for i, x in enumerate(posts):
        z = line(x)
        m.box((x - 0.15, y - 0.15, z - 0.05), (x + 0.15, y + 0.15, z + 1.06), S.dressed, skip=('bottom',))
        if lod:
            continue
        m.lathe([(0.09, 1.06), (0.09, 1.1), (0.13, 1.15), (0.145, 1.23), (0.1, 1.33), (0, 1.38)], S.dark, n=8, M=Matrix.Translation((x, y, z)))
        if i + 1 < len(posts):
            q = posts[i + 1]
            for k in (0.35, 0.65):  # the little blocks the rail rests on
                c = x + (q - x) * k
                m.box((c - 0.11, y - 0.07, line(c) + 0.58), (c + 0.11, y + 0.07, line(c) + 0.76), S.dark, skip=('bottom', 'top'))
            for s in (-1, 1):  # the panel's raised field
                lo, hi = sorted((y + s * 0.07, y + s * 0.11))
                _run(m, S.face, [x + 0.34, q - 0.34], line, lo, hi, 0.16, 0.5)
    if lod == 0:
        for x, s in ((posts[0], 1), (posts[-1], -1)):  # drum stones, inside the last bay
            c = x + s * 0.42
            R = Matrix.Translation((c, y, line(c) + 0.36)) @ Matrix.Rotation(math.radians(90), 4, 'X')
            m.lathe([(0, -0.17), (0.26, -0.17), (0.34, -0.12), (0.34, 0.12), (0.26, 0.17), (0, 0.17)], S.dark, n=14, M=R, sharp_rings=True)


def _stone(m, S, spec, b, st, lod, line, deep, cols):
    """Semicircular stone arches on piers with pointed cutwaters, a string course under the deck, stone paving."""
    h, r = b['width'] / 2, st['r']
    half = b['span'] / 2
    x0, x1 = st.get('body', (-half, half))
    n = (14 if lod == 0 else 8 if lod == 1 else 5) + (8 if r > 8 else 0)
    arches = []
    for c in st['arches']:
        crown = min(line(c - r), line(c), line(c + r)) - 0.8
        arches.append((c, crown - r))
    wl = b['water'] - b['zero']
    # The two faces: stone from the riverbed (or the arch) up to the deck, the wet foot darker.
    marks = [x0]
    for c, spring in arches:
        marks += [c - r, c + r]
    marks.append(x1)
    for s in (-1, 1):
        y = s * h
        for i in range(0, len(marks), 2):
            xs = _spaced(marks[i], marks[i + 1], 2.0)
            for mat, lo, hi in ((S.base, lambda x: deep, lambda x: wl + 0.55), (S.face, lambda x: wl + 0.55, line)):
                v = [p for x in xs for p in ((x, y, lo(x)), (x, y, hi(x)))]
                m.add(v, [(2 * k, 2 * k + 2, 2 * k + 3, 2 * k + 1) for k in range(len(xs) - 1)], mat, smooth=False, hint=(0, s, 0))
        for c, spring in arches:
            arc = [(c + r * math.cos(math.pi * (1 - k / n)), spring + r * math.sin(math.pi * k / n)) for k in range(n + 1)]
            v = [p for x, z in arc for p in ((x, y, z), (x, y, line(x)))]
            m.add(v, [(2 * k, 2 * k + 2, 2 * k + 3, 2 * k + 1) for k in range(n)], S.face, smooth=False, hint=(0, s, 0))
            if lod:
                continue
            for k in range(n):  # the ring of cut stones round each mouth
                (xa, za), (xb, zb) = arc[k], arc[k + 1]
                ln, ang = math.hypot(xb - xa, zb - za), math.atan2(zb - za, xb - xa)
                R = Matrix.Translation(((xa + xb) / 2, y, (za + zb) / 2)) @ Matrix.Rotation(-ang, 4, 'Y')
                m.box((-ln / 2 - 0.02, -0.1, 0), (ln / 2 + 0.02, 0.1, 0.52), S.dressed if k % 2 else S.dark, M=R)
            if c == arches[len(arches) // 2][0]:  # the middle arch's keystone stands out, as the old bridges' do
                m.box((c - 0.3, min(y, y + s * 0.26), spring + r - 0.12), (c + 0.3, max(y, y + s * 0.26), spring + r + 0.68), S.dark)
    for c, spring in arches:
        arc = [(c + r * math.cos(math.pi * (1 - k / n)), spring + r * math.sin(math.pi * k / n)) for k in range(n + 1)]
        v = [p for x, z in arc for p in ((x, -h, z), (x, h, z))]
        m.add(v, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(n)], S.face, smooth=True, hint=lambda q, c=c, z=spring: Vector((c - q.x, 0, z - q.z - 0.01)))
        for s in (-1, 1):
            x = c + s * r
            m.add([(x, -h, deep), (x, h, deep), (x, h, spring), (x, -h, spring)], [(0, 1, 2, 3)], S.base, smooth=False, hint=(-s, 0, 0))
    for s, x in ((-1, x0), (1, x1)):
        m.add([(x, -h, deep), (x, h, deep), (x, h, line(x)), (x, -h, line(x))], [(0, 1, 2, 3)], S.face, smooth=False, hint=(s, 0, 0))
    # Piers: pointed into the stream at both faces, capped with a sloping stone.
    for (c0, z0), (c1, z1) in zip(arches, arches[1:]):
        a, e = c0 + r, c1 - r
        top, mid, nose = min(z0, z1) + 0.5, (a + e) / 2, 1.25
        cols.append(((a, -h, deep), (e, h, top)))
        for s in (-1, 1):
            y = s * h
            v = [(a - 0.06, y, deep), (e + 0.06, y, deep), (mid, y + s * nose, deep), (a - 0.06, y, top), (e + 0.06, y, top), (mid, y + s * nose, top)]
            m.add(v, [(0, 2, 5, 3), (2, 1, 4, 5)], S.base, smooth=False, hint=lambda q, mid=mid, s=s: Vector((q.x - mid, s * 0.5, 0)))
            k = [(a - 0.12, y, top), (e + 0.12, y, top), (mid, y + s * (nose + 0.12), top), (mid, y, top + 0.75)]
            m.add(k, [(0, 2, 3), (2, 1, 3)], S.dressed, smooth=False, hint=lambda q, mid=mid, s=s: Vector((q.x - mid, s, 1)))
    for s, a, e in ((-1, x0, arches[0][0] - r), (1, arches[-1][0] + r, x1)):
        cols.append(((a, -h, deep), (e, h, min(line(a), line(e)) - 0.7)))
    # The deck: a string course that throws a shadow, kerb stones, and the avenues' paving between.
    xs = _spaced(x0, x1, 2.0)
    for s in (-1, 1):
        lo, hi = sorted((s * (h - 0.42), s * (h + 0.16)))
        _run(m, S.dressed, xs, line, lo, hi, -0.34, 0.02 if lod == 0 else 0.0)
    paving, w = P.stone(1.0, 0.5, hexcol=PAVING), h - 0.42  # the avenues' own paving (build.py material_target)
    v = [p for x in xs for p in ((x, -w, line(x)), (x, w, line(x)))]
    m.add(v, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(xs) - 1)], paving, smooth=True, hint=(0, 0, 1))
    if x1 < half:  # on through the gate's arch, narrower, with nothing but its paving
        w, zs = st['narrow'] / 2, _spaced(x1 - 0.2, half, 2.0)
        _run(m, paving, zs, line, -w, w, -0.5, 0.0)
    rails = st.get('rails', (-half, half))
    for s in (-1, 1):
        side, upto = st.get('quay', (0, 0))
        for a, e in _spans((rails[0], upto) if side == s else rails, st.get('gaps', [])):
            _stone_rail(m, S, a, e, s * (h - 0.2), line, lod, cols)


def _timber_rail(m, wood, a, e, y, line, lod, cols):
    """A lacquered rail: capped posts, three rails, short uprights between them."""
    posts = _spaced(a, e, 2.4)
    for p, q in zip(posts, posts[1:]):
        zs = [line(p), line(q)]
        cols.append(((p, y - 0.12, min(zs) - 0.2), (q, y + 0.12, max(zs) + 1.0)))
    _run(m, wood['X'], posts, line, y - 0.055, y + 0.055, 0.9, 1.0)
    _run(m, wood['X'], posts, line, y - 0.035, y + 0.035, 0.52, 0.59)
    if lod == 2:
        return
    _run(m, wood['X'], posts, line, y - 0.035, y + 0.035, 0.16, 0.23)
    for i, x in enumerate(posts):
        z = line(x)
        m.box((x - 0.085, y - 0.085, z - 0.45), (x + 0.085, y + 0.085, z + 1.12), wood['Z'])
        if lod:
            continue
        m.taper((x, y), z + 1.12, z + 1.24, (0.25, 0.25), (0.1, 0.1), P.flat(P.STONE_DARK))
        if i + 1 < len(posts):
            q = posts[i + 1]
            for k in range(1, 6):
                c = x + (q - x) * k / 6
                if k % 2:
                    m.box((c - 0.022, y - 0.022, line(c) + 0.2), (c + 0.022, y + 0.022, line(c) + 0.54), wood['Z'], skip=('bottom', 'top'))
                else:
                    m.box((c - 0.03, y - 0.03, line(c) + 0.57), (c + 0.03, y + 0.03, line(c) + 0.92), wood['Z'], skip=('bottom', 'top'))


def _timber(m, S, spec, b, st, lod, line, deep, cols):
    """A deck of boards on long beams: on stone piers with stepped corbel timbers ('timber'), or on braced post trestles
    standing on low stone feet ('trestle', the long walk under the wall)."""
    h, half, rnd = b['width'] / 2, b['span'] / 2, random.Random(spec['seed'])
    dark, board, rail = P.timber(P.WOOD_DARK), P.timber(BOARDS), P.timber(P.RED if st['kind'] == 'timber' else P.WOOD_DARK)
    wl = b['water'] - b['zero']
    BOARD, BEAM = 0.09, 0.36
    xs = _spaced(-half, half, 3.0)
    # Boards, each a little out of true; one sheet from farther off.
    if lod == 0:
        n = round(b['span'] / 0.34)
        step = b['span'] / n
        for i in range(n):
            x = -half + (i + 0.5) * step
            pitch = math.atan2(line(x + 0.1) - line(x - 0.1), 0.2)
            R = Matrix.Translation((x, rnd.uniform(-0.04, 0.04), line(x) - rnd.uniform(0.0, 0.018))) @ Matrix.Rotation(-pitch, 4, 'Y') @ kit.rot_z(rnd.uniform(-0.25, 0.25))
            m.box((-step / 2 + 0.014, -h + 0.02, -BOARD), (step / 2 - 0.014, h - 0.02, 0), board['Y'], M=R)
    else:
        _run(m, P.planked(BOARDS, 0.34), xs, line, -h + 0.02, h - 0.02, -BOARD, 0)
    # Long beams under them, and a kerb timber along each edge.
    beams = (-h + 0.35, 0.0, h - 0.35) if lod < 2 else (-h + 0.35, h - 0.35)
    for y in beams:
        _run(m, dark['X'], xs, line, y - 0.15, y + 0.15, -BOARD - BEAM, -BOARD + (0.0 if lod else -0.012))
    for s in (-1, 1):
        lo, hi = sorted((s * (h - 0.28), s * (h - 0.06)))
        _run(m, dark['X'], xs, line, lo, hi, -0.02, 0.12)
        _timber_rail(m, rail, -half + 0.12, half - 0.12, s * (h - 0.17), line, lod, cols)
    under = -BOARD - BEAM
    # The stone at each bank.
    for s, long in ((-1, st['abut'][0]), (1, st['abut'][1])):
        if long <= 0:
            continue
        a, e = sorted((s * half, s * (half - long)))
        ax = _spaced(a, e, 2.0)
        _run(m, S.face, ax, line, -h - 0.35, h + 0.35, 0, -BOARD - 0.16, floor=deep)
        if lod < 2:
            _run(m, S.dressed, [a - 0.02, e + 0.02] if s < 0 else [a - 0.02, e + 0.02], line, -h - 0.45, h + 0.45, -BOARD - 0.42, -BOARD - 0.14)
        cols.append(((a, -h - 0.35, deep), (e, h + 0.35, min(line(a), line(e)) - 0.6)))

    def pier(x, long, top, batter):
        """A stone pier, pointed both ways across the stream."""
        w = long / 2
        for z0, z1, g0, g1, mat in ((deep, wl + 0.45, batter, batter * 0.4, S.base), (wl + 0.45, top, batter * 0.4, 0.0, S.face)):
            if z1 <= z0:
                continue
            def ring(g, z):
                return [(x - w - g, -h, z), (x, -h - 0.95 - g, z), (x + w + g, -h, z), (x + w + g, h, z), (x, h + 0.95 + g, z), (x - w - g, h, z)]
            v = ring(g0, z0) + ring(g1, z1)
            m.add(v, [(k, (k + 1) % 6, 6 + (k + 1) % 6, 6 + k) for k in range(6)] + [tuple(range(6, 12))], mat, smooth=False)
        if lod < 2:
            o = 0.12
            v = [(x - w - o, -h, 0), (x, -h - 0.95 - o, 0), (x + w + o, -h, 0), (x + w + o, h, 0), (x, h + 0.95 + o, 0), (x - w - o, h, 0)]
            v = [(p[0], p[1], top - 0.04) for p in v] + [(p[0], p[1], top + 0.2) for p in v]
            m.add(v, [(k, (k + 1) % 6, 6 + (k + 1) % 6, 6 + k) for k in range(6)] + [tuple(range(6, 12)), tuple(range(6))], S.dressed, smooth=False)
        cols.append(((x - w, -h, deep), (x + w, h, top + 0.2)))

    if st['kind'] == 'timber':
        for x in st['piers']:
            lay, tall = 3, 0.34
            top = line(x) + under - lay * tall - 0.2
            pier(x, 1.9, top, 0.5)
            for k in range(lay):  # corbel timbers, each course reaching farther than the one below
                reach = 1.25 + 0.95 * k
                z0 = under - (lay - k) * tall
                for y in ((-h + 0.35, -h * 0.33, h * 0.33, h - 0.35) if lod == 0 else (-h + 0.35, h - 0.35)):
                    _run(m, dark['X'], [x - reach, x, x + reach], line, y - 0.14, y + 0.14, z0 + 0.1, z0 + tall)
                if lod < 2:
                    for e in (-reach + 0.28, reach - 0.28):
                        z = line(x + e) + z0
                        m.box((x + e - 0.12, -h + 0.05, z + 0.0), (x + e + 0.12, h - 0.05, z + 0.12), dark['Y'])
    else:
        a, e = -half + (st['abut'][0] or 1.0), half - (st['abut'][1] or 1.0)
        spots = _spaced(a, e, st['step'])
        if st['abut'][0] > 0:
            spots = spots[1:]
        if st['abut'][1] > 0:
            spots = spots[:-1]
        for x in spots:
            foot = wl + 0.7
            pier(x, 1.1, foot, 0.35)
            cap = line(x) + under
            m.box((x - 0.2, -h - 0.12, cap - 0.36), (x + 0.2, h + 0.12, cap + 0.02), dark['Y'])
            legs = (-h + 0.45, 0.0, h - 0.45)
            for y in legs:
                if lod == 0:
                    m.lathe([(0.19, foot + 0.15), (0.17, cap - 0.3)], dark['Z'], n=9, M=Matrix.Translation((x, y, 0)))
                elif lod == 1 or y:
                    m.box((x - 0.17, y - 0.17, foot), (x + 0.17, y + 0.17, cap - 0.3), dark['Z'], skip=('bottom', 'top'))
            if lod < 2:  # braces across, and short struts along under the beams
                if cap - foot > 1.6:
                    for s in (-1, 1):
                        m.strut((x + s * 0.2, s * legs[0], foot + 0.45), (x + s * 0.2, s * legs[2], cap - 0.55), 0.16, 0.12, dark['Z'])
                for y in (legs[0], legs[2]):
                    for s in (-1, 1):
                        m.strut((x + s * 0.1, y, cap - 1.25), (x + s * 1.35, y, line(x + s * 1.35) + under + 0.02), 0.16, 0.16, dark['Z'])


def _rest(m, L, S, b, line, lod, cols):
    """A roofed rest over the middle of a long bridge: lacquered posts, a tiled hip roof, a bench along either rail."""
    look, a, h, z = L._look(), 5.4, b['width'] / 2 - 0.17, line(0) - 0.12
    top = z + 3.5
    xs, ys = L._posts(m, look, S, (0, 0), (a, h), 3, 1, z, top, 0.14, lod, feet=False)
    L._eaves(m, look, xs, ys, top - 0.1, lod, n=2, reach=0.5)
    L._hip(m, look, (0, 0), (a, h), top, 0.95, 1.9, lod, lift=0.4, horn=1.1, pearl=True)
    for x in xs:
        for y in ys:
            cols.append(((x - 0.15, y - 0.15, z), (x + 0.15, y + 0.15, top)))
    if lod == 0:
        wood = P.timber(P.WOOD)
        for s in (-1, 1):
            m.box((-a + 0.2, *sorted((s * (h - 0.5), s * (h - 0.12)))[:1], z + 0.5), (a - 0.2, sorted((s * (h - 0.5), s * (h - 0.12)))[1], z + 0.58), wood['X'])
            for x in xs:
                m.box((x - 0.05, min(s * (h - 0.46), s * (h - 0.16)), z), (x + 0.05, max(s * (h - 0.46), s * (h - 0.16)), z + 0.5), wood['Z'])
        for x in (-a, a):
            P.lantern(m, (x, 0, top - 0.35), r=0.25, paper='#c2442f')


def bridge(spec, lod=0):
    import landmarks as L
    S, m = L.Stones(), kit.Model(L._name(spec, lod))
    b, st = dict(spec['line']), style_of(spec['line'])
    b['zero'] = (b['ya'] + b['yb']) / 2
    half, cols = b['span'] / 2, []

    def line(x):
        t = min(1.0, max(0.0, (x + half) / b['span']))
        return (b['yb'] - b['ya']) * (t - 0.5) + b['rise'] * 4 * t * (1 - t)

    deep = b['bed'] - b['zero'] - 1.0
    (_stone if st['kind'] == 'stone' else _timber)(m, S, spec, b, st, lod, line, deep, cols)
    for x in st.get('lamps', ()):
        if x == 0.0:
            continue
        for s in (-1, 1):
            _lamp(m, x, s * (b['width'] / 2 - (0.2 if st['kind'] == 'stone' else 0.17)), line(x) + (0.9 if st['kind'] == 'stone' else 0.95), -s, lod)
    if spec['name'] in PAVILION:
        _rest(m, L, S, b, line, lod, cols)
    return L._out(m, cols, b['rise'] + 1.2, form='bridge', eave=round(b['yb'] - b['ya'], 3))
