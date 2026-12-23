"""The city restaurant one can go into: the web game's restaurant (art/blender/restaurant.py), line for line, at the size it stands
at on a city's square, with a real front wall behind its row of pillars, so that what was an open front is now its porch; and inside
it the dining floor, the keeper's counter and the kitchen. As lodging.py has the inn and rooms.py the teahouse.

From the street it is known by its cooking: a steamer range on the porch, door curtains, wine jars, red lanterns and the kitchen chimney.
"""
from mathutils import Matrix, Vector

import kit
import kits
import landmarks as L
import parts as P
import rooms as R  # it imports this file in turn: nothing of it is used until a room is built
from furniture import Room, lamp, mat, pot, rack, screen, shift, stores, stove, table, tea_things, vat, wares, wood

K = 14 / 9.1  # how much larger than the web game's it stands on its 18 by 14 m plot (FoothillsKits.cs, ModelFit)
IN = 0.2
X, FRONT, WALL, BACK = 3.9 * K, -3.3 * K, -1.8 * K, 3.5 * K  # the pillars' line, and the wall behind it
FLOOR, TOP = 0.6 * K, 3.95 * K
DOOR, HIGH = 2.952, 3.075     # the teahouse's doorway, for its two leaves
CEILING = FLOOR + 3.9
BRICK, CREAM, CLAY_RED = 'stone8a6a58_0.5_0.2_0', 'kitClothd8cdb2', 'kitCloth7a3b34'


def steamers(m, M, n, lid=True):
    """A stack of bamboo steamers."""
    for k in range(n):
        z = k * 0.14
        m.lathe([(0, z), (0.29, z), (0.29, z + 0.115), (0.27, z + 0.115), (0.27, z + 0.14), (0, z + 0.14)], mat('bambooRing'), n=12, M=M, sharp_rings=True)
    z = n * 0.14
    m.lathe([(0.3, z), (0.24, z + 0.07), (0.06, z + 0.1), (0, z + 0.1)] if lid else [(0.27, z), (0, z)], mat('bambooLid' if lid else 'flate6dcc6'), n=12, M=M)


def restaurant(spec, lod=0):
    m, look = kit.Model(L._name(spec, lod)), kits.Look(1)
    roofs, red, brown, stone = look.roof(1), wood(P.RED), wood(P.WOOD), mat('flat7b786f')
    x, y0, yw, y1, fl, top = X, FRONT, WALL, BACK, FLOOR, TOP
    cy, reach, rise = (y0 + y1) / 2, 4.3 * K, 2.5 * K
    eave = P.eave_for(top, (y1 - y0) / 2, reach, rise)
    front = -3.85 * K
    m.box((-4.35 * K, front, 0), (4.35 * K, 3.9 * K, fl), look.stone, skip=('bottom',))
    chimney = (3.05 * K, 2.55 * K)
    if lod < 2:
        m.taper(chimney, top, eave + rise - 0.55, (1.0, 0.8), (0.8, 0.62), mat(BRICK), skip=('bottom',))
        m.box((chimney[0] - 0.5, chimney[1] - 0.41, eave + rise - 0.55), (chimney[0] + 0.5, chimney[1] + 0.41, eave + rise - 0.42), stone)
    bays = [v * K for v in (-3.9, -1.45, 1.45, 3.9)]
    if lod == 2:
        m.box((-x, yw, fl), (x, y1, top), look.wall, skip=('bottom',))
        rx = 4.75 * K
        v, f = [(-rx, cy - reach, eave), (rx, cy - reach, eave), (rx, cy, eave + rise), (-rx, cy, eave + rise), (-rx, cy + reach, eave), (rx, cy + reach, eave)], [(0, 1, 2, 3), (3, 2, 5, 4)]
        m.add(v, f, roofs['tile'], smooth=False, hint=(0, 0, 1))
        m.add(v, f, roofs['under'], smooth=False, hint=(0, 0, -1))
        for s in (-1, 1):  # the gables, and the outer pillars
            m.add([(s * x, y0, top - 0.02), (s * x, y1, top - 0.02), (s * x, cy, eave + rise - 0.1)], [(0, 1, 2)], look.wall, smooth=False, hint=(s, 0, 0))
        for px in bays:
            m.box((px - 0.24, y0 - 0.24, fl), (px + 0.24, y0 + 0.24, top), red['Z'], skip=('bottom', 'top'))
        m.box((-x, y0 - 0.1, top - 1.1 * K), (x, y0 + 0.05, top), mat(CREAM))
        return L._out(m, None, eave + rise)

    windows = []

    def window(centre, w, h, face=0):
        P.panel(m, look.window, centre, w, h, face=face)
        windows.append([round(v, 3) for v in (*centre, w, h, face)])

    P.steps(m, 0, front, 2.6 * K, 4, fl, look.stone, run=0.18 * K, cheeks=stone)
    side = 0.15 * K
    P.shell(m, -x, x, yw, y1, fl, top, look.wall, brown, post=side, round_posts=False, rail=fl + 1.0 * K, posts_x=(-1.45 * K, 1.45 * K), posts_y=(1.2 * K,), doorway=(0, DOOR, HIGH))
    for s in (-1, 1):
        a, b = sorted((s * (DOOR / 2 + 0.12), s * (x - 0.05)))
        m.box((a, yw - 0.03, fl), (b, yw + 0.1, fl + 1.0 * K - 0.07), mat(BRICK), skip=('bottom',))  # brick under the windows
        m.box((s * (DOOR / 2 + 0.07) - 0.08, yw - 0.15, fl), (s * (DOOR / 2 + 0.07) + 0.08, yw + IN + 0.03, fl + HIGH), red['Z'])
        window((s * (x + 0.03), 2.35 * K, fl + 1.75 * K), 1.5 * K, 1.25 * K, s * 90)
        window((s * 2.7 * K, yw - 0.03, fl + 1.72 * K), 1.75 * K, 1.1 * K)
    m.box((-DOOR / 2 - 0.2, yw - 0.16, fl + HIGH - 0.015), (DOOR / 2 + 0.2, yw + IN + 0.05, fl + HIGH + 0.2), red['X'])

    # the row of pillars, the beam over it, and the porch's closed sides
    for px in bays:
        m.lathe([(0, fl), (0.19 * K, fl), (0.19 * K, top - 0.24 * K), (0, top - 0.24 * K)], red['Z'], n=10, sharp_rings=True, M=Matrix.Translation((px, y0, 0)))
        P.foot(m, px, y0, fl - 0.01, stone, size=0.27 * K, height=0.34 * K)
        if lod == 0:
            P.brackets(m, px, y0, top - 0.24 * K, red, [(-1, 0), (1, 0)] if abs(px) < x - 0.1 else [(-px / abs(px), 0)], n=2, reach=0.45 * K)
    m.box((-x - 0.3 * K, y0 - 0.12 * K, top - 0.26 * K), (x + 0.3 * K, y0 + 0.12 * K, top), red['X'])
    planks = mat('planked7d6145_0.34')
    for s in (-1, 1):
        m.box((s * x - 0.1 * K, y0, top - 0.24 * K), (s * x + 0.1 * K, yw, top - 0.02), red['Y'])
        m.box((s * x - 0.07 * K, y0, fl), (s * x + 0.07 * K, yw, fl + 1.0 * K), planks, skip=('bottom',))
        a, b = sorted((s * 1.65 * K, s * 3.7 * K))
        m.box((a, y0 - 0.05 * K, fl), (b, y0 + 0.05 * K, fl + 0.95 * K), planks, skip=('bottom',))
        m.box((a - 0.06, y0 - 0.12, fl + 0.95 * K), (b + 0.06, y0 + 0.12, fl + 1.05 * K), brown['X'])
    for a, b in zip(bays[:-1], bays[1:]):  # curtains under the beam, every other one red
        n = 3 if b - a > 2.6 * K else 2
        w = (b - a - 0.5 * K) / n
        for i in range(n):
            cx = a + 0.25 * K + w * (i + 0.5)
            m.box((cx - w / 2 + 0.05, y0 - 0.03, top - (1.05 if n == 2 else 0.9) * K), (cx + w / 2 - 0.05, y0 + 0.02, top - 0.26 * K), mat(CLAY_RED if n == 3 and i == 1 else CREAM))
    for px in (-3.45, -1.75, 1.75, 3.45):
        P.lantern(m, (px * K, y0 - 0.2 * K, top - 0.5 * K), r=0.25 * K, paper='#b8402e')

    # what is cooked and poured on the porch, on both sides of the way in: the steamer range, and the wine
    N = Matrix.Translation((-2.75 * K, yw - 0.62, fl))
    m.box((-1.15, -0.4, 0), (1.15, 0.4, 0.8), mat(BRICK), M=N, skip=('bottom',))
    m.box((-1.2, -0.45, 0.8), (1.2, 0.42, 0.87), stone, M=N)
    if lod == 0:
        for k, n in ((-0.72, 4), (0.0, 3), (0.72, 5)):
            m.box((k - 0.17, -0.415, 0.12), (k + 0.17, -0.36, 0.46), mat('slitDark'), M=N)
            steamers(m, N @ Matrix.Translation((k, 0, 0.87)), n, lid=k != 0)
        for k in range(5):
            row, col = divmod(k, 3)
            P.jar(m, ((1.95 + 0.52 * col + 0.26 * row) * K, yw - 0.5 - 0.02 * k, fl + 0.7 * row), scale=1.0, body='#5a2f24')
    under = P.roof(m, (4.75 * K, reach), (4.75 * K, 0), eave, eave + rise, roofs, sides='FB', at=(0, cy), lift=0.2 * K, cover='courses', courses=1, lapped=False)
    for s in (-1, 1):
        P.gable(m, s * x, (y1 - y0) / 2, top - 0.02, under, look.wall, wood=brown, face=s, M=Matrix.Translation((0, cy, 0)))
    m.box((-x, yw + 0.05, top - 0.02), (x, yw + 0.17, under(yw - cy) - 0.02), look.wall)  # the front wall goes on up to the tiles

    t, a = IN, DOOR / 2
    cols = [((-4.35 * K, front, 0), (4.35 * K, 3.9 * K, fl)),
            ((-x, y1 - t, fl), (x, y1, top)), ((-x, yw, fl), (-x + t, y1, top)), ((x - t, yw, fl), (x, y1, top)),
            ((-x, yw, fl), (-a, yw + t, top)), ((a, yw, fl), (x, yw + t, top)), ((-a, yw, fl + HIGH), (a, yw + t, top)),
            ((-x, yw, CEILING), (x, y1, CEILING + 0.3))]
    cols += [((-1.3 * K, front - (i + 1) * 0.18 * K, 0), (1.3 * K, front - i * 0.18 * K, fl - (i + 1) * fl / 5)) for i in range(4)]
    cols += [((px - 0.36, y0 - 0.36, fl), (px + 0.36, y0 + 0.36, top)) for px in bays]
    for s in (-1, 1):
        lo, hi = sorted((s * 1.65 * K, s * 3.7 * K))
        cols += [((s * x - 0.11, y0, fl), (s * x + 0.11, yw, fl + 1.0 * K)), ((lo, y0 - 0.1, fl), (hi, y0 + 0.1, fl + 1.05 * K))]
    cols += [((-2.75 * K - 1.2, yw - 1.07, fl), (-2.75 * K + 1.2, yw - 0.2, fl + 0.9)), ((1.95 * K - 0.36, yw - 0.95, fl), (2.99 * K + 0.36, yw - 0.1, fl + 0.7))]
    door = {'x': 0.0, 'y': round(yw, 3), 'z': round(fl, 3), 'w': DOOR, 'h': HIGH}
    within = dict(zip(('x0', 'y0', 'z0', 'x1', 'y1', 'z1'), (round(v, 3) for v in (-x, yw, fl, x, y1, CEILING))))
    return L._out(m, cols, eave + rise, doors=[door], storeys=[round(fl, 3)], windows=windows, within=[within])


L.RECIPES['restaurant'] = restaurant


# -- its room ---------------------------------------------------------------------------------------------

def _meal(r, T, seats, h=0.76):
    """What stands on a table that is being eaten at: a dish or two in the middle, a bowl before each guest."""
    clay, foods = mat('flatd8cdb2'), ('flat8a5a3a', 'flat6f8a4a', 'flatc9a24a')
    for k in range(2):
        N = shift(T, -0.15 + 0.3 * k, 0.06 - 0.12 * k, h)
        r.m.lathe([(0, 0), (0.06, 0), (0.13, 0.03), (0.12, 0.035), (0, 0.02)], clay, n=10, M=N)
        r.m.lathe([(0.1, 0.03), (0.05, 0.065), (0, 0.075)], mat(foods[r.rnd.randrange(3)]), n=8, M=N, hint=(0, 0, 1))
    for i in seats:
        x, y = ((0, -0.38), (0, 0.38), (-0.38, 0), (0.38, 0))[i]
        r.m.lathe([(0, 0), (0.035, 0), (0.075, 0.055), (0.066, 0.055), (0.035, 0.03), (0, 0.03)], clay, n=8, M=shift(T, x, y, h))


def _counter(r, M, w):
    r.m.box((-w / 2, -0.3, 0), (w / 2, 0.3, 0.94), mat('planked7d6145_0.34'), M=M, skip=('bottom',))
    r.m.box((-w / 2 - 0.06, -0.36, 0.94), (w / 2 + 0.06, 0.36, 1.0), r.red['X'], M=M)
    r.solid(M, (-w / 2, -0.33, 0), (w / 2, 0.33, 1.0))


def room(spec):
    """The dining floor, the keeper's counter across its back, and the kitchen in the right-hand corner behind the pass."""
    r = Room(spec['name'], spec['seed'])
    of = dict(spec, name=spec['name'] + 'x')
    R.windows(r, restaurant(of, 1)[1], kits.Look(1))
    m, z, x, f, b = r.m, FLOOR, X - IN, WALL + IN, BACK - IN
    R.floor(r, -x, x, f, b, z)
    R.ceiling(r, -x, x, f, b, CEILING)
    way = [(0, WALL - 0.6), (0, WALL + 2.3)]

    # The keeper's counter, wine behind it, and the slips that say what there is today.
    cx, by = -0.75, b - 1.7
    M = r.at(cx, by, z)
    _counter(r, M, 3.2)
    wares(r, M, -1.35, 0.1, 0.05, 1.0, 'pottery', room=0.4)
    tea_things(r, shift(M, 0.95, 0.05), h=1.0, cups=3)
    for a in (-0.8, 0.8):
        rack(r, r.at(cx + a, b - 0.24, z), 1.5, 'pottery', h=2.1, levels=4)
    m.box((cx - 1.6, b - 0.05, z + 3.12), (cx + 1.6, b, z + 3.18), r.dark['X'])
    for k in range(9):
        px = cx - 1.45 + 0.34 * k
        m.box((px, b - 0.035, z + 2.4 + 0.03 * (k % 3)), (px + 0.2, b - 0.012, z + 3.12), mat('plankedb98a52_0.12'))
    r.spot('keep', r.at(0, 0, z), cx, b - 0.9, 0, way=way + [(-0.4, 1.9), (-2.75, by - 0.55), (-2.75, b - 0.9)], look='merchant')  # as the inn's; the host stands outside

    # The kitchen: a wall toward the counter, the way in beside it, the pass in front, two ranges, water and stores.
    kx, py = 2.0, 1.45
    R.wall(r, kx - 0.06, kx + 0.06, 3.0, b, z, CEILING, [], mat('flate6dfcd'))
    m.box((kx - 0.1, 2.93, z), (kx + 0.1, 3.05, CEILING), r.dark['Z'], skip=('bottom', 'top'))  # the post it ends at
    N = r.at((3.1 + x) / 2, py, z)
    _counter(r, N, x - 3.1)
    half = (x - 3.1) / 2
    steamers(m, shift(N, half - 0.5, 0, 1.0), 3)
    m.box((-half + 0.15, -0.2, 1.0), (-half + 0.75, 0.2, 1.05), mat('logEnd'), M=N)  # the chopping block and its cleaver
    m.box((-half + 0.3, -0.05, 1.05), (-half + 0.55, 0.05, 1.065), mat('kitSteel'), M=N)
    m.box((-half + 0.55, -0.02, 1.05), (-half + 0.7, 0.02, 1.08), r.dark['X'], M=N)
    for k in range(3):
        m.lathe([(0, 0), (0.07, 0), (0.14, 0.035), (0.13, 0.04), (0, 0.025)], mat('flatd8cdb2'), n=10, M=shift(N, -0.05 + 0.06 * (k % 2), 0.02, 1.0 + 0.03 * k))
    stove(r, r.at(3.1, b - 0.45, z), w=1.5, way=way + [(2.5, 0.6), (2.5, b - 1.35)])
    r.spots[-1]['look'] = 'stallholder'  # the cook's; the other range is free for whoever comes to cook
    stove(r, r.at(x - 0.45, 3.05, z, -90), w=1.2, logs=-1, way=way + [(2.5, 0.6), (2.5, 2.4), (4.4, 2.7)])
    vat(r, r.at(x - 0.4, b - 0.4, z), 0.95)
    rail = z + 2.35  # over the pass: ducks and hams hung to dry, and ladles
    m.box((3.2, py - 0.03, rail), (x, py + 0.03, rail + 0.06), r.dark['X'])
    for px in (3.25, x - 0.05):
        m.box((px - 0.03, py - 0.03, rail), (px + 0.03, py + 0.03, CEILING), r.dark['Z'])
    for k in range(6):
        px = 3.6 + 0.36 * k
        m.box((px - 0.006, py - 0.006, rail - 0.12), (px + 0.006, py + 0.006, rail), r.dark['Z'])
        m.lathe([(0, 0), (0.07, 0.04), (0.1, 0.14), (0.06, 0.28), (0.025, 0.34), (0, 0.35)], mat('flat7a3226' if k % 2 else 'flat8a5a3a'), n=8, M=Matrix.Translation((px, py, rail - 0.47)))

    # The dining floor: seven of the seats are for guests, who come up the aisle between the wall tables and the middle one.
    aisle = [(-2.78, -1.2), (-2.78, -0.1)]
    for tx, ty, who, only in ((-4.25, -1.2, ((1, aisle), (3, aisle[:1])), None), (-4.25, 1.35, ((3, aisle + [(-2.78, 1.35)]),), None),
                              (-4.25, 3.95, ((0, aisle + [(-2.78, 2.3), (-3.0, 3.0)]), (3, aisle + [(-2.78, 3.6)])), (0, 2, 3)),
                              (-1.95, 0.75, ((0, [(-1.1, -0.75)]),), (0, 1)), (3.9, -1.0, ((2, [(2.3, -1.0)]),), None)):
        T = r.at(tx, ty, z)
        table(r, T, w=1.1, d=1.1, woods=r.dark, sitters=[(k, way + list(p)) for k, p in who], only=only)
        _meal(r, T, [k for k, _ in who])
        tea_things(r, shift(T, 0.33, 0.33), cups=0)
    screen(r, r.at(-4.55, 2.62, z), w=1.9)
    pot(r, r.at(-x + 0.4, f + 0.35, z), 1.2)
    pot(r, r.at(x - 0.4, f + 0.35, z), 1.2)
    for lx, ly in ((-4.0, 0.1), (0, -0.6), (-3.4, 3.2), (3.7, -0.8), (-0.6, 2.6)):
        lamp(r, lx, ly, CEILING - 0.2, drop=2.2, reach=7.5, paper='#b8402e' if lx == 0 else '#efe2c0')
    lamp(r, 3.7, 3.0, CEILING - 0.2, drop=2.2, reach=6.0)
    spec['levels'] = [(z, z + 3.2)]  # build.py's pictures cut it open at these
    return r


def variants():
    return [('land', 'restaurantOpen', 18.0, 14.0, 1, 1, {'land': 'restaurant', 'open': True, 'base': 'restaurant'}),
            ('room', 'restaurantRoom0', 18.0, 14.0, 1, 1, {'room': 'restaurant', 'base': 'restaurant'})]
