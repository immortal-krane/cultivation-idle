"""The country outside Cloudrest's wall, from the same parts, colours and sizes as the city's kits (kits.py): thatched
farmhouses, hunters' log cabins, miners' stone cottages, and what stands about them (barns, sheds, raised granaries,
roadside shrines, a village's earth wall and gate, a watch platform, the mouth of a mine), with the small things of a
working yard (fences, stacks of wood and straw, racks of fish, hides and nets, an ore cart).

HOUSES are residences (kits.residence) with walls and roofs of their own; BUILDINGS are landmarks (landmark recipes:
(spec, lod) to (model, sockets with 'cols')); YARD are street props. Unity puts them out in FoothillsVillages.cs.
Front to -Y, heights from the ground, as everywhere in the kits.
"""
import math
import random

import bmesh
from mathutils import Matrix, Vector

import kit
import parts as P
import kits
import landmarks as L

ROCK = '#868b82'
STRAW = '#b39c68'


# -- houses: name, w, d, storeys, wealth, roof, and their own walls and roof ------------------------------------

def _h(walls, thatch, porch=True):
    return {'walls': walls, 'thatch': thatch, 'porch': porch}


HOUSES = [
    ('farmHouseA', 8.4, 5.6, 1, 0, 'hip', _h('earth', True)),
    ('farmHouseB', 10.4, 6.0, 1, 0, 'gable', _h('earth', True)),
    ('farmHouseC', 12.4, 6.4, 1, 0, 'hip', _h('earth', True)),
    ('farmHouseD', 6.4, 5.0, 1, 0, 'gable', _h('earth', True, False)),
    ('farmHouseE', 9.4, 5.8, 1, 0, 'gable', _h('plaster', False)),
    ('cabinA', 8.4, 5.6, 1, 0, 'gable', _h('log', True)),
    ('cabinB', 6.4, 5.0, 1, 0, 'gable', _h('log', True, False)),
    ('cabinC', 10.4, 6.0, 1, 0, 'gable', _h('log', False)),
    ('minerA', 8.4, 5.6, 1, 0, 'gable', _h('stone', False, False)),
    ('minerB', 6.4, 5.0, 1, 0, 'gable', _h('stone', True, False)),
    ('minerC', 10.4, 6.0, 1, 0, 'gable', _h('stone', False)),
]


# -- shapes ------------------------------------------------------------------------------------------------

def _look(wealth):
    look = kits.Look(wealth)
    look.straw = kits.OLD_THATCH
    return look


def _straw():
    return kit.painted('straw', STRAW, scale=9, depth=0.2, grain='Z')


def _gable_roof(m, look, half_w, half_d, z, lod, thatch=True, reach=0.8, rise=None, at=(0, 0), wall=None):
    """Two slopes over a frame whose beam top is at z; returns the ridge height."""
    ry = half_d + reach
    rise = rise or 0.55 * ry + 0.2
    eave = P.eave_for(z, half_d, ry, rise)
    under = P.roof(m, (half_w + 0.4, ry), (half_w + 0.4, 0), eave, eave + rise, look.roof(1, thatch), sides='FB', at=at, lift=0.0, cover='courses',
                   courses=3 if thatch and lod == 0 else 1, horns=False, ornate=False)
    if wall:
        for s in (-1, 1):
            P.gable(m, s * half_w, half_d, z - 0.02, under, wall, wood=look.frame if lod == 0 else None, face=s)
    return eave + rise


def _rock(m, rnd, at, size, mat):
    """A boulder: a rough ball with flat faces, no two the same."""
    prof = [(0, -1), (0.75, -0.7), (1.0, -0.1), (0.8, 0.55), (0.4, 0.9), (0, 1)]
    prof = [(r * rnd.uniform(0.86, 1.1) if r else 0, z * rnd.uniform(0.9, 1.05)) for r, z in prof]
    M = (Matrix.Translation(at) @ kit.rot_z(rnd.uniform(0, 360)) @ Matrix.Rotation(rnd.uniform(-0.22, 0.22), 4, 'X')
         @ Matrix.Diagonal((size[0], size[1], size[2], 1)))
    m.lathe(prof, mat, n=7, smooth=False, M=M)


def _rockmat():
    return kit.painted('crag' + ROCK.lstrip('#'), ROCK, scale=2.2, depth=0.16)


def _stack(m, x0, x1, y0, y1, z, rows):
    """Split logs stacked between two stakes, their ends showing."""
    wood, r = P.timber('#8a6238'), 0.085
    ends = kit.painted('logEnd', '#b98f5c', scale=9, depth=0.2)
    n = max(2, int((x1 - x0) / (2 * r)))
    for j in range(rows):
        for i in range(n - (j % 2)):
            x, zz = x0 + r * (1 + (j % 2)) + i * 2 * r, z + r + j * r * 1.74
            m.tube([((x, y0, zz), r), ((x, y1, zz), r)], wood['Y'], n=6, smooth=False, side_ref=(0, 0, 1))
            for y, s in ((y0, -1), (y1, 1)):
                ring = [Vector((x + r * math.cos(a), y, zz + r * math.sin(a))) for a in (math.pi * k / 3 for k in range(6))]
                m.add(ring, [(0, 1, 2, 3), (3, 4, 5, 0)], ends, smooth=False, hint=(0, s, 0))


# -- buildings -----------------------------------------------------------------------------------------------

def barn(spec, lod=0):
    """A hay barn: rammed earth at the back and sides, a timber front open in two bays of three, straw heaped inside."""
    look, m, rnd = _look(0), kit.Model(L._name(spec, lod)), random.Random(spec['seed'])
    w, d, z, H = spec['w'] / 2, spec['d'] / 2, 0.22, 3.3
    m.box((-w - 0.25, -d - 0.25, -0.8), (w + 0.25, d + 0.25, z), look.stone, skip=('bottom',))
    third = 2 * w / 3
    P.shell(m, -w, w, -d, d, z, H, look.wall, look.frame, open_sides='F', post=0.15, round_posts=False, beam=0.26,
            posts_x=[-w + third, w - third], posts_y=[0], sill=lod == 0)
    m.box((w - third, -d, z), (w, -d + 0.12, H - 0.2), P.timber(P.WOOD)['Z'], skip=('bottom',))  # the boarded bay
    if lod == 0:
        for k in range(1, 7):
            x = w - third + third * k / 7
            m.box((x - 0.02, -d - 0.025, z), (x + 0.02, -d, H - 0.2), look.frame['Z'], skip=('bottom',))
        st = _straw()
        for x, y, r, h in ((-w + 1.3, d - 1.4, 1.25, 1.9), (-w + 3.0, d - 1.2, 1.0, 1.3), (0.3, d - 1.1, 0.9, 1.0)):
            m.lathe([(r, z), (r * 0.96, z + h * 0.45), (r * 0.55, z + h * 0.85), (0, z + h)], st, n=10)
        P.ladder(m, (w - third - 0.5, -d + 1.5, z), (w - third - 0.5, d - 0.8, H - 0.1), 0.5, look.wood, rungs=8)
        for k in range(3):
            P.sack(m, kit.painted('sackc2b28a', '#c2b28a', scale=6, depth=0.15),
                   M=Matrix.Translation((w - 0.7 - 0.62 * k, d - 0.6, z)) @ Matrix.Rotation(rnd.uniform(-0.1, 0.1), 4, 'X'))
        for x in (-w + third, w - third):
            for s in (-1, 1):
                m.strut((x, -d, H - 0.95), (x + s * 0.75, -d, H - 0.2), 0.1, 0.1, look.frame['X'])
    top = _gable_roof(m, look, w, d, H, lod, wall=look.wall)
    cols = [((-w - .25, -d - .25, -.8), (w + .25, d + .25, z)), ((-w, d - .2, z), (w, d, H)), ((-w, -d, z), (-w + .2, d, H)), ((w - .2, -d, z), (w, d, H)),
            ((w - third, -d, z), (w, -d + .15, H)), ((-w + .2, d - 2.4, z), (1.2, d - .2, z + 1.3)), ((-w + third - .15, -d, z), (-w + third + .15, -d + .3, H))]
    return L._out(m, cols, top)


def shed(spec, lod=0):
    """An open lean-to: a plank back and sides, a slope of thatch, cut wood and tools under it."""
    look, m = _look(0), kit.Model(L._name(spec, lod))
    w, d, wood = spec['w'] / 2, spec['d'] / 2, P.timber(P.WOOD)
    for x in (-w, 0, w):
        for y, h in ((-d, 2.15), (d, 2.85)):
            if x == 0 and y == d:
                continue
            m.box((x - 0.08, y - 0.08, -0.6), (x + 0.08, y + 0.08, h), look.frame['Z'], skip=('bottom',))
    m.box((-w, d - 0.04, 0.05), (w, d + 0.02, 2.7), wood['X'])
    for s in (-1, 1):
        m.box((min(s * w, s * w - s * 0.05), -d + 0.9, 0.05), (max(s * w, s * w - s * 0.05), d, 2.2), wood['Y'])
    m.box((-w - 0.1, -d - 0.07, 2.1), (w + 0.1, -d + 0.07, 2.25), look.frame['X'])
    P.roof(m, (w + 0.35, 2 * d + 0.6), (w + 0.35, 0), 2.1, 3.05, look.roof(1, True), sides='F', at=(0, d + 0.12), lift=0.0, curve=1.05, cover='courses',
           courses=3 if lod == 0 else 1, horns=False)
    if lod == 0:
        _stack(m, -w + 0.3, w * 0.25, d - 0.75, d - 0.15, 0.0, 6)
        for k, x in enumerate((w * 0.45, w * 0.65, w * 0.85)):  # hoe, spade and rake against the back
            P.pole(m, (x, d - 0.5, 0), (x + 0.05, d - 0.1, 1.75), 0.022, wood['Z'], n=5)
            m.box((x - 0.09 - 0.05 * k, d - 0.56, 0), (x + 0.09 + 0.05 * k, d - 0.5, 0.2 - 0.04 * k), P.flat('#3a3633', name='hoopIron'))
    elif lod == 1:
        m.box((-w + 0.3, d - 0.75, 0), (w * 0.25, d - 0.15, 0.9), wood['X'])
    cols = [((-w, d - .1, 0), (w, d + .1, 2.7)), ((-w - .1, -d + .9, 0), (-w + .1, d, 2.4)), ((w - .1, -d + .9, 0), (w + .1, d, 2.4)),
            ((-w + .3, d - .8, 0), (w * .25, d, .95))]
    return L._out(m, cols, 3.05)


def store(spec, lod=0):
    """A granary raised off the damp on stone-footed posts: plank walls, a deep thatch, a ladder to its door.
    `open`: a real doorway, with steps in the ladder's place (granary.py)."""
    opens = spec.get('open') and lod < 2
    look, m, wood = _look(0), kit.Model(L._name(spec, lod)), P.timber(P.WOOD)
    a, f, H = spec['w'] / 2 - 0.4, 1.15, 3.35
    at = [(x, y) for x in (-a + 0.2, a - 0.2) for y in (-a + 0.2, a - 0.2)]
    for x, y in at:
        m.box((x - 0.13, y - 0.13, -0.5), (x + 0.13, y + 0.13, f), look.frame['Z'], skip=('bottom',))
        if lod == 0:
            P.foot(m, x, y, -0.1, look.stone_dark, size=0.24, height=0.3)
            m.lathe([(0.1, f - 0.3), (0.34, f - 0.24), (0.34, f - 0.18), (0.1, f - 0.14)], look.stone_dark, n=10,
                    M=Matrix.Translation((x, y, 0)))  # a stone collar no rat climbs past
    if opens:
        import granary
        walls = granary.way_up(m, look, wood, a, f, H, lod)
    else:
        m.box((-a - 0.25, -a - 0.25, f), (a + 0.25, a + 0.25, f + 0.14), wood['X'])
    P.shell(m, -a, a, -a, a, f + 0.14, H, wood['X'], look.frame, post=0.11, round_posts=False, beam=0.2, sill=lod == 0,
            doorway=(0.0, granary.DOOR, granary.HEAD - f - 0.14) if opens else None)
    if lod < 2 and not opens:
        P.panel(m, look.door, (0, -a - 0.01, f + 0.14 + 0.85), 0.95, 1.6, depth=0.06)
    if lod == 0:
        if not opens:
            P.ladder(m, (0, -a - 1.15, 0), (0, -a - 0.25, f + 0.14), 0.7, look.wood, rungs=4)
        for y in (-a + 0.6, 0, a - 0.6):
            for s in (-1, 1):
                m.box((min(s * a, s * (a + 0.05)), y - 0.04, f + 0.2), (max(s * a, s * (a + 0.05)), y + 0.04, H - 0.2), look.frame['Z'])
    ry = a + 0.95
    rise = 0.75 * ry + 0.2
    eave = P.eave_for(H, a, ry, rise)
    P.roof(m, (ry, ry), (0.35, 0), eave, eave + rise, look.roof(1, True), sides='FBLR', lift=0.12, cover='courses', courses=4 if lod == 0 else 1, horns=False)
    posts = [((x - .16, y - .16, 0), (x + .16, y + .16, f)) for x, y in at]
    if opens:
        return L._out(m, walls + posts, eave + rise, **granary.sockets(a, H))
    return L._out(m, [((-a, -a, f), (a, a, H))] + posts, eave + rise)


def road_shrine(spec, lod=0):
    """A small shrine at the roadside: a stone block, an open-fronted box with the earth god's tablet, a tiled roof."""
    S, look, m = L.Stones(), _look(1), kit.Model(L._name(spec, lod))
    look.tile = P.TILE
    m.box((-1.1, -1.1, -0.6), (1.1, 1.0, 0.18), S.dressed, skip=('bottom',))
    m.box((-0.75, -0.45, 0.18), (0.75, 0.75, 0.85), S.face, skip=('bottom',))
    m.box((-0.82, -0.52, 0.85), (0.82, 0.82, 0.95), S.dark)
    red, z, h = P.timber(P.RED), 0.95, 2.0
    m.box((-0.62, 0.5, z), (0.62, 0.58, h), look.wall)
    for s in (-1, 1):
        m.box((min(s * 0.55, s * 0.62), -0.3, z), (max(s * 0.55, s * 0.62), 0.58, h), look.wall)
        for y in (-0.34, 0.56):
            m.box((s * 0.62 - 0.05, y - 0.05, z), (s * 0.62 + 0.05, y + 0.05, h), red['Z'])
    m.box((-0.72, -0.42, h), (0.72, 0.66, h + 0.1), red['X'])
    if lod == 0:
        tab = kit.decal('kitTablet', P.RED_DARK, P.board(P.RED_DARK))
        P.panel(m, tab, (0, 0.44, z + 0.5), 0.42, 0.72, depth=0.05)
        for x in (-0.32, 0.32):
            P.jar(m, (x, 0.1, z), scale=0.22, body='#3f4a52')
        for k in range(3):
            P.ball(m, (-0.1 + 0.1 * k, -0.02, z + 0.05), 0.05, P.flat(kits.FRUIT[k % 2]), n=6, rings=4)
        m.lathe([(0, 0.18), (0.2, 0.18), (0.24, 0.42), (0.2, 0.46), (0.17, 0.4), (0, 0.4)], S.dark, n=10, M=Matrix.Translation((0, -0.8, 0)))
        for k in (-1, 0, 1):
            P.pole(m, (0.05 * k, -0.8, 0.38), (0.07 * k, -0.8, 0.78), 0.012, P.timber(P.RED)['Z'], n=4)
    P.roof(m, (1.15, 0.95), (0.62, 0), h + 0.02, h + 0.72, look.roof(1), sides='FBLR', at=(0, 0.12), lift=0.14, cover='courses', courses=1,
           horns=lod < 2, horn=0.4, ornate=lod < 2)
    return L._out(m, [((-1.1, -1.1, -.6), (1.1, 1.0, .18)), ((-.82, -.52, .18), (.82, .82, 2.1))], h + 0.8)


def village_wall(spec, lod=0):
    """One length of a village's wall: rubble at the foot, rammed earth, a tiled cap; its foot goes on into falling ground."""
    look, m = _look(0), kit.Model(L._name(spec, lod))
    w, t, H = spec['w'] / 2, spec['d'] / 2, 2.7
    m.box((-w, -t, -3.0), (w, t, 0.9), look.stone, skip=('bottom',))
    if lod == 0:
        m.box((-w, -t - 0.05, 0.82), (w, t + 0.05, 0.94), look.stone_dark)
    m.taper((0, 0), 0.9, H, (2 * w, 2 * t - 0.1), (2 * w, 2 * t - 0.26), look.wall, skip=('bottom', 'top'))
    look.tile = P.TILE
    mats = look.roof(1)
    P.roof(m, (w + 0.02, t + 0.28), (w + 0.02, 0), H - 0.06, H + 0.42, mats, sides='FB', lift=0.0, curve=1.15, cover='courses', courses=1, horns=False, ornate=False)
    if lod < 2:
        m.box((-w, -0.1, H + 0.36), (w, 0.1, H + 0.54), mats['ridge'])
    return L._out(m, [((-w, -t, -3), (w, t, H + .4))], H + 0.5)


def village_gate(spec, lod=0):
    """A village's gatehouse: earth piers either side of the road, a timber loft over it, a tiled hip roof, the leaves folded back."""
    look, m = _look(1), kit.Model(L._name(spec, lod))
    look.tile = P.TILE
    earth, stone = P.flat(kits.EARTH, bands=True), P.stone(0.7, 0.32, hexcol='#8a857a')
    w, d, g, H = spec['w'] / 2, spec['d'] / 2, 2.8, 3.9
    cols = []
    for s in (-1, 1):
        x0, x1 = sorted((s * g, s * w))
        m.box((x0, -d, -2.0), (x1, d, 0.95), stone, skip=('bottom',))
        m.box((x0 + 0.06, -d + 0.06, 0.95), (x1 - 0.06, d - 0.06, H), earth, skip=('bottom', 'top'))
        cols.append(((x0, -d, -2), (x1, d, H)))
        for x in (s * g, s * w):
            for y in (-d, d):
                m.box((x - 0.15, y - 0.15, -0.5), (x + 0.15, y + 0.15, H), look.frame['Z'], skip=('bottom',))
        if lod < 2:
            P.panel(m, look.door, (s * (g - 0.01), 0.1, 1.75), 2.5, 3.3, face=-s * 90, depth=0.09)
    for y in (-d, d):
        m.box((-w - 0.2, y - 0.16, H - 0.3), (w + 0.2, y + 0.16, H), look.frame['X'])
    m.box((-w + 0.05, -d + 0.1, H - 0.14), (w - 0.05, d - 0.1, H + 0.02), look.wood['Y'])  # the loft's floor
    a, b, T, n = w - 0.35, d - 0.3, H + 1.75, 4
    xs = [-a + 2 * a * i / n for i in range(1, n)]
    P.shell(m, -a, a, -b, b, H, T, look.wall, look.frame, post=0.12, round_posts=False, beam=0.2, posts_x=xs, sill=lod == 0)
    if lod < 2:
        for i in range(n):
            for face, y in ((0, -b - 0.02), (180, b + 0.02)):
                P.panel(m, look.window, (-a + 2 * a * (i + 0.5) / n, y, H + 0.95), 1.15, 0.85, face=face)
    if lod == 0:
        P.panel(m, look.sign, (0, -d - 0.17, H - 0.1), 2.6, 0.75, depth=0.1)
        for x in (-g + 0.55, g - 0.55):
            P.lantern(m, (x, -d - 0.25, H - 0.25), r=0.26, paper=kits.LANTERN_RED)
        for x in (-g, g):
            for s in (-1, 1):
                m.strut((x, s * d, H - 1.1), (x - math.copysign(0.8, x), s * d, H - 0.3), 0.12, 0.12, look.frame['X'])
    top = L._hip(m, look, (0, 0), (a, b), T, 1.05, 1.5, max(lod, 1), lift=0.32, horn=0.9)
    cols.append(((-g, -d, H - .2), (g, d, T)))
    return L._out(m, cols, top)


def watch(spec, lod=0):
    """A lookout platform on four raking posts, thatched, with a ladder and a gong: the village watches the wild ground from it."""
    look, m, wood = _look(0), kit.Model(L._name(spec, lod)), P.timber(P.WOOD)
    a, b, f, H = 1.75, 1.3, 4.4, 6.5
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.strut((sx * a, sy * a, -0.5), (sx * b, sy * b, H), 0.22, 0.22, look.frame['Z'])
    for z in (1.5, 2.9):
        k = a + (b - a) * z / H
        for s in (-1, 1):
            m.box((-k, s * k - 0.05, z - 0.06), (k, s * k + 0.05, z + 0.06), look.frame['X'])
            m.box((s * k - 0.05, -k, z - 0.06), (s * k + 0.05, k, z + 0.06), look.frame['Y'])
    m.box((-b - 0.45, -b - 0.45, f - 0.14), (b + 0.45, b + 0.45, f), wood['X'])
    if lod < 2:
        e = b + 0.38
        for p, q in (((-e, -e), (e, -e)), ((-e, e), (e, e)), ((-e, -e), (-e, e)), ((e, -e), (e, e))):
            if lod == 0:
                P.railing(m, p, q, f, look.frame, height=0.85, posts=1)
            else:
                m.strut((p[0], p[1], f + 0.85), (q[0], q[1], f + 0.85), 0.09, 0.09, look.frame['X'])
    if lod == 0:
        P.ladder(m, (0.5, -a - 0.9, 0), (0.5, -b - 0.45, f + 0.3), 0.6, look.wood, rungs=12)
        P.pole(m, (-0.4, -b, f + 1.9), (0.4, -b, f + 1.9), 0.03, wood['X'], n=5)
        m.lathe([(0, -0.03), (0.28, -0.03), (0.3, 0.05), (0, 0.04)], P.flat(P.BRASS, name='gong'), n=14,
                M=Matrix.Translation((0, -b, f + 1.5)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    ry = b + 0.85
    P.roof(m, (ry, ry), (0.15, 0.15), H - 0.3, H + 1.15, look.roof(1, True), sides='FBLR', lift=0.1, cover='courses', courses=3 if lod == 0 else 1, horns=False)
    cols = [((s * a - .25, t * a - .25, 0), (s * a + .25, t * a + .25, 2.5)) for s in (-1, 1) for t in (-1, 1)]
    return L._out(m, cols + [((-b - .45, -b - .45, f - .14), (b + .45, b + .45, f))], H + 1.2)


BOULDERS = ((-3.9, 0.6, 1.2, 2.5, 2.4, 2.9), (3.9, 0.8, 1.0, 2.5, 2.6, 3.1), (-2.0, 2.6, 4.0, 2.9, 2.6, 2.3), (2.2, 2.8, 4.1, 2.8, 2.6, 2.2), (0.1, 2.2, 4.6, 2.2, 1.9, 1.7),
            (-6.2, 1.9, 0.4, 2.2, 2.4, 2.1), (6.3, 2.1, 0.3, 2.3, 2.6, 2.3), (-4.6, 3.6, 3.0, 2.8, 2.6, 3.2), (4.9, 3.8, 3.1, 2.8, 2.6, 3.3), (0, 5.6, 3.6, 4.4, 2.0, 4.0))
LOOSE = ((-5.2, -1.5, 0.1, 0.8, 0.7, 0.7), (5.3, -1.3, 0.1, 0.9, 0.8, 0.8), (-2.9, -1.4, 0.0, 0.5, 0.45, 0.45), (3.3, -1.9, 0.0, 0.4, 0.4, 0.35))


def _hollow(m, g, H, back):
    """Cuts whatever rock reaches into a passage `g` to each side, `H` high and `back` deep clean off at its walls."""
    for co, no in (((g, 0, 0), (1, 0, 0)), ((-g, 0, 0), (1, 0, 0)), ((0, 0, H), (0, 0, 1)), ((0, back, 0), (0, 1, 0))):
        bmesh.ops.bisect_plane(m.bm, geom=[*m.bm.verts, *m.bm.edges, *m.bm.faces], dist=1e-4, plane_co=co, plane_no=no)
    inside = [f for f in m.bm.faces for c in (f.calc_center_median(),) if abs(c.x) < g and c.y < back and -0.2 < c.z < H]
    bmesh.ops.delete(m.bm, geom=inside, context='FACES')


def mine(spec, lod=0):
    """The mouth of a mine in the foot of a crag: boulders round a timbered adit going back into the dark, a track out of it."""
    look, m, rnd = _look(0), kit.Model(L._name(spec, lod)), random.Random(spec['seed'])
    rock, dark, g, H, back = _rockmat(), P.flat('#231f1c', name='mineDark'), 1.45, 2.75, 3.4
    for x, y, z, sx, sy, sz in BOULDERS + (LOOSE if lod < 2 else ()):
        _rock(m, rnd, (x, y, z), (sx, sy, sz), rock)
    _hollow(m, g, H, back)
    black, turn = P.flat('#0b0b0c', name='caveDark3'), 2.0  # past here the way runs on into real black, as in places.py's caves
    front = -1.7  # the passage, inside faces only, its first metre out in front of the boulders
    for s in (-1, 1):
        for y0, y1, wall in ((front, turn, dark), (turn, back, black)):
            m.add([(s * g, y0, 0), (s * g, y1, 0), (s * g, y1, H), (s * g, y0, H)], [(0, 1, 2, 3)], wall, smooth=False, hint=(-s, 0, 0))
        m.box((min(s * g, s * (g + 0.12)), front, -0.3), (max(s * g, s * (g + 0.12)), 0.6, H), P.timber(P.WOOD)['Y'], skip=('bottom',))
    for y0, y1, roof in ((front, turn, dark), (turn, back, black)):
        m.add([(-g, y0, H), (g, y0, H), (g, y1, H), (-g, y1, H)], [(0, 1, 2, 3)], roof, smooth=False, hint=(0, 0, -1))
    m.add([(-g, back, 0), (g, back, 0), (g, back, H), (-g, back, H)], [(0, 1, 2, 3)], black, smooth=False, hint=(0, -1, 0))
    m.add([(-g, front, 0.05), (g, front, 0.05), (g, back, 0.05), (-g, back, 0.05)], [(0, 1, 2, 3)], P.flat('#3a322a', name='mineFloor'), smooth=False, hint=(0, 0, 1))
    for i, y in enumerate((front, -0.2, 1.4) if lod < 2 else (front,)):
        for s in (-1, 1):
            m.box((s * (g - 0.02) - 0.17, y - 0.17, -0.4), (s * (g - 0.02) + 0.17, y + 0.17, H), look.frame['Z'], skip=('bottom',))
        e = g + (0.75 if i == 0 else 0.1)
        m.box((-e, y - 0.2, H), (e, y + 0.2, H + 0.36), look.frame['X'])
        if i == 0 and lod == 0:
            for s in (-1, 1):
                m.strut((s * g, y, H - 0.75), (s * (g - 0.7), y, H), 0.16, 0.16, look.frame['X'])
                P.lantern(m, (s * (g + 0.5), y - 0.05, H), r=0.2, paper=kits.LANTERN_CREAM)
            P.panel(m, look.sign, (0, y - 0.21, H + 0.18), 1.5, 0.42, depth=0.06)
    if lod < 2:
        m.box((-g - 0.5, front - 0.1, H + 0.36), (g + 0.5, 0.8, H + 0.5), P.timber(P.WOOD)['X'])
    if lod == 0:
        iron, sl = P.flat('#3a3633', name='hoopIron'), P.timber('#5a4632')
        for k in range(12):
            y = back - 0.4 - k * 0.72
            m.box((-0.62, y - 0.09, 0.02), (0.62, y + 0.09, 0.1), sl['X'], skip=('bottom',))
        for s in (-1, 1):
            m.box((s * 0.42 - 0.03, back - 8.6, 0.1), (s * 0.42 + 0.03, back - 0.1, 0.17), iron, skip=('bottom',))
    cols = [((-6.5, -1, 0), (-g - .05, 5, 6)), ((g + .05, -1, 0), (6.5, 5, 6)), ((-g - .25, front, 0), (-g, 0, H)), ((g, front, 0), (g + .25, 0, H)),
            ((-g - .2, 2.2, 0), (g + .2, 5, 6)), ((-g - .8, front - .1, H), (g + .8, 3, 6.5))]
    return L._out(m, cols, 8)


BUILDINGS = [
    ('countryBarn', 9.0, 6.2, {'land': 'barn'}),
    ('countryShed', 4.6, 3.0, {'land': 'shed'}),
    ('countryStore', 4.0, 4.0, {'land': 'store'}),
    ('roadShrine', 2.2, 2.2, {'land': 'roadShrine'}),
    ('villageWall', 6.3, 1.1, {'land': 'villageWall'}),
    ('villageGate', 9.4, 3.8, {'land': 'villageGate'}),
    ('watchTower', 4.4, 4.4, {'land': 'watch'}),
    ('mineMouth', 13.0, 7.0, {'land': 'mine'}),
]
L.RECIPES.update({'barn': barn, 'shed': shed, 'store': store, 'roadShrine': road_shrine, 'villageWall': village_wall, 'villageGate': village_gate,
                  'watch': watch, 'mine': mine})


# -- what stands about a yard -----------------------------------------------------------------------------------

def _fence(m, spec):
    """Two metres of split-bamboo fence: two rails, uneven pales. Unity lays it along the ground, panel after panel."""
    rnd, wood, pale = random.Random(spec['seed']), P.timber(P.WOOD_DARK), P.timber('#9a7d4e')
    m.box((-1.05, -0.05, -0.4), (-0.95, 0.05, 1.05), wood['Z'], skip=('bottom',))
    for z in (0.32, 0.78):
        m.box((-1.0, -0.025, z), (1.0, 0.025, z + 0.05), wood['X'])
    for k in range(9):
        x = -0.84 + k * 0.21
        m.box((x - 0.035, -0.05, -0.1), (x + 0.035, -0.025, rnd.uniform(0.86, 1.02)), pale['Z'], skip=('bottom',))


def _woodpile(m, spec):
    w, wood = spec['w'] / 2, P.timber(P.WOOD_DARK)
    _stack(m, -w + 0.1, w - 0.1, -0.28, 0.28, 0.06, 6)
    for s in (-1, 1):
        m.box((s * w - 0.05, -0.05, -0.3), (s * w + 0.05, 0.05, 1.15), wood['Z'], skip=('bottom',))


def _haystack(m, spec):
    """A round stack built about a pole, its cap combed down to shed the rain."""
    st, dark = _straw(), kit.painted('strawOld', '#97825a', scale=9, depth=0.2, grain='Z')
    m.lathe([(1.15, -0.15), (1.3, 0.7), (1.22, 1.35)], st, n=14)
    m.lathe([(1.42, 1.25), (1.22, 1.42), (0.75, 2.1), (0.28, 2.65), (0.1, 2.9)], dark, n=14)
    m.lathe([(1.42, 1.25), (1.2, 1.3)], dark, n=14, hint=(0, 0, -1))
    P.pole(m, (0, 0, 2.6), (0, 0, 3.15), 0.05, P.timber(P.WOOD_DARK)['Z'])


def _sheaves(m, spec):
    """Cut sheaves stood together to dry."""
    rnd, st, band = random.Random(spec['seed']), _straw(), P.flat('#7d6536', name='strawBand')
    for x, y in ((-0.45, -0.2), (0.1, -0.35), (0.5, 0.05), (-0.1, 0.3), (-0.6, 0.35)):
        M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rnd.uniform(-0.14, 0.14), 4, 'X') @ Matrix.Rotation(rnd.uniform(-0.14, 0.14), 4, 'Y')
        m.lathe([(0.24, -0.05), (0.12, 0.55), (0.12, 0.62), (0.26, 0.98), (0.12, 1.05), (0, 1.02)], st, n=8, M=M)
        m.lathe([(0.125, 0.53), (0.15, 0.55), (0.15, 0.62), (0.125, 0.64)], band, n=8, M=M)


def _block(m, spec):
    """A chopping block with the axe left in it, and what has been split."""
    wood, iron, rnd = P.timber('#8a6238'), P.flat('#4a4744', name='axeIron'), random.Random(spec['seed'])
    ends = kit.painted('logEnd', '#b98f5c', scale=9, depth=0.2)
    m.lathe([(0.34, -0.1), (0.3, 0.1), (0.3, 0.52)], wood['Z'], n=10, smooth=False)
    m.lathe([(0.3, 0.52), (0, 0.52)], ends, n=10, hint=(0, 0, 1))
    P.pole(m, (0.05, 0, 0.62), (0.62, 0.05, 1.05), 0.022, P.timber(P.WOOD)['X'])
    m.box((-0.07, -0.02, 0.46), (0.1, 0.02, 0.72), iron)
    for k in range(5):
        a = 0.6 + k * 1.2 + rnd.uniform(-0.2, 0.2)
        c = Vector((0.75 * math.cos(a), 0.6 * math.sin(a), 0.06))
        M = Matrix.Translation(c) @ kit.rot_z(rnd.uniform(0, 180))
        m.box((-0.25, -0.07, -0.08), (0.25, 0.07, 0.04), ends, M=M, skip=('bottom',))


def _quern(m, spec):
    """A stone roller mill on its round bed."""
    st, wood = P.stone(0.6, 0.3), P.timber(P.WOOD)
    m.lathe([(0.75, -0.15), (0.7, 0.45), (0.95, 0.5), (0.95, 0.62), (0, 0.62)], st, n=16, smooth=False)
    m.lathe([(0, -0.24), (0.32, -0.24), (0.32, 0.24), (0, 0.24)], P.flat(P.STONE_DARK), n=14, sharp_rings=True,
            M=Matrix.Translation((0.48, 0, 0.94)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
    P.pole(m, (0, 0, 0.6), (0, 0, 1.25), 0.07, wood['Z'], n=8)
    P.pole(m, (-1.35, 0, 0.96), (0.85, 0, 0.94), 0.05, wood['X'], n=6)


def _fish(m, rnd, w):
    for y, z, n in ((0, 1.88, 9), (0.22, 1.23, 8)):
        for k in range(n):
            s, mat = rnd.uniform(0.8, 1.1), P.flat(rnd.choice(('#8a969a', '#a08c6a', '#75807f')))
            m.lathe([(0, -0.42), (0.05, -0.38), (0.018, -0.32), (0.065, -0.16), (0.045, -0.04), (0, 0)], mat, n=6,
                    M=Matrix.Translation((-w + 0.22 + k * (2 * w - 0.44) / (n - 1), y, z)) @ kit.rot_z(rnd.uniform(-20, 20)) @ Matrix.Diagonal((0.55 * s, 1.25 * s, s, 1)))


def _net(m, w):
    net, b = kit.decal('kitNet', '#8a7a58', P.net('#8a7a58')), 6
    at = [(i, j) for j in range(3) for i in range(b + 1)]
    fs = [(j * (b + 1) + i, j * (b + 1) + i + 1, (j + 1) * (b + 1) + i + 1, (j + 1) * (b + 1) + i) for j in range(2) for i in range(b)]
    for s in (-1, 1):
        v = [(-w + 2 * w * i / b, s * (0.05 + 0.14 * j + 0.04 * math.sin(i * 2.2 + j)), 1.92 - 0.62 * j - (0.12 * math.sin(i * 1.3) if j == 2 else 0)) for i, j in at]
        for h in (1, -1):
            m.add(v, fs, net, smooth=False, hint=(0, h, 0), uv=[(i / b * 2 * w, (2 - j) * 0.6) for i, j in at], detail=[(i / b, (2 - j) / 2) for i, j in at])
    for k in range(5):
        P.ball(m, (-w + 0.2 + k * 0.5, -0.36, 0.66 + 0.08 * (k % 2)), 0.06, P.flat('#a8643a'), n=6, rings=4)


HIDE = ((0.0, 0.62), (0.2, 0.5), (0.5, 0.6), (0.42, 0.25), (0.44, -0.2), (0.52, -0.55), (0.2, -0.45), (0, -0.62), (-0.2, -0.45), (-0.52, -0.55), (-0.44, -0.2), (-0.42, 0.25),
        (-0.5, 0.6), (-0.2, 0.5))


def _rack(m, spec):
    """Poles for drying what the household catches: fish, nets or hides."""
    rnd, wood, kind, w = random.Random(spec['seed']), P.timber(P.WOOD_DARK), spec['hung'], spec['w'] / 2
    for x in (-w, w):
        for s in (-1, 1):
            m.strut((x, s * 0.5, -0.1), (x, -s * 0.06, 2.05), 0.07, 0.07, wood['Z'])
    P.pole(m, (-w - 0.25, 0, 1.9), (w + 0.25, 0, 1.9), 0.04, wood['X'])
    if kind == 'fish':
        P.pole(m, (-w - 0.1, 0.22, 1.25), (w + 0.1, 0.22, 1.25), 0.03, wood['X'])
        _fish(m, rnd, w)
    elif kind == 'net':
        _net(m, w)
    else:  # hides laced in the frame
        P.pole(m, (-w - 0.1, -0.02, 0.42), (w + 0.1, -0.02, 0.42), 0.03, wood['X'])
        for k in range(2):
            cx, hide = -w / 2 + k * w, kit.painted(('hideA', 'hideB')[k], ('#8a6a4a', '#6e5440')[k], scale=4, depth=0.2)
            v = [Vector((cx, -0.02, 1.12))] + [Vector((cx + x, -0.02 + 0.03 * math.sin(3 * x), 1.12 + z)) for x, z in HIDE]
            for h in (1, -1):
                m.add(v, [(0, 1 + i, 1 + (i + 1) % len(HIDE)) for i in range(len(HIDE))], hide, smooth=False, hint=(0, h, 0))


def _seam():
    return kit.painted('oreSeam', '#56777a', scale=5, depth=0.2, rough=0.5)


def _ore(m, spec):
    """A heap of broken ore, dull rock with a blue-green seam in some of it."""
    rnd, rock, seam, R = random.Random(spec['seed']), _rockmat(), _seam(), spec['w'] / 2
    m.lathe([(R, -0.15), (R * 0.72, 0.3), (R * 0.28, 0.62), (0, 0.7)], kit.painted('oreDust', '#6f6a61', scale=5, depth=0.2), n=10, smooth=False)
    for k in range(22):
        a, r, s = rnd.uniform(0, 6.28), R * 0.96 * math.sqrt(rnd.random()), rnd.uniform(0.1, 0.24)
        _rock(m, rnd, (r * math.cos(a), r * math.sin(a), 0.68 * (1 - r / (R * 1.1)) + 0.03), (s, s * 0.85, s * 0.8), seam if k % 5 == 0 else rock)


def _cart(m, spec):
    """A mine's box cart on four small iron wheels, full of ore."""
    rnd, boards, iron = random.Random(spec['seed']), P.timber(P.WOOD)['X'], P.flat('#3a3633', name='hoopIron')
    for lo, hi in (((-0.75, -0.48, 0.36), (0.75, 0.48, 0.44)), ((-0.75, -0.5, 0.4), (0.75, -0.44, 1.0)), ((-0.75, 0.44, 0.4), (0.75, 0.5, 1.0)),
                   ((-0.78, -0.5, 0.4), (-0.72, 0.5, 1.0)), ((0.72, -0.5, 0.4), (0.78, 0.5, 1.0))):
        m.box(lo, hi, boards)
    for x in (-0.74, 0, 0.74):
        for s in (-1, 1):
            m.box((x - 0.04, min(s * 0.49, s * 0.53), 0.34), (x + 0.04, max(s * 0.49, s * 0.53), 1.03), iron)
    for x in (-0.45, 0.45):
        P.pole(m, (x, -0.48, 0.25), (x, 0.48, 0.25), 0.04, iron)
        for s in (-1, 1):
            m.lathe([(0, -0.04), (0.22, -0.04), (0.22, 0.04), (0, 0.04)], iron, n=12, sharp_rings=True,
                    M=Matrix.Translation((x, s * 0.42, 0.25)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    rock, seam = _rockmat(), _seam()
    for k in range(16):
        s = rnd.uniform(0.14, 0.24)
        _rock(m, rnd, (rnd.uniform(-0.55, 0.55), rnd.uniform(-0.3, 0.3), rnd.uniform(0.85, 1.05)), (s, s, s * 0.8), seam if k % 4 == 0 else rock)


def _trough(m, spec):
    wood, w = P.timber(P.WOOD_DARK), spec['w'] / 2
    m.box((-w, -0.3, 0.12), (w, 0.3, 0.2), wood['X'])
    for s in (-1, 1):
        m.box((-w, min(s * 0.24, s * 0.3), 0.2), (w, max(s * 0.24, s * 0.3), 0.52), wood['X'])
        m.box((min(s * w, s * (w - 0.07)), -0.24, 0.2), (max(s * w, s * (w - 0.07)), 0.24, 0.52), wood['Y'])
        m.box((s * w * 0.7 - 0.07, -0.34, -0.2), (s * w * 0.7 + 0.07, 0.34, 0.12), wood['Y'], skip=('bottom',))
    water = kit.painted('pondWater', '#35504a', scale=2, depth=0.05, rough=0.1)
    m.add([(-w, -0.24, 0.42), (w, -0.24, 0.42), (w, 0.24, 0.42), (-w, 0.24, 0.42)], [(0, 1, 2, 3)], water, smooth=False, hint=(0, 0, 1))


def _hitch(m, spec):
    """A rail to tie a mule to."""
    wood, w = P.timber(P.WOOD_DARK), spec['w'] / 2
    for x in (-w, 0, w):
        m.box((x - 0.07, -0.07, -0.3), (x + 0.07, 0.07, 1.1), wood['Z'], skip=('bottom',))
    P.pole(m, (-w - 0.2, 0, 0.98), (w + 0.2, 0, 0.98), 0.06, wood['X'])


def _tent(m, spec):
    """A carter's camp tent: canvas over a ridge pole, its front tied back, bedding inside."""
    from market import cloth
    can, wood, half, H, R = cloth(spec['cloth']), P.timber(P.WOOD_DARK), 1.5, 2.0, 1.35
    for s in (-1, 1):
        sheet = [(x, s * R * t, H * (1 - t) ** 1.08) for t in (0, 0.5, 1) for x in (-half, 0, half)]
        for h in (1, -1):
            m.add(sheet, [(0, 1, 4, 3), (1, 2, 5, 4), (3, 4, 7, 6), (4, 5, 8, 7)], can, smooth=False, hint=(0, s * h, 0.8 * h))
            m.add([(-half, s * R, 0), (-half, 0, H), (-half - 0.1, s * R * 0.72, 0)], [(0, 1, 2)], can, smooth=False, hint=(h, 0, 0))
    for h in (1, -1):
        m.add([(half, -R, 0), (half, R, 0), (half, 0, H)], [(0, 1, 2)], can, smooth=False, hint=(h, 0, 0))
    P.pole(m, (-half - 0.2, 0, H - 0.03), (half + 0.2, 0, H - 0.03), 0.035, wood['X'])
    for x in (-half, half):
        P.pole(m, (x, 0, -0.1), (x, 0, H), 0.04, wood['Z'])
        for s in (-1, 1):
            P.pole(m, (x, s * 0.1, H - 0.1), (x + math.copysign(0.5, x), s * (R + 0.6), 0), 0.012, P.timber('#8a7a58')['Z'], n=4)
    m.box((-1.0, 0.1, 0.0), (1.1, 0.75, 0.14), cloth('#5d6b55'))


def _fire(m, spec):
    """A camp's fire: a ring of stones, charred logs and embers, a pot on a tripod."""
    rnd, rock = random.Random(spec['seed']), _rockmat()
    for k in range(9):
        a = k * 2 * math.pi / 9
        _rock(m, rnd, (0.55 * math.cos(a), 0.55 * math.sin(a), 0.06), (0.15, 0.13, 0.13), rock)
    m.lathe([(0.5, 0.02), (0.2, 0.09), (0, 0.1)], P.flat('#3b3733', name='ash'), n=10, hint=(0, 0, 1))
    m.lathe([(0.18, 0.1), (0.1, 0.19), (0, 0.2)], kit.painted('lanternPaperd8662c', '#d8662c', scale=7, depth=0.05), n=8, hint=(0, 0, 1))
    wood, iron = P.timber(P.WOOD_DARK), P.flat('#3a3633', name='hoopIron')
    for k in range(3):
        a = k * 2 * math.pi / 3 + 0.4
        P.pole(m, (0.75 * math.cos(a), 0.75 * math.sin(a), 0), (-0.04 * math.cos(a), -0.04 * math.sin(a), 1.43), 0.025, wood['Z'], n=5)
        P.pole(m, (0.3 * math.cos(a + 1), 0.3 * math.sin(a + 1), 0.08), (-0.1 * math.cos(a + 1), -0.1 * math.sin(a + 1), 0.22), 0.045, wood['X'], n=6)
    P.pole(m, (0, 0, 0.7), (0, 0, 1.35), 0.01, iron, n=4)
    m.lathe([(0, 0.42), (0.14, 0.44), (0.21, 0.56), (0.18, 0.7), (0.2, 0.74), (0.16, 0.74), (0.15, 0.62), (0, 0.62)], iron, n=12)


kits.PROPS.update({'fence': _fence, 'woodpile': _woodpile, 'haystack': _haystack, 'sheaves': _sheaves, 'block': _block, 'quern': _quern, 'rack': _rack,
                   'ore': _ore, 'mineCart': _cart, 'trough': _trough, 'hitch': _hitch, 'campTent': _tent, 'campFire': _fire})

# name, w, d, what the recipe needs, and the boxes that stop you
YARD = [
    ('fenceBamboo', 2.0, 0.1, {'prop': 'fence'}, []),
    ('woodPile', 2.2, 0.6, {'prop': 'woodpile'}, [((-1.1, -.3, 0), (1.1, .3, 1.0))]),
    ('hayStack', 2.8, 2.8, {'prop': 'haystack'}, [((-1.0, -1.0, 0), (1.0, 1.0, 2.2))]),
    ('sheaves', 1.6, 1.2, {'prop': 'sheaves'}, []),
    ('chopBlock', 1.6, 1.4, {'prop': 'block'}, [((-.3, -.3, 0), (.3, .3, .55))]),
    ('stoneQuern', 2.4, 2.0, {'prop': 'quern'}, [((-.85, -.85, 0), (.85, .85, 1.0))]),
    ('fishRack', 2.6, 1.1, {'prop': 'rack', 'hung': 'fish'}, [((-1.3, -.2, 0), (1.3, .2, 2.0))]),
    ('netRack', 2.6, 1.1, {'prop': 'rack', 'hung': 'net'}, [((-1.3, -.2, 0), (1.3, .2, 2.0))]),
    ('hideRack', 2.6, 1.1, {'prop': 'rack', 'hung': 'hide'}, [((-1.3, -.2, 0), (1.3, .2, 2.0))]),
    ('oreHeap', 2.6, 2.4, {'prop': 'ore'}, [((-.9, -.9, 0), (.9, .9, .55))]),
    ('oreCart', 1.7, 1.2, {'prop': 'mineCart'}, [((-.8, -.5, 0), (.8, .5, 1.05))]),
    ('waterTrough', 2.0, 0.7, {'prop': 'trough'}, [((-1, -.3, 0), (1, .3, .52))]),
    ('hitchRail', 2.8, 0.2, {'prop': 'hitch'}, [((-1.4, -.1, 0), (1.4, .1, 1.05))]),
    ('campTentA', 3.4, 3.0, {'prop': 'campTent', 'cloth': '#c2b28a'}, [((-1.4, -.9, 0), (1.5, .9, 1.4))]),
    ('campTentB', 3.4, 3.0, {'prop': 'campTent', 'cloth': '#8f6a4a'}, [((-1.4, -.9, 0), (1.5, .9, 1.4))]),
    ('campFire', 1.5, 1.5, {'prop': 'campFire'}, [((-.5, -.5, 0), (.5, .5, .5))]),
]
YARD_COLS = {row[0]: row[4] for row in YARD}
