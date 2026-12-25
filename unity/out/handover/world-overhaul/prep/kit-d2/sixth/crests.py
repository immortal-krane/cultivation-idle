"""The sixth set (prep/KIT-D2.md): what makes five things that stand seen and known from far off, and a fort. A set of its own (--set crests), so no
sheet and no model that stands changes. Each piece but the fort is made to stand with an old one:

  frostDressA, B, D, Long  same place and same turn as hmFrostHouseA, HouseB, HouseD, LongHouse (shut or open): icicles, shutters, a storm porch.
  iceDenFront              same place and same turn as iceDen.
  hollowTreeCrown          same place and same turn as hollowTree.
  godKnee                  on ground of its own beyond the Fallen God's hips; zero is the ground, his body lies toward -X.
  seaFort                  zero is the yard; the gate looks to -Y, the sea lies at +Y; its foot goes 4 m down.
"""
import math

from mathutils import Matrix, Vector

import country as C
import fallen
import frost
import kit
import landmarks as L
import parts as P
import places
import redland as R
import wildwood as W
from wayside import T, UP, iron, lump, turn


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='cr' + tag + hexcol.lstrip('#'), bands=bands)


def snow():
    return paint('Snow', '#e6ebee')


def fang(m, at, long, wide, mat, n=5):
    """An icicle: thick where it hangs, thin for most of its length."""
    m.lathe([(0, -long), (wide * 0.42, -long * 0.55), (wide, 0.03)], mat, n=n, smooth=False, M=T(*at))


# -- Frostpeak's houses --------------------------------------------------------------------------------------------------------------------

# half the wall's depth; the eave: how far out, how high, half its length; the door's middle and the floor it stands on; the windows of the front without shutters
# (middle, sill); whether a storm porch fits
HOUSE = {'frostDressA': (2.8, 3.70, 3.40, 4.4, 0.0, 0.30, ((-2.8, 1.23), (2.8, 1.23)), True),
         'frostDressB': (3.0, 4.50, 3.08, 5.4, 0.0, 0.30, (), False),
         'frostDressD': (2.5, 3.40, 3.39, 3.4, -1.6, 0.30, ((1.6, 1.23),), True),
         'frostDressLong': (3.25, 4.15, 3.69, 6.2, 1.5, 0.45, ((-1.5, 1.38), (4.5, 1.38)), True)}
SIDE = {'frostDressA': 4.2, 'frostDressB': 5.2, 'frostDressD': 3.2, 'frostDressLong': 6.0}


# the thatch from ridge to eave, measured on the standing houses: how high at each share of the way out
SHARE = (0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.97, 1.0)
THATCH = {'frostDressA': (6.53, 6.43, 5.95, 5.53, 5.14, 4.86, 4.57, 4.28, 4.04, 3.80, 3.66, 3.57, 3.53), 'frostDressB': (6.73, 6.56, 6.02, 5.60, 5.14, 4.79, 4.44, 4.10, 3.82, 3.54, 3.37, 3.26, 3.22),
          'frostDressD': (6.32, 6.25, 5.76, 5.37, 5.01, 4.74, 4.48, 4.20, 3.98, 3.75, 3.63, 3.55, 3.52), 'frostDressLong': (7.11, 6.98, 6.44, 6.04, 5.61, 5.29, 4.97, 4.64, 4.39, 4.12, 3.97, 3.87, 3.83)}


def roof_snow(m, rnd, name, out, half, lod):
    """Snow lying on both slopes, over the ridge, thin at its edges; low down it has begun to slide and the thatch shows."""
    high = THATCH[name]

    def at(t):
        k = next(i for i in range(1, len(SHARE)) if t <= SHARE[i])
        return high[k - 1] + (high[k] - high[k - 1]) * (t - SHARE[k - 1]) / (SHARE[k] - SHARE[k - 1])
    n = max(3, round(2 * half / (0.62, 1.3, 4.0)[lod]))
    share = ((0.03, 0.09, 0.14, 0.3, 0.5, 0.7, 1), (0.04, 0.13, 0.5, 1), (0.04, 0.14, 1))[lod]
    row = []
    for i in range(n + 1):
        x, edge = -half + 2 * half * i / n, i in (0, n)
        way = []
        for s in (-1, 1):
            low = rnd.uniform(0.8, 0.97) if lod < 2 else 0.9
            way.append([(x + (rnd.uniform(-0.12, 0.12) if j == len(share) - 1 and not edge else 0), s * out * min(t, low - 0.04 * (len(share) - 1 - j)) if t > 0.5 else s * out * t,
                         at(min(t, low - 0.04 * (len(share) - 1 - j)) if t > 0.5 else t) + (0.015 if edge or j == len(share) - 1 else 0.1 + rnd.uniform(-0.02, 0.03))) for j, t in enumerate(share)])
        row.append(way[0][::-1] + way[1])
    w = len(row[0])
    m.add([p for r in row for p in r], [(i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j) for i in range(n) for j in range(w - 1)], snow(), smooth=lod == 0, hint=(0, 0, 1))


def frost_dress(spec, lod):
    """What winter and its people add to a house of dark logs: snow on the thatch, ice along both eaves, plank shutters, a storm porch before the door with a blanket
    drawn aside, split wood under the gable, a sledge and a shovel."""
    _, m, rnd = frost._begin(spec, lod)
    D, out, eave, half, door, floor, windows, porch = HOUSE[spec['name']]
    ice, wood, dark, cols = frost._ice(), P.timber('#6a4a36'), P.timber('#46352a'), []
    roof_snow(m, rnd, spec['name'], out, half - 0.05, lod)
    step = (0.24, 0.62, 1.7)[lod]
    for s in (-1, 1):
        x = -half
        while x < half:
            x += step * rnd.uniform(0.6, 1.35)
            if x > half or (s < 0 and porch and abs(x - door) < 1.45):
                continue
            long = rnd.uniform(0.18, 0.5) + (rnd.uniform(0.25, 0.65) if rnd.random() < 0.28 else 0)
            if s < 0 and abs(x - door) < 1.0:
                long = min(long, 0.3)
            fang(m, (x, s * (out - 0.05), eave + 0.03), long, (0.045, 0.075, 0.16)[lod] * (0.8 + long * 0.5), ice, n=(5, 4, 3)[lod])
    for x, sill in windows if lod < 2 else ():
        for side in (-1, 1):  # a shutter each side, folded back on the wall, and its two bars
            a, b = sorted((x + side * 0.74, x + side * 1.31))
            m.box((a, -D - 0.15, sill - 0.04), (b, -D - 0.1, sill + 1.28), paint('Shutter', '#8a6244'))
            if lod == 0:
                for z in (sill + 0.16, sill + 0.96):
                    m.box((a + 0.03, -D - 0.18, z), (b - 0.03, -D - 0.15, z + 0.1), dark['X'])
        m.taper((x, -D - 0.13), sill - 0.0, sill + 0.09, (1.42, 0.13), (1.2, 0.06), snow(), skip=('bottom',))  # snow on the sill
        if lod == 0:
            for side in (-1, 1):  # rime in the corners of the panes
                for up, h in ((0.02, 0.26), (1.22, -0.15)):
                    p = [(x + side * 0.6, -D - 0.115, sill + up), (x + side * 0.6, -D - 0.115, sill + up + h), (x + side * 0.5, -D - 0.115, sill + up + h * 0.35), (x + side * (0.3 if up > 1 else 0.18), -D - 0.115, sill + up)]
                    m.add(p, [(0, 1, 2, 3)], paint('Rime', '#dbe7ee'), smooth=False, hint=(0, -1, 0))
    if porch:
        y0, y1, w, h = -D - 0.12, -D - 1.55, 1.0, floor + 2.42
        for s in (-1, 1):  # two board walls out from the front, and a roof to the wall under the eave
            a, b = sorted((door + s * w, door + s * (w + 0.07)))
            m.box((a, y1, -0.4), (b, y0, h + 0.1), wood['Z'], skip=('bottom',))
            cols.append(((a - 0.05, y1 - 0.08, -0.4), (b + 0.05, y0, h)))
            if lod < 2:
                m.box((door + s * (w + 0.03) - 0.08, y1 - 0.1, -0.4), (door + s * (w + 0.03) + 0.08, y1 + 0.06, h), dark['Z'], skip=('bottom',))
                m.box((min(a, b) - 0.02, y1, 1.25), (max(a, b) + 0.02, y0, 1.37), dark['Y'])
        roof = [(door - w - 0.28, y1 - 0.24, h), (door + w + 0.28, y1 - 0.24, h), (door + w + 0.28, y0 + 0.02, h + 0.36), (door - w - 0.28, y0 + 0.02, h + 0.36)]
        lift = [Vector(p) + UP * 0.08 for p in roof]
        m.add([Vector(p) for p in roof] + lift, [(3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7), (4, 5, 6, 7)], wood['Y'], smooth=False)
        if lod < 2:
            a, b = [p + UP * 0.02 for p in lift], [Vector((p.x * 1.0, p.y, p.z + 0.17)) for p in lift]
            b = [Vector((door + (p.x - door) * 0.9, p.y + (0.1 if k < 2 else 0), p.z)) for k, p in enumerate(b)]
            m.add(a + b, [(0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7), (4, 5, 6, 7)], snow(), smooth=False, hint=lambda c: c - Vector((door, (y0 + y1) / 2, h)))
            m.box((door - w - 0.1, y1 - 0.12, h - 0.2), (door + w + 0.1, y1 + 0.04, h), dark['X'])
        if lod == 0:
            x = door - w - 0.2
            while x < door + w + 0.2:  # its own small ice
                fang(m, (x, y1 - 0.22, h + 0.02), rnd.uniform(0.08, 0.24), 0.032, ice, n=4)
                x += rnd.uniform(0.09, 0.2)
            felt = paint('Felt', '#7c4437', True)  # the blanket before the door, tied to one side
            pts = [(door + w - 0.04 - (0.46 if k == 0 else 0.16 if k == 2 else 0.24) * u, y1 + 0.12 + 0.07 * math.sin(9 * u), floor - 0.02 + z) for k, z in enumerate((2.12, 1.6, 1.0, 0.1)) for u in (0, 0.33, 0.66, 1)]
            for s in (1, -1):
                m.add([(x_, y_ + 0.006 * s, z_) for x_, y_, z_ in pts], [(4 * j + i, 4 * j + i + 1, 4 * j + i + 5, 4 * j + i + 4) for j in range(3) for i in range(3)], felt, smooth=True, hint=(0, s, 0))
    x0 = -SIDE[spec['name']] - 0.1  # split wood along the left gable, a board over it with snow on
    if lod < 2:
        r, n = 0.13, 11 if D > 2.6 else 9
        y = lambda i, j: -r * (n - 1) + 2 * r * i + (r if j % 2 else 0) + 0.3
        if lod == 0:
            for j in range(5):
                for i in range(n - j % 2):
                    z, q = 0.12 + r + j * r * 1.76, r * rnd.uniform(0.86, 1.0)
                    m.lathe([(q, 0), (q, 0.5 + rnd.uniform(-0.03, 0.03)), (0, 0.5)], (paint('Log', '#8a6a48'), paint('Log', '#a07c54'))[(i + j) % 2], n=5, smooth=False, M=T(x0 - 0.02, y(i, j), z) @ Matrix.Rotation(-math.pi / 2, 4, 'Y') @ turn(rnd.uniform(0, 72)))
        else:
            m.box((x0 - 0.52, y(0, 0) - r, 0), (x0 - 0.02, y(n - 1, 0) + r, 1.3), paint('Log', '#8a6a48'), skip=('bottom',))
        a, b = y(0, 0) - r - 0.12, y(n - 1, 0) + r + 0.12
        m.box((x0 - 0.62, a, 1.38), (x0, b, 1.43), wood['Y'])
        m.taper((x0 - 0.31, (a + b) / 2), 1.43, 1.56, (0.58, b - a), (0.42, b - a - 0.2), snow(), skip=('bottom',))
        for e in (a + 0.05, b - 0.05):
            m.box((x0 - 0.6, e - 0.05, -0.3), (x0 - 0.5, e + 0.05, 1.38), dark['Z'], skip=('bottom',))
        cols.append(((x0 - 0.62, a, 0), (x0 + 0.05, b, 1.45)))
    if lod == 0:  # a sledge on its end against the front, a shovel by it
        x = {'frostDressA': -4.75, 'frostDressB': -4.4, 'frostDressD': 3.0, 'frostDressLong': -3.0}[spec['name']]
        y_ = -D - (0.75 if spec['name'] == 'frostDressA' else 0.5)
        if spec['name'] == 'frostDressA':
            x, y_ = 1.65, -D - 0.55
        M = T(x, y_, 0.02) @ Matrix.Rotation(math.radians(-14), 4, 'X')
        for s in (-0.22, 0.22):
            m.tube([(M @ Vector((s, 0.0, 0)), 0.028), (M @ Vector((s, 0, 1.15)), 0.028), (M @ Vector((s, -0.1, 1.36)), 0.026), (M @ Vector((s, -0.27, 1.42)), 0.022)], dark['Z'], n=5, cap_start=True, cap_end=True)
        for z in (0.2, 0.45, 0.7, 0.95):
            m.box((-0.27, -0.1, z), (0.27, -0.05, z + 0.17), wood['X'], M=M)
        M = T(x + 0.52, y_ - 0.02, 0) @ Matrix.Rotation(math.radians(-13), 4, 'X')
        P.pole(m, tuple(M @ Vector((0, 0, 0.3))), tuple(M @ Vector((0, 0, 1.5))), 0.02, wood['Z'])
        m.box((-0.15, -0.02, 0.0), (0.15, 0.015, 0.38), wood['Z'], M=M)
    return L._out(m, cols, THATCH[spec['name']][0] + 0.2)


# -- Whitefang's mouth ---------------------------------------------------------------------------------------------------------------------

def ice_front(spec, lod):
    """The ice about Whitefang's den: a fall that froze as it came over the rock, pillars where it reached the ground, and blades of ice standing out
    from the mouth on both sides as if something had burst from it."""
    _, m, rnd = frost._begin(spec, lod)
    ice, deep, rock, cols = frost._ice(), paint('IceDeep', '#7ea9c4', True), C._rockmat(), []
    for x, y, z, s in ((-7.4, 3.0, 1.2, (2.6, 3.0, 4.6)), (7.6, 3.2, 1.0, (2.5, 2.8, 5.2)), (-4.8, 6.0, 3.2, (3.0, 2.4, 5.2)), (4.6, 6.2, 3.0, (3.2, 2.4, 5.8)), (0, 5.6, 5.8, (4.0, 2.6, 2.8))):
        places._block(m, rnd, (x, y, z), s, rock, 7 if lod < 2 else 5)
    cols += [((-9.6, 0.6, -1), (-5.0, 5.6, 5.2)), ((5.2, 0.8, -1), (9.8, 5.8, 5.4)), ((-7.4, 4.2, -1), (7.4, 8.0, 7.0))]
    count = (17, 11, 6)[lod]  # the frozen fall: strands that ran together over the brow, each ending where it froze
    for k in range(count):
        x = -4.7 + 9.4 * k / (count - 1)
        r, out = (9.4 / count) * rnd.uniform(0.5, 0.98), rnd.uniform(-0.6, 0.35)
        x += rnd.uniform(-0.12, 0.12)
        end = rnd.uniform(3.9, 4.7) if abs(x) < 2.9 else rnd.uniform(1.4, 3.4)
        way = [(x * 0.55, 3.0 + rnd.uniform(-0.5, 1.6), 8.0 + rnd.uniform(-0.3, 0.3)), (x * 0.8, 1.0, 7.9 - 0.06 * abs(x)), (x * 0.94, -0.7 + out * 0.6, 6.8 - 0.1 * abs(x)), (x, -1.55 + out, 5.5 - 0.08 * abs(x)), (x, -1.7 + out, min(4.9, end + 0.9)), (x, -1.7 + out, end)]
        m.tube(list(zip(way, (r * 0.25, r, r * 1.05, r * 0.9, r * 0.5, 0.03))), deep if k in (3, 8, 9, 14) else ice, n=(5, 4, 4)[lod], smooth=False, side_ref=(1, 0, 0))
    for k in range((24, 12, 0)[lod]):
        x = -4.6 + 9.2 * (k + rnd.uniform(0.2, 0.8)) / (24, 12, 1)[lod]
        fang(m, (x, -1.5 + rnd.uniform(-0.5, 0.5), 5.2 - 0.1 * abs(x)), rnd.uniform(0.9, 1.6) if abs(x) < 2.9 else rnd.uniform(1.4, 3.2), rnd.uniform(0.1, 0.18) * (1, 1.6, 1)[lod], (ice, deep)[k % 3 == 0], n=(5, 4, 4)[lod])
    for s in (-1, 1):  # pillars where it reached the ground
        for x, y, r in ((3.75, -1.7, 0.52), (4.6, -1.2, 0.42), (5.3, -0.5, 0.5)):
            m.lathe([(r * 1.9, -0.4), (r * 1.15, 0.5), (r * 0.72, 1.9), (r * 0.8, 3.0), (r * 1.3, 4.5), (r * 0.5, 5.7), (0, 5.8)], (ice, deep)[x == 4.6], n=(9, 7, 5)[lod], smooth=False, M=T(s * x, y, 0) @ turn(40 * x))
            cols.append(((s * x - r, y - r, -0.4), (s * x + r, y + r, 4.5)))
    blades = [(4.4, -3.4, 3.6, 1.2, 0.34), (5.8, -2.6, 5.6, 1.5, 0.3), (7.4, -1.8, 7.4, 1.9, 0.26), (9.0, -0.6, 5.2, 1.5, 0.36), (6.6, -4.2, 2.2, 0.9, 0.5), (8.6, -3.0, 3.2, 1.1, 0.46), (3.6, -4.6, 1.3, 0.7, 0.4), (10.0, 1.2, 3.4, 1.2, 0.3)]
    for s in (-1, 1):
        for k, (x, y, tall, wide, lean) in enumerate(blades if lod < 2 else blades[:4]):
            tall *= rnd.uniform(0.85, 1.15)
            frost._shard(m, rnd, (s * x, y, 0), tall, wide, (ice, deep)[(k + (s > 0)) % 3 == 0], lean=(s * lean * 0.7, -lean * 0.45), n=(6, 5, 4)[lod])
            cols.append(((s * x - wide * 0.45, y - wide * 0.45, -0.4), (s * x + wide * 0.45, y + wide * 0.45, tall * 0.6)))
    if lod < 2:
        for k in range(4):  # four long scores down the rock beside the mouth
            x = 6.7 + 0.42 * k
            m.add([(x - 0.07, 0.35 + 0.1 * k, 4.3 - 0.1 * k), (x + 0.09, 0.35 + 0.1 * k, 4.4 - 0.1 * k), (x + 0.55, 0.12 + 0.1 * k, 1.9), (x + 0.48, 0.12 + 0.1 * k, 1.8)], [(0, 1, 2, 3)], paint('Score', '#39444d'), smooth=False, hint=(0, -1, 0))
    return L._out(m, cols, 9.5)


# -- the hollow tree -----------------------------------------------------------------------------------------------------------------------

def tree_crown(spec, lod):
    """A crown for the hollow tree: seven new limbs out of the dead rim, opening like a hand and closing over again, flat clouds of leaf on their ends
    and a bare broken spire in the middle. Three nests as long as a cart hang in it."""
    _, m, rnd = W._begin(spec, lod)
    bark, pale, leaf = W._bark('#6a5d48'), W._bark('#8d7c5e'), W._leaf(W.JUNGLE)
    n = (9, 6, 4)[lod]
    tops = []
    for k in range(7):
        a = 2 * math.pi * k / 7 + 0.672  # none over the door
        far, high = 15.5 + 2.6 * math.sin(2.3 * k), 33.0 + 3.4 * math.cos(1.7 * k)
        at = lambda r, z, d=0.0: Vector((r * math.cos(a + d), r * math.sin(a + d), z))
        m.tube([(at(7.6, 5.5), 0.35), (at(6.9, 9.5), 1.5), (at(7.4, 15.0), 1.75), (at(10.0, 20.5, 0.05), 1.35), (at(13.6, 25.5, 0.12), 1.05), (at(far, high - 3.0, 0.16), 0.75), (at(far - 1.8, high + 0.8, 0.2), 0.42)], bark, n=n, smooth=True, cap_end=True)
        fork = at(13.6, 25.5, 0.12)
        for d, r, z, w in ((-0.34, 19.0, 30.0, 0.5), (0.42, 17.5, 31.5, 0.45)):
            tip = at(r, z, d)
            m.tube([(fork, 0.7), (fork.lerp(tip, 0.5) - UP * 0.6, w), (tip, 0.16)], bark, n=max(3, n - 3), smooth=True)
            tops.append((tip + UP * 0.6, 3.5 + 0.6 * math.sin(3 * k + d)))
        tops.append((at(far - 1.8, high + 1.4, 0.2), 5.2 + 0.7 * math.cos(2 * k)))
    for c, r in tops:
        W._crown(m, rnd, c, r, leaf, 1 if lod == 0 else 2)
    m.tube([((0.8, 0.5, 13), 2.3), ((1.6, 0.0, 22), 1.7), ((1.0, -0.8, 31), 1.15), ((2.4, -1.2, 38), 0.72), ((2.0, -0.6, 42.5), 0.3)], pale, n=n, smooth=True, cap_end=True)  # the spire, dead and pale
    for p, q in (((1.3, -0.4, 27), (-3.6, 2.2, 32.5)), ((1.3, -0.9, 33), (6.0, 1.6, 37.5)), ((2.1, -1.1, 36.5), (-0.8, -4.0, 40.0))):
        a, b = Vector(p), Vector(q)
        m.tube([(a, 0.6), (a.lerp(b, 0.55) - UP * 0.5, 0.36), (b, 0.08)], pale, n=max(3, n - 3), smooth=True)
    gold, dark = [P.flat(h, name='woodSting' + h[1:], bands=True) for h in ('#b48a42', '#8f6a34')]
    for k, (ang, r, z, s) in enumerate(((-1.95, 12.6, 23.4, 1.25), (0.55, 12.2, 23.0, 1.0), (2.6, 13.0, 23.8, 1.1))):  # the nests, papery, in rings, a hole below
        at = Vector((r * math.cos(ang), r * math.sin(ang), z))
        m.tube([(at + UP * 2.6 * s, 0.22), (at, 0.3)], bark, n=4)
        prof = [(0.5, -5.2), (1.05, -4.6), (1.0, -4.3), (1.5, -3.5), (1.42, -3.2), (1.75, -2.2), (1.62, -1.9), (1.55, -1.0), (0.9, -0.2), (0.15, 0.2)]
        m.lathe([(a_ * s, b_ * s) for a_, b_ in (prof if lod == 0 else prof[::3] + prof[-1:])], gold, n=(12, 8, 5)[lod], smooth=False, M=T(*at))
        m.lathe([(0, -5.15 * s), (0.5 * s, -5.2 * s)], paint('Hole', '#2a2017'), n=(12, 8, 5)[lod], smooth=False, M=T(*at), hint=(0, 0, -1))
    if lod == 0:
        moss = paint('Moss', '#6f8a4e')
        for k in range(22):  # long moss from the boughs
            c, r = tops[(k * 5) % len(tops)]
            a, long = 2.4 * k, rnd.uniform(3, 7)
            p = c + Vector((0.6 * r * math.cos(a), 0.6 * r * math.sin(a), -0.6))
            m.add([tuple(p + Vector((-0.22, 0, 0))), tuple(p + Vector((0.22, 0.1, 0))), tuple(p + Vector((0.12, 0.2, -long * 0.6))), tuple(p + Vector((0.0, 0.1, -long))), tuple(p + Vector((-0.14, 0, -long * 0.55)))], [(0, 1, 2, 3, 4), (4, 3, 2, 1, 0)], moss, smooth=False)
    return L._out(m, [], 43)


# -- the Fallen God ------------------------------------------------------------------------------------------------------------------------

def god_knee(spec, lod):
    """The Fallen God's one raised knee. The thigh comes up out of the earth he sank in, the shin goes down into it again; gilded plates still sit on
    both, and the knee-cop on top is a sun with its rays bent. It stands higher than anything else on the field."""
    m, rnd = fallen._begin(spec, lod)
    stone, dark = P.flat(fallen.GOD, name='godStone', bands=True), P.flat(fallen.GOD_DARK, name='godDark', bands=True)
    gilt, plate, black = P.flat(fallen.GILT, name='godGilt'), P.flat('#857f75', name='godPlate', bands=True), P.flat('#37332f', name='godCrack')
    n, k_ = (30, 18, 10)[lod], (14, 8, 5)[lod]
    A, K, F = Vector((-27, 0, -7)), Vector((2, 0, 41)), Vector((25, 0, -5))  # hip, knee, ankle

    def limb(a, b, prof, fat):
        """A leg between two points: `prof` gives its half width along the way (0..1); `fat` lifts its fuller side out from the line."""
        d = (b - a)
        side = Vector((-d.z, 0, d.x)).normalized()

        def at(t):
            for (t0, r0, f0), (t1, r1, f1) in zip(prof, prof[1:]):
                if t <= t1:
                    u = (t - t0) / (t1 - t0)
                    u = u * u * (3 - 2 * u)
                    return a.lerp(b, t) + side * fat * (f0 + (f1 - f0) * u), r0 + (r1 - r0) * u
            return a.lerp(b, 1), prof[-1][1]
        return at
    thigh = limb(A, K, ((0, 11.0, 0), (0.25, 10.8, 1), (0.55, 9.4, 0.9), (0.82, 7.4, 0.3), (1, 6.9, 0)), 1.6)
    shin = limb(K, F, ((0, 6.7, 0), (0.12, 6.5, 0), (0.34, 7.2, -1), (0.6, 5.9, -0.7), (0.85, 4.5, 0), (1, 4.6, 0)), 1.5)

    def run(at, t0, t1, grow, mat, count, **kw):
        m.tube([(at(t0 + (t1 - t0) * i / count)[0], at(t0 + (t1 - t0) * i / count)[1] + grow) for i in range(count + 1)], mat, n=n, smooth=True, side_ref=(0, 1, 0), **kw)
    run(thigh, 0, 1, 0, stone, k_)
    run(shin, 0, 1, 0, stone, k_)
    P.ball(m, tuple(K + Vector((0.2, 0, -0.2))), 7.1, stone, n=n, rings=k_, squash=(1, 0.98, 1))
    def shell(at, t0, t1, grow, mat, lo, hi, folds=0.0, steps=6):
        """A plate or a cloth round part of a leg: `lo`..`hi` is the angle it covers, 0 on the side that looks out and up."""
        c_ = max(5, round((hi - lo) / 6.283 * n * (1.6 if folds else 1)))
        v = []
        for i in range(steps + 1):
            t = t0 + (t1 - t0) * i / steps
            p, r = at(t)
            q = (at(min(t + 0.02, 1))[0] - at(max(t - 0.02, 0))[0]).normalized()
            up = Vector((0, 1, 0)).cross(q)
            up = up if up.z + up.x * (1 if at is shin else -1) > 0 else -up
            for j in range(c_ + 1):
                a = lo + (hi - lo) * j / c_
                w = r + grow + (folds * (0.55 + 0.45 * i / steps) * math.sin(4.0 * a * 3 + 1.4 * math.sin(2 * a) + 0.3 * i) if folds else 0)
                v.append(p + up * (w * math.cos(a)) + Vector((0, 1, 0)) * (w * math.sin(a)))
        mid = at((t0 + t1) / 2)[0]
        m.add([tuple(p) for p in v], [(i * (c_ + 1) + j, i * (c_ + 1) + j + 1, (i + 1) * (c_ + 1) + j + 1, (i + 1) * (c_ + 1) + j) for i in range(steps) for j in range(c_)], mat, smooth=not folds, hint=lambda c, a_=at: c - min((a_(k / 12)[0] for k in range(13)), key=lambda p: (p - c).length))
    full, part = 3.1416, 2.2
    shell(thigh, 0.05, 0.52, 0.7, dark, -full, full, folds=0.55 if lod < 2 else 0, steps=(7, 4, 2)[lod])  # stone cloth down over the thigh
    for a, b, g in ((0.60, 0.77, 0.75), (0.72, 0.90, 0.5)):
        shell(thigh, a, b, g, plate, -part, part, steps=(3, 2, 1)[lod])
        if lod < 2:
            shell(thigh, a - 0.004, a + 0.02, g + 0.3, gilt, -part, part, steps=1)
    shell(shin, 0.17, 0.84, 0.55, plate, -part, part, steps=(8, 5, 2)[lod])  # the greave, a gilded ridge down its front
    shell(shin, 0.17, 0.84, 0.95, gilt, -0.09, 0.09, steps=(8, 5, 2)[lod])
    if lod < 2:
        for a in (0.165, 0.50, 0.825):
            shell(shin, a, a + 0.024, 0.9, gilt, -part, part, steps=1)
    # the cop: a dish of gold over the knee, a sun raised on it, its rays bent back by the fall
    face = Vector((0.12, 0, 1)).normalized()
    M = Matrix.Translation(K + face * 4.4) @ face.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    m.lathe([(7.3, -4.4), (7.7, -3.6), (7.2, -0.6), (5.6, 1.9), (3.7, 3.0), (3.5, 3.7), (2.0, 4.3), (0, 4.5)], gilt, n=n, smooth=False, M=M)
    rays = (12, 12, 6)[lod]
    for i in range(rays):
        a = 2 * math.pi * i / rays
        long = (8.4 if i % 2 else 4.4) * (0.35 if i in (3, 8) and lod < 2 else 1)
        d, e = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
        base = d * 6.5 + Vector((0, 0, 0.6))
        tip = base + d * long + Vector((0, 0, long * (0.12 + 0.2 * math.sin(5 * a))))
        pts = [base + e * 1.35 - UP * 0.35, base - e * 1.35 - UP * 0.35, base - e * 0.9 + UP * 0.45, base + e * 0.9 + UP * 0.45, tip]
        m.add([tuple(M @ p) for p in pts], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (3, 2, 1, 0)], gilt, smooth=False)
    if lod < 2:
        for at, pts in ((thigh, ((0.86, 0.5), (0.8, 0.9), (0.74, 0.6), (0.7, 1.0))), (shin, ((0.05, -0.9), (0.1, -0.5), (0.13, -0.8), (0.17, -0.3)))):  # where he broke
            line = []
            for t, a in pts:
                p, r = at(t)
                line.append((p + Vector((0.45 * r * math.sin(a), -r * 0.93, 0.35 * r * math.cos(a))), 0.3))
            m.tube(line, black, n=4)
        for s in (-1, 1):  # where the cloth reaches the ground
            for j in range(4):
                p, r = thigh(0.18 + 0.085 * j)
                top = p + Vector((0, s * r * 0.9, -r * 0.1))
                foot = Vector((top.x - 0.6 + 0.8 * j, s * (r + 2.6 - 0.5 * j), -1.5))
                m.tube([(top, 0.9), (top.lerp(foot, 0.5) + Vector((0, s * 0.9, 0)), 1.5), (foot, 2.2)], dark, n=(6, 5)[lod], smooth=True)
    earth = paint('Earth', '#5a5145')
    for x, w, h in ((-22, 17.5, 5.0), (22.5, 9.5, 2.6)):  # the ground he pushed up
        ring = (18, 12, 8)[lod]
        rows = [(1.0, -1.6), (0.8, 0.22 * h), (0.6, 0.8 * h), (0.35, h)]
        far = [rnd.uniform(0.86, 1.1) for _ in range(ring)]
        v = [(x + w * t * far[i] * math.cos(2 * math.pi * i / ring), w * 0.92 * t * far[i] * math.sin(2 * math.pi * i / ring), z) for t, z in rows for i in range(ring)] + [(x, 0, h)]
        m.add(v, [(j * ring + i, j * ring + (i + 1) % ring, (j + 1) * ring + (i + 1) % ring, (j + 1) * ring + i) for j in range(3) for i in range(ring)] + [(3 * ring + i, 3 * ring + (i + 1) % ring, 4 * ring) for i in range(ring)], earth, smooth=False, hint=lambda c: Vector((0, 0, 1)))
    for k in range((16, 8, 0)[lod]):  # what came off him
        a, q = 2.4 * k, rnd.uniform(0.6, 1.9)
        x, y = 34 * math.cos(a), 15.5 * math.sin(a)
        m.box((-q, -q * 0.7, -q * 0.6), (q, q * 0.7, q * 0.6), (stone, plate, dark)[k % 3], M=T(x, y, q * 0.2) @ turn(50 * k) @ Matrix.Rotation(rnd.uniform(-0.5, 0.5), 4, 'X'))
    cols = []
    for at, a, b, count in ((thigh, 0.1, 0.96, 9), (shin, 0.04, 0.95, 9)):
        for i in range(count):
            p, r = at(a + (b - a) * (i + 0.5) / count)
            r = r * 0.78
            cols.append(((p.x - r, p.y - r, p.z - r), (p.x + r, p.y + r, p.z + r)))
    return L._out(m, cols, 52)


# -- the Thousand Isles --------------------------------------------------------------------------------------------------------------------

def sea_fort(spec, lod):
    """A small fort over a channel: four walls one can walk on, a tower over the gate, two great crossbows on the sea corners, a beacon between them,
    and in the yard a hut for the watch."""
    look, m, rnd = frost._begin(spec, lod)
    face, cap = P.stone(0.95, 0.42, hexcol='#8f8a7c'), P.stone(1.4, 0.6, hexcol='#a59f90')
    wood, dark, red, cols = P.timber('#7a5a3c'), P.timber('#4d3829'), P.timber(P.RED), []
    X, Y, th, top = 12.4, 9.4, 2.0, 5.0
    solid = lambda lo, hi, mat, **k: R._solid(m, cols, lo, hi, mat, **k)

    def wall(lo, hi):
        """A length of wall: upright within, leaning a little without, with a walk on top."""
        x0, y0, x1, y1 = lo[0], lo[1], hi[0], hi[1]
        ox0, oy0, ox1, oy1 = x0 - (0.55 if x0 <= -X else 0), y0 - (0.55 if y0 <= -Y else 0), x1 + (0.55 if x1 >= X else 0), y1 + (0.55 if y1 >= Y else 0)
        v = [(ox0, oy0, -4), (ox1, oy0, -4), (ox1, oy1, -4), (ox0, oy1, -4), (x0, y0, top - 0.25), (x1, y0, top - 0.25), (x1, y1, top - 0.25), (x0, y1, top - 0.25)]
        m.add(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], face, smooth=False)
        m.box((x0 - 0.06, y0 - 0.06, top - 0.25), (x1 + 0.06, y1 + 0.06, top), cap, skip=('bottom',))
        cols.append(((x0, y0, -4), (x1, y1, top)))
    gate = 1.6
    for lo, hi in (((-X, -Y), (-gate, -Y + th)), ((gate, -Y), (X, -Y + th)), ((-X, Y - th), (X, Y)), ((-X, -Y + th), (-X + th, Y - th)), ((X - th, -Y + th), (X, Y - th))):
        wall(lo, hi)
    wide = 3.62
    for a, b in ((-X, -X + wide), (X - wide, X)):
        wall((a, Y - wide), (b, Y - 0.001))
    wall((-1.7, Y - wide), (1.7, Y - 0.001))  # the beacon's bay
    solid((-gate, -Y, 3.35), (gate, -Y + th, top), cap)
    m.box((-gate - 0.02, -Y + 0.02, -0.5), (gate + 0.02, -Y + th - 0.02, 0.04), cap, skip=('bottom',))
    cols.append(((-gate, -Y, -0.5), (gate, -Y + th, 0.04)))
    m.box((-X + th - 0.05, -Y + th - 0.05, -0.6), (X - th + 0.05, Y - th + 0.05, 0.0), paint('Yard', '#8b8066'), skip=('bottom',))
    cols.append(((-X + th, -Y + th, -0.6), (X - th, Y - th, 0.0)))

    def parapet(a, b, out):
        """A breastwork with teeth from a to b along the walls' outer edge."""
        a, b, o = Vector((*a, top)), Vector((*b, top)), Vector((*out, 0)) * 0.42
        lo, hi = [min(p) for p in zip(a, b, a - o, b - o)], [max(p) for p in zip(a, b, a - o, b - o)]
        m.box((lo[0], lo[1], top), (hi[0], hi[1], top + 0.6), face, skip=('bottom',))
        cols.append(((lo[0], lo[1], top), (hi[0], hi[1], top + 1.3)))
        d = (b - a)
        count = max(1, round(d.length / 1.9)) if lod < 2 else 0
        for k in range(count):
            p, q = a.lerp(b, (k + 0.2) / count), a.lerp(b, (k + 0.8) / count)
            l2, h2 = [min(t) for t in zip(p, q, p - o, q - o)], [max(t) for t in zip(p, q, p - o, q - o)]
            m.box((l2[0], l2[1], top + 0.6), (h2[0], h2[1], top + 1.25), face, skip=('bottom',))
    parapet((-X, -Y), (-3.4, -Y), (0, -1))
    parapet((3.4, -Y), (X, -Y), (0, -1))
    parapet((-X, Y), (X, Y), (0, 1))
    parapet((-X, -Y + 0.42), (-X, Y - 0.42), (-1, 0))
    parapet((X, -Y + 0.42), (X, Y - 0.42), (1, 0))

    def rail(a, b):
        a, b = Vector((*a, top)), Vector((*b, top))
        count = max(1, round((b - a).length / 2.4))
        for k in range(count + 1 if lod < 2 else 0):
            p = a.lerp(b, k / count)
            m.box((p.x - 0.06, p.y - 0.06, top), (p.x + 0.06, p.y + 0.06, top + 0.98), dark['Z'], skip=('bottom',))
        if lod < 2:
            for h in (0.5, 0.95):
                m.strut(a + UP * h, b + UP * h, 0.08, 0.08, wood['X' if a.y == b.y else 'Y'])
        cols.append(((min(a.x, b.x) - 0.06, min(a.y, b.y) - 0.06, top), (max(a.x, b.x) + 0.06, max(a.y, b.y) + 0.06, top + 1.0)))
    ix, iy = X - th + 0.02, Y - th + 0.02
    cx_ = X - wide + 0.02
    rail((-ix + 1.6, iy), (-1.68, iy))
    rail((-1.68, iy), (-1.68, Y - wide + 0.02))
    rail((-1.68, Y - wide + 0.02), (1.68, Y - wide + 0.02))
    rail((1.68, Y - wide + 0.02), (1.68, iy))
    rail((1.68, iy), (cx_, iy))
    rail((cx_, iy), (cx_, Y - wide + 0.02))
    rail((cx_, Y - wide + 0.02), (ix, Y - wide + 0.02))
    rail((ix, Y - wide + 0.02), (ix, -iy))
    rail((ix, -iy), (3.2, -iy))
    rail((-3.2, -iy), (-ix, -iy))
    rail((-ix, -iy), (-ix, 1.55))
    n = 20 if lod < 2 else 7  # the stair, up along the west wall to its walk
    for k in range(n):
        y0 = -4.6 + 7.2 * k / n
        solid((-ix - 0.02, y0, 0.0), (-ix + 1.6, y0 + 7.2 / n if k < n - 1 else iy, 5.0 * (k + 1) / n), cap, skip=('bottom',))
    # .. the landing at its head lies level with the walk; a rail on its open side
    rail((-ix + 1.6, 2.4), (-ix + 1.6, iy))
    # the tower: four posts each side of the gate and a roof, open all round, so the walk goes through it
    tx, y0, y1 = 3.2, -Y + 0.2, -Y + th - 0.2
    for x in (-tx, -tx / 3, tx / 3, tx):
        for y in (y0, y1):
            m.box((x - 0.13, y - 0.13, top), (x + 0.13, y + 0.13, top + 2.9), red['Z'], skip=('bottom',))
            cols.append(((x - 0.13, y - 0.13, top), (x + 0.13, y + 0.13, top + 2.6)))
    m.box((-tx - 0.3, y0 - 0.12, top + 2.7), (tx + 0.3, y0 + 0.12, top + 3.0), dark['X'])
    m.box((-tx - 0.3, y1 - 0.12, top + 2.7), (tx + 0.3, y1 + 0.12, top + 3.0), dark['X'])
    for x in (-tx, tx):
        m.box((x - 0.12, y0, top + 2.7), (x + 0.12, y1, top + 3.0), dark['Y'])
    for y, z in ((y0, 0.5), (y0, 1.0), (y1, 0.5), (y1, 1.0)) if lod < 2 else ():
        m.box((-tx, y - 0.05, top + z - 0.05), (tx, y + 0.05, top + z + 0.05), dark['X'])
    cols += [((-tx, y0 - 0.1, top), (tx, y0 + 0.1, top + 1.1)), ((-tx, y1 - 0.1, top), (tx, y1 + 0.1, top + 1.1))]
    ry, rx = (y1 - y0) / 2 + 1.1, tx + 1.2
    P.roof(m, (rx, ry), (rx - ry * 0.85, 0), top + 2.85, top + 4.9, look.roof(1 if lod else 0, False), sides='FBLR', at=(0, (y0 + y1) / 2), lift=0.4, cover='courses' if lod else 'tile', courses=1, horns=lod < 2, lapped=False, row_gap=0.62, horn=1.0, ornate=False)
    ceiling = [(-tx, y0, top + 2.98), (tx, y0, top + 2.98), (tx, y1, top + 2.98), (-tx, y1, top + 2.98)]
    m.add(ceiling, [(0, 1, 2, 3)], wood['X'], smooth=False, hint=(0, 0, -1))
    for s in (-1, 1):  # the gate's leaves, thrown back against the passage's end in the yard
        a, b = sorted((s * (gate + 0.05), s * (gate + 1.55)))
        m.box((a, -Y + th + 0.03, 0.06), (b, -Y + th + 0.17, 3.2), P.planked('#5b4433', 0.3))
        cols.append(((a, -Y + th, 0), (b, -Y + th + 0.2, 3.2)))
        if lod < 2:
            for z in (0.7, 2.4):
                m.box((a, -Y + th + 0.17, z), (b, -Y + th + 0.2, z + 0.14), iron())
            P.lantern(m, (s * 2.3, -Y - 0.45, 3.0), r=0.24)
            m.strut((s * 2.3, -Y + 0.05, 3.55), (s * 2.3, -Y - 0.5, 3.55), 0.08, 0.08, dark['Y'])
    # the two great crossbows on the sea corners, their noses over the wall
    for s in (-1, 1):
        cx, cy = s * (X - 1.25), Y - 1.25
        M = T(cx, cy, top) @ turn(-s * 28)
        m.lathe([(0.42, 0), (0.34, 0.75), (0.22, 0.8), (0.22, 1.35)], dark['Z'], n=8, smooth=False, M=T(cx, cy, top))
        N = M @ T(0, 0, 1.45) @ Matrix.Rotation(math.radians(-6), 4, 'X')
        m.box((-0.13, -1.1, -0.1), (0.13, 1.25, 0.1), wood['Y'], M=N)
        for q in (-1, 1) if lod < 2 else ():
            m.tube([(N @ Vector((0, 1.0, 0.05)), 0.09), (N @ Vector((q * 0.7, 0.92, 0.05)), 0.075), (N @ Vector((q * 1.25, 0.6, 0.05)), 0.04)], dark['X'], n=5, cap_end=True)
            if lod == 0:
                m.tube([(N @ Vector((q * 1.25, 0.6, 0.05)), 0.014), (N @ Vector((0, -0.55, 0.14)), 0.014)], paint('Cord', '#b39a6c'), n=4)
        if lod == 0:
            P.pole(m, tuple(N @ Vector((0, -0.6, 0.15))), tuple(N @ Vector((0, 1.55, 0.15))), 0.03, wood['Y'])
            m.lathe([(0.07, 0), (0, 0.3)], iron(), n=5, smooth=False, M=N @ T(0, 1.5, 0.15) @ Matrix.Rotation(-math.pi / 2, 4, 'X'))
            m.lathe([(0.12, -0.3), (0.12, 0.3)], wood['X'], n=7, smooth=False, M=N @ T(0, -0.95, 0) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
        cols.append(((cx - 0.45, cy - 0.45, top), (cx + 0.45, cy + 0.45, top + 1.6)))
    # the beacon: an iron basket on four legs with wood laid ready
    by = Y - 1.05
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.strut((sx * 0.62, by + sy * 0.5, top), (sx * 0.4, by + sy * 0.32, top + 1.7), 0.09, 0.09, iron())
    m.lathe([(0.45, 1.6), (0.72, 2.3), (0.66, 2.3), (0.4, 1.68), (0, 1.68)], iron(), n=(12, 8, 6)[lod], smooth=False, M=T(0, by, top))
    for k in range(6 if lod == 0 else 0):
        a = 1.05 * k
        m.strut((0.42 * math.cos(a), by + 0.42 * math.sin(a), top + 1.75), (0.1 * math.cos(a + 2), by + 0.1 * math.sin(a + 2), top + 2.75), 0.1, 0.1, wood['Z'])
    cols.append(((-0.7, by - 0.6, top), (0.7, by + 0.6, top + 2.4)))
    # the watch's hut against the east wall, its door to the yard
    hx, hy, hw, hd, hh = X - th - 2.2, 1.6, 2.15, 3.4, 2.6
    solid((hx - hw, hy - hd, 0), (hx + hw, hy + hd, 0.18), cap, skip=('bottom',))
    m.box((hx - hw + 0.1, hy - hd + 0.1, 0.18), (hx + hw, hy + hd - 0.1, hh), P.flat('#e6dfcd'), skip=('bottom', 'top'))
    cols.append(((hx - hw + 0.1, hy - hd + 0.1, 0), (hx + hw, hy + hd - 0.1, hh + 1.2)))
    for y in (hy - hd + 0.1, hy - 0.75, hy + 0.75, hy + hd - 0.1):
        m.box((hx - hw + 0.02, y - 0.1, 0.18), (hx - hw + 0.2, y + 0.1, hh), dark['Z'], skip=('bottom',))
    m.box((hx - hw + 0.03, hy - 0.6, 0.18), (hx - hw + 0.11, hy + 0.6, 2.2), P.planked('#5b4433', 0.3), skip=('bottom',))
    m.box((hx - hw, hy - hd, hh - 0.05), (hx + hw, hy + hd, hh + 0.15), dark['Y'])
    r_ = [(hx - hw - 0.7, hh - 0.05), (hx + hw, hh + 1.75)]  # one slope, up to the fort's wall
    mats = look.roof(1, False)
    a, b = Vector((r_[0][0], 0, r_[0][1])), Vector((r_[1][0], 0, r_[1][1]))
    e0, e1 = Vector((0, hy - hd - 0.45, 0)), Vector((0, hy + hd + 0.45, 0))
    up = Vector((-0.16, 0, 0.3)) * 0.5
    m.add([a + e0, a + e1, b + e1, b + e0, a + e0 + up, a + e1 + up, b + e1 + up, b + e0 + up], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7), (3, 2, 1, 0)], mats['tile'] if 'tile' in mats else wood['X'], smooth=False)
    for y in (hy - hd + 0.1, hy + hd - 0.1):
        m.add([(hx - hw + 0.1, y, hh), (hx + hw, y, hh), (hx + hw, y, hh + 1.65)], [(0, 1, 2)], P.flat('#e6dfcd'), smooth=False, hint=(0, -1 if y < hy else 1, 0))
    if lod < 2:
        for y in (hy - 2.0, hy + 2.0):  # windows
            m.box((hx - hw + 0.04, y - 0.5, 1.15), (hx - hw + 0.1, y + 0.5, 2.05), paint('Pane', '#3a3a35'))
            for q in (-0.5, -0.17, 0.17, 0.5):
                m.box((hx - hw - 0.0, y + q - 0.035, 1.1), (hx - hw + 0.06, y + q + 0.035, 2.1), dark['Z'])
        for k, (x, y, s) in enumerate(((3.4, 5.9, 0.42), (4.4, 6.2, 0.36), (3.5, 5.95, 0.3))):  # stores under the sea wall
            z = 0 if k < 2 else 0.84
            P.crate(m, (-s, -s, 0), (s, s, 2 * s), wood['X'], dark['Z'], M=T(x, y, z) @ turn(9 * k - 6))
        cols.append(((2.9, 5.4, 0), (4.9, 6.7, 1.0)))
        for x, y in ((-3.2, 6.4), (-4.1, 6.5), (-3.7, 5.6)):
            P.barrel(m, wood['Z'], iron(), r=0.36, h=0.94, M=T(x, y, 0))
        cols.append(((-4.5, 5.2, 0), (-2.8, 6.9, 0.95)))
        # a well in the middle of the yard
        m.lathe([(0.95, -0.3), (0.95, 0.75), (0.7, 0.75), (0.7, 0.05), (0, 0.05)], face, n=10, smooth=False, M=T(1.6, -1.4, 0))
        m.lathe([(0, 0.32), (0.71, 0.32)], paint('Water', '#2c3d42'), n=10, smooth=False, M=T(1.6, -1.4, 0), hint=(0, 0, 1))
        cols.append(((0.7, -2.3, 0), (2.5, -0.5, 0.8)))
        for s in (-1, 1):  # a pennon at each sea corner
            p = Vector((s * (X - 0.25), Y - 0.25, top))
            P.pole(m, tuple(p), tuple(p + UP * 5.2), 0.06, wood['Z'])
            for side in (1, -1):
                m.add([tuple(p + Vector((0, 0.005 * side, 5.1))), tuple(p + Vector((-s * 1.0, 0.18 + 0.005 * side, 4.8))), tuple(p + Vector((-s * 2.1, 0.005 * side, 4.45))), tuple(p + Vector((-s * 1.0, 0.18 + 0.005 * side, 4.25))), tuple(p + Vector((0, 0.005 * side, 4.1)))],
                      [(0, 1, 4), (1, 3, 4), (1, 2, 3)], paint('Pennon', '#3f6486', True), smooth=False, hint=(0, side, 0))
    return L._out(m, cols, 11)


_LAND = [('frostDressA', frost_dress, 10.6, 9.6), ('frostDressB', frost_dress, 12.2, 9.4), ('frostDressD', frost_dress, 8.6, 9.0), ('frostDressLong', frost_dress, 14.0, 10.6),
         ('iceDenFront', ice_front, 22.6, 18.0), ('hollowTreeCrown', tree_crown, 46.4, 47.6), ('godKnee', god_knee, 82.0, 36.0), ('seaFort', sea_fort, 26.6, 21.0)]
STAND = {row[0]: row[1] for row in _LAND}
L.RECIPES['crests'] = lambda spec, lod=0: STAND[spec['name']](dict(spec, seed=spec['name']), lod)
BUILDINGS = [(name, w, d, {'land': 'crests'}) for name, _, w, d in _LAND]
PROPS = []
