"""Blackwind Marsh's own: what stands on posts in the black water. Reedmoor's great pavilion and its fish market, the Blood
Moon's halls out among the mangroves, the fish pens, and the marsh's old stones: the Drowned Shrine, the Oath Willow, the
Stele of the Nine Serpents, the shrine in the reeds and the one that sank there.
Unity puts them out by the region's plan (Regions/blackwindMarsh.json). The Ghostlight Fens use the posts and the trees.

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the water.
"""
import math

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import landmarks as L
import gathering as G
import market
import memorial
import redland as R
from soul import _begin as _start

TILE, LACQUER, GILT = '#363b40', '#8e2f27', '#b98d3c'  # near-black tiles, red posts that the damp has dulled
DECK, POST = '#74614c', '#3d3730'
STONE, MOSS, SLIME = '#6f776f', '#5d6b45', '#39463a'
LEAF, LEAF_LIT, LEAF_PALE, HANG, BARK = '#4a6637', '#648141', '#7f9a4f', '#7f8f5c', '#5a4d42'
BLOOD = '#8c2420'
LOW = -3.6  # how far down a post goes: the marsh is never deeper where anything stands


def _begin(spec, lod):
    look, m, rnd = _start(spec, lod)
    look.frame, look.tile = P.timber(LACQUER), TILE
    return look, m, rnd


def _old_stone():
    return P.flat(STONE, name='mireStone', bands=True)


def _moss():
    return P.flat(MOSS, name='mireMoss')


def _deck(m, cols, lo, hi, z, lod, rail='', gaps=(), every=3.4):
    """A floor of planks on posts. `rail`: the sides with one ('F', 'B', 'L', 'R'); `gaps`: (side, from, to) left open."""
    (x0, y0), (x1, y1) = lo, hi
    wood, post = P.timber(DECK), P.timber(POST)
    m.box((x0, y0, z - 0.2), (x1, y1, z), P.planked(DECK, 0.32))
    cols.append(((x0, y0, z - 0.2), (x1, y1, z)))
    nx, ny = max(1, round((x1 - x0 - 0.6) / every)), max(1, round((y1 - y0 - 0.6) / every))
    for i in range(nx + 1):
        for j in range(ny + 1):
            if lod == 2 and (i not in (0, nx) or j not in (0, ny)) or lod == 1 and 0 < i < nx and 0 < j < ny:
                continue
            x, y = x0 + 0.3 + (x1 - x0 - 0.6) * i / nx, y0 + 0.3 + (y1 - y0 - 0.6) * j / ny
            m.lathe([(0.2, LOW), (0.17, z - 0.18)], post['Z'], n=7 if lod == 0 else 4, smooth=lod == 0, M=Matrix.Translation((x, y, 0)))
    if lod == 2:
        return
    for j in range(ny + 1):  # the beams the planks lie on
        y = y0 + 0.3 + (y1 - y0 - 0.6) * j / ny
        m.box((x0 + 0.1, y - 0.11, z - 0.44), (x1 - 0.1, y + 0.11, z - 0.2), wood['X'])
    for side, a, b in (('F', (x0, y0), (x1, y0)), ('B', (x0, y1), (x1, y1)), ('L', (x0, y0), (x0, y1)), ('R', (x1, y0), (x1, y1))):
        if side not in rail:
            continue
        along = 0 if side in 'FB' else 1
        cuts = sorted((g[1], g[2]) for g in gaps if g[0] == side)
        at = a[along]
        for g0, g1 in cuts + [(b[along], b[along])]:
            if g0 - at > 0.6:
                p, q = list(a), list(b)
                p[along], q[along] = at, g0
                if lod == 0:
                    P.railing(m, tuple(p), tuple(q), z, look_rail(), height=0.85, posts=max(2, round((g0 - at) / 2.2) + 1))
                cols.append(((min(p[0], q[0]) - 0.05, min(p[1], q[1]) - 0.05, z), (max(p[0], q[0]) + 0.05, max(p[1], q[1]) + 0.05, z + 0.9)))
            at = g1


def look_rail():
    return P.timber(LACQUER)


def _hanging(m, rnd, at, long_, mat, lod, wide=0.5):
    """A beard of moss from a branch."""
    x, y, z = at
    for k in range(3 if lod == 0 else 2):
        a = math.pi * (k + rnd.uniform(-0.1, 0.1)) / (3 if lod == 0 else 2)
        d = Vector((math.cos(a), math.sin(a), 0)) * wide * 0.5
        s = long_ * rnd.uniform(0.7, 1.0)
        v = [tuple(Vector((x, y, z)) - d), tuple(Vector((x, y, z)) + d), tuple(Vector((x, y, z - s * 0.6)) + d * 0.75), (x + d.y * 0.3, y - d.x * 0.3, z - s), tuple(Vector((x, y, z - s * 0.6)) - d * 0.75)]
        n = (-d.y, d.x, 0)
        m.add(v, [(0, 1, 2, 3, 4)], mat, smooth=False, hint=n)
        m.add(v, [(0, 1, 2, 3, 4)], mat, smooth=False, hint=tuple(-c for c in n))


def _crown(m, rnd, at, r, lod, mats, flat=0.5):
    """Leaves as the painting has them: ragged clumps, dark under and lighter on top."""
    memorial.ragged(m, rnd, at, r * 1.06, mats, lod, flat, count=24)


def _banner(m, x, y, z, long_, face, lod, w=0.8):
    if lod < 2:
        L._cloth(m, x, y, z, w, long_, face, cloth=BLOOD)


def boardwalk(spec, lod=0):
    """Four metres of boardwalk, laid end to end along any line (Editor/LandMarsh.cs): its boards at height 0, its posts down into the
    water. `rail`: the colour of its rail, or none where another walk comes in; `lamp`: one post carries a lantern."""
    look, m, rnd = _begin(spec, lod)
    cols, w, half, wood, post = [], 1.3, 2.0, P.timber(DECK), P.timber(POST)
    if lod == 0:
        n = 13
        for i in range(n):
            y = -half - 0.06 + (2 * half + 0.12) * (i + 0.5) / n
            m.box((-w - rnd.uniform(0, 0.07), y - 0.15, -0.07 + rnd.uniform(-0.012, 0.0)), (w + rnd.uniform(0, 0.07), y + 0.145, rnd.uniform(-0.012, 0.0)), wood['X'], M=kit.rot_z(rnd.uniform(-0.7, 0.7)))
    else:
        m.box((-w, -half - 0.06, -0.07), (w, half + 0.06, 0), P.planked(DECK, 0.3))
    cols.append(((-w, -half - 0.12, -0.3), (w, half + 0.12, 0)))
    for s in (-1, 1):
        m.box((s * 0.95 - 0.08, -half - 0.02, -0.26), (s * 0.95 + 0.08, half + 0.02, -0.07), wood['Y'])
        tall = 1.0 if spec.get('rail') else 0.16
        m.lathe([(0.13, -4.6), (0.11, tall)], post['Z'], n=7 if lod == 0 else 4, smooth=lod == 0, M=Matrix.Translation((s * (w + 0.02), 0, 0)) @ Matrix.Rotation(s * 0.03, 4, 'Y'))
        if not spec.get('rail'):
            continue
        red = P.timber(spec['rail'])
        for z, t in ((0.92, 0.055), (0.5, 0.035)):
            m.box((s * (w + 0.02) - t, -half - 0.05, z - t), (s * (w + 0.02) + t, half + 0.05, z + t), red['Y'])
        if lod == 0:
            for y in (-1.35, -0.7, 0.7, 1.35):
                m.box((s * (w + 0.02) - 0.03, y - 0.03, 0.0), (s * (w + 0.02) + 0.03, y + 0.03, 0.9), red['Z'], skip=('bottom', 'top'))
        cols.append(((s * (w + 0.02) - 0.07, -half - 0.05, 0), (s * (w + 0.02) + 0.07, half + 0.05, 1.0)))
    if lod < 2:
        m.box((-w - 0.15, -0.09, -0.42), (w + 0.15, 0.09, -0.26), wood['X'])
        m.strut((-w, 0.11, -1.9), (w, 0.11, -0.4), 0.09, 0.07, wood['X'])
        if spec.get('lamp'):
            m.lathe([(0.07, 0.9), (0.055, 2.75)], post['Z'], n=6, smooth=False, M=Matrix.Translation((w + 0.02, 0, 0)))
            m.strut((w + 0.02, 0, 2.6), (w - 0.5, 0, 2.6), 0.06, 0.06, wood['X'])
            P.lantern(m, (w - 0.45, 0, 2.58), r=0.2, paper=kits.LANTERN_RED if spec['rail'] == LACQUER else kits.LANTERN_CREAM)
    return L._out(m, cols, 3.0 if spec.get('lamp') else 1.2)


# -- Reedmoor -------------------------------------------------------------------------------------------------

def reedmoor_pavilion(spec, lod=0):
    """Reedmoor's pavilion: the one tall thing in the marsh. An open hall the whole landing meets in, a closed floor over
    it, a lamp room at the top that the boats steer by; a broad deck round all of it."""
    look, m, rnd = _begin(spec, lod)
    S, cols, z = L.Stones(), [], 1.6
    _deck(m, cols, (-13, -12), (13, 12), z, lod, rail='FBLR', gaps=[('F', -2.4, 2.4), ('B', -2.4, 2.4), ('L', -2.4, 2.4), ('R', -2.4, 2.4)])
    h = (7.2, 5.0, 2.6)
    f = z + 0.3
    m.box((-h[0] - 0.8, -h[0] - 0.8, z), (h[0] + 0.8, h[0] + 0.8, f), P.planked(DECK, 0.3))
    cols.append(((-h[0] - 0.8, -h[0] - 0.8, z), (h[0] + 0.8, h[0] + 0.8, f)))
    if lod < 2:
        xs, ys = L._storey(m, look, S, (0, 0), (h[0], h[0]), 5, 5, f, 3.9, lod, r=0.24, solid=False)
        L._eaves(m, look, xs, ys, f + 3.8, lod, reach=0.9)
    else:
        for x in (-h[0], h[0]):
            for y in (-h[0], h[0]):
                m.box((x - 0.3, y - 0.3, f), (x + 0.3, y + 0.3, f + 3.9), look.frame['Z'])
        xs = ys = [-h[0] + 2 * h[0] * k / 5 for k in range(6)]
    for x in xs:
        for y in ys:
            if x in (xs[0], xs[-1]) or y in (ys[0], ys[-1]):
                cols.append(((x - 0.25, y - 0.25, f), (x + 0.25, y + 0.25, f + 3.9)))
    # the stair's core in the middle, with the notice wall on it
    m.box((-1.9, -1.9, f), (1.9, 1.9, f + 3.9), look.wall, skip=('bottom',))
    cols.append(((-1.9, -1.9, f), (1.9, 1.9, f + 3.9)))
    if lod < 2:
        P.panel(m, look.door, (0, -1.9, f + 1.25), 1.7, 2.5, face=0, depth=0.08)
        P.panel(m, look.sign, (0, -h[0] - 0.12, f + 3.35), 3.2, 0.9, face=0, depth=0.14)
        for s in (-1, 1):
            for yy in (-4.6, 4.6):  # benches, and what is always being weighed on them
                m.box((s * 4.6 - 1.5, yy - 0.35, f + 0.36), (s * 4.6 + 1.5, yy + 0.35, f + 0.46), look.wood['X'])
                cols.append(((s * 4.6 - 1.5, yy - 0.35, f), (s * 4.6 + 1.5, yy + 0.35, f + 0.46)))
                for q in (-1.2, 1.2):
                    m.box((s * 4.6 + q - 0.08, yy - 0.3, f), (s * 4.6 + q + 0.08, yy + 0.3, f + 0.36), look.wood['Z'])
                if lod == 0:
                    P.basket(m, (s * 4.6 + 0.6, yy, f + 0.46), r=0.28, h=0.3)
    e = L._hip(m, look, (0, 0), (h[0], h[0]), f + 3.9, 2.0, 1.9, lod, top=(h[1], h[1]), lift=0.7, horn=1.5)
    m.box((-h[1], -h[1], e - 1.2), (h[1], h[1], e + 0.1), look.frame['X'], skip=('bottom',))
    if lod < 2:
        L._storey(m, look, S, (0, 0), (h[1], h[1]), 5, 5, e, 3.2, lod, r=0.18)
        L._balcony(m, look, (0, 0), (h[1], h[1]), e + 0.06, lod, out=0.75)
    else:
        m.box((-h[1], -h[1], e), (h[1], h[1], e + 3.2), look.wall, skip=('bottom',))
    e2 = L._hip(m, look, (0, 0), (h[1], h[1]), e + 3.2, 1.6, 1.5, lod, top=(h[2], h[2]), lift=0.6, horn=1.4)
    m.box((-h[2], -h[2], e2 - 1.0), (h[2], h[2], e2 + 0.1), look.frame['X'], skip=('bottom',))
    if lod < 2:
        L._storey(m, look, S, (0, 0), (h[2], h[2]), 3, 3, e2, 2.5, lod, r=0.14, win=(0.8, 0.7))
    else:
        m.box((-h[2], -h[2], e2), (h[2], h[2], e2 + 2.5), look.wall, skip=('bottom',))
    top = L._hip(m, look, (0, 0), (h[2], h[2]), e2 + 2.5, 1.5, 2.6, lod, lift=0.7, horn=1.5, ball=True)
    cols.append(((-h[1], -h[1], f + 3.9), (h[1], h[1], e2 + 2.0)))
    if lod == 0:
        for x in (-h[0] - 1.2, h[0] + 1.2):
            for y in (-h[0] - 1.2, h[0] + 1.2):
                P.lantern(m, (x, y, f + 3.0), r=0.34, paper=kits.LANTERN_RED)
        for x, y in ((-11.6, -10.6), (11.4, -10.4), (-11.4, 10.6), (11.6, 10.2)):
            P.jar(m, (x, y, z), 1.0)
            P.basket(m, (x * 0.91, y, z), r=0.36, h=0.42)
    return L._out(m, cols, top + 1)


def fish_market(spec, lod=0):
    """Reedmoor's fish market: a long open shed on posts, slabs under it, catch hung from its beams, boats' side at the back."""
    look, m, rnd = _begin(spec, lod)
    cols, z, wood = [], 1.6, P.timber(DECK)
    _deck(m, cols, (-9, -6), (9, 6), z, lod, rail='LR', gaps=[('L', -1.6, 1.6), ('R', -1.6, 1.6)])
    xs, ys = [-7.6 + 15.2 * k / 4 for k in range(5)], (-3.2, 3.2)
    for x in xs:
        for y in ys:
            m.box((x - 0.15, y - 0.15, z), (x + 0.15, y + 0.15, z + 3.0), look.frame['Z'])
            cols.append(((x - 0.15, y - 0.15, z), (x + 0.15, y + 0.15, z + 3.0)))
    e = L._hip(m, look, (0, 0), (7.8, 3.4), z + 3.0, 1.5, 2.2, lod, lift=0.5, horn=1.1)
    if lod < 2:
        silver = G.dot('#a9b4ae')
        for k, x in enumerate((-5.7, -1.9, 1.9, 5.7)):
            m.box((x - 1.3, -0.65, z + 0.7), (x + 1.3, 0.65, z + 0.84), P.flat('#8a8f88', name='mireSlab'))
            for q in (-1.0, 1.0):
                m.box((x + q - 0.1, -0.5, z), (x + q + 0.1, 0.5, z + 0.7), wood['Z'])
            cols.append(((x - 1.3, -0.65, z), (x + 1.3, 0.65, z + 0.84)))
            if lod == 0:
                for j in range(6):  # fish laid out, and more on the line behind
                    fx, fy = x - 1.0 + 0.4 * j, rnd.uniform(-0.25, 0.25)
                    P.ball(m, (fx, fy, z + 0.9), 0.24, silver, n=6, squash=(0.38, 1, 0.3), rings=4)
                for j in range(5):
                    P.ball(m, (x - 0.9 + 0.45 * j, 2.6, z + 1.95), 0.26, silver if (j + k) % 3 else G.dot('#b57f5c'), n=6, squash=(0.35, 0.25, 1), rings=4)
                m.strut((x - 1.3, 2.6, z + 2.25), (x + 1.3, 2.6, z + 2.25), 0.05, 0.05, wood['X'])
        for x in (-8.2, 8.2):
            P.barrel(m, wood['Z'], G.dot('#2f2c28'), M=Matrix.Translation((x, 4.4, z)))
            P.basket(m, (x * 0.93, -4.6, z), r=0.42, h=0.5)
            cols.append(((x - 0.4, 4.0, z), (x + 0.4, 4.8, z + 0.95)))
        for x in (-7.6, 0.0, 7.6):
            P.lantern(m, (x, -4.3, z + 2.3), r=0.28, paper=kits.LANTERN_RED)
    return L._out(m, cols, e)


def reed_hut(spec, lod=0):
    """A fowler's hut on four posts: reed walls, a reed roof down to its eyes, a ladder into the water."""
    _, m, rnd = _begin(spec, lod)
    cols, z, wood = [], 1.7, P.timber(DECK)
    _deck(m, cols, (-3.2, -3.4), (3.2, 2.8), z, lod, rail='LB')
    reed = P.flat('#a8935c', name='mireReed', bands=True)
    m.box((-2.2, -1.2, z), (2.2, 2.2, z + 2.0), reed, skip=('bottom',))
    cols.append(((-2.2, -1.2, z), (2.2, 2.2, z + 2.0)))
    thatch = P.plain_mats('#9a8452', under=POST)
    P.roof(m, (3.1, 2.7), (1.2, 0.0), z + 1.6, z + 3.9, thatch, sides='FBLR', at=(0, 0.5), lift=0.05, cover='plain')
    if lod < 2:
        P.panel(m, kit.decal('mireDoor', DECK, P.door(wood=DECK, leaves=1, planks=3, ring=False)), (0.5, -1.2, z + 0.9), 0.95, 1.75, face=0, depth=0.06)
        P.ladder(m, (-1.4, -4.4, -0.9), (-1.4, -3.45, z + 0.1), 0.6, wood)
        G_net = P.net('#8a7a58')
        P.panel(m, kit.decal('mireNet', '#8a7a58', G_net), (-2.7, -2.2, z + 1.0), 1.6, 1.5, face=-90, depth=0.03)
        P.basket(m, (2.4, -2.6, z), r=0.34, h=0.45)
    return L._out(m, cols, z + 4.0)


def fish_pens(spec, lod=0):
    """The marsh's fish pens: rings of stakes with wattle between, one inside the other, and a mouth that only lets in."""
    _, m, rnd = _begin(spec, lod)
    stake, weave = P.timber('#6e5d48'), P.flat('#8b7652', name='mireWattle', bands=True)
    for r, count, gap in ((7.0, 44, 0.16), (4.3, 28, 0.2), (1.9, 14, 0.25)):
        turn = 0.0 if r == 4.3 else math.pi
        last = None
        for k in range(count + 1):
            a = -math.pi / 2 + turn + gap / r * 4 + (2 * math.pi - gap / r * 8) * k / count
            p = Vector((r * math.cos(a), r * math.sin(a), 0))
            if lod == 0 or k % 2 == 0:
                tall = rnd.uniform(0.75, 1.25)
                m.strut((p.x, p.y, -2.4), (p.x + rnd.uniform(-0.06, 0.06), p.y + rnd.uniform(-0.06, 0.06), tall), 0.09, 0.09, stake['Z'])
            if last is not None and (lod == 0 or k % 2 == 0):
                for z in ((0.15, 0.5) if lod < 2 else (0.35,)):
                    m.strut((last.x, last.y, z), (p.x, p.y, z), 0.05, 0.26, weave)
            if lod == 0 or k % 2 == 0:
                last = p
    if lod < 2:
        for s in (-1, 1):  # the wings that bring the fish to the mouth
            for k in range(7):
                p = Vector((s * (0.8 + 0.62 * k), -7.0 - 0.66 * k, 0))
                q = Vector((s * (0.8 + 0.62 * (k + 1)), -7.0 - 0.66 * (k + 1), 0))
                m.strut((p.x, p.y, -2.2), (p.x, p.y, 0.9), 0.08, 0.08, stake['Z'])
                if k < 6:
                    m.strut((p.x, p.y, 0.35), (q.x, q.y, 0.35), 0.05, 0.3, weave)
    return L._out(m, [], 1.3)


def reed_gate(spec, lod=0):
    """The gate where the road leaves dry land: a red memorial gate under black tiles, two lamps, and a board with how deep it is today."""
    look, m, rnd = _begin(spec, lod)
    cols, half = [], 3.6
    e = memorial.paifang(m, look, cols, half, 5.4, lod, stone=_old_stone(), lamps=kits.LANTERN_RED, board=(2.0, 0.8))
    if lod < 2:
        m.box((half + 0.7, -0.12, 0.5), (half + 0.86, 0.12, 2.4), G.dot('#c9c2ae'))  # the depth board
        for k in range(6):
            m.box((half + 0.68, -0.14, 0.7 + 0.28 * k), (half + 0.88, 0.14, 0.76 + 0.28 * k), G.dot(BLOOD if k % 2 else '#2f2c28'))
    return L._out(m, cols, e)


# -- the Blood Moon's halls ------------------------------------------------------------------------------------

def blood_hall(spec, lod=0):
    """The Blood Moon's great hall, out where no road goes: two black roofs over red walls on a forest of posts, a long stair
    down its front to the boats, and their colours hung from everything."""
    look, m, rnd = _begin(spec, lod)
    S, cols, z = L.Stones(red=True), [], 2.6
    _deck(m, cols, (-16, -9), (16, 13), z, lod, rail='FBLR', gaps=[('F', -3.0, 3.0), ('L', -2, 2), ('R', -2, 2)], every=4.0)
    f = z + 0.8
    m.box((-12.6, -5.4, z), (12.6, 10.6, f), S.base, skip=('bottom',))
    cols.append(((-12.6, -5.4, z), (12.6, 10.6, f)))
    for k in range(4):
        lo, hi = (-3.2, -5.4 - 0.36 * (k + 1), z), (3.2, -5.4 - 0.36 * k, f - 0.2 * k - 0.16)
        m.box(lo, hi, S.dressed, skip=('bottom',))
        cols.append((lo, hi))
    n = 12  # the stair down to the water: steps of a foot's height
    for k in range(n):
        lo, hi = (-2.8, -9.0 - 4.0 * (k + 1) / n, LOW if k % 4 == 3 else z - 0.2 * (k + 1) - 0.25), (2.8, -9.0 - 4.0 * k / n, z - 0.2 * (k + 1))
        m.box(lo, hi, P.planked(DECK, 0.3))
        cols.append((lo, hi))
    half, cy = (11.4, 7.0), 2.6
    if lod < 2:
        xs, ys = L._storey(m, look, S, (0, cy), half, 7, 4, f, 4.4, lod, door='F', r=0.3, win=(0.74, 0.55))
        L._eaves(m, look, xs, [y for y in ys], f + 4.3, lod, reach=0.95)
    else:
        m.box((-half[0], cy - half[1], f), (half[0], cy + half[1], f + 4.4), look.wall, skip=('bottom',))
    cols.append(((-half[0], cy - half[1], f), (half[0], cy + half[1], f + 4.4)))
    up = (7.6, 4.2)
    e = L._hip(m, look, (0, cy), half, f + 4.4, 2.3, 2.6, lod, top=up, lift=0.9, horn=1.8)
    m.box((-up[0], cy - up[1], e - 1.4), (up[0], cy + up[1], e + 0.1), look.frame['X'], skip=('bottom',))
    if lod < 2:
        L._storey(m, look, S, (0, cy), up, 5, 3, e, 3.0, lod, r=0.2)
    else:
        m.box((-up[0], cy - up[1], e), (up[0], cy + up[1], e + 3.0), look.wall, skip=('bottom',))
    top = L._hip(m, look, (0, cy), up, e + 3.0, 2.0, 3.6, lod, lift=1.0, horn=2.0, pearl=True)
    cols.append(((-up[0], cy - up[1], f + 4.4), (up[0], cy + up[1], e + 3.0)))
    for x in (-9.8, -6.5, 6.5, 9.8):
        _banner(m, x, cy - half[1] - 0.25, f + 3.9, 3.0, 0, lod, 1.0)
    if lod < 2:
        P.panel(m, look.sign, (0, cy - up[1] - 0.15, e + 1.9), 3.0, 1.3, face=0, depth=0.16)
        moon = Matrix.Translation((0, cy - up[1] - 1.75, e + 3.1)) @ Matrix.Rotation(math.radians(90), 4, 'X')  # a red moon over the door
        m.lathe([(0, 0.12), (1.0, 0.12), (1.1, 0)], G.dot('#b8342a'), n=20 if lod == 0 else 12, smooth=False, M=moon, hint=(0, -1, 0))
        for x in (-5.0, 5.0):
            L._censer(m, (x, -6.6, z), 1.5)
            cols.append(((x - 0.6, -7.2, z), (x + 0.6, -6.0, z + 1.6)))
        for x in (-15.2, 15.2):
            R._flag(m, look.frame, (x, -8.2), z + 6.4, 1.2, 4.4, BLOOD, lod, phase=x)
    return L._out(m, cols, top + 1)


def blood_tower(spec, lod=0):
    """One of the Blood Moon's watch pavilions: a red box of a room on tall posts, black roof, long banners."""
    look, m, rnd = _begin(spec, lod)
    S, cols, z = L.Stones(red=True), [], 2.6
    _deck(m, cols, (-4.4, -4.4), (4.4, 4.4), z, lod, rail='FBLR', gaps=[('F', -1.5, 1.5), ('B', -1.5, 1.5), ('L', -1.5, 1.5), ('R', -1.5, 1.5)], every=3.6)
    a = 2.6
    if lod < 2:
        L._storey(m, look, S, (0, 0), (a, a), 3, 3, z, 3.3, lod, door='F', r=0.18)
    else:
        m.box((-a, -a, z), (a, a, z + 3.3), look.wall, skip=('bottom',))
    e = L._hip(m, look, (0, 0), (a, a), z + 3.3, 1.6, 1.3, lod, top=(1.8, 1.8), lift=0.6, horn=1.3)
    b = 1.8
    m.box((-b, -b, e - 0.9), (b, b, e + 0.1), look.frame['X'], skip=('bottom',))
    if lod < 2:
        L._storey(m, look, S, (0, 0), (b, b), 3, 3, e, 2.4, lod, r=0.13, win=(0.8, 0.6))
    else:
        m.box((-b, -b, e), (b, b, e + 2.4), look.wall, skip=('bottom',))
    top = L._hip(m, look, (0, 0), (b, b), e + 2.4, 1.4, 2.3, lod, lift=0.65, horn=1.4, ball=True)
    cols.append(((-a, -a, z), (a, a, e + 2.4)))
    for s in (-1, 1):
        _banner(m, s * 2.0, -a - 0.1, z + 3.0, 2.6, 0, lod, 0.6)
        _banner(m, s * 1.1, -b - 0.1, e + 2.2, 2.0, 0, lod, 0.5)
    return L._out(m, cols, top + 1)


def blood_stage(spec, lod=0):
    """The stage the Blood Moon swears its oaths on: eight sides of planks over the water, a red ring let into them, a
    standing bowl of fire, eight banners."""
    look, m, rnd = _begin(spec, lod)
    cols, z, r = [], 2.6, 8.4
    ring = [(r * math.cos(math.pi * (k + 0.5) / 4), r * math.sin(math.pi * (k + 0.5) / 4)) for k in range(8)]
    plank = P.planked(DECK, 0.34)
    m.add([(x, y, z) for x, y in ring], [tuple(range(8))], plank, smooth=False, hint=(0, 0, 1))
    m.add([(x, y, z) for x, y in ring] + [(x, y, z - 0.4) for x, y in ring], [(k, (k + 1) % 8, (k + 1) % 8 + 8, k + 8) for k in range(8)], look.frame['X'], smooth=False, hint=lambda c: Vector((c.x, c.y, 0)))
    w = r * math.cos(math.pi / 8)
    cols += [((-w, -w * 0.414, z - 0.4), (w, w * 0.414, z)), ((-w * 0.414, -w, z - 0.4), (w * 0.414, w, z)), ((-w * 0.72, -w * 0.72, z - 0.4), (w * 0.72, w * 0.72, z))]
    post = P.timber(POST)
    for k, (x, y) in enumerate(ring):
        m.lathe([(0.26, LOW), (0.22, z - 0.3)], post['Z'], n=7 if lod == 0 else 4, smooth=lod == 0, M=Matrix.Translation((x * 0.95, y * 0.95, 0)))
        if lod < 2:
            m.lathe([(0.2, LOW), (0.18, z - 0.3)], post['Z'], n=5, smooth=False, M=Matrix.Translation((x * 0.5, y * 0.5, 0)))
            R._flag(m, look.frame, (x * 0.97, y * 0.97), z + 4.6, 0.9, 3.2, BLOOD, lod, phase=k)
            cols.append(((x * 0.97 - 0.15, y * 0.97 - 0.15, z), (x * 0.97 + 0.15, y * 0.97 + 0.15, z + 4.6)))
            if k % 2 == 1 and lod == 0:
                nx, ny = ring[(k + 1) % 8]
                P.railing(m, (x, y), (nx, ny), z, look.frame, height=0.85, posts=4)
    if lod < 2:
        red = G.dot(BLOOD)
        n = 32 if lod == 0 else 16
        m.lathe([(4.6, z + 0.015), (5.0, z + 0.015)], red, n=n, smooth=False, hint=(0, 0, 1))
        m.lathe([(0, z + 0.02), (1.5, z + 0.02)], red, n=n, smooth=False, hint=(0, 0, 1))
        bowl = kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)
        m.lathe([(0.5, z), (0.3, z + 0.2), (0.24, z + 0.8), (0.7, z + 1.1), (0.95, z + 1.5), (0.85, z + 1.5), (0.5, z + 1.25), (0, z + 1.2)], bowl, n=14, smooth=lod == 0)
        for k in range(5):
            a = 2 * math.pi * k / 5
            m.taper((0.28 * math.cos(a), 0.28 * math.sin(a)), z + 1.2, z + 1.9 + 0.3 * (k % 2), (0.3, 0.3), (0.03, 0.03), G.dot('#ff8a3c'))
    cols.append(((-0.7, -0.7, z), (0.7, 0.7, z + 1.5)))
    return L._out(m, cols, z + 4.8)


# -- the old stones ---------------------------------------------------------------------------------------------

def drowned_shrine(spec, lod=0):
    """The Drowned Shrine: a water god's hall the marsh rose over. It has gone down on one corner; the roof still holds, the
    altar is at the waterline, and lotus has come in at the door."""
    look, m, rnd = _begin(spec, lod)
    S, cols, tiles = L.Stones(), [], []
    stone, moss = _old_stone(), _moss()
    lean = Matrix.Translation((0, 0.6, -0.5)) @ Matrix.Rotation(math.radians(7), 4, 'Y') @ Matrix.Rotation(math.radians(-5), 4, 'X')
    half = (6.4, 4.6)
    m.box((-8.4, -6.4, -2.2), (8.4, 6.4, 0.5), stone, M=lean)
    m.box((-8.6, -6.6, 0.32), (8.6, 6.6, 0.56), moss, M=lean)
    for i in range(5):
        for j in range(4):
            if 0 < i < 4 and 0 < j < 3:
                continue
            x, y = -half[0] + 2 * half[0] * i / 4, -half[1] + 2 * half[1] * j / 3
            if (i, j) == (4, 0):  # one has gone
                continue
            m.lathe([(0.34, 0.5), (0.27, 1.0), (0.25, 4.4)], look.frame['Z'], n=9 if lod == 0 else 5, smooth=lod == 0, M=lean @ Matrix.Translation((x, y, 0)))
            p = lean @ Vector((x, y, 2))
            cols.append(((p.x - 0.35, p.y - 0.35, -1), (p.x + 0.35, p.y + 0.35, 4.4)))
    m.box((-half[0], half[1] - 0.2, 0.5), (half[0], half[1], 4.3), look.wall, M=lean)
    m.box((-half[0], -0.6, 0.5), (-half[0] + 0.2, half[1], 4.3), look.wall, M=lean)
    p, q = lean @ Vector((-half[0], half[1] - 0.4, 0)), lean @ Vector((half[0], half[1], 4))
    cols.append(((p.x, min(p.y, q.y) - 0.2, -1), (q.x, max(p.y, q.y) + 0.2, 4.2)))
    cols.append(((-8.2, -5.6, -2.0), (0, 6.6, 0.35)))
    cols.append(((0, -5.6, -2.0), (8.2, 6.6, -0.5)))
    # the roof is made level and laid over with everything else
    part = kit.Model('roof')
    L._hip(part, look, (0, 0), half, 4.4, 2.0, 3.4, lod, lift=0.8, horn=1.6)
    _graft(m, part, lean)
    if lod < 2:
        for k in range(8 if lod == 0 else 4):  # green on the tiles
            x, y = rnd.uniform(-5.5, 5.5), rnd.choice((-1, 1)) * rnd.uniform(3.4, 5.4)
            P.ball(m, tuple(lean @ Vector((x, y, 3.95 + 3.4 * ((6.6 - abs(y)) / 6.6) ** 1.4))), rnd.uniform(0.5, 0.9), moss, n=7, squash=(1, 1, 0.25), rings=3)
        m.box((-1.6, 2.6, 0.5), (1.6, 3.8, 1.5), stone, M=lean)  # the altar, and who was prayed to
        m.lathe([(0.75, 1.5), (0.85, 2.0), (0.62, 2.7), (0.42, 3.05), (0.2, 3.1), (0.34, 3.35), (0.36, 3.6), (0.2, 3.9), (0, 4.0)], stone, n=12 if lod == 0 else 7, smooth=lod == 0, M=lean @ Matrix.Translation((0, 3.2, 0)))
        _pads(m, rnd, [(-3.6, -7.6), (2.8, -8.2), (6.8, -5.4), (4.0, -3.0), (5.8, -1.2), (1.6, -5.4), (-6.6, -8.0)], lod)
        for x in (-4.6, 4.2):
            _hanging(m, rnd, tuple(lean @ Vector((x, -6.3, 4.1))), 1.8, P.flat(HANG, name='mireHang'), lod)
    return L._out(m, cols, 7.6)


def _graft(m, part, M):
    """Puts a model built level into another, turned."""
    bm = m.bm
    place = {v: bm.verts.new(M @ v.co) for v in part.bm.verts}
    atlas, detail = part.atlas, part.detail
    for f in part.bm.faces:
        try:
            g = bm.faces.new([place[v] for v in f.verts])
        except ValueError:
            continue
        g.material_index, g.smooth = m._slot(part.mats[f.material_index]), f.smooth
        for a, b in zip(g.loops, f.loops):
            a[m.atlas].uv, a[m.detail].uv = b[atlas].uv, b[detail].uv
    part.bm.free()


def _pads(m, rnd, spots, lod):
    """Lotus pads on the water, and a flower here and there."""
    leaf, pink = P.flat('#5c7f45', name='mirePad'), G.dot('#e3a4b4')
    for k, (x, y) in enumerate(spots):
        for j in range(3 if lod == 0 else 1):
            r = rnd.uniform(0.35, 0.6)
            X, Y = x + rnd.uniform(-0.9, 0.9) * (j > 0), y + rnd.uniform(-0.9, 0.9) * (j > 0)
            v = [(X, Y, 0.06)] + [(X + r * math.cos(a), Y + r * math.sin(a), 0.08) for a in (0.25 + 5.8 * i / 9 + k for i in range(10))]
            m.add(v, [(0, i, i + 1) for i in range(1, 10)], leaf, smooth=False, hint=(0, 0, 1))
        if lod == 0 and k % 2 == 0:
            for i in range(6):
                a = math.pi * i / 3
                G.leaf(m, (x, y, 0.3), (math.cos(a), math.sin(a), 0), 0.3, 0.14, pink, droop=-0.2, rise=0.9)


def oath_willow(spec, lod=0):
    """The Oath Willow: the biggest tree in the marsh, dead at the heart and green at the ends. Every bough has a cord on
    it, and every cord a promise. Nobody has been able to say who keeps tying the new ones."""
    _, m, rnd = _begin(spec, lod)
    cols = [((-2.0, -1.8, -2), (2.0, 1.8, 7))]
    bark, hang = P.flat(BARK, name='mireBark', bands=True), P.flat(HANG, name='mireHang')
    leaf = (P.flat(LEAF, name='mireLeaf'), P.flat(LEAF_LIT, name='mireLeafLit'), P.flat(LEAF_PALE, name='mireLeafPale'))
    n = 10 if lod == 0 else 6
    m.tube([((0, 0, -2.0), 2.6), ((0.1, 0, 0.6), 1.95), ((0.3, 0.1, 3.2), 1.5), ((0.1, 0.2, 5.6), 1.45), ((0.2, 0, 7.6), 1.0)], bark, n=n, smooth=lod == 0, cap_end=True, side_ref=(1, 0, 0))
    m.add([(-0.5, -2.02, 0.5), (0.45, -2.05, 0.5), (0.3, -1.72, 3.1), (-0.15, -1.62, 3.7), (-0.5, -1.75, 2.6)], [(0, 1, 2, 3, 4)], G.dot('#1f1b18'), smooth=False, hint=(0, -1, 0))
    for k in range(9):  # roots, out over the water
        a = 2 * math.pi * (k + rnd.uniform(-0.2, 0.2)) / 9
        c, s, r = math.cos(a), math.sin(a), rnd.uniform(4.4, 6.6)
        m.tube([((1.2 * c, 1.2 * s, 1.5), 0.6), ((0.5 * r * c, 0.5 * r * s, 0.85), 0.36), ((0.85 * r * c, 0.85 * r * s, 0.0), 0.24), ((r * c, r * s, -1.4), 0.14)], bark, n=6 if lod == 0 else 4, smooth=lod == 0)
    cord = [G.dot(c) for c in ('#b8342a', '#e6dcc2', '#b8342a')]
    boughs = 10 if lod < 2 else 7
    for k in range(boughs):
        a = 2 * math.pi * (k + rnd.uniform(-0.15, 0.15)) / boughs
        long_, rise = rnd.uniform(4.6, 7.0), rnd.uniform(2.4, 5.0)
        c, s = math.cos(a), math.sin(a)
        z0 = rnd.uniform(5.2, 7.2)
        p = [Vector((0.2 + t * long_ * c, t * long_ * s, z0 + rise * math.sin(math.pi * 0.62 * t))) for t in (0, 0.35, 0.7, 1.0)]
        m.tube([(tuple(p[0]), 0.6), (tuple(p[1]), 0.36), (tuple(p[2]), 0.2), (tuple(p[3]), 0.08)], bark, n=6 if lod == 0 else 4, smooth=lod == 0)
        _crown(m, rnd, tuple(p[3] + Vector((0, 0, 0.3))), rnd.uniform(1.9, 2.5), lod, leaf, 0.42)
        if k % 2 == 0:
            _crown(m, rnd, tuple(p[2] * 0.75 + Vector((0, 0, p[2].z * 0.25 + 1.1))), 2.0, lod, leaf, 0.45)
        for j in range(8 if lod == 0 else 4 if lod == 1 else 3):  # and it weeps
            b, d = rnd.uniform(0, 6.28), rnd.uniform(0.8, 2.1)
            _hanging(m, rnd, (p[3].x + d * math.cos(b), p[3].y + d * math.sin(b), p[3].z - 0.1), rnd.uniform(2.6, 5.0), hang, lod, 0.65)
        if lod < 2:
            for j in range(5):
                q = p[1].lerp(p[2], j / 4)
                m.strut(tuple(q), (q.x + 0.05, q.y, q.z - rnd.uniform(0.9, 1.7)), 0.09, 0.02, cord[(j + k) % 3])
    return L._out(m, cols, 12.5)


def mangrove(spec, lod=0):
    """One of the marsh's great trees, up on its own roots as if it meant to walk away, its moss down to the water."""
    _, m, rnd = _begin(spec, lod)
    s_ = spec.get('size', 1.0)
    cols = [((-0.9 * s_, -0.9 * s_, 1.5 * s_), (0.9 * s_, 0.9 * s_, 8 * s_))]
    bark, hang = P.flat(BARK, name='mireBark', bands=True), P.flat(HANG, name='mireHang')
    leaf = (P.flat(LEAF, name='mireLeaf'), P.flat(LEAF_LIT, name='mireLeafLit'), P.flat(LEAF_PALE, name='mireLeafPale'))
    S = lambda *v: tuple(s_ * c for c in v)
    bend = rnd.uniform(-0.8, 0.8)
    m.tube([(S(0, 0, 2.2), 0.75 * s_), (S(0.1, 0, 3.2), 0.95 * s_), (S(bend, 0.2, 5.6), 0.72 * s_), (S(bend * 0.4, 0, 8.0), 0.5 * s_)], bark, n=9 if lod == 0 else 5, smooth=lod == 0, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    m.lathe([(2.0 * s_, LOW), (1.75 * s_, -0.4 * s_), (1.25 * s_, 1.2 * s_), (0.9 * s_, 2.9 * s_), (0.82 * s_, 3.6 * s_)], bark, n=(9, 7, 5)[lod], smooth=False)
    roots = 10 if lod < 2 else 6
    for k in range(roots):
        a = 2 * math.pi * (k + rnd.uniform(-0.2, 0.2)) / roots
        c, s, r = math.cos(a), math.sin(a), rnd.uniform(2.4, 4.0)
        m.tube([(S(0.5 * c, 0.5 * s, 3.3), 0.3 * s_), (S(0.5 * r * c, 0.5 * r * s, 2.5), 0.24 * s_), (S(0.85 * r * c, 0.85 * r * s, 0.9), 0.19 * s_), (S(r * c, r * s, LOW / s_ * 0.8), 0.15 * s_)], bark, n=5 if lod == 0 else 3, smooth=lod == 0)
        if k % 2 == 0:
            p = S(0.85 * r * c, 0.85 * r * s, 0)
            cols.append(((p[0] - 0.3, p[1] - 0.3, -2), (p[0] + 0.3, p[1] + 0.3, 2)))
    for k in range(7 if lod < 2 else 5):
        a = 2 * math.pi * (k + rnd.uniform(-0.2, 0.2)) / (7 if lod < 2 else 5)
        c, s, r = math.cos(a), math.sin(a), rnd.uniform(2.6, 4.4)
        z = rnd.uniform(7.6, 10.2)
        base, tip = S(bend * 0.7, 0.1, rnd.uniform(5.6, 7.4)), S(r * c, r * s, z)
        m.tube([(base, 0.34 * s_), (S(0.55 * r * c, 0.55 * r * s, z - 0.6), 0.2 * s_), (tip, 0.07 * s_)], bark, n=5 if lod == 0 else 3)
        _crown(m, rnd, S(r * c, r * s, z + 0.3), s_ * rnd.uniform(1.7, 2.3), lod, leaf, 0.42)
        for j in range(6 if lod == 0 else 3 if lod == 1 else 2):
            b, d = rnd.uniform(0, 6.28), rnd.uniform(0.6, 1.9)
            _hanging(m, rnd, S(r * c + d * math.cos(b), r * s + d * math.sin(b), z), s_ * rnd.uniform(2.2, 5.2), hang, lod, 0.6 * s_)
    _crown(m, rnd, S(bend * 0.4, 0, 9.6), 2.6 * s_, lod, leaf, 0.5)
    return L._out(m, cols, 11 * s_)


def serpent_stele(spec, lod=0):
    """The Stele of the Nine Serpents: a black slab wound about by nine stone snakes, every head turned to whoever reads it."""
    _, m, rnd = _begin(spec, lod)
    cols, dark, stone = [], P.flat('#474d50', name='mireSlate', bands=True), _old_stone()
    for k, (r, z) in enumerate(((4.2, 0.35), (3.4, 0.7), (2.6, 1.05))):
        n = 8
        m.lathe([(r, -2.0 if k == 0 else z - 0.4), (r, z), (0, z)], stone, n=n, smooth=False, M=kit.rot_z(22.5))
        w = r * 0.9
        cols.append(((-w, -w, -2.0), (w, w, z)))
    m.taper((0, 0), 1.0, 7.4, (2.5, 1.0), (2.1, 0.8), dark)
    cols.append(((-1.3, -0.6, 1), (1.3, 0.6, 7.4)))
    m.box((-1.35, -0.62, 7.3), (1.35, 0.62, 7.75), stone)
    m.taper((0, 0), 7.75, 8.3, (2.3, 1.1), (1.2, 0.4), stone)
    if lod < 2:
        P.panel(m, kit.decal('mireText', '#474d50', P.carved('#474d50')), (0, -0.5, 4.2), 1.5, 4.4, face=0, depth=0.05)
    body = P.flat('#7f8a80', name='mireSnake', bands=True)
    eye = G.dot('#e2b64a')
    for k in range(9):
        turn, steps = 2 * math.pi * k / 9, 22 if lod == 0 else 11 if lod == 1 else 6
        rise, hand = 1.4 + 0.62 * ((k * 5) % 9), 1 if k % 2 else -1
        line = []
        for j in range(steps + 1):
            t = j / steps
            a = turn + hand * t * (2.2 + 0.25 * k)
            r = 3.3 - 1.45 * t ** 0.6 + (0.35 * t ** 6)
            x, y = r * math.cos(a), r * math.sin(a) * (0.82 if t < 0.5 else 0.68)
            line.append(((x, y, 0.95 + rise * t ** 1.3 + 0.1 * math.sin(9 * t)), 0.1 + 0.2 * math.sin(math.pi * min(1, 0.12 + 0.8 * t))))
        m.tube(line, body, n=7 if lod == 0 else 4, smooth=lod == 0, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
        if lod < 2:
            h = Vector(line[-1][0])
            to = (Vector((0, -5, h.z - 0.4)) - h).normalized()
            m.tube([(tuple(h - to * 0.1), 0.2), (tuple(h + to * 0.25), 0.3), (tuple(h + to * 0.62), 0.12)], body, n=7, smooth=lod == 0, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
            side = to.cross(Vector((0, 0, 1))).normalized()
            for s in (-1, 1):
                P.ball(m, tuple(h + to * 0.32 + side * s * 0.21 + Vector((0, 0, 0.12))), 0.06, eye, n=5, rings=3)
    return L._out(m, cols, 8.4)


def reed_shrine(spec, lod=0):
    """The Shrine in the Reeds: a small stone figure under a small stone roof, its face worn off by hands. Fresh reed rings
    about its neck, and a lamp somebody fills."""
    _, m, rnd = _begin(spec, lod)
    cols, stone, moss = [], _old_stone(), _moss()
    m.box((-2.4, -2.6, -2.0), (2.4, 2.2, 0.4), stone)
    m.box((-1.9, -1.6, 0.4), (1.9, 1.9, 0.75), stone)
    cols += [((-2.4, -2.6, -2.0), (2.4, 2.2, 0.4)), ((-1.9, -1.6, 0.4), (1.9, 1.9, 0.75))]
    for x in (-1.5, 1.5):
        for y in (-1.1, 1.4):
            m.box((x - 0.17, y - 0.17, 0.75), (x + 0.17, y + 0.17, 3.1), stone)
            cols.append(((x - 0.17, y - 0.17, 0.75), (x + 0.17, y + 0.17, 3.1)))
    m.taper((0, 0.15), 3.1, 3.4, (4.4, 4.0), (4.0, 3.6), stone)
    m.taper((0, 0.15), 3.4, 4.5, (4.0, 3.6), (0.6, 0.5), stone)
    P.ball(m, (0, 0.15, 4.7), 0.3, stone, n=8)
    P.ball(m, (0.7, -0.6, 3.95), 0.9, moss, n=7, squash=(1, 0.8, 0.22), rings=3)
    m.lathe([(0.7, 0.75), (0.78, 1.15), (0.6, 1.75), (0.36, 2.05), (0.16, 2.12), (0.28, 2.3), (0.31, 2.52), (0.2, 2.75), (0, 2.82)], stone, n=12 if lod == 0 else 7, smooth=lod == 0, M=Matrix.Translation((0, 0.4, 0)))
    cols.append(((-0.7, -0.3, 0.75), (0.7, 1.1, 2.7)))
    if lod < 2:
        reed = P.flat('#a8935c', name='mireReed', bands=True)
        for k, r in enumerate((0.42, 0.5)):
            ring = [((r * math.cos(a), 0.4 + r * math.sin(a), 1.98 - 0.08 * k - 0.1 * math.sin(a)), 0.05) for a in (2 * math.pi * i / 12 for i in range(13))]
            m.tube(ring, reed, n=5)
        m.lathe([(0.2, 0.75), (0.24, 0.9), (0.12, 0.95), (0, 0.95)], G.dot('#3a3630'), n=10, M=Matrix.Translation((0, -0.9, 0)))
        m.taper((0, -0.9), 0.93, 1.2, (0.1, 0.1), (0.01, 0.01), G.dot('#ffd27a'))
        for k in range(26 if lod == 0 else 10):  # the reeds close round it
            a = rnd.uniform(-0.4, math.pi + 0.4)
            r = rnd.uniform(3.0, 3.9)
            x, y, h = r * math.cos(a), r * math.sin(a), rnd.uniform(2.2, 3.6)
            m.strut((x, y, -1.2), (x + rnd.uniform(-0.3, 0.3), y + rnd.uniform(-0.3, 0.3), h), 0.07, 0.03, P.flat('#7d8a4c', name='mireReedGreen'))
            if k % 3 == 0:
                m.lathe([(0.0, 0), (0.1, 0.08), (0.1, 0.5), (0, 0.6)], G.dot('#5a3d28'), n=5, M=Matrix.Translation((x, y, h - 0.2)))
    return L._out(m, cols, 5.0)


def _moss_cover(m, rnd, tris, hole, lod):
    """Cushions of moss laid on a roof, each point of them dropped on the tiles: thick and close on the side away from the sun, over the ridge, hanging a little
    at the eaves. None over the `hole`."""
    from mathutils import geometry
    down, tones = Vector((0, 0, -1)), (P.flat(MOSS, name='mireMoss'), P.flat(LEAF, name='mireLeaf'), P.flat('#7d8a4c', name='mireReedGreen'))

    box = [(min(p.x for p in t), max(p.x for p in t), min(p.y for p in t), max(p.y for p in t), t) for t in tris]

    def drop(x, y):
        hit = [h.z for h in (geometry.intersect_ray_tri(*t, down, Vector((x, y, 30)), True) for x0, x1, y0, y1, t in box if x0 <= x <= x1 and y0 <= y <= y1) if h is not None]
        return max(hit) if hit else None
    for k in range((150, 60, 24)[lod]):
        x, y = rnd.uniform(-7.6, 7.6), rnd.uniform(-5.4, 7.6)
        r = (0.28 + 0.75 * rnd.random() ** 2) * (1, 1.35, 1.9)[lod]
        if (Vector((x, y)) - Vector((hole.x, hole.y))).length < 2.5 + r or y < 1 and k % 3 == 0:
            continue
        mid, n = drop(x, y), (11, 7, 5)[lod]
        if mid is None or mid < 0.2:
            continue
        v, ok = [(x, y, mid + 0.17)], True
        for ring, lift in ((0.62, 0.13), (1.0, 0.0)):
            for i in range(n):
                a = 2 * math.pi * i / n
                q = r * ring * (1 + 0.2 * math.sin(3 * a + k) + rnd.uniform(-0.08, 0.08))
                px, py = x + q * math.cos(a), y + 0.8 * q * math.sin(a)
                z = drop(px, py)
                v.append((px, py, (z if z is not None and abs(z - mid) < 1.6 * r + 0.3 else mid - 0.35 * r) + lift + 0.015))
        m.add(v, [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + i, 1 + n + i, 1 + n + (i + 1) % n, 1 + (i + 1) % n) for i in range(n)], tones[k % 5 % 3 if k % 2 else 0], smooth=True, hint=(0, 0, 1))


def sunken_shrine(spec, lod=0):
    """Where Old Sunken-Eye lies: a shrine gone down to its eaves, the roof broken in, and something's road worn smooth
    through the hole. The reeds all lean away from it."""
    look, m, rnd = _begin(spec, lod)
    cols, stone = [], _old_stone()
    black = G.dot('#12100f')
    lean = Matrix.Translation((0, 1.0, -3.0)) @ Matrix.Rotation(math.radians(-11), 4, 'Y') @ Matrix.Rotation(math.radians(6), 4, 'X')
    half = (5.6, 4.4)
    part = kit.Model('roof')
    L._hip(part, look, (0, 0), half, 4.2, 2.0, 3.6, lod, lift=0.7, horn=1.6)
    slope = [tuple(lean @ v.co for v in (f.verts[0], f.verts[i], f.verts[i + 1])) for f in part.bm.faces for i in range(1, len(f.verts) - 1)]
    _graft(m, part, lean)
    for x in (-half[0], -half[0] / 3, half[0] / 3, half[0]):
        for y in (-half[1], half[1]):
            m.lathe([(0.3, -1), (0.25, 4.2)], look.frame['Z'], n=8 if lod == 0 else 5, smooth=lod == 0, M=lean @ Matrix.Translation((x, y, 0)))
    m.box((-half[0], half[1] - 0.3, 0), (half[0], half[1], 4.1), look.wall, M=lean)
    cols.append(((-6.0, -2.0, -2), (6.0, 6.4, 3.4)))
    # the hole: broken rafters round a black mouth in the front slope
    M = lean @ Matrix.Translation((0.6, -3.9, 5.35)) @ Matrix.Rotation(math.radians(38), 4, 'X')
    ring = [(2.3 * math.cos(a) * rnd.uniform(0.8, 1.1), 1.5 * math.sin(a) * rnd.uniform(0.8, 1.1), 0.42) for a in (2 * math.pi * k / 11 for k in range(11))]
    m.add(ring, [tuple(range(11))], black, smooth=False, hint=(0, 0, 1), M=M)
    _moss_cover(m, __import__('random').Random('sunkenShrine moss'), slope, M @ Vector((0, 0, 0)), lod)
    wood = P.timber(POST)
    if lod < 2:
        for k in range(9):
            a = 2 * math.pi * k / 9 + 0.2
            p, q = M @ Vector((2.5 * math.cos(a), 1.7 * math.sin(a), 0.3)), M @ Vector((1.2 * math.cos(a + 0.2), 0.8 * math.sin(a + 0.2), 0.75 + 0.3 * (k % 3)))
            m.strut(tuple(p), tuple(q), 0.16, 0.12, wood['X'])
        R._rubble(m, rnd, [(-3.6, -6.4, 1.1), (4.4, -6.0, 0.9), (-6.6, -2.4, 1.2), (6.9, 1.6, 1.0)], stone, lod)
        bone = P.flat('#cfc7b0', name='mireBone', bands=True)
        for k in range(9 if lod == 0 else 4):
            x, y = rnd.uniform(-5, 5), rnd.uniform(-7.4, -5.2)
            a = rnd.uniform(0, 3.1)
            m.strut((x, y, 0.1), (x + 0.8 * math.cos(a), y + 0.8 * math.sin(a), 0.22), 0.12, 0.1, bone)
        reed = P.flat('#7d8a4c', name='mireReedGreen')
        for k in range(44 if lod == 0 else 16):
            a = 2 * math.pi * k / (44 if lod == 0 else 16) + rnd.uniform(-0.06, 0.06)
            if abs(math.sin(a) + 1) < 0.16:
                continue
            r, h = rnd.uniform(7.4, 8.6), rnd.uniform(2.6, 4.4)
            x, y = r * math.cos(a), r * math.sin(a)
            m.strut((x, y, -1.4), (x * 1.16, y * 1.16, h), 0.08, 0.03, reed)
        _hanging(m, rnd, tuple(lean @ Vector((-6.2, -5.4, 4.0))), 1.6, P.flat(HANG, name='mireHang'), lod)
    return L._out(m, cols, 5.2)


BUILDINGS = [
    ('reedmoorPavilion', 26.0, 24.0, {'land': 'reedmoorPavilion'}),
    ('fishMarket', 18.0, 12.0, {'land': 'fishMarket'}),
    ('reedHut', 7.0, 8.0, {'land': 'reedHut'}),
    ('fishPens', 15.0, 19.0, {'land': 'fishPens'}),
    ('reedGate', 10.0, 3.0, {'land': 'reedGate'}),
    ('bloodHall', 33.0, 27.0, {'land': 'bloodHall'}),
    ('bloodTower', 9.0, 9.0, {'land': 'bloodTower'}),
    ('bloodStage', 17.0, 17.0, {'land': 'bloodStage'}),
    ('drownedShrine', 18.0, 17.0, {'land': 'drownedShrine'}),
    ('oathWillow', 18.0, 18.0, {'land': 'oathWillow'}),
    ('mangroveA', 12.0, 12.0, {'land': 'mangrove', 'size': 1.25}),
    ('mangroveB', 9.0, 9.0, {'land': 'mangrove', 'size': 0.9}),
    ('serpentStele', 9.0, 9.0, {'land': 'serpentStele'}),
    ('reedShrine', 8.0, 8.0, {'land': 'reedShrine'}),
    ('sunkenShrine', 17.0, 17.0, {'land': 'sunkenShrine'}),
    ('boardwalk', 2.8, 4.1, {'land': 'boardwalk', 'rail': DECK}),
    ('boardwalkLamp', 2.8, 4.1, {'land': 'boardwalk', 'rail': DECK, 'lamp': True}),
    ('boardwalkRed', 2.8, 4.1, {'land': 'boardwalk', 'rail': LACQUER}),
    ('boardwalkRedLamp', 2.8, 4.1, {'land': 'boardwalk', 'rail': LACQUER, 'lamp': True}),
    ('boardwalkOpen', 2.8, 4.1, {'land': 'boardwalk'}),
]
L.RECIPES.update({'boardwalk': boardwalk, 'reedmoorPavilion': reedmoor_pavilion, 'fishMarket': fish_market, 'reedHut': reed_hut, 'fishPens': fish_pens, 'reedGate': reed_gate,
                  'bloodHall': blood_hall, 'bloodTower': blood_tower, 'bloodStage': blood_stage, 'drownedShrine': drowned_shrine, 'oathWillow': oath_willow,
                  'mangrove': mangrove, 'serpentStele': serpent_stele, 'reedShrine': reed_shrine, 'sunkenShrine': sunken_shrine})
