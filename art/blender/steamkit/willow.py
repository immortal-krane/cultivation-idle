"""Willowmere's own: what its people built on the water, and the places its plain is known for. The village mill and the
miller's silent one, houses and a pagoda standing in the lake, the Rice Mother, the Rain-Calling Stele, the propped bough
of Grandmother Willow and a ferry the river kept. Unity puts them out by the region's plan (Regions/willowmere.json).

Landmarks all ((spec, lod) to (model, sockets with 'cols')). Front to -Y, heights from the ground; what stands in water
('stilts') has its heights from the water instead, and its front to the land.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import landmarks as L
import sect
import country as C
import gathering as G

OLD, WET, REED = '#6e5236', '#4a4136', '#9a7d4e'  # weathered timber, timber that stands in water, split bamboo
AXLE = Matrix.Rotation(-math.pi / 2, 4, 'X')  # a wheel's axle along Y


def _begin(spec, lod, tile=P.TILE):
    look = C._look(1)
    look.tile = tile
    return look, kit.Model(L._name(spec, lod)), random.Random(spec['seed'])


def _open_roof(m, look, half, z, rise, lod, ridge, at=(0, 0), sides='FBLR'):
    """A tiled roof, its slopes ending at a ridge `ridge` long to each side."""
    P.roof(m, half, (ridge, 0), z, z + rise, look.roof(1), sides=sides, at=at, lift=0.22 if lod < 2 else 0.0, cover='courses', courses=1, horns=lod < 2, horn=0.6, ornate=lod < 2)


# -- mills -------------------------------------------------------------------------------------------------

def mill_wheel(spec, lod=0):
    """A mill's great wheel, by itself so that Unity can turn it: two rims on eight spokes, buckets between them. Heights from its axle."""
    _, m, _ = _begin(spec, lod)
    _wheel(m, (0, 0, 0), 2.5, 0.55, lod)
    return L._out(m, [], 2.5)


def _wheel(m, at, r, half, lod):
    wood, dark = P.timber(OLD), P.timber(WET)
    M = Matrix.Translation(at)
    if lod == 2:
        m.lathe([(0, -half), (r, -half), (r, half), (0, half)], dark['X'], n=12, smooth=False, M=M @ AXLE)
        return
    for s in (-1, 1):
        P.wheel(m, M @ Matrix.Translation((0, s * half, 0)) @ AXLE, r, wood['X'], spokes=8, t=0.12, rim=0.26, hub=0.24)
    n = 20 if lod == 0 else 12
    for k in range(n):
        m.box((r - 0.5, -half, -0.03), (r + 0.06, half, 0.03), dark['Y'], M=M @ Matrix.Rotation(2 * math.pi * k / n, 4, 'Y'))
    m.lathe([(0, -half - 0.9), (0.14, -half - 0.9), (0.14, half + 1.1), (0, half + 1.1)], dark['Y'], n=8, smooth=False, M=M @ AXLE)


def mill(spec, lod=0):
    """A mill of two floors on a stone foot, its wheel on the water side (the back); a hoist under the gable for the sacks.
    The silent one has no water to it: its wheel hangs over a dry stone race. The canal one stands on a bank as high as the silent
    one's, a metre and more over the water, so its axle is low and its wheel reaches down past the edge (LandPlaces.IntoCanal)."""
    look, m, rnd = _begin(spec, lod)
    S, silent, canal, cols = L.Stones(), spec.get('silent'), spec.get('canal'), []
    a, b, H = 4.0, 2.9, 5.4
    y = -1.0  # the house stands to the front, the wheel behind it
    m.box((-a - 0.25, y - b - 0.25, -1.6), (a + 0.25, y + b + 0.25, 0.75), S.face, skip=('bottom',))
    cols.append(((-a - 0.25, y - b - 0.25, -1.6), (a + 0.25, y + b + 0.25, 6)))
    xs = [-a + 2 * a * i / 3 for i in (1, 2)]
    for z0, z1 in ((0.75, 3.15), (3.15, H)):
        P.shell(m, -a, a, y - b, y + b, z0, z1, look.wall, look.frame, post=0.13, round_posts=False, beam=0.2, posts_x=xs, sill=lod == 0)
    if lod < 2:
        P.panel(m, look.door, (0, y - b - 0.02, 1.9), 1.7, 2.2, depth=0.07)
        for x in (-2.65, 2.65):
            P.panel(m, look.window, (x, y - b - 0.02, 2.0), 1.2, 1.1)
            P.panel(m, look.window, (x, y - b - 0.02, 4.3), 1.2, 1.0)
        P.panel(m, look.door, (0, y - b - 0.02, 4.25), 1.2, 1.7, depth=0.06)
        for k in range(3):  # up to the door
            m.box((-1.2, y - b - 0.25 - 0.32 * (k + 1), -0.6), (1.2, y - b - 0.2, 0.75 - 0.19 * (k + 1)), S.dressed, skip=('bottom',))
            cols.append(((-1.2, y - b - 0.25 - 0.32 * (k + 1), -0.6), (1.2, y - b - 0.2, 0.75 - 0.19 * (k + 1))))
        m.strut((0, y - b + 0.4, H - 0.15), (0, y - b - 1.35, H - 0.15), 0.16, 0.16, look.frame['Y'])
    if lod == 0:
        P.pole(m, (0, y - b - 1.2, H - 0.2), (0, y - b - 1.2, 2.2), 0.025, G.dot('#b39a6a'), n=5)
        P.sack(m, P.flat('#cbb98f', name='millSack'), M=Matrix.Translation((0, y - b - 1.2, 1.55)))
        for k in range(3):
            P.sack(m, P.flat('#cbb98f', name='millSack'), M=Matrix.Translation((1.7 + 0.62 * k, y - b - 0.75, 0)) @ kit.rot_z(rnd.uniform(0, 90)))
        # an old pair of stones leant by the wall
        for k, x in enumerate((-2.1, -2.75)):
            m.lathe([(0.1, -0.1), (0.62, -0.1), (0.62, 0.1), (0.1, 0.1)], S.dark, n=14, smooth=False, loop=True, M=Matrix.Translation((x, y - b - 0.5 - 0.1 * k, 0.6)) @ Matrix.Rotation(1.25, 4, 'X'))
    _open_roof(m, look, (a + 0.9, b + 0.85), H - 0.1, 2.1, lod, a - 0.6, at=(0, y))
    # The wheel, its race, and the wall the axle goes through on the far side.
    r, wy = 2.5, y + b + 1.3
    hub = 0.35 if canal else 2.0 if silent else 1.0  # FoothillsBuilder.WheelTile hangs millWheel there
    for x in (-3.4, 3.4) if silent else ():
        m.box((x - 0.5, wy - 0.9, -1.0), (x + 0.5, wy + 1.2, 0.35), S.face, skip=('bottom',))
    m.box((-0.45, wy + 0.95, -3.4 if canal else -1.8), (0.45, wy + 1.55, hub + 0.45), S.face, skip=('bottom',))
    if canal:  # one pier in the canal, and the water free to go by
        cols.append(((-2.4, wy - 0.7, -3.4), (2.4, wy + 1.6, hub + 2.5)))
    else:
        m.box((-3.4, wy + 0.95, -1.8), (3.4, wy + 1.55, 0.15 if silent else -0.2), S.face, skip=('bottom',))
        cols += [((-2.4, wy - 0.7, -1.8), (2.4, wy + 1.6, 4.2)), ((-3.4, wy + 0.9, -1.8), (3.4, wy + 1.6, 0.1))]
    if lod == 0 and silent:
        for k in range(9):  # moss and dry leaves where the water was
            C._rock(m, rnd, (rnd.uniform(-2.8, 2.8), wy + rnd.uniform(-0.6, 0.7), -0.1), (0.3, 0.24, 0.14), G.dot('#6d7a4a'))
    return L._out(m, cols, H + 2.1)


# -- on the lake ---------------------------------------------------------------------------------------------

def stilt_house(spec, lod=0):
    """A fisher's house standing in the lake: a deck on posts, one thatched room, nets drying, a gangway to the land."""
    look, m, rnd = _begin(spec, lod)
    wood, wet, reed = P.timber(OLD), P.timber(WET), P.timber(REED)
    w, d, f, big = spec['w'] / 2, spec['d'] / 2, 1.15, spec.get('big')
    nx = 3 if lod < 2 else 2
    for i in range(nx + 1):
        for y in (-d + 0.3, 0, d - 0.3):
            P.pole(m, (-w + 0.3 + (2 * w - 0.6) * i / nx, y, -4.0), (-w + 0.3 + (2 * w - 0.6) * i / nx, y, f), 0.13, wet['Z'], n=6 if lod == 0 else 4)
    m.box((-w, -d, f - 0.2), (w, d, f), wood['X'])
    # The room, to the back; its porch is the deck's front.
    a, y0, y1, H = w - 0.8, -d + 2.4, d - 0.5, f + 2.5
    P.shell(m, -a, a, y0, y1, f, H, P.flat('#a88c5e', name='reedWall', bands=True), look.frame, post=0.11, round_posts=False, beam=0.16, posts_x=[-a / 3, a / 3], sill=lod == 0)
    if lod < 2:
        P.panel(m, look.door, (0, y0 - 0.02, f + 1.1), 1.1, 2.1, depth=0.06)
        for s in (-1, 1):
            P.panel(m, look.window, (s * a * 0.66, y0 - 0.02, f + 1.45), 1.0, 0.9)
            P.panel(m, look.window, (s * (a + 0.02), (y0 + y1) / 2, f + 1.45), 1.0, 0.9, face=s * 90)
    P.roof(m, (a + 0.8, (y1 - y0) / 2 + 0.85), (a * 0.45, 0), H - 0.15, H + 1.75, look.roof(1, True), sides='FBLR', at=(0, (y0 + y1) / 2), lift=0.1, cover='courses', courses=4 if lod == 0 else 1, horns=False)
    # The way to land, going down over the shore.
    n, run = 7, 5.2
    for k in range(n if lod == 0 else 1):
        if lod == 0:
            y, z = -d - run * (k + 0.5) / n, f - 0.1 - 0.75 * (k + 0.5) / n
            m.box((-0.75, y - run / n * 0.46, z - 0.09), (0.75, y + run / n * 0.46, z), wood['X'])
        else:
            m.box((-0.7, -d - run, f - 0.65), (0.7, -d, f - 0.45), wood['X'])
    cols = [((-w, -d, f - 0.25), (w, d, f)), ((-a, y0, f), (a, y1, H + 1))]
    for k in range(6):
        cols.append(((-0.75, -d - run * (k + 1) / 6, f - 1.2), (0.75, -d - run * k / 6, f - 0.1 - 0.75 * (k + 0.5) / 6)))
    for s in (-1, 1):
        for k in (1, 2):
            y = -d - run * k / 2.2
            P.pole(m, (s * 0.8, y, -2.5), (s * 0.8, y, f + 0.55 - 0.35 * k), 0.07, wet['Z'], n=5)
        if lod < 2:
            P.railing(m, (s * (w - 0.1), -d + 0.1), (s * (w - 0.1), y0), f, look.frame, height=0.8, posts=2)
        cols.append(((s * (w - 0.1) - 0.08, -d, f), (s * (w - 0.1) + 0.08, d, f + 0.9)))
    if lod == 0:
        net = kit.decal('lakeNet', '#8a7a58', P.net())
        for s in (-1, 1):
            P.pole(m, (s * (w - 0.5), -d + 0.2, f), (s * (w - 0.5), -d + 0.2, f + 2.3), 0.05, reed['Z'], n=5)
        P.pole(m, (-w + 0.3, -d + 0.2, f + 2.2), (w - 0.3, -d + 0.2, f + 2.2), 0.035, reed['X'], n=5)
        P.panel(m, net, (-w * 0.55, -d + 0.2, f + 1.5), w * 0.75, 1.3, depth=0.02, back=True)
        P.basket(m, (w - 0.9, -d + 0.9, f), r=0.32, h=0.42)
        P.jar(m, (w - 0.7, y0 - 0.5, f), scale=0.7)
        for k in range(4):  # the day's catch on a line
            P.ball(m, (w * 0.25 + 0.28 * k, -d + 0.2, f + 1.95), 0.16, G.dot('#9aa3a0'), n=6, rings=4, squash=(0.3, 0.16, 1.0))
        P.lantern(m, (0.95, y0 - 0.45, H - 0.25), r=0.2, paper=kits.LANTERN_CREAM)
    if big and lod < 2:  # a lift net on a long arm out over the water, which the bigger houses have
        top = Vector((w + 2.6, d * 0.4, f + 3.3))
        m.strut((w - 0.3, d * 0.4, f), tuple(top), 0.1, 0.1, reed['X'])
        P.pole(m, (w - 0.3, d * 0.4, f), (w - 0.3, d * 0.4, f + 3.0), 0.07, reed['Z'], n=5)
        P.pole(m, (w - 0.3, d * 0.4, f + 3.0), tuple(top), 0.02, G.dot('#b39a6a'), n=4)
        for sx in (-1, 1):
            for sy in (-1, 1):
                P.pole(m, tuple(top), (top.x + sx * 1.3, top.y + sy * 1.3, f + 1.4), 0.025, reed['X'], n=4)
    return L._out(m, cols, H + 1.8)


def lake_pagoda(spec, lod=0):
    """The pagoda on the lake: a round stone terrace, an open hall under the first roof, two closed floors and a gilt finial."""
    look, m, _ = _begin(spec, lod, P.TILE)
    S, r = L.Stones(True), spec['w'] / 2 - 0.4
    sect._round(m, r, -1.8, 0.7, S.face, lod, S.dressed)
    cols = sect._round_cols(r, -1.8, 0.7)
    for k in range(3):
        box = ((-1.4, -r - 0.35 * (k + 1), -0.9), (1.4, -r + 0.6, 0.7 - 0.175 * (k + 1)))
        m.box(*box, S.dressed, skip=('bottom',))
        cols.append(box)
    if lod < 2:
        n = 16
        for k in range(n):
            t0, t1 = (2 * math.pi * (k + q) / n - math.pi / 2 for q in (0, 1))
            if k in (0, n - 1):
                continue  # the way in
            e = r - 0.25
            p, q = (e * math.cos(t0), e * math.sin(t0)), (e * math.cos(t1), e * math.sin(t1))
            L._balustrade(m, S, p, q, 0.7, lod)
            if lod == 0:
                cols.append(((min(p[0], q[0]) - 0.1, min(p[1], q[1]) - 0.1, 0.7), (max(p[0], q[0]) + 0.1, max(p[1], q[1]) + 0.1, 1.7)))
    a, z = 3.4, 0.7
    for x in (-a, -a / 3, a / 3, a):
        for y in (-a, -a / 3, a / 3, a):
            if abs(x) < a and abs(y) < a:
                continue
            m.box((x - 0.16, y - 0.16, z), (x + 0.16, y + 0.16, z + 3.5), look.frame['Z'], skip=('bottom',))
            cols.append(((x - 0.16, y - 0.16, z), (x + 0.16, y + 0.16, z + 3.5)))
    m.box((-a - 0.2, -a - 0.2, z + 3.4), (a + 0.2, a + 0.2, z + 3.6), look.wood['X'])
    under = L._hip(m, look, (0, 0), (a, a), z + 3.6, 1.5, 1.25, lod, top=(2.75, 2.75), lift=0.5), 2.75
    floors = ((2.6, z + 4.5, 2.3), (1.95, z + 7.7, 2.1))
    for i, (h, z0, tall) in enumerate(floors):
        # The roof below ends short of this storey's foot: a skirt of wall closes it, on a timber that lies on the roof's edge.
        for r1, za, zb, mat in ((under[1] + 0.05, under[0] - 0.12, under[0] + 0.07, look.frame['X']), (h + 0.05, under[0] - 0.05, z0 + 0.04, look.wall)):
            r0 = h - 0.12
            for s in (-1, 1):
                q0, q1 = sorted((s * r0, s * r1))
                m.box((-r1, q0, za), (r1, q1, zb), mat)
                m.box((q0, -r0, za), (q1, r0, zb), mat)
        P.shell(m, -h, h, -h, h, z0, z0 + tall, look.wall, look.frame, post=0.12, round_posts=False, beam=0.2, posts_x=[-h / 3, h / 3], posts_y=[-h / 3, h / 3], sill=lod == 0)
        if lod < 2:
            for face in (0, 90, 180, 270):
                c = kit.rot_z(face) @ Vector((0, -h - 0.02, z0 + tall * 0.52))
                P.panel(m, look.window, tuple(c), h * 0.95, 1.15, face=face)
        last = i == len(floors) - 1
        under = L._hip(m, look, (0, 0), (h, h), z0 + tall, 1.25 - 0.1 * i, 2.1 if last else 1.0, lod, top=None if last else (2.05, 2.05), lift=0.45, ball=last), 2.05
    if lod == 0:
        for sx in (-1, 1):
            for sy in (-1, 1):
                P.lantern(m, (sx * (a + 0.95), sy * (a + 0.95), z + 3.45), r=0.26, paper=kits.LANTERN_CREAM)
    if lod < 2:
        m.lathe([(0.75, z), (0.75, z + 0.7), (0, z + 0.7)], S.dressed, n=12, smooth=False)
        cols.append(((-0.75, -0.75, z), (0.75, 0.75, z + 0.7)))
    return L._out(m, cols, z + 13)


# -- the plain's own places ------------------------------------------------------------------------------------

def rice_mother(spec, lod=0):
    """A worn stone woman at the water's edge, a sheaf in the crook of her arm; the first bowl of rice at her feet."""
    _, m, rnd = _begin(spec, lod)
    S, old, moss = L.Stones(), P.flat('#8f8d80', name='oldStatue', bands=True), G.dot('#6d7a4a')
    m.box((-1.9, -1.9, -1.0), (1.9, 1.9, 0.22), S.face, skip=('bottom',))
    m.box((-1.15, -0.95, 0.22), (1.15, 1.15, 0.75), S.dressed, skip=('bottom',))
    n = 14 if lod == 0 else 8
    M = Matrix.Translation((0, 0.15, 0.75)) @ Matrix.Diagonal((1.0, 0.78, 1.0, 1))
    # Robe, shoulders and neck turned in one, worn round; then the head, with its hair tied up.
    m.lathe([(0.0, 0), (0.78, 0), (0.74, 0.25), (0.6, 1.0), (0.5, 1.6), (0.56, 2.05), (0.6, 2.3), (0.42, 2.52), (0.17, 2.62), (0.15, 2.8), (0, 2.8)], old, n=n, M=M)
    P.ball(m, (0, 0.12, 3.8), 0.31, old, n=n, rings=6, squash=(0.9, 0.95, 1.12))
    P.ball(m, (0, 0.22, 4.17), 0.17, old, n=8, rings=4)
    for s in (-1, 1):  # sleeves, meeting over the sheaf
        m.tube([((s * 0.55, 0.12, 2.95), 0.17), ((s * 0.66, -0.2, 2.45), 0.21), ((s * 0.22, -0.62, 2.28), 0.16)], old, n=7 if lod == 0 else 5, cap_start=True, cap_end=True)
    gold = G.dot('#b89a52')
    m.tube([((0.5, -0.5, 1.72), 0.16), ((0.12, -0.6, 2.3), 0.1), ((-0.42, -0.62, 3.0), 0.24), ((-0.62, -0.62, 3.3), 0.1)], old, n=8 if lod == 0 else 5, cap_start=True, cap_end=True)
    cols = [((-1.9, -1.9, -1.0), (1.9, 1.9, 0.22)), ((-1.15, -0.95, 0), (1.15, 1.15, 3.8))]
    if lod < 2:
        m.lathe([(0, 0.24), (0.14, 0.24), (0.3, 0.46), (0.26, 0.46), (0.2, 0.4), (0, 0.4)], G.dot('#3f5a5e'), n=12, M=Matrix.Translation((0, -1.4, 0)))
        P.ball(m, (0, -1.4, 0.43), 0.22, G.dot('#f0ebdd'), n=10, rings=4, squash=(1, 1, 0.55))
    if lod == 0:
        for k in range(9):
            t = rnd.uniform(-0.9, 0.9)
            G.leaf(m, (-0.5 + t * 0.12, -0.62, 3.05), (math.cos(2.2 + t), -0.35, 0), 0.5, 0.05, gold, droop=0.7, rise=0.9)
        for k in range(10):
            x, y = rnd.choice((-1, 1)) * rnd.uniform(1.0, 1.8), rnd.uniform(-1.7, 1.7)
            P.ball(m, (x, y, 0.22), rnd.uniform(0.12, 0.24), moss, n=7, rings=4, squash=(1, 1, 0.3))
        for s in (-1, 1):  # incense in a pot, and sheaves left by others
            P.jar(m, (s * 0.62, -1.4, 0.22), scale=0.28, body='#3f4a52')
            for k in range(7):
                a = k * 0.9
                G.leaf(m, (s * 1.45, -1.3, 0.24), (math.cos(a), math.sin(a), 0), 0.55, 0.06, gold, droop=0.5, rise=1.3)
    return L._out(m, cols, 4.4)


def rain_stele(spec, lod=0):
    """The prayer for rain: a tall slab on a stone tortoise's back under its own small roof, three steps up to it."""
    look, m, rnd = _begin(spec, lod)
    S, old = L.Stones(), P.flat('#7f8078', name='oldStele', bands=True)
    cols = []
    for k, (h, z) in enumerate(((3.6, 0.2), (3.2, 0.4), (2.8, 0.6))):
        m.box((-h, -h, -1.0 if k == 0 else z - 0.25), (h, h, z), S.dressed if k == 2 else S.face, skip=('bottom',))
        cols.append(((-h, -h, -1.0), (h, h, z)))
    z = 0.6
    n = 14 if lod == 0 else 8
    P.ball(m, (0, 0.1, z + 0.28), 1.0, old, n=n, rings=6, squash=(1.05, 1.35, 0.62))  # the shell
    m.tube([((0, -1.1, z + 0.35), 0.3), ((0, -1.65, z + 0.5), 0.24), ((0, -1.95, z + 0.72), 0.26), ((0, -2.2, z + 0.7), 0.14)], old, n=8 if lod == 0 else 5, cap_end=True)
    for sx in (-1, 1):
        for sy in (-1, 1):
            P.ball(m, (sx * 0.95, 0.1 + sy * 0.85, z + 0.12), 0.34, old, n=8, rings=4, squash=(1, 1.2, 0.6))
    m.taper((0, 0.1), z + 0.6, z + 3.5, (1.5, 0.42), (1.36, 0.36), old)
    m.lathe([(0.68, -0.2), (0.68, 0.2), (0, 0.2)], old, n=16, smooth=False, M=Matrix.Translation((0, 0.1, z + 3.5)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    m.lathe([(0.68, 0.2), (0.68, -0.2), (0, -0.2)], old, n=16, smooth=False, M=Matrix.Translation((0, 0.1, z + 3.5)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    cols.append(((-1.0, -2.2, z), (1.0, 1.4, 4.6)))
    if lod == 0:  # lines of an old hand, cut shallow: columns of strokes, no word anybody could take from us
        cut = G.dot('#4b4c46')
        for c in range(5):
            x, y = 0.5 - 0.25 * c, 0.0
            for r in range(11 - (c == 4) * 4):
                zz = z + 3.25 - 0.22 * r
                y = 0.1 - 0.21 + 0.03 * (zz - z - 0.6) / 2.9 - 0.008
                for _ in range(3):
                    dx, dz, along = rnd.uniform(-0.05, 0.05), rnd.uniform(-0.06, 0.06), rnd.random() < 0.6
                    a, b = (0.05, 0.011) if along else (0.011, 0.055)
                    m.box((x + dx - a, y - 0.006, zz + dz - b), (x + dx + a, y + 0.02, zz + dz + b), cut)
    e, H = 2.25, 5.5
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * e - 0.15, sy * e - 0.15, z), (sx * e + 0.15, sy * e + 0.15, H), look.frame['Z'], skip=('bottom',))
            cols.append(((sx * e - 0.18, sy * e - 0.18, z), (sx * e + 0.18, sy * e + 0.18, H)))
            if lod == 0:
                P.foot(m, sx * e, sy * e, z, S.dark, size=0.26, height=0.22)
    for s in (-1, 1):
        m.box((-e - 0.3, s * e - 0.1, H - 0.35), (e + 0.3, s * e + 0.1, H - 0.05), look.frame['X'])
        m.box((s * e - 0.1, -e - 0.3, H - 0.35), (s * e + 0.1, e + 0.3, H - 0.05), look.frame['Y'])
    top = L._hip(m, look, (0, 0), (e, e), H, 1.15, 1.7, lod, lift=0.5, horn=0.9)
    if lod < 2:  # a bowl to catch the rain it asks for
        m.lathe([(0, z), (0.32, z), (0.5, z + 0.42), (0.44, z + 0.42), (0.3, z + 0.2), (0, z + 0.2)], S.dark, n=12, M=Matrix.Translation((1.7, -1.9, 0)))
    return L._out(m, cols, top + 0.6)


def willow_bough(spec, lod=0):
    """Grandmother Willow's lowest bough, held up by two forked props, red and white ribbons all along it; a stone kerb about
    her roots. The tree itself is grown there by Unity."""
    _, m, rnd = _begin(spec, lod)
    S, bark, prop = L.Stones(), P.timber('#6a5842'), P.timber(OLD)
    r, n = 2.7, 18 if lod == 0 else 10
    for k in range(n):  # the kerb, open to the front
        a, b = (2 * math.pi * (k + q) / n - math.pi / 2 for q in (0.03, 0.97))
        if k in (0, n - 1):
            continue
        h = 0.34 + rnd.uniform(-0.04, 0.05)
        v = [(q * math.cos(t), q * math.sin(t), z) for z in (-0.6, h) for q, t in ((r, a), (r + 0.45, a), (r + 0.45, b), (r, b))]
        m.add(v, [(4, 5, 6, 7), (1, 2, 6, 5), (0, 4, 7, 3), (0, 1, 5, 4), (2, 3, 7, 6)], S.dark, smooth=False, hint=lambda c, o=Vector(((r + .22) * math.cos((a + b) / 2), (r + .22) * math.sin((a + b) / 2), 0)): c - o)
    line = [(0.3, 0.0, 2.3), (1.9, -0.6, 2.75), (3.6, -1.1, 2.65), (5.4, -1.35, 2.7), (7.0, -1.25, 3.0), (8.2, -0.95, 3.5)]
    m.tube([(p, q) for p, q in zip(line, (0.42, 0.34, 0.28, 0.22, 0.15, 0.05))], bark['X'], n=9 if lod == 0 else 5, cap_end=True)
    cols = [((-0.9, -0.9, 0), (0.9, 0.9, 3))]
    for x, y, top in ((3.6, -1.1, 2.42), (6.3, -1.32, 2.62)):
        m.box((x - 0.35, y - 0.35, -0.5), (x + 0.35, y + 0.35, 0.16), S.dressed, skip=('bottom',))
        P.pole(m, (x, y, 0.1), (x, y, top - 0.35), 0.12, prop['Z'], n=7)
        for s in (-1, 1):
            m.strut((x, y, top - 0.45), (x, y + s * 0.34, top + 0.18), 0.13, 0.13, prop['Z'])
        cols.append(((x - 0.35, y - 0.35, -0.5), (x + 0.35, y + 0.35, 2.4)))
    if lod < 2:  # ribbons: red for a wedding, white for a wish
        red, white = G.dot('#a8382c'), G.dot('#e9e2d0')
        for k in range(46 if lod == 0 else 14):
            t = rnd.uniform(0.35, 4.6)
            i = int(t)
            p = Vector(line[i]).lerp(Vector(line[i + 1]), t - i)
            long, yaw, w = rnd.uniform(0.5, 1.15), rnd.uniform(0, math.pi), 0.045
            side, sway = Vector((math.cos(yaw), math.sin(yaw), 0)) * w, Vector((rnd.uniform(-0.12, 0.12), rnd.uniform(-0.12, 0.12), 0))
            top = p - Vector((0, 0, 0.12))
            v = []
            for q in (0, 0.5, 1.0):
                c = top - Vector((0, 0, long * q)) + sway * (q * q)
                v += [c - side, c + side]
            G.sheet(m, v, [(0, 1, 3, 2), (2, 3, 5, 4)], red if rnd.random() < 0.7 else white)
    if lod == 0:
        for k in range(5):
            P.jar(m, (-0.9 + 0.4 * k, -r - 0.1, 0.0), scale=0.2, body=('#3f4a52', '#5a2f24')[k % 2])
    return L._out(m, cols, 3.6)


def sunken_ferry(spec, lod=0):
    """A river ferry that went down in the shallows: the bow up on the mud, ribs showing where the planks have gone, its mast over."""
    _, m, rnd = _begin(spec, lod)
    wood, rib = P.timber(WET), P.timber('#3c352c')
    lay = Matrix.Translation((0, 0.3, 0.15)) @ kit.rot_z(8) @ Matrix.Rotation(0.2, 4, 'Y') @ Matrix.Rotation(-0.16, 4, 'X')
    L2, n = 4.9, 12
    def half(t):  # along the keel, -1 the sunk stern to 1 the bow
        return 1.65 * (1 - abs(t) ** 3.2 * 0.75)
    def sheer(t):
        return 1.0 + 0.5 * t * t
    for s in (-1, 1):
        for row in range(3):
            for k in range(n):
                t0, t1 = -1 + 2 * k / n, -1 + 2 * (k + 1) / n
                if lod == 0 and rnd.random() < (0.1, 0.18, 0.4)[row]:
                    continue  # a plank gone
                q0, q1 = row / 3 + 0.015, (row + 1) / 3 - 0.015
                v = []
                for t in (t0, t1):
                    for q in (q0, q1):
                        out = half(t) * (0.62 + 0.38 * q)
                        v += [(t * L2, s * out, sheer(t) * q), (t * L2, s * (out - 0.09), sheer(t) * q)]
                m.add(v, [(0, 4, 6, 2), (1, 5, 7, 3), (2, 6, 7, 3), (0, 1, 3, 2), (4, 5, 7, 6)], wood['X'], smooth=False, M=lay,
                      hint=lambda c, c0=sum((Vector(p) for p in v), Vector()) / 8: c - c0)
    m.box((-L2 + 0.3, -0.95, -0.05), (L2 - 0.5, 0.95, 0.04), wood['X'], M=lay)
    if lod < 2:
        for k in range(8):
            t = -0.85 + 1.7 * k / 7
            for s in (-1, 1):
                P.pole(m, tuple(lay @ Vector((t * L2, s * half(t) * 0.55, 0))), tuple(lay @ Vector((t * L2, s * (half(t) - 0.12), sheer(t) * rnd.uniform(0.95, 1.35)))), 0.07, rib['Z'], n=4)
        P.pole(m, tuple(lay @ Vector((0.9, 0, 0))), tuple(lay @ Vector((0.4, 4.4, 1.9))), 0.1, rib['Z'], n=6)
    if lod == 0:
        P.crate(m, (-0.4, -0.4, 0), (0.4, 0.4, 0.7), P.timber(OLD)['X'], rib['Z'], M=Matrix.Translation((2.4, -2.6, -0.1)) @ Matrix.Rotation(0.35, 4, 'Y'))
        for k in range(8):  # what grows on it now
            t = rnd.uniform(-0.9, 0.5)
            p = lay @ Vector((t * L2, rnd.choice((-1, 1)) * half(t) * 0.95, sheer(t)))
            G.leaf(m, tuple(p), (rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0), 0.7, 0.09, G.dot('#5f7a4a'), droop=1.4, rise=0.4)
    return L._out(m, [((-4.6, -1.5, -0.5), (4.6, 1.9, 1.3))], 2.6)


BUILDINGS = [
    ('waterMill', 8.6, 9.0, {'land': 'mill'}),
    ('silentMill', 8.6, 9.0, {'land': 'mill', 'silent': True}),
    ('millWheel', 5.0, 2.0, {'land': 'millWheel'}),
    ('stiltHouseA', 7.0, 7.0, {'land': 'stiltHouse'}),
    ('stiltHouseB', 8.6, 7.8, {'land': 'stiltHouse', 'big': True}),
    ('lakePagoda', 13.0, 13.0, {'land': 'lakePagoda'}),
    ('riceMother', 4.0, 4.0, {'land': 'riceMother'}),
    ('rainStele', 7.4, 7.4, {'land': 'rainStele'}),
    ('willowBough', 9.0, 9.0, {'land': 'willowBough'}),
    ('sunkenFerry', 10.0, 5.0, {'land': 'sunkenFerry'}),
]
L.RECIPES.update({'mill': mill, 'millWheel': mill_wheel, 'stiltHouse': stilt_house, 'lakePagoda': lake_pagoda, 'riceMother': rice_mother, 'rainStele': rain_stele, 'willowBough': willow_bough,
                  'sunkenFerry': sunken_ferry})
