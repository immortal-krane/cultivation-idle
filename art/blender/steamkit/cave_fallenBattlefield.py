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
    way_out(c, -0.35, 17.9, -0.9, 1.35)

    # .. the fork: what the diggers have set by the way
    c.cart(1.9, 21.6, -1.0, 35)
    c.hang(-0.6, 21.2, -1.0, 9, low=2.5)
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
    c.hang(0, 40.9, -2.4, 10, low=2.6)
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
