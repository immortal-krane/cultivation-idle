"""What the new places of Blackwind Marsh, the Ghostlight Fens and the Myriad Venom Jungle need (shared/world/places.json, group 2): lotus
of nine shades, a drowned house with a dry attic, the Blood Moon novices' quarters and their pool, a poison eater's raft, stakes and
reeds to run on, a rope ferry, the halls of a sect that sank, two long kilns, a barrow that floats, a broken spear shaft 180 m long,
webs to walk, and houses, bridges and a basket up in the trees.

A set of its own (--set wildmire). Its ropework is wildnorth.py's: where a socket is called `wheel` or `drum`, `ropeWheel` or
`ropeDrum` goes there. What moves is a model of its own, made round the point it turns on, hangs from or floats at. A house here has its
room inside it, with what is in the room, and a real doorway.

All ((spec, lod) to (model, sockets with 'cols')), front to -Y. Heights are from the water where a thing stands in water.
"""
import math
import random

from mathutils import Matrix, Vector

import country as C
import fens
import gathering as G
import kit
import kits
import landmarks as L
import memorial
import mire
import parts as P
import wildnorth as W
import wildwood

UP, TAU = W.UP, math.tau
OLD, DARK, WOOD, PALE = W.OLD, W.DARK, W.WOOD, W.PALE
THATCH, REED, SILK = '#8d7a4a', '#7f8a4a', '#e6e8e2'
_pt, rope, lash, coil, boards, log, post, rail = W._pt, W.rope, W.lash, W.coil, W.boards, W.log, W.post, W.rail
_begin = W._begin


# -- rooms --------------------------------------------------------------------------------------------------------------------------

def _room(m, cols, lo, hi, z0, z1, wall, wood, lod, holes=(), t=0.14, r=0.1):
    """Four walls one can stand between, posts at the corners and a plate round the top. holes: (side, middle, width, foot, head), the last two
    from the floor; a foot of 0 is a doorway."""
    (x0, y0), (x1, y1) = lo, hi
    if lod == 2:
        m.box((x0, y0, z0), (x1, y1, z1), wall, skip=('bottom', 'top'))
        cols.append(((x0, y0, z0), (x1, y1, z1)))
        return
    for side in 'FBLR':
        flat = side in 'FB'
        a, b = (x0, x1) if flat else (y0 + t, y1 - t)
        c = {'F': y0, 'B': y1 - t, 'L': x0, 'R': x1 - t}[side]

        def put(p, q, za, zb, mat, out=0.0, solid=True, a_=flat, c_=c):
            if q - p < 0.02 or zb - za < 0.02:
                return
            box = ((p, c_ - out, za), (q, c_ + t + out, zb)) if a_ else ((c_ - out, p, za), (c_ + t + out, q, zb))
            m.box(*box, mat)
            if solid:
                cols.append(box)
        at = a
        for _, mid, w, foot, head in sorted(h for h in holes if h[0] == side):
            put(at, mid - w / 2, z0, z1, wall)
            put(mid - w / 2, mid + w / 2, z0, z0 + foot, wall)
            put(mid - w / 2, mid + w / 2, z0 + head, z1, wall)
            for s in (-1, 1):
                e = mid + s * (w / 2 + 0.03)
                put(e - 0.05, e + 0.05, z0 + foot, z0 + head, wood['Z'], 0.04, False)
            put(mid - w / 2 - 0.16, mid + w / 2 + 0.16, z0 + head - 0.02, z0 + head + 0.1, wood['X' if flat else 'Y'], 0.05, False)
            if foot and lod == 0:
                put(mid - w / 2 - 0.12, mid + w / 2 + 0.12, z0 + foot - 0.08, z0 + foot + 0.01, wood['X' if flat else 'Y'], 0.06, False)
                for k in range(1, 4):
                    e = mid - w / 2 + w * k / 4
                    put(e - 0.018, e + 0.018, z0 + foot, z0 + head, wood['Z'], -0.05, False)
            at = mid + w / 2
        put(at, b, z0, z1, wall)
    for x in (x0 + 0.03, x1 - 0.03):
        for y in (y0 + 0.03, y1 - 0.03):
            m.box((x - r, y - r, z0 - 0.02), (x + r, y + r, z1), wood['Z'], skip=('bottom', 'top'))
    for y in (y0 + t / 2, y1 - t / 2):
        m.box((x0 - 0.18, y - t / 2 - 0.03, z1 - 0.05), (x1 + 0.18, y + t / 2 + 0.03, z1 + 0.13), wood['X'])
    for x in (x0 + t / 2, x1 - t / 2):
        m.box((x - t / 2 - 0.02, y0 - 0.18, z1 - 0.07), (x + t / 2 + 0.02, y1 + 0.18, z1 + 0.11), wood['Y'])


def _thatch(m, at, half, z, lod, slope=0.8, reach=0.7, colour=THATCH, turn=0, round_=False):
    """A hipped roof of reed on walls `half` out from `at`, their top at z. Returns the height of its ridge."""
    a, b = half
    mats = P.plain_mats(colour, under='#4f4432', name='wildReed' + colour.lstrip('#'), depth=0.3)
    top = z + 0.1 + b * slope
    P.roof(m, (a + reach, b + reach), (max(0.12, a - b * 0.75), 0.0), z + 0.1 - reach * slope, top, mats, at=at, turn=turn, lift=0, curve=1.0, cover='courses', courses=(5, 3, 1)[lod], step=(0.09, 0.09, 0)[lod], thick=0.16, ridge_r=0.13, horns=False)
    return top


def _table(m, cols, lo, hi, z, high, top, legs, lod):
    (x0, y0), (x1, y1) = lo, hi
    m.box((x0, y0, z + high - 0.06), (x1, y1, z + high), top)
    if lod == 0:
        for x in (x0 + 0.08, x1 - 0.08):
            for y in (y0 + 0.07, y1 - 0.07):
                m.box((x - 0.04, y - 0.04, z), (x + 0.04, y + 0.04, z + high - 0.06), legs['Z'], skip=('bottom', 'top'))
    if high > 0.55:
        cols.append(((x0, y0, z), (x1, y1, z + high)))


def _bowl(m, at, r, mat, n=8):
    m.lathe([(0, 0), (r * 0.5, 0), (r, r * 0.6), (r * 0.9, r * 0.62), (r * 0.45, r * 0.12), (0, r * 0.12)], mat, n=n, smooth=False, M=Matrix.Translation(at))


def _bed(m, lo, hi, z, cloth, lod):
    """A bedroll laid along X, a pillow at the end toward `hi`'s x."""
    (x0, y0), (x1, y1) = lo, hi
    m.box((x0, y0, z), (x1, y1, z + 0.07), cloth, skip=('bottom',))
    if lod == 0:
        s = 1 if x1 > x0 else -1
        m.box((x1 - s * 0.32, y0 + 0.08, z + 0.07), (x1 - s * 0.08, y1 - 0.08, z + 0.16), P.flat('#b9ad92', name='wildLinen'), skip=('bottom',))


# -- Nine Shade Lotus Water ------------------------------------------------------------------------------------------------------------

SHADES = ('#eef0ea', '#eadfb4', '#dcb84a', '#e39ab0', '#b8402f', '#8a5aa8', '#4f7fb4', '#6fae7a', '#2f2a38')  # white, cream, gold, rose, red, violet, blue, green, black


def _pad(m, rnd, x, y, r, z, mat, under):
    n, a0 = 11, rnd.uniform(0, TAU)
    v = [(x, y, z)] + [(x + r * rnd.uniform(0.95, 1.04) * math.cos(a0 + 0.2 + 5.88 * i / n), y + r * math.sin(a0 + 0.2 + 5.88 * i / n), z + 0.03 + 0.025 * math.sin(3 * i)) for i in range(n + 1)]
    f = [(0, i, i + 1) for i in range(1, n + 1)]
    m.add(v, f, mat, smooth=False, hint=(0, 0, 1))
    m.add([(a, b, c - 0.012) for a, b, c in v], f, under, smooth=False, hint=(0, 0, -1))


def shade_lotus(spec, lod=0):
    """Lotus of one of the nine shades: a raft of pads and three flowers held over the water, each at its own hour of opening. `shade` 1 to 9 is
    white, cream, gold, rose, red, violet, blue, green and black. Which one is safe is the light's business, not the model's. `shade` 0: pads alone."""
    _, m, rnd, cols = _begin(spec, lod)
    k = spec['shade']
    leaf, under, stem = P.flat('#4f7446', name='wildPad', scale=5, depth=0.16), P.flat('#6f6a4a', name='wildPadUnder'), G.dot('#5d6b3a')
    for j in range((13, 7, 4)[lod] if k else (16, 8, 4)[lod]):
        a, q = j * 2.4, 0.42 * math.sqrt(j + 0.4)
        _pad(m, rnd, q * math.cos(a), q * math.sin(a), rnd.uniform(0.27, 0.44) * (1.35 if lod else 1), 0.02 + 0.012 * (j % 4), leaf, under)
    if not k:
        return L._out(m, cols, 0.1)
    main = SHADES[k - 1]
    petal, tip, heart = P.flat(main, name='wildShade%d' % k), P.flat(P.shade(main, 0.72 if k != 9 else 1.9), name='wildShadeTip%d' % k), P.flat('#d9b84a', name='wildShadeHeart')
    for i, (x, y, h, open_) in enumerate(((0.1, -0.15, 0.62, 1.0), (-0.72, 0.4, 0.45, 0.62), (0.75, 0.55, 0.34, 0.12))):
        if lod == 2 and i:
            break
        c = Vector((x, y, h))
        m.tube([((x * 0.8, y * 0.9, -0.5), 0.02), ((x * 0.95, y, h * 0.5), 0.017), (tuple(c), 0.015)], stem, n=(5, 3, 3)[lod], side_ref=(1, 0, 0))
        if open_ > 0.3:
            for layer in range((3, 2, 1)[lod]):
                for j in range(8 - layer):
                    a = TAU * (j + 0.5 * layer) / (8 - layer)
                    G.leaf(m, tuple(c + UP * (0.012 * layer)), G.turn(a), (0.3 - 0.045 * layer) * (0.75 + 0.25 * open_), 0.17 - 0.02 * layer, petal if layer < 2 else tip, droop=0.32 * open_ - 0.1 * layer, rise=0.55 + (1 - open_) * 1.1 + 0.42 * layer, cup=0.42, parts=(3, 2, 2)[lod])
            if lod < 2:
                m.lathe([(0.03, 0.01), (0.062, 0.08), (0.055, 0.1), (0, 0.1)], heart, n=8, smooth=False, M=Matrix.Translation(c))
        else:  # still shut
            m.lathe([(0, 0), (0.05, 0.03), (0.062, 0.1), (0.035, 0.19), (0, 0.24)], petal, n=7, M=Matrix.Translation(c))
            m.lathe([(0.036, 0.187), (0.02, 0.215), (0, 0.242)], tip, n=7, M=Matrix.Translation(c + UP * 0.002) @ Matrix.Diagonal((1.05, 1.05, 1.01, 1)))
    return L._out(m, cols, 0.9, points=[_pt('pick', (0.1, -0.15, 0.65))])


def marsh_punt(spec, lod=0):
    """A marsh punt, 5 m of flat bottom and square ends with a pole laid in it. It floats at height 0. `rotten`: hers, with a hand of water in it, a cushion on
    the thwart, a white line painted round the inside, and grey boards that have started to part. While the water is under the line it is a boat."""
    _, m, rnd, cols = _begin(spec, lod)
    bad = spec.get('rotten')
    wood, dark = P.timber('#5d5346' if bad else WOOD), P.timber('#4d4438' if bad else OLD)
    prof = [(-2.6, 0.34), (-1.75, -0.12), (1.75, -0.12), (2.6, 0.32)]
    half, top = 0.62, 0.36
    T = (Matrix.Translation((0, 0, -0.07)) @ Matrix.Rotation(math.radians(-1.6), 4, 'X') @ Matrix.Rotation(math.radians(2.4), 4, 'Y')) if bad else Matrix()
    for (ya, za), (yb, zb) in zip(prof, prof[1:]):  # her bottom
        n = 5 if lod == 0 else 1
        for i in range(n):
            a, b = -half + 0.032 + 2 * (half - 0.032) * i / n + 0.004, -half + 0.032 + 2 * (half - 0.032) * (i + 1) / n - 0.004
            v = [(a, ya, za + 0.004), (b, ya, za + 0.004), (b, yb, zb + 0.004), (a, yb, zb + 0.004)]
            m.add(v + [(x, y, z + 0.045) for x, y, z in v], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], wood['Y'], smooth=False, M=T)
    for s in (-1, 1):
        x = s * half
        rim = [(y, max(z + 0.03, top)) for y, z in prof]
        v = [(x + e, y, z) for e in (-0.03, 0.03) for y, z in prof] + [(x + e * 1.15 + s * 0.07, y, z) for e in (-0.03, 0.03) for y, z in rim]
        f = []
        for j in range(3):
            f += [(j, j + 1, 8 + j + 1, 8 + j), (4 + j, 5 + j, 13 + j, 12 + j), (8 + j, 9 + j, 13 + j, 12 + j), (j, j + 1, 5 + j, 4 + j)]
        m.add(v, f + [(0, 4, 12, 8), (3, 7, 15, 11)], dark['Y'], smooth=False, M=T)
        if bad and lod < 2:  # the line she painted
            xi = x - s * 0.03 + s * 0.07 * 0.62
            m.add([(xi - s * 0.012 + s * d, y, z) for y in (-1.95, 1.95) for d, z in ((0.0, 0.155), (0.007, 0.19))], [(0, 1, 3, 2)], G.dot('#e6e2d4'), smooth=False, M=T, hint=(-s, 0, 0))
    for y in (-2.45, 2.45) + (() if lod == 2 else (-0.9, 0.9)):
        end = abs(y) > 2
        m.box((-0.72, y - (0.16 if end else 0.11), top - (0.02 if end else 0.14)), (0.72, y + (0.16 if end else 0.11), top + (0.045 if end else -0.08)), dark['X'], M=T)
    if bad:
        m.box((-0.61, -1.98, 0.02), (0.61, 1.98, 0.07), P.flat('#4f5a4a', name='wildBilge'), skip=('bottom',))
    if lod < 2:
        if bad:
            m.box((-0.22, -1.1, top - 0.08), (0.24, -0.7, top + 0.02), P.flat('#7a3b34', name='wildCushion'), M=T, skip=('bottom',))
            m.box((-0.18, -1.06, top + 0.02), (0.2, -0.74, top + 0.045), P.flat('#7a3b34', name='wildCushion'), M=T, skip=('bottom',))
            P.ball(m, (-0.7, 1.6, 0.3), 0.2, P.flat(mire.MOSS, name='mireMoss'), n=7, rings=4, squash=(0.35, 1.7, 0.6), M=T)
            P.ball(m, (0.68, -1.9, 0.28), 0.16, P.flat(mire.MOSS, name='mireMoss'), n=7, rings=4, squash=(0.4, 1.9, 0.6), M=T)
            _bowl(m, tuple(T @ Vector((0.3, 0.9, 0.285))), 0.1, P.flat('#a87a3c', name='wildGourd'))  # to bale with
        else:
            P.basket(m, (-0.22, 1.7, -0.07), 0.25, 0.3)
            coil(m, (0.0, -1.75, -0.07), 0.17, 3, lod, 0.02)
        P.pole(m, (0.36, -2.75, 0.43), (0.44, 2.95, 0.44), 0.024, P.timber(PALE)['Y'], n=6)
    cols += [((-half, -1.9, -0.15), (half, 1.9, 0.07 if bad else -0.05)), ((-0.72, -2.6, 0), (0.72, -1.9, 0.4)), ((-0.72, 1.9, 0), (0.72, 2.6, 0.38)), ((-0.74, -1.9, -0.1), (-0.58, 1.9, top)), ((0.58, -1.9, -0.1), (0.74, 1.9, top))]
    return L._out(m, cols, 0.5, points=[_pt('ride', (0, 1.25, -0.06), 0), _pt('seat', (0, -0.9, 0.28), 0)])


# -- Three Chimneys --------------------------------------------------------------------------------------------------------------------

def drowned_attic(spec, lod=0):
    """The house at Three Chimneys that drowned as far as its beams. Below, the water stands in the room and the door hangs open on it; above, under the
    thatch, one floor is dry: straw, a stove made of a pot, a candle, a boy's book. The way up is the hatch in the back gable (+Y), at 2.7 m, that a
    plank reaches (`marshPlank`)."""
    _, m, rnd, cols = _begin(spec, lod)
    old, dark, mud = P.timber(OLD), P.timber(DARK), P.flat('#9a8a6e', name='wildDaub', bands=True)
    x, y, low, up = 3.4, 4.2, -1.9, 2.5
    holes = [('F', 0.6, 1.1, 0, 3.1), ('L', -1.6, 0.9, 1.9, 3.0), ('R', 1.4, 1.0, 1.9, 3.1), ('R', -2.0, 1.5, 1.2, 3.4)]
    _room(m, cols, (-x, -y), (x, y), low, up - 0.25, mud, dark, lod, holes, t=0.2, r=0.14)
    slime = P.flat(mire.SLIME, name='mireSlime')
    if lod < 2:
        for s in (-1,):  # where the water has stood: the other side has its windows there
            m.add([(s * (x + 0.012), a, z) for a, z in ((-y + 0.2, -0.6), (y - 0.2, -0.6), (y - 0.2, 0.2), (1.9, 0.32), (0.4, 0.14), (-1.0, 0.3), (-2.9, 0.18), (-y + 0.2, 0.34))], [tuple(range(8))], slime, smooth=False, hint=(s, 0, 0))
        T = Matrix.Translation((0.05, -y + 0.05, 0)) @ kit.rot_z(-112) @ Matrix.Rotation(0.1, 4, 'Y')
        m.box((0.0, -0.05, low + 0.1), (1.05, 0.0, low + 2.95), old['Z'], M=T)
        for k in range(5):  # beams under the attic, one of them down
            yy = -3.3 + 1.65 * k
            m.box((-x - 0.3, yy - 0.1, up - 0.28), (x + 0.3, yy + 0.1, up - 0.075), dark['X'])
        m.strut((-2.6, -2.4, -1.8), (-0.6, -1.2, 1.9), 0.16, 0.16, dark['Z'])
    boards(m, rnd, (-x - 0.1, -y + 0.05), (x + 0.1, y - 0.05), up, old, lod, 'Y', w=0.3)
    cols.append(((-x - 0.1, -y, up - 0.25), (x + 0.1, y, up)))
    # the roof stands on the attic floor: two steep slopes of reed on poles, the gables boarded, the ridge broken once
    top, out = up + 3.1, x + 0.75
    mats = P.plain_mats('#776a48', under='#4f4432', name='wildReedOld', depth=0.32)
    P.roof(m, (y + 0.55, out), (y + 0.55, 0.0), up - 0.55, top, mats, sides='FB', turn=90, lift=0, curve=1.0, cover='courses', courses=(6, 4, 1)[lod], step=(0.1, 0.1, 0)[lod], thick=0.18, ridge_r=0.14, horns=False)
    slope = (top - up + 0.55) / out
    for s in (-1, 1):
        at = s * (y - 0.12)

        def under(px):
            return top - 0.26 - abs(px) * slope
        w = 0.55
        head = up + 1.45 if s > 0 else up
        planks = 14 if lod == 0 else 6
        reach = (top - 0.26 - up) / slope
        for k in range(planks):
            a, b = -reach + 2 * reach * k / planks, -reach + 2 * reach * (k + 1) / planks
            mid = (a + b) / 2
            foot = up - 0.02
            if s > 0 and abs(mid) < w:
                foot = head
            if s < 0 and k == 4 and lod == 0:
                continue  # a board is gone from the front: this is where the light shows
            m.add([(a + 0.006, at + e, foot) for e in (-0.03, 0.03)] + [(b - 0.006, at + e, foot) for e in (-0.03, 0.03)] + [(a + 0.006, at + e, max(foot + 0.01, under(a))) for e in (-0.03, 0.03)] + [(b - 0.006, at + e, max(foot + 0.01, under(b))) for e in (-0.03, 0.03)],
                  [(0, 1, 3, 2), (4, 5, 7, 6), (0, 2, 6, 4), (1, 3, 7, 5), (0, 1, 5, 4), (2, 3, 7, 6)], old['Z'], smooth=False)
        if s < 0:
            cols.append(((-reach, at - 0.05, up), (reach, at + 0.05, up + 1.8)))
        else:
            cols += [((-reach, at - 0.05, up), (-w, at + 0.05, up + 1.8)), ((w, at - 0.05, up), (reach, at + 0.05, up + 1.8))]
    for s in (-1, 1):
        cols.append(((min(s * 2.2, s * (x + 0.4)), -y, up), (max(s * 2.2, s * (x + 0.4)), y, up + 1.6)))
    m.box((-0.75, y - 0.1, up - 0.16), (0.75, y + 0.55, up - 0.02), dark['X'])  # the sill the plank is laid on
    cols.append(((-0.75, y - 0.1, up - 0.16), (0.75, y + 0.55, up - 0.02)))
    if lod == 0:
        straw, clay = P.flat('#b59a5e', name='wildStraw', scale=9, depth=0.2), P.flat('#8a5a44', name='wildClay')
        for k in range(4):  # the rafters one sees from inside
            yy = -3.0 + 2.0 * k
            for s in (-1, 1):
                m.strut((s * (out - 0.45), yy, up + 0.05), (s * 0.05, yy, top - 0.38), 0.09, 0.09, dark['Z'])
        m.lathe([(0.95, 0), (0.85, 0.16), (0.4, 0.2), (0, 0.17)], straw, n=10, smooth=False, M=Matrix.Translation((-0.9, -2.2, up)) @ Matrix.Diagonal((0.85, 1.3, 1, 1)))
        m.box((-1.45, -2.9, up + 0.17), (-0.45, -1.4, up + 0.24), G.dot('#4a5a78'))
        m.lathe([(0.12, 0), (0.24, 0.06), (0.27, 0.24), (0.2, 0.36), (0.16, 0.36), (0.2, 0.24), (0.1, 0.1), (0, 0.1)], clay, n=12, smooth=False, M=Matrix.Translation((1.3, 0.2, up)))
        for k in range(5):
            P.ball(m, (1.3 + 0.09 * math.cos(k * 1.3), 0.2 + 0.09 * math.sin(k * 1.3), up + 0.2), 0.06, G.lit('#e8703a') if k < 2 else G.dot('#2b2622'), n=5, rings=4)
        m.box((0.2, -2.7, up + 0.28), (1.2, -2.1, up + 0.33), old['X'])  # a table that was a door
        for a in (0.3, 1.1):
            m.box((a - 0.05, -2.62, up), (a + 0.05, -2.18, up + 0.28), old['Z'], skip=('bottom', 'top'))
        m.box((0.45, -2.52, up + 0.33), (0.68, -2.22, up + 0.375), G.dot('#3f5a6e'))
        m.lathe([(0.028, 0), (0.026, 0.1), (0, 0.105)], G.lit('#efe2c0'), n=6, M=Matrix.Translation((0.95, -2.35, up + 0.33)))
        P.jar(m, (1.7, -1.3, up), 0.7)
        rope(m, (-1.6, 1.2, up + 1.3), (1.6, 1.2, up + 1.3), 0.01, 0.12)
        for k in range(6):  # his socks, none of them of one pair
            a = -0.95 + 0.38 * k
            m.tube([((a, 1.2, up + 1.21 - 0.02 * (k % 2)), 0.04), ((a, 1.2, up + 1.02), 0.036), ((a + 0.02, 1.17, up + 0.95), 0.038), ((a + 0.03, 1.09, up + 0.93), 0.026)], G.dot(('#7a3b34', '#b9ad92', '#5f7f8f', '#c98a3a', '#5d6b55', '#b9ad92')[k]), n=6, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    return L._out(m, cols, top, points=[_pt('hatch', (0, y + 0.5, up - 0.02), 180), _pt('boy', (0.7, -1.3, up), 0), _pt('book', (0.56, -2.37, up + 0.38)), _pt('stand', (0, 1.8, up)), _pt('light', (0.95, -2.35, up + 0.5)), _pt('smoke', (1.2, 0, top - 0.6))])


def marsh_plank(spec, lod=0):
    """A plank to be found and laid across a gap: 3.6 m along Y, its top at height 0, a strip of sacking nailed on so that nobody slips."""
    _, m, rnd, cols = _begin(spec, lod)
    wood = P.timber(OLD)
    m.box((-0.24, -1.8, -0.07), (0.24, 1.8, 0), wood['Y'])
    if lod < 2:
        for y in (-1.5, 1.5):
            m.box((-0.21, y - 0.05, -0.12), (0.21, y + 0.05, -0.065), wood['X'])
        m.box((-0.17, -0.9, -0.01), (0.16, 0.85, 0.008), P.flat('#a89468', name='wildSack'))
    cols.append(((-0.24, -1.8, -0.07), (0.24, 1.8, 0)))
    return L._out(m, cols, 0.1)


def floating_bench(m, spec):
    """A school bench, floating as it has for a year: the seat awash, one end lower, names cut in it. `small`: for the front row."""
    k = 0.72 if spec.get('small') else 1.0
    T, wood = Matrix.Rotation(0.09, 4, 'Y') @ Matrix.Rotation(0.05, 4, 'X') @ Matrix.Scale(k, 4), P.timber(OLD)
    m.box((-0.85, -0.17, 0.0), (0.85, 0.17, 0.055), wood['X'], M=T)
    for x in (-0.62, 0.62):
        m.box((x - 0.035, -0.14, -0.4), (x + 0.035, 0.14, 0.0), wood['Z'], M=T)
    m.box((-0.585, -0.025, -0.24), (0.585, 0.025, -0.17), wood['X'], M=T)
    cut = P.flat('#2f2924', name='wildCarved')
    for i in range(9):
        x = -0.55 + 0.12 * i
        m.box((x, -0.09 + 0.03 * (i % 3), 0.05), (x + 0.05 + 0.02 * (i % 2), -0.075 + 0.03 * (i % 3), 0.0595), cut, M=T, skip=('bottom',))
    P.ball(m, (0.72, 0.05, 0.055), 0.09, P.flat(mire.MOSS, name='mireMoss'), n=6, rings=4, squash=(1, 1, 0.3), M=T)


# -- the Novices' Stilts -------------------------------------------------------------------------------------------------------------

STILT = 2.6  # the Blood Moon's boardwalks and its hall stand at this height


def _novice(spec, lod):
    look, m, rnd, cols = _begin(spec, lod)
    look.frame, look.tile = P.timber(mire.LACQUER), mire.TILE
    return look, m, rnd, cols, P.timber(mire.LACQUER), P.timber(DARK), P.planked('#5a4a40', 0.24)


def _stilt_roof(m, look, half, z, rise, lod, at=(0, 0)):
    return L._hip(m, look, at, half, z, 1.0, rise, lod, lift=0.45, horn=0.8, ball=False)


def sleep_hall(spec, lod=0):
    """A novices' sleeping hall: one room for twenty on two long shelves, a stove down the middle that is not lit, and a high seat by the door for
    whoever watches them sleep."""
    look, m, rnd, cols, red, dark, wall = _novice(spec, lod)
    z, a, b = STILT, 7.2, 3.4
    mire._deck(m, cols, (-8.4, -5.2), (8.4, 4.4), z, lod, rail='FBLR', gaps=[('F', -1.6, 1.6)])
    _room(m, cols, (-a, -b), (a, b), z, z + 2.9, wall, red, lod, [('F', 0, 1.5, 0, 2.3)] + [(s, x, 0.8, 1.7, 2.35) for s in 'FB' for x in (-5.2, -2.6, 2.6, 5.2)])
    top = _stilt_roof(m, look, (a, b), z + 3.02, 2.3, lod)
    if lod < 2:
        for s in (-1, 1):
            P.lantern(m, (s * 1.35, -b - 0.55, z + 2.75), r=0.2, paper='#c8553a')
            m.strut((s * 1.35, -b + 0.05, z + 2.78), (s * 1.35, -b - 0.7, z + 2.78), 0.05, 0.05, dark['Y'])
    if lod == 0:
        cloths = [G.dot(c) for c in ('#6b2f2a', '#4a4440', '#5f4a3a')]
        for s in (-1, 1):
            for x0, x1 in ((-a + 0.2, -1.1), (1.1, a - 0.2)):
                y0, y1 = sorted((s * 1.15, s * (b - 0.16)))
                m.box((x0, y0, z + 0.36), (x1, y1, z + 0.44), dark['Y'])
                m.box((x0, s * 1.2 - 0.04, z), (x1, s * 1.2 + 0.04, z + 0.36), dark['X'], skip=('bottom', 'top'))
                cols.append(((x0, y0, z), (x1, y1, z + 0.44)))
                n = 5
                for k in range(n):
                    p, q = x0 + (x1 - x0) * k / n + 0.13, x0 + (x1 - x0) * (k + 1) / n - 0.13
                    if (k + (s > 0)) % 5 == 3 and x0 > 0:
                        continue  # this one has run away
                    m.box((p, y0 + 0.08, z + 0.44), (q, y1 - 0.06, z + 0.5), cloths[(k + (s > 0)) % 3], skip=('bottom',))
                    m.box((p + 0.08, s * (b - 0.5) - 0.11, z + 0.5), (q - 0.08, s * (b - 0.5) + 0.11, z + 0.58), P.flat('#b9ad92', name='wildLinen'), skip=('bottom',))
        clay = P.flat('#8a5a44', name='wildClay')
        for x in (-3.8, 3.8):
            m.lathe([(0.4, 0), (0.46, 0.5), (0.34, 0.66), (0.24, 0.66), (0.3, 0.4), (0, 0.4)], clay, n=12, smooth=False, M=Matrix.Translation((x, 0, z)))
            cols.append(((x - 0.45, -0.45, z), (x + 0.45, 0.45, z + 0.66)))
        P.ladder(m, (0.0, 1.75, z), (0.0, 2.45, z + 1.25), 0.6, dark, rungs=4, rail=0.06)  # the watcher's seat
        m.box((-0.5, 2.4, z + 1.25), (0.5, 3.15, z + 1.33), red['X'])
        for x in (-0.44, 0.44):
            for y in (2.46, 3.09):
                m.box((x - 0.045, y - 0.045, z), (x + 0.045, y + 0.045, z + (1.25 if y < 3 else 2.05)), red['Z'], skip=('bottom',))
        m.box((-0.44, 3.06, z + 1.7), (0.44, 3.12, z + 2.05), red['X'])
        cols.append(((-0.5, 2.4, z), (0.5, 3.15, z + 1.4)))
        for x in (-6.0, 6.0):
            P.jar(m, (x, 0.3, z), 0.8)
    return L._out(m, cols, top, points=[_pt('stair', (0, -5.2, z)), _pt('stand', (0, -1.4, z)), _pt('bed', (6.2, 2.2, z + 0.5), 0), _pt('watcher', (0, 2.75, z + 1.33), 0), _pt('light', (0, 0, z + 2.6))])


def refectory(spec, lod=0):
    """The novices' refectory: three long tables, benches for sixty, a hatch to the cook's fire and a cauldron the cook fills fuller than the monitor
    says she may."""
    look, m, rnd, cols, red, dark, wall = _novice(spec, lod)
    z, a, b = STILT, 6.4, 4.6
    mire._deck(m, cols, (-7.6, -6.4), (7.6, 5.8), z, lod, rail='FBLR', gaps=[('F', -1.8, 1.8), ('R', -1.4, 1.4)])
    _room(m, cols, (-a, -b), (a, b), z, z + 3.1, wall, red, lod, [('F', 0, 1.9, 0, 2.4), ('R', 0, 1.3, 0, 2.3)] + [('F', x, 1.3, 1.0, 2.1) for x in (-3.9, 3.9)] + [('B', x, 1.0, 1.2, 2.1) for x in (-4.2, 4.2)] + [('L', y, 1.0, 1.2, 2.1) for y in (-2.0, 2.0)])
    top = _stilt_roof(m, look, (a, b), z + 3.22, 2.9, lod)
    if lod < 2:  # the smoke goes out here
        m.box((-0.75, -0.6, top - 0.85), (0.75, 0.6, top - 0.1), dark['Z'], skip=('bottom', 'top'))
        P.roof(m, (1.15, 0.95), (0.6, 0.0), top - 0.15, top + 0.4, look.roof(1), lift=0.1, cover='courses', courses=2, horns=False)
        for s in (-1, 1):
            P.lantern(m, (s * 1.7, -b - 0.55, z + 2.95), r=0.22, paper='#c8553a')
            m.strut((s * 1.7, -b + 0.05, z + 2.98), (s * 1.7, -b - 0.7, z + 2.98), 0.05, 0.05, dark['Y'])
    if lod == 0:
        clay, pot = P.flat('#8a5a44', name='wildClay'), P.flat('#c9bfa6', name='wildBowl')
        for x in (-4.1, 0.0, 4.1):
            _table(m, cols, (x - 0.42, -3.3), (x + 0.42, 1.3), z, 0.74, dark['Y'], dark, lod)
            for s in (-1, 1):
                m.box((x + s * 0.82 - 0.16, -3.3, z + 0.4), (x + s * 0.82 + 0.16, 1.3, z + 0.45), dark['Y'])
                for y in (-3.0, -1.0, 1.0):
                    m.box((x + s * 0.82 - 0.12, y - 0.04, z), (x + s * 0.82 + 0.12, y + 0.04, z + 0.4), dark['Z'], skip=('bottom', 'top'))
                for k in range(6):
                    if rnd.random() < 0.72:
                        _bowl(m, (x + s * 0.24, -2.9 + 0.76 * k, z + 0.74), 0.09, pot)
        m.box((-1.7, 2.7, z), (1.7, 3.7, z + 0.75), P.stone(0.5, 0.25, hexcol='#6f776f'), skip=('bottom',))  # the range
        cols.append(((-1.7, 2.7, z), (1.7, 3.7, z + 0.95)))
        for x in (-0.95, 0.15, 1.1):
            r = 0.46 if x == 0.15 else 0.33
            m.lathe([(r * 0.7, -0.05), (r, 0.18), (r + 0.05, 0.2), (r - 0.05, 0.2), (r * 0.7, 0.06), (0, 0.06)], W.iron(), n=14, smooth=False, M=Matrix.Translation((x, 3.2, z + 0.75)))
            m.lathe([(r * 0.86, 0.14), (0, 0.15)], P.flat('#c2a878', name='wildSoup'), n=12, smooth=False, M=Matrix.Translation((x, 3.2, z + 0.75)), hint=(0, 0, 1))
            m.box((x - 0.17, 2.69, z + 0.12), (x + 0.17, 2.75, z + 0.42), G.lit('#e8703a'))
        for x in (3.2, 3.9, 4.6):
            P.sack(m, P.flat('#a89468', name='wildSack'), 0.6, 0.72, M=Matrix.Translation((x, 3.8, z)), rope=W.ropemat())
        for x in (-4.9, -4.2):
            P.barrel(m, dark['Z'], W.iron(), 0.34, 0.9, M=Matrix.Translation((x, 3.8, z)))
        cols += [((2.9, 3.4, z), (4.9, 4.3, z + 0.7)), ((-5.3, 3.4, z), (-3.8, 4.3, z + 0.9))]
    return L._out(m, cols, top + 0.4, points=[_pt('stair', (0, -6.4, z)), _pt('side', (7.6, 0, z), 90), _pt('cook', (0.1, 2.2, z), 180), _pt('stand', (2.1, -0.6, z)), _pt('monitor', (-2.1, 1.9, z)), _pt('smoke', (0, 0, top + 0.3)), _pt('light', (0, -1, z + 2.7))])


def cells(spec, lod=0):
    """The punishment cells: four, each two steps by three, barred to a covered walk so that whoever goes by can look in. One door is off its latch, and
    the last cell has a loose board over the water."""
    look, m, rnd, cols, red, dark, wall = _novice(spec, lod)
    z, a, h = STILT, 5.4, 2.4
    mire._deck(m, cols, (-6.0, -3.4), (6.0, 2.7), z, lod, rail='FBLR', gaps=[('L', -3.2, -1.4)])
    box = lambda lo, hi, mat: (m.box(lo, hi, mat), cols.append((lo, hi)))  # noqa: E731
    box((-a, 2.0, z), (a, 2.16, z + h), wall)
    for k in range(5):
        x = -a + 0.08 + (2 * a - 0.16) * k / 4
        box((x - 0.08, -0.85, z), (x + 0.08, 2.0, z + h), wall)
        m.box((x - 0.12, -0.97, z), (x + 0.12, -0.73, z + h), red['Z'], skip=('bottom', 'top'))
        if k < 4:
            w = (2 * a - 0.16) / 4
            if lod < 2:
                for zz in (0.12, 1.1, 2.2):
                    m.box((x + 0.12, -0.9, z + zz - 0.05), (x + w - 0.12, -0.8, z + zz + 0.05), dark['X'])
                n = 11 if lod == 0 else 6
                for i in range(1, n):  # bars
                    e = x + w * i / n
                    if k == 1 and e - x > w * 0.5:
                        continue
                    m.box((e - 0.03, -0.88, z + 0.1), (e + 0.03, -0.82, z + 2.25), dark['Z'], skip=('bottom', 'top'))
                if k == 1:  # the one that is not shut
                    T = Matrix.Translation((x + w - 0.13, -0.85, z)) @ kit.rot_z(52)
                    for i in range(5):
                        m.box((-1.12 + 0.26 * i, -0.03, 0.12), (-1.06 + 0.26 * i, 0.03, 2.05), dark['Z'], M=T)
                    for zz in (0.2, 1.05, 1.95):
                        m.box((-1.16, -0.05, zz - 0.05), (0.0, 0.05, zz + 0.05), dark['X'], M=T)
                    cols.append(((x + 0.1, -0.92, z), (x + w * 0.5, -0.78, z + h)))
                else:
                    cols.append(((x, -0.92, z), (x + w, -0.78, z + h)))
                    m.box((x + w * 0.62, -0.99, z + 1.0), (x + w * 0.62 + 0.18, -0.9, z + 1.2), W.iron())
            if lod == 0:
                straw = P.flat('#b59a5e', name='wildStraw', scale=9, depth=0.2)
                m.lathe([(0.6, 0), (0.45, 0.09), (0, 0.1)], straw, n=9, smooth=False, M=Matrix.Translation((x + w * 0.42, 1.35, z)) @ Matrix.Diagonal((1.4, 0.8, 1, 1)))
                P.jar(m, (x + w - 0.42, 1.65, z), 0.55)
                rope(m, (x + 0.6, 1.98, z + 1.7), (x + 0.75, 1.93, z + 0.75), 0.018, 0, 0, W.iron())
    if lod == 0:  # the loose board
        T = Matrix.Translation((4.1, 0.2, z + 0.03)) @ kit.rot_z(14) @ Matrix.Rotation(0.05, 4, 'X')
        m.box((-0.16, -0.7, 0), (0.16, 0.7, 0.05), P.timber(WOOD)['Y'], M=T)
        m.box((3.98, -0.2, z - 0.0), (4.3, 0.6, z + 0.006), G.dot('#141518'))
    m.box((-a - 0.05, -0.97, z + h - 0.12), (a + 0.05, -0.75, z + h + 0.06), red['X'])
    for x in (-a, -a / 3, a / 3, a):
        post(m, cols, (x, -2.75), 0.09, z, z + h, red, lod, square=True)
    m.box((-a - 0.2, -2.85, z + h - 0.02), (a + 0.2, -2.65, z + h + 0.17), red['X'])
    mats = look.roof(1)
    top = _stilt_roof(m, look, (a + 0.1, 2.6), z + h + 0.1, 1.7, lod, at=(0, -0.35))
    return L._out(m, cols, top, points=[_pt('in', (-6.0, -2.3, z), -90), _pt('guard', (-4.6, -1.9, z), 90), *[_pt(f'cell{k}', (-a + 0.08 + 2.66 * (k + 0.5), 0.6, z)) for k in range(4)], _pt('loose', (4.1, 0.2, z)), _pt('under', (4.1, 0.2, 0))])


def drill_deck(spec, lod=0):
    """The drill deck, 14 m by 12, its boards worn pale in rows where feet have stood, a rack of wooden spears, three striking posts, and in the
    middle of the front edge, where all can see it, the whipping post."""
    look, m, rnd, cols, red, dark, wall = _novice(spec, lod)
    z = STILT
    mire._deck(m, cols, (-7.0, -6.0), (7.0, 6.0), z, lod, rail='FBLR', gaps=[('B', -1.6, 1.6), ('L', -1.4, 1.4), ('R', -1.4, 1.4)], every=3.3)
    pale = P.flat('#857158', name='wildHollow')
    if lod < 2:
        for i in range(90 if lod == 0 else 30):  # ninety pairs of feet, ninety hollows
            x, y = ((-4.6 + 1.15 * (i % 9), -3.2 + 0.72 * (i // 9)) if lod == 0 else (-4.2 + 1.68 * (i % 6), -2.9 + 1.45 * (i // 6)))
            m.lathe([(0.3, 0.005), (0.12, 0.007), (0, 0.007)], pale, n=9 if lod == 0 else 6, smooth=False, M=Matrix.Translation((x, y, z)) @ Matrix.Diagonal((1.15, 0.62, 1, 1)), hint=(0, 0, 1))
    m.box((-1.0, -5.3, z), (1.0, -3.9, z + 0.3), dark['X'], skip=('bottom',))
    cols.append(((-1.0, -5.3, z), (1.0, -3.9, z + 0.3)))
    post(m, cols, (0, -4.6), 0.15, z + 0.28, z + 2.9, dark, lod)
    m.box((-0.62, -4.69, z + 2.35), (0.62, -4.51, z + 2.52), dark['X'])
    if lod < 2:
        for s in (-1, 1):
            m.tube([((s * 0.5 + 0.06 * math.cos(a), -4.6, z + 2.28 + 0.07 * math.sin(a)), 0.014) for a in (TAU * k / 8 for k in range(9))], W.iron(), n=4, side_ref=(0, 1, 0))
            rope(m, (s * 0.5, -4.6, z + 2.22), (s * 0.44, -4.66, z + 1.45), 0.016, 0, lod)
        m.lathe([(0.151, 1.42), (0.157, 1.5), (0.157, 1.64), (0.151, 1.72)], P.flat('#a08a68', name='wildWornPost'), n=8, M=Matrix.Translation((0, -4.6, z)))  # a novice's forehead
        for k in range(19 if lod == 0 else 0):  # and higher, where only somebody tall would see it
            m.box((-0.055 + 0.03 * (k % 5), -4.762, z + 2.2 - 0.065 * (k // 5)), (-0.047 + 0.03 * (k % 5), -4.738, z + 2.245 - 0.065 * (k // 5)), P.flat(W.SAWN, name='wildSawn'))
        m.tube([((0.17, -4.6, z + 2.0), 0.022), ((0.2, -4.62, z + 1.72), 0.02), ((0.24, -4.6, z + 1.3), 0.009), ((0.19, -4.62, z + 0.85), 0.005)], G.dot('#2b2622'), n=5, side_ref=(1, 0, 0))
    for x in (-5.4, 5.4):  # racks
        for y in (2.6, 5.0):
            m.box((x - 0.06, y - 0.06, z), (x + 0.06, y + 0.06, z + 1.5), red['Z'], skip=('bottom',))
        for h in (0.35, 1.3):
            m.box((x - 0.05, 2.5, z + h), (x + 0.05, 5.1, z + h + 0.09), red['Y'])
        cols.append(((x - 0.15, 2.5, z), (x + 0.15, 5.1, z + 1.5)))
        if lod == 0:
            for k in range(8):
                if (k * 3 + (x > 0)) % 7 == 0:
                    continue
                y = 2.8 + 0.28 * k
                P.pole(m, (x - 0.32 * math.copysign(1, x), y, z), (x + 0.09 * math.copysign(1, x) * -1, y + 0.03, z + 2.3), 0.021, P.timber(PALE)['Z'], n=5)
    for x in (-2.6, 0, 2.6):  # striking posts, bound in rope where fists land
        post(m, cols, (x, 4.6), 0.12, z - 0.05, z + 1.75, dark, lod)
        lash(m, (x, 4.6, z + 1.1), (x, 4.6, z + 1.5), 0.117, lod)
        if lod < 2:
            for a, h in ((0.5, 1.35), (-0.6, 1.1), (0.0, 0.7)):
                m.strut((x, 4.6, z + h), (x + 0.5 * math.sin(a), 4.6 - 0.5 * math.cos(a), z + h + 0.03), 0.055, 0.055, dark['Y'])
    for s in (-1, 1):
        mire._banner(m, s * 6.6, -5.7, z + 3.9, 2.4, 0, lod)
        post(m, None, (s * 6.6, -5.64), 0.07, z, z + 4.2, dark, lod)
    return L._out(m, cols, z + 4.2, points=[_pt('back', (0, 6.0, z), 180), _pt('left', (-7, 0, z), -90), _pt('right', (7, 0, z), 90), _pt('whip', (0, -5.0, z + 0.3), 180), _pt('cuts', (0, -4.8, z + 2.1)), _pt('monitor', (0, -4.0, z + 0.3), 0), *[_pt(f'drill{3 * i + j}', (-4.2 + 2.8 * i, -1.6 + 2.2 * j, z)) for i in range(4) for j in range(3)]])


# -- the Blood Pool ------------------------------------------------------------------------------------------------------------------

def blood_wall(spec, lod=0):
    """The wall round the Blood Pool, 40 m across: black stone with a red coping, a walk inside it, a gate at the front and from the gate a wide stair that
    goes down into the water and does not stop. Iron springs come out of the wall and over the walk, and their rust runs down into the pool: that is where the red
    comes from. Behind, at `clear`, is the same water before it has met the air. A yellow vein of ore shows under the waterline. The water is `bloodPoolWater`, laid at height 0."""
    look, m, rnd, cols = _begin(spec, lod)
    black, face, red, rust = P.stone(1.2, 0.45, hexcol='#4a4d50'), P.stone(0.9, 0.34, hexcol='#585c5e'), P.flat('#6f2a24', name='wildCoping', bands=True), P.flat('#a4562c', name='wildRust', bands=True)
    n, R, r, walk = (48, 28, 16)[lod], 19.6, 16.0, 0.25
    gate = 2.3
    # the walk, a ring with its inner face in the water, open for the stair
    k0 = math.asin(gate / r)

    def ring(r0, r1, z0, z1, mat, a0, a1, top=True, inner=True, outer=True, count=n):
        k = max(2, round(count * (a1 - a0) / TAU))
        v = []
        for i in range(k + 1):
            a = a0 + (a1 - a0) * i / k
            s, c = math.sin(a), -math.cos(a)
            v += [(r0 * s, r0 * c, z0), (r1 * s, r1 * c, z0), (r1 * s, r1 * c, z1), (r0 * s, r0 * c, z1)]
        for i in range(k):
            p, q = 4 * i, 4 * (i + 1)
            mid = (a0 + (a1 - a0) * (i + 0.5) / k)
            way = Vector((math.sin(mid), -math.cos(mid), 0))
            quad = lambda idx, hint: m.add([v[j] for j in idx], [(0, 1, 2, 3)], mat, smooth=False, hint=tuple(hint))  # noqa: E731
            if top:
                quad((p + 3, q + 3, q + 2, p + 2), UP)
            if inner:
                quad((p, q, q + 3, p + 3), -way)
            if outer:
                quad((p + 1, q + 1, q + 2, p + 2), way)
        for i, sgn in ((0, -1), (k, 1)):
            a = a0 + (a1 - a0) * i / k
            m.add([v[4 * i + j] for j in range(4)], [(0, 1, 2, 3)], mat, smooth=False, hint=(sgn * math.cos(a), sgn * math.sin(a), 0))
    ring(r, 18.6, -3.4, walk, black, k0, TAU - k0, outer=False)
    g = math.asin(gate / R)
    ring(18.5, R, -2.6, 4.0, face, g, TAU - g)
    ring(18.36, R + 0.14, 4.0, 4.28, red, g, TAU - g)
    if lod < 2:
        ring(R - 0.02, R + 0.3, -2.6, 0.5, black, g + 0.02, TAU - g - 0.02, inner=False)
        ring(r - 0.12, r + 0.5, walk, walk + 0.1, red, k0 + 0.02, TAU - k0 - 0.02)
    m.box((-gate, -R, -0.4), (gate, -r - 1.0, walk), black)
    cols.append(((-gate, -R - 0.1, -0.5), (gate, -r - 1.0, walk)))
    for i in range(48):  # what one stands on, and what stands in the way
        a = g + 0.03 + (TAU - 2 * g - 0.06) * (i + 0.5) / 48
        s, c = math.sin(a), -math.cos(a)
        cols.append(((17.25 * s - 1.35, 17.25 * c - 1.35, -1.8), (17.25 * s + 1.35, 17.25 * c + 1.35, walk)))
        cols.append(((19.05 * s - 0.75, 19.05 * c - 0.75, walk), (19.05 * s + 0.75, 19.05 * c + 0.75, 4.2)))
    for i in range(8):  # seven steps: the second warm, the fourth to the waist, the sixth to the chin, and then a floor
        z, y0 = walk - 0.28 * (i + 1), -r - 1.0 + 0.62 * i
        box = ((-gate + 0.02, y0, z - 0.8), (gate - 0.02, y0 + (0.64 if i < 7 else 2.4), z))
        m.box(*box, black if i % 2 else face)
        cols.append(box)
    for s in (-1, 1):  # cheeks, each with a bowl for fire
        m.box((s * (gate + 0.3) - 0.3, -r - 1.2, -3.0), (s * (gate + 0.3) + 0.3, -r + 2.6, walk + 0.5), face)
        cols.append(((s * (gate + 0.3) - 0.3, -r - 1.2, -3.0), (s * (gate + 0.3) + 0.3, -r + 2.6, walk + 0.5)))
        m.box((s * (gate + 0.3) - 0.36, -r - 1.26, walk + 0.5), (s * (gate + 0.3) + 0.36, -r + 2.66, walk + 0.62), red)
        if lod < 2:
            M = Matrix.Translation((s * (gate + 0.3), -r + 2.2, walk + 0.62))
            m.lathe([(0.2, 0), (0.1, 0.12), (0.12, 0.3), (0.42, 0.52), (0.42, 0.6), (0.34, 0.56), (0, 0.44)], W.iron(), n=12, smooth=False, M=M)
            P.ball(m, (s * (gate + 0.3), -r + 2.2, walk + 1.16), 0.2, G.lit('#e8703a'), n=7, rings=5, squash=(1, 1, 1.5))
    # the gate
    for s in (-1, 1):
        m.box((s * (gate + 0.35) - 0.5, -R - 0.5, -2.6), (s * (gate + 0.35) + 0.5, -R + 1.3, 5.2), black, skip=('bottom',))
        cols.append(((s * (gate + 0.35) - 0.5, -R - 0.5, -2.6), (s * (gate + 0.35) + 0.5, -R + 1.3, 5.2)))
        m.box((s * (gate + 0.35) - 0.6, -R - 0.6, 5.2), (s * (gate + 0.35) + 0.6, -R + 1.4, 5.42), red)
    wood = P.timber(mire.LACQUER)
    m.box((-gate - 1.3, -R + 0.15, 5.42), (gate + 1.3, -R + 0.6, 5.86), wood['X'])
    look.tile, look.frame = mire.TILE, wood
    top = L._hip(m, look, (0, -R + 0.38), (gate + 0.9, 0.55), 5.86, 0.8, 1.15, lod, lift=0.4, horn=0.8, ball=False)
    if lod < 2:
        m.box((-gate + 0.13, -R + 0.25, 4.55), (gate - 0.13, -R + 0.5, 4.85), wood['X'])
        for s in (-1, 1):  # the gate's leaves, open
            T = Matrix.Translation((s * (gate - 0.15), -R + 0.9, 0)) @ kit.rot_z(s * 78)
            lo, hi = sorted((0.0, -s * 1.95))
            m.box((lo, -0.06, walk + 0.04), (hi, 0.06, walk + 3.5), P.planked('#5b2722', 0.24), M=T)
            for h in (0.6, 1.8, 3.0):
                m.box((lo + 0.03, -0.09, walk + h), (hi - 0.03, 0.09, walk + h + 0.12), W.iron(), M=T)
    for j, a in enumerate((1.45, 2.6, 3.9, 4.95)):  # the springs: out of the wall, over the walk, down into the pool
        c, d = math.sin(a), -math.cos(a)
        T = Matrix.Translation((18.5 * c, 18.5 * d, 0)) @ kit.rot_z(math.degrees(a))  # +Y here is toward the middle
        if lod < 2:
            m.lathe([(0.2, 0.0), (0.33, 0.0), (0.33, 0.5), (0.2, 0.5)], W.iron(), n=10, smooth=False, loop=True, M=T @ Matrix.Translation((0, -0.12, 0.95)) @ Matrix.Rotation(-math.pi / 2, 4, 'X'))
            m.add([(-0.2, 0.36, 0.82), (0.2, 0.36, 0.82), (0.3, 0.5, 0.36), (-0.28, 0.5, 0.36)], [(0, 1, 2, 3)], P.flat('#b8552e', name='wildSpring'), smooth=False, M=T, hint=tuple(T.to_3x3() @ Vector((0, 1, 0.4))))
        up_, in_ = (0, 0, 1), tuple(T.to_3x3() @ Vector((0, 1, 0)))
        m.add([(-0.4, 0.03, 1.5), (0.36, 0.03, 1.45), (0.7, 0.03, 0.26), (-0.62, 0.03, 0.26)], [(0, 1, 2, 3)], rust, smooth=False, M=T, hint=in_)
        m.add([(-0.62, 0.02, walk + 0.012), (0.7, 0.02, walk + 0.012), (0.8, 1.4, walk + 0.012), (0.62, 2.03, walk + 0.012), (-0.7, 2.03, walk + 0.012), (-0.55, 1.1, walk + 0.012)], [(0, 1, 2, 3, 4, 5)], rust, smooth=False, M=T, hint=up_)
        m.add([(-0.62, 2.53, walk + 0.12), (0.66, 2.53, walk + 0.12), (1.0, 2.53, -0.4), (1.25, 2.53, -1.4), (-1.2, 2.53, -1.4), (-0.85, 2.53, -0.3)], [(0, 1, 2, 3, 4, 5)], rust, smooth=False, M=T, hint=in_)
    if lod < 2:
        ore = [P.flat(c, name='wildOre%d' % i) for i, c in enumerate(('#d9b84a', '#c98a3a', '#e6d27a'))]
        for k in range(26 if lod == 0 else 10):  # the vein, yellow in the wall from the waterline down
            an = 4.02 + 0.026 * k * (1 if lod == 0 else 2.6)
            zz = -0.18 - 0.32 * abs(math.sin(k * 0.9)) - 0.012 * k
            q = r - 0.02
            T = Matrix.Translation((q * math.sin(an), -q * math.cos(an), zz)) @ kit.rot_z(math.degrees(an)) @ Matrix.Rotation(k * 0.7, 4, 'Y')
            m.taper((0, 0), 0.0, rnd.uniform(0.12, 0.26), (rnd.uniform(0.4, 0.75), rnd.uniform(0.25, 0.45)), (0.14, 0.05), ore[k % 3], M=T @ Matrix.Rotation(-math.pi / 2, 4, 'X'))
        # behind, where nobody has built anything: a lip of stone, and water as clear as glass, until the air has had it for an arm's length
        m.box((-0.62, R + 0.28, -0.35), (0.62, R + 2.6, 0.0), black, skip=('bottom',))
        for s in (-1, 1):
            m.box((s * 0.5 - 0.1, R + 0.28, 0.0), (s * 0.5 + 0.1, R + 1.25, 0.14), black, skip=('bottom',))
        m.box((-0.28, R + 0.24, 0.2), (0.28, R + 0.33, 0.46), G.dot('#141518'))
        m.box((-0.4, R + 0.3, 0.0), (0.4, R + 0.85, 0.05), P.flat('#a9c4c8', name='wildClearWater'), skip=('bottom',))
        m.add([(-0.4, R + 0.85, 0.05), (0.4, R + 0.85, 0.05), (0.42, R + 1.2, 0.03), (0.5, R + 1.9, 0.012), (0.32, R + 2.58, 0.012), (-0.36, R + 2.58, 0.012), (-0.42, R + 1.2, 0.03)], [(0, 1, 2, 6), (6, 2, 3, 4, 5)], P.flat('#b8552e', name='wildSpring'), smooth=False, hint=(0, 0, 1))
    pts = [_pt('gate', (0, -R - 0.6, walk)), _pt('stair', (0, -r - 0.6, walk)), *[_pt(f'step{k}', (0, -r - 1.0 + 0.62 * k - 0.3, walk - 0.28 * k)) for k in range(1, 8)], _pt('under', (0, -r + 4.6, walk - 2.24)), _pt('vein', (-r * 0.8, r * 0.6, -0.4)), _pt('clear', (0, R + 1.0, 0.1), 180), _pt('water', (0, 0, 0)), _pt('elder', (0, 17.2, walk)), _pt('attend0', (-3.6, -16.9, walk), 0), _pt('attend1', (3.6, -16.9, walk), 0), _pt('seat', (17.1, 0, walk), -90)]
    pts += [_pt(f'spring{j}', (18.0 * math.sin(a), -18.0 * math.cos(a), 0.9), round(math.degrees(a)) - 180) for j, a in enumerate((1.45, 2.6, 3.9, 4.95))]
    return L._out(m, cols, top, points=pts)


def blood_water(spec, lod=0):
    """The pool's water: a sheet 32 m across, its red browner at the edge where the springs come in. Unity may lay its own water shader on it."""
    _, m, rnd, _ = _begin(spec, lod)
    n = (48, 28, 16)[lod]
    a, b = P.flat('#7e1f1a', name='wildBlood', scale=1.2, depth=0.12), P.flat('#8f3a22', name='wildBloodRim', scale=1.2, depth=0.12)
    m.lathe([(16.05, 0), (14.6, 0), ], b, n=n, smooth=False, hint=(0, 0, 1))
    m.lathe([(14.6, 0), (7, 0), (0, 0)], a, n=n, smooth=False, hint=(0, 0, 1))
    return L._out(m, [], 0)


# -- the Poison Eater's raft, stakes, and reeds --------------------------------------------------------------------------------------------

def poison_raft(spec, lod=0):
    """The Poison Eater's raft, 12 m by 8: logs, a deck, a hut to sleep in, a still room open on one side with its small furnace, forty jars in the order
    she drank them, and a long sweep at the stern. It floats at height 0 and is walked at 0.55."""
    _, m, rnd, cols = _begin(spec, lod)
    old, dark, wood, z = P.timber(OLD), P.timber(DARK), P.timber(WOOD), 0.55
    for k in range(8 if lod < 2 else 4):
        x = -5.4 + 10.8 * k / (7 if lod < 2 else 3)
        log(m, rnd, (x, -4.2 + rnd.uniform(-0.2, 0.2), 0.03), (x, 4.2 + rnd.uniform(-0.2, 0.2), 0.03), 0.36, lod, n=8)
    if lod < 2:
        for y in (-3.4, 0, 3.4):
            m.box((-5.9, y - 0.1, 0.33), (5.9, y + 0.1, z - 0.07), dark['X'])
    boards(m, rnd, (-6.0, -4.0), (6.0, 4.0), z, wood, lod, 'Y', w=0.32)
    cols.append(((-6.0, -4.0, -0.3), (6.0, 4.0, z)))
    wall = P.flat('#8b8458', name='wildMatting', scale=6, depth=0.2)
    _room(m, cols, (-5.3, -0.7), (-1.5, 3.3), z, z + 2.2, wall, dark, lod, [('F', -3.0, 0.95, 0, 1.95), ('L', 1.3, 0.8, 0.9, 1.6)], t=0.1, r=0.08)
    _thatch(m, (-3.4, 1.3), (2.0, 2.0), z + 2.25, lod, slope=0.72, reach=0.6)
    for x in (1.2, 5.2):  # the still room: posts, a back wall, a roof
        for y in (-0.7, 3.3):
            post(m, cols, (x, y), 0.08, z - 0.05, z + 2.3, dark, lod)
        m.box((x - 0.07, -0.95, z + 2.2), (x + 0.07, 3.55, z + 2.34), dark['Y'])
    for y in (-0.7, 3.3):
        m.box((0.9, y - 0.07, z + 2.08), (5.5, y + 0.07, z + 2.22), dark['X'])
    m.box((1.25, 3.28, z), (5.15, 3.36, z + 2.08), wall, skip=('bottom',))
    cols.append(((1.2, 3.22, z), (5.2, 3.42, z + 2.1)))
    _thatch(m, (3.2, 1.3), (2.1, 2.1), z + 2.24, lod, slope=0.62, reach=0.6)
    if lod < 2:
        clay, iron, glow = P.flat('#8a5a44', name='wildClay'), W.iron(), G.lit('#e8703a')
        M = Matrix.Translation((2.4, 2.1, z))
        m.lathe([(0.62, 0), (0.62, 0.1), (0.5, 0.14), (0.54, 0.6), (0.4, 0.86), (0.28, 0.9), (0.28, 0.98), (0, 0.98)], clay, n=14 if lod == 0 else 8, smooth=False, M=M)
        m.lathe([(0.24, 0.96), (0.34, 1.08), (0.36, 1.24), (0.22, 1.4), (0.08, 1.46), (0.1, 1.52), (0, 1.56)], P.flat(W.BRONZE, name='wildBronze', bands=True), n=14 if lod == 0 else 8, M=M)
        m.box((-0.16, -0.58, 0.2), (0.16, -0.46, 0.48), glow, M=M)
        m.tube([((2.4, 2.1, z + 1.5), 0.03), ((2.8, 2.2, z + 1.72), 0.028), ((3.3, 2.35, z + 1.3), 0.024), ((3.35, 2.36, z + 0.72), 0.02)], P.flat('#b87a4a', name='wildCopper'), n=6, cap_end=True)
        P.jar(m, (3.35, 2.36, z), 0.8)
        cols.append(((1.8, 1.5, z), (3.0, 2.7, z + 1.5)))
    if lod == 0:
        for shelf in range(2):  # the jars, one a year
            h = z + 0.75 + 0.6 * shelf
            m.box((3.6, 2.98, h - 0.05), (5.1, 3.27, h), old['X'])
            for k in range(10):
                body = ('#6d6440', '#5a2f24', '#46565f', '#3f3a3c')[(k + shelf) % 4]
                m.lathe([(0, 0), (0.05, 0.0), (0.062, 0.1), (0.035, 0.17), (0.04, 0.19), (0, 0.2)], G.dot(body), n=6, smooth=False, M=Matrix.Translation((3.69 + 0.147 * k, 3.12, h)))
        for x in (3.7, 5.0):
            m.box((x - 0.03, 3.0, z), (x + 0.03, 3.06, z + 1.35), old['Z'], skip=('bottom',))
        _table(m, cols, (3.7, 0.2), (5.0, 0.9), z, 0.72, wood['X'], old, lod)
        for k in range(5):
            _bowl(m, (3.82 + 0.15 * k, 0.42 + 0.2 * (k % 2), z + 0.72), 0.07, G.dot(('#c9bfa6', '#6fae7a', '#8a5aa8', '#c9bfa6', '#dcb84a')[k]))
        _book(m, Matrix.Translation((4.75, 0.55, z + 0.72)) @ kit.rot_z(8), 0.3, 0.36, 0.09, G.dot('#5d6b55'))  # forty years of it
        _bed(m, (-5.0, 2.1), (-3.0, 3.05), z + 0.02, G.dot('#5d6b55'), lod)
        m.box((-2.5, 2.4, z), (-1.75, 3.05, z + 0.5), old['X'], skip=('bottom',))
        P.lantern(m, (-3.4, 1.0, z + 2.3), r=0.17, paper=kits.LANTERN_CREAM)
        ugly = [G.dot(c) for c in ('#5a3a5a', '#6d7a32', '#7a3b34')]
        for x in (-0.95, 0.0, 0.7):  # tubs of ugly plants
            P.barrel(m, old['Z'], W.iron(), 0.27, 0.42, M=Matrix.Translation((x, 3.4, z)))
            for k in range(9):
                G.leaf(m, (x, 3.4, z + 0.36), G.turn(k * 2.4), rnd.uniform(0.3, 0.55), 0.13, ugly[k % 3], droop=0.7, rise=1.0)
        coil(m, (-4.9, -3.0, z), 0.32, 4, lod)
        rope(m, (-1.4, -0.5, z + 2.0), (1.2, -0.65, z + 2.1), 0.01, 0.1)
        for k in range(7):  # bunches hung to dry
            x = -1.0 + 0.32 * k
            for j in range(4):
                G.leaf(m, (x, -0.55, z + 1.95 - 0.1 * math.sin(math.pi * (k + 1) / 8)), G.turn(j * 1.6), 0.09, 0.07, ugly[(k + j) % 3], droop=3.2, rise=0.0, parts=2)
    m.box((-0.12, 3.7, z), (0.12, 3.95, z + 0.75), dark['Z'])
    if lod < 2:
        m.box((-0.2, 3.72, z + 0.73), (-0.1, 3.93, z + 0.98), dark['Z'])
        m.box((0.1, 3.72, z + 0.73), (0.2, 3.93, z + 0.98), dark['Z'])
    rail(m, cols, (-5.9, -3.9), (-1.6, -3.9), z, old, lod, high=0.7)
    rail(m, cols, (1.6, -3.9), (5.9, -3.9), z, old, lod, high=0.7)
    return L._out(m, cols, 4.6, points=[_pt('board', (0, -4.0, z)), *[_pt(f'corner{k}', (x, y, z), t) for k, (x, y, t) in enumerate(((-5.4, -3.4, 0), (5.4, -3.4, 0), (5.4, 3.7, 180), (-5.6, 3.7, 180)))], _pt('book', (4.75, 0.55, z + 0.72)), _pt('jars', (4.35, 2.5, z), 0), _pt('chair', (-0.4, 0.6, z), 0), _pt('sweep', (0, 3.82, z + 0.82), 180), _pt('furnace', (2.4, 1.2, z), 180), _pt('stand', (0, -1.6, z)), _pt('bed', (-4.0, 1.7, z)), _pt('anchor', (-5.7, -3.7, z)), _pt('smoke', (2.4, 2.1, z + 3.2))])


def raft_sweep(m, spec):
    """The raft's long oar: 6 m, turned about Z and X at the point where it lies in its crotch, which is at the origin. The blade is toward +Y, in the
    water."""
    wood = P.timber(WOOD)
    a, b = Vector((0, -2.0, 0.55)), Vector((0, 3.6, -1.0))
    P.pole(m, tuple(a), tuple(b), 0.05, wood['Y'], n=7)
    d = (b - a).normalized()
    M = Matrix.Translation(b - d * 0.3) @ d.to_track_quat('Y', 'Z').to_matrix().to_4x4()
    m.box((-0.17, 0, -0.022), (0.17, 1.35, 0.022), wood['Y'], M=M)
    P.pole(m, tuple(a + Vector((-0.24, 0.1, -0.02))), tuple(a + Vector((0.24, 0.1, -0.02))), 0.028, wood['X'], n=6)
    lash(m, tuple(a.lerp(b, 0.34)), tuple(a.lerp(b, 0.38)), 0.05)


def _stake(m, rnd, x, y, z, r, lod, wood, flag=None, broken=False):
    """One stake; its top is a hand and a half across and cut square, for a foot."""
    lean = Vector((rnd.uniform(-0.09, 0.09), rnd.uniform(-0.09, 0.09), 0))
    a, b = Vector((x, y, -2.4)) - lean * 2, Vector((x, y, z))
    n = (8, 6, 4)[lod]
    m.tube([(tuple(a), r * 0.8), (tuple(a.lerp(b, 0.6)), r), (tuple(b), r * 1.04)], wood['Z'], n=n, smooth=lod == 0, side_ref=(1, 0, 0))
    M = Matrix.Translation(b)
    if broken:
        m.lathe([(r * 1.04, 0), (r * 0.6, 0.05), (r * 0.2, 0.22), (0, 0.24)], P.flat(W.SAWN, name='wildSawn'), n=n, smooth=False, M=M)
    else:
        m.lathe([(r * 1.04, 0), (0, 0.006)], P.flat(W.SAWN, name='wildSawn'), n=n, smooth=False, M=M, hint=(0, 0, 1))
    if lod < 2:
        m.lathe([(r * 1.03, -0.1), (r * 1.07, 0.02), (r * 1.03, 0.16)], P.flat(mire.SLIME, name='mireSlime'), n=n, smooth=False, M=Matrix.Translation(a.lerp(b, 2.4 / (2.4 + z))), hint=lambda c, x=x, y=y: Vector((c.x - x, c.y - y, 0.1)))
    if flag and lod < 2:
        lash(m, tuple(b - UP * 0.3), tuple(b - UP * 0.16), r, lod, P.flat(flag, name='wildMark' if flag == '#b8402f' else 'wildMarkPale'))


STAKES = {'A': (0.75, 0.15, None), 'B': (0.45, 0.13, None), 'C': (1.15, 0.17, '#b8402f')}


def marsh_stake(spec, lod=0):
    """One stake of the field, to be put out by hand where the patches leave a gap: A knee high, B low, C high, with a red band for the turn."""
    _, m, rnd, cols = _begin(spec, lod)
    z, r, flag = STAKES[spec['stake']]
    _stake(m, rnd, 0, 0, z, r, lod, P.timber(OLD), flag)
    cols.append(((-r, -r, -1.5), (r, r, z)))
    return L._out(m, cols, z, points=[_pt('top', (0, 0, z))])


def stake_patch(spec, lod=0):
    """Twenty-five stakes over 10 m by 10, a stride apart along the way through and unkind off it. Eight patches are the field. `turn` lays them otherwise.
    Every top is a point, in the order they are run; the last three of the list are broken ones that will not hold."""
    _, m, rnd, cols = _begin(spec, lod)
    wood, pts = P.timber(OLD), []
    way = spec['way']
    for k in range(25):
        if k < 13:  # the way through, front to back
            t = k / 12
            x = 3.0 * math.sin(way * (t * 5.2 + 0.4)) * (0.4 + 0.6 * math.sin(math.pi * t))
            y, z, bad = -4.75 + 9.5 * t, 0.55 + 0.3 * math.sin(k * 1.9 + way), False
        else:
            for _ in range(40):
                x, y, bad = rnd.uniform(-4.8, 4.8), rnd.uniform(-4.8, 4.8), k >= 22
                if all(math.hypot(x - p['x'], y - p['y']) > 1.0 for p in pts):
                    break
            z = rnd.uniform(0.3, 1.1)
        r = rnd.uniform(0.12, 0.16)
        _stake(m, rnd, x, y, z, r, lod, wood, '#b8402f' if k in (0, 12) else None, bad)
        cols.append(((x - r, y - r, -1.2), (x + r, y + r, z)))
        pts.append(_pt(f'top{k}' if not bad else f'broken{k - 22}', (x, y, z)))
    return L._out(m, cols, 1.2, points=pts)


def reed_step(spec, lod=0):
    """A tuft of living reed to run on: a mat of root a stride across, its top bent flat by feet, tall reed left standing on the far side so that the wind
    shows. `kind`: whole; marked, with a green rag; broken, when somebody has come down too hard, sunk and split."""
    _, m, rnd, cols = _begin(spec, lod)
    kind = spec['kind']
    root, green, dry, head = P.flat('#4f4a34', name='wildRoot', scale=7, depth=0.24), P.flat(REED, name='wildReedGreen'), P.flat('#a89a5c', name='wildReedDry'), P.flat('#6b4a34', name='wildReedHead')
    z = 0.22 if kind != 'broken' else -0.06
    n = (11, 7, 5)[lod]
    for half in ((0,) if kind != 'broken' else (-1, 1)):
        T = Matrix.Translation((half * 0.42, half * 0.1, 0)) @ Matrix.Rotation(half * 0.3, 4, 'Y')
        r = 0.72 if not half else 0.5
        m.lathe([(r * 0.7, -0.9), (r, -0.25), (r * 0.98, z - 0.08), (r * 0.72, z), (0, z + 0.015)], root, n=n, smooth=False, M=T, hint=lambda c, h=half: Vector((c.x - h * 0.42, c.y - h * 0.1, 0.4 if c.z > z - 0.12 else 0)))
    count = {0: 70, 1: 22, 2: 9}[lod]
    for k in range(count):
        a, q = rnd.uniform(0, TAU), rnd.uniform(0.45, 0.75)
        x, y = q * math.cos(a), q * math.sin(a)
        d = Vector((math.cos(a), math.sin(a), 0))
        if k % 3 == 0 and kind != 'broken' and y > -0.1:  # standing
            top = Vector((x * 1.25, y * 1.25, rnd.uniform(1.0, 1.8)))
            P.pole(m, (x, y, z - 0.2), tuple(top), 0.012 * (1 + lod), green, n=3)
            if k % 6 == 0:
                P.pole(m, tuple(top), tuple(top + UP * 0.2), 0.024 * (1 + 0.6 * lod), head, n=4)
        else:  # bent over by feet
            G.leaf(m, (x * 0.7, y * 0.7, z - 0.05), d, rnd.uniform(0.4, 0.8), 0.05 * (1 + 0.8 * lod), green if k % 2 else dry, droop=0.5, rise=0.35, parts=3 if lod == 0 else 2)
    if lod < 2 and kind != 'broken':  # the flat of it, plaited
        for k in range(9 if lod == 0 else 4):
            y = -0.42 + 0.84 * k / (8 if lod == 0 else 3)
            w = math.sqrt(max(0.05, 0.5 - y * y))
            m.box((-w * 0.9, y - 0.035, z - 0.01), (w * 0.9, y + 0.035, z + 0.028 + 0.008 * (k % 2)), dry)
    if kind == 'marked':
        P.pole(m, (0.55, 0.42, -0.6), (0.62, 0.48, 1.9), 0.022, P.timber(OLD)['Z'], n=5 if lod == 0 else 3)
        v = [Vector((0.62, 0.48, 1.87)), Vector((0.62, 0.48, 1.5)), Vector((1.0, 0.56, 1.8)), Vector((1.0, 0.56, 1.48)), Vector((1.4, 0.5, 1.62))]
        for h in (-1, 1):
            m.add([tuple(p + Vector((0, 0.004 * h, 0))) for p in v], [(0, 1, 3, 2), (2, 3, 4)], P.flat('#5f9a5a', name='wildMarkGreen'), smooth=False, hint=(0, h, 0))
    if kind != 'broken':
        cols.append(((-0.55, -0.55, -0.9), (0.55, 0.55, z + 0.03)))
    return L._out(m, cols, 1.8, points=[_pt('top', (0, 0, z + 0.03))])


# -- rope ferries ---------------------------------------------------------------------------------------------------------------------

def ferry_deck(spec, lod=0):
    """A rope ferry: two hulls under a deck of 7 m by 3.8, a ramp at each end, a rail on both sides, and on the upstream side (+X) two posts whose rollers
    run on the rope. It floats at height 0, is walked at 0.6 and goes along Y. The rope passes at x 1.95, 1.75 up."""
    _, m, rnd, cols = _begin(spec, lod)
    old, dark, wood, z = P.timber(OLD), P.timber(DARK), P.timber(WOOD), 0.6
    for x in (-1.15, 1.15):  # hulls
        prof = [(-3.3, 0.42), (-2.6, -0.34), (2.6, -0.34), (3.3, 0.42)]
        v = [(x + e, y, zz) for e in (-0.42, 0.42) for y, zz in prof]
        m.add(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], dark['Y'], smooth=False)
    if lod < 2:
        for y in (-2.9, -1.0, 1.0, 2.9):
            m.box((-1.85, y - 0.09, 0.38), (1.85, y + 0.09, z - 0.07), old['X'])
    boards(m, rnd, (-1.9, -3.5), (1.9, 3.5), z, wood, lod, 'X')
    cols.append(((-1.9, -3.5, -0.3), (1.9, 3.5, z)))
    for s in (-1, 1):  # the ramps, half let down
        T = Matrix.Translation((0, s * 3.5, z - 0.04)) @ Matrix.Rotation(s * -0.17, 4, 'X')
        y0, y1 = sorted((s * 0.04, s * 1.5))
        m.box((-1.4, y0, -0.06), (1.4, y1, 0.0), P.planked(WOOD, 0.3), M=T)
        cols.append(((-1.4, min(s * 3.5, s * 5.0), z - 0.32), (1.4, max(s * 3.5, s * 5.0), z - 0.12)))
        if lod < 2:
            for x in (-1.3, 1.3):
                rope(m, (x, s * 3.45, z + 0.9), tuple(T @ Vector((x, s * 1.4, 0.0))), 0.016, 0, lod)
    for x in (-1.82, 1.82):
        rail(m, cols, (x, -3.42), (x, 3.42), z, old, lod, high=0.9, every=1.7)
    for y in (-2.3, 2.3):  # the rollers
        post(m, cols, (1.68, y), 0.09, z, 2.05, dark, lod, square=True)
        if lod < 2:
            m.box((1.62, y - 0.07, 1.98), (2.12, y + 0.07, 2.08), dark['X'])
            m.box((1.62, y - 0.07, 1.42), (2.12, y + 0.07, 1.52), dark['X'])
            for zz, r in ((1.86, 0.075), (1.64, 0.075)):
                m.lathe([(0, -0.17), (r, -0.17), (r * 0.7, 0), (r, 0.17), (0, 0.17)], W.iron(), n=9, smooth=False, M=Matrix.Translation((1.93, y, zz)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
            m.box((2.08, y - 0.03, 1.5), (2.12, y + 0.03, 2.0), W.iron())
    if lod == 0:
        m.box((-1.62, -0.9, z + 0.4), (-1.3, 0.9, z + 0.45), old['Y'])
        for y in (-0.7, 0.7):
            m.box((-1.56, y - 0.04, z), (-1.36, y + 0.04, z + 0.4), old['Z'], skip=('bottom', 'top'))
        coil(m, (-1.35, 2.7, z), 0.3, 4, lod)
        m.strut((-1.82, -3.4, z + 0.9), (-1.82, -3.4, z + 2.1), 0.07, 0.07, dark['Z'])
        m.strut((-1.82, -3.4, z + 2.06), (-1.4, -3.4, z + 2.06), 0.05, 0.05, dark['X'])
        P.lantern(m, (-1.45, -3.4, z + 2.04), r=0.17, paper=kits.LANTERN_CREAM)
    return L._out(m, cols, 2.1, points=[_pt('rope0', (1.93, -2.3, 1.75)), _pt('rope1', (1.93, 2.3, 1.75)), _pt('haul0', (1.2, -0.8, z), 90), _pt('haul1', (1.2, 0.8, z), 90), _pt('ride', (-0.4, 0, z)), _pt('ramp0', (0, -5.0, 0.35)), _pt('ramp1', (0, 5.0, 0.35), 180)])


def ferry_post(spec, lod=0):
    """Where the ferry's rope is made fast on a bank: two trunks sunk side by side, a wheel between them for the rope, a stay behind. The rope leaves toward
    -Y at 1.75 m."""
    _, m, rnd, cols = _begin(spec, lod)
    dark, old = P.timber(DARK), P.timber(OLD)
    for s in (-1, 1):
        post(m, cols, (s * 0.42, 0), 0.19, -1.6, 2.75, dark, lod)
        m.strut((s * 0.42, 1.9, -0.5), (s * 0.42, 0.05, 2.0), 0.16, 0.16, old['Z'])
        cols.append(((s * 0.42 - 0.1, 0.3, 0), (s * 0.42 + 0.1, 1.7, 1.2)))
        lash(m, (s * 0.42, 0, 2.25), (s * 0.42, 0, 2.42), 0.185, lod)
    m.box((-0.75, -0.11, 2.45), (0.75, 0.11, 2.62), old['X'])
    if lod < 2:
        C._rock(m, rnd, (0.95, 0.4, 0.1), (0.5, 0.42, 0.34), C._rockmat())
        C._rock(m, rnd, (-0.9, 0.5, 0.05), (0.4, 0.45, 0.28), C._rockmat())
        coil(m, (1.0, -0.75, 0), 0.33, 5, lod)
        L._bell(m, (0.62, -0.12, 2.42), 0.12)
    return L._out(m, cols, 2.8, points=[_pt('wheel', (0, 0, 1.75), 90), _pt('rope', (0, -0.75, 1.75)), _pt('stand', (0, -1.3, 0), 180)])


def ferry_tower(spec, lod=0):
    """One of the two towers of a great ferry: four legs 9 m high, a platform under a roof, a wheel above it for the rope that crosses the river, a drum
    below, a ladder at the back. The river is toward -Y. Two of them carry the rope high enough for a loaded barge."""
    _, m, rnd, cols = _begin(spec, lod)
    dark, old, wood, H, f = P.timber('#6f4827'), P.timber(OLD), P.timber(WOOD), 9.0, 5.6

    def at(z):
        return 2.1 - 0.75 * z / H
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.strut((sx * at(-1.2), sy * at(-1.2), -1.2), (sx * at(H), sy * at(H), H), 0.26, 0.26, dark['Z'])
            cols.append(((sx * at(1) - 0.25, sy * at(1) - 0.25, -1), (sx * at(1) + 0.25, sy * at(1) + 0.25, f)))
            if lod < 2:
                C._rock(m, rnd, (sx * at(0) * 1.15, sy * at(0) * 1.15, 0.05), (0.45, 0.42, 0.3), C._rockmat())
    levels = (2.6, f - 0.22, H - 0.15)
    for z in levels:
        r = at(z)
        for s in (-1, 1):
            m.box((-r - 0.25, s * r - 0.09, z - 0.1), (r + 0.25, s * r + 0.09, z + 0.1), dark['X'])
            m.box((s * r - 0.09, -r - 0.25, z - 0.29), (s * r + 0.09, r + 0.25, z - 0.1), dark['Y'])
    if lod < 2:
        for z0, z1 in ((0.2, 2.4), (2.75, 5.0)):
            for s in (-1, 1):
                for e in (-1, 1):
                    m.strut((s * (at(z0) + 0.03 * e), -e * at(z0), z0), (s * (at(z1) + 0.03 * e), e * at(z1), z1), 0.1, 0.1, old['Z'])
                m.strut((-at(z0), at(z0) + 0.05, z0), (at(z1), at(z1) + 0.05, z1), 0.1, 0.1, old['Z']) if s > 0 else None
    r = 2.35
    boards(m, rnd, (-r, -r), (r, 0.9), f, wood, lod, 'X')
    boards(m, rnd, (-r, 0.92), (0.5, r), f, wood, lod, 'X', ragged=0)
    cols += [((-r, -r, f - 0.2), (r, 0.9, f)), ((-r, 0.9, f - 0.2), (0.5, r, f))]
    rail(m, cols, (-r + 0.08, -r + 0.08), (r - 0.08, -r + 0.08), f, old, lod)
    rail(m, cols, (-r + 0.08, r - 0.08), (0.45, r - 0.08), f, old, lod)
    for s in (-1, 1):
        rail(m, cols, (s * (r - 0.08), -r + 0.1), (s * (r - 0.08), r - 0.1), f, old, lod)
    P.ladder(m, (1.35, 3.1, 0), (1.35, 1.3, f + 0.9), 0.55, old, rungs=17 if lod == 0 else 9, rail=0.09) if lod < 2 else m.strut((1.35, 3.1, 0), (1.35, 1.3, f + 0.9), 0.6, 0.05, old['Z'])
    cols.append(((1.05, 2.0, 0), (1.65, 2.5, 2.4)))
    for x in (-0.3, 0.3):  # the wheel's beams
        m.box((x - 0.09, -2.6, H - 0.55), (x + 0.09, 1.7, H - 0.3), dark['Y'])
    W.board_roof(m, rnd, (2.5, 2.35), (2.5, 0.0), H + 0.06, H + 1.45, lod)
    drum = W._drum_stand(m, cols, (0, 0.1, 0.0), lod, old)
    if lod < 2:
        for x in (-1.2, 1.2):
            m.box((x - 0.12, -0.75, -0.6), (x + 0.12, 0.95, 0.02), old['Y'])
        P.lantern(m, (-1.2, -1.75, H - 0.35), r=0.24, paper=kits.LANTERN_CREAM)
        L._bell(m, (1.1, -1.55, H - 0.35), 0.2)
        rope(m, (1.1, -1.55, H - 0.75), (1.1, -1.5, f + 1.1), 0.014, 0, lod)
        coil(m, (-1.7, 1.6, f), 0.34, 5, lod)
        coil(m, (2.6, -0.9, 0), 0.4, 6, lod)
    return L._out(m, cols, H + 1.5, points=[_pt('wheel', (0, -1.9, H - 0.42), 90), _pt('wheel1', (0, 1.0, H - 0.42), 90), _pt('drum', drum), _pt('rope', (0, -2.65, H - 0.42)), _pt('ladder', (1.35, 3.4, 0), 180), _pt('deck', (0, -0.8, f)), _pt('haul0', (-0.8, -0.9, 0)), _pt('haul1', (0.8, 1.2, 0), 180)])


def rope_memorial(spec, lod=0):
    """A rope for every ferryman the river took: forty of them, old and new, in two rows under one roof, each tied off in other people's knots with a slip of wood. One has a
    child's sock tied into it, one was cut through and spliced, and the last hook in the front row is empty and has been polished. The step has a saucer of milk."""
    _, m, rnd, cols = _begin(spec, lod)
    dark, old = P.timber(DARK), P.timber(OLD)
    for s in (-1, 1):
        for e in (-1, 1):
            m.strut((s * 2.62, e * 0.62, -0.9), (s * 2.42, e * 0.4, 3.12), 0.17, 0.17, dark['Z'])
            cols.append(((s * 2.52 - 0.16, e * 0.52 - 0.16, 0), (s * 2.52 + 0.16, e * 0.52 + 0.16, 2.8)))
        m.box((s * 2.44 - 0.08, -0.75, 2.86), (s * 2.44 + 0.08, 0.75, 3.02), dark['Y'])
        if lod < 2:
            m.strut((s * 2.54, -0.55, 0.9), (s * 2.5, 0.5, 1.7), 0.09, 0.09, dark['Y'])
    for e in (-1, 1):
        P.pole(m, (-2.95, e * 0.36, 2.72), (2.95, e * 0.36, 2.75), 0.085, dark['X'], n=8 if lod == 0 else 5)
    W.board_roof(m, rnd, (3.05, 1.0), (3.05, 0.0), 3.02, 3.85, lod, stones=False)
    tones = ('#a08a5e', '#7d6d4c', '#5f5646', '#b39a6a')
    iron_, slip = W.iron(), P.flat('#c2a878', name='wildSlip')
    for k in range(41):
        row, i = (0, k) if k < 21 else (1, k - 21)
        y, x = (-0.36 if row == 0 else 0.36), -2.16 + 0.215 * i + (0.1 if row else 0)
        front = y - 0.11
        if lod < 2:
            m.tube([((x, y - 0.075, 2.72), 0.011), ((x, front, 2.68), 0.011), ((x, front - 0.035, 2.72), 0.009)], G.dot('#c9a24a') if k == 20 else iron_, n=4, side_ref=(1, 0, 0), cap_end=True)
        if k == 20:
            continue  # his hook has been polished
        t = (k * 7) % 4
        mat, r = P.flat(tones[t], name='wildRope%d' % t), 0.019 + 0.005 * (k % 3)
        low = 0.8 + 0.55 * abs(math.sin(k * 1.7 + 0.4))
        if lod == 2:
            m.box((x - r, front - r, low), (x + r, front + r, 2.7), mat)
            continue
        n = 5 if lod == 0 else 3
        m.tube([((x, front - 0.01, 2.72), r), ((x + 0.012, front - 0.012, 2.0), r), ((x, front - 0.01, low), r)], mat, n=n, side_ref=(1, 0, 0), cap_start=True, cap_end=True)
        if lod == 0:
            h = low + 0.3  # his knots: no two tied alike
            for j in range(1 + k % 3):
                m.tube([((x + 0.045 * math.cos(a), front - 0.01 + 0.04 * math.sin(a), h + 0.085 * j + 0.012 * math.sin(2 * a + k)), r) for a in (TAU * i / 7 for i in range(8))], mat, n=4)
            m.box((x - 0.03, front - 0.056, low + 0.62), (x + 0.03, front - 0.044, low + 0.82), slip)
        if k % 2:
            P.ball(m, (x, front - 0.01, low + 0.02), 0.045, mat, n=6 if lod == 0 else 4, rings=4)
        if k == 6 and lod == 0:  # a child's sock
            m.tube([((x + 0.03, front - 0.06, 1.62), 0.038), ((x + 0.035, front - 0.065, 1.5), 0.036), ((x + 0.05, front - 0.1, 1.45), 0.036), ((x + 0.06, front - 0.16, 1.44), 0.026)], G.dot('#c8402f'), n=6, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
        if k == 13 and lod == 0:  # cut through, and spliced
            m.tube([((x, front - 0.01, 1.86), r), ((x, front - 0.01, 1.95), r * 1.9), ((x, front - 0.01, 2.15), r * 1.9), ((x, front - 0.01, 2.24), r)], P.flat('#d6c08a', name='wildSplice'), n=6, side_ref=(1, 0, 0))
    m.box((-1.5, -1.45, 0), (1.5, -0.95, 0.3), P.stone(0.9, 0.42, hexcol='#6f776f'), skip=('bottom',))
    m.box((-1.9, -1.0, 0), (1.9, 0.9, 0.12), P.stone(0.9, 0.42, hexcol='#6f776f'), skip=('bottom',))
    cols += [((-1.5, -1.45, 0), (1.5, -0.95, 0.3)), ((-1.9, -1.0, 0), (1.9, 0.9, 0.12))]
    if lod == 0:
        m.lathe([(0, 0), (0.05, 0), (0.11, 0.035), (0.1, 0.037), (0.05, 0.012), (0, 0.012)], P.flat('#c9bfa6', name='wildBowl'), n=11, smooth=False, M=Matrix.Translation((0.95, -1.2, 0.3)))
        m.lathe([(0.088, 0.03), (0, 0.03)], G.dot('#eef0ea'), n=11, smooth=False, M=Matrix.Translation((0.95, -1.2, 0.3)), hint=(0, 0, 1))
    return L._out(m, cols, 3.95, points=[_pt('stand', (0, -2.0, 0), 180), _pt('hook', (2.14, -0.5, 2.6)), _pt('knot', (-1.945, -0.5, 1.3)), _pt('saucer', (0.95, -1.2, 0.33)), _pt('seat', (0, -1.2, 0.3))])


# -- the Hall of Level Water -------------------------------------------------------------------------------------------------------------
# Water stands at height 0 when nobody has touched a sluice. Each floor below it is a point, `floor`, so that the tide can be set to clear it.

def _white(spec, lod):
    look, m, rnd, cols = _begin(spec, lod)
    look.tile = fens.SLATE
    look.frame = P.timber('#5a5f5c')
    return look, m, rnd, cols, fens._stones(), P.timber('#5a5f5c')


def _tidemarks(m, half, z0, lod, at=(0, 0)):
    """The lines the water left on white walls, a hand apart, one for each year it stood."""
    if lod:
        return
    mark = P.flat('#7d8f88', name='wildTide')
    (a, b), (x, y) = half, at
    for k in range(4):
        z, e = z0 + 0.16 * k, 0.018
        for s in (-1, 1):
            m.box((x - a - e, y + s * (b + e / 2) - e / 2, z), (x + a + e, y + s * (b + e / 2) + e / 2, z + 0.03), mark)
            m.box((x + s * (a + e / 2) - e / 2, y - b - e, z + 0.002), (x + s * (a + e / 2) + e / 2, y + b + e, z + 0.028), mark)


def _slab(m, cols, lo, hi, z, thick, mat):
    box = ((lo[0], lo[1], z - thick), (hi[0], hi[1], z))
    m.box(*box, mat)
    cols.append(box)


def _inner_stair(m, cols, x0, x1, y, z0, z1, way, mat, lod):
    """A stair of stone inside a tower, going up along Y from y at height z0."""
    n = max(2, round((z1 - z0) / 0.25))
    for k in range(n):
        z = z0 + (z1 - z0) * (k + 1) / n
        a, b = y + way * 0.29 * k, y + way * 0.29 * (k + 1)
        box = ((x0, min(a, b), z - 0.3), (x1, max(a, b), z))
        if lod == 0:
            m.box(*box, mat)
        cols.append(box)
    return y + way * 0.29 * n


def level_gate(spec, lod=0):
    """The gate tower of the sect that sank: its arch is under water but for the crown of it, a boat can be rowed through, and the room above the arch is
    dry. Its floor is at 1.5."""
    look, m, rnd, cols, S, wood = _white(spec, lod)
    a, b, up = 5.2, 3.2, 1.5
    for s in (-1, 1):
        lo, hi = (min(s * 1.9, s * a), -b, -6.0), (max(s * 1.9, s * a), b, up - 0.3)
        m.box(lo, hi, S.face, skip=('bottom',))
        cols.append((lo, hi))
    k = (9, 6, 4)[lod]  # the arch, as deep as the tower
    for y0, y1 in ((-b, b),):
        pts = [(1.9 * math.cos(math.pi * i / k), -0.75 + 1.55 * math.sin(math.pi * i / k)) for i in range(k + 1)]
        for i in range(k):
            (xa, za), (xb, zb) = pts[i], pts[i + 1]
            for y, h in ((y0, -1), (y1, 1)):
                m.add([(xa, y, za), (xb, y, zb), (xb, y, up - 0.3), (xa, y, up - 0.3)], [(0, 1, 2, 3)], S.face, smooth=False, hint=(0, h, 0))
            m.add([(xa, y0, za), (xb, y0, zb), (xb, y1, zb), (xa, y1, za)], [(0, 1, 2, 3)], S.dark, smooth=False, hint=lambda c: Vector((-c.x, 0, -0.75 - c.z - 0.01)))
    _slab(m, cols, (-a - 0.25, -b - 0.25), (a + 0.25, b + 0.25), up, 0.3, S.dressed)
    _tidemarks(m, (a, b), 0.1, lod)
    _room(m, cols, (-a + 0.5, -b + 0.4), (a - 0.5, b - 0.4), up, up + 3.0, P.flat(fens.WHITE, name='fenWhite', bands=True), wood, lod, [('F', 0, 1.5, 0, 2.3), ('F', -3.0, 1.0, 1.0, 2.0), ('F', 3.0, 1.0, 1.0, 2.0), ('B', -2.4, 1.2, 0.9, 2.0), ('B', 2.4, 1.2, 0, 2.2)], t=0.24, r=0.14)
    top = L._hip(m, look, (0, 0), (a - 0.5, b - 0.4), up + 3.12, 1.3, 2.3, lod, lift=0.6, horn=0.9, ball=False)
    if lod < 2:
        m.box((-1.5, -b - 0.12, up + 2.45), (1.5, -b + 0.35, up + 3.0), wood['X'])  # its board, washed blank
        m.box((-1.35, -b - 0.14, up + 2.53), (1.35, -b - 0.115, up + 2.92), P.flat('#9fb0a8', name='wildWashed'))
    if lod == 0:
        cut = P.flat('#46565f', name='wildYearCut')
        for k in range(52):  # one for every year, a hand above the last, whose turn it was to look
            zz = 1.02 - 0.13 * k
            m.box((-2.75, -b - 0.012, zz), (-2.1, -b + 0.01, zz + 0.014), cut)
            for q in range(1 + (k * 3) % 3 + (k > 0)):
                m.box((-3.0 - 0.1 * q, -b - 0.011, zz - 0.01), (-2.94 - 0.1 * q, -b + 0.01, zz + 0.05), cut)
        P.ladder(m, (2.4, b + 0.2, -0.5), (2.4, b - 0.12, up + 0.05), 0.7, wood, rungs=6)
        for x in (-3.8, 3.6):  # they went on sweeping the floors
            P.pole(m, (x, 2.3, up), (x + 0.12, 2.52, up + 1.55), 0.018, P.timber(PALE)['Z'], n=5)
            m.lathe([(0.17, 0), (0.09, 0.32), (0.02, 0.42)], P.flat('#b59a5e', name='wildStraw', scale=9, depth=0.2), n=7, smooth=False, M=Matrix.Translation((x, 2.3, up)))
    return L._out(m, cols, top, points=[_pt('boat', (0, -b - 1.6, 0), 0), _pt('door', (0, -b - 0.1, up)), _pt('floor0', (0, 0, up)), _pt('under', (0, 0, -5.5)), _pt('marks', (-2.6, -b - 0.9, 0), 0), _pt('ladder', (2.4, b + 0.8, 0), 180), _pt('stand', (-2.0, 0.8, up))])


def level_bell(spec, lod=0):
    """The bell hall: twelve columns, a roof of two eaves and no walls. A gallery goes round it just over the water, at 0.35, and a bridge from that to a pier in the
    middle, where one mat lies under the bell and has never been wet. The floor where the others stood is at -3.4, down in the water."""
    look, m, rnd, cols, S, wood = _white(spec, lod)
    a, b, low, g, eave = 6.4, 5.2, -3.4, 0.35, 5.3
    _slab(m, cols, (-a - 1.0, -b - 1.0), (a + 1.0, b + 1.0), low, 2.2, S.face)
    spots = [(x, y) for x in (-a, -a / 3, a / 3, a) for y in (-b, b)] + [(x, y) for x in (-a, a) for y in (-b / 3, b / 3)]
    for x, y in spots:
        m.lathe([(0.42, low), (0.42, low + 0.16), (0.3, low + 0.3), (0.26, g), (0.24, eave)], S.dressed, n=(12, 8, 5)[lod], smooth=lod == 0, M=Matrix.Translation((x, y, 0)))
        cols.append(((x - 0.25, y - 0.25, low), (x + 0.25, y + 0.25, eave)))
    for s in (-1, 1):  # the gallery
        y0, y1 = sorted((s * (b - 0.9), s * (b + 1.1)))
        x0, x1 = sorted((s * (a - 0.9), s * (a + 1.1)))
        _slab(m, cols, (-a - 1.1, y0), (a + 1.1, y1), g, 0.26, S.dressed)
        _slab(m, cols, (x0, -b + 0.9), (x1, b - 0.9), g, 0.26, S.dressed)
        if s > 0:
            rail(m, cols, (-a + 0.95, b - 0.85), (a - 0.95, b - 0.85), g, wood, lod)
        else:
            rail(m, cols, (-a + 0.95, -b + 0.85), (-1.0, -b + 0.85), g, wood, lod)
        rail(m, cols, (s * (a - 0.85), -b + 0.95), (s * (a - 0.85), b - 0.95), g, wood, lod)
        m.box((s * a - 0.15, -b - 0.2, eave - 0.33), (s * a + 0.15, b + 0.2, eave - 0.02), wood['Y'])
        m.box((-a - 0.2, s * b - 0.16, eave - 0.35), (a + 0.2, s * b + 0.16, eave), wood['X'])
    # the pier under the bell, and the way to it
    m.lathe([(2.1, low), (1.9, g - 0.26), (2.05, g - 0.25), (2.05, g), (0, g)], S.dressed, n=(20, 12, 8)[lod], smooth=False)
    cols.append(((-1.7, -1.7, low), (1.7, 1.7, g)))
    m.box((-0.75, -b + 0.9, g - 0.24), (0.75, -1.8, g - 0.015), S.dressed)
    cols.append(((-0.75, -b + 0.9, g - 0.24), (0.75, -1.6, g - 0.015)))
    end = _inner_stair(m, cols, 1.8, 3.4, -b + 0.9 + 0.29 * 15, low, g, -1, S.dressed, lod)
    mid = L._hip(m, look, (0, 0), (a, b), eave, 1.5, 1.2, lod, top=(a - 2.2, b - 2.2), lift=0.6, horn=0.9, ball=False)
    if lod < 2:
        m.box((-a + 2.3, -b + 2.3, mid - 0.4), (a - 2.3, b - 2.3, mid + 1.0), P.flat(fens.WHITE, name='fenWhite', bands=True), skip=('bottom', 'top'))
    top = L._hip(m, look, (0, 0), (a - 2.2, b - 2.2), mid + 0.95, 1.2, 2.0, lod, lift=0.6, horn=0.9, ball=False)
    for y in (-0.6, 0.6):
        m.box((-a, y - 0.17, eave - 0.36), (a, y + 0.17, eave - 0.01), wood['X'])
    m.box((-0.2, -b, eave - 0.03), (0.2, b, eave + 0.28), wood['Y'])
    br, green = P.flat(W.BRONZE, name='wildBronze', bands=True), P.flat(W.VERDI, name='wildVerdigris', bands=True)
    n = (24, 14, 8)[lod]
    M = Matrix.Translation((0, 0, eave - 0.62))
    m.lathe([(0, 0), (0.42, -0.05), (0.72, -0.24), (0.86, -0.75), (0.9, -1.45)], br, n=n, M=M)
    m.lathe([(0.9, -1.45), (0.95, -2.0), (1.12, -2.5), (1.12, -2.6), (1.0, -2.6), (0.84, -2.0), (0.78, -0.75), (0, -0.28)], green, n=n, M=M)
    if lod < 2:
        for z, r in ((-0.62, 0.84), (-1.42, 0.9), (-2.1, 0.97)):
            m.lathe([(r - 0.02, z + 0.04), (r + 0.05, z + 0.03), (r + 0.05, z - 0.03), (r - 0.02, z - 0.04)], br, n=n, M=M)
        m.tube([((0.2 * math.cos(q), 0, eave - 0.6 + 0.26 * math.sin(q)), 0.06) for q in (math.pi * i / 8 for i in range(9))], br, n=6, side_ref=(0, 1, 0))
        for x in (-2.2, -3.6):  # the beam it is struck with, slung ready
            rope(m, (x, 0, eave - 0.05), (x, 0, 2.75), 0.03, 0, lod)
        P.pole(m, (-4.1, 0, 2.65), (-1.25, 0, 2.65), 0.12, wood['X'], n=8)
        rope(m, (-4.0, 0, 2.6), (-4.3, 0, 1.4), 0.016, 0, lod)
        mat = P.flat('#b59a5e', name='wildStraw', scale=9, depth=0.2)
        m.box((-0.5, -0.8, g), (0.5, 0.75, g + 0.025), mat, skip=('bottom',))
        for y in (-0.8, 0.73):
            m.box((-0.51, y - 0.03, g), (0.51, y + 0.05, g + 0.032), G.dot('#46565f'), skip=('bottom',))
    cols.append(((-1.1, -1.1, eave - 3.2), (1.1, 1.1, eave - 0.6)))
    return L._out(m, cols, top, points=[_pt('gallery', (0, -b - 0.6, g)), _pt('mat', (0, 0, g + 0.03)), _pt('floor1', (0, -3.2, low)), _pt('strike', (-5.9, 0, g), 90), _pt('bell', (0, 0, eave - 2.0)), _pt('boat', (0, -b - 2.4, 0)), _pt('stairTop', (2.6, end + 0.3, g), 0)])


def level_scripture(spec, lod=0):
    """The scripture tower: three floors one stands on. The top one, at 2.2, never got wet, and somebody still sweeps it. The next, at -1.6, and the lowest,
    at -5.4, come out of the water as the sluices are opened; the shelves there have books that can still be read."""
    look, m, rnd, cols, S, wood = _white(spec, lod)
    floors, white = (2.2, -1.6, -5.4), P.flat(fens.WHITE, name='fenWhite', bands=True)
    _slab(m, cols, (-5.6, -5.6), (5.6, 5.6), floors[2], 1.4, S.face)
    halves = (4.0, 4.5, 5.0)
    for k, z in enumerate(floors):
        a, h = halves[k], (3.2, 3.55, 3.55)[k]
        holes = [('F', 0, 1.4, 0, 2.3)] + [(s, e * a * 0.5, 0.9, 1.0, 2.1) for s in 'LRB' for e in (-1, 1)] if k == 0 else [('F', 0, 1.6, 0, 2.5)] + [(s, 0, 1.0, 1.2, 2.2) for s in 'LR']
        _room(m, cols, (-a, -a), (a, a), z, z + h, white if k == 0 else S.face, wood, lod, holes, t=0.26, r=0.15)
        if k < 2:  # its floor, with a well for the stair
            w = halves[k + 1] + (0.8 if k == 0 else 0.6)
            _slab(m, cols, (-w, -w), (w, 0.9), z, 0.25, S.dressed)
            _slab(m, cols, (-w, 3.05), (w, w), z, 0.25, S.dressed)
            _slab(m, cols, (-w, 0.9), (-3.6, 3.05), z, 0.25, S.dressed)
            _slab(m, cols, (0.95, 0.9), (w, 3.05), z, 0.25, S.dressed)
            if lod < 2:
                rail(m, cols, (-3.55, 0.82), (0.9, 0.82), z, wood, lod)
            low = floors[k + 1]
            n = 15
            for i in range(n):  # up along X inside the well, against the back
                zz = low + (z - low) * (i + 1) / n
                x0 = 0.85 - 0.29 * i
                box = ((x0 - 0.3, 1.25 if k else 1.2, zz - 0.3), (x0, 2.75 if k else 2.7, zz))
                if lod == 0:
                    m.box(*box, S.dressed)
                cols.append(box)
    _tidemarks(m, (halves[1], halves[1]), 0.15, lod)
    if lod < 2:
        for s in (-1, 1):
            rail(m, cols, (s * 5.15, -5.15), (s * 5.15, 5.15), floors[0], wood, lod, every=2.1)
        rail(m, cols, (-5.1, 5.18), (5.1, 5.18), floors[0], wood, lod, every=2.1)
        for s in (-1, 1):
            rail(m, cols, (s * 1.3, -5.18), (s * 5.1, -5.18), floors[0], wood, lod)
    top = L._hip(m, look, (0, 0), (4.0, 4.0), floors[0] + 3.32, 1.5, 3.3, lod, lift=0.7, horn=1.0, ball=True)
    if lod == 0:
        books = [G.dot(c) for c in ('#3f5a6e', '#7a6a42', '#5f5a6b', '#b9ad92')]
        for k, z in enumerate(floors):
            a = halves[k] - 0.32
            for s in (-1, 1):
                x0, x1 = sorted((s * a, s * (a - 0.5)))
                for y0, y1 in ((-2.9, -0.55), ):
                    m.box((x0, y0, z), (x1, y0 + 0.08, z + 2.1), wood['Z'], skip=('bottom',))
                    m.box((x0, y1 - 0.08, z), (x1, y1, z + 2.1), wood['Z'], skip=('bottom',))
                    for i in range(5):
                        h = z + 0.1 + 0.48 * i
                        m.box((x0, y0 + 0.08, h - 0.05), (x1, y1 - 0.08, h), wood['Y'])
                        if i == 4:
                            continue
                        at = y0 + 0.14
                        while at < y1 - 0.3:
                            w = rnd.uniform(0.14, 0.34)
                            if rnd.random() < (0.82, 0.5, 0.32)[k]:
                                m.box((x0 + 0.06, at, h), (x1 - 0.05, min(at + w, y1 - 0.12), h + rnd.uniform(0.1, 0.3)), books[rnd.randrange(4)], skip=('bottom',))
                            at += w + 0.02
                    cols.append(((x0, y0, z), (x1, y1, z + 2.1)))
        _table(m, cols, (-0.9, -1.2), (0.9, -0.4), floors[0], 0.4, wood['X'], wood, lod)
        zt, page = floors[0] + 0.4, P.flat('#cfc09a', name='wildSwollen', bands=True)  # a book the size of a loaf, open on a drying rack, husks under it for the damp
        for x in (-0.42, 0.42):
            for y in (-1.0, -0.6):
                m.box((x - 0.02, y - 0.02, zt), (x + 0.02, y + 0.02, zt + 0.24), wood['Z'], skip=('bottom', 'top'))
        for k in range(7):
            P.pole(m, (-0.46, -1.02 + 0.075 * k, zt + 0.25), (0.46, -1.02 + 0.075 * k, zt + 0.25), 0.01, wood['X'], n=4)
        for s in (-1, 1):
            m.add([(s * a, y, zt + 0.262 + h) for y in (-0.98, -0.62) for a, h in ((0.0, 0.0), (0.34, 0.0), (0.33, 0.05), (0.2, 0.16), (0.08, 0.15), (0.0, 0.06))], [(0, 1, 2, 3, 4, 5), (6, 7, 8, 9, 10, 11), (1, 2, 8, 7), (2, 3, 9, 8), (3, 4, 10, 9), (4, 5, 11, 10), (0, 1, 7, 6)], page, smooth=False)
        P.ball(m, (0.17, -0.8, zt + 0.43), 0.1, S.dark, n=8, rings=5, squash=(1.2, 1, 0.4))
        _bowl(m, (0.0, -0.8, zt), 0.16, P.flat('#c9bfa6', name='wildBowl'), 10)
        m.lathe([(0.12, 0.08), (0, 0.11)], P.flat('#d0b878', name='wildHusk'), n=10, smooth=False, M=Matrix.Translation((0.0, -0.8, zt)), hint=(0, 0, 1))
        P.pole(m, (2.8, 3.3, floors[0]), (2.95, 3.6, floors[0] + 1.55), 0.018, P.timber(PALE)['Z'], n=5)
        m.lathe([(0.17, 0), (0.09, 0.32), (0.02, 0.42)], P.flat('#b59a5e', name='wildStraw', scale=9, depth=0.2), n=7, smooth=False, M=Matrix.Translation((2.8, 3.3, floors[0])))
        P.lantern(m, (0, -0.8, floors[0] + 2.7), r=0.2, paper=kits.LANTERN_CREAM)
        rope(m, (0, -0.8, floors[0] + 2.7), (0, -0.8, floors[0] + 3.7), 0.01)
    return L._out(m, cols, top, points=[_pt('boat', (0, -6.6, 0)), *[_pt(f'floor{k}', (0, -2.4, z)) for k, z in enumerate(floors)], _pt('seat', (0, -0.1, floors[0])), _pt('book', (0, -0.8, floors[0] + 0.8)), _pt('shelf', (3.0, -1.7, floors[0]), 90), _pt('sweeper', (2.2, 1.6, floors[0]), 200), _pt('light', (0, -0.8, floors[0] + 2.4))])


def level_cells(spec, lod=0):
    """A row of six monks' cells with one roof. Their floors are at -1.9 and their lintels at 0.5, so that when the water is high one looks in through the top
    hand of a doorway; when it is down each has its bed of stone, its shelf and its bowl."""
    look, m, rnd, cols, S, wood = _white(spec, lod)
    a, b, z, h, w = 9.0, 2.3, -1.9, 3.0, 3.0
    _slab(m, cols, (-a - 0.5, -b - 2.2), (a + 0.5, b + 0.4), z, 2.6, S.face)
    _room(m, cols, (-a, -b), (a, b), z, z + h, P.flat(fens.WHITE, name='fenWhite', bands=True), wood, lod, [('F', -7.5 + w * k, 1.05, 0, 2.4) for k in range(6)] + [('B', -7.5 + w * k, 0.6, 1.7, 2.3) for k in range(6)], t=0.24, r=0.14)
    _tidemarks(m, (a, b), 0.1, lod)
    if lod < 2:
        for k in range(1, 6):
            box = ((-a + w * k - 0.1, -b + 0.2, z), (-a + w * k + 0.1, b - 0.2, z + h))
            m.box(*box, S.dark)
            cols.append(box)
    for k in range(7):
        x = -a + w * k
        m.lathe([(0.24, z), (0.17, z + 0.2), (0.15, z + h)], S.dressed, n=(10, 7, 4)[lod], smooth=lod == 0, M=Matrix.Translation((x, -b - 1.6, 0)))
        cols.append(((x - 0.16, -b - 1.76, z), (x + 0.16, -b - 1.44, z + h)))
    m.box((-a - 0.3, -b - 1.72, z + h - 0.02), (a + 0.3, -b - 1.48, z + h + 0.22), wood['X'])
    top = L._hip(m, look, (0, -0.8), (a, b + 0.8), z + h + 0.12, 0.9, 1.9, lod, lift=0.5, horn=0.8, ball=False)
    if lod == 0:
        for k in range(6):
            x = -a + w * k
            m.box((x + 0.3, 1.0, z), (x + w - 0.3, 2.04, z + 0.42), S.dressed, skip=('bottom',))
            cols.append(((x + 0.3, 1.0, z), (x + w - 0.3, 2.04, z + 0.42)))
            m.box((x + 0.12, -1.2, z + 1.15), (x + 0.42, 0.2, z + 1.2), wood['Y'])
            _bowl(m, (x + 0.27, -0.9 + 0.2 * (k % 4), z + 1.2), 0.09, P.flat('#c9bfa6', name='wildBowl'))
            for q in (0, 1):
                xx = x + 0.75 + 0.75 * q
                M = Matrix.Translation((xx, 1.55, z + 0.54)) @ Matrix.Rotation(math.pi / 2, 4, 'Y') @ Matrix.Translation((0, 0, -0.32))
                m.lathe([(0, 0.0), (0.115, 0.0), (0.12, 0.02), (0.12, 0.62), (0.115, 0.64), (0, 0.64)], P.flat('#b59a5e', name='wildStraw', scale=9, depth=0.2), n=10, smooth=False, M=M)
                lash(m, (xx - 0.03, 1.55, z + 0.54), (xx + 0.03, 1.55, z + 0.54), 0.122, lod)
                P.ball(m, (xx, 1.42, z + 0.56), 0.028, W.ropemat(), n=5, rings=4)
    return L._out(m, cols, top, points=[_pt('boat', (0, -5.6, 0)), *[_pt(f'cell{k}', (-7.5 + w * k, 0.2, z)) for k in range(6)], _pt('floor1', (0, -3.2, z))])


def level_kitchen(spec, lod=0):
    """The kitchen, which went down at one corner and leans with its chimney. Its upper side is dry enough for the row of pots that is still kept there."""
    look, m, rnd, cols, S, wood = _white(spec, lod)
    a, b, z, h = 4.4, 3.2, -0.6, 2.9
    m.box((-a - 0.5, -b - 0.5, z - 2.5), (a + 0.5, b + 0.5, z), S.face)
    m.box((-a - 0.45, -b - 0.45, z - 0.02), (a + 0.45, b + 0.45, z + 0.03), S.dressed)
    _room(m, cols, (-a, -b), (a, b), z, z + h, P.flat(fens.WHITE, name='fenWhite', bands=True), wood, lod, [('F', -1.2, 1.5, 0, 2.3), ('F', 2.4, 1.2, 0.9, 1.9), ('L', 0, 1.2, 0.9, 1.9)], t=0.24, r=0.14)
    _tidemarks(m, (a, b), z + 0.7, lod)
    top = L._hip(m, look, (0, 0), (a, b), z + h + 0.12, 1.0, 2.2, lod, lift=0.5, horn=0.8, ball=False)
    m.taper((3.2, 2.2), z, z + 6.2, (1.3, 1.1), (0.9, 0.8), S.face)
    m.box((2.6, 1.68, z + 6.2), (3.8, 2.72, z + 6.42), S.dressed)
    if lod < 2:
        m.box((0.2, 1.75, z + 0.03), (2.6, 2.95, z + 0.85), S.face)
        for x in (0.8, 1.9):
            m.lathe([(0.3, 0), (0.42, 0.14), (0.46, 0.16), (0.36, 0.16), (0.24, 0.05), (0, 0.05)], W.iron(), n=12, smooth=False, M=Matrix.Translation((x, 2.35, z + 0.85)))
            m.box((x - 0.2, 1.735, z + 0.15), (x + 0.2, 1.8, z + 0.5), G.dot('#1f1a18'))
    if lod == 0:
        m.box((-3.8, 2.55, z + 1.3), (-0.4, 2.95, z + 1.36), wood['X'])
        for k in range(7):
            P.jar(m, (-3.5 + 0.48 * k, 2.74, z + 1.36), 0.3 + 0.06 * (k % 3))
        for x in (-3.6, -0.6):
            m.strut((x, 2.94, z + 0.95), (x, 2.62, z + 1.3), 0.06, 0.06, wood['Z'])
        _table(m, cols, (-3.2, -0.6), (-1.4, 0.5), z + 0.03, 0.78, wood['X'], wood, lod)
    T = Matrix.Translation((0, 0, -0.35)) @ Matrix.Rotation(math.radians(8), 4, 'Y') @ Matrix.Rotation(math.radians(-3), 4, 'X')
    fens._tilt(m, T)
    n = 9  # its floor, tilted: a strip at a time
    cols = [((lo[0], lo[1], (T @ Vector(((lo[0] + hi[0]) / 2, 0, lo[2]))).z), (hi[0], hi[1], (T @ Vector(((lo[0] + hi[0]) / 2, 0, hi[2]))).z)) for lo, hi in cols]
    for k in range(n):
        x0, x1 = -a - 0.4 + (2 * a + 0.8) * k / n, -a - 0.4 + (2 * a + 0.8) * (k + 1) / n
        cols.append(((x0, -b - 0.4, -3.5), (x1, b + 0.4, (T @ Vector(((x0 + x1) / 2, 0, z + 0.03))).z)))
    return L._out(m, cols, top + 1, points=[_pt('boat', (-1.2, -5.0, 0)), _pt('door', tuple(T @ Vector((-1.2, -b, z)))), _pt('floor0', tuple(T @ Vector((-2.0, 1.2, z + 0.03)))), _pt('smoke', tuple(T @ Vector((3.2, 2.2, z + 6.5))))])


def level_roof(spec, lod=0):
    """One roof of the forty: a hall sunk to its eaves, a ridge to walk along, some of its tiles gone and a hole one can look down through."""
    look, m, rnd, cols, S, wood = _white(spec, lod)
    a, b, z = 5.0, 3.0, 0.15
    top = L._hip(m, look, (0, 0), (a, b), z + 0.35, 1.1, 2.4, lod, lift=0.5, horn=0.9, ball=False)
    m.box((-a, -b, -4.5), (a, b, z + 0.3), S.face, skip=('bottom', 'top'))
    _tidemarks(m, (a, b), -0.4, lod)
    if lod < 2:
        dark = G.dot('#141b1e')
        T = Matrix.Translation((2.0, -1.55, z + 1.42)) @ Matrix.Rotation(math.radians(33), 4, 'X')
        m.add([(-0.7, -0.45, 0.17), (-0.2, -0.62, 0.17), (0.55, -0.5, 0.17), (0.75, 0.1, 0.17), (0.3, 0.55, 0.17), (-0.5, 0.42, 0.17)], [(0, 1, 2, 3, 4, 5)], dark, smooth=False, M=T, hint=(0, -0.5, 1))
        for k, (x, y, an) in enumerate(((-0.75, -0.2, 70), (0.1, -0.62, 8), (0.72, -0.25, 100), (0.5, 0.45, 40), (-0.2, 0.52, -10))):
            m.box((-0.32, -0.06, 0.1), (0.32, 0.06, 0.24), wood['X'], M=T @ Matrix.Translation((x, y, 0)) @ kit.rot_z(an))
        P.ball(m, (-3.2, -1.9, z + 1.2), 0.5, P.flat(mire.MOSS, name='mireMoss'), n=8, rings=5, squash=(1.5, 1, 0.35))
    steps = 6
    for k in range(steps):
        t = (k + 0.5) / steps
        cols.append(((-(a + 1.0) + (b + 1.0) * t, -(b + 1.0) * (1 - t), -1.0), ((a + 1.0) - (b + 1.0) * t, (b + 1.0) * (1 - t), z + 0.1 + (top - z - 0.5) * t)))
    return L._out(m, cols, top, points=[_pt('ridge', (0, 0, top - 0.25)), _pt('boat', (0, -5.4, 0)), _pt('hole', (2.0, -1.55, z + 1.7))])


def level_sluice(spec, lod=0):
    """One of three sluices: a wall across a channel with a slot in it, a frame of stone over the slot, a drum to raise the gate by. The gate is
    `levelSluiceGate`, hung in the slot; up by 2.4 m it is open. Water goes out toward -Y."""
    _, m, rnd, cols, S, wood = _white(spec, lod)
    for s in (-1, 1):
        lo, hi = (min(s * 1.25, s * 6.0), -1.1, -6.5), (max(s * 1.25, s * 6.0), 1.1, 0.7)
        m.box(lo, hi, S.face, skip=('bottom',))
        cols.append((lo, hi))
        m.box((lo[0] - (0.0 if s > 0 else 0.12), -1.25, 0.7), (hi[0] + (0.12 if s > 0 else 0.0), 1.25, 0.92), S.dressed)
        cols.append(((lo[0], -1.25, 0.7), (hi[0], 1.25, 0.92)))
        m.box((s * 1.6 - 0.35, -0.42, 0.9), (s * 1.6 + 0.35, 0.42, 4.1), S.dressed, skip=('bottom',))
        cols.append(((s * 1.6 - 0.35, -0.42, 0.9), (s * 1.6 + 0.35, 0.42, 4.1)))
        if lod < 2:
            m.box((s * 1.6 - 0.42, -0.5, 2.0), (s * 1.6 + 0.42, 0.5, 2.18), S.dark)
            fens._stone_lantern(m, (s * 4.6, 0, 0.92), 1.5, lod)
            m.box((s * 1.28 - 0.06, -0.24, -6.0), (s * 1.28 + 0.06, -0.14, 0.9), W.iron())
            m.box((s * 1.28 - 0.06, 0.14, -6.0), (s * 1.28 + 0.06, 0.24, 0.9), W.iron())
    m.box((-2.3, -0.5, 4.1), (2.3, 0.5, 4.5), S.dressed)
    P.roof(m, (2.9, 1.0), (2.0, 0.0), 4.45, 5.2, P.tile_mats(fens.SLATE), lift=0.2, cover='courses', courses=(4, 2, 1)[lod], horns=lod < 2)
    m.box((-1.25, -1.25, 0.72), (1.25, -0.42, 0.9), wood['X'])  # a bridge of two boards over the slot
    m.box((-1.25, 0.42, 0.72), (1.25, 1.25, 0.9), wood['X'])
    cols += [((-1.25, -1.25, 0.72), (1.25, -0.42, 0.9)), ((-1.25, 0.42, 0.72), (1.25, 1.25, 0.9))]
    m.box((-1.25, -0.9, -6.5), (1.25, 0.9, -6.0), S.dark)
    if lod < 2:
        br = P.flat(W.BRONZE, name='wildBronze', bands=True)
        for s in (-1, 1):
            m.box((s * 0.55 - 0.05, -0.1, 3.55), (s * 0.55 + 0.05, 0.1, 4.12), br)
    return L._out(m, cols, 5.3, points=[_pt('gate', (0, 0, 0)), _pt('wheel', (0, 0, 3.35), 90), _pt('stand', (0, -0.85, 0.9), 180), _pt('raise', (0, 0, 2.4)), _pt('out', (0, -2.2, -3.0))])


def level_sluice_gate(m, spec):
    """The sluice's gate, 2.5 m wide and 6 deep, its top at the origin. Raise it 2.4 m and the water goes. Two rings at the top take the rope, and there is
    a level cut across it, still true."""
    br, green, wood = P.flat(W.BRONZE, name='wildBronze', bands=True), P.flat(W.VERDI, name='wildVerdigris', bands=True), P.timber('#5a5f5c')
    m.box((-1.24, -0.1, -5.95), (1.24, 0.1, 0.0), wood['Z'])
    for z in (-0.35, -2.0, -3.7, -5.4):
        m.box((-1.24, -0.135, z - 0.14), (1.24, 0.135, z + 0.14), green if z < -1 else br)
        for x in (-1.0, -0.33, 0.33, 1.0):
            for s in (-1, 1):
                P.ball(m, (x, s * 0.135, z), 0.05, br, n=6, rings=4)
    for s in (-1, 1):
        m.box((-0.8, s * 0.106 - 0.004, -1.2), (0.8, s * 0.106 + 0.004, -1.16), P.flat('#d6dcd2', name='wildLevel'))
        m.tube([((s * 0.55 + 0.1 * math.cos(a), 0, 0.09 + 0.1 * math.sin(a)), 0.024) for a in (TAU * k / 10 for k in range(11))], br, n=5, side_ref=(0, 1, 0))


# -- Whitepan ---------------------------------------------------------------------------------------------------------------------------

def long_kiln(spec, lod=0):
    """A long kiln: nine chambers going up a bank like a caterpillar, each a little higher than the last, with a small door of its own at +X; a firebox at the low end (-Y) and a
    chimney at the top. It is cold. `open`: the one that is being unpacked, its fourth chamber open, straw in there, and bowls on a bench outside."""
    _, m, rnd, cols = _begin(spec, lod)
    unpack = spec.get('open')
    brick, clay, white, dark = P.stone(0.34, 0.13, hexcol='#a07a5c'), P.flat('#9a7a5e', name='wildKilnClay', bands=True), P.flat('#dcd6c6', name='wildSlipWhite'), G.dot('#1f1a18')
    long_, count, rise = 18.0, 9, 0.38
    each, R = long_ / count, 1.72
    n, parts = (14, 8, 5)[lod], (6, 3, 1)[lod]
    zs = [rise * k for k in range(count)]
    inside = P.flat('#5b4438', name='wildKilnIn')

    def arch(y, z, r):
        return [(r * 1.04 * math.cos(math.pi * i / n), y, z + r * 1.14 * math.sin(math.pi * i / n) ** 0.8 + 0.2) for i in range(n + 1)]
    for c in range(count):
        y0, z = -long_ / 2 + each * c, zs[c]
        rings = []
        for j in range(parts + 1):
            t = j / parts
            rings.append(arch(y0 + each * t, z, R * (0.86 + 0.17 * math.sin(math.pi * min(1, max(0, t))) ** 0.55) if parts > 1 else R))
        v = [p for ring in rings for p in ring]
        hole = unpack and c == 3
        f = []
        for j in range(parts):
            for i in range(n):
                if hole and lod < 2 and 0 < j < parts - 1 + (parts == 3) and i < n * 0.3:
                    continue
                f.append((j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i))
        m.add(v, f, clay, smooth=lod == 0, hint=lambda q: Vector((q.x, 0, 0.6)))
        for ring, h in ((rings[0], -1), (rings[-1], 1)):  # the shoulders between one and the next
            m.add(ring, [tuple(range(n + 1))], clay if 0 < c < count - 1 else brick, smooth=False, hint=(0, h, 0))
        ym, x = y0 + each / 2, R * 1.03 * 1.04
        # its door: a brick frame, bricked up and daubed, or open
        for s in (-1, 1):
            m.box((x - 0.42, ym + s * 0.42 - 0.11, z - 0.5), (x + 0.14, ym + s * 0.42 + 0.11, z + 1.02), brick, skip=('bottom',))
        m.box((x - 0.5, ym - 0.56, z + 1.02), (x + 0.17, ym + 0.56, z + 1.2), brick)
        if hole:
            m.box((-0.9, ym - 0.75, z + 0.02), (x + 0.1, ym + 0.75, z + 0.12), inside)
            if lod < 2:
                w = [(px * 0.9, py, pz - 0.14) for px, py, pz in v]
                m.add(w, f, inside, smooth=False, hint=lambda q: Vector((-q.x, 0, -0.6)))
                m.box((-0.95, ym - 0.8, z + 0.1), (-0.85, ym + 0.8, z + 1.9), inside)
        else:
            m.box((x - 0.4, ym - 0.32, z - 0.4), (x + 0.05, ym + 0.32, z + 1.02), clay)
            if lod == 0:  # the hole to look in by, with its plug
                m.lathe([(0.075, 0), (0.06, 0.05), (0, 0.05)], dark if c % 2 else brick, n=8, smooth=False, M=Matrix.Translation((x + 0.045, ym, z + 0.72)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
        if lod == 0:  # a stoke hole on the crown of each, with a lid
            m.lathe([(0.17, 0), (0.15, 0.1), (0, 0.13)], brick, n=8, smooth=False, M=Matrix.Translation((-0.5, ym, z + R * 1.14 + 0.18)))
        cols.append(((-R * 1.05, y0, -0.8), (R * 1.05, y0 + each, z + 2.0)))
    for s in (-1, 1):  # the low walls that hold the bank it lies on, in steps
        for c in range(count):
            y0 = -long_ / 2 + each * c
            xs = sorted((s * (R * 0.8), s * (R * 1.04 + 0.3)))
            m.box((xs[0], y0 + 0.004, -0.7), (xs[1], y0 + each - 0.004, zs[c] + 0.18), brick, skip=('bottom',))
    for c in range(1, count) if lod < 2 else ():  # steps up along the doors, for whoever carries
        y0 = -long_ / 2 + each * c
        for h in (0, 1):
            zt = zs[c] - rise * 0.5 * (1 - h) + 0.02
            box = ((R * 1.04 + 0.3, y0 - 0.35 + 0.35 * h, -0.7), (R * 1.04 + 1.5, y0 + (0.0 if h == 0 else each - 0.35), zt))
            m.box(*box, P.stone(0.6, 0.3, hexcol='#8b8f80'), skip=('bottom',))
            cols.append(box)
    y = -long_ / 2
    m.box((-1.45, y - 0.95, -0.7), (1.45, y + 0.12, 1.4), brick, skip=('bottom',))  # the firebox
    cols.append(((-1.45, y - 0.95, -0.7), (1.45, y + 0.12, 1.4)))
    m.box((-0.42, y - 0.98, 0.2), (0.42, y - 0.93, 0.95), dark)
    if lod < 2:
        m.box((-0.62, y - 1.05, 0.95), (0.62, y - 0.85, 1.13), brick)
        for s in (-1, 1):
            m.box((s * 0.52 - 0.1, y - 1.05, -0.1), (s * 0.52 + 0.1, y - 0.85, 0.95), brick, skip=('bottom',))
        m.lathe([(0.55, 0), (0.35, 0.1), (0, 0.13)], P.flat('#8f8a82', name='wildAsh'), n=9, smooth=False, M=Matrix.Translation((0.2, y - 1.5, 0)))
    zc = zs[-1]
    m.taper((0, long_ / 2 + 0.5), zc - 1.6, zc + 4.8, (1.5, 1.3), (0.95, 0.85), brick)
    m.box((-0.58, long_ / 2 - 0.02, zc + 4.8), (0.58, long_ / 2 + 1.02, zc + 4.98), clay)
    cols.append(((-0.75, long_ / 2 - 0.1, zc - 1.6), (0.75, long_ / 2 + 1.15, zc + 4.8)))
    ym3 = -long_ / 2 + each * 3.5
    if lod == 0:
        def bowls(x, yy, z, high):  # a stack
            for i in range(high):
                _bowl(m, (x, yy, z + 0.055 * i), 0.13, white, 9)
        if unpack:
            straw = P.flat('#b59a5e', name='wildStraw', scale=9, depth=0.2)
            m.lathe([(0.6, 0), (0.48, 0.1), (0.3, 0.05), (0, 0.04)], straw, n=11, smooth=False, M=Matrix.Translation((0.45, ym3, zs[3] + 0.12)))  # where the cat is
            m.box((3.7, -5.6, 0), (4.5, -2.6, 0.5), P.timber(OLD)['Y'], skip=('bottom',))
            cols.append(((3.7, -5.6, 0), (4.5, -2.6, 0.5)))
            for i in range(12):
                bowls(3.95 + 0.36 * (i % 2), -5.35 + 0.48 * (i // 2), 0.5, 2 + i % 4)
            for i in range(18):  # the bricks that were its door
                m.box((-0.14, -0.065, 0), (0.14, 0.065, 0.078), P.flat('#a07a5c', name='wildBrick'), M=Matrix.Translation((R * 1.04 + 0.7 + 0.31 * (i % 3), ym3 - 0.74 + 0.02 * (i % 2), zs[3] + 0.02 + 0.08 * (i // 3))) @ kit.rot_z(rnd.uniform(-5, 5)))
        for i in range(4):  # split wood
            for q in range(5 - i):
                yy, x = y + 0.6, -3.2 + 0.26 * q + 0.13 * i
                log(m, rnd, (x, yy - 0.55, 0.12 + 0.22 * i), (x, yy + 0.55, 0.12 + 0.22 * i), 0.12, 1, r1=0.115, n=6)
        cols.append(((-3.4, y, 0), (-2.0, y + 1.2, 0.8)))
    return L._out(m, cols, zc + 5, points=[_pt('fire', (0, y - 1.8, 0), 180), _pt('mouth', (0, y - 1.0, 0.6)), _pt('smoke', (0, long_ / 2 + 0.5, zc + 5.1)), *[_pt(f'chamber{c}', (R * 1.04 + 0.9, y + each * (c + 0.5), zs[c] + 0.02), -90) for c in range(count)], _pt('nest', (0.45, ym3, zs[3] + 0.17), 90)])


# -- the Barrow That Floats ----------------------------------------------------------------------------------------------------------------

def floating_barrow(spec, lod=0):
    """The barrow that floats: an island of turf 60 m across on a raft of black trunks, a mound on it with a level shelf at the front where its door goes
    (`tombMouth` at the point `door`), a post for its anchor line and a crotch for its rudder. Its crew and its captain are in `barrowRooms`. Height 0 is the
    water; one walks the island as it is shaped."""
    _, m, rnd, cols = _begin(spec, lod)
    turf, dry, mud = P.flat('#64783f', name='wildTurf', scale=1.6, depth=0.2), P.flat('#77804a', name='wildTurfDry', scale=1.6, depth=0.2), P.flat('#4a4030', name='wildTurfMud', bands=True)
    n = (40, 24, 14)[lod]

    def high(x, y):
        q = math.hypot(x, y)
        a = math.atan2(y, x)
        rim = 28.6 + 1.1 * math.sin(3 * a + 0.7) + 0.7 * math.sin(7 * a)
        t = q / rim
        base = 1.15 + 0.25 * math.sin(x * 0.21 + 1) * math.cos(y * 0.17)
        mound = 6.4 * max(0.0, 1 - (math.hypot(x * 1.0, (y - 4.0) * 0.92) / 17.0) ** 2) ** 1.25
        z = base + mound
        # the shelf before the door, and the cut in the mound behind it
        if y < 0:
            s = max(0.0, 1 - max(0.0, abs(x) - 3.4) / 2.6) * max(0.0, min(1.0, (-4.6 - y) / 1.4 + 0.6))
            z = z + (1.2 - z) * min(1.0, s)
        return z, rim
    radii = (0, 0.14, 0.28, 0.4, 0.5, 0.6, 0.7, 0.82, 0.93, 1.0) if lod < 2 else (0, 0.35, 0.65, 1.0)
    v = [(0, 0, high(0, 0)[0])]
    for t in radii[1:]:
        for i in range(n):
            a = TAU * i / n
            rim = high(math.cos(a) * 20, math.sin(a) * 20)[1]
            x, y = rim * t * math.cos(a), rim * t * math.sin(a)
            v.append((x, y, high(x, y)[0] if t < 1 else 0.75))
    f = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for j in range(len(radii) - 2):
        f += [(1 + j * n + i, 1 + j * n + (i + 1) % n, 1 + (j + 1) * n + (i + 1) % n, 1 + (j + 1) * n + i) for i in range(n)]
    def parched(k):  # where it has dried: patches the wind has made, and not squares
        x, y = (sum(v[i][q] for i in k) / len(k) for q in (0, 1))
        return math.sin(x * 0.33 + 1.3 * math.sin(y * 0.21)) + math.sin(y * 0.39 + 0.8 * math.sin(x * 0.17) + 2.0) + 0.35 * math.sin(x * 1.7 + y * 2.3) > 0.95
    f = [t for k in f for t in ([k] if len(k) == 3 else [(k[0], k[1], k[2]), (k[0], k[2], k[3])])]
    split = [k for k in f if parched(k)]
    m.add(v, [k for k in f if k not in split], turf, smooth=False, hint=(0, 0, 1))
    m.add(v, split, dry, smooth=False, hint=(0, 0, 1))
    edge = v[-n:]
    m.add(edge + [(x * 0.985, y * 0.985, -0.5) for x, y, _ in edge], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mud, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)))
    walk = (v + [(x, y, -1.5) for x, y, _ in edge], f + [(len(v) - n + i, len(v) + i, len(v) + (i + 1) % n, len(v) - n + (i + 1) % n) for i in range(n)])
    tar = P.flat('#2f2b28', name='wildTarred', bands=True)
    for i in range(n if lod else 30):  # the trunks it lies on, their ends standing out from under the turf
        k = n if lod else 30
        a = TAU * (i + 0.5) / k
        q = high(math.cos(a) * 20, math.sin(a) * 20)[1]
        d = Vector((math.cos(a), math.sin(a), 0))
        t = Vector((-d.y, d.x, 0))
        w = math.pi * q / k * 1.1
        log(m, rnd, d * (q + 0.1) - t * w + UP * 0.02, d * (q + 0.1) + t * w + UP * 0.04, 0.42, max(lod, 1), bark=tar, r1=0.38, n=7)
        if lod == 0 and i % 3 == 0:
            log(m, rnd, d * (q - 2.0) - UP * 0.35, d * (q + 1.5) - UP * 0.3, 0.34, 1, bark=tar, r1=0.3, n=6)
    dark, points = P.timber(DARK), [_pt('door', (0, -6.6, 1.2)), _pt('stand', (0, -13.0, 1.3), 180), _pt('wish', (0, 4, high(0, 4)[0]))]
    q = high(0, 20)[1]
    for e in (-0.42, 0.42):  # the rudder's crotch, at the back
        m.box((e - 0.2, q - 1.2, -0.6), (e + 0.2, q - 0.7, 2.7), dark['Z'])
        cols.append(((e - 0.2, q - 1.2, 0), (e + 0.2, q - 0.7, 2.7)))
    m.box((-0.9, q - 1.12, 1.1), (0.9, q - 0.78, 1.32), dark['X'])
    points.append(_pt('rudder', (0, q - 0.95, 1.75), 180))
    points.append(_pt('helm', (0, q - 4.6, 1.25), 180))
    q = high(0.01, -20)[1]
    post(m, cols, (6.4, -q + 3.2), 0.24, -0.6, 2.4, dark, lod)  # the anchor post
    if lod < 2:
        lash(m, (6.4, -q + 3.2, 1.7), (6.4, -q + 3.2, 2.05), 0.235, lod)
        rope(m, (6.4, -q + 2.95, 1.85), (8.2, -q - 5.5, -0.7), 0.05, 0, lod)
    points.append(_pt('anchor', (6.4, -q + 3.2, 1.85)))
    if lod < 2:
        stone = P.flat('#7d857e', name='wildBarrowStone', bands=True)
        for i in range(17):  # a kerb of stones round the mound, and grass that has not been cut in a long time
            a = -math.pi / 2 + math.radians(28 + 304 * i / 16)
            x, y = 16.6 * math.cos(a), 3.6 + 17.4 * math.sin(a) * 0.98
            z = high(x, y)[0]
            m.taper((0, 0), -0.5, rnd.uniform(0.8, 1.6), (0.95, 0.5), (0.6, 0.3), stone, M=Matrix.Translation((x, y, z)) @ kit.rot_z(math.degrees(a) + 90 + rnd.uniform(-9, 9)) @ Matrix.Rotation(rnd.uniform(-0.12, 0.12), 4, 'X'))
            cols.append(((x - 0.45, y - 0.45, z - 0.4), (x + 0.45, y + 0.45, z + 1.1)))
    if lod == 0:
        blades = [P.flat(c, name='wildBlade%d' % i) for i, c in enumerate(('#7a8c46', '#9a9a58'))]
        for i in range(150):
            a, q = rnd.uniform(0, TAU), 27 * math.sqrt(rnd.random())
            x, y = q * math.cos(a), q * math.sin(a)
            if abs(x) < 4.5 and -14 < y < -4:
                continue
            z = high(x, y)[0] - 0.05
            for j in range(4):
                G.leaf(m, (x, y, z), G.turn(j * 1.7 + a), rnd.uniform(0.5, 0.95), 0.07, blades[j % 2], droop=0.5, rise=1.1, parts=2)
    return L._out(m, cols, 8, points=points, mesh=walk)


def barrow_rudder(m, spec):
    """The barrow's rudder: an oar 11 m long with a blade as big as a door, a bar across its end for four hands. It turns about the point it lies in, which is
    the origin; the blade goes out toward +Y."""
    dark, old = P.timber(DARK), P.timber(OLD)
    a, b = Vector((0, -3.7, 0.55)), Vector((0, 7.0, -1.9))
    m.tube([(tuple(a), 0.1), (tuple(a.lerp(b, 0.35)), 0.15), (tuple(b), 0.12)], dark['Y'], n=9, side_ref=(1, 0, 0), cap_start=True, cap_end=True)
    d = (b - a).normalized()
    M = Matrix.Translation(b - d * 1.6) @ d.to_track_quat('Y', 'Z').to_matrix().to_4x4()
    for k in range(4):
        m.box((-0.05, 0, -0.95 + 0.4 * k + 0.01), (0.05, 2.9 - 0.12 * (k % 2), -0.55 + 0.4 * k - 0.01), old['Y'], M=M)
    for y in (0.5, 2.2):
        m.box((-0.085, y - 0.07, -1.0), (0.085, y + 0.07, 0.72), W.iron(), M=M)
    P.pole(m, (-1.1, -3.4, 0.5), (1.1, -3.4, 0.5), 0.05, old['X'], n=7)
    lash(m, tuple(a.lerp(b, 0.32)), tuple(a.lerp(b, 0.37)), 0.15)


def clay_oarsman(spec, lod=0):
    """One of the barrow's crew, in clay, by somebody who was good at hands and had no gift for ears: sitting as he was fired, his hands closed round an oar's loom. `rest`: the
    same man afterwards, his hands in his lap. He is a figure and not a person; the place he sits on is the origin, and he looks toward -Y."""
    _, m, rnd, cols = _begin(spec, lod)
    rest = spec.get('rest')
    clay, dark = P.flat('#a0785a', name='wildOarClay', bands=True), P.flat('#7a5a44', name='wildOarClayDark')
    n = (12, 8, 5)[lod]
    B = Matrix.Rotation(0.02 if rest else 0.12, 4, 'X')
    m.lathe([(0.2, 0.0), (0.24, 0.05), (0.2, 0.22), (0.25, 0.5), (0.24, 0.62), (0.12, 0.7), (0.085, 0.76)], clay, n=n, smooth=lod == 0, M=B @ Matrix.Diagonal((1.08, 0.74, 1, 1)))
    if lod < 2:
        m.lathe([(0.268, 0.235), (0.275, 0.25), (0.275, 0.29), (0.268, 0.305)], dark, n=n, M=B @ Matrix.Translation((0, 0, -0.02)) @ Matrix.Diagonal((0.86, 0.62, 1, 1)))
    head = Matrix.Translation(B @ Vector((0, -0.01, 0.76))) @ Matrix.Rotation(0.16 if rest else 0.1, 4, 'X')
    m.lathe([(0.07, 0.0), (0.105, 0.06), (0.115, 0.15), (0.095, 0.24), (0, 0.27)], clay, n=n, smooth=lod == 0, M=head)
    if lod < 2:
        m.add([(-0.014, -0.11, 0.16), (0.014, -0.11, 0.16), (0.022, -0.108, 0.1), (-0.022, -0.108, 0.1), (0, -0.142, 0.105)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], clay, smooth=False, M=head)
        for s in (-1, 1):
            m.box((s * 0.045 - 0.018, -0.118, 0.137), (s * 0.045 + 0.018, -0.09, 0.149), dark, M=head)
            P.ball(m, (s * 0.122, 0.0, 0.13 + 0.02 * s), 0.034, clay, n=6, rings=4, squash=(0.7, 1.1, 1.0 + 0.25 * s), M=head)  # what he thought ears were
        m.box((-0.03, -0.116, 0.066), (0.03, -0.09, 0.074), dark, M=head)
        m.lathe([(0.118, 0.17), (0.125, 0.2), (0.1, 0.255), (0.03, 0.3), (0.05, 0.34), (0.03, 0.385), (0, 0.39)], dark, n=n, M=head)  # hair tied up
    for s in (-1, 1):
        q = (7, 5, 3)[lod]
        m.tube([((s * 0.11, -0.02, 0.08), 0.095), ((s * 0.16, -0.42, 0.1), 0.085), ((s * 0.16, -0.5, -0.06), 0.078), ((s * 0.15, -0.46, -0.4), 0.06)], clay, n=q, side_ref=(1, 0, 0), cap_start=True, cap_end=True)
        m.box((s * 0.15 - 0.05, -0.62, -0.46), (s * 0.15 + 0.05, -0.4, -0.375), clay)
        if rest:
            m.tube([((s * 0.25, -0.02, 0.61), 0.075), ((s * 0.3, -0.1, 0.38), 0.06), ((s * 0.14, -0.31, 0.215), 0.044)], clay, n=q, cap_start=True, cap_end=True, side_ref=(0, 1, 0.2))
        else:
            m.tube([((s * 0.25, -0.07, 0.6), 0.075), ((s * 0.3, -0.28, 0.42), 0.06), ((s * 0.13, -0.5, 0.44), 0.045)], clay, n=q, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
        if lod < 2:  # good hands: every finger
            c = Vector((s * 0.1, -0.345, 0.2)) if rest else Vector((s * 0.12, -0.53, 0.44))
            P.ball(m, tuple(c), 0.045, clay, n=7, rings=5, squash=(1, 1.2, 0.7 if rest else 1))
            for k in range(4 if lod == 0 else 0):
                x = c.x - 0.033 + 0.022 * k
                if rest:
                    m.tube([((x, c.y - 0.03, c.z + 0.012), 0.011), ((x - s * 0.012, c.y - 0.085, c.z - 0.004), 0.009)], clay, n=5, cap_end=True, side_ref=(1, 0, 0))
                else:
                    m.tube([((x, c.y - 0.03, c.z + 0.035), 0.012), ((x, c.y - 0.06, c.z + 0.008), 0.011), ((x, c.y - 0.045, c.z - 0.03), 0.01)], clay, n=5, cap_end=True, side_ref=(1, 0, 0))
    if lod == 0:  # where he cracked in the fire
        for p, q in (((-0.13, -0.19, 0.5), (-0.05, -0.215, 0.36)), ((-0.05, -0.215, 0.36), (-0.09, -0.2, 0.24))):
            m.strut(p, q, 0.012, 0.012, dark)
    cols.append(((-0.3, -0.55, -0.45), (0.3, 0.2, 1.1)))
    return L._out(m, cols, 1.15, points=[_pt('hands', (0, -0.53, 0.44))])


# -- the Unlit Quarter --------------------------------------------------------------------------------------------------------------------

def sunk_wall(spec, lod=0):
    """The night garden's wall, whose top is a hand under black water: 0.9 m wide, to be felt for with the feet. `kind`: a run of 8 m along X; a corner
    (from -X to +Y); an end that has fallen; a moon gate, whose arch stands out of the water and is the one thing there to see."""
    _, m, rnd, cols = _begin(spec, lod)
    kind, face, cap, slime, top = spec['kind'], P.stone(0.9, 0.34, hexcol='#5f6b6c'), P.flat('#6f7f7c', name='wildSunkCap', bands=True), P.flat(mire.SLIME, name='mireSlime'), -0.14

    def run(x0, x1, y0, y1, along, z1=top):
        m.box((x0, y0, -3.2), (x1, y1, z1 - 0.16), face, skip=('bottom', 'top'))
        n = max(1, round(((x1 - x0) if along == 'X' else (y1 - y0)) / 0.8)) if lod == 0 else 1
        for k in range(n):  # coping stones, no two level
            z = z1 - (rnd.uniform(0, 0.05) if lod == 0 else 0.02)
            a, b = ((x0, x1) if along == 'X' else (y0, y1))
            p, q = a + (b - a) * k / n + 0.008, a + (b - a) * (k + 1) / n - 0.008
            lo, hi = ((p, y0 - 0.09, z1 - 0.18), (q, y1 + 0.09, z)) if along == 'X' else ((x0 - 0.09, p, z1 - 0.18), (x1 + 0.09, q, z))
            m.box(lo, hi, cap)
        cols.append(((x0, y0, -3.2), (x1, y1, z1)))
    h = 0.42
    pts = []
    if kind == 'run':
        run(-4, 4, -h, h, 'X')
        pts = [_pt('end0', (-4, 0, top), -90), _pt('end1', (4, 0, top), 90)]
        if lod < 2:
            for x in (-2.6, 1.1, 3.1):  # a lattice of tile let into it, that one can put a hand through
                m.box((x - 0.4, -h - 0.02, -1.25), (x + 0.4, h + 0.02, -0.55), G.dot('#1b2224'))
                for i in (-1, 1):
                    m.box((x + 0.13 * i - 0.03, -h - 0.04, -1.27), (x + 0.13 * i + 0.03, h + 0.04, -0.55), cap)
                m.box((x - 0.4, -h - 0.035, -0.94), (x + 0.4, h + 0.035, -0.86), cap)
    elif kind == 'corner':
        run(-3, h, -h, h, 'X')
        run(-h, h, h + 0.1, 3, 'Y')
        pts = [_pt('end0', (-3, 0, top), -90), _pt('end1', (0, 3, top), 180)]
        if lod < 2:
            m.lathe([(0.2, top - 0.03), (0.13, top + 0.12), (0.17, top + 0.3), (0.1, top + 0.45), (0, top + 0.5)], cap, n=9 if lod == 0 else 5, M=Matrix.Translation((h - 0.2, -h + 0.2, 0)))
    elif kind == 'end':
        run(-4, 0.4, -h, h, 'X')
        for k in range(12 if lod < 2 else 5):
            x = 0.6 + 0.24 * k
            C._rock(m, rnd, (x, rnd.uniform(-0.6, 0.6), -0.45 - 0.2 * k + rnd.uniform(0, 0.2)), (0.42, 0.36, 0.3), cap)
        cols.append(((0.4, -0.5, -3.2), (1.4, 0.5, -0.7)))
        pts = [_pt('end0', (-4, 0, top), -90), _pt('last', (0.1, 0, top), 90)]
    else:
        run(-4, -1.75, -h, h, 'X')
        run(1.75, 4, -h, h, 'X')
        n, r, R, cz = (28, 18, 10)[lod], 1.55, 2.15, 0.75
        m.box((-1.76, -h + 0.03, -3.2), (1.76, h - 0.03, cz - r - 0.2), face, skip=('bottom', 'top'))  # what the ring stands in
        ring = [(q * math.cos(a), y, cz + q * math.sin(a)) for a in (TAU * i / n for i in range(n)) for q, y in ((r, -h), (R, -h), (R, h), (r, h))]
        for j in range(4):
            fs = [(4 * i + j, 4 * i + (j + 1) % 4, 4 * ((i + 1) % n) + (j + 1) % 4, 4 * ((i + 1) % n) + j) for i in range(n)]
            hint = ((lambda c: (0, -1, 0)), (lambda c: Vector((c.x, 0, c.z - cz))), (lambda c: (0, 1, 0)), (lambda c: Vector((-c.x, 0, cz - c.z))))[j]
            m.add(ring, fs, cap if j % 2 else face, smooth=False, hint=hint)
        if lod < 2:
            m.lathe([(R - 0.02, -h - 0.07), (R + 0.12, -h - 0.07), (R + 0.12, h + 0.07), (R - 0.02, h + 0.07)], P.flat(fens.SLATE, name='fenSlate', bands=True), n=n, smooth=False, loop=True, M=Matrix.Translation((0, 0, cz)) @ Matrix.Rotation(-math.pi / 2, 4, 'X'))
        cols += [((-1.75, -h, -3.2), (1.75, h, cz - r + 0.02)), ((-R, -h, cz - 1.2), (-r + 0.1, h, cz + 1.2)), ((r - 0.1, -h, cz - 1.2), (R, h, cz + 1.2)), ((-1.6, -h, cz + 1.45), (1.6, h, cz + R))]
        pts = [_pt('end0', (-4, 0, top), -90), _pt('end1', (4, 0, top), 90), _pt('through', (0, 0, cz - r + 0.02))]
    if lod == 0:
        weed = P.flat('#3f5a44', name='wildWeed')
        for k in range(14):
            x = rnd.uniform(-3.0, 0.2 if kind != 'run' else 3.8)
            s = 1 if k % 2 else -1
            G.leaf(m, (x, s * (h + 0.08), top - 0.05), (rnd.uniform(-0.4, 0.4), s, 0), rnd.uniform(0.5, 1.1), 0.1, weed, droop=0.9, rise=0.1, parts=3)
    return L._out(m, cols, 3.0 if kind == 'moon' else 0, points=pts)


def night_flower(m, spec):
    """The night garden's one flower: seven black petals that hold a light in the middle no bigger than a grain, on a stem that has never been cut."""
    stem, black, edge, heart = G.dot('#2f4038'), P.flat('#231f33', name='wildNight'), P.flat('#5a5488', name='wildNightEdge'), G.lit('#cfd6ff')
    P.pole(m, (0, 0, -0.35), (0.02, 0.0, 0.0), 0.02, stem, n=6)
    m.tube([((0.02, 0, 0), 0.016), ((0.05, 0.02, 0.3), 0.014), ((0.0, 0.03, 0.62), 0.012)], stem, n=6, side_ref=(1, 0, 0))
    for k in range(5):
        G.leaf(m, (0.02, 0, 0.02), G.turn(k * 1.35), 0.42, 0.13, stem, droop=0.7, rise=0.75, parts=4)
    c = Vector((0, 0.03, 0.62))
    for k in range(7):
        a = TAU * k / 7
        G.leaf(m, tuple(c), G.turn(a), 0.3, 0.17, edge, droop=0.75, rise=0.62, cup=0.3, parts=4)
        G.leaf(m, tuple(c + UP * 0.007), G.turn(a), 0.27, 0.14, black, droop=0.75, rise=0.66, cup=0.3, parts=4)
    for k in range(5):
        G.leaf(m, tuple(c + UP * 0.01), G.turn(TAU * k / 5 + 0.3), 0.14, 0.09, black, droop=0.2, rise=1.4, cup=0.4, parts=3)
    P.ball(m, tuple(c + UP * 0.05), 0.026, heart, n=8, rings=6)
    for k in range(9):
        a = TAU * k / 9
        P.pole(m, tuple(c + UP * 0.03), tuple(c + Vector((0.05 * math.cos(a), 0.05 * math.sin(a), 0.12))), 0.0035, edge, n=3)


def guide_post(spec, lod=0):
    """A post of the guide rope: black, leaning a little, notched so that a hand can count which one it is. The rope goes through the ring at 1.0 m;
    a shell hung on it knocks when the rope is pulled."""
    _, m, rnd, cols = _begin(spec, lod)
    dark = P.timber(DARK)
    a, b = Vector((0, 0, -3.0)), Vector((0.06, 0.03, 1.35))
    m.tube([(tuple(a), 0.09), (tuple(b), 0.075)], dark['Z'], n=(8, 5, 4)[lod], side_ref=(1, 0, 0), cap_end=True)
    cols.append(((-0.09, -0.09, -1), (0.13, 0.12, 1.35)))
    if lod < 2:
        m.tube([((0.05, -0.12 + 0.07 * math.cos(q), 1.0 + 0.07 * math.sin(q)), 0.014) for q in (TAU * k / 10 for k in range(11))], W.iron(), n=5, side_ref=(1, 0, 0))
        lash(m, (0.052, 0.02, 1.13), (0.055, 0.025, 1.24), 0.078, lod)
        for k in range(3):
            m.box((-0.05, -0.066, 0.5 + 0.1 * k), (0.12, -0.03, 0.53 + 0.1 * k), P.flat(W.SAWN, name='wildSawn'))
        rope(m, (0.05, -0.13, 0.93), (0.05, -0.14, 0.72), 0.006, 0, lod)
        P.ball(m, (0.05, -0.14, 0.66), 0.06, P.flat('#d9cfb4', name='wildShellBone'), n=7, rings=5, squash=(1, 0.4, 1))
    return L._out(m, cols, 1.4, points=[_pt('rope', (0.05, -0.12, 1.0)), _pt('hand', (0, -0.6, 0), 180)])


# -- the Haft -----------------------------------------------------------------------------------------------------------------------------

def haft(spec, lod=0):
    """The Haft: 180 m of the shaft of a spear nobody here could have held. It lies along Y, its butt (-Y) under the surf and its break (+Y) up on the rocks,
    eight-sided, seven metres through, lacquer gone from half of it, gold bands with their rivets torn out, a maker's mark as tall as a man, and at the break
    long splinters like masts. One walks on its upper face. Height 0 is the water at the butt's end."""
    _, m, rnd, cols = _begin(spec, lod)
    black, bare, gold, dull, core = P.flat('#3a2b2c', name='wildHaftLacquer', bands=True), P.flat('#7d6248', name='wildHaftWood', bands=True), P.flat('#b98d3c', name='wildHaftGold', bands=True), P.flat('#7a6434', name='wildHaftDull', bands=True), P.flat('#d9a85c', name='wildHaftCore', bands=True)
    R, half = 3.5, 90.0

    def axis(y):
        t = max(0.0, (y + half) / (2 * half))
        return Vector((1.6 * math.sin(t * 2.2) - 0.8, y, -3.6 + 13.0 * t ** 1.25))

    def ring(y, r):
        c = axis(y)
        d = (axis(y + 0.5) - axis(y - 0.5)).normalized()
        side = d.cross(UP).normalized()
        up = side.cross(d)
        return [c + side * r * math.cos(math.pi / 8 + math.pi / 4 * i) + up * r * math.sin(math.pi / 8 + math.pi / 4 * i) for i in range(8)]
    count = (36, 18, 8)[lod]
    ys = [-half + 2 * half * k / count for k in range(count + 1)]
    rings = [ring(y, R) for y in ys]
    v = [tuple(p) for r in rings for p in r]
    out = lambda c: c - axis(c.y)  # noqa: E731
    faces = {id(black): [], id(bare): []}
    for k in range(count):
        for i in range(8):
            worn = (i in (1, 2) or (k * 5 + i * 3) % 7 < 2) if ys[k] > -60 else i == 1
            faces[id(bare if worn else black)].append((8 * k + i, 8 * k + (i + 1) % 8, 8 * (k + 1) + (i + 1) % 8, 8 * (k + 1) + i))
    m.add(v, faces[id(black)], black, smooth=False, hint=out)
    m.add(v, faces[id(bare)], bare, smooth=False, hint=out)
    m.add([tuple(p) for p in rings[0]], [tuple(range(8))], gold, smooth=False, hint=(0, -1, 0))
    walk = ([p for p in v], [(8 * k + i, 8 * k + (i + 1) % 8, 8 * (k + 1) + (i + 1) % 8, 8 * (k + 1) + i) for k in range(count) for i in range(8)] + [tuple(8 * count + i for i in range(8))])
    # bands of gold, the biggest at the grip; each has lost its rivets
    bands = [(-88, 3.0), (-52, 1.4), (-22, 2.6), (-14, 0.8), (18, 0.8), (26, 2.6), (58, 1.4), (76, 2.0)]
    hole = G.dot('#1b1614')
    for y, w in bands:
        a, b = ring(y - w / 2, R + 0.22), ring(y + w / 2, R + 0.22)
        a1, b1 = ring(y - w / 2 - 0.12, R - 0.05), ring(y + w / 2 + 0.12, R - 0.05)
        vs = [tuple(p) for r in (a1, a, b, b1) for p in r]
        gone = {(int(y) + 5) % 8} if lod < 2 else set()  # one plate of each has come away
        for j in range(3):
            m.add(vs, [(8 * j + i, 8 * j + (i + 1) % 8, 8 * (j + 1) + (i + 1) % 8, 8 * (j + 1) + i) for i in range(8) if i not in gone or i in (1, 2)], gold if j == 1 else dull, smooth=False, hint=out)
        if lod == 0:
            for i in range(8):
                if i in gone and i not in (1, 2):
                    continue
                for e in (0.25, 0.75):
                    p = (a[i].lerp(a[(i + 1) % 8], e) + b[i].lerp(b[(i + 1) % 8], e)) / 2
                    d = (p - axis(y)).normalized()
                    m.lathe([(0.22, 0.012), (0, 0.012)], hole, n=8, smooth=False, M=W._aim(p, p + d), hint=tuple(d))
                    m.lathe([(0.2, -0.03), (0.27, -0.03), (0.27, 0.05), (0.2, 0.05)], dull, n=8, smooth=False, loop=True, M=W._aim(p, p + d))
        mid = (a[1] + b[2]) / 2
        cols.append(((axis(y).x - 1.4, y - w / 2, mid.z - 0.5), (axis(y).x + 1.4, y + w / 2, max(p.z for p in a + b) - abs((a[1].z - b[1].z) / 2))))
    # the grip: cord as thick as a body, wound between the two inner bands, on the sides and rotted off the top
    if lod < 2:
        cord = P.flat('#5a4636', name='wildHaftCord', bands=True)
        for k in range(24 if lod == 0 else 10):
            y = -12 + 28 * (k + 0.5) / (24 if lod == 0 else 10)
            r = ring(y, R + 0.12)
            keep = [3, 4, 5, 6, 7, 0] if k % 3 else [4, 5, 6, 7]
            m.tube([(tuple(r[i % 8]), 0.34) for i in keep], cord, n=5 if lod == 0 else 4, side_ref=(0, 1, 0), cap_start=True, cap_end=True)
    # the maker's mark: a square seal on the side that faces +X, cut deep and once filled with gold
    y0 = 40.0
    r0, r1 = ring(y0 - 2.4, R + 0.02), ring(y0 + 2.4, R + 0.02)
    f0, f1 = r0[7], r0[0]
    g0, g1 = r1[7], r1[0]
    d = ((f0 + f1 + g0 + g1) / 4 - axis(y0)).normalized()

    def on(u, w, h=0.0):
        a = f0.lerp(g0, u)
        b = f1.lerp(g1, u)
        return a.lerp(b, w) + d * h
    rects = [((0.03, 0.04), (0.97, 0.11)), ((0.03, 0.89), (0.97, 0.96)), ((0.03, 0.11), (0.09, 0.89)), ((0.91, 0.11), (0.97, 0.89))]
    if lod < 2:
        rects += [((0.18, 0.7), (0.82, 0.77)), ((0.47, 0.22), (0.54, 0.7)), ((0.24, 0.46), (0.76, 0.52)), ((0.18, 0.2), (0.4, 0.27)), ((0.6, 0.2), (0.84, 0.27)), ((0.2, 0.27), (0.25, 0.4)), ((0.78, 0.27), (0.83, 0.4))]
    for (u0, w0), (u1, w1) in rects:
        q = [on(u0, w0), on(u1, w0), on(u1, w1), on(u0, w1)]
        m.add([tuple(p) for p in q] + [tuple(p + d * 0.09) for p in q], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], gold, smooth=False)
    # the break
    end, base = rings[-1], axis(half)
    way = (axis(half) - axis(half - 1)).normalized()
    m.add([tuple(p) for p in end] + [tuple(base - way * 1.2)], [(i, (i + 1) % 8, 8) for i in range(8)], core, smooth=False, hint=tuple(way))
    for k in range((34, 16, 7)[lod]):  # splinters
        a = k * 2.399
        q = R * 0.9 * math.sqrt((k + 0.5) / (34, 16, 7)[lod])
        side = way.cross(UP).normalized()
        up = side.cross(way)
        p = base - way * 1.6 + side * q * math.cos(a) + up * q * math.sin(a)
        long_ = rnd.uniform(2.2, 5.0) * (1.5 if q > R * 0.65 else 1.0) * (0.55 if math.sin(a) > 0.5 else 1.0)
        tip = p + way * long_ + side * rnd.uniform(-0.4, 0.4) + up * rnd.uniform(-0.3, 0.5)
        w = rnd.uniform(0.3, 0.65)
        m.tube([(tuple(p), w), (tuple(p.lerp(tip, 0.6)), w * 0.55), (tuple(tip), 0.03)], core if k % 3 else bare, n=4, smooth=False, side_ref=(0.3, 0.2, 0.9))
    if lod < 2:  # cracks that run back from it, still a little bright
        glow = G.lit('#ffd98a')
        for i, far in ((0, 16), (3, 11), (6, 20), (4, 8)):
            pts = []
            for k in range(6):
                y = half - 0.4 - far * k / 5
                r = ring(y, R + 0.02)
                pts.append((r[i].lerp(r[(i + 1) % 8], 0.5 + 0.2 * math.sin(k * 2.2 + i)), 0.1 * (1 - k / 6) + 0.012))
            m.tube([(tuple(p), w) for p, w in pts], glow, n=4, side_ref=(0.3, 0.1, 0.9), cap_start=True, cap_end=True)
        weed, shell = P.flat('#4a5a34', name='wildSeaweed'), P.flat('#c9c2b0', name='wildBarnacle')
        for k in range(90 if lod == 0 else 24):  # what the sea has put on its butt
            y = rnd.uniform(-88, -30)
            i = rnd.choice((0, 3, 4, 7, 7, 3))
            r = ring(y, R + 0.02)
            p = r[i].lerp(r[(i + 1) % 8], rnd.random())
            if p.z > 1.6:
                continue
            if k % 3:
                m.lathe([(0.2, 0), (0.09, 0.16), (0, 0.13)], shell, n=5, smooth=False, M=W._aim(p, p + (p - axis(y))))
            else:
                G.leaf(m, tuple(p), (p.x - axis(y).x, 0.2, 0), rnd.uniform(0.9, 1.8), 0.3, weed, droop=1.3, rise=0.1, parts=3)
    pts = [_pt('top%d' % k, (axis(y).x, y, (ring(y, R)[1].z + ring(y, R)[2].z) / 2)) for k, y in enumerate((-40, -5, 30, 60, 85))]
    o = ring(half - 0.8, R)
    pts += [_pt('break', tuple((o[1] + o[2]) / 2), 180), _pt('mark', tuple(on(0.5, 0.5, 1.6)), -90), _pt('ladder', tuple(ring(-6, R)[0] + Vector((0.5, 0, 0))), 90), _pt('nets', tuple(ring(8, R)[3] + Vector((-0.4, 0, 0))), -90), _pt('shrine', (axis(20).x + R + 2.5, 20, 0), -90)]
    return L._out(m, cols, axis(half).z + R, points=pts, mesh=walk)


def haft_ladder(spec, lod=0):
    """The fishermen's ladder up the Haft's side: 9 m, leaning back, hooked over the edge at the top with two bent spikes. It leans toward +Y; its foot is
    the origin and its hooks are at y 2.4."""
    _, m, rnd, cols = _begin(spec, lod)
    old = P.timber(OLD)
    a, b = Vector((0, 0, -0.4)), Vector((0, 2.4, 9.0))
    for s in (-1, 1):
        P.pole(m, (s * 0.36, a.y, a.z), (s * 0.3, b.y, b.z), 0.06, old['Z'], n=6 if lod == 0 else 4)
        if lod < 2:
            m.tube([((s * 0.3, 2.3, 8.6), 0.03), ((s * 0.3, 2.42, 9.02), 0.03), ((s * 0.3, 2.95, 9.05), 0.028), ((s * 0.3, 3.15, 8.75), 0.012)], W.iron(), n=5, side_ref=(1, 0, 0), cap_end=True)
    n = (27, 14, 6)[lod]
    for k in range(n):
        p = a.lerp(b, (k + 1) / (n + 0.6))
        P.pole(m, (-0.38, p.y - 0.03, p.z), (0.38, p.y - 0.03, p.z), 0.032, old['X'], n=5 if lod == 0 else 3)
        if lod == 0 and k % 5 == 2:
            lash(m, (-0.4, p.y - 0.03, p.z), (-0.27, p.y - 0.03, p.z), 0.034, lod)
    for k in range(6):
        p, q = a.lerp(b, k / 6), a.lerp(b, (k + 1) / 6)
        cols.append(((-0.38, p.y - 0.05, p.z), (0.38, q.y, q.z)))
    return L._out(m, cols, 9.1, points=[_pt('foot', (0, -0.6, 0), 180), _pt('top', (0, 3.0, 9.0), 180)])


# -- the Loom Trees ---------------------------------------------------------------------------------------------------------------------------

def _silk():
    return P.flat(SILK, name='wildSilkThread', scale=6, depth=0.06)


def _web(m, centre, rim, rings, r, lod, sag=0.0):
    """A web: threads from `centre` to each point of `rim`, and `rings` turns between them, drawn in between one thread and the next."""
    c, rim, silk = Vector(centre), [Vector(p) for p in rim], _silk()
    n = len(rim)

    def at(i, t):
        return c.lerp(rim[i % n], t) - UP * sag * 4 * t * (1 - t)
    for i in range(n):
        k = 3 if sag and lod == 0 else 1
        m.tube([(tuple(at(i, j / k)), r) for j in range(k + 1)], silk, n=3, side_ref=(0.3, 0.7, 0.4), cap_end=True)
    for j in range(rings if lod == 0 else max(1, rings // 2)):
        t = (j + 1) / ((rings if lod == 0 else max(1, rings // 2)) + 0.6)
        for i in range(n):
            a, b = at(i, t), at(i + 1, t + 0.02)
            q = (a + b) / 2 + (c - (a + b) / 2) * 0.12
            m.tube([(tuple(a), r * 0.55), (tuple(q), r * 0.5), (tuple(b), r * 0.55)] if lod == 0 else [(tuple(a), r * 0.7), (tuple(b), r * 0.7)], silk, n=3, side_ref=(0.3, 0.7, 0.4))


LOOMS = {'A': (30.0, 4, 0.3), 'B': (26.0, 5, 1.5)}


def loom_tree(spec, lod=0):
    """A loom tree: a bare grey bole, its crown a frame of boughs with webs hung in it like cloth on a loom, and bundles of silk where the spiders have
    wound them. The ends of its boughs are points, `tie`: stretch `silkThread` and `webCurtain` from one tree to the next."""
    _, m, rnd, cols = _begin(spec, lod)
    H, arms, turn = LOOMS[spec['loom']]
    bark = P.flat('#8a8274', name='wildLoomBark', bands=True)
    spine = [Vector((0, 0, -1.5)), Vector((0, 0, 3)), Vector((0.5, 0.3, H * 0.35)), Vector((0.1, 0.8, H * 0.65)), Vector((-0.3, 0.5, H))]
    radii = [1.9, 1.25, 0.95, 0.7, 0.16]
    m.tube([(tuple(p), r) for p, r in zip(spine, radii)], bark, n=(12, 8, 5)[lod], side_ref=(1, 0, 0), cap_end=True)
    cols += [((-1.0, -1.0, -1), (1.0, 1.0, 9)), ((-0.8, -0.4, 9), (1.2, 1.4, H * 0.75))]
    for k in range((8, 5, 0)[lod]):  # roots
        a = TAU * k / 8 + turn
        d = Vector((math.cos(a), math.sin(a), 0))
        m.tube([(tuple(d * 0.8 + UP * 1.7), 0.42), (tuple(d * 2.0 + UP * 0.35), 0.33), (tuple(d * rnd.uniform(3.4, 4.6) - UP * 0.4), 0.1)], bark, n=6 if lod == 0 else 4, side_ref=(0, 0, 1))
    points, tips = [], []

    def trunk(z):
        for (a, b) in zip(spine, spine[1:]):
            if a.z <= z <= b.z:
                return a.lerp(b, (z - a.z) / (b.z - a.z))
        return spine[-1]
    for tier, (f, reach) in enumerate(((0.62, 9.0), (0.84, 6.8))):
        row = []
        for k in range(arms):
            a = TAU * (k + 0.5 * tier) / arms + turn + rnd.uniform(-0.12, 0.12)
            d = Vector((math.cos(a), math.sin(a), 0))
            o = trunk(H * f - 1.2)
            tip = o + d * reach * rnd.uniform(0.9, 1.08) + UP * rnd.uniform(1.6, 3.4)
            mid = o.lerp(tip, 0.55) + UP * rnd.uniform(0.6, 1.3)
            m.tube([(tuple(o), 0.4 - 0.1 * tier), (tuple(mid), 0.23), (tuple(tip), 0.06)], bark, n=(7, 5, 3)[lod], side_ref=(0, 0, 1), cap_end=True)
            for s in (-1, 1) if lod < 2 else ():
                e = mid + (d * 0.6 + Vector((-d.y, d.x, 0)) * s * 0.8).normalized() * rnd.uniform(2.0, 3.4) + UP * rnd.uniform(0.4, 1.6)
                m.tube([(tuple(mid), 0.14), (tuple(e), 0.03)], bark, n=4 if lod == 0 else 3, side_ref=(0, 0, 1))
            row.append((mid, tip))
        tips.append(row)
    for tier, row in enumerate(tips):  # a web laid level in each fork of the crown, and one hung upright under it
        for k in range(len(row)):
            (m0, t0), (m1, t1) = row[k], row[(k + 1) % len(row)]
            root = trunk(H * (0.62 if tier == 0 else 0.84) - 1.0)
            if (k + tier) % 2 == 0 or lod == 0:
                quad = [root, m0, t0, t0.lerp(t1, 0.5) - UP * 0.4 + (root - t0.lerp(t1, 0.5)) * 0.18, t1, m1]
                c = sum(quad, Vector()) / 6 - UP * 0.9
                _web(m, c, quad, 6, 0.028, lod, 0.12) if lod < 2 else None
        for i, (_, t) in enumerate(row):
            points.append(_pt('tie%d' % len(points), tuple(t), 0))
    if lod == 2:  # far off, a paleness
        for row in tips:
            for k in range(len(row)):
                a, b = row[k][1], row[(k + 1) % len(row)][1]
                c = trunk(min(a.z, b.z) - 1.5)
                for r_ in (0.9, 0.5):
                    m.tube([(tuple(c.lerp(a, r_)), 0.05), (tuple(c.lerp(b, r_)), 0.05)], _silk(), n=3, side_ref=(0, 0, 1))
    if lod < 2:
        for k in range(5):  # what they have wound
            (mid, t) = tips[0][k % len(tips[0])]
            p = mid.lerp(t, 0.25 + 0.12 * k)
            low = p - UP * rnd.uniform(1.4, 3.2)
            m.tube([(tuple(p), 0.02), (tuple(low + UP * 0.5), 0.02)], _silk(), n=3, side_ref=(1, 0, 0))
            P.ball(m, tuple(low), 0.36, _silk(), n=8 if lod == 0 else 5, rings=6 if lod == 0 else 4, squash=(0.75, 0.75, 1.5))
        for k in range(7 if lod == 0 else 3):  # threads down to the ground
            a = TAU * k / 7
            p = trunk(H * 0.55) + Vector((0.8 * math.cos(a), 0.8 * math.sin(a), 0))
            m.tube([(tuple(p), 0.018), ((3.6 * math.cos(a + 0.3), 3.6 * math.sin(a + 0.3), -0.1), 0.018)], _silk(), n=3, side_ref=(0.2, 0.3, 0.9))
    return L._out(m, cols, H, points=points)


def web_curtain(spec, lod=0):
    """A web 14 m wide and 8 high, hung between two trees: its two upper corners are at the origin's height, x -7 and 7, and it hangs down."""
    _, m, rnd, _ = _begin(spec, lod)
    rim = [(-7, 0, 0), (-3.4, 0.1, -0.55), (0, 0.15, -0.7), (3.4, 0.1, -0.5), (7, 0, 0), (6.2, -0.1, -3.6), (5.4, -0.2, -7.4), (1.8, 0.0, -7.0), (-1.5, 0.1, -7.9), (-5.2, 0.0, -6.8), (-6.4, 0.1, -3.3)]
    _web(m, (0.3, 0.35, -3.6), rim, 11, 0.024, lod)
    silk = _silk()
    for a, b in zip(rim, rim[1:] + rim[:1]):
        m.tube([(a, 0.03), (b, 0.03)], silk, n=3, side_ref=(0.2, 0.9, 0.3))
    if lod == 0:
        dew, leaf = P.flat('#cfe0e6', name='wildDew'), P.flat('#7d6a3a', name='wildDeadLeaf')
        for k in range(40):
            i, t = rnd.randrange(11), rnd.uniform(0.15, 0.95)
            p = Vector((0.3, 0.35, -3.6)).lerp(Vector(rim[i]), t)
            if k % 5:
                P.ball(m, tuple(p), 0.045, dew, n=5, rings=3)
            else:
                G.leaf(m, tuple(p), G.turn(k), 0.35, 0.2, leaf, droop=0.4, rise=0.1, parts=2)
    return L._out(m, [], 0, points=[_pt('tie0', (-7, 0, 0)), _pt('tie1', (7, 0, 0))])


def silk_thread(spec, lod=0):
    """Ten metres of the thread one walks on, along Y from the origin to y 10: seven strands as one, as thick as an arm, with a hand line either side at
    0.95 m. Its top is at height 0. `torn` is the same after a careless step, hanging from y 0."""
    _, m, rnd, cols = _begin(spec, lod)
    silk = _silk()
    if spec.get('torn'):
        for k in range(5 if lod < 2 else 2):
            x = 0.05 * (k - 2)
            m.tube([((x, 0, -0.05), 0.03), ((x * 1.6, 0.35, -1.6), 0.022), ((x * 3 + 0.05, 0.5 + 0.06 * k, -3.6 - 0.35 * k), 0.012), ((x * 4, 0.42, -4.6 - 0.4 * k), 0.004)], silk, n=4 if lod == 0 else 3, side_ref=(1, 0, 0))
        return L._out(m, [], 0)
    k = (20, 6, 1)[lod]
    strands = 5 if lod == 0 else 1
    for s in range(strands):
        r = 0.045 if lod == 0 else 0.1
        m.tube([((0.055 * math.cos(TAU * (s / strands + 1.6 * i / k)) if lod == 0 else 0, 10 * i / k, -0.1 + (0.055 * math.sin(TAU * (s / strands + 1.6 * i / k)) if lod == 0 else 0)), r) for i in range(k + 1)], silk, n=(5, 5, 3)[lod], side_ref=(1, 0, 0), cap_start=True, cap_end=True)
    if lod < 2:
        for s in (-1, 1):
            m.tube([((s * 0.42, 10 * i / 4, 0.95), 0.016) for i in range(5)], silk, n=3, side_ref=(1, 0, 0), cap_start=True, cap_end=True)
            for i in range(9 if lod == 0 else 5):
                y = 0.6 + 8.8 * i / (8 if lod == 0 else 4)
                m.tube([((s * 0.42, y, 0.95), 0.009), ((s * 0.06, y + 0.35, -0.07), 0.009)], silk, n=3, side_ref=(0, 1, 0))
    cols.append(((-0.3, 0, -0.2), (0.3, 10, 0)))
    return L._out(m, cols, 1, points=[_pt('from', (0, 0, 0), 180), _pt('to', (0, 10, 0))])


def silk_bundle(m, spec):
    """A hank of raw silk to gather: as big as a loaf, bound twice, hanging by its own end from the origin."""
    silk, shade = _silk(), P.flat('#b9c0ba', name='wildSilkShade')
    m.tube([((0, 0, 0), 0.006), ((0.01, 0, -0.3), 0.007)], silk, n=4, side_ref=(1, 0, 0))
    m.lathe([(0.012, -0.28), (0.06, -0.34), (0.045, -0.4), (0.115, -0.5), (0.12, -0.66), (0.06, -0.76), (0.09, -0.86), (0.03, -0.94), (0, -0.95)], silk, n=12)
    for z, r in ((-0.4, 0.05), (-0.76, 0.064)):
        m.lathe([(r - 0.01, z + 0.02), (r + 0.012, z), (r - 0.01, z - 0.02)], shade, n=12)
    for k in range(9):
        a = TAU * k / 9
        m.tube([((0.117 * math.cos(a), 0.117 * math.sin(a), -0.52), 0.006), ((0.123 * math.cos(a + 0.3), 0.123 * math.sin(a + 0.3), -0.65), 0.006)], shade, n=3, side_ref=(0, 0, 1))


# -- High Loosetop ------------------------------------------------------------------------------------------------------------------------------

def _tree_deck(m, cols, rnd, r, z, inner, lod, gaps):
    wildwood._deck(m, cols, (0, 0), r, z, lod, inner=inner, gaps=gaps)


def loose_deck(spec, lod=0):
    """The round deck a tree house is lived on: 9.6 m across, a hole in the middle for the tree, braced back to it with struts and bound on with rope. Its floor
    is at height 0 and it is open at the front and the back for a bridge. `meet`: the meeting deck, 15 m, with a ring of seats and a hearth of clay."""
    _, m, rnd, cols = _begin(spec, lod)
    meet = spec.get('meet')
    r, inner = (7.5, 1.3) if meet else (4.8, 1.05)
    _tree_deck(m, cols, rnd, r, 0.0, inner, lod, ((-math.pi / 2, 1.0), (math.pi / 2, 1.0), (0.0, 0.9)) if not meet else ((-math.pi / 2, 1.2), (math.pi / 2, 1.2), (0.0, 1.0), (math.pi, 1.0)))
    wood = P.timber(OLD)
    k = (10, 8, 5)[lod]
    for i in range(k):
        a = TAU * (i + 0.5) / k
        d = Vector((math.cos(a), math.sin(a), 0))
        m.strut(tuple(d * (inner + 0.02) - UP * (3.6 if meet else 2.6)), tuple(d * (r - 0.7) - UP * 0.3), 0.16, 0.16, wood['Z'])
        if lod < 2:
            m.strut(tuple(d * inner - UP * 0.42), tuple(d * (r - 0.1) - UP * 0.42), 0.14, 0.18, wood['X'])
    for z in ((-0.75, -2.5) if not meet else (-0.75, -3.5)):
        n = (16, 9, 6)[lod]
        for j in range(3 if lod == 0 else 1):
            m.lathe([(inner - 0.02, z + 0.12 * j), (inner + 0.09, z + 0.12 * j + 0.06), (inner - 0.02, z + 0.12 * j + 0.12)], P.flat(W.HEMP, name='wildHemp'), n=n, smooth=lod == 0, hint=lambda c: Vector((c.x, c.y, 0)))
    points = [_pt('front', (0, -r, 0)), _pt('back', (0, r, 0), 180), _pt('side', (r, 0, 0), 90), _pt('tree', (0, 0, 0))]
    if meet:
        for i in range(10):
            a = TAU * (i + 0.5) / 10
            if abs(math.sin(2 * a)) < 0.4:
                continue
            M = Matrix.Translation((5.2 * math.cos(a), 5.2 * math.sin(a), 0)) @ kit.rot_z(math.degrees(a) + 90)
            if lod < 2:
                m.box((-1.1, -0.2, 0.36), (1.1, 0.2, 0.45), wood['X'], M=M)
                for e in (-0.8, 0.8):
                    m.box((e - 0.12, -0.14, -0.01), (e + 0.12, 0.14, 0.36), wood['Z'], M=M, skip=('bottom', 'top'))
            points.append(_pt(f'seat{len(points) - 4}', (5.2 * math.cos(a), 5.2 * math.sin(a), 0.45), round(math.degrees(a)) - 90))
        points.append(_pt('west', (-r, 0, 0), -90))
        clay = P.flat('#8a5a44', name='wildClay')
        m.lathe([(0.7, 0), (0.75, 0.3), (0.55, 0.34), (0.45, 0.16), (0, 0.16)], clay, n=(14, 9, 6)[lod], smooth=False, M=Matrix.Translation((0, -3.2, 0)))
        cols.append(((-0.7, -3.9, 0), (0.7, -2.5, 0.34)))
        points.append(_pt('hearth', (0, -3.2, 0.3)))
        if lod == 0:
            for i in range(6):
                P.ball(m, (0.25 * math.cos(i), -3.2 + 0.25 * math.sin(i), 0.2), 0.1, G.lit('#e8703a') if i < 3 else G.dot('#2b2622'), n=5, rings=4)
            for i in range(12):  # a line of lamps
                a, b = TAU * i / 12, TAU * (i + 1) / 12
                p, q = Vector((7.2 * math.cos(a), 7.2 * math.sin(a), 2.5)), Vector((7.2 * math.cos(b), 7.2 * math.sin(b), 2.5))
                P.pole(m, (p.x, p.y, 0.9), tuple(p), 0.03, wood['Z'], n=5)
                rope(m, p, q, 0.012, 0.25)
                P.lantern(m, tuple(p.lerp(q, 0.5) - UP * 0.24), r=0.13, paper=kits.LANTERN_CREAM)
    return L._out(m, cols, 1, points=points)


def loose_house(spec, lod=0):
    """A tree house of High Loosetop: round, walled in split bamboo, roofed in palm to below its eaves, with a door, two windows, one hammock, a box and a pot.
    It stands on a deck; its floor is at height 0. `kind`: home, school (three low tables) or honey (jars, a press)."""
    _, m, rnd, cols = _begin(spec, lod)
    kind = spec['kind']
    R, h = {'home': (1.9, 2.15), 'school': (2.9, 2.3), 'honey': (2.1, 2.2)}[kind]
    wall, wood, n = P.flat('#b08f52', name='wildSplitBamboo', scale=7, depth=0.24), P.timber(OLD), (22, 14, 9)[lod]
    m.lathe([(R + 0.12, -0.02), (R + 0.12, 0.1), (0, 0.1)], P.planked(WOOD, 0.24), n=n, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)) if c.z < 0.09 else UP)
    cols.append(((-R * 0.8, -R * 0.8, 0), (R * 0.8, R * 0.8, 0.1)))
    if lod < 2:
        W._wall_round(m, cols, R, 0.1, h, wall, lod, gaps=[(0, 0.5, 0.1, 2.0), (105, 0.38, 0.95, 1.65), (-105, 0.38, 0.95, 1.65)], thick=0.08, n=n)
        for k in range(8):
            a = TAU * (k + 0.5) / 8
            P.pole(m, ((R + 0.03) * math.sin(a), -(R + 0.03) * math.cos(a), 0), ((R + 0.03) * math.sin(a), -(R + 0.03) * math.cos(a), h + 0.15), 0.06, wood['Z'], n=6 if lod == 0 else 4)
        for z in (0.55, h - 0.12):  # bands of cord
            m.lathe([(R - 0.01, z - 0.04), (R + 0.045, z), (R - 0.01, z + 0.04)], P.flat(W.HEMP, name='wildHemp'), n=n, hint=lambda c: Vector((c.x, c.y, 0))) if z > 1 else None
        for s in (-1, 1):
            m.box((s * 0.53 - 0.05, -R - 0.08, 0), (s * 0.53 + 0.05, -R + 0.16, 2.05), wood['Z'], skip=('bottom',))
        m.box((-0.7, -R - 0.1, 2.0), (0.7, -R + 0.18, 2.12), wood['X'])
    else:
        m.lathe([(R, 0.1), (R, h)], wall, n=n, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)))
        cols.append(((-R * 0.7, -R * 0.7, 0), (R * 0.7, R * 0.7, h)))
    palm, under = P.plain_mats('#8d8a4a', name='wildPalm', depth=0.32), P.flat('#5a4f34', name='wildPalmIn')
    rows, e, top = (5, 3, 1)[lod], R + 0.85, h + R * 1.05
    prof = []
    for k in range(rows):
        prof += [(e * (1 - k / rows) + 0.1, h - 0.55 + (top - h + 0.55) * k / rows), (e * (1 - (k + 1) / rows) + 0.1 + (0.07 if lod < 2 else 0), h - 0.55 + (top - h + 0.55) * (k + 1) / rows - 0.03)]
    mat = next(iter(palm.values())) if isinstance(palm, dict) else palm
    m.lathe(prof + [(0, top + 0.03)], mat, n=n, smooth=False, hint=lambda c: Vector((c.x, c.y, 1.4)))
    m.lathe([(e + 0.1, h - 0.55), (0.1, top - 0.14), (0, top - 0.14)], under, n=n, smooth=False, hint=lambda c: Vector((-c.x, -c.y, -1.4)))
    m.lathe([(0.2, top - 0.08), (0.12, top + 0.16), (0.26, top + 0.42), (0, top + 0.36)], P.flat(W.HEMP, name='wildHemp'), n=8 if lod == 0 else 5, smooth=False)
    if lod == 0:
        for k in range(26):  # its ragged edge
            a = TAU * k / 26
            G.leaf(m, ((e + 0.02) * math.cos(a), (e + 0.02) * math.sin(a), h - 0.5), G.turn(a), 0.42, 0.2, mat, droop=1.4, rise=-0.3, parts=2)
        P.lantern(m, (0.75, -R - 0.45, 1.95), r=0.13, paper=kits.LANTERN_CREAM)
        rope(m, (0.75, -R - 0.45, 1.93), (0.75, -R - 0.4, 2.35), 0.008)
        z = 0.1
        if kind == 'home':
            a, b = Vector((-1.45, -0.5, 1.25)), Vector((0.9, 1.35, 1.25))
            cloth = G.dot('#5f6e7a')
            rows_ = [a.lerp(b, t) - UP * 0.62 * 4 * t * (1 - t) for t in (0.08, 0.25, 0.5, 0.75, 0.92)]
            side = (b - a).cross(UP).normalized()
            v = [tuple(p + side * w * s + UP * (0.13 * abs(s))) for p, w in zip(rows_, (0.05, 0.34, 0.4, 0.34, 0.05)) for s in (-1, 0, 1)]
            G.sheet(m, v, [(3 * i + j, 3 * i + j + 1, 3 * i + j + 4, 3 * i + j + 3) for i in range(4) for j in range(2)], cloth)
            rope(m, a, rows_[0], 0.014)
            rope(m, rows_[-1], b, 0.014)
            m.box((0.6, -1.0, z), (1.35, -0.45, z + 0.45), wood['X'], skip=('bottom',))
            cols.append(((0.6, -1.0, z), (1.35, -0.45, z + 0.45)))
            P.jar(m, (-0.95, 1.05, z), 0.6)
        elif kind == 'school':
            for x, y in ((-1.2, -0.2), (0.4, -0.2), (-0.4, 1.1)):
                _table(m, cols, (x - 0.55, y - 0.25), (x + 0.55, y + 0.25), z, 0.36, wood['X'], wood, lod)
                m.box((x - 0.2, y - 0.14, z + 0.36), (x + 0.05, y + 0.12, z + 0.375), P.flat('#e2d6b8', name='wildPaper'))
            M = Matrix.Translation((-0.0, 2.62, 1.3)) @ Matrix.Rotation(math.radians(90), 4, 'X')
            m.lathe([(0, 0.0), (0.44, 0.0), (0.44, 0.03), (0, 0.03)], P.flat('#2f3a36', name='wildBlackboard'), n=24, smooth=False, M=M)
            m.lathe([(0.44, -0.01), (0.5, -0.01), (0.5, 0.05), (0.44, 0.05)], wood['X'], n=24, smooth=False, loop=True, M=M)
            for a, b, w in ((-0.2, 0.18, 0.3), (-0.24, 0.02, 0.42), (-0.12, -0.16, 0.24)):
                m.box((a, 2.585, 1.3 + b), (a + w, 2.591, 1.3 + b + 0.018), G.dot('#d8d6cc'))
            for k in range(6):  # knots on a board: what is taught here first
                rope(m, (1.4 + 0.16 * k, 2.05 - 0.17 * k, 1.75), (1.42 + 0.16 * k, 2.02 - 0.17 * k, 1.15), 0.018)
                P.ball(m, (1.41 + 0.16 * k, 2.03 - 0.17 * k, 1.35 + 0.05 * (k % 3)), 0.045, W.ropemat(), n=6, rings=4)
            m.strut((1.25, 2.15, 1.77), (2.35, 1.0, 1.77), 0.06, 0.06, wood['X'])
        else:
            for k in range(9):
                a = math.radians(20 + 17 * k)
                P.jar(m, (1.62 * math.cos(a), 1.62 * math.sin(a), z), 0.62 + 0.1 * (k % 2), body='#8a5a2c', lid='#d9b84a')
            cols.append(((-1.7, 0.7, z), (1.7, 2.0, z + 0.6)))
            P.barrel(m, wood['Z'], W.iron(), 0.36, 0.6, M=Matrix.Translation((-0.9, -0.5, z)))
            m.lathe([(0.29, 0.54), (0, 0.55)], P.flat('#d99a2c', name='wildHoney'), n=10, smooth=False, M=Matrix.Translation((-0.9, -0.5, z)), hint=(0, 0, 1))
            cols.append(((-1.3, -0.9, z), (-0.5, -0.1, z + 0.6)))
    return L._out(m, cols, top + 0.4, points=[_pt('door', (0, -R - 0.4, 0)), _pt('stand', (0.1, 0.1, 0.1)), _pt('light', (0, 0, 2.2))])


def loose_bridge(spec, lod=0):
    """A bridge of rope and boards along X, `long` metres, both its ends at height 0, one end at x 0. It sags; two hand ropes; every tenth board is new."""
    _, m, rnd, cols = _begin(spec, lod)
    long_ = spec['long']
    sag, wide = long_ * 0.055, 1.3
    wood, new, dark = P.timber(WOOD), P.timber(PALE), P.timber(OLD)

    def low(x):
        t = x / long_
        return -4 * sag * t * (1 - t)
    n = round(long_ / 0.32)
    if lod == 0:
        for k in range(n):
            x = long_ * (k + 0.5) / n
            tilt = math.atan2(low(x + 0.1) - low(x - 0.1), 0.2)
            m.box((-0.135, -wide / 2 - rnd.uniform(-0.03, 0.05), -0.05), (0.135, wide / 2 + rnd.uniform(-0.03, 0.05), 0), (new if k % 10 == 4 else wood)['Y'], M=Matrix.Translation((x, 0, low(x))) @ Matrix.Rotation(-tilt, 4, 'Y') @ kit.rot_z(rnd.uniform(-2, 2)))
    else:
        k = (0, 6, 3)[lod]
        m.add([(long_ * i / k, s * wide / 2, low(long_ * i / k)) for i in range(k + 1) for s in (-1, 1)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k)], P.planked(WOOD, 0.3), smooth=False, hint=(0, 0, 1))
        m.add([(long_ * i / k, s * wide / 2, low(long_ * i / k) - 0.05) for i in range(k + 1) for s in (-1, 1)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k)], P.planked(WOOD, 0.3), smooth=False, hint=(0, 0, -1))
    seg = max(4, round(long_ / 1.6)) if lod == 0 else 5 if lod == 1 else 3
    for s in (-1, 1):
        y = s * wide / 2
        m.tube([((long_ * i / seg, y * 0.8, low(long_ * i / seg) - 0.085), 0.035) for i in range(seg + 1)], W.ropemat(), n=(5, 4, 3)[lod], side_ref=(0, 1, 0))
        m.tube([((long_ * i / seg, y * 1.12, low(long_ * i / seg) + 1.0 + 0.12 * abs(2 * i / seg - 1) ** 2), 0.03) for i in range(seg + 1)], W.ropemat(), n=(5, 4, 3)[lod], side_ref=(0, 1, 0))
        if lod == 0:
            for i in range(seg * 2):  # the lacing between
                x0, x1 = long_ * i / (2 * seg), long_ * (i + 1) / (2 * seg)
                up = i % 2
                a = (x0, y * (0.8 if up else 1.12), low(x0) + (-0.05 if up else 1.02))
                b = (x1, y * (1.12 if up else 0.8), low(x1) + (1.02 if up else -0.05))
                m.tube([(a, 0.013), (b, 0.013)], W.ropemat(), n=3, side_ref=(0, 1, 0))
        for x in (0.0, long_):
            post(m, None, (x, y * 1.12), 0.075, -0.45, 1.25, dark, lod)
            lash(m, (x, y * 1.12, 1.0), (x, y * 1.12, 1.14), 0.073, lod)
    c = max(4, round(long_ / 1.25))
    for i in range(c):
        x0, x1 = long_ * i / c, long_ * (i + 1) / c
        z = (low(x0) + low(x1)) / 2
        cols.append(((x0, -wide / 2, z - 0.2), (x1, wide / 2, z)))
        for s in (-1, 1):
            cols.append(((x0, s * wide * 0.56 - 0.04, z), (x1, s * wide * 0.56 + 0.04, z + 1.0)))
    return L._out(m, cols, 1.2, points=[_pt('end0', (0, 0, 0), -90), _pt('end1', (long_, 0, 0), 90)])


def basket_head(spec, lod=0):
    """The basket lift's upper end: an arm of two poles run out from a deck with a wheel at its tip, stayed back over a short mast, a drum on the deck and a gap in
    the rail with a bar. Height 0 is the deck's floor, the deck's edge is at y 0, and the basket goes down at y -1.9."""
    _, m, rnd, cols = _begin(spec, lod)
    wood, dark = P.timber(OLD), P.timber('#6f4827')
    for s in (-1, 1):
        m.strut((s * 0.34, 3.4, 2.65), (s * 0.24, -2.35, 3.35), 0.16, 0.18, dark['Y'])
        post(m, cols, (s * 0.95, 0.25), 0.1, -0.5, 2.98, dark, lod, square=True)
        m.strut((s * 0.95, 0.25, 0.1), (s * 0.95, 1.9, -0.0), 0.12, 0.12, wood['Y'])
        m.strut((s * 0.95, 1.7, 0.05), (s * 0.95, 0.3, 1.9), 0.11, 0.11, wood['Z'])
        cols.append(((s * 0.95 - 0.08, 0.3, 0), (s * 0.95 + 0.08, 1.7, 1.0)))
        m.strut((s * 0.3, 3.3, 2.6), (s * 0.55, 3.3, -0.1), 0.12, 0.12, wood['Z'])
    m.box((-1.25, 0.14, 2.93), (1.25, 0.36, 3.04 + 0.04), dark['X'])
    m.box((-0.75, 3.2, 2.45), (0.75, 3.4, 2.6), wood['X'])
    post(m, None, (0, 0.6), 0.09, 2.95, 4.4, dark, lod)
    rope(m, (0, 0.6, 4.3), (0, -2.25, 3.36), 0.025, 0, lod)
    rope(m, (0, 0.6, 4.3), (0, 3.25, 2.72), 0.025, 0, lod)
    m.box((-0.36, -2.34, 3.22), (0.36, -2.2, 3.36), dark['X'])
    if lod < 2:
        lash(m, (0, 0.6, 4.1), (0, 0.6, 4.3), 0.088, lod)
        P.pole(m, (-0.95, 0.12, 1.0), (0.95, 0.12, 1.0), 0.04, wood['X'], n=6)
        L._bell(m, (0.72, -0.05, 2.9), 0.14)
        rope(m, (0.72, -0.05, 2.62), (0.75, -0.1, 1.5), 0.011, 0, lod)
        coil(m, (1.4, 1.2, 0), 0.32, 5, lod)
        # the windlass's own horns, that the rope is turned round when the basket has to wait
        m.box((-0.1, 2.5, 0), (0.1, 2.7, 1.0), wood['Z'])
        m.box((-0.4, 2.54, 0.7), (0.4, 2.66, 0.8), wood['X'])
    cols.append(((-0.4, 2.45, 0), (0.4, 2.75, 1.0)))
    return L._out(m, cols, 4.4, points=[_pt('wheel', (0, -1.55, 2.75), 90), _pt('ropeTop', (0, -2.3, 2.75)), _pt('basketTop', (0, -2.3, 0)), _pt('crew0', (-0.9, 3.0, 0)), _pt('crew1', (0.9, 3.0, 0)), _pt('drum', (0, 1.7, 1.05)), _pt('stand', (0, 0.9, 0))])


def lift_basket(spec, lod=0):
    """The basket: wicker to the ribs, 1.7 m across, a hoop at the top, a mat, a jar of honey going down. Its floor is height 0; it hangs from the ring
    at 2.9. The side toward +Y is cut low to step over."""
    _, m, rnd, cols = _begin(spec, lod)
    wick, rim, n = kit.painted('wickerb88f4f', '#b88f4f', scale=22, depth=0.2), P.flat('#8a6636', name='wildWickerRim'), (20, 12, 8)[lod]
    R = 0.85

    def lip(a):  # low at the back, where one gets in
        return 1.02 - 0.42 * max(0.0, math.cos(a - math.pi / 2)) ** 3
    for r, way in ((R, 1), (R - 0.05, -1)):
        v = [((r - 0.1 * (1 - t)) * math.cos(TAU * i / n), (r - 0.1 * (1 - t)) * math.sin(TAU * i / n), -0.06 + (lip(TAU * i / n) + 0.06) * t) for t in (0, 0.4, 1) for i in range(n)]
        m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)], wick, smooth=lod == 0, hint=lambda c, way=way: Vector((c.x, c.y, 0)) * way)
    m.lathe([(R - 0.1, -0.06), (0, -0.06)], wick, n=n, smooth=False, hint=(0, 0, -1))
    m.lathe([(R - 0.14, 0.0), (0, 0.0)], P.flat('#a8945c', name='wildMat'), n=n, smooth=False, hint=(0, 0, 1))
    m.tube([(((R - 0.02) * math.cos(TAU * i / n), (R - 0.02) * math.sin(TAU * i / n), lip(TAU * i / n)), 0.045) for i in range(n + 1)], rim, n=5 if lod == 0 else 3)
    if lod == 0:
        for z in (0.3, 0.62):
            m.tube([((R * 0.985 * math.cos(TAU * i / n) * (0.96 if z < 0.5 else 1.0), R * 0.985 * math.sin(TAU * i / n) * (0.96 if z < 0.5 else 1.0), min(z, lip(TAU * i / n) - 0.05)), 0.024) for i in range(n + 1)], rim, n=4)
    for k in range(4):
        a = TAU * (k + 0.5) / 4
        p = (0.83 * math.cos(a), 0.83 * math.sin(a), lip(a))
        q = (0.6 * math.cos(a), 0.6 * math.sin(a), 2.15)
        rope(m, p, q, 0.022, 0, lod)
        rope(m, q, (0, 0, 2.86), 0.022, 0, lod)
        if lod < 2:
            lash(m, p, tuple(Vector(p) + UP * 0.1), 0.045, lod)
    m.tube([((0.6 * math.cos(TAU * i / n), 0.6 * math.sin(TAU * i / n), 2.15), 0.028) for i in range(n + 1)], rim, n=5 if lod == 0 else 3)
    m.tube([((0.08 * math.cos(q), 0, 2.93 + 0.08 * math.sin(q)), 0.018) for q in (TAU * i / 8 for i in range(9))], W.iron(), n=4, side_ref=(0, 1, 0))
    if lod == 0:
        P.jar(m, (-0.42, -0.32, 0), 0.55, body='#8a5a2c', lid='#d9b84a')
    cols += [((-0.6, -0.6, -0.1), (0.6, 0.6, 0)), ((-0.85, -0.6, 0), (-0.7, 0.6, 0.95)), ((0.7, -0.6, 0), (0.85, 0.6, 0.95)), ((-0.6, -0.85, 0), (0.6, -0.7, 0.95)), ((-0.6, 0.7, 0), (0.6, 0.85, 0.5))]
    return L._out(m, cols, 3.0, points=[_pt('hang', (0, 0, 2.95)), _pt('ride', (0.1, 0.05, 0))])


def _sign(m, M, w, h, thick=0.03, back=False):
    """A blank board, its middle at M's origin, facing -Y: the game writes on it."""
    m.box((-w / 2, -thick / 2, -h / 2), (w / 2, thick / 2, h / 2), P.flat('#c2a878', name='wildSlip'), M=M)
    for s in (-1, 1):
        m.box((-w / 2 - 0.02, -thick / 2 - 0.012, s * h / 2 - 0.022), (w / 2 + 0.02, thick / 2 + 0.012, s * h / 2 + 0.022), P.timber(OLD)['X'], M=M)


def _shirt(m, at, w, h, mat, trousers=False, k=0):
    """A shirt or a pair of trousers pegged to a line at `at`, hanging along X, both sides of it cloth."""
    x, y, z = at
    if trousers:
        parts = [[(-w / 2, 0), (w / 2, 0), (w / 2, -h * 0.35), (-w / 2, -h * 0.35)], [(-w / 2, -h * 0.35), (-0.02, -h * 0.35), (-w * 0.12, -h), (-w * 0.52, -h * 0.98)], [(0.02, -h * 0.35), (w / 2, -h * 0.35), (w * 0.52, -h), (w * 0.12, -h * 0.98)]]
    else:
        parts = [[(-w * 0.32, 0), (w * 0.32, 0), (w * 0.36, -h), (-w * 0.36, -h * 0.97)], [(-w * 0.32, 0), (-w * 0.32, -h * 0.42), (-w * 0.78, -h * 0.5), (-w * 0.72, -h * 0.16)], [(w * 0.32, 0), (w * 0.32, -h * 0.42), (w * 0.78, -h * 0.5), (w * 0.72, -h * 0.16)]]
    for q in parts:
        for s in (-1, 1):
            m.add([(x + a, y + 0.004 * s + 0.07 * math.sin(3 * b + k) * -b, z + b) for a, b in q], [(0, 1, 2, 3)], mat, smooth=False, hint=(0, s, 0))


def _book(m, M, w, h, thick, cover, edge=None):
    page = P.flat('#e2d6b8', name='wildPaper')
    m.box((-w / 2, -h / 2, 0), (w / 2, h / 2, 0.012), cover, M=M)
    m.box((-w / 2 + 0.008, -h / 2 + 0.008, 0.012), (w / 2 - 0.004, h / 2 - 0.008, thick - 0.012), page, M=M)
    m.box((-w / 2, -h / 2, thick - 0.012), (w / 2, h / 2, thick), cover, M=M)


def white_stake(spec, lod=0):
    """One of the white stakes that stand round the nine shades: limewashed, green to the waterline, a board on it with a face to either side. The boards are blank;
    the game writes on them."""
    _, m, rnd, cols = _begin(spec, lod)
    white, slime = P.flat('#d8d6cc', name='wildLimewash', bands=True), P.flat(mire.SLIME, name='mireSlime')
    n = (9, 6, 4)[lod]
    m.lathe([(0.085, -2.2), (0.08, 0.05)], slime, n=n, smooth=lod == 0)
    m.lathe([(0.08, 0.05), (0.075, 1.62), (0.045, 1.75), (0, 1.77)], white, n=n, smooth=lod == 0)
    for s in (-1, 1):
        _sign(m, Matrix.Translation((0.02, s * 0.1, 1.22)) @ kit.rot_z(0 if s < 0 else 180), 0.62, 0.34)
    if lod == 0:
        P.pole(m, (-0.2, -0.1, 1.22), (-0.2, 0.1, 1.22), 0.02, W.iron(), n=5)
        P.pole(m, (0.2, -0.1, 1.22), (0.2, 0.1, 1.22), 0.02, W.iron(), n=5)
    cols.append(((-0.09, -0.09, -1), (0.09, 0.09, 1.75)))
    return L._out(m, cols, 1.8, points=[_pt('out', (0.02, -0.13, 1.22)), _pt('back', (0.02, 0.13, 1.22), 180)])


def drowned_chimney(spec, lod=0):
    """One of the three chimneys: what the water could do nothing with. Seven metres of brick standing in the marsh with a hearth just awash at its foot, plaster on the
    side that was a wall, a stork's nest on top. `loose`: the third one, whose damper is open at 1.7 m and has a place behind a brick (`chimneyBrick`)."""
    _, m, rnd, cols = _begin(spec, lod)
    brick, daub, soot, dark = P.stone(0.3, 0.11, hexcol='#8f5f4a'), P.flat('#9a8a6e', name='wildDaub', bands=True), G.dot('#1f1a18'), P.timber(DARK)
    loose = spec.get('loose')
    a, b = 0.95, 0.7
    # the breast, with the hearth in its front
    for lo, hi in (((-a, -b, -2.4), (-0.55, b, 1.2)), ((0.55, -b, -2.4), (a, b, 1.2)), ((-0.55, 0.2, -2.4), (0.55, b, 1.2)), ((-a, -b, 1.2), (a, b, 1.55))):
        m.box(lo, hi, brick, skip=('bottom',))
    if loose:  # the damper: a slot one can put an arm up
        for lo, hi in (((-a, -b, 1.55), (-0.26, b, 2.1)), ((0.26, -b, 1.55), (a, b, 2.1)), ((-0.26, -0.1, 1.55), (0.26, b, 2.1))):
            m.box(lo, hi, brick, skip=('bottom', 'top'))
        m.box((-0.26, -0.13, 1.56), (0.26, -0.095, 2.09), soot)
    else:
        m.box((-a, -b, 1.55), (a, b, 2.1), brick, skip=('bottom', 'top'))
    m.box((-0.55, 0.16, -0.6), (0.55, 0.205, 1.2), soot)
    cols.append(((-a, -b, -2.4), (a, b, 2.1)))
    m.taper((0, 0.1), 2.08, 3.0, (2 * a, 1.2), (1.05, 0.95), brick)
    m.box((-0.52, -0.37, 2.95), (0.52, 0.57, 6.4), brick, skip=('bottom',))
    m.box((-0.62, -0.47, 6.4), (0.62, 0.67, 6.58), brick)
    m.box((-0.56, -0.41, 6.58), (0.56, 0.61, 6.75), brick)
    cols.append(((-0.55, -0.4, 2.1), (0.55, 0.6, 6.75)))
    if lod < 2:
        m.box((-0.8, -b - 0.16, 1.2), (0.8, -b + 0.06, 1.36), dark['X'])  # the shelf over the fire
        # what is left of the wall it stood in, and the ends of the beams it carried
        m.add([(a + e, 0.45 + d, z) for d in (0, 0.14) for e, z in ((-0.02, -2.2), (0.75, -2.2), (0.62, 0.5), (0.4, 0.75), (0.34, 1.6), (0.12, 1.85), (-0.02, 2.0))], [tuple(range(7)), tuple(range(7, 14))] + [(i, (i + 1) % 7, 7 + (i + 1) % 7, 7 + i) for i in range(7)], daub, smooth=False)
        for x, z in ((-0.7, 2.3), (0.7, 2.28)):
            m.strut((x * 0.9, 0.3, z), (x * 2.0, 0.34, z - 0.05), 0.13, 0.13, dark['X'])
        # the nest: what two storks leave when they think they are coming back
        stick = [P.flat(c, name='wildStick%d' % i) for i, c in enumerate(('#6e5c44', '#8a7a5c', '#574837'))]
        k = 64 if lod == 0 else 22
        for i in range(k):
            an, q = i * 2.399, 0.5 + 0.42 * (i % 7) / 7
            c = Vector((q * math.cos(an), 0.1 + q * math.sin(an), 6.8 + 0.42 * i / k))
            t = Vector((-math.sin(an), math.cos(an), 0)) * rnd.uniform(0.35, 0.65) + Vector((math.cos(an), math.sin(an), 0)) * rnd.uniform(-0.15, 0.2) + UP * rnd.uniform(-0.07, 0.09)
            P.pole(m, tuple(c - t), tuple(c + t), rnd.uniform(0.012, 0.026), stick[i % 3], n=4 if lod == 0 else 3)
        m.lathe([(0.55, 0.0), (0.85, 0.2), (0.8, 0.42), (0.6, 0.36), (0, 0.25)], stick[0], n=12 if lod == 0 else 7, smooth=False, M=Matrix.Translation((0, 0.1, 6.76)))
        for i in range(7 if lod == 0 else 0):
            G.leaf(m, (0.35 * math.cos(i * 2.1), 0.1 + 0.35 * math.sin(i * 2.1), 7.08), G.turn(i * 1.3), 0.3, 0.06, G.dot('#e6e8e2'), droop=0.2, rise=0.15, parts=2)
    else:
        m.lathe([(0.6, 6.75), (0.95, 7.1), (0, 7.05)], P.flat('#6e5c44', name='wildStick0'), n=6, smooth=False, M=Matrix.Translation((0, 0.1, 0)))
    return L._out(m, cols, 7.3, points=[_pt('hearth', (0, -b - 0.7, 0)), _pt('smoke', (0, 0.1, 7.2)), _pt('damper', (0, -b - 0.05, 1.82)), _pt('brick', (0.1, -0.15, 1.72))])


def chimney_brick(m, spec):
    """The loose brick, its back rubbed smooth by somebody taking care. Its place is the chimney's point `brick`."""
    m.box((-0.13, -0.06, 0), (0.13, 0.06, 0.09), P.flat('#8f5f4a', name='wildBrickOld'))
    m.box((-0.136, 0.02, 0.03), (0.136, 0.066, 0.06), G.dot('#1f1a18'))


def burnt_register(m, spec):
    """What was behind it: a register, burnt along one side."""
    M = kit.rot_z(12)
    _book(m, M, 0.24, 0.32, 0.05, G.dot('#5f4a3a'))
    char = G.dot('#1f1a18')
    for k in range(6):
        m.box((0.095 + 0.012 * (k % 2), -0.166 + 0.054 * k, -0.005), (0.126, -0.112 + 0.054 * k, 0.057), char, M=M)


def attic_ladder(spec, lod=0):
    """The ladder up to the dry attic: nine rungs, the fourth gone, a rag tied to the third to say so. It stands 0.6 m under the water and leans on the attic's
    sill, toward -Y; its foot is the origin."""
    _, m, rnd, cols = _begin(spec, lod)
    old = P.timber(OLD)
    a, b = Vector((0, 0, -0.75)), Vector((0, -0.75, 3.0))
    for s in (-1, 1):
        P.pole(m, (s * 0.3, a.y, a.z), (s * 0.27, b.y, b.z), 0.045, old['Z'], n=6 if lod == 0 else 4)
    for k in range(9):
        p = a.lerp(b, (k + 0.7) / 9.2)
        if k == 3:
            for s in (-1, 1):
                P.pole(m, (s * 0.33, p.y, p.z), (s * 0.24, p.y, p.z), 0.022, old['X'], n=5 if lod == 0 else 3)
            continue
        P.pole(m, (-0.34, p.y, p.z), (0.34, p.y, p.z), 0.024, old['X'], n=5 if lod == 0 else 3)
        if k == 2 and lod < 2:
            red = G.dot('#a83a2a')
            lash(m, (0.05, p.y, p.z), (0.14, p.y, p.z), 0.03, lod, )
            m.box((0.06, p.y - 0.034, p.z - 0.26), (0.13, p.y - 0.03, p.z + 0.02), red)
            m.box((0.05, p.y - 0.03, p.z - 0.02), (0.14, p.y + 0.03, p.z + 0.032), red)
    cols.append(((-0.3, -0.8, -0.75), (0.3, 0.05, 2.9)))
    return L._out(m, cols, 3.0, points=[_pt('foot', (0, 0.5, 0), 0), _pt('top', (0, -0.8, 2.5), 0)])


def drowned_school(spec, lod=0):
    """The school at Three Chimneys, awash: one long room with the water standing in it at height 0, a pale place on the wall where the board was, a beam with a sheet of a
    hundred characters hung over it, one shelf that is still up. Its thirteen benches are `floatingBench` and `floatingBenchSmall`, for the points `bench0`
    to `bench12`, that go round."""
    _, m, rnd, cols = _begin(spec, lod)
    old, dark, mud = P.timber(OLD), P.timber(DARK), P.flat('#b3a888', name='wildSchoolDaub', bands=True)
    x, y, low, up = 5.2, 3.6, -1.7, 2.5
    holes = [('F', -3.2, 1.3, 1.9, 3.3), ('F', 0.0, 1.3, 1.9, 3.3), ('F', 3.6, 1.1, 0, 3.4), ('B', -3.2, 1.3, 1.9, 3.3), ('B', 1.6, 1.3, 1.9, 3.3), ('L', 0.6, 1.2, 1.9, 3.3)]
    _room(m, cols, (-x, -y), (x, y), low, up, mud, dark, lod, holes, t=0.2, r=0.14)
    top = _thatch(m, (0, 0), (x, y), up + 0.05, lod, slope=0.86, reach=0.75, colour='#776a48')
    if lod < 2:
        slime = P.flat(mire.SLIME, name='mireSlime')
        for s in (-1, 1):  # where the water has been, and how high it came the first night
            m.box((-x + 0.16, s * (y + 0.004) - 0.01, -0.35), (2.95 if s < 0 else x - 0.16, s * (y + 0.004) + 0.01, 0.16), slime)
        for xx in (-2.6, 0.0, 2.6):
            m.box((xx - 0.1, -y - 0.25, up - 0.02), (xx + 0.1, y + 0.25, up + 0.18), dark['Y'])
        m.box((x - 0.225, -0.95, 0.75), (x - 0.19, 0.95, 1.95), P.flat('#cfc6a8', name='wildPaleWall'))  # where the board used to be
        for a, b in (((-1.0, 0.7), (1.0, 0.75)), ((-1.0, 1.95), (1.0, 2.0))):
            m.box((x - 0.235, a[0], a[1]), (x - 0.188, b[0], b[1]), dark['Y'])
        # the sheet over the middle beam
        for s in (-1, 1):
            m.add([(s * 0.125, -1.2, up + 0.18), (s * 0.125, 0.0, up + 0.18), (s * 0.17, 0.02, up - 1.05), (s * 0.15, -1.18, up - 0.95)], [(0, 1, 2, 3)], P.flat('#d8d2bc', name='wildSheet2'), smooth=False, hint=(s, 0, 0))
        m.box((-0.13, -1.2, up + 0.178), (0.13, 0.0, up + 0.19), P.flat('#d8d2bc', name='wildSheet2'))
    if lod == 0:
        ink = G.dot('#2b2622')
        for i in range(10):
            for j in range(10):
                yy, zz = -1.1 + 0.107 * i, up - 0.02 - 0.092 * j
                xx = 0.13 + (up - zz) * 0.034 + 0.006
                for q in (-1, 1):  # both sides of it: it was good paper, and they were poor
                    m.box((q * xx - 0.004, yy, zz - 0.055), (q * xx + 0.004, yy + 0.05 + 0.012 * ((i * j) % 3), zz), ink)
        for h in (1.0, 1.75):  # the shelf: the upper one is up still
            if h > 1.5:
                m.box((-2.0, y - 0.52, h), (0.6, y - 0.21, h + 0.05), old['X'])
                for q in (-1.8, 0.4):
                    m.strut((q, y - 0.23, h - 0.3), (q, y - 0.48, h), 0.05, 0.05, old['Z'])
            else:
                m.box((-1.0, y - 0.5, h - 0.14), (1.2, y - 0.2, h - 0.09), old['X'])
                for q in (-0.8, 1.0):
                    m.strut((q, y - 0.23, h - 0.44), (q, y - 0.46, h - 0.14), 0.05, 0.05, old['Z'])
        _book(m, Matrix.Translation((-0.9, y - 0.37, 1.8)), 0.34, 0.24, 0.17, G.dot('#5f4a3a'))  # three that have become one
        P.jar(m, (0.2, y - 0.36, 1.8), 0.35)
        P.jar(m, (0.9, y - 0.35, 0.91), 0.3)
        m.strut((-4.9, 2.7, -1.6), (-3.4, 3.2, 2.3), 0.12, 0.12, dark['Z'])
    pts = [_pt('window', (0, -y - 0.9, 0), 180), _pt('door', (3.6, -y, 0)), _pt('beam', (0.2, -0.6, up - 0.3), 90), _pt('shelf', (-0.9, y - 0.9, 1.8), 180), _pt('board', (x - 0.3, 0, 0), -90)]
    for k in range(13):
        a = TAU * k / 13
        pts.append(_pt(f'bench{k}', (3.7 * math.cos(a) * (1 if abs(math.cos(a)) < 0.9 else 0.96), 2.35 * math.sin(a), 0), round(math.degrees(math.atan2(2.35 * math.cos(a), -3.7 * math.sin(a))))))
    return L._out(m, cols, top, points=pts)


def novice_shelf(spec, lod=0):
    """The novices' small library: one shelf on two brackets, forty copies of the same book as clean as the day they came, and one that has been read to pieces and sewn
    together with red thread. Its back is at y 0 and its foot at height 0; it hangs from 1.0 to 1.6."""
    _, m, rnd, cols = _begin(spec, lod)
    dark, red = P.timber(DARK), P.timber(mire.LACQUER)
    for z in (0.98, 1.34):
        m.box((-0.95, -0.27, z), (0.95, -0.01, z + 0.035), dark['X'])
    for x in (-0.97, 0.97):
        m.box((x - 0.025, -0.29, 0.9), (x + 0.025, -0.01, 1.78), red['Z'])
    m.box((-0.95, -0.03, 1.4), (0.95, -0.005, 1.76), dark['X'])
    if lod < 2:
        cover = G.dot('#6b2f2a')
        for row, z in enumerate((1.015, 1.375)):
            for k in range(20):
                x = -0.92 + 0.088 * k + (0.1 if row and k > 12 else 0)
                m.box((x, -0.25, z), (x + 0.078, -0.06, z + 0.27), cover, skip=('bottom',))
                if lod == 0:
                    m.box((x + 0.02, -0.254, z + 0.05), (x + 0.058, -0.249, z + 0.2), P.flat('#d8c9a0', name='wildSpine'))
        x = -0.92 + 0.088 * 13
        m.box((x + 0.004, -0.262, 1.375), (x + 0.088, -0.07, 1.6), P.flat('#7d9a6a', name='wildBirdBook'), skip=('bottom',))
        if lod == 0:
            for k in range(5):
                m.box((x - 0.0, -0.268, 1.4 + 0.042 * k), (x + 0.092, -0.255, 1.408 + 0.042 * k), G.dot('#c8402f'))
    cols.append(((-1.0, -0.3, 0.9), (1.0, 0, 1.78)))
    return L._out(m, cols, 1.8, points=[_pt('look', (0, -0.9, 0), 0), _pt('birds', (0.27, -0.28, 1.5))])


def poison_bed(spec, lod=0):
    """One of the raft's floating beds: a crib of logs with earth in it, ugly plants, and a slip on a stick by each of them for the game to write on. It floats at height
    0; `beans`: the bed of beans, on poles."""
    _, m, rnd, cols = _begin(spec, lod)
    old, earth = P.timber(OLD), P.flat('#4a3f32', name='wildEarth', scale=6, depth=0.2)
    for s in (-1, 1):
        log(m, rnd, (-1.35, s * 0.62, 0.06), (1.35, s * 0.62, 0.06), 0.15, lod, n=7)
        m.box((-1.2 if s < 0 else 1.06, -0.6, 0.1), (-1.06 if s < 0 else 1.2, 0.6, 0.32), old['Y'])
    m.box((-1.07, -0.56, -0.08), (1.07, 0.56, 0.26), earth)
    cols.append(((-1.3, -0.75, -0.2), (1.3, 0.75, 0.3)))
    ugly = [P.flat(c, name='wildUgly%d' % i) for i, c in enumerate(('#5a3a5a', '#6d7a32', '#7a3b34', '#8a8f4a'))]
    beans = spec.get('beans')
    if beans and lod < 2:
        cane = P.timber('#b98a52')
        for i in range(5):
            x = -0.88 + 0.44 * i
            for s in (-1, 1):
                P.pole(m, (x, s * 0.4, 0.2), (x, s * -0.04, 1.75), 0.014, cane['Z'], n=4)
            for k in range(9 if lod == 0 else 4):
                t = (k + 0.5) / 9
                s = 1 if k % 2 else -1
                p = (x, s * (0.4 - 0.4 * t), 0.25 + 1.45 * t)
                G.leaf(m, p, G.turn(k * 2.1 + i), 0.2, 0.15, ugly[1], droop=0.7, rise=0.35, parts=2)
                if k % 3 == 1 and lod == 0:
                    m.tube([(p, 0.012), ((p[0] + 0.02, p[1] + s * 0.05, p[2] - 0.17), 0.009)], ugly[3], n=4, cap_end=True)
        P.pole(m, (-1.0, 0, 1.72), (1.0, 0, 1.73), 0.014, cane['X'], n=4)
    elif lod < 2:
        for i in range(8):
            x, y, kind = -0.84 + 0.56 * (i % 4), (-0.28, 0.28)[i // 4], (i * 3) % 4
            if kind == 0:  # a thing like a fist
                P.ball(m, (x, y, 0.36), 0.15, ugly[0], n=8 if lod == 0 else 5, rings=5, squash=(1, 1, 1.2))
                for k in range(6):
                    G.leaf(m, (x, y, 0.5), G.turn(k * 1.05), 0.16, 0.07, ugly[2], droop=1.2, rise=0.8, parts=2)
            elif kind == 1:
                for k in range(9 if lod == 0 else 4):
                    G.leaf(m, (x, y, 0.24), G.turn(k * 2.4), rnd.uniform(0.3, 0.46), 0.13, ugly[1], droop=0.9, rise=1.0, parts=3)
            elif kind == 2:  # spikes
                for k in range(7 if lod == 0 else 4):
                    d = G.turn(k * 0.9)
                    m.tube([((x, y, 0.22), 0.035), ((x + 0.07 * d.x, y + 0.07 * d.y, 0.5), 0.028), ((x + 0.18 * d.x, y + 0.18 * d.y, 0.72 + 0.05 * (k % 3)), 0.004)], ugly[2], n=5)
            else:
                m.tube([((x, y, 0.22), 0.03), ((x + 0.03, y, 0.6), 0.02)], ugly[3], n=5)
                m.lathe([(0, 0.0), (0.13, 0.03), (0.17, 0.12), (0.1, 0.1), (0, 0.05)], ugly[0], n=8 if lod == 0 else 5, smooth=False, M=Matrix.Translation((x + 0.03, y, 0.56)) @ Matrix.Rotation(0.5, 4, 'X'))
    if lod < 2:
        for i in range(3):
            x = -0.62 + 0.62 * i
            P.pole(m, (x, -0.52, 0.2), (x, -0.55, 0.62), 0.012, old['Z'], n=4)
            m.box((x - 0.13, -0.58, 0.48), (x + 0.13, -0.56, 0.66), P.flat('#c2a878', name='wildSlip'))
    return L._out(m, cols, 1.8 if beans else 0.8, points=[_pt('look', (0, -1.6, 0)), *[_pt(f'label{i}', (-0.62 + 0.62 * i, -0.585, 0.57)) for i in range(3)]])


def stake_washing(spec, lod=0):
    """A drying line by the Stake Field: four small shirts, and one large pair of trousers that somebody from Reedmoor is waiting for."""
    _, m, rnd, cols = _begin(spec, lod)
    old = P.timber(OLD)
    for s in (-1, 1):
        P.pole(m, (s * 2.4, 0, -0.5), (s * 2.52, 0, 1.95), 0.05, old['Z'], n=6 if lod == 0 else 4)
        m.strut((s * 2.47, 0, 1.2), (s * 3.1, 0, -0.2), 0.05, 0.05, old['Z'])
        cols.append(((s * 2.46 - 0.07, -0.07, 0), (s * 2.46 + 0.07, 0.07, 1.95)))
    rope(m, (-2.5, 0, 1.85), (2.5, 0, 1.85), 0.012, 0.12, lod)
    for k, (x, c) in enumerate(((-1.9, '#b9ad92'), (-1.15, '#5f7f8f'), (-0.4, '#a8643a'), (0.35, '#7d9a6a'))):
        _shirt(m, (x, 0, 1.84 - 0.12 * (1 - (x / 2.5) ** 2)), 0.44, 0.5, G.dot(c), k=k)
    _shirt(m, (1.45, 0, 1.79), 0.62, 1.05, G.dot('#3f4a52'), trousers=True, k=5)
    return L._out(m, cols, 2.0, points=[_pt('look', (0, -1.4, 0), 0)])


def pit_boards(spec, lod=0):
    """The board by Whitepan's four pits: two posts and four planks one under another, the last planed and painted and waiting. All are blank; the game writes on them."""
    _, m, rnd, cols = _begin(spec, lod)
    old = P.timber(OLD)
    for s in (-1, 1):
        m.strut((s * 0.72, 0.05, -0.5), (s * 0.7, 0.05, 2.15), 0.11, 0.11, old['Z'])
        cols.append(((s * 0.71 - 0.07, -0.02, 0), (s * 0.71 + 0.07, 0.12, 2.15)))
    for k in range(4):
        z = 1.87 - 0.37 * k
        turn = Matrix.Translation((0, -0.03, z)) @ Matrix.Rotation((0.02, -0.03, 0.015, 0.0)[k], 4, 'Y')
        m.box((-0.86, -0.02, -0.145), (0.86, 0.02, 0.145), P.flat('#e0dccb', name='wildFreshPaint') if k == 3 else P.flat(('#b8a57c', '#a8966e', '#c2ae84')[k], name='wildPlank%d' % k), M=turn)
    if lod < 2:
        W.board_roof(m, rnd, (0.98, 0.28), (0.98, 0.0), 2.12, 2.32, lod, stones=False, at=(0, 0.05))
    return L._out(m, cols, 2.35, points=[*[_pt(f'name{k}', (0, -0.055, 1.87 - 0.37 * k)) for k in range(4)], _pt('look', (0, -1.5, 0), 0)])


def clay_on_dish(m, spec):
    """What Whitepan has in its shrine: a lump of clay on a dish, with one thumb mark."""
    m.lathe([(0, 0), (0.12, 0), (0.2, 0.035), (0.19, 0.04), (0.11, 0.015), (0, 0.015)], P.flat('#dcd6c6', name='wildSlipWhite'), n=14, smooth=False)
    c = P.flat('#a9a49a', name='wildRawClay')
    P.ball(m, (0.0, 0, 0.09), 0.115, c, n=11, rings=7, squash=(1.08, 0.95, 0.78))
    P.ball(m, (0.05, 0.02, 0.14), 0.07, c, n=8, rings=5, squash=(1, 1, 0.8))
    m.lathe([(0.028, 0), (0, -0.006)], G.dot('#7f7a72'), n=8, smooth=False, M=W._aim((-0.03, -0.088, 0.125), (-0.045, -0.13, 0.16)) @ Matrix.Diagonal((1, 1.4, 1, 1)), hint=(0, -0.5, 1))


def barrow_rooms(spec, lod=0):
    """What is under the barrow's turf, in two rooms, seen only from inside: from the door (-Y) a short passage, the middle room with a bench along either wall for twelve
    oarsmen (`oar0` to `oar11`, six a side, looking toward the door; a cushion on each place) and how it goes painted over their heads, and the inner room with a
    bier. The floor is at height 0; `door` belongs where the barrow's `door` is."""
    _, m, rnd, cols = _begin(spec, lod)
    plaster, stone, dark = P.flat('#b7ab8e', name='wildTombPlaster', bands=True), P.stone(0.7, 0.35, hexcol='#7d857e'), P.timber(DARK)
    spans = [(-1.0, 1.0, 0.0, 2.4, 2.1), (-3.0, 3.0, 2.4, 11.4, 2.9), (-0.8, 0.8, 11.4, 12.4, 2.0), (-2.2, 2.2, 12.4, 16.4, 2.7)]

    def quad(p, mat, hint):
        m.add(p, [(0, 1, 2, 3)], mat, smooth=False, hint=hint)
    for i, (x0, x1, y0, y1, h) in enumerate(spans):
        mat = plaster if i in (1, 3) else stone
        quad([(x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0)], stone, (0, 0, 1))
        quad([(x0, y0, h), (x1, y0, h), (x1, y1, h), (x0, y1, h)], dark['X'], (0, 0, -1))
        for x, s in ((x0, 1), (x1, -1)):
            quad([(x, y0, 0), (x, y1, 0), (x, y1, h), (x, y0, h)], mat, (s, 0, 0))
            cols.append(((min(x, x - s * 0.4), y0, 0), (max(x, x - s * 0.4), y1, h)))
        cols.append(((x0, y0, -0.4), (x1, y1, 0)))
        if lod < 2:
            for k in range(max(1, round((y1 - y0) / 1.5))):  # the beams over it
                y = y0 + (y1 - y0) * (k + 0.5) / max(1, round((y1 - y0) / 1.5))
                m.box((x0, y - 0.1, h - 0.2), (x1, y + 0.1, h - 0.01), dark['X'])
    for y, i, j, s in ((2.4, 1, 0, 1), (11.4, 1, 2, -1), (12.4, 3, 2, 1)):  # the walls the passages come through
        X, H, w, h = spans[i][1], spans[i][4], spans[j][1], spans[j][4]
        for a, b, c, d in ((-X, -w, 0, H), (w, X, 0, H), (-w, w, h, H)):
            quad([(a, y, c), (b, y, c), (b, y, d), (a, y, d)], plaster, (0, s, 0))
            if c == 0:
                cols.append(((a, min(y, y - s * 0.3), 0), (b, max(y, y - s * 0.3), H)))
    quad([(-2.2, 16.4, 0), (2.2, 16.4, 0), (2.2, 16.4, 2.7), (-2.2, 16.4, 2.7)], plaster, (0, -1, 0))
    cols.append(((-2.2, 16.4, 0), (2.2, 16.8, 2.7)))
    pts = [_pt('door', (0, 0, 0)), _pt('stand', (0, 3.2, 0), 180), _pt('rao', (0, 14.9, 0.62)), _pt('look', (0, 12.9, 0), 180), _pt('wall', (2.15, 14.4, 1.5), -90)]
    rouge, blue, ink = P.flat('#8f4a34', name='wildTombRed'), P.flat('#5a7480', name='wildTombBlue'), G.dot('#3a342c')
    for s in (-1, 1):
        x0, x1 = sorted((s * 2.98, s * 2.35))
        m.box((x0, 3.0, 0), (x1, 10.8, 0.4), stone, skip=('bottom',))
        cols.append(((x0, 3.0, 0), (x1, 10.8, 0.4)))
        for k in range(6):
            y = 3.65 + 1.3 * k
            pts.append(_pt(f'oar{k + (6 if s > 0 else 0)}', (s * 2.6, y, 0.47), 0))
            if lod < 2:
                m.box((s * 2.6 - 0.22, y - 0.2, 0.4), (s * 2.6 + 0.22, y + 0.24, 0.47), G.dot(('#7a3b34', '#4a5a78', '#7d7a4a')[k % 3]), skip=('bottom',))
        if lod < 2:
            xw = s * 2.985
            for a, b in ((1.62, 1.66), (2.4, 2.44)):  # how it goes, painted over their heads: a line of oars, down, back, up
                m.box((min(xw, xw + s * 0.012), 2.7, a), (max(xw, xw + s * 0.012), 11.1, b), rouge)
            for k in range(12 if lod == 0 else 6):
                y = 3.1 + (0.66 if lod == 0 else 1.32) * k
                an = math.sin(TAU * k / 4) * 0.55
                T = Matrix.Translation((xw, y, 2.03)) @ Matrix.Rotation(an + math.pi / 2, 4, 'X')
                m.box((-0.008, -0.02, -0.3), (0.008, 0.02, 0.3), ink, M=T)
                m.box((-0.014, -0.06, -0.36), (0.014, 0.06, -0.16), blue, M=T)
                if lod == 0:
                    m.lathe([(0.055, 0), (0, 0.004)], rouge, n=8, smooth=False, M=Matrix.Translation((xw - s * 0.004, y + 0.24, 2.2)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'Y'), hint=(-s, 0, 0))
    # the bier, and the pair of oars crossed over the foot of it
    m.box((-0.75, 13.5, 0), (0.75, 15.9, 0.5), stone, skip=('bottom',))
    m.box((-0.62, 13.6, 0.5), (0.62, 15.8, 0.6), dark['Y'])
    cols.append(((-0.75, 13.5, 0), (0.75, 15.9, 0.6)))
    if lod < 2:
        cloak = P.flat('#3f4f58', name='wildBoatCloak')  # a boat cloak, over something long
        rows = [(13.72, 0.46, 0.05), (13.95, 0.42, 0.24), (14.6, 0.45, 0.2), (15.1, 0.5, 0.3), (15.45, 0.42, 0.26), (15.7, 0.25, 0.12)]
        q = 8 if lod == 0 else 4
        v = [(w * math.cos(math.pi * i / q) * 1.15, y, 0.602 + h * math.sin(math.pi * i / q) ** 0.7) for y, w, h in rows for i in range(q + 1)]
        m.add(v, [(j * (q + 1) + i, j * (q + 1) + i + 1, (j + 1) * (q + 1) + i + 1, (j + 1) * (q + 1) + i) for j in range(5) for i in range(q)] + [tuple(range(q + 1)), tuple(5 * (q + 1) + i for i in range(q + 1))], cloak, smooth=lod == 0, hint=lambda c: Vector((c.x, (c.y - 14.7) * 0.3, 0.5)))
        for s in (-1, 1):
            _oar(m, Matrix.Translation((s * -0.95, 16.18 - 0.05 * s, 0.12)) @ Matrix.Rotation(s * 0.62, 4, 'Y'), 2.6)
    return L._out(m, cols, 3.0, points=pts)


def _oar(m, M, long_=3.0):
    """An oar standing on its blade: M's origin is the blade's tip, +Z is toward the handle."""
    old, dark = P.timber('#7a6248'), P.timber(DARK)
    m.tube([(tuple(M @ Vector((0, 0, 0.5))), 0.03), (tuple(M @ Vector((0, 0, long_ - 0.35))), 0.034), (tuple(M @ Vector((0, 0, long_ - 0.33))), 0.024), (tuple(M @ Vector((0, 0, long_))), 0.022)], old['Z'], n=7, side_ref=tuple(M.to_3x3() @ Vector((1, 0, 0))), cap_start=True, cap_end=True)
    m.add([tuple(M @ Vector(p)) for p in ((-0.04, 0, 0.75), (0.04, 0, 0.75), (0.09, 0, 0.45), (0.085, 0, 0.02), (-0.085, 0, 0.02), (-0.09, 0, 0.45))] + [tuple(M @ Vector(p)) for p in ((0, 0.022, 0.75), (0, 0.02, 0.02), (0, -0.022, 0.75), (0, -0.02, 0.02))],
          [(0, 5, 4, 7, 6), (1, 2, 3, 7, 6), (0, 5, 4, 9, 8), (1, 2, 3, 9, 8), (4, 7, 3, 9), (0, 6, 1, 8)], dark['Z'], smooth=False)


def barrow_oar(m, spec):
    """One of the crew's oars, 3.4 m, held where the origin is: it goes out toward +X and down, and through the wall."""
    M = Matrix.Rotation(math.radians(-96), 4, 'Y') @ Matrix.Translation((0, 0, -3.1))
    _oar(m, M, 3.4)


def barrow_shore_post(spec, lod=0):
    """The post on the shore with a rope on it as thick as an arm, and behind it the row of old holes it has been moved from. The rope runs out toward -Y into the water;
    `slack`: the same afterwards, when nothing is pulling."""
    _, m, rnd, cols = _begin(spec, lod)
    dark, wet, mud = P.timber(DARK), P.flat('#6f6248', name='wildWetRope', scale=12, depth=0.24), P.flat('#3f372b', name='wildHole')
    post(m, cols, (0, 0), 0.17, -0.8, 1.45, dark, lod)
    m.strut((0.0, 1.35, -0.3), (0, 0.1, 0.95), 0.12, 0.12, dark['Y'])
    n = 7 if lod == 0 else 4
    for k in range(3 if lod < 2 else 1):
        m.tube([(((0.2 * math.cos(a)), 0.2 * math.sin(a), 0.82 + 0.095 * k + 0.02 * math.sin(a)), 0.05) for a in (TAU * i / 10 for i in range(11))], wet, n=n)
    if spec.get('slack'):
        line = [((0.05, -0.2, 0.86), 0.05), ((0.1, -0.5, 0.3), 0.05), ((0.35, -1.2, 0.05), 0.05), ((-0.3, -2.6, 0.03), 0.05), ((0.25, -4.2, 0.0), 0.05), ((-0.1, -6.0, -0.2), 0.05), ((0.0, -8.0, -0.7), 0.05)]
    else:
        line = [((0.05, -0.2, 0.86), 0.05), ((0.03, -2.6, 0.5), 0.05), ((0.0, -5.4, 0.12), 0.05), ((0.0, -8.0, -0.25), 0.05)]
    m.tube(line, wet, n=n, side_ref=(1, 0, 0), cap_start=True, cap_end=True)
    if lod < 2:
        for k in range(4):
            y = 1.9 + 1.25 * k
            m.lathe([(0.34, 0.0), (0.24, 0.05), (0.17, 0.03)], P.flat('#5a4d3a', name='wildSpoil'), n=8, smooth=False, M=Matrix.Translation((0.1 * (k % 2), y, 0)))
            m.lathe([(0.175, 0.031), (0, 0.022)], mud, n=8, smooth=False, M=Matrix.Translation((0.1 * (k % 2), y, 0)), hint=(0, 0, 1))
    return L._out(m, cols, 1.5, points=[_pt('look', (0.9, 0.3, 0), -90), _pt('rope', (0.0, -5.4, 0.12))])


def last_lamp_hook(spec, lod=0):
    """The last lamp hook before the Unlit Quarter: a crooked post on a stone with an iron arm, soot over it, and the guide rope made fast lower down."""
    _, m, rnd, cols = _begin(spec, lod)
    dark = P.timber(DARK)
    m.tube([((0, 0, -0.5), 0.09), ((0.02, 0, 1.2), 0.075), ((-0.05, 0.02, 2.35), 0.06)], dark['Z'], n=(8, 5, 4)[lod], side_ref=(1, 0, 0), cap_end=True)
    cols.append(((-0.12, -0.1, 0), (0.1, 0.1, 2.35)))
    m.tube([((-0.04, 0, 2.2), 0.022), ((0.1, -0.25, 2.36), 0.02), ((0.13, -0.55, 2.3), 0.018), ((0.13, -0.62, 2.16), 0.016), ((0.13, -0.56, 2.08), 0.014), ((0.13, -0.5, 2.13), 0.012)], W.iron(), n=6 if lod == 0 else 3, side_ref=(1, 0, 0), cap_end=True)
    if lod < 2:
        m.box((-0.06, -0.08, 2.0), (0.05, 0.02, 2.1), W.iron())
        for i in range(6):
            a = TAU * i / 6
            C._rock(m, rnd, (0.22 * math.cos(a), 0.22 * math.sin(a), 0.04), (0.17, 0.14, 0.12), C._rockmat())
        lash(m, (0.018, 0, 0.92), (0.02, 0, 1.06), 0.082, lod)
    return L._out(m, cols, 2.4, points=[_pt('lamp', (0.13, -0.57, 2.1)), _pt('rope', (0.02, -0.1, 1.0)), _pt('stand', (0.5, 0.9, 0), 180)])


def night_bed(spec, lod=0):
    """A bed of the night garden, 2.4 m by 1.2: black earth without a weed in it, edged with roof tiles stood on end."""
    _, m, rnd, cols = _begin(spec, lod)
    earth, tile, pale = P.flat('#2f2b28', name='wildNightEarth', scale=6, depth=0.16), P.flat(fens.SLATE, name='fenSlate', bands=True), G.dot('#8fa39c')
    k = (6, 3, 1)[lod]
    v = [(-1.15 + 2.3 * i / k, -0.55 + 1.1 * j / 3, (0.12 + 0.07 * math.sin(math.pi * j / 3)) + (rnd.uniform(-0.015, 0.015) if lod == 0 else 0)) for j in range(4) for i in range(k + 1)]
    m.add(v, [(j * (k + 1) + i, j * (k + 1) + i + 1, (j + 1) * (k + 1) + i + 1, (j + 1) * (k + 1) + i) for j in range(3) for i in range(k)], earth, smooth=False, hint=(0, 0, 1))
    if lod == 2:
        m.box((-1.2, -0.6, -0.1), (1.2, 0.6, 0.11), tile, skip=('bottom', 'top'))
    else:
        for way, half, off, n in (('X', 1.2, 0.6, 9), ('Y', 0.6, 1.2, 4)):
            for s in (-1, 1):
                for i in range(n):
                    p = -half + 2 * half * (i + 0.5) / n
                    M = Matrix.Translation((p, s * off, 0) if way == 'X' else (s * off, p, 0)) @ kit.rot_z((0 if way == 'X' else 90) + rnd.uniform(-4, 4)) @ Matrix.Rotation(rnd.uniform(-0.06, 0.06), 4, 'Y')
                    w = half / n * 0.94
                    q = 4 if lod == 0 else 2
                    c = [(-w + 2 * w * u / q, 0.05 * math.sin(math.pi * u / q)) for u in range(q + 1)]
                    vv = [(x, y + e, z) for z in (-0.12, 0.24) for e in (-0.014, 0.014) for x, y in c]
                    r = q + 1
                    m.add(vv, [(u, u + 1, 2 * r + u + 1, 2 * r + u) for u in range(q)] + [(r + u, r + u + 1, 3 * r + u + 1, 3 * r + u) for u in range(q)] + [(2 * r + u, 2 * r + u + 1, 3 * r + u + 1, 3 * r + u) for u in range(q)] + [(0, r, 3 * r, 2 * r), (q, r + q, 3 * r + q, 2 * r + q)], tile, smooth=False, M=M)
        for i in range(9 if lod == 0 else 4):  # what comes up here
            x, y = -0.95 + 0.24 * i, 0.22 * (-1) ** i
            G.leaf(m, (x, y, 0.14), G.turn(i * 2.0), 0.24, 0.09, G.dot('#2f4038'), droop=0.5, rise=0.9, parts=2)
            P.pole(m, (x, y, 0.13), (x + 0.02, y, 0.36), 0.006, G.dot('#2f4038'), n=3)
            P.ball(m, (x + 0.02, y, 0.38), 0.022, pale, n=5, rings=3)
    cols.append(((-1.22, -0.62, 0), (1.22, 0.62, 0.22)))
    return L._out(m, cols, 0.4, points=[_pt('flower', (0.0, 0.0, 0.18)), _pt('seat', (0, -1.0, 0), 0)])


def night_sundial(spec, lod=0):
    """Something round, on a pillar: a sundial that counts only the bright hours. Its letters go round the edge, cut to be read with a finger."""
    _, m, rnd, cols = _begin(spec, lod)
    face, cap, cut = P.flat('#6f7f7c', name='wildSunkCap', bands=True), P.flat('#8a9793', name='wildDialFace', bands=True), G.dot('#2b3234')
    n = (16, 10, 6)[lod]
    m.lathe([(0.34, -0.5), (0.34, 0.12), (0.22, 0.2), (0.15, 0.32), (0.13, 0.8), (0.22, 0.92), (0.24, 0.98)], face, n=n, smooth=False)
    M = Matrix.Translation((0, 0, 1.03)) @ Matrix.Rotation(math.radians(14), 4, 'X')
    m.lathe([(0, -0.055), (0.4, -0.055), (0.42, -0.03), (0.42, 0.035), (0.39, 0.045), (0, 0.045)], cap, n=(28, 14, 8)[lod], smooth=False, M=M)
    if lod < 2:
        m.lathe([(0.3, 0.046), (0.3, 0.052), (0.285, 0.052), (0.285, 0.046)], cut, n=(28, 14, 8)[lod], smooth=False, loop=True, M=M)
        m.add([(-0.007, -0.02, 0.045), (0.007, -0.02, 0.045), (0.007, 0.2, 0.045), (-0.007, 0.2, 0.045), (-0.004, 0.17, 0.21), (0.004, 0.17, 0.21)], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)], P.flat(W.VERDI, name='wildVerdigris', bands=True), smooth=False, M=M)
    if lod == 0:
        for k in range(26):  # I COUNT ONLY THE BRIGHT HOURS
            if k in (1, 7, 12, 16, 23):
                continue
            T = M @ kit.rot_z(-360 * k / 26) @ Matrix.Translation((0, 0.345, 0.0455))
            m.box((-0.014, -0.018, 0), (0.014, -0.01, 0.003), cut, M=T)
            m.box((-0.004 + 0.008 * (k % 3 - 1), -0.018, 0), (0.004 + 0.008 * (k % 3 - 1), 0.02, 0.003), cut, M=T)
        for k in range(9):
            m.box((-0.004, 0.2, 0.0455), (0.004, 0.27, 0.0485), cut, M=M @ kit.rot_z(-80 + 20 * k))
        P.ball(m, (0.2, -0.12, 0.95), 0.12, P.flat(mire.MOSS, name='mireMoss'), n=6, rings=4, squash=(1.2, 1, 0.5))
    cols += [((-0.3, -0.3, -0.5), (0.3, 0.3, 0.9)), ((-0.4, -0.4, 0.9), (0.4, 0.4, 1.12))]
    return L._out(m, cols, 1.2, points=[_pt('stand', (0, -0.9, 0), 0), _pt('letters', (0, -0.35, 1.1), 0)])


def night_steps(spec, lod=0):
    """Nine steps down from the top of the garden wall (at -0.14, and +Y) into the garden, toward -Y; the last three are dry."""
    _, m, rnd, cols = _begin(spec, lod)
    wet, dry = P.flat('#4a5654', name='wildStepWet', bands=True), P.flat('#8a9793', name='wildDialFace', bands=True)
    for k in range(9):
        z, y = -0.14 - 0.2 * (k + 1), -0.34 * k
        box = ((-0.8 + 0.02 * rnd.random(), y - 0.36, z - 0.35), (0.8 + 0.004 * (k % 2), y, z))
        m.box(*box, dry if k > 5 else wet, skip=() if lod == 0 else ('bottom',))
        cols.append(((-0.8, y - 0.34, z - 0.35), (0.8, y, z)))
        if lod == 0 and k < 6:
            P.ball(m, (-0.7 + 0.13 * k, y - 0.1, z), 0.1, P.flat(mire.MOSS, name='mireMoss'), n=6, rings=4, squash=(1.4, 0.8, 0.25))
    for s in (-1, 1):  # the walls that hold it
        v = [(s * 0.82 + e, y, z) for e in (-0.0, s * 0.3) for y, z in ((0, -2.4), (0, -0.05), (-3.2, -1.8), (-3.2, -2.4))]
        m.add(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6)], P.stone(0.9, 0.34, hexcol='#5f6b6c'), smooth=False)
        cols.append(((min(s * 0.82, s * 1.12), -3.2, -2.4), (max(s * 0.82, s * 1.12), 0, -0.2)))
    return L._out(m, cols, 0, points=[_pt('top', (0, 0.4, -0.14), 180), _pt('foot', (0, -3.5, -1.94))])


def courier_bag(m, spec):
    """The courier's bag, on its nail: canvas gone soft, a flap, a strap mended with every kind of thread there is, and one letter in it. The nail is the origin; the wall is
    at y 0."""
    cloth, strap, page = P.flat('#8a7a58', name='wildCanvas', scale=9, depth=0.16), P.flat('#6a5238', name='wildStrap'), P.flat('#e2d6b8', name='wildPaper')
    m.tube([((0, 0.04, 0.0), 0.011), ((0, -0.07, 0.015), 0.011)], W.iron(), n=6, side_ref=(1, 0, 0), cap_end=True)
    for s in (-1, 1):
        m.add([(s * a + d, -0.045 - e, z) for d in (-0.018, 0.018) for a, e, z in ((0.0, 0, 0.012), (0.1, 0.0, -0.22), (0.15, 0.01, -0.5))] + [(s * a + d, -0.053 - e, z) for d in (-0.018, 0.018) for a, e, z in ((0.0, 0, 0.012), (0.1, 0.0, -0.22), (0.15, 0.01, -0.5))], [(0, 1, 4, 3), (1, 2, 5, 4), (6, 7, 10, 9), (7, 8, 11, 10), (0, 1, 7, 6), (1, 2, 8, 7), (3, 4, 10, 9), (4, 5, 11, 10)], strap, smooth=False)
        for k, c in enumerate(('#c8402f', '#5f7f8f', '#d6c08a', '#7d9a6a')):
            t = 0.2 + 0.2 * k
            m.box((s * 0.12 * t * 1.05 - 0.021, -0.064, -0.42 * t - 0.012), (s * 0.12 * t * 1.05 + 0.021, -0.036, -0.42 * t + 0.012), G.dot(c))
    v = [(x, y, z) for z, w, d in ((-0.48, 0.17, 0.05), (-0.65, 0.2, 0.09), (-0.82, 0.185, 0.085), (-0.86, 0.15, 0.04)) for x, y in ((-w, -0.008), (w, -0.008), (w, -0.012 - d), (-w, -0.012 - d))]
    m.add(v, [(4 * j + i, 4 * j + (i + 1) % 4, 4 * j + 4 + (i + 1) % 4, 4 * j + 4 + i) for j in range(3) for i in range(4)] + [(0, 1, 2, 3), (12, 13, 14, 15)], cloth, smooth=False)
    m.add([(-0.18, -0.02, -0.468), (0.18, -0.02, -0.468), (0.205, -0.108, -0.6), (0.17, -0.112, -0.72), (-0.17, -0.112, -0.72), (-0.205, -0.108, -0.6)] + [(-0.18, -0.03, -0.462), (0.18, -0.03, -0.462), (0.21, -0.118, -0.595), (0.172, -0.122, -0.73), (-0.172, -0.122, -0.73), (-0.21, -0.118, -0.595)], [(6, 7, 8, 11), (11, 8, 9, 10), (2, 3, 9, 8), (3, 4, 10, 9), (4, 5, 11, 10), (1, 2, 8, 7), (5, 0, 6, 11), (0, 1, 7, 6)], P.flat('#75674a', name='wildCanvasFlap', scale=9, depth=0.16), smooth=False)
    m.box((-0.02, -0.132, -0.7), (0.02, -0.118, -0.66), G.dot('#c9a24a'))
    m.box((-0.1, -0.05, -0.56), (0.08, -0.042, -0.425), page, M=Matrix.Rotation(0.12, 4, 'Y') @ Matrix.Translation((0.06, 0, 0)))


def plaited_reeds(m, spec):
    """Three reeds plaited and laid in a ring on a well's lid, with a letter under them: what the last courier left where there was nobody to give it to."""
    green = [P.flat(c, name='wildPlait%d' % i) for i, c in enumerate(('#7f8a4a', '#94a05a', '#6a7540'))]
    k = 44
    for j in range(3):
        pts = []
        for i in range(k + 1):
            a, w = TAU * i / k, TAU * i / k * 8 + TAU * j / 3
            r = 0.2 + 0.022 * math.sin(w)
            pts.append(((r * math.cos(a), r * math.sin(a), 0.026 + 0.012 * math.sin(2 * w)), 0.012))
        m.tube(pts, green[j], n=4, smooth=False)
    for j in range(3):  # the ends, not cut
        G.leaf(m, (0.2, 0.0, 0.03), (0.6, 0.5 * (j - 1), 0), 0.28, 0.022, green[j], droop=0.2, rise=0.12, parts=2)
    m.box((-0.12, -0.08, 0.002), (0.12, 0.08, 0.008), P.flat('#e2d6b8', name='wildPaper'), M=kit.rot_z(17))


def haft_shrine(spec, lod=0):
    """The fishermen's shrine built up against the Haft (which is at +Y) out of driftwood: a shelf, a cup, a lamp in a crab's shell, and two sets of offerings, one at each end
    of the shelf, the same size to a hair."""
    _, m, rnd, cols = _begin(spec, lod)
    drift = P.flat('#a39a8a', name='wildDrift', bands=True)
    n = 7 if lod == 0 else 4
    for s in (-1, 1):
        m.tube([((s * 0.78, -0.35, -0.4), 0.075), ((s * 0.72, -0.3, 0.8), 0.06), ((s * 0.82, -0.25, 1.75), 0.045)], drift, n=n, side_ref=(1, 0, 0), cap_end=True)
        m.tube([((s * 0.7, 0.45, -0.4), 0.07), ((s * 0.76, 0.4, 1.95), 0.05)], drift, n=n, side_ref=(1, 0, 0), cap_end=True)
        m.tube([((s * 0.8, -0.55, 1.6), 0.045), ((s * 0.76, 0.6, 2.0), 0.05)], drift, n=n, side_ref=(1, 0, 0), cap_start=True, cap_end=True)
        cols.append(((s * 0.76 - 0.1, -0.45, 0), (s * 0.76 + 0.1, 0.5, 1.8)))
    for k in range(6 if lod == 0 else 3):  # a roof of ship's boards, no two of one ship
        y = -0.5 + 0.2 * k * (1 if lod == 0 else 2)
        c = ('#8f8574', '#5f7f8f', '#a39a8a', '#8f4a34', '#a39a8a', '#7a7468')[k]
        m.box((-1.05 - 0.07 * (k % 2), -0.11 * (1 if lod == 0 else 2), 0.0), (1.02 + 0.06 * (k % 3), 0.1 * (1 if lod == 0 else 2), 0.035), P.flat(c, name='wildWreck%d' % k, bands=True), M=Matrix.Translation((0, y, 1.84 + 0.35 * y + 0.012 * (k % 2))) @ Matrix.Rotation(math.atan(0.35), 4, 'X'))
    m.box((-0.95, -0.36, 0.86), (0.95, 0.3, 0.92), drift)
    m.box((-0.78, 0.3, 0.5), (0.78, 0.36, 1.75), P.flat('#7a7468', name='wildWreck5', bands=True))
    cols.append(((-0.95, -0.36, 0.86), (0.95, 0.36, 0.92)))
    pts = [_pt('look', (0, -1.3, 0), 0), _pt('light', (0, -0.05, 1.03))]
    if lod < 2:
        shell, fish = P.flat('#b8643a', name='wildCrab'), P.flat('#8fa3ac', name='wildFish')
        M = Matrix.Translation((0, 0.0, 0.92))
        m.lathe([(0.05, 0), (0.13, 0.035), (0.145, 0.075), (0.12, 0.08), (0.05, 0.04), (0, 0.035)], shell, n=11 if lod == 0 else 6, smooth=False, M=M @ Matrix.Diagonal((1.25, 0.9, 1, 1)))
        P.ball(m, (0.02, 0, 1.03), 0.024, G.lit('#ffcf7a'), n=6, rings=5, squash=(0.8, 0.8, 1.9))
        if lod == 0:
            for s in (-1, 1):
                for k in range(3):
                    P.pole(m, (s * 0.15, -0.04 + 0.05 * k, 0.985), (s * 0.23, -0.07 + 0.06 * k, 1.03 - 0.01 * k), 0.008, shell, n=4)
        _bowl(m, (-0.02, -0.24, 0.92), 0.055, P.flat('#c9bfa6', name='wildBowl'))
        for s in (-1, 1):  # two of everything
            x = s * 0.62
            _bowl(m, (x, 0.12, 0.92), 0.08, P.flat('#c9bfa6', name='wildBowl'))
            F = Matrix.Translation((x, -0.16, 0.945)) @ kit.rot_z(8 * s)
            m.tube([(tuple(F @ Vector((-0.15, 0, 0))), 0.006), (tuple(F @ Vector((-0.09, 0, 0))), 0.026), (tuple(F @ Vector((0.0, 0, 0))), 0.03), (tuple(F @ Vector((0.1, 0, 0))), 0.012)], fish, n=6, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
            m.add([(0.095, 0, 0.004), (0.165, 0.045, 0.004), (0.145, 0, 0.004), (0.165, -0.045, 0.004)], [(0, 1, 2, 3)], fish, smooth=False, M=F, hint=(0, 0, 1))
            for k in range(3):
                P.pole(m, (x + 0.02 * k - 0.02, 0.22, 0.92), (x + 0.024 * k - 0.026, 0.215, 1.12), 0.004, G.dot('#8f4a34'), n=3)
    return L._out(m, cols, 2.1, points=pts)


def forty_knots(m, spec):
    """What is in the river shrine at Ropewater: forty knots of rope on a dark board, one for each year that the ferry has run and lost nobody, and the forty-first lying before
    them, half tied, beside a cup. 0.9 m wide; its back is at y 0, its foot at height 0."""
    dark = P.timber(DARK)
    m.box((-0.45, -0.05, 0.0), (0.45, 0.0, 0.62), dark['X'])
    m.box((-0.48, -0.3, -0.04), (0.48, 0.0, 0.0), dark['X'])
    for k in range(40):
        x, z = -0.38 + 0.0845 * (k % 10), 0.52 - 0.14 * (k // 10)
        t = k % 4
        mat = P.flat(('#a08a5e', '#7d6d4c', '#5f5646', '#b39a6a')[t], name='wildRope%d' % t)
        m.tube([((x + 0.02 * math.cos(a), -0.066 + 0.008 * math.sin(2 * a), z + 0.02 * math.sin(a)), 0.009) for a in (TAU * i / 6 for i in range(7))], mat, n=4)
        m.tube([((x - 0.03, -0.06, z - 0.035), 0.008), ((x, -0.078, z), 0.009), ((x + 0.03, -0.06, z - 0.03 + 0.02 * (k % 2)), 0.008)], mat, n=4, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    new = P.flat('#d6c08a', name='wildSplice')
    m.tube([((-0.24, -0.2, 0.012), 0.011), ((-0.08, -0.17, 0.012), 0.011), ((0.0, -0.2, 0.014), 0.011), ((-0.04, -0.245, 0.02), 0.011), ((-0.1, -0.21, 0.034), 0.011), ((-0.04, -0.14, 0.024), 0.011), ((0.12, -0.12, 0.012), 0.011)], new, n=5, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    _bowl(m, (0.32, -0.19, 0.0), 0.06, P.flat('#c9bfa6', name='wildBowl'))


def ferry_bell_post(spec, lod=0):
    """The bell post at the top of the landing at Ropewater: stout, an iron hook at 2.2 m with nothing on it, and a nail lower down. `ferryBell` hangs from the point `hook`,
    `saucepan` from `nail`."""
    _, m, rnd, cols = _begin(spec, lod)
    dark = P.timber(DARK)
    post(m, cols, (0, 0), 0.16, -0.7, 2.5, dark, lod)
    m.lathe([(0.24, 2.5), (0.2, 2.56), (0, 2.68)], dark['X'], n=(8, 6, 4)[lod], smooth=False)
    m.tube([((0, -0.12, 2.32), 0.026), ((0, -0.36, 2.36), 0.025), ((0, -0.48, 2.26), 0.022), ((0, -0.42, 2.17), 0.02), ((0, -0.35, 2.21), 0.014)], W.iron(), n=6 if lod == 0 else 3, side_ref=(1, 0, 0), cap_end=True)
    if lod < 2:
        m.box((-0.05, -0.19, 2.24), (0.05, -0.13, 2.42), W.iron())
        P.pole(m, (0, -0.1, 1.42), (0, -0.26, 1.44), 0.012, W.iron(), n=5)
        for s in (-1, 1):
            m.strut((s * 0.6, 0.1, -0.2), (s * 0.1, 0.02, 0.75), 0.09, 0.09, dark['Z'])
        P.pole(m, (0.2, -0.1, 0.95), (0.24, -0.16, 1.4), 0.018, P.timber(PALE)['Z'], n=5)  # what it is hit with
        rope(m, (0.24, -0.16, 1.4), (0.12, -0.12, 1.52), 0.006, 0, lod)
    return L._out(m, cols, 2.7, points=[_pt('hook', (0, -0.45, 2.185)), _pt('nail', (0, -0.24, 1.43)), _pt('stand', (0, -1.1, 0), 0)])


def ferry_bell(m, spec):
    """Ropewater's new bell, so new that the copper is still pink. It hangs from the origin."""
    pink, dark = P.flat('#d98a6a', name='wildNewCopper', bands=True), W.iron()
    m.tube([((0.05 * math.cos(a), 0, -0.05 + 0.05 * math.sin(a)), 0.013) for a in (TAU * k / 10 for k in range(11))], pink, n=5, side_ref=(0, 1, 0))
    m.lathe([(0, -0.09), (0.08, -0.1), (0.135, -0.16), (0.155, -0.3), (0.17, -0.42), (0.225, -0.52), (0.225, -0.54), (0.195, -0.54), (0.145, -0.42), (0.13, -0.3), (0, -0.13)], pink, n=18)
    for z, r in ((-0.22, 0.146), (-0.4, 0.166)):
        m.lathe([(r - 0.01, z + 0.015), (r + 0.012, z), (r - 0.01, z - 0.015)], pink, n=18)
    P.pole(m, (0, 0, -0.14), (0.01, 0, -0.5), 0.01, dark, n=5)
    P.ball(m, (0.01, 0, -0.52), 0.04, dark, n=8, rings=6)
    rope(m, (0.01, 0, -0.55), (0.02, 0, -0.95), 0.009)


def saucepan(m, spec):
    """The saucepan that did the bell's work: dented, black, hung by its handle from the origin."""
    M = Matrix.Translation((0, -0.05, -0.42)) @ Matrix.Rotation(math.radians(82), 4, 'X')
    m.lathe([(0, 0), (0.13, 0), (0.15, 0.02), (0.155, 0.13), (0.165, 0.135), (0.145, 0.135), (0.14, 0.025), (0, 0.018)], P.flat('#4a4846', name='wildPan', bands=True), n=16, smooth=False, M=M)
    m.box((-0.018, -0.045, -0.3), (0.018, -0.03, -0.0), W.iron())
    m.tube([((0.02 * math.cos(a), -0.037, 0.0 + 0.02 * math.sin(a)), 0.006) for a in (TAU * k / 8 for k in range(9))], W.iron(), n=4, side_ref=(0, 1, 0))
    m.lathe([(0.05, 0.0), (0, 0.004)], G.dot('#7a7674'), n=8, smooth=False, M=M @ Matrix.Translation((0.03, 0.02, -0.004)) @ Matrix.Rotation(math.pi, 4, 'X'))


def web_measure(spec, lod=0):
    """Where the spiders' reach has been measured: five pegs in the ground a pace apart with a red cord from one to the next, a tag on each, and a slate with room for a date."""
    _, m, rnd, cols = _begin(spec, lod)
    old = P.timber(OLD)
    for k in range(5):
        x = -1.6 + 0.8 * k
        h = 0.45 + 0.05 * (k % 2)
        P.pole(m, (x, 0, -0.3), (x + 0.02, 0, h), 0.025, old['Z'], n=5 if lod == 0 else 3)
        if k:
            rope(m, (x - 0.79, 0, 0.38), (x, 0, 0.38), 0.007, 0.05, lod, G.dot('#a83a2a'))
        if lod < 2:
            m.box((x - 0.05, -0.034, h - 0.2), (x + 0.05, -0.027, h - 0.06), P.flat('#c2a878', name='wildSlip'))
    if lod < 2:
        m.box((-0.3, -0.03, -0.12), (0.3, 0.03, 0.42), P.flat('#4a5458', name='wildSlate'), M=Matrix.Translation((0.05, -0.55, 0)) @ Matrix.Rotation(-0.35, 4, 'X'))
        _bowl(m, (1.3, -0.4, 0.0), 0.1, P.flat('#c9bfa6', name='wildBowl'))
    return L._out(m, cols, 0.5, points=[_pt('date', (0.05, -0.62, 0.22), 0)])


def basket_bell(spec, lod=0):
    """The bell beside the basket at High Loosetop, and its sign: ring, and wait. The sign is blank here."""
    _, m, rnd, cols = _begin(spec, lod)
    dark = P.timber(DARK)
    post(m, cols, (0, 0), 0.08, -0.3, 2.3, dark, lod)
    m.strut((0, 0.05, 2.2), (0, -0.5, 2.2), 0.08, 0.08, dark['Y'])
    m.strut((0, 0.0, 1.85), (0, -0.32, 2.17), 0.05, 0.05, dark['Z'])
    if lod < 2:
        L._bell(m, (0, -0.4, 2.16), 0.13)
        rope(m, (0, -0.4, 1.9), (0, -0.4, 1.25), 0.01, 0, lod)
    _sign(m, Matrix.Translation((0, -0.1, 1.45)), 0.62, 0.46)
    return L._out(m, cols, 2.4, points=[_pt('sign', (0, -0.13, 1.45)), _pt('ring', (0, -1.0, 0), 0)])


def wild_comb(m, spec):
    """Wild honeycomb under a branch, 1.3 m across: three curtains of it, dark where it is old, gold along the edge. It hangs from the origin."""
    old, new, cell = P.flat('#8a5a2c', name='wildComb', scale=8, depth=0.24), P.flat('#d9a03c', name='wildCombNew', scale=8, depth=0.2), G.dot('#5a3a1c')
    log(m, random.Random(3), (-1.0, 0.05, 0.08), (1.0, -0.02, 0.1), 0.11, 0, r1=0.09, n=8)
    for j, (y, w, h) in enumerate(((0.0, 0.62, 0.85), (-0.14, 0.45, 0.55), (0.13, 0.42, 0.6))):
        n = 9
        rim = [(w * math.cos(math.pi * i / n), -h * math.sin(math.pi * i / n) ** 0.75) for i in range(n + 1)]
        for k, mat, d in ((1.0, new, 0.028), (0.86, old, 0.042)):
            v = [(x * k, y + s * d, z * k + 0.02) for s in (-1, 1) for x, z in rim]
            m.add(v, [tuple(range(n + 1)), tuple(range(n + 1, 2 * n + 2))] + [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], mat, smooth=False)
        for i in range(16):
            a, b = -0.7 + 1.4 * ((i * 5) % 16) / 15, 0.15 + 0.6 * ((i * 7) % 16) / 15
            if abs(a) < math.sqrt(max(0, 1 - b * b)) * 0.8:
                m.lathe([(0.018, 0.0), (0, 0.003)], cell, n=6, smooth=False, M=Matrix.Translation((a * w, y - 0.043, -b * h)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    for x, z in ((0.1, -0.86), (-0.22, -0.8)):  # and it drips
        P.ball(m, (x, 0, z), 0.02, new, n=5, rings=5, squash=(1, 1, 2.4))


RECIPES = {
    'shadeLotus': shade_lotus, 'marshPunt': marsh_punt, 'drownedAttic': drowned_attic, 'marshPlank': marsh_plank, 'noviceSleepHall': sleep_hall, 'noviceRefectory': refectory, 'noviceCells': cells,
    'noviceDrillDeck': drill_deck, 'bloodPoolWall': blood_wall, 'bloodPoolWater': blood_water, 'poisonRaft': poison_raft, 'marshStake': marsh_stake, 'stakePatch': stake_patch, 'reedStep': reed_step,
    'ropeFerryDeck': ferry_deck, 'ropeFerryPost': ferry_post, 'ropeFerryTower': ferry_tower, 'ropeMemorial': rope_memorial, 'levelGateTower': level_gate, 'levelBellHall': level_bell,
    'levelScriptureTower': level_scripture, 'levelCells': level_cells, 'levelKitchen': level_kitchen, 'levelRoof': level_roof, 'levelSluice': level_sluice, 'longKiln': long_kiln,
    'floatingBarrow': floating_barrow, 'clayOarsman': clay_oarsman, 'sunkWall': sunk_wall, 'guideRopePost': guide_post, 'haft': haft, 'haftLadder': haft_ladder, 'loomTree': loom_tree, 'webCurtain': web_curtain,
    'silkThread': silk_thread, 'whiteStake': white_stake, 'drownedChimney': drowned_chimney, 'atticLadder': attic_ladder, 'drownedSchool': drowned_school, 'noviceShelf': novice_shelf, 'poisonBed': poison_bed,
    'stakeWashing': stake_washing, 'pitBoards': pit_boards, 'barrowRooms': barrow_rooms, 'barrowShorePost': barrow_shore_post, 'lastLampHook': last_lamp_hook, 'nightBed': night_bed, 'nightSundial': night_sundial,
    'nightSteps': night_steps, 'haftShrine': haft_shrine, 'ferryBellPost': ferry_bell_post, 'webMeasure': web_measure, 'basketBell': basket_bell, 'loosetopDeck': loose_deck, 'loosetopHouse': loose_house, 'loosetopBridge': loose_bridge, 'basketLiftHead': basket_head, 'basketLiftBasket': lift_basket,
}
L.RECIPES.update(RECIPES)
kits.PROPS.update({'floatingBench': floating_bench, 'raftSweep': raft_sweep, 'levelSluiceGate': level_sluice_gate, 'barrowRudder': barrow_rudder, 'nightGardenFlower': night_flower, 'silkBundle': silk_bundle,
                   'chimneyBrick': chimney_brick, 'burntRegister': burnt_register, 'clayOnDish': clay_on_dish, 'barrowOar': barrow_oar, 'courierBag': courier_bag, 'plaitedReeds': plaited_reeds,
                   'fortyKnots': forty_knots, 'ferryBell': ferry_bell, 'saucepan': saucepan, 'wildComb': wild_comb})

BUILDINGS = [
    *[('shadeLotus%d' % k, 3.0, 3.0, {'land': 'shadeLotus', 'shade': k}) for k in range(1, 10)],
    ('shadeLotusPads', 3.4, 3.4, {'land': 'shadeLotus', 'shade': 0}),
    ('marshPunt', 1.6, 5.9, {'land': 'marshPunt'}),
    ('marshPuntRotten', 1.6, 5.4, {'land': 'marshPunt', 'rotten': True}),
    ('lotusStake', 0.7, 0.3, {'land': 'whiteStake'}),
    ('drownedAttic', 8.4, 9.6, {'land': 'drownedAttic'}),
    ('atticLadder', 0.8, 1.0, {'land': 'atticLadder'}),
    ('drownedSchool', 12.0, 8.8, {'land': 'drownedSchool'}),
    ('drownedChimney', 3.4, 1.9, {'land': 'drownedChimney'}),
    ('drownedChimneyLoose', 3.4, 1.9, {'land': 'drownedChimney', 'loose': True}),
    ('marshPlank', 0.5, 3.6, {'land': 'marshPlank'}),
    ('noviceSleepHall', 16.8, 9.6, {'land': 'noviceSleepHall'}),
    ('noviceRefectory', 15.2, 12.2, {'land': 'noviceRefectory'}),
    ('noviceCells', 12.0, 6.2, {'land': 'noviceCells'}),
    ('noviceDrillDeck', 14.0, 12.0, {'land': 'noviceDrillDeck'}),
    ('noviceShelf', 2.1, 0.4, {'land': 'noviceShelf'}),
    ('bloodPoolWall', 40.0, 44.0, {'land': 'bloodPoolWall'}),
    ('bloodPoolWater', 32.0, 32.0, {'land': 'bloodPoolWater'}),
    ('poisonRaft', 12.0, 8.6, {'land': 'poisonRaft'}),
    ('poisonBed', 2.8, 1.6, {'land': 'poisonBed'}),
    ('poisonBedBeans', 2.8, 1.6, {'land': 'poisonBed', 'beans': True}),
    *[('marshStake' + k, 0.4, 0.4, {'land': 'marshStake', 'stake': k}) for k in STAKES],
    ('stakePatchA', 10.0, 10.0, {'land': 'stakePatch', 'way': 1.0}),
    ('stakePatchB', 10.0, 10.0, {'land': 'stakePatch', 'way': -1.35}),
    ('stakeWashing', 6.4, 0.7, {'land': 'stakeWashing'}),
    ('reedStep', 1.6, 1.6, {'land': 'reedStep', 'kind': 'whole'}),
    ('reedStepMarked', 1.6, 1.6, {'land': 'reedStep', 'kind': 'marked'}),
    ('reedStepBroken', 1.8, 1.6, {'land': 'reedStep', 'kind': 'broken'}),
    ('ropeFerryDeck', 4.2, 10.0, {'land': 'ropeFerryDeck'}),
    ('ropeFerryPost', 2.4, 3.0, {'land': 'ropeFerryPost'}),
    ('ropeFerryTower', 5.4, 6.2, {'land': 'ropeFerryTower'}),
    ('ropeMemorial', 6.2, 2.5, {'land': 'ropeMemorial'}),
    ('levelGateTower', 11.0, 7.0, {'land': 'levelGateTower'}),
    ('levelBellHall', 15.8, 13.4, {'land': 'levelBellHall'}),
    ('levelScriptureTower', 11.2, 11.2, {'land': 'levelScriptureTower'}),
    ('levelCells', 19.6, 7.4, {'land': 'levelCells'}),
    ('levelKitchen', 10.8, 8.4, {'land': 'levelKitchen'}),
    ('levelRoof', 12.2, 8.2, {'land': 'levelRoof'}),
    ('levelSluice', 12.2, 2.5, {'land': 'levelSluice'}),
    ('longKilnA', 6.7, 20.8, {'land': 'longKiln'}),
    ('longKilnB', 7.9, 20.8, {'land': 'longKiln', 'open': True}),
    ('pitBoards', 2.0, 0.6, {'land': 'pitBoards'}),
    ('floatingBarrow', 62.0, 62.0, {'land': 'floatingBarrow'}),
    ('clayOarsman', 0.7, 0.9, {'land': 'clayOarsman'}),
    ('clayOarsmanResting', 0.7, 0.9, {'land': 'clayOarsman', 'rest': True}),
    ('barrowRooms', 6.8, 16.8, {'land': 'barrowRooms'}),
    ('barrowShorePost', 0.8, 13.8, {'land': 'barrowShorePost'}),
    ('barrowShorePostSlack', 0.8, 13.8, {'land': 'barrowShorePost', 'slack': True}),
    ('sunkWall', 8.0, 1.0, {'land': 'sunkWall', 'kind': 'run'}),
    ('sunkWallCorner', 3.5, 3.5, {'land': 'sunkWall', 'kind': 'corner'}),
    ('sunkWallEnd', 7.0, 1.4, {'land': 'sunkWall', 'kind': 'end'}),
    ('sunkWallMoonGate', 8.0, 1.0, {'land': 'sunkWall', 'kind': 'moon'}),
    ('guideRopePost', 0.3, 0.4, {'land': 'guideRopePost'}),
    ('lastLampHook', 0.8, 1.0, {'land': 'lastLampHook'}),
    ('nightBed', 2.5, 1.3, {'land': 'nightBed'}),
    ('nightSundial', 0.9, 0.9, {'land': 'nightSundial'}),
    ('nightSteps', 2.3, 3.3, {'land': 'nightSteps'}),
    ('haft', 9.0, 184.0, {'land': 'haft'}),
    ('haftLadder', 0.8, 3.2, {'land': 'haftLadder'}),
    ('haftShrine', 2.3, 1.4, {'land': 'haftShrine'}),
    ('ferryBellPost', 1.4, 0.8, {'land': 'ferryBellPost'}),
    *[('loomTree' + k, 20.0, 20.0, {'land': 'loomTree', 'loom': k}) for k in LOOMS],
    ('webCurtain', 14.0, 0.6, {'land': 'webCurtain'}),
    ('silkThread', 1.0, 10.0, {'land': 'silkThread'}),
    ('silkThreadTorn', 0.6, 1.0, {'land': 'silkThread', 'torn': True}),
    ('webMeasure', 3.6, 1.0, {'land': 'webMeasure'}),
    ('loosetopDeck', 9.6, 9.6, {'land': 'loosetopDeck'}),
    ('loosetopMeetingDeck', 15.0, 15.0, {'land': 'loosetopDeck', 'meet': True}),
    ('loosetopHouse', 5.5, 5.5, {'land': 'loosetopHouse', 'kind': 'home'}),
    ('loosetopSchool', 7.5, 7.5, {'land': 'loosetopHouse', 'kind': 'school'}),
    ('loosetopHoneyStore', 5.9, 5.9, {'land': 'loosetopHouse', 'kind': 'honey'}),
    *[('loosetopBridge%d' % k, float(k), 1.5, {'land': 'loosetopBridge', 'long': float(k)}) for k in (10, 14, 18)],
    ('basketLiftHead', 2.5, 6.0, {'land': 'basketLiftHead'}),
    ('basketLiftBasket', 1.8, 1.8, {'land': 'basketLiftBasket'}),
    ('basketBell', 0.7, 0.7, {'land': 'basketBell'}),
]
PROPS = [
    ('floatingBench', 1.7, 0.4, {'prop': 'floatingBench'}, [((-0.85, -0.17, -0.3), (0.85, 0.17, 0.05))]),
    ('floatingBenchSmall', 1.3, 0.3, {'prop': 'floatingBench', 'small': True}, [((-0.61, -0.13, -0.22), (0.61, 0.13, 0.04))]),
    ('chimneyBrick', 0.3, 0.2, {'prop': 'chimneyBrick'}, []),
    ('burntRegister', 0.35, 0.4, {'prop': 'burntRegister'}, []),
    ('clayOnDish', 0.45, 0.45, {'prop': 'clayOnDish'}, []),
    ('barrowOar', 3.5, 0.3, {'prop': 'barrowOar'}, []),
    ('courierBag', 0.5, 0.2, {'prop': 'courierBag'}, []),
    ('plaitedReeds', 0.8, 0.6, {'prop': 'plaitedReeds'}, []),
    ('fortyKnots', 1.0, 0.35, {'prop': 'fortyKnots'}, []),
    ('ferryBell', 0.5, 0.5, {'prop': 'ferryBell'}, []),
    ('saucepan', 0.4, 0.3, {'prop': 'saucepan'}, []),
    ('wildComb', 2.1, 0.5, {'prop': 'wildComb'}, []),
    ('raftSweep', 0.5, 7.0, {'prop': 'raftSweep'}, []),
    ('levelSluiceGate', 2.5, 0.3, {'prop': 'levelSluiceGate'}, [((-1.24, -0.14, -5.95), (1.24, 0.14, 0.0))]),
    ('barrowRudder', 2.2, 12.5, {'prop': 'barrowRudder'}, []),
    ('nightGardenFlower', 0.8, 0.8, {'prop': 'nightGardenFlower'}, []),
    ('silkBundle', 0.25, 0.25, {'prop': 'silkBundle'}, []),
]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
