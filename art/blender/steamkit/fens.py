"""The Ghostlight Fens' own: the white shrine that went down with its arches and its covered ways, the tree hung with other
people's lanterns, the pool of lights with its pale tree, the bride's shrine, a bridge of lanterns that is not all there, and
the halls on posts where the lamp makers live.
Unity puts them out by the region's plan (Regions/ghostlightFens.json); boardwalks and stilt houses come from mire.py and willow.py.

All ((spec, lod) to (model, sockets with 'cols')), front to -Y. What stands in the water has its heights from the water.
"""
import contextlib
import math
import random

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import landmarks as L
import gathering as G
import highland as H
import market
import memorial
import redland as R
from mire import _deck, _pads, DECK, POST
from soul import _begin as _start

WHITE, WHITE_WORN, WHITE_DARK = '#dfe3df', '#b9c2c0', '#8e9c9e'  # limewashed stone, and how the water has left it
SLATE = '#46565f'      # the shrine's roofs
GHOST = '#8ff0d2'      # the lights
BLOSSOM = ('#b09ad6', '#cbbbe8', '#e6dbf6')
BARK = '#3f3a3c'


def _begin(spec, lod):
    look, m, rnd = _start(spec, lod)
    look.tile = SLATE
    return look, m, rnd


def _solid(m, cols, lo, hi, mat, **more):
    m.box(lo, hi, mat, **more)
    cols.append((lo, hi))


def _white():
    return P.stone(0.9, 0.42, hexcol=WHITE)


def _worn():
    return P.flat(WHITE_WORN, name='fenWorn', bands=True)


def _stones():
    """The shrine's white stone, where landmarks.py wants a set."""
    return type('FenStones', (), {'face': _white(), 'dressed': P.flat(WHITE, name='fenWhite', bands=True), 'dark': _worn(), 'base': _worn()})


def _light(m, at, r, lod):
    """A ghostlight: a green flame with nothing under it."""
    x, y, z = at
    m.lathe([(0, z - r), (r * 0.8, z - r * 0.2), (r * 0.6, z + r * 0.7), (r * 0.2, z + r * 1.7), (0, z + r * 2.3)], G.lit(GHOST), n=7 if lod == 0 else 4, smooth=lod == 0, M=Matrix.Translation((x, y, 0)))


def _stone_lantern(m, at, tall, lod, lit=True):
    """A stone lantern, its foot in the water, and what burns in it."""
    x, y, z = at
    T, n, stone = Matrix.Translation((x, y, 0)), 8 if lod == 0 else 5, _worn()
    h, n = tall, 8 if lod < 2 else 4
    m.lathe([(0.36, z - 1.6), (0.36, z - 0.05), (0.44, z + 0.02), (0.44, z + 0.14), (0.24, z + 0.26), (0.15, z + 0.34), (0.14, z + h * 0.52), (0.24, z + h * 0.58), (0.42, z + h * 0.65), (0.42, z + h * 0.69), (0, z + h * 0.69)], stone, n=n, smooth=False, M=T)
    for k in range(4):  # the lamp's house: four little posts, and a pointed opening between each two
        a = math.pi * (k / 2 + 0.25)
        m.box((x + 0.29 * math.cos(a) - 0.06, y + 0.29 * math.sin(a) - 0.06, z + h * 0.69), (x + 0.29 * math.cos(a) + 0.06, y + 0.29 * math.sin(a) + 0.06, z + h * 0.87), stone)
    if lod == 0:
        m.box((x - 0.27, y - 0.27, z + h * 0.83), (x + 0.27, y + 0.27, z + h * 0.87), stone)
    top = memorial.stone_roof(m, (x, y, z + h * 0.87), 0.1, 0.74, h * 0.15, P.flat(SLATE, name='fenSlate', bands=True), n=6, turn=30, lift=0.2, thick=0.07, lod=lod)
    memorial.gourd(m, (x, y, top - 0.02), 0.36, stone, lod)
    if lit:
        _light(m, (x, y, z + tall * 0.745), 0.13, lod)


# -- the shrine, and what is left round it --------------------------------------------------------------------------

@contextlib.contextmanager
def _white_columns():
    """The highland's columns, cut from the fens' white stone."""
    was = H._hewn, H._dressed
    H._hewn, H._dressed = lambda: P.flat(WHITE, name='fenWhite', bands=True), _worn
    try:
        yield
    finally:
        H._hewn, H._dressed = was


def fen_shrine(spec, lod=0):
    """The Sunken Shrine: a white gate with three doors and three roofs, on a terrace the water comes over at the corners. There
    was a shrine behind it. The doors still open on the place."""
    look, m, rnd = _begin(spec, lod)
    S, cols, z = _stones(), [], 0.8
    _solid(m, cols, (-15.5, -5.2, -2.6), (15.5, 7.0, z), S.face, skip=('bottom',))
    m.box((-15.7, -5.4, z - 0.25), (15.7, 7.2, z + 0.02), S.dressed)
    L._stair(m, S, 0, -5.4, 7.0, z, lod, cols)
    half, deep = 11.5, 1.5
    doors = ((0.0, 2.5, 8.2), (-7.0, 1.6, 5.6), (7.0, 1.6, 5.6))  # middle, half the width, height of each way through
    edges = [-half, -8.6, -5.4, -2.5, 2.5, 5.4, 8.6, half]
    for a, b in ((0, 1), (2, 3), (4, 5), (6, 7)):  # the piers
        x0, x1 = edges[a], edges[b]
        h = 9.4 if a in (2, 4) else 6.6
        _solid(m, cols, (x0, -deep, z), (x1, deep, z + h), S.face, skip=('bottom',))
        m.box((x0 - 0.15, -deep - 0.15, z), (x1 + 0.15, deep + 0.15, z + 0.9), S.dressed)
    for x, w, h in doors:
        L._arch(m, S, w, z + h - w, z + (9.4 if x == 0 else 6.6), -deep, deep, lod, cx=x)
        cols.append(((x - w, -deep, z + h), (x + w, deep, z + (9.4 if x == 0 else 6.6))))
    for s in (-1, 1):  # the side roofs
        L._hip(m, look, (s * 7.6, 0), (4.3, deep + 0.1), z + 6.6, 1.1, 1.5, lod, lift=0.55, horn=1.1)
    m.box((-5.4, -deep, z + 9.4), (5.4, deep, z + 10.2), S.dressed)
    e = L._hip(m, look, (0, 0), (5.6, deep + 0.2), z + 10.2, 1.3, 1.1, lod, top=(4.0, 1.1), lift=0.6, horn=1.3)
    m.box((-4.0, -1.1, e - 0.7), (4.0, 1.1, e + 1.7), S.dressed)
    top = L._hip(m, look, (0, 0), (4.0, 1.1), e + 1.7, 1.3, 1.9, lod, lift=0.7, horn=1.4, ball=True)
    if lod < 2:
        for y, face in ((-deep - 0.04, 0), (deep + 0.04, 180)):
            P.panel(m, kit.decal('fenCarved', WHITE_WORN, P.carved(WHITE_WORN)), (0, y, z + 9.0), 3.4, 0.9, face=face, depth=0.1)
            for x in (-3.95, 3.95):
                P.panel(m, kit.decal('fenCarved', WHITE_WORN, P.carved(WHITE_WORN)), (x, y, z + 4.8), 1.5, 3.8, face=face, depth=0.07)
        for s in (-1, 1):  # covered ways that went with the shrine, as far as they go
            for k in range(3):
                with _white_columns():
                    H._column(m, cols, rnd, s * 13.6, -3.4 + 4.2 * k, z, (4.4, 4.4, 2.2)[k], 0.36, lod, whole=k < 2)
            m.box((s * 13.6 - 0.45, -3.9, z + 4.9), (s * 13.6 + 0.45, 1.4, z + 5.5), S.dressed)
            _light(m, (s * 10.0, -3.6, z + 1.6), 0.2, lod)
    return L._out(m, cols, top + 1)


def _in_white(made, spec, lod, **more):
    """A ruin of redland.py's making, in the shrine's stone."""
    was = R.SANDSTONE, R.WORN, R._worn, R._sand
    try:
        R.SANDSTONE, R.WORN, R._worn, R._sand = WHITE, WHITE_WORN, _worn, _white
        return made({**spec, **more}, lod)
    finally:
        R.SANDSTONE, R.WORN, R._worn, R._sand = was


def fen_arch(spec, lod=0):
    """One arch of the covered ways, or two with a pier gone, up to the knees in water."""
    return _in_white(R.red_arch, spec, lod)


def fen_ring(spec, lod=0):
    """Slim arches end to end round part of a circle, as a covered way ran about the court: some whole, some only feet."""
    _, m, rnd = _begin(spec, lod)
    cols, S, r, bays = [], _stones(), 11.0, 6
    post = [Vector((r * math.sin(a), 5.5 - r * math.cos(a), 0)) for a in (math.radians(-66 + 132 * k / bays) for k in range(bays + 1))]
    whole = (True, True, False, True, True, False)
    stands = [any(whole[j] for j in (k - 1, k) if 0 <= j < bays) for k in range(bays + 1)]
    for p, up in zip(post, stands):
        h = 4.2 if up else rnd.uniform(0.7, 2.2)
        _solid(m, cols, (p.x - 0.75, p.y - 0.75, -2.4), (p.x + 0.75, p.y + 0.75, 0.35), S.dark, skip=('bottom',))
        _solid(m, cols, (p.x - 0.42, p.y - 0.42, 0.35), (p.x + 0.42, p.y + 0.42, h), S.dressed, skip=('bottom',))
        if up:  # the pier goes on up between the arches
            m.box((-0.46, -0.38, h), (0.46, 0.38, 6.3), S.dressed, M=Matrix.Translation(p) @ Matrix.Rotation(math.atan2(p.x, 5.5 - p.y), 4, 'Z'))
    for k in range(bays):
        if not whole[k]:
            continue
        a, b = post[k], post[k + 1]
        d, n = b - a, 8 if lod == 0 else 5 if lod == 1 else 3
        along, w = d.normalized(), d.length / 2 - 0.28
        turn = Matrix.Translation((a + b) / 2) @ Matrix.Rotation(math.atan2(along.y, along.x), 4, 'Z')
        pts = [(w * math.cos(math.pi * j / n), 4.2 + min(w, 1.5) * math.sin(math.pi * j / n)) for j in range(n + 1)]
        for y, way in ((-0.36, -1), (0.36, 1)):
            v = [(x, y, z) for x, z in pts] + [(x * 1.2, y, 6.3) for x, _ in pts]
            m.add(v, [(j, j + 1, n + 2 + j, n + 1 + j) for j in range(n)], S.dressed, smooth=False, M=turn, hint=(-along.y * way, along.x * way, 0))
        v = [(x, y, z) for x, z in pts for y in (-0.36, 0.36)]
        m.add(v, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(n)], S.dark, smooth=False, M=turn, hint=(0, 0, -1))
        m.box((-w - 0.55, -0.5, 6.3), (w + 0.55, 0.5, 6.65), S.dark, M=turn)
    return L._out(m, cols, 7)


def fen_columns(spec, lod=0):
    """Columns standing in the water, most of them broken, and the lilies that have come to live among them."""
    _, m, rnd = _begin(spec, lod)
    cols = []
    with _white_columns():
        for k in range(5):
            for s in (-1, 1):
                if (k, s) == (3, 1):
                    continue
                whole = (k + (s > 0)) % 3 == 0
                H._column(m, cols, rnd, -6.4 + 3.2 * k, s * 2.0, -0.6, 5.6 if whole else rnd.uniform(1.2, 4.2), 0.42, lod, whole=whole)
    if lod < 2:
        _pads(m, rnd, [(rnd.uniform(-7, 7), rnd.choice((-1, 1)) * rnd.uniform(0, 3.4)) for _ in range(12)], lod)
    return L._out(m, cols, 6)


def drowned_pagoda(spec, lod=0):
    """A pagoda that has gone down to its first roof, straight, or leaning as the ground let go of one side."""
    look, m, _ = _begin(spec, lod)
    S, cols, z, half = _stones(), [], -2.2, (2.9, 2.5, 2.1, 1.7)
    for k, h in enumerate(half):
        tall = 2.9 - 0.2 * k
        m.box((-h, -h, z), (h, h, z + tall), S.dressed, skip=('bottom',))
        if lod < 2 and k:
            for face in (0, 90, 180, 270):
                c = kit.rot_z(face) @ Vector((0, -h - 0.02, z + tall * 0.5))
                P.panel(m, kit.decal('fenDark', '#39454a', P.lattice(wood='#39454a', paper='#22292c')), tuple(c), h * 0.8, 1.3, face=face, depth=0.07)
        cols.append(((-h, -h, z), (h, h, z + tall)))
        last = k == len(half) - 1
        z = L._hip(m, look, (0, 0), (h, h), z + tall, 1.25 - 0.1 * k, 2.2 if last else 0.9, lod, top=None if last else (half[k + 1], half[k + 1]), lift=0.5, horn=0.9, ball=last)
    if spec.get('lean'):
        turn = Matrix.Translation((0, 0, -0.9)) @ Matrix.Rotation(math.radians(spec['lean']), 4, 'Y') @ Matrix.Rotation(math.radians(5), 4, 'X')
        _tilt(m, turn)
        reach = math.sin(math.radians(spec['lean']))
        cols = [((a[0] + reach * a[2], a[1], a[2] - 0.9), (b[0] + reach * b[2], b[1], b[2] - 0.9)) for a, b in cols]
    return L._out(m, cols, z + 1)


def _tilt(m, turn):
    """Everything made so far, leaned over."""
    for v in m.bm.verts:
        v.co = turn @ v.co


# -- lights -------------------------------------------------------------------------------------------------------

def _bare(m, rnd, at, way, long_, r, lod, bark, depth, ends):
    """A bare bough: it goes up, thinks again, and forks. `ends` is told every tip."""
    knee = at + way * long_ * 0.55 + Vector((rnd.uniform(-0.1, 0.1), rnd.uniform(-0.1, 0.1), 0.04)) * long_
    tip = knee + (way + Vector((rnd.uniform(-0.5, 0.5), rnd.uniform(-0.5, 0.5), rnd.uniform(-0.15, 0.35)))).normalized() * long_ * 0.5
    m.tube([(tuple(at), r), (tuple(knee), r * 0.72), (tuple(tip), r * 0.42)], bark, n=max(3, (8, 5, 4)[lod] - (3 - depth)), smooth=lod == 0, side_ref=(0.3, 0.9, 0.2))
    if depth == 0:
        ends.append(tip)
        return
    for k in range(3 if depth > 1 else 2):
        a = rnd.uniform(0, 6.28)
        d = ((tip - knee).normalized() + Vector((math.cos(a), math.sin(a), rnd.uniform(-0.2, 0.6))) * 0.75).normalized()
        _bare(m, rnd, tip if k else knee, d, long_ * rnd.uniform(0.55, 0.72), r * 0.45, lod, bark, depth - 1, ends)


def lantern_tree(spec, lod=0):
    """The Lantern Tree: dead, black, as broad as a village, and hung with the lanterns of people who did not come back for them.
    Every one is lit. White stones stand round it, one for each name anybody knew."""
    _, m, rnd = _begin(spec, lod)
    cols, bark, ends = [((-2.4, -2.2, -1), (2.4, 2.2, 7))], P.flat(BARK, name='fenBark', bands=True), []
    n = 12 if lod == 0 else 7
    m.tube([((0, 0, -1.0), 3.6), ((0.1, 0, 0.9), 2.5), ((0.4, 0.1, 3.4), 1.9), ((0.1, 0.3, 6.0), 1.8), ((0.2, 0.1, 7.6), 1.3)], bark, n=n, smooth=lod == 0, cap_end=True, side_ref=(1, 0, 0))
    for k in range(11):
        a = 2 * math.pi * (k + rnd.uniform(-0.25, 0.25)) / 11
        c, s, r = math.cos(a), math.sin(a), rnd.uniform(5.5, 9.0)
        m.tube([((1.6 * c, 1.6 * s, 1.8), 0.8), ((0.45 * r * c, 0.45 * r * s, 0.75), 0.5), ((0.8 * r * c, 0.8 * r * s, 0.15), 0.3), ((r * c, r * s, -0.6), 0.12)], bark, n=6 if lod == 0 else 4, smooth=lod == 0, side_ref=(0, 0, 1))
    boughs = 8 if lod < 2 else 6
    for k in range(boughs):
        a = 2 * math.pi * (k + rnd.uniform(-0.2, 0.2)) / boughs
        way = Vector((math.cos(a), math.sin(a), rnd.uniform(0.3, 0.9))).normalized()
        _bare(m, rnd, Vector((0.2, 0.1, rnd.uniform(5.2, 7.2))), way, rnd.uniform(5.5, 7.5), 0.85, lod, bark, (3, 2, 1)[lod], ends)
    papers = (kits.LANTERN_CREAM, kits.LANTERN_RED, GHOST)
    for k, p in enumerate(ends[::max(1, len(ends) // (46 if lod == 0 else 22 if lod == 1 else 9))]):  # they hang at every height
        drop = rnd.uniform(0.5, min(3.6, max(0.6, p.z - 2.6)))
        q = (p.x, p.y, p.z - drop)
        if lod < 2:
            m.strut(tuple(p), q, 0.03, 0.03, bark)
            P.lantern(m, q, r=rnd.uniform(0.2, 0.34), paper=papers[k % 3])
        else:
            P.ball(m, q, 0.4, G.lit(papers[k % 3]), n=4, rings=3)
    stone = P.flat(WHITE, name='fenWhite', bands=True)
    for k in range(14 if lod < 2 else 7):
        a = 2 * math.pi * (k + 0.5) / (14 if lod < 2 else 7) - math.pi / 2
        x, y, h = 12.6 * math.cos(a), 12.6 * math.sin(a), rnd.uniform(1.8, 3.4)
        m.taper((x, y), -0.8, h, (0.95, 0.5), (0.75, 0.4), stone, M=None)
        cols.append(((x - 0.5, y - 0.3, -0.8), (x + 0.5, y + 0.3, h)))
    return L._out(m, cols, 17)


def _drowned_town(m, lod):
    """The town on the bottom of the Pool of Lights, its lamps still lit: as small as a town looks from far above. The pool's bed
    is 2.05 to 2.35 m under the water's skin (heights here are from the skin), so its streets lie at -1.2 on footings that go
    down into the bed, and no roof comes nearer the air than 0.35. It lies in the ring between the islet and the kerb."""
    rnd = random.Random(1307)
    street, wall, tile = P.flat('#5d7274', name='fenDrownedStreet', bands=True), P.flat('#6b625c', name='fenDrownedWall'), P.flat('#33525c', name='fenDrownedTile', bands=True)
    lamp, n, low = G.lit(G.GOLD), 24 if lod == 0 else 12 if lod == 1 else 8, -1.2
    m.lathe([(10.0, -2.6), (9.9, low), (4.1, low), (4.0, -2.6)], street, n=n, smooth=False)

    def house(r, a, w, d, wide, high, long=1.0):  # its front to the pool's middle or away from it, as the lane has it
        T = Matrix.Translation((r * math.cos(a), r * math.sin(a), low)) @ kit.rot_z(math.degrees(a) + 90 + rnd.uniform(-7, 7))
        m.box((-w / 2, -d / 2, 0), (w / 2, d / 2, wide), lamp if lod == 2 else wall, M=T, skip=('bottom',))
        if lod < 2:  # lit windows, front and back, and a lit door
            k = 3 if w > 1.0 else 2
            for i in range(k):
                x = (i - (k - 1) / 2) * w / k
                m.box((x - w * 0.11, -d / 2 - 0.015, wide * 0.3), (x + w * 0.11, d / 2 + 0.015, wide * 0.86), lamp, M=T, skip=('bottom', 'top'))
        e, u, h = w / 2 + 0.13, d / 2 + 0.17, wide + high
        rise = wide - 0.05
        v = [(-e, -u, rise), (e, -u, rise), (-e, -u * 0.45, wide + high * 0.42), (e, -u * 0.45, wide + high * 0.42), (-e * 0.96, 0, h), (e * 0.96, 0, h),
             (-e, u * 0.45, wide + high * 0.42), (e, u * 0.45, wide + high * 0.42), (-e, u, rise), (e, u, rise)]
        m.add(v, [(0, 1, 3, 2), (2, 3, 5, 4), (4, 5, 7, 6), (6, 7, 9, 8)], tile, smooth=False, hint=(0, 0, 1), M=T)
        if lod < 2:
            m.add(v, [(0, 2, 4, 6, 8), (1, 3, 5, 7, 9)], wall, smooth=False, hint=lambda c, T=T: T.to_3x3() @ Vector((1 if (T.inverted() @ Vector(c)).x > 0 else -1, 0, 0)), M=T)
            m.box((-e, -0.035, h - 0.02), (e, 0.035, h + 0.035), tile, M=T, skip=('bottom',))
            for x in (-e, 0, e) if lod == 0 else (0,):  # lamps along its ridge: this near the air their light comes through the water
                m.lathe([(0, h - 0.03), (0.06, h + 0.02), (0.05, h + 0.07), (0, h + 0.1)], lamp, n=4, smooth=False, M=T @ Matrix.Translation((x, 0, 0)))
    front = -math.pi / 2  # where one stands on the kerb and looks in: a square is left open there
    for ring, (r, many, gap) in enumerate(((5.0, 10, 0.34), (6.9, 14, 0.30), (9.1, 18, 0.32))):
        for k in range(many):
            a = front + 2 * math.pi * (k + 0.5) / many
            off = abs((a - front + math.pi) % (2 * math.pi) - math.pi)
            if ring > 0 and off < gap or ring == 2 and abs(off - math.pi) < 0.2 or ring == 0 and off > 2.9:
                continue
            house(r + rnd.uniform(-0.12, 0.12), a, rnd.uniform(0.85, 1.35), rnd.uniform(0.6, 0.85), rnd.uniform(0.3, 0.38), rnd.uniform(0.27, 0.36))
    x, y, z = 0.0, -5.1, low  # a small pagoda at the head of the square
    T = Matrix.Translation((x, y, 0))
    for k, (w, h) in enumerate(((0.42, 0.2), (0.32, 0.16), (0.23, 0.14))):
        m.lathe([(w, z), (w, z + h)], lamp, n=6, smooth=False, M=T)
        m.lathe([(w + 0.24, z + h - 0.03), (w + 0.08, z + h + 0.06), (w * 0.7, z + h + 0.1)], tile, n=6, smooth=False, M=T)
        z += h + 0.09
    m.lathe([(0.17, z - 0.01), (0.03, z + 0.07), (0, z + 0.09)], tile, n=6, smooth=False, M=T)
    m.lathe([(0, z + 0.05), (0.07, z + 0.09), (0, z + 0.16)], lamp, n=5, smooth=False, M=T)
    if lod == 2:
        return
    for k in range(34 if lod == 0 else 16):  # lamps along the lanes
        ring = k % 2
        a = 2 * math.pi * (k + 0.3) / (34 if lod == 0 else 16)
        r = (5.95, 8.0)[ring]
        x, y = r * math.cos(a), r * math.sin(a)
        m.box((x - 0.018, y - 0.018, low), (x + 0.018, y + 0.018, low + 0.3), wall, skip=('bottom',))
        m.lathe([(0, low + 0.27), (0.065, low + 0.33), (0.05, low + 0.42), (0, low + 0.46)], lamp, n=5, smooth=False, M=Matrix.Translation((x, y, 0)))
    robes = [P.flat(c, name=f'fenDrownedRobe{i}') for i, c in enumerate(('#b9c9c4', '#8f7f9e', '#7f9a94'))]
    skin = P.flat('#e9dcc6', name='fenDrownedFace')

    def person(x, y, turn, robe, up=False):  # a hand and a half high
        T = Matrix.Translation((x, y, low)) @ kit.rot_z(turn)
        m.lathe([(0.075, 0), (0.05, 0.16), (0.058, 0.21), (0.02, 0.245)], robe, n=6, smooth=False, M=T)
        lean = Matrix.Rotation(math.radians(-62 if up else 0), 4, 'X')  # a face tipped back to the air
        H = T @ Matrix.Translation((0, 0.01 if up else 0, 0.275))
        m.lathe([(0, -0.04), (0.035, -0.015), (0.035, 0.015), (0, 0.04)], skin, n=6, smooth=False, M=H)
        m.lathe([(0.04, 0.0), (0.03, 0.035), (0, 0.055)], P.flat(BARK, name='fenBark') if lod else P.flat('#2d2b30', name='fenDrownedHair'), n=6, smooth=False, M=H @ lean)
    for k, (x, y, turn) in enumerate(((-1.0, -7.4, 70), (-0.78, -7.62, 80), (1.25, -6.9, 200), (0.55, -6.1, 10), (-1.6, -8.3, 130), (1.9, -8.0, 250), (3.9, -4.6, 60), (-4.6, -3.9, 300), (-3.4, -6.9, 20))):
        person(x, y, turn, robes[k % 3])
    person(0.35, -8.75, 0, robes[0], up=True)  # and the one who has stopped, alone at the end of the square, looking up


def pool_of_lights(spec, lod=0):
    """The Pool of Lights: a round white kerb under the water's skin, an islet in the middle with one pale tree in flower, and
    lights that come up from the bottom, look about, and go down. On the bottom there is a town, lit."""
    _, m, rnd = _begin(spec, lod)
    cols, n, S = [], 24 if lod == 0 else 12 if lod == 1 else 8, _stones()
    m.lathe([(11.6, -2.6), (11.4, 0.25), (10.5, 0.25), (10.4, -2.6)], S.dressed, n=n, smooth=False)
    for k in range(12):  # the kerb is walked on
        a = math.pi * k / 6
        x, y = 10.95 * math.cos(a), 10.95 * math.sin(a)
        cols.append(((x - 2.0 * abs(math.sin(a)) - 0.5, y - 2.0 * abs(math.cos(a)) - 0.5, -2.6), (x + 2.0 * abs(math.sin(a)) + 0.5, y + 2.0 * abs(math.cos(a)) + 0.5, 0.25)))
    m.lathe([(3.6, -2.6), (3.4, 0.4), (3.0, 0.4), (2.9, 0.7), (0, 0.95)], S.dressed, n=n, smooth=False)
    cols.append(((-2.7, -2.7, -2.6), (2.7, 2.7, 0.6)))
    m.lathe([(2.7, 0.72), (1.6, 1.0), (0, 1.1)], P.flat('#6f8f6a', name='fenMoss'), n=n, smooth=False)
    bark, ends = P.flat('#6b5f66', name='fenPaleBark', bands=True), []
    m.tube([((0, 0, 0.6), 0.7), ((0.25, 0.1, 2.0), 0.45), ((0.0, 0.2, 3.3), 0.38)], bark, n=8 if lod == 0 else 5, smooth=lod == 0, side_ref=(1, 0, 0))
    cols.append(((-0.5, -0.5, 0.6), (0.5, 0.5, 3.2)))
    for k in range(6):
        a = math.pi * k / 3 + rnd.uniform(-0.2, 0.2)
        _bare(m, rnd, Vector((0, 0.2, 3.1)), Vector((math.cos(a), math.sin(a), 0.6)).normalized(), 2.4, 0.26, max(lod, 1), bark, 1 if lod < 2 else 0, ends)
    flower = [P.flat(c, name=f'fenBlossom{i}') for i, c in enumerate(BLOSSOM)]
    for k, p in enumerate(ends):
        memorial.ragged(m, rnd, tuple(p), rnd.uniform(1.0, 1.45), flower, lod, 0.55, count=26)
    memorial.ragged(m, rnd, (0, 0.2, 5.7), 2.1, flower, lod, 0.55, count=34)
    for k in range((15, 9, 5)[lod]):
        a, r = k * 2.399, 4.4 + 5.2 * ((k * 0.618) % 1)
        _light(m, (r * math.cos(a), r * math.sin(a), rnd.uniform(0.3, 3.0)), rnd.uniform(0.1, 0.24), lod)
    if lod < 2:
        _pads(m, rnd, [(r * math.cos(a), r * math.sin(a)) for a, r in ((rnd.uniform(0, 6.28), rnd.uniform(5, 9.6)) for _ in range(12)) if math.sin(a) > -0.8], lod)  # none over the square
        for a in (45, 135, 225, 315):
            _stone_lantern(m, (10.95 * math.cos(math.radians(a)), 10.95 * math.sin(math.radians(a)), 0.25), 1.9, lod)
    _drowned_town(m, lod)
    return L._out(m, cols, 7)


def fen_lantern(spec, lod=0):
    """A stone lantern standing in the water by itself, lit, with nobody whose work that is."""
    _, m, rnd = _begin(spec, lod)
    _stone_lantern(m, (0, 0, 0.2), 2.6, lod)
    if lod < 2:
        _light(m, (1.0, 0.5, 1.7), 0.16, lod)
        _pads(m, rnd, [(-0.8, 0.7), (0.7, -0.9), (-0.9, -0.6)], lod)
    return L._out(m, [((-0.36, -0.36, -1.4), (0.36, 0.36, 2.8))], 3)


def lantern_bridge(spec, lod=0):
    """The Bridge of Lanterns: the two ends of a white bridge. Over the middle, where there is nothing to walk on, the lanterns
    hang in their two rows just as they did."""
    _, m, rnd = _begin(spec, lod)
    S, cols, w, half = _stones(), [], 1.9, 15.0

    def deck(x):
        return 0.5 + 3.4 * math.cos(math.pi / 2 * x / half)
    steps = 7 if lod < 2 else 4
    for s in (-1, 1):
        far = 5.6 if s < 0 else 7.4  # how near the middle each end still comes
        xs = [s * (half - (half - far) * k / steps) for k in range(steps + 1)]
        for a, b in zip(xs, xs[1:]):
            za, zb, x0, x1 = deck(a), deck(b), min(a, b), max(a, b)
            z0, z1 = (za, zb) if a < b else (zb, za)
            v = [(x, y, z) for x, t in ((x0, z0), (x1, z1)) for y in (-w, w) for z in (t - 0.55, t)]
            for f, mat, hint in (((1, 3, 7, 5), S.dark, (0, 0, 1)), ((0, 2, 6, 4), S.dark, (0, 0, -1)), ((0, 1, 5, 4), S.face, (0, -1, 0)), ((2, 3, 7, 6), S.face, (0, 1, 0)), ((4, 5, 7, 6), S.dark, (1, 0, 0)), ((0, 1, 3, 2), S.dark, (-1, 0, 0))):
                m.add([v[i] for i in f], [(0, 1, 2, 3)], mat, smooth=False, hint=hint)
            cols.append(((x0, -w, min(z0, z1) - 0.55), (x1, w, (z0 + z1) / 2)))
        for x in (s * (half - 0.6), s * (far + 1.2)):
            _solid(m, cols, (x - 0.7, -w - 0.1, -2.6), (x + 0.7, w + 0.1, deck(x) - 0.5), S.face, skip=('bottom',))
        if lod < 2:
            for y in (-w + 0.15, w - 0.15):
                for a, b in zip(xs[:-1], xs[1:-1]):
                    m.strut((a, y, deck(a) + 0.85), (b, y, deck(b) + 0.85), 0.16, 0.2, S.dressed)
                for a in xs[:-1]:
                    m.box((a - 0.14, y - 0.14, deck(a)), (a + 0.14, y + 0.14, deck(a) + 1.1), S.dressed)
    for k in range(11):
        x = -12.5 + 2.5 * k
        for y in (-w + 0.15, w - 0.15):
            z = deck(x) + 1.9 + 0.12 * math.sin(k * 1.7)
            if lod < 2:
                P.lantern(m, (x, y, z), r=0.25, paper=kits.LANTERN_CREAM if abs(x) > 6 else GHOST)
            elif k % 2 == 0:
                P.ball(m, (x, y, z), 0.35, G.lit(GHOST), n=4, rings=3)
    return L._out(m, cols, 7)


def bride_shrine(spec, lod=0):
    """The bride's shrine: a red hall gone down on one knee, its doors open and its veils still hung; a sedan chair on the step
    with the curtain drawn. A hundred small lights, all facing it."""
    look, m, rnd = _begin(spec, lod)
    S, cols, z, red = _stones(), [], 0.45, P.timber('#8f2f2b')
    look.frame = red
    _solid(m, cols, (-8.5, -7.5, -2.4), (8.5, 7.0, z), S.face, skip=('bottom',))
    for x in (-5.0, -1.8, 1.8, 5.0):
        for y in (-1.0, 4.6):
            m.lathe([(0.24, z), (0.2, z + 3.9)], red['Z'], n=8 if lod == 0 else 5, smooth=lod == 0, M=Matrix.Translation((x, y, 0)))
            cols.append(((x - 0.25, y - 0.25, z), (x + 0.25, y + 0.25, z + 3.9)))
    _solid(m, cols, (-5.0, 4.5, z), (5.0, 4.75, z + 3.9), look.wall, skip=('bottom',))
    for s in (-1, 1):
        _solid(m, cols, (s * 5.0 - 0.12, 1.4, z), (s * 5.0 + 0.12, 4.6, z + 3.9), look.wall, skip=('bottom',))
    m.box((-5.3, -1.3, z + 3.7), (5.3, 4.9, z + 4.0), red['X'])
    top = L._hip(m, look, (0, 1.8), (5.3, 3.1), z + 4.0, 1.6, 2.6, lod, lift=0.7, horn=1.5)
    veil = [market.cloth('#a3342f'), market.cloth('#c8b7b4')]
    for k in range(6 if lod < 2 else 3):  # veils, the long way down
        x, n = -4.2 + 8.4 * k / (5 if lod < 2 else 2), 4 if lod == 0 else 2
        market._sheet(m, [veil[k % 2]], lambda u, v, q=x, j=k: Vector((q + 1.25 * u, -1.15 - 0.45 * v * math.sin(3 * u + j) - 0.5 * v * v, z + 3.75 - (2.6 + 0.6 * math.sin(j * 2.1)) * v)), n, n, up=Vector((0, -1, 0)))
    if lod < 2:
        # her chair
        for s in (-1, 1):
            m.strut((s * 0.85, -6.9, z + 0.75), (s * 0.85, -2.5, z + 0.75), 0.11, 0.11, red['Y'])
            cols.append(((s * 0.85 - 0.1, -6.9, z), (s * 0.85 + 0.1, -2.5, z + 0.85)))
        _solid(m, cols, (-0.85, -5.6, z + 0.1), (0.85, -3.9, z + 2.1), P.flat('#a3342f', name='fenChair', bands=True))
        m.taper((0, -4.75), z + 2.1, z + 2.9, (2.1, 2.1), (0.3, 0.3), P.flat('#6f2523', name='fenChairRoof'))
        P.ball(m, (0, -4.75, z + 3.05), 0.16, P.flat('#c9a24b', name='fenGilt'), n=7, rings=4)
        P.panel(m, kit.decal('fenVeil', '#c8b7b4', P.lattice(wood='#8f2f2b', paper='#c8b7b4')), (0, -5.62, z + 1.15), 1.1, 1.5, face=0, depth=0.05)
        m.box((-1.4, 2.6, z), (1.4, 3.8, z + 1.0), red['X'])  # an altar for two
        cols.append(((-1.4, 2.6, z), (1.4, 3.8, z + 1.0)))
        for s in (-1, 1):
            _light(m, (s * 0.8, 3.2, z + 1.25), 0.15, lod)
            P.lantern(m, (s * 3.4, -2.0, z + 3.0), r=0.36, paper=kits.LANTERN_RED)
            _stone_lantern(m, (s * 7.2, -6.3, z), 2.1, lod)
        for k in range(26 if lod == 0 else 12):
            a, r = math.radians(200 + 140 * ((k * 0.618) % 1)), rnd.uniform(7.0, 10.5)
            _light(m, (r * math.cos(a), r * math.sin(a) * 0.85, rnd.uniform(0.15, 0.9)), rnd.uniform(0.07, 0.13), max(1, lod))
    _tilt(m, Matrix.Rotation(math.radians(3.5), 4, 'Y'))
    return L._out(m, cols, top)


# -- the living ----------------------------------------------------------------------------------------------------------

def lamp_hall(spec, lod=0):
    """The lamp makers' hall of Lampwick: two floors on posts, a gallery round the upper one, and the day's work hung to dry under
    the eaves. They sell to travellers, at a price that depends on where one is going."""
    look, m, _ = _begin(spec, lod)
    S, cols, z = L.Stones(), [], 1.6
    _deck(m, cols, (-11, -8), (11, 8), z, lod, rail='FBLR', gaps=[('F', -2.2, 2.2), ('B', -2.2, 2.2), ('L', -1.8, 1.8), ('R', -1.8, 1.8)])
    hx, hy, ux, uy = 7.4, 4.6, 5.6, 3.2
    L._storey(m, look, S, (0, 0), (hx, hy), 5, 3, z, 3.3, lod, door='F')
    cols.append(((-hx, -hy, z), (hx, hy, z + 3.3)))
    e = L._hip(m, look, (0, 0), (hx, hy), z + 3.3, 1.7, 1.5, lod, top=(ux, uy), lift=0.55, horn=1.2)
    m.box((-ux, -uy, e - 1.0), (ux, uy, e + 0.1), look.frame['X'], skip=('bottom',))
    if lod < 2:
        L._storey(m, look, S, (0, 0), (ux, uy), 5, 3, e, 2.7, lod, r=0.15)
        L._balcony(m, look, (0, 0), (ux, uy), e + 0.06, lod, out=0.7)
    else:
        m.box((-ux, -uy, e), (ux, uy, e + 2.7), look.wall, skip=('bottom',))
    top = L._hip(m, look, (0, 0), (ux, uy), e + 2.7, 1.6, 2.4, lod, lift=0.7, horn=1.4)
    if lod < 2:
        P.panel(m, look.sign, (0, -hy - 0.12, z + 2.9), 2.8, 0.8, face=0, depth=0.12)
        papers = (kits.LANTERN_CREAM, kits.LANTERN_RED, kits.LANTERN_CREAM, GHOST)
        for k in range(12):  # what they have made today
            x = -8.3 + 16.6 * k / 11
            P.lantern(m, (x, -hy - 1.35, z + 2.55 + 0.25 * (k % 2)), r=0.26, paper=papers[k % 4])
        for x in (-9.6, 9.6):
            P.basket(m, (x, 5.6, z), r=0.45, h=0.5)
            P.jar(m, (x, -6.2, z), 0.9)
    return L._out(m, cols, top)


def seaward_gate(spec, lod=0):
    """The seaward gate: a white tower on the last island, with an arch one could sail a small boat through, a lamp room over it,
    and a door on the side away from the sea."""
    look, m, _ = _begin(spec, lod)
    S, cols, z, half, deep = _stones(), [], 1.2, 4.2, 3.6
    L._terrace(m, S, 12.6, 11.6, z, cols, lod, z0=-2.0)
    L._stair(m, S, 0, -5.8, 4.6, z, lod, cols)
    L._stair(m, S, 0, 5.8, 4.6, z, lod, cols, face=180)  # and down again on the side of the sea: the bride's way goes through
    for s in (-1, 1):
        _solid(m, cols, (min(s * 1.9, s * half), -deep, z), (max(s * 1.9, s * half), deep, z + 6.0), S.face, skip=('bottom',))
        m.box((min(s * 1.9, s * (half + 0.15)), -deep - 0.15, z), (max(s * 1.9, s * (half + 0.15)), deep + 0.15, z + 0.8), S.dressed)
    L._arch(m, S, 1.9, z + 2.9, z + 6.0, -deep, deep, lod)
    cols.append(((-1.9, -deep, z + 4.8), (1.9, deep, z + 6.0)))
    m.box((-half - 0.3, -deep - 0.3, z + 6.0), (half + 0.3, deep + 0.3, z + 6.4), S.dressed)
    e = L._hip(m, look, (0, 0), (half, deep), z + 6.4, 1.5, 1.3, lod, top=(2.7, 2.4), lift=0.65, horn=1.3)
    if lod < 2:
        L._storey(m, look, S, (0, 0), (2.7, 2.4), 3, 3, e, 2.6, lod, r=0.14)
        P.panel(m, kit.decal('fenCarved', WHITE_WORN, P.carved(WHITE_WORN)), (0, -deep - 0.03, z + 5.4), 2.6, 0.75, face=0, depth=0.08)
        for s in (-1, 1):
            P.lantern(m, (s * 3.0, -deep - 1.0, z + 5.2), r=0.38, paper=kits.LANTERN_CREAM)
    else:
        m.box((-2.7, -2.4, e), (2.7, 2.4, e + 2.6), look.wall)
    top = L._hip(m, look, (0, 0), (2.7, 2.4), e + 2.6, 1.4, 2.5, lod, lift=0.7, horn=1.3, ball=True)
    return L._out(m, cols, top)


def causeway(spec, lod=0):
    """Four metres of the bride's causeway, laid as the boardwalks are (Editor/LandMarsh.cs): white slabs on white piers, a low
    kerb, and on some a stone lantern."""
    _, m, rnd = _begin(spec, lod)
    S, cols, w, half = _stones(), [], 1.3, 2.0
    for k in range(3 if lod == 0 else 1):
        n = 3 if lod == 0 else 1
        y0, y1 = -half - 0.05 + (2 * half + 0.1) * k / n, -half - 0.05 + (2 * half + 0.1) * (k + 1) / n
        sink = rnd.uniform(0, 0.02) if lod == 0 else 0
        m.box((-w, y0 + 0.015, -0.34), (w, y1 - 0.015, -sink), S.dressed)
    cols.append(((-w, -half - 0.12, -0.34), (w, half + 0.12, 0)))
    m.taper((0, 0), -4.2, -0.34, (2.3, 1.1), (2.0, 0.8), S.dark)
    if spec.get('rail'):
        for s in (-1, 1):
            m.box((s * (w - 0.12) - 0.11, -half - 0.02, 0), (s * (w - 0.12) + 0.11, half + 0.02, 0.26), S.dark)
            cols.append(((s * (w - 0.12) - 0.11, -half - 0.02, 0), (s * (w - 0.12) + 0.11, half + 0.02, 0.26)))
    if spec.get('lamp') and lod < 2:
        _stone_lantern(m, (w + 0.25, 0, 0), 1.8, lod)
    return L._out(m, cols, 2.0)


BUILDINGS = [
    ('fenShrine', 32.0, 16.0, {'land': 'fenShrine'}),
    ('fenArch', 11.0, 5.0, {'land': 'fenArch'}),
    ('fenArches', 18.0, 5.0, {'land': 'fenArch', 'two': True}),
    ('fenRing', 23.0, 11.0, {'land': 'fenRing'}),
    ('fenColumns', 15.0, 7.0, {'land': 'fenColumns'}),
    ('drownedPagoda', 9.0, 9.0, {'land': 'drownedPagoda'}),
    ('drownedPagodaLeaning', 11.0, 10.0, {'land': 'drownedPagoda', 'lean': 13}),
    ('lanternTree', 30.0, 30.0, {'land': 'lanternTree'}),
    ('poolOfLights', 24.0, 24.0, {'land': 'poolOfLights'}),
    ('fenLantern', 3.0, 3.0, {'land': 'fenLantern'}),
    ('lanternBridge', 31.0, 5.0, {'land': 'lanternBridge'}),
    ('brideShrine', 18.0, 17.0, {'land': 'brideShrine'}),
    ('lampHall', 22.0, 16.0, {'land': 'lampHall'}),
    ('seawardGate', 13.0, 15.0, {'land': 'seawardGate'}),
    ('causeway', 2.8, 4.1, {'land': 'causeway', 'rail': True}),
    ('causewayLamp', 2.8, 4.1, {'land': 'causeway', 'rail': True, 'lamp': True}),
    ('causewayOpen', 2.8, 4.1, {'land': 'causeway'}),
]
L.RECIPES.update({'fenShrine': fen_shrine, 'fenArch': fen_arch, 'fenRing': fen_ring, 'fenColumns': fen_columns, 'drownedPagoda': drowned_pagoda, 'lanternTree': lantern_tree, 'poolOfLights': pool_of_lights,
                  'fenLantern': fen_lantern, 'lanternBridge': lantern_bridge, 'brideShrine': bride_shrine, 'lampHall': lamp_hall, 'seawardGate': seaward_gate, 'causeway': causeway})
