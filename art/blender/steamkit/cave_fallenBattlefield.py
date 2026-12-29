"""The black-iron trenches (Fallen Battlefield): `cavern_fallenBattlefield`, low, crooked and mostly dark.

It was a sap before it was a mine: soldiers dug it to bring down a wall. They reached the wall's foot, propped it, packed brushwood
and oil round the props, and never lit it. The diggers who came later follow the black iron out of the same tunnels and still find
spearheads. The straight way has fallen in; one goes round it, west or east, and comes to the wall from both sides. Behind the fall,
back from the wall's foot, is the soldiers' bunk room, bowls still on the table. The way in is at the origin and leads to +y.
"""
import math
import random

from mathutils import Matrix, Vector

import country as C
import fallen as F
import kits
import parts as P
from cave_parts import I, bowl, box, loose, oil_lamp, way_out
from caves import bigjar, mat, rockwall
from furniture import table

FORK = (0.0, 20.5, -1.0)
WALL = (0.0, 44.0, -2.4)
BUNKS = (0.0, 34.6, -2.2)
SEAMS = (10.6, 32.0, -1.8)


def broken(c, x, y, z, face):
    """Pit timbers as a fall leaves them: snapped posts, a cap hanging by one end, and the hill come down between them."""
    M, wood = c.at(x, y, z, face), P.timber(P.WOOD_DARK)
    for a, b in (((-1.5, 0, 0), (-1.25, 0.1, 1.5)), ((1.45, 0.1, 0), (0.7, -0.2, 1.75)), ((-1.45, 0.2, 2.25), (0.9, -0.5, 0.75)), ((-0.6, -0.9, 0.1), (1.1, 0.2, 1.1))):
        c.m.strut(M @ Vector(a), M @ Vector(b), 0.22, 0.22, wood['X'])
    for u, v, s in ((-1.0, 0.5, 0.75), (0.1, 0.55, 0.95), (1.05, 0.6, 0.8), (-0.4, 0.7, 1.3), (0.6, 0.9, 1.45), (-0.9, -0.2, 0.4), (0.4, -0.35, 0.45), (1.2, -0.3, 0.35), (-0.1, 1.0, 1.9)):
        p = M @ Vector((u, v, 0))
        _rock(c, p, z, s)
    c.solid(M, (-1.7, -0.45, 0), (1.7, 1.6, 2.4))


def _rock(c, p, z, s):
    C._rock(c.m, c.rnd, (p.x, p.y, z + s * 0.45), (0.62, 0.55, s * 0.62), C._rockmat())


def spearhead(c, at, d, k=1.0):
    """One of the old points, in the rock or in the basket."""
    iron = mat('hoopIron')
    M = Matrix.Translation(at) @ Vector(d).to_track_quat('Z', 'Y').to_matrix().to_4x4()
    c.m.lathe([(0.022 * k, -0.1), (0.02 * k, 0.05), (0.055 * k, 0.12), (0, 0.36 * k)], iron, n=4, M=M, smooth=False)


def in_rock(c, x, y, z, towards, n):
    """Spearheads still in the wall where the digging went through them."""
    d = Vector((*towards, 0)).normalized()
    for _ in range(n):
        a = Vector((x, y, z + c.rnd.uniform(0.8, 1.9))) + Vector((-d.y, d.x, 0)) * c.rnd.uniform(-0.9, 0.9)
        q = c.reach(a, d, 6.0)
        spearhead(c, q - d * 0.02, (-d.x + c.rnd.uniform(-0.4, 0.4), -d.y + c.rnd.uniform(-0.4, 0.4), c.rnd.uniform(-0.2, 0.3)))


def bunk(c, x, y, z, face, blanket):
    M, wood = c.at(x, y, z, face), P.timber(P.WOOD)
    for h in (0.4, 1.35):
        c.m.box((-0.95, -0.38, h), (0.95, 0.38, h + 0.06), wood['X'], M=M)
        c.m.box((-0.92, -0.35, h + 0.06), (0.92, 0.35, h + 0.12), mat('straw'), M=M)
    c.m.box((-0.3, -0.4, 0.5), (0.93, 0.39, 0.56), mat(blanket), M=M)
    for s in (-1, 1):
        for t in (-0.35, 0.35):
            c.m.box((s * 0.92 - 0.04, t - 0.04, 0), (s * 0.92 + 0.04, t + 0.04, 1.6), wood['Z'], M=M, skip=('bottom',))
    c.solid(M, (-0.97, -0.4, 0), (0.97, 0.4, 1.6))


def faggot(c, x, y, z, face, n=9):
    """A bundle of brushwood."""
    M, wood = c.at(x, y, z, face), mat('flat6a5238')
    for k in range(n):
        a = k * 2.4
        r = 0.17 * math.sqrt(k / n)
        P.pole(c.m, tuple(M @ Vector((-0.6, r * math.cos(a), 0.2 + r * math.sin(a)))), tuple(M @ Vector((0.6 + 0.06 * (k % 3), r * math.cos(a) * 1.3, 0.2 + r * math.sin(a) * 1.3))), 0.035, wood, n=4)
    c.m.lathe([(0.23, -0.05), (0.24, 0.0), (0.23, 0.05)], mat('flatb59a6a'), n=8, M=M @ Matrix.Translation((0, 0, 0.2)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), smooth=False, hint=lambda q, o=M @ Vector((0, 0, 0.2)): q - o)


def foundation(c):
    """The foot of the wall they came to bring down, on the props that hold it still."""
    x, y, z = WALL
    stone, wood, dark = P.stone(1.1, 0.5, hexcol='#8a857c'), P.timber(P.WOOD), P.timber(P.WOOD_DARK)
    c.m.box((x - 6.2, y - 1.5, z + 3.05), (x + 6.2, y + 1.5, z + 5.6), stone)
    for s in (-1, 1):
        c.m.box((x - 5.2, y + s * 1.25 - 0.16, z + 2.76), (x + 5.2, y + s * 1.25 + 0.16, z + 3.05), wood['X'])
        for u in (-3.9, -1.3, 1.3, 3.9):
            c.m.box((x + u - 0.15, y + s * 1.25 - 0.15, z - 0.2), (x + u + 0.15, y + s * 1.25 + 0.15, z + 2.76), dark['Z'], skip=('bottom', 'top'))
            c.cols.append([x + u - 0.16, y + s * 1.25 - 0.16, z, x + u + 0.16, y + s * 1.25 + 0.16, z + 2.8])
    for u, v, f in ((-3.9, 0.1, 80), (-3.5, 0.15, 100), (3.9, 0.0, 95), (3.5, -0.1, 84)):  # packed round the outer props, never lit
        faggot(c, x + u, y + v, z, f)
        faggot(c, x + u + 0.05, y + v + 0.05, z + 0.32, f + 8)
    for s in (-1, 1):
        c.cols.append([x + s * 3.7 - 0.5, y - 0.75, z, x + s * 3.7 + 0.5, y + 0.8, z + 0.8])
    for u, v, s in ((-4.4, 1.95, 0.6), (-3.75, 2.2, 0.7), (4.3, 2.0, 0.65)):
        bigjar(c, x + u, y + v, z, s, mat('jar4a2f24'), mat('flatc2a27a'))


def far_lamps(c):
    """Lanterns set down on a stone by the outer wall, on the two ways to the wall's foot where no timbers carry one."""
    for a, b, t, side in (((-11.0, 30.5, -2.2), (-8.0, 38.5, -2.6), 0.85, 1), ((-8.0, 38.5, -2.6), WALL, 0.5, 1),
                          (SEAMS, (9.0, 39.5, -2.2), 0.75, -1), ((9.0, 39.5, -2.2), WALL, 0.45, -1)):
        a, b = Vector(a), Vector(b)
        p = a.lerp(b, t)
        d = Vector((a.y - b.y, b.x - a.x, 0)).normalized() * side
        q = c.reach(p + Vector((0, 0, 0.6)), d, 5.0) - d * 0.42
        C._rock(c.m, random.Random(f'trench lamp {p.x:.1f} {p.y:.1f}'), (q.x, q.y, p.z + 0.05), (0.26, 0.24, 0.2), C._rockmat())
        P.lantern(c.m, (q.x, q.y, p.z + 0.84), r=0.16, paper=kits.LANTERN_CREAM)
        c.light(q.x, q.y, p.z + 1.05, 8.0)


def tunnels(c):
    west = [FORK, (-7.0, 23.0, -1.4), (-11.0, 30.5, -2.2), (-8.0, 38.5, -2.6), WALL]
    east = [FORK, (6.5, 23.5, -1.2), SEAMS, (9.0, 39.5, -2.2), WALL]
    c.tunnel([(0, 0, 0), (1.2, 7.5, -0.2), (-1.2, 14.0, -0.6), FORK], 1.9, 3.0, 7)
    c.tunnel(west, 1.85, 2.9, 7)
    c.tunnel(east, 1.85, 2.9, 7)
    c.tunnel([FORK, (0, 26.4, -1.2)], 1.85, 2.9, 7)      # the straight way, as far as the fall
    c.tunnel([WALL, (0.5, 38.6, -2.3), BUNKS], 1.7, 2.7, 5)
    c.chamber(FORK, 3.6, 3.3)
    c.chamber(WALL, 6.0, 4.6)
    c.chamber(BUNKS, 3.5, 2.9)
    c.chamber(SEAMS, 3.6, 3.2)
    c.carve(P.flat('#4a4139', name='caveAshFloor'), rockwall('caveAsh', '#57504e', 0.22))
    c.mouth(1.9, 3.0)
    g, h = 1.55, 2.38
    c.sets([(0.45, 2.8, -0.07), (1.2, 7.5, -0.2), (-1.2, 14.0, -0.6)], g, h, every=3.4, light=9)
    c.sets([(-7.0, 23.0, -1.4), (-11.0, 30.5, -2.2), (-8.0, 38.5, -2.6)], g, h, every=3.6, light=4)
    c.sets([(8.9, 28.2, -1.55), (7.0, 24.6, -1.27)], g, h, every=3.6, light=9)
    broken(c, 0, 26.6, -1.2, 0)
    broken(c, 0, 32.1, -2.2, 180)
    c.hang(1.0, 25.2, -1.15, 7, low=2.2)  # by the fall, for whoever looks how far it has come
    way_out(c, -0.35, 17.9, -0.9, 1.35)

    # .. the fork: what the diggers have set by the way
    c.cart(1.9, 21.6, -1.0, 35)
    c.hang(0.3, 22.7, -1.0, 9, low=2.5)  # not between the digger at the fork and whoever comes to talk
    c.rubble([(-1.7, 23.6, -1.0)], 0.4)

    # .. the seams, and the basket of what comes out with the iron
    black = P.flat('#2f3238', name='blackIron')
    c.vein(SEAMS, (1, 0.1), 'blackIron', black, n=30, wide=1.7)
    c.vein(SEAMS, (0.45, -1), 'blackIron', black, n=20, wide=1.2)
    c.vein((-11.0, 30.5, -2.2), (-1, 0.15), 'blackIron', black, n=20, wide=1.4)
    c.hang(9.8, 33.0, -1.8, 9, low=2.45)
    c.heap(9.4, 34.6, -1.9, 1.5)
    M = Matrix.Translation((8.4, 30.4, -1.75))
    P.basket(c.m, tuple(M.translation), r=0.36, h=0.42)
    c.cols.append([8.05, 30.05, -1.8, 8.75, 30.75, -1.3])
    for k in range(11):
        a = k * 2.4
        spearhead(c, M @ Vector((0.18 * math.cos(a), 0.18 * math.sin(a), 0.34)), (0.5 * math.cos(a), 0.5 * math.sin(a), 1.0), 1.1)
    for x, y, z, to in ((-10.6, 33.5, -2.3, (1, 0.3)), (-8.6, 26.2, -1.7, (-1, 0.6)), (9.8, 37.0, -2.05, (1, 0.2)), (4.4, 22.8, -1.15, (0.2, 1))):
        in_rock(c, x, y, z, to, 3)

    # .. the wall's foot
    foundation(c)
    c.hang(0, 40.9, -2.4, 10, low=3.4)
    c.hang(0, 47.3, -2.4, 9, low=2.5)
    F._shield(c.m, (2.2, 48.0, -2.38), 0.42, 20, 0.2, 0)
    for x, y, lean, yaw in ((-1.6, 48.6, -0.24, 10), (-1.2, 48.7, -0.2, -6), (-0.8, 48.7, -0.27, 4)):  # left standing against the rock
        F._spear(c.m, (x, y, -2.4), 2.1, lean, yaw, 0, tuft=False)
    c.cols.append([-1.8, 48.4, -2.4, -0.6, 49.4, -0.6])

    # .. the bunk room
    x, y, z = BUNKS
    bunk(c, x - 2.35, y + 0.1, z, 90, 'kitCloth6a3a30')
    bunk(c, x + 2.35, y + 0.1, z, 90, 'kitCloth4a4e44')
    table(c, c.at(x, y - 0.75, z, 0), w=1.5, d=0.8, only=(0, 1))
    for u, v in ((-0.5, -0.95), (-0.1, -0.6), (0.35, -0.95), (0.55, -0.62)):
        bowl(c, x + u, y + v, z + 0.76)
    oil_lamp(c, x + 0.12, y - 0.85, z + 0.76, 7.0)
    for px, py, pz, f in ((2.5, 19.2, -1.0, 60), (10.8, 32.4, -1.8, 90), (-11.4, 30.0, -2.17, -150), (1.9, 41.0, -2.4, 90)):
        c.spot('stand', I, px, py, f, z=pz, look='miner')
    far_lamps(c)


PLANS = {'fallenBattlefield': (loose(('caveAshLoose', '#625a56'), ('blackIronSeam', '#2f3238'))(tunnels), 'cavern_fallenBattlefield', 0.26)}


# -- the sappers' town (undergrounds.py) --------------------------------------------------------------------------------------
# `cavern_sappersTown`: down a well that is a door, to the fork where two armies' tunnels part (arrows to the left, boats to the right), and
# on by either to the hole they broke from both sides, and the mess hall, the letters, the chapel and the water they had in common.

def arrow(c, x, y, z, face, s=0.34, m='flat2f2a28'):
    M = c.at(x, y, z, face)
    for a, b in (((-s / 2, 0), (s / 2, 0)), ((s / 2, 0), (s * 0.18, s * 0.26)), ((s / 2, 0), (s * 0.18, -s * 0.26))):
        c.m.strut(M @ Vector((a[0], -0.012, a[1])), M @ Vector((b[0], -0.012, b[1])), 0.035, 0.014, mat(m))


def small_boat(c, x, y, z, face, s=0.4, m='flate6dfcd'):
    M = c.at(x, y, z, face)
    for a, b in (((-s / 2, 0.05), (-s * 0.28, -0.08)), ((-s * 0.28, -0.08), (s * 0.28, -0.08)), ((s * 0.28, -0.08), (s / 2, 0.05)), ((s / 2, 0.05), (-s / 2, 0.05)), ((0, 0.05), (0, s * 0.8)), ((0, s * 0.8), (s * 0.3, 0.12))):
        c.m.strut(M @ Vector((a[0], -0.012, a[1])), M @ Vector((b[0], -0.012, b[1])), 0.022, 0.014, mat(m))


def sappers(c):
    from underparts import bench, book, candles, crate, crowd, ground, hang, jars, ladder_in, lining, mark, pallet, panel, plank_leaf, pole, pool, rope, sacks, sconce, scribble, shelf, sheet, stream, strokes, thing, view
    a, b = -1.0, -1.5
    hill = [(0, 13, -0.6), (-6.5, 18.5, a), (-9.0, 27.0, -1.3), (-7.0, 34.0, b), (-3.4, 37.4, b)]
    river = [(0, 13, -0.6), (6.5, 18.5, a), (8.6, 26.5, -1.3), (6.8, 34.0, b), (3.4, 37.4, b)]
    c.tunnel([(0, 0.95, 0), (0, 4.6, 0), (0, 12, -0.6)], 1.4, 2.6, 3.2)
    c.tunnel([(0, 13.4, -0.6)], 2.7, 3.0, 2.6)
    for way in (hill, river):
        c.tunnel(way, 1.35, 2.45, 3.4)
    c.tunnel([(-3.4, 37.4, b), (3.4, 37.4, b)], 1.0, 2.35, 2.6)            # the hole, broken from both sides
    c.tunnel([(3.4, 37.4, b), (2.4, 43, b), (1.0, 48, b)], 1.35, 2.5, 3.2)
    c.tunnel([(0, 50.0, b)], 5.2, 3.7, 2.8)                                  # the mess hall
    for door, room, r, h in (((-6.5, 18.5, a), (-12.6, 17.4, a), 2.7, 2.7), ((-9.0, 27, -1.3), (-15.0, 28.0, -1.3), 2.5, 2.7), ((6.5, 18.5, a), (12.6, 17.6, a), 2.7, 2.7),
                             ((8.6, 26.5, -1.3), (14.6, 28.0, -1.3), 2.5, 2.7), ((0, 50, b), (-10.8, 52.5, b), 3.4, 3.8), ((0, 50, b), (10.0, 51.0, b), 2.5, 2.8), ((0, 50, b), (1.0, 60.0, b - 0.2), 2.9, 3.0)):
        c.tunnel([door, room], 1.1, 2.3, 3.2)
        c.tunnel([room], r, h, 2.8)
    c.shaft(0, 1.55, 2.0, 13.0, 1.2)
    c.carve(*ground('Sap', '57504e', '4a4139', 0.18)())
    lining(c, 0, 1.55, 2.75, 12.6, 1.06, P.stone(0.5, 0.26, hexcol='#6d6662'))
    ladder_in(c, 13.0, reach=10.0)
    cut = P.flat('#6a6260', name='underSapFace', scale=1.2, depth=0.14)
    c.sets([(0, 6.0, -0.13), (0, 11.0, -0.53)], 1.4, 2.4, light=2)
    for way in (hill, river):
        for p, q in zip(way[1:-1], way[2:]):
            p, q = Vector(p), Vector(q)
            c.sets([p.lerp(q, 0.3), p.lerp(q, 0.8)], 1.35, 2.25, every=3.4, light=2)
    # .. the fork: a drum, a skin over a jar, on a stand; an arrow cut on one side, a boat chalked on the other
    x, y, z = 0.0, 14.4, -0.6
    for k in range(3):
        t = k * 2.09
        pole(c, (x + 0.34 * math.cos(t), y + 0.34 * math.sin(t), z), (x + 0.2 * math.cos(t), y + 0.2 * math.sin(t), z + 0.42), 0.03, P.timber(P.WOOD)['Z'])
    c.m.lathe([(0, 0.36), (0.2, 0.36), (0.33, 0.55), (0.34, 0.72), (0.25, 0.9), (0.24, 0.93)], P.flat('#6e4433', name='underJar', scale=2), n=16, M=Matrix.Translation((x, y, z)))
    c.m.lathe([(0.27, 0.86), (0.275, 0.94), (0, 0.95)], mat('flatd8cdb2'), n=16, M=Matrix.Translation((x, y, z)))
    c.m.lathe([(0.075, 0.953), (0, 0.956)], mat('flat8a7a5a'), n=9, M=Matrix.Translation((x + 0.05, y - 0.04, z)), hint=(0, 0, 1))  # an ear, in grease
    c.cols.append([x - 0.32, y - 0.32, z, x + 0.32, y + 0.32, z + 0.95])
    thing(c, 'drumStand', x, y - 1.1, z, 180)
    mark(c, 'fork', 0.9, 12.4, z, 180)
    q, f = panel(c, 0, 13.4, z, 128, 0.9, 0.7, 1.1, cut)
    arrow(c, q.x, q.y, z + 1.45, f, -0.5)
    q, f = panel(c, 0, 13.4, z, 52, 0.9, 0.7, 1.1, cut)
    small_boat(c, q.x, q.y, z + 1.35, f)
    hang(c, 0, 12.6, z, 8)
    for n, (way, draw) in enumerate(((hill, arrow), (river, small_boat))):  # and again at every turn
        for k in (1, 2, 3):
            p = Vector(way[k])
            q, f = panel(c, p.x, p.y, p.z, (0, 180)[n], 0.7, 0.55, 1.2, cut, 0.1)
            draw(c, q.x, q.y, p.z + 1.45, f, -0.34 if draw is arrow else 0.36)
    # .. the fall, on the hill men's side
    p = Vector(hill[1]).lerp(Vector(hill[2]), 0.62)
    c.rubble([(p.x - 1.0, p.y + 0.4, p.z), (p.x - 0.7, p.y - 0.7, p.z)], 0.55)
    c.m.strut((p.x - 1.3, p.y + 1.3, p.z + 0.1), (p.x - 0.5, p.y + 0.1, p.z + 1.7), 0.2, 0.2, P.timber(P.WOOD_DARK)['X'])
    mark(c, 'fall', p.x + 0.5, p.y - 1.9, p.z, 180)
    # .. LISTEN, on both sides of one wall
    for s, x in ((-1, -3.4), (1, 3.4)):
        q, f = panel(c, x, 37.4, b, 90, 1.3, 0.6, 1.0, cut, 0.12)
        scribble(c, q.x, q.y, b + 1.32, f, 0.7, 1, size=0.2, line=0.2, m='flat2f2a28' if s < 0 else 'flate6dfcd')
    mark(c, 'listen', -3.4, 37.2, b, 180)
    mark(c, 'gap', 0.0, 37.4, b, -90)
    for s in (-1, 1):  # its edges, tidied up afterwards
        c.m.box((s * 0.5 - 0.12, 36.5, b), (s * 0.5 + 0.12, 36.72, b + 1.9), P.timber(P.WOOD)['Z'])
    # .. where each side slept, and what each kept
    for (x, y, z), cloth, tone in (((-12.6, 17.4, a), 'kitCloth6a3a30', 0), ((12.6, 17.6, a), 'kitCloth3f5873', 1)):
        s = -1 if x < 0 else 1
        for k in range(3):
            pallet(c, x + s * 1.3 - s * 1.15 * k, y + 1.25, z, 0, cloth, w=0.9)
        crate(c, x - s * 0.6, y - 1.7, z, 12)
        oil_lamp(c, x - s * 0.6, y - 1.7, z + 0.42)
        c.light(x, y - 0.6, z + 1.6, 6.5)
        q, f = panel(c, x, y, z, 270, 1.5, 0.8, 1.0, cut)
        for k in range(3):
            c.m.box((q.x - 0.5 + 0.5 * k - 0.03, q.y, z + 1.6), (q.x - 0.5 + 0.5 * k + 0.03, q.y + 0.1, z + 1.66), P.timber(P.WOOD)['Y'])
            c.m.box((q.x - 0.62 + 0.5 * k, q.y + 0.03, z + 1.05), (q.x - 0.38 + 0.5 * k, q.y + 0.09, z + 1.6), mat(cloth))
    x, y, z = -15.0, 28.0, -1.3  # picks and props
    for k in range(5):
        pole(c, (x - 1.2 + 0.3 * k, y + 1.9, z), (x - 1.2 + 0.3 * k, y + 2.2, z + 1.2), 0.024, P.timber(P.WOOD)['Z'])
        c.m.strut((x - 1.42 + 0.3 * k, y + 2.12, z + 1.12), (x - 0.98 + 0.3 * k, y + 2.18, z + 1.2), 0.05, 0.05, mat('hoopIron'))
    for k in range(4):
        pole(c, (x - 1.9, y - 1.2 + 0.2 * k, z + 0.1), (x + 0.4, y - 1.5 + 0.2 * k, z + 0.1), 0.09, P.timber(P.WOOD_DARK)['X'], 7)
    oil_lamp(c, x + 1.0, y + 1.7, z)
    c.light(x + 0.4, y + 0.6, z + 1.6, 6.0)
    x, y, z = 14.6, 28.0, -1.3  # baskets, ropes, a boatman's net
    sacks(c, x + 1.1, y + 1.0, z, 90, ((-0.4, 0), (0.2, 0), (-0.1, 0.4)))
    jars(c, [(x + 0.4, y - 1.7), (x + 1.0, y - 1.5), (x - 0.3, y - 1.8)], z, 0.8)
    for k in range(4):
        rope(c, [(x - 1.3 + 0.5 * k, y + 2.2, z + 1.9), (x - 1.2 + 0.5 * k, y + 2.0, z + 0.3)], 0.015)
    for k in range(5):
        rope(c, [(x - 1.35, y + 2.18 - 0.03 * k, z + 1.8 - 0.3 * k), (x + 0.4, y + 2.18 - 0.03 * k, z + 1.8 - 0.3 * k)], 0.012, sag=0.08)
    oil_lamp(c, x - 1.0, y - 1.4, z)
    c.light(x - 0.4, y - 0.4, z + 1.6, 6.0)
    # .. the mess hall
    x, y, z = 0.0, 50.0, b
    for u in (-1.9, 1.9):
        T = c.at(u, y + 0.4, z, 90)
        table(c, T, w=2.6, d=0.8, only=(), woods=P.timber(P.WOOD_DARK))
        for s in (-1, 1):
            bench(c, u + s * 0.8, y + 0.4, z, 90 * s, 2.4, 0.3)
        for k in range(3):
            bowl(c, u + 0.15 * (-1) ** k, y - 0.5 + 0.8 * k, z + 0.76)
    T = c.at(-3.7, y - 1.4, z, 90)  # a trough of twelve bowls
    for lo, hi in (((-1.0, -0.3, 0.35), (1.0, 0.3, 0.42)), ((-1.0, -0.3, 0.42), (1.0, -0.24, 0.72)), ((-1.0, 0.24, 0.42), (1.0, 0.3, 0.72)), ((-1.0, -0.24, 0.42), (-0.94, 0.24, 0.72)), ((0.94, -0.24, 0.42), (1.0, 0.24, 0.72)),
                   ((-0.8, -0.25, 0), (-0.66, 0.25, 0.35)), ((0.66, -0.25, 0), (0.8, 0.25, 0.35))):
        c.m.box(lo, hi, P.timber(P.WOOD)['X'], M=T)
    c.solid(T, (-1.0, -0.3, 0), (1.0, 0.3, 0.72))
    for k in range(12):
        q = T @ Vector((-0.78 + 0.31 * (k % 6), -0.11 + 0.22 * (k // 6), 0.44))
        bowl(c, q.x, q.y, q.z, 0.1, ('jarc4b08a', 'flat8a7a5a')[k % 2])
    q = T @ Vector((0, 0.95, 0))
    mark(c, 'bowls', q.x + 1.95, q.y, z, -90)
    q, f = panel(c, x, y, z, 90 + 42, 1.7, 1.05, 0.85, P.timber(P.WOOD)['X'], 0.14)  # the board: four words, and a row of pegs under each
    M = c.at(q.x, q.y, z, f)
    for k in range(4):
        u = -0.6 + 0.4 * k
        w = M @ Vector((u, 0, 1.68))
        scribble(c, w.x, w.y, w.z, f, 0.3, 1, size=0.09, line=0.1)
        for j in range(3 if k != 2 else 2):
            w0, w1 = M @ Vector((u - 0.1 + 0.1 * j, 0.03, 1.2)), M @ Vector((u - 0.1 + 0.1 * j, -0.1, 1.22))
            pole(c, w0, w1, 0.014, mat(('flate6dfcd', 'flat2f2a28')[(j + k) % 2]), 5)
    w = M @ Vector((0, -1.1, 0))
    thing(c, 'duty', w.x, w.y, z, f + 180)
    w = M @ Vector((1.15, -0.25, 0))
    crate(c, w.x, w.y, z, f)
    w = M @ Vector((1.2, -1.2, 0))
    mark(c, 'peg', w.x, w.y, z, f + 180)
    q, f = panel(c, x, y, z, 47, 2.3, 1.45, 0.45, cut)  # who has won, draught by draught
    for r in range(2):
        q1 = c.at(q.x, q.y, z, f) @ Vector((-0.55 + 1.1 * r, 0, 1.72))
        scribble(c, q1.x, q1.y, q1.z, f, 0.7, 1, size=0.09, line=0.1)
    q1 = c.at(q.x, q.y, z, f) @ Vector((-1.02, 0, 1.4))
    strokes(c, q1.x, q1.y, q1.z, f, 5, 25, h=0.1, gap=0.07, line=0.2)
    w = c.at(q.x, q.y, z, f) @ Vector((0, -1.1, 0))
    thing(c, 'tally', w.x, w.y, z, f + 180)
    hang(c, 0, 50.4, z, 10)
    hang(c, -2.6, 48.0, z, 8)
    S, tops = shelf(c, 3.6, 47.4, z, -125 + 180, w=1.7, h=1.6, levels=4)  # bread, salt, a book of whose turn it was
    for k in range(7):
        q = S @ Vector((-0.65 + 0.22 * k, 0, tops[1 + k % 2]))
        P.ball(c.m, (q.x, q.y, q.z + 0.06), 0.09, mat('flatc9b48a'), n=7, squash=(1, 1, 0.65), rings=4)
    q = S @ Vector((0.3, 0, tops[3]))
    book(c, q.x, q.y, q.z, 20)
    mark(c, 'shelf', 2.8, 48.4, z, 55)
    # .. two boxes of letters
    x, y, z = 10.0, 51.0, b
    for k, (u, draw) in enumerate(((-0.75, arrow), (0.75, small_boat))):
        M = c.at(x + 0.9, y + u, z, -90)
        box(c, (-0.42, -0.3, 0), (0.42, 0.3, 0.62), P.timber((P.WOOD, P.WOOD_DARK)[k])['X'], M=M)
        q = M @ Vector((0, -0.3, 0.33))
        draw(c, q.x, q.y, q.z, -90, 0.3)
        for j in range(6):
            q = M @ Vector((-0.27 + 0.11 * j, 0.03 * (-1) ** j, 0.63 + 0.008 * j))
            sheet(c, q.x, q.y, q.z, 0.15, 0.2, 25 * j, ('scroll', 'flate6dcc6')[j % 2])
    thing(c, 'letters', x - 0.4, y, z, 90)
    bench(c, x + 0.2, y + 1.9, z, 0, 1.4)
    oil_lamp(c, x + 0.7, y + 1.9, z + 0.45)
    c.light(x, y + 1.0, z + 1.6, 6.5)
    # .. a chapel under the road: two altars out of one rock
    x, y, z = -10.8, 52.5, b
    M = c.at(x - 2.2, y, z, 90)
    st = P.flat('#75706c', name='underAltar', scale=1.3, depth=0.14)
    c.m.box((-1.9, -0.35, 0), (1.9, 1.2, 0.28), st, M=M)
    c.m.box((-0.12, -0.2, 0.28), (0.12, 1.2, 2.3), st, M=M)
    c.solid(M, (-1.9, -0.35, 0), (1.9, 1.2, 1.2))
    for s, draw, tone in ((-1, arrow, 'flat2f2a28'), (1, small_boat, 'flate6dfcd')):
        c.m.box((s * 1.0 - 0.6, 0.0, 0.28), (s * 1.0 + 0.6, 1.2, 1.0), st, M=M)
        q = M @ Vector((s * 1.0, 0.0, 0.6))
        draw(c, q.x, q.y, q.z, 90, 0.34, tone)
        q = M @ Vector((s * 1.0, 0.3, 1.0))
        candles(c, q.x, q.y, q.z, 3, 5.0)
    c.light(x + 0.4, y, z + 1.9, 6.0)
    thing(c, 'chapel', x + 0.2, y, z, -90)
    for s in (-1, 1):
        bench(c, x + 1.5, y + s * 1.6, z, -90, 1.2)
    # .. and water
    x, y, z = 1.0, 60.0, b - 0.2
    st2 = P.stone(0.5, 0.24, hexcol='#6d6662')
    c.m.lathe([(1.25, 0), (1.25, 0.5), (1.0, 0.5), (1.0, 0.1)], st2, n=16, M=Matrix.Translation((x, y + 1.0, z)), smooth=False)
    c.m.lathe([(1.02, 0.36), (0, 0.36)], mat('pondWater'), n=16, M=Matrix.Translation((x, y + 1.0, z)), hint=(0, 0, 1))
    c.cols.append([x - 1.1, y - 0.1, z, x + 1.1, y + 2.1, z + 0.5])
    c.m.lathe([(0, 0), (0.15, 0), (0.18, 0.28), (0.16, 0.28), (0.13, 0.03), (0, 0.03)], P.timber(P.WOOD)['Z'], n=10, M=Matrix.Translation((x + 1.6, y - 0.3, z)), smooth=False)
    mark(c, 'water', x, y - 0.8, z, 180)
    oil_lamp(c, x - 1.6, y - 0.6, z)
    c.light(x - 0.9, y - 0.4, z + 1.6, 7.0)
    view(c, 0, 46.2, b, 180)


MORE = {'sappersTown': (loose(('caveAshLoose', '#625a56'), ('blackIronSeam', '#2f3238'))(sappers), 'cavern_sappersTown', 0.2)}
