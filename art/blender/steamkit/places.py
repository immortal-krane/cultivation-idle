"""The Foothills' lone places: the Heaven-Worship Altar, caves in the crags, the sealed door, the two famous pines' stone
seats, the bandits' stakes and the river ferry. Unity puts them out in FoothillsPlaces.cs.

BUILDINGS are landmarks ((spec, lod) to (model, sockets with 'cols')); YARD are street props. Front to -Y, heights from
the ground, as everywhere in the kits. A cave is a crag of its own set into a slope: the ground itself has no holes.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import parts as P
import kits
import landmarks as L
import sect
import country as C

GLOW = '9fdcc8'  # the light in the sealed door's seam


def _dark(k):
    """Rock going back into the dark, 0 at the mouth."""
    return C._rockmat() if k == 0 else P.flat(('#4c4e48', '#34342f', '#0b0b0c')[min(k, 3) - 1], name='caveDark%d' % min(k, 3))


# -- the Heaven-Worship Altar --------------------------------------------------------------------------------

def altar(spec, lod=0):
    """Three round white terraces, one on another, a stair up each side and nothing on top but the sky stone and a censer."""
    S, m, cols = L.Stones(True), kit.Model(L._name(spec, lod)), []
    r0, up = spec['w'] / 2 - 2.2, 0.95
    radii = (r0, r0 * 0.72, r0 * 0.45)
    for i, r in enumerate(radii):
        z0, z1 = i * up, (i + 1) * up
        sect._round(m, r, -1.6 if i == 0 else z0 - 0.1, z1, S.face, lod, S.dressed)
        cols += sect._round_cols(r, -1.6 if i == 0 else z0 - 0.1, z1)
        n = (28, 20, 12)[i]
        half = 1.75 / r  # each stair's way through the balustrade
        spots = [2 * math.pi * k / n for k in range(n)]
        if lod < 2:
            for a, b in zip(spots, spots[1:] + [2 * math.pi]):
                mid = (a + b) / 2
                off = min(abs((mid - q * math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) for q in range(4))
                if off < half + (b - a) * 0.35:
                    continue
                e = r - 0.25
                p, q = (e * math.cos(a), e * math.sin(a)), (e * math.cos(b), e * math.sin(b))
                L._balustrade(m, S, p, q, z1, lod)
                if lod == 0:
                    cols.append(((min(p[0], q[0]) - 0.1, min(p[1], q[1]) - 0.1, z1), (max(p[0], q[0]) + 0.1, max(p[1], q[1]) + 0.1, z1 + 1.0)))
        for face in (0, 90, 180, 270):
            c = kit.rot_z(face) @ Vector((0, -r + 0.1, 0))
            _flight(m, S, c, face, 2.8, z0, z1, lod, cols)
    top = 3 * up
    if lod < 2:
        for q, mat in ((radii[2] * 0.75, S.dark), (radii[2] * 0.42, S.dark)):  # rings of cut stone about the middle
            n = 32 if lod == 0 else 16
            v = [(q * k * math.cos(2 * math.pi * i / n), q * k * math.sin(2 * math.pi * i / n), top + 0.03) for i in range(n) for k in (0.94, 1.0)]
            m.add(v, [(2 * i, 2 * i + 1, 2 * ((i + 1) % n) + 1, 2 * ((i + 1) % n)) for i in range(n)], mat, smooth=False, hint=(0, 0, 1))
        m.lathe([(0.8, top), (0.8, top + 0.1), (0, top + 0.12)], S.dressed, n=20, smooth=False)
    L._censer(m, (0, 0, top + 0.1), 1.5)
    cols.append(((-0.6, -0.6, top), (0.6, 0.6, top + 1.5)))
    if lod < 2:  # stone lanterns round the second terrace, four and four
        for k in range(8):
            a = math.radians(22.5 + 45 * k)
            x, y = r0 * 0.86 * math.cos(a), r0 * 0.86 * math.sin(a)
            sect.sectspans._stone_lantern(m, S, x, y, up, lod)
            cols.append(((x - 0.3, y - 0.3, up), (x + 0.3, y + 0.3, up + 1.8)))
    return L._out(m, cols, top + 2)


def _flight(m, S, c, face, width, z0, z1, lod, cols):
    """A few broad steps down from a round terrace's edge, running out from `c`."""
    n = 5
    rise, run = (z1 - z0) / (n + 1), 0.34
    M = Matrix.Translation((c.x, c.y, 0)) @ kit.rot_z(face)
    for i in range(n if lod < 2 else 1):
        lo = (-width / 2, -(i + 1) * run if lod < 2 else -n * run, z0 - (0.9 if z0 == 0 else 0.05))
        hi = (width / 2, 0.4, z1 - (i + 1) * rise if lod < 2 else (z0 + z1) / 2)
        m.box(lo, hi, S.dressed, M=M, skip=('bottom',))
        if lod == 0:
            a, b = M @ Vector(lo), M @ Vector(hi)
            cols.append((tuple(min(a[k], b[k]) for k in range(3)), tuple(max(a[k], b[k]) for k in range(3))))
    if lod < 2:
        for s in (-1, 1):
            x = s * (width / 2 + 0.2)
            m.box((x - 0.2, -n * run - 0.15, z0 - (0.9 if z0 == 0 else 0.05)), (x + 0.2, 0.3, z0 + 0.42), S.dark, M=M, skip=('bottom',))


# -- crags and caves -----------------------------------------------------------------------------------------

def _block(m, rnd, at, size, mat, n=6):
    """A broken block of crag: steep faces, a canted top, every corner its own. `size` is half its width, depth and height."""
    M = Matrix.Translation(at) @ kit.rot_z(rnd.uniform(-28, 28)) @ Matrix.Rotation(rnd.uniform(-0.12, 0.12), 4, 'X') @ Matrix.Rotation(rnd.uniform(-0.12, 0.12), 4, 'Y')
    sx, sy, sz = size
    rings, turn, cant = [], rnd.uniform(0, 6.28), (rnd.uniform(-0.25, 0.25), rnd.uniform(-0.25, 0.25))
    far = [rnd.uniform(0.86, 1.14) for _ in range(n)]
    for z, k in ((-1, 1.0), (-0.25, 1.06), (0.45, 0.92), (0.8, 0.72)):
        ring = []
        for i in range(n):
            t = turn + 2 * math.pi * (i + rnd.uniform(-0.16, 0.16)) / n
            x, y = math.cos(t) * far[i] * k * rnd.uniform(0.93, 1.06), math.sin(t) * far[i] * k * rnd.uniform(0.93, 1.06)
            ring.append((x * sx, y * sy, (z + (cant[0] * x + cant[1] * y) * max(0, z + 0.25) + rnd.uniform(-0.05, 0.05)) * sz))
        rings.append(ring)
    v = [p for r in rings for p in r] + [(sx * rnd.uniform(-0.2, 0.2), sy * rnd.uniform(-0.2, 0.2), sz * rnd.uniform(0.9, 1.02))]
    f = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(3) for i in range(n)] + [(3 * n + i, 3 * n + (i + 1) % n, 4 * n) for i in range(n)]
    m.add(v, f, mat, smooth=False, M=M, hint=lambda q, c=Vector(at): q - c)


def _crag(m, rnd, lod, wide, high, deep, gap, rows=3):
    """Blocks of crag heaped over and either side of a way in `gap` wide (half) and `high` tall; they leave the mouth itself clear."""
    rock = C._rockmat()
    for s in (-1, 1):
        for j in range(rows):
            y = 0.0 + deep * j / (rows - 1)
            _block(m, rnd, (s * (gap + 1.25), y + 0.3, high * 0.45), (1.35, 1.75, high * 0.95), rock)
            _block(m, rnd, (s * (gap + 2.9), y + 0.9, high * 0.2), (1.5, 1.7, high * rnd.uniform(0.75, 1.0)), rock)
            if gap + 4.6 < wide:
                _block(m, rnd, (s * (gap + 4.3), y + 1.4, 0.2), (1.2, 1.5, high * rnd.uniform(0.38, 0.6)), rock)
    for j in range(rows):  # over the way in, and the back
        y = 0.35 + deep * j / (rows - 1)
        _block(m, rnd, (-1.5, y, high + 0.95), (2.3, 1.5, 1.05), rock, 7)
        _block(m, rnd, (1.6, y + 0.15, high + 1.05), (2.2, 1.5, 1.15), rock, 7)
        _block(m, rnd, (rnd.uniform(-0.9, 0.9), y + 0.8, high + 2.2), (2.1, 1.5, 1.25 + 0.2 * j), rock, 7)
    _block(m, rnd, (0, deep + 3.0, high * 0.6), (gap + 3.2, 1.7, high * 1.15), rock, 8)
    if lod < 2:
        for k in range(11):  # what has come down
            s, x = rnd.uniform(0.2, 0.65), rnd.choice((-1, 1)) * rnd.uniform(gap + 0.5, wide - 0.5)
            _block(m, rnd, (x, -1.5 - rnd.uniform(0, 1.4), s * 0.3), (s, s * 0.9, s * 0.8), rock, 5)
    if lod == 0:
        for k in range(9):  # moss where the wet lies
            P.ball(m, (rnd.choice((-1, 1)) * rnd.uniform(gap + 0.6, wide - 1.5), rnd.uniform(-1.6, -0.9), 0.1), rnd.uniform(0.3, 0.6), P.flat('#5d6b45'), n=7, squash=(1, 0.7, 0.3), rings=4)


def _way_on(m, last, H):
    """The way on at the back of a cave: a rough arch of paler rock a little over a man's height, and past it a floor that runs on
    into real black, so that it reads as an opening. The walker is taken in just before it (FoothillsPlaces.cs, Cavern)."""
    own, n = random.Random(77), len(last) - 1  # dice of its own: the bones and stones keep their places
    def ring(y, k, x):
        return [Vector((p.x * k * (own.uniform(0.9, 1.1) if 0 < i < n else 1.0) + x, y, p.z * k * own.uniform(0.94, 1.08) if 0 < i < n else -0.25)) for i, p in enumerate(last)]
    lip, back, end = ring(5.15, 0.72, 0.1), ring(5.6, 0.68, 0.18), ring(6.35, 0.6, 0.35)
    quads = [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]
    inward = lambda q: Vector((0.2 - q.x, 0, H * 0.35 - q.z))
    m.add(list(last) + lip, quads, _dark(1), smooth=False, hint=(0, -1, 0))
    m.add(lip + back, quads, _dark(2), smooth=False, hint=inward)
    m.add(back + end, quads, _dark(3), smooth=False, hint=inward)
    m.add(end, [tuple(range(n + 1))], _dark(3), smooth=False, hint=(0, -1, 0))
    for y0, y1, k in ((5.1, 5.6, 2), (5.6, 6.4, 3)):
        m.add([(-1.7, y0, 0.04), (1.7, y0, 0.04), (1.7, y1, 0.04), (-1.7, y1, 0.04)], [(0, 1, 2, 3)], _dark(k), smooth=False, hint=(0, 0, 1))
    for x, y, r in ((-1.5, 4.9, (0.3, 0.28, 0.75)), (1.62, 4.95, (0.26, 0.3, 0.5))):
        _block(m, own, (x, y, r[2] * 0.6), r, C._rockmat(), 6)


def cave(spec, lod=0):
    """A cave in a crag: a rough vault with what its dweller left in it, its back the dark way on into the hill (caverns.py)."""
    m, rnd = kit.Model(L._name(spec, lod)), random.Random(spec['seed'])
    g, H, deep, wide = 1.95, 3.2, 5.6, spec['w'] / 2
    _crag(m, rnd, lod, wide, H, deep, g)
    ys, n = (-1.1, 0.4, 2.0, 3.6, 5.0, 6.1), 9
    rings = []
    for j, y in enumerate(ys):
        k = (1.06, 1.0, 1.02, 0.96, 0.86, 0.74)[j]
        ring = []
        for i in range(n + 1):
            a = math.pi * i / n
            w = rnd.uniform(0.92, 1.07) if 0 < i < n else 1.0
            ring.append(Vector((-g * k * w * (abs(math.cos(a)) ** 0.7) * (1 if math.cos(a) > 0 else -1), y, H * k * w * (math.sin(a) ** 0.75) if 0 < i < n else -0.25)))
        rings.append(ring)
    for j in range(len(ys) - 2):
        v = rings[j] + rings[j + 1]
        c = Vector((0, 0, H * 0.4))
        m.add(v, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], _dark((0, 0, 1, 2, 3)[j]), smooth=False, hint=lambda q, c=c: Vector((c.x - q.x, 0, c.z - q.z)))
    _way_on(m, rings[4], H)
    m.add([(-g * 1.1, -1.6, 0.04), (g * 1.1, -1.6, 0.04), (g, 5.1, 0.04), (-g, 5.1, 0.04)], [(0, 1, 2, 3)], P.flat('#57503f', name='caveFloor'), smooth=False, hint=(0, 0, 1))
    if lod == 0:
        _left(m, rnd, spec['left'])
    cols = [((-wide + 0.5, -1.4, 0), (-g, deep + 3, H + 1)), ((g, -1.4, 0), (wide - 0.5, deep + 3, H + 1)), ((-g, 5.3, 0), (g, deep + 3, H + 1)), ((-g - 0.5, -0.6, H), (g + 0.5, deep + 3, H + 3))]
    cols += {'hermit': [((-1.85, 2.4, 0), (-0.85, 4.5, 0.5)), ((0.55, 2.6, 0), (1.35, 3.4, 0.55))], 'den': [], 'spring': [((-1.9, 2.3, 0), (-1.2, 3.5, 0.9))]}[spec['left']]
    return L._out(m, cols, H + 4)


def _left(m, rnd, what):
    S, wood = L.Stones(), P.timber(P.WOOD_DARK)
    if what == 'hermit':  # a stone bed with its mat, a low table with a game nobody finished, a lamp still hung
        m.box((-1.85, 2.4, 0), (-0.85, 4.5, 0.42), S.dressed, skip=('bottom',))
        m.box((-1.8, 2.45, 0.42), (-0.9, 4.45, 0.47), kit.painted('straw', C.STRAW, scale=9, depth=0.2, grain='Z'))
        m.taper((0.95, 3.0), 0, 0.5, (0.5, 0.5), (0.8, 0.8), S.dark, skip=('bottom',))
        m.box((0.55, 2.6, 0.5), (1.35, 3.4, 0.58), S.dressed)
        for k in range(9):
            c = P.flat('#e0dccf' if k % 2 else '#2c2a28', name='goStone%d' % (k % 2))
            P.ball(m, (0.68 + 0.18 * (k % 4), 2.75 + 0.2 * (k // 4) + 0.05 * (k % 3), 0.6), 0.045, c, n=6, rings=4, squash=(1, 1, 0.5))
        P.jar(m, (1.35, 4.4, 0.04), scale=0.8, body='#4c5a52')
        P.jar(m, (0.9, 4.7, 0.04), scale=0.6, body='#5a2f24')
        P.lantern(m, (-0.9, 1.7, 2.55), r=0.2, paper=kits.LANTERN_CREAM)
        for k in range(3):  # scrolls on the bed's end
            P.pole(m, (-1.7 + 0.17 * k, 2.6, 0.53), (-1.7 + 0.17 * k, 3.0, 0.53), 0.06, P.flat('#d8cdb2', name='scroll'), n=7)
    elif what == 'den':  # before a great wolf's den: old bones and scored rock
        bone = P.flat('#d6cdb4', name='bone')
        for k in range(16):
            a, r, ln = rnd.uniform(0, 6.28), rnd.uniform(0.3, 1.5), rnd.uniform(0.25, 0.6)
            x, y = r * math.cos(a) * 0.95, 1.4 + r * math.sin(a)
            b = rnd.uniform(0, 6.28)
            P.pole(m, (x, y, 0.09), (x + ln * math.cos(b), y + ln * math.sin(b), 0.1 + rnd.uniform(0, 0.08)), 0.035, bone, n=5)
        for x, y in ((-1.2, 2.5), (1.1, 0.5)):  # skulls of deer and ox
            P.ball(m, (x, y, 0.16), 0.16, bone, n=8, rings=5, squash=(1, 1.3, 0.85))
            for s in (-1, 1):
                P.pole(m, (x + s * 0.08, y, 0.26), (x + s * 0.34, y + 0.12, 0.55), 0.022, bone, n=5)
        for k in range(4):  # claw marks by the mouth
            m.strut((-1.82, -0.6 + 0.16 * k, 1.1), (-1.72, -0.4 + 0.16 * k, 1.9), 0.04, 0.04, P.flat('#b9bab0', name='clawMark'))
    else:  # candles and a mat for whoever comes to sit by the falling water; the shrine is further in
        m.box((-1.9, 2.3, 0), (-1.25, 3.5, 0.5), S.dressed, skip=('bottom',))
        for k, h in enumerate((0.16, 0.1, 0.2)):
            m.lathe([(0, 0), (0.07, 0), (0.06, h), (0, h)], P.flat('#a83a2a', name='candle'), n=7, M=Matrix.Translation((-1.5, 2.55 + 0.32 * k, 0.5)))
        m.lathe([(0.45, 0.04), (0.45, 0.16), (0, 0.18)], kit.painted('straw', C.STRAW, scale=9, depth=0.2, grain='Z'), n=14, M=Matrix.Translation((0.9, 1.6, 0)))
        P.lantern(m, (1.0, 3.0, 2.5), r=0.2, paper=kits.LANTERN_CREAM)
    if what != 'den':
        P.pole(m, (-0.9 if what == 'hermit' else 1.0, 1.7 if what == 'hermit' else 3.0, 2.5), (-0.9 if what == 'hermit' else 1.0, 1.7 if what == 'hermit' else 3.0, 3.1), 0.012, wood['Z'], n=4)


def sealed_door(spec, lod=0):
    """A great stone door in a cliff's foot, shut: two leaves under a ringed seal, pillars, broken steps, a thread of light."""
    S, m, rnd = L.Stones(), kit.Model(L._name(spec, lod)), random.Random(spec['seed'])
    wide, H = spec['w'] / 2, 5.6
    rock = C._rockmat()
    for s in (-1, 1):
        for x, y, z, r in ((4.9, 1.3, 2.0, (1.5, 2.0, 5.0)), (6.0, 2.0, 1.0, (1.4, 2.0, 3.6)), (3.4, 2.6, 6.4, (2.0, 1.9, 2.3)), (4.4, 3.6, 4.0, (2.2, 1.6, 4.4))):
            _block(m, rnd, (s * x, y, z), r, rock, 7)
    _block(m, rnd, (0, 3.0, 6.4), (3.4, 2.2, 3.4), rock, 8)
    m.taper((0, 1.6), -1.5, H + 1.5, (8.4, 3.2), (7.4, 2.4), S.base, skip=('bottom',))  # the dressed face
    m.box((-3.3, -0.35, -1.2), (3.3, 0.3, 0.3), S.dressed, skip=('bottom',))
    m.box((-3.9, -0.45, H), (3.9, 0.3, H + 0.75), S.dressed)  # its lintel
    m.box((-4.2, -0.6, H + 0.75), (4.2, 0.3, H + 1.0), S.dark)
    for s in (-1, 1):
        m.box((min(s * 2.35, s * 3.2), -0.4, 0.3), (max(s * 2.35, s * 3.2), 0.3, H), S.dressed, skip=('bottom', 'top'))
        m.box((min(s * 0.04, s * 2.35), -0.12, 0.3), (max(s * 0.04, s * 2.35), 0.3, H), S.face, skip=('bottom', 'top'))
        # free pillars before it, one broken short
        tall = 4.6 if s < 0 else 2.7
        M = Matrix.Translation((s * 3.9, -1.9, 0))
        m.taper((s * 3.9, -1.9), -0.8, 0.5, (1.3, 1.3), (1.15, 1.15), S.dark, skip=('bottom',))
        m.lathe([(0.45, 0.5), (0.4, tall)], S.dressed, n=12 if lod == 0 else 7, M=M)
        m.lathe([(0.4, tall), (0, tall + (0.05 if s < 0 else 0.3))], S.dressed, n=12 if lod == 0 else 7, M=M, hint=(0, 0, 1))
        if s < 0 and lod < 2:
            m.box((s * 3.9 - 0.55, -2.45, tall), (s * 3.9 + 0.55, -1.35, tall + 0.22), S.dark)
            P.ball(m, (s * 3.9, -1.9, tall + 0.6), 0.42, S.dressed, n=10, rings=6)
    if lod < 2:
        glow = kit.painted('lanternPaper' + GLOW, '#' + GLOW, scale=7, depth=0.05)
        m.box((-0.035, -0.135, 0.45), (0.035, -0.1, H - 0.1), glow)
        n = 28 if lod == 0 else 14  # the seal: rings and eight signs across both leaves
        R = Matrix.Translation((0, -0.12, 3.1)) @ Matrix.Rotation(math.radians(90), 4, 'X')
        for r0, r1, t in ((1.55, 1.8, 0.14), (0.95, 1.1, 0.12)):
            m.lathe([(r0, 0), (r0, t), (r1, t), (r1, 0)], S.dark, n=n, M=R, smooth=False)
        m.lathe([(0.48, 0), (0.48, 0.16), (0, 0.2)], S.dressed, n=n, M=R, smooth=False)
        for k in range(8):
            a = math.pi * k / 4 + math.pi / 8
            x, z = 1.32 * math.cos(a), 3.1 + 1.32 * math.sin(a)
            for j in range(3):  # eight trigrams, each of three lines, some broken
                T = Matrix.Translation((x, -0.16, z)) @ Matrix.Rotation(-a + math.pi / 2, 4, 'Y')
                zz = (j - 1) * 0.11
                if (k >> j) & 1:
                    m.box((-0.17, -0.04, zz - 0.03), (0.17, 0.04, zz + 0.03), S.dressed, M=T)
                else:
                    m.box((-0.17, -0.04, zz - 0.03), (-0.04, 0.04, zz + 0.03), S.dressed, M=T)
                    m.box((0.04, -0.04, zz - 0.03), (0.17, 0.04, zz + 0.03), S.dressed, M=T)
        for k in range(3):  # its steps, worn and sunk
            m.box((-3.4 - 0.25 * k, -0.95 - 0.55 * k, -0.9), (3.4 + 0.25 * k, -0.3 - 0.55 * k, 0.24 - 0.1 * k), S.dressed, skip=('bottom',))
        for k in range(7):
            s = rnd.uniform(0.2, 0.5)
            _block(m, rnd, (rnd.uniform(1.5, 5.5), rnd.uniform(-3.6, -2.2), s * 0.3), (s, s, s * 0.7), rock, 5)
        for k in range(10):
            P.ball(m, (rnd.uniform(-4, 4), rnd.uniform(-0.5, 0.1), rnd.choice((0.3, H + 1.0))), rnd.uniform(0.2, 0.45), P.flat('#5d6b45'), n=7, squash=(1, 0.7, 0.25), rings=4)
    cols = [((-wide, -0.3, 0), (wide, 5, H + 2)), ((-4.5, -2.5, 0), (-3.3, -1.3, 5)), ((3.3, -2.5, 0), (4.5, -1.3, 3)), ((-3.6, -1.7, -0.5), (3.6, -0.3, 0.1))]
    return L._out(m, cols, H + 3)


# -- the two pines' seats -----------------------------------------------------------------------------------

def pine_seat(spec, lod=0):
    """A ring of old kerb stones about a pine's foot, a worn seat stone and an incense burner before it. The tree is Unity's."""
    S, m, rnd = L.Stones(), kit.Model(L._name(spec, lod)), random.Random(spec['seed'])
    r, n = spec['w'] / 2 - 0.9, 16 if lod < 2 else 8
    for k in range(n):
        a, h = 2 * math.pi * k / n, rnd.uniform(0.38, 0.52)
        M = Matrix.Translation((r * math.cos(a), r * math.sin(a), 0)) @ kit.rot_z(math.degrees(a) + 90 + rnd.uniform(-3, 3))
        ln = math.pi * r / n
        m.box((-ln + 0.03, -0.22, -0.9), (ln - 0.03, 0.22, h), (S.dressed, S.face, S.dark)[k % 3], M=M, skip=('bottom',))
    m.lathe([(r, 0.3), (r * 0.55, 0.42), (0, 0.5)], P.flat('#6a6246', name='pineEarth'), n=n, hint=(0, 0, 1))
    if lod < 2:
        rock = C._rockmat()
        _block(m, rnd, (-r * 0.55, r * 0.35, 0.5), (0.8, 0.7, 0.6), rock)
        _block(m, rnd, (r * 0.6, r * 0.25, 0.45), (0.55, 0.6, 0.45), rock)
        m.box((-0.85, -r * 0.62 - 0.4, 0.2), (0.85, -r * 0.62 + 0.4, 0.86), S.dressed, skip=('bottom',))  # the seat, hollowed by use
        m.lathe([(0.34, 0.87), (0, 0.885)], S.dark, n=12, M=Matrix.Translation((0, -r * 0.62, 0)), hint=(0, 0, 1))
        L._censer(m, (0, -r - 0.8, 0), 0.8)
    return L._out(m, sect._round_cols(r + 0.2, -0.9, 0.45) + [((-0.85, -r * 0.62 - 0.4, 0.2), (0.85, -r * 0.62 + 0.4, 0.86)), ((-0.4, -r - 1.2, 0), (0.4, -r - 0.4, 0.9))], 1.2)


BUILDINGS = [
    ('heavenAltar', 26.0, 26.0, {'land': 'heavenAltar'}),
    ('caveHermit', 13.0, 8.0, {'land': 'cave', 'left': 'hermit'}),
    ('caveDen', 13.0, 8.0, {'land': 'cave', 'left': 'den'}),
    ('caveSpring', 13.0, 8.0, {'land': 'cave', 'left': 'spring'}),
    ('sealedDoor', 13.0, 7.0, {'land': 'sealedDoor'}),
    ('pineSeat', 9.0, 9.0, {'land': 'pineSeat'}),
]
L.RECIPES.update({'heavenAltar': altar, 'cave': cave, 'sealedDoor': sealed_door, 'pineSeat': pine_seat})


# -- smaller things -----------------------------------------------------------------------------------------

def _palisade(m, spec):
    """Four metres of sharpened stakes, lashed to two rails, no two the same height."""
    rnd, wood, rail = random.Random(spec['seed']), P.timber('#6e5236'), P.timber(P.WOOD_DARK)
    n = 15
    for k in range(n):
        x, h, r = -1.95 + 3.9 * k / (n - 1), rnd.uniform(2.3, 2.75), rnd.uniform(0.12, 0.145)
        M = Matrix.Translation((x, rnd.uniform(-0.03, 0.03), 0)) @ Matrix.Rotation(rnd.uniform(-0.03, 0.03), 4, 'Y')
        m.lathe([(r, -1.2), (r * 0.95, h - 0.4), (0.015, h)], wood['Z'], n=6, smooth=False, M=M)
    for z in (0.8, 1.75):
        P.pole(m, (-2.05, 0.17, z), (2.05, 0.17, z + 0.03), 0.06, rail['X'])


def _ferry(m, spec):
    """A flat ferry: a broad plank hull square at both ends, ramps down for carts, a mat awning and a long sculling oar."""
    wood, dark = P.timber(P.WOOD), P.timber(P.WOOD_DARK)
    half, h = spec['w'] / 2, spec['d'] / 2 - 0.15
    prof = [(-half, 0.5), (-half + 1.5, -0.25), (half - 1.5, -0.25), (half, 0.5)]
    for (xa, za), (xb, zb) in zip(prof, prof[1:]):  # bottom, then the boards you stand on
        m.add([(xa, -h, za), (xb, -h, zb), (xb, h, zb), (xa, h, za)], [(0, 1, 2, 3)], dark['X'], smooth=False, hint=(0, 0, -1))
    n = 26
    for k in range(n):
        a = -half + 0.1 + (2 * half - 0.2) * k / n
        m.box((a + 0.01, -h + 0.06, 0.42), (a + (2 * half - 0.2) / n - 0.01, h - 0.06, 0.5), wood['Y'])
    for s in (-1, 1):
        m.add([(x, s * h, z) for x, z in prof] + [(half, s * h, 0.52), (-half, s * h, 0.52)], [(0, 1, 2, 3, 4, 5)], wood['X'], smooth=False, hint=(0, s, 0))
        m.box((-half + 0.9, min(s * (h - 0.1), s * (h + 0.04)), 0.44), (half - 0.9, max(s * (h - 0.1), s * (h + 0.04)), 0.78), dark['X'])
        for x in (-2.0, 0.0, 2.0):
            m.box((x - 0.05, s * (h - 0.06) - 0.05, 0.5), (x + 0.05, s * (h - 0.06) + 0.05, 2.0), dark['Z'])
    mat, r, ring = P.planked('#a58f5c', 0.2), h + 0.1, []
    for x in (-2.3, 2.3):
        ring.append([(x, -r * math.cos(math.pi * i / 8), 1.95 + 0.85 * math.sin(math.pi * i / 8)) for i in range(9)])
    for up in (1, -1):
        m.add(ring[0] + ring[1], [(i, i + 1, 10 + i, 9 + i) for i in range(8)], mat, smooth=True, hint=lambda c, up=up: Vector((0, c.y, c.z - 1.6)) * up)
    for s in (-1, 1):  # benches under the awning
        m.box((-1.8, min(s * (h - 0.6), s * (h - 0.15)), 0.82), (1.8, max(s * (h - 0.6), s * (h - 0.15)), 0.9), wood['X'])
        for x in (-1.6, 1.6):
            m.box((x - 0.05, min(s * (h - 0.55), s * (h - 0.2)), 0.5), (x + 0.05, max(s * (h - 0.55), s * (h - 0.2)), 0.82), dark['Z'])
    P.pole(m, (half - 1.0, 0.2, 1.15), (half + 2.4, 0.5, -0.45), 0.05, dark['X'], n=6)
    P.pole(m, (half - 1.0, 0.2, 1.15), (half - 2.0, 0.1, 1.6), 0.04, dark['X'], n=6)
    m.box((half - 0.95, 0.1, 0.5), (half - 0.75, 0.35, 1.02), dark['Z'])
    P.lantern(m, (-2.35, 0, 2.7), r=0.18, paper='#c2442f')


def _stage(m, spec):
    """A landing stage eleven metres out from the bank: planks across two beams on piles, a rail each side, the end open."""
    rnd, wood, dark = random.Random(spec['seed']), P.timber(P.WOOD), P.timber(P.WOOD_DARK)
    half, h = spec['w'] / 2, spec['d'] / 2
    n = 36
    for k in range(n):
        a, ln = -half + 2 * half * k / n, rnd.uniform(-0.05, 0.05)
        m.box((a + 0.012, -h - ln, -0.08), (a + 2 * half / n - 0.012, h + ln, rnd.uniform(-0.008, 0.006)), wood['Y'])
    for s in (-1, 1):
        m.box((-half, s * 1.15 - 0.1, -0.34), (half, s * 1.15 + 0.1, -0.08), dark['X'])
        for x in (-5.2, -2.5, 0.2, 2.9, 5.3):
            P.pole(m, (x, s * (h - 0.08), -4.2), (x, s * (h - 0.08), 1.08), 0.09, dark['Z'], n=7)
        for z in (0.55, 0.98):
            P.pole(m, (-5.3, s * (h - 0.08), z), (5.35, s * (h - 0.08), z), 0.045, wood['X'], n=6)
    for x in (-2.5, 0.2, 2.9, 5.3):
        m.box((x - 0.08, -h, -0.5), (x + 0.08, h, -0.34), dark['Y'])
    P.pole(m, (5.3, h + 0.2, -3.0), (5.3, h + 0.2, 0.7), 0.12, dark['Z'], n=8)  # a mooring post, its rope


def _slab(m, spec):
    """Two and a half metres of a low stone walk over water: two long slabs, with a kerb either side or none."""
    S, half, h = L.Stones(), spec['w'] / 2, spec['d'] / 2
    for s in (-1, 1):
        m.box((-half, min(s * 0.012, s * h), -0.28), (half, max(s * 0.012, s * h), 0), S.face if s > 0 else S.dressed)
        if spec.get('kerb'):
            m.box((-half + 0.02, min(s * (h - 0.2), s * (h + 0.04)), 0), (half - 0.02, max(s * (h - 0.2), s * (h + 0.04)), 0.22), S.dark)


def _slab_rest(m, spec):
    """Where the walk turns: a square slab on a pier."""
    S, h = L.Stones(), spec['w'] / 2
    m.box((-h, -h, -0.3), (h, h, 0.03), S.dressed)
    m.box((-0.75, -0.75, -0.6), (0.75, 0.75, -0.3), S.dark)
    m.taper((0, 0), -6, -0.6, (1.2, 1.2), (1.0, 1.0), S.base, skip=('bottom',))


def _rest(m, spec):
    """A rain shelter by the road: a thatched roof on four posts over a stone floor, a bench round three sides, open to the
    road, a lantern, a jar of water, and the straw hats whoever came last left for whoever comes next."""
    S, wood, dark, look = L.Stones(), P.timber(P.WOOD), P.timber(P.WOOD_DARK), kits.Look(0)
    X, Y, floor, top = 2.0, 1.45, 0.16, 2.55
    m.box((-X - 0.35, -Y - 0.35, -0.7), (X + 0.35, Y + 0.35, floor - 0.04), S.base)
    m.box((-X - 0.4, -Y - 0.4, floor - 0.04), (X + 0.4, Y + 0.4, floor), S.dressed)
    for x in (-X, X):
        for y in (-Y, Y):
            m.box((x - 0.17, y - 0.17, floor), (x + 0.17, y + 0.17, floor + 0.16), S.dark)
            m.box((x - 0.09, y - 0.09, floor + 0.16), (x + 0.09, y + 0.09, top), dark['Z'])
    for z in (top - 0.4,):  # ties under the plate
        for y in (-Y, Y):
            m.box((-X, y - 0.05, z), (X, y + 0.05, z + 0.12), dark['X'])
        for x in (-X, X):
            m.box((x - 0.05, -Y, z), (x + 0.05, Y, z + 0.12), dark['Y'])
    kits._roof(m, look, 2 * X + 0.2, 2 * Y + 0.2, top, 'hip', 0, thatch=True, eave_reach=0.75)
    # The bench and its back rail, behind and at both sides.
    seat, deep = floor + 0.45, 0.42
    m.box((-X, Y - deep, seat - 0.06), (X, Y + 0.02, seat), wood['X'])
    for s in (-1, 1):
        a, b = sorted((s * (X + 0.02), s * (X - deep)))
        m.box((a, -Y + 0.15, seat - 0.06), (b, Y - deep, seat), wood['Y'])
        m.box((s * X - 0.035, -Y, seat + 0.36), (s * X + 0.035, Y, seat + 0.43), dark['Y'])
        for y in (-0.75, 0.0, 0.75):
            m.box((s * X - 0.03, y - 0.03, seat), (s * X + 0.03, y + 0.03, seat + 0.36), dark['Z'])
            m.box((s * (X - deep / 2) - 0.05, y - 0.05, floor), (s * (X - deep / 2) + 0.05, y + 0.05, seat - 0.06), dark['Z'])
    m.box((-X, Y - 0.035, seat + 0.36), (X, Y + 0.035, seat + 0.43), dark['X'])
    for k in range(-3, 4):
        m.box((k * 0.5 - 0.03, Y - 0.03, seat), (k * 0.5 + 0.03, Y + 0.03, seat + 0.36), dark['Z'])
        if k % 3 == 0:
            m.box((k * 0.5 - 0.05, Y - 0.26, floor), (k * 0.5 + 0.05, Y - 0.16, seat - 0.06), dark['Z'])
    P.lantern(m, (0, -Y + 0.02, top - 0.62), r=0.17, paper='#c2442f')
    # Straw hats on the posts' pegs, and the jar with its dipper.
    straw = P.flat('#b59a5e')
    for x, y, z in ((-X + 0.14, Y - 0.2, 1.72), (X - 0.14, Y - 0.2, 1.72), (X - 0.14, Y - 0.2, 1.3)):
        s = -1 if x > 0 else 1
        rim = [(x, y + 0.25 * math.cos(math.tau * i / 12), z + 0.25 * math.sin(math.tau * i / 12)) for i in range(12)]
        m.add(rim + [(x + s * 0.13, y, z)], [(i, (i + 1) % 12, 12) for i in range(12)], straw, smooth=False, hint=(s, 0, 0))
    jar = P.flat('#6d5140')
    rings, at = [(0.15, 0.0), (0.25, 0.2), (0.26, 0.38), (0.18, 0.54), (0.2, 0.6)], (-X + 0.45, -Y - 0.05)
    for (r0, z0), (r1, z1) in zip(rings, rings[1:]):
        ring = [(at[0] + r * math.cos(math.tau * i / 12), at[1] + r * math.sin(math.tau * i / 12), floor + z) for r, z in ((r0, z0), (r1, z1)) for i in range(12)]
        m.add(ring, [(i, (i + 1) % 12, 12 + (i + 1) % 12, 12 + i) for i in range(12)], jar, smooth=True, hint=lambda c: Vector((c.x - at[0], c.y - at[1], 0.01)))
    m.box((at[0] - 0.22, at[1] - 0.03, floor + 0.6), (at[0] + 0.2, at[1] + 0.03, floor + 0.63), wood['X'])


kits.PROPS.update({'rest': _rest, 'palisade': _palisade, 'ferry': _ferry, 'stage': _stage, 'slab': _slab, 'slabRest': _slab_rest})
YARD = [
    ('roadShelter', 4.8, 3.7, {'prop': 'rest'}, [((-2.4, -1.85, -.7), (2.4, 1.85, .16)), ((-2.05, 1.0, .16), (2.05, 1.5, 1.05)), ((-2.05, -1.3, .16), (-1.58, 1.0, 1.05)), ((1.58, -1.3, .16), (2.05, 1.0, 1.05)),
                                                ((-2.1, -1.55, .16), (-1.9, -1.35, 2.5)), ((1.9, -1.55, .16), (2.1, -1.35, 2.5)), ((-2.9, -2.35, 2.5), (2.9, 2.35, 3.0)), ((-1.5, -1.1, 3.0), (1.5, 1.1, 3.6))]),
    ('palisade', 4.0, 0.4, {'prop': 'palisade'}, [((-2.0, -.2, -1), (2.0, .25, 2.5))]),
    ('ferryBoat', 9.0, 3.4, {'prop': 'ferry'}, [((-4.2, -1.6, -.2), (4.2, 1.6, .5)), ((-3.6, -1.65, .4), (3.6, -1.45, 1.0)), ((-3.6, 1.45, .4), (3.6, 1.65, 1.0))]),
    ('landingStage', 11.0, 3.0, {'prop': 'stage'}, [((-5.5, -1.5, -.35), (5.5, 1.5, 0)), ((-5.4, -1.5, 0), (5.4, -1.35, 1.05)), ((-5.4, 1.35, 0), (5.4, 1.5, 1.05))]),
    ('slabWalk', 2.5, 2.1, {'prop': 'slab'}, [((-1.25, -1.05, -.28), (1.25, 1.05, 0))]),
    ('slabWalkKerb', 2.5, 2.1, {'prop': 'slab', 'kerb': True}, [((-1.25, -1.05, -.28), (1.25, 1.05, 0))]),
    ('slabRest', 2.7, 2.7, {'prop': 'slabRest'}, [((-1.35, -1.35, -.3), (1.35, 1.35, .03))]),
]
C.YARD_COLS.update({row[0]: row[4] for row in YARD})
