"""Two rooms that are drawn but held back: they are in no kit and no set (prep/KIT-D2.md, the fifth set). `scorch_iron` waits for the owner's word
on more new mines (ledger/QUESTIONS.md, part 1, question 3). `circle_room`, the round room under Soul Valley's Inward Circle, is not the jade cleft
that exists (`cavern_soulValley`, the mine at Gorgehead) and waits for the owner's word as well. To use one, move it into delves.py.
"""
from delves import *  # noqa: F401,F403

GREEN = ('caveGreenLoose', '#6a8375')


def door(c, p, face, w=1.25, h=2.0, metal=True, bar=False):
    """A shut door in a frame, its back to the rock behind it; `p` the middle of its foot."""
    M, wood, dark = T(*p) @ turn(face), P.timber(P.WOOD_DARK), paint('Door', '#4a3a30', True)
    for k in range(5):
        x = -w / 2 + w * k / 5
        c.m.box((x + 0.008, -0.04, 0), (x + w / 5 - 0.008, 0.06, h), dark, M=M, skip=('bottom',))
    for s in (-1, 1):
        x0, x1 = sorted((s * w / 2, s * (w / 2 + 0.16)))
        c.m.box((x0, -0.12, -0.2), (x1, 0.6, h + 0.12), wood['Z'], M=M, skip=('bottom',))
    c.m.box((-w / 2 - 0.26, -0.13, h), (w / 2 + 0.26, 0.6, h + 0.2), wood['X'], M=M)
    if metal:
        for z in (0.3, h * 0.55, h - 0.25):
            c.m.box((-w / 2, -0.055, z), (w / 2, -0.035, z + 0.08), iron(), M=M)
    if bar:
        c.m.box((-w / 2 - 0.14, -0.2, h * 0.48), (w / 2 + 0.14, -0.1, h * 0.48 + 0.13), wood['X'], M=M)
    c.solid(M, (-w / 2 - 0.2, -0.15, 0), (w / 2 + 0.2, 0.5, h + 0.2))


@loose(ASH, ('ironRust', '#8a4a2c'))
def scorch_iron(c):
    """The scorch-iron workings: black rock, a seam as red as rust, and one slow fall of lava behind a rail, which is most of the light there is."""
    c.tunnel([(0, 0, 0), (0, 16, -0.6)], 1.9, 3.0, 2.6)
    c.chamber((0.5, 23, -0.6), 6.8, 6.0)
    c.tunnel([(0.5, 23, -0.6), (9, 20.5, -1.2), (13, 18.6, -1.4)], 1.8, 2.8, 2.6)
    c.chamber((14.6, 18.0, -1.4), 3.4, 3.8)
    c.tunnel([(-4.5, 22.0, -0.6), (-10.0, 21.4, -0.6)], 1.35, 2.6)
    c.bowl(1.6, 27.4, -0.6, 2.3, 0.7)
    c.carve(P.flat('#4a4139', name='caveAshFloor'), rockwall('caveAsh', '#57504e', 0.22))
    c.mouth(1.9, 3.0)
    z, hot, crust, n = -0.6, H.coals(), paint('Crust', '#2b2321', True), 18
    quad(c, [(1.6 + 2.36 * math.cos(2 * math.pi * k / n), 27.4 + 2.36 * math.sin(2 * math.pi * k / n), z - 0.2) for k in range(n)], hot, (0, 0, 1))
    for px, py, r in ((0.6, 26.6, 0.55), (2.4, 26.5, 0.42), (2.9, 27.9, 0.5), (0.3, 28.0, 0.36)):  # skins of black on it
        c.m.lathe([(r, z - 0.19), (r * 0.8, z - 0.16), (0, z - 0.15)], crust, n=7, smooth=False, M=T(px, py, 0) @ turn(40 * px))
    back = [c.reach((1.6, 26.5, h), (0, 1, 0), 8) for h in (z + 0.2, z + 1.2, z + 2.2, z + 3.2, z + 4.0)]  # the fall, close on the wall
    rows = [(1.05, back[0].y - 0.55, z - 0.25), (0.8, back[0].y - 0.3, z + 0.2), (0.62, back[1].y - 0.22, z + 1.2), (0.55, back[2].y - 0.2, z + 2.2), (0.42, back[3].y - 0.15, z + 3.2), (0.3, back[4].y + 0.1, z + 4.0)]
    v = [(1.6 + w * s + 0.1 * math.sin(3 * j), yy - (0.14 if s == 0 else 0), zz) for j, (w, yy, zz) in enumerate(rows) for s in (-1, 0, 1)]
    c.m.add(v, [(3 * j + k, 3 * j + k + 1, 3 * j + k + 4, 3 * j + k + 3) for j in range(5) for k in (0, 1)], hot, smooth=True, hint=(0, -1, 0.1))
    for s in (-1, 1):
        for w, yy, zz in rows[1:4]:
            places._block(c.m, c.rnd, (1.6 + s * (w + 0.3), yy + 0.1, zz + 0.3), (0.35, 0.4, 0.6), C._rockmat())
    c.light(1.6, 26.6, z + 1.6, 15)
    posts = [(-1.9, 25.6), (-0.9, 24.6), (0.6, 24.2), (2.2, 24.2), (3.8, 24.7), (4.8, 25.8)]  # the rail
    for k, (px, py) in enumerate(posts):
        c.m.box((px - 0.07, py - 0.07, z - 0.3), (px + 0.07, py + 0.07, z + 1.05), iron(), skip=('bottom',))
        if k:
            a, b = Vector((*posts[k - 1], z)), Vector((px, py, z))
            for h in (0.5, 0.98):
                c.m.strut(a + Vector((0, 0, h)), b + Vector((0, 0, h)), 0.06, 0.06, iron())
            for q in range(4):
                p = a.lerp(b, (q + 0.5) / 4)
                c.cols.append([p.x - 0.26, p.y - 0.22, z, p.x + 0.26, p.y + 0.22, z + 1.05])
    c.track([(0, 2.5, -0.09), (0, 16, -0.6), (0.2, 21.0, -0.6)])
    c.cart(-2.6, 20.2, z, 70)
    c.heap(-3.4, 24.6, z, 1.8)
    c.vein((14.6, 18.0, -1.4), (1, 0.15), 'iron', kit.painted('ironRust', '#8a4a2c', scale=4, depth=0.16), n=26, wide=1.7)
    c.heap(13.2, 20.0, -1.4, 1.5)
    p = c.reach((-7.0, 21.75, z + 1.2), (-1, 0, 0), 6)
    door(c, (p.x + 0.45, 21.7, z), -90)  # toward the cold furnace
    c.sets([(0, 3.2, -0.12), (0, 15.2, -0.57)], 1.9, 2.6, 4.0, light=2)
    for px, py, zz, r in ((-3.0, 21.6, z, 8), (8.6, 20.6, -1.15, 7.5)):
        c.hang(px, py, zz, r, low=2.35)
    for px, py, zz, f, look in ((-1.8, 23.0, z, 30, 'miner'), (12.6, 17.0, -1.4, -110, 'miner')):
        c.spot('stand', I, px, py, f, z=zz, look=look)


# -- Soul Valley --------------------------------------------------------------------------------------------------------------------------

@loose(GREEN, ('jadeSeam', '#63b394'))
def circle_room(c):
    """Under the Inward Circle: a round room in jade rock with thirteen low stones about a still pool, and the sky a long way up."""
    c.tunnel([(0, 0, 0), (0.3, 4.5, -0.3), (-0.2, 9.5, -0.8)], 1.05, 2.7, 2.2)
    c.chamber((0, 14.6, -0.8), 4.7, 4.9)
    c.shaft(0, 14.6, 3.0, 11.0, 0.85)
    c.bowl(0, 14.6, -0.8, 1.35, 0.45)
    c.carve(P.flat('#4a5246', name='caveGreenFloor'), rockwall('caveGreen', '#5c7567', 0.24))
    c.mouth(1.05, 2.7, 7.0)
    c.daylight(0, 13)
    c.water(0, 0.12)
    z, jade, stone = -0.8, P.flat('#63b394', name='jadeVein'), paint('Ring', '#87938a', True)
    for k in range(13):
        a = math.radians(-90 + 27 + (360 - 54) * k / 12)
        x, y = 2.9 * math.cos(a), 14.6 + 2.9 * math.sin(a)
        M = T(x, y, z) @ turn(math.degrees(a) + 90)  # its face to the pool
        c.m.taper((0, 0), -0.2, 0.42, (0.46, 0.4), (0.36, 0.3), stone, M=M, skip=('bottom',))
        quad(c, [tuple(M @ Vector(p)) for p in ((-0.045, 0.192, 0.08), (0.045, 0.192, 0.08), (0.035, 0.168, 0.36), (-0.035, 0.168, 0.36))], jade, tuple(M.to_3x3() @ Vector((0, 1, 0.1))))
        c.cols.append([x - 0.22, y - 0.22, z, x + 0.22, y + 0.22, z + 0.42])
        oil = T(x, y, z + 0.42)
        c.m.lathe([(0, 0), (0.05, 0), (0.09, 0.04), (0.075, 0.04), (0, 0.02)], mat('jar6f7f72'), n=8, M=oil)
        if k % 2 == 0:
            c.m.lathe([(0, 0.025), (0.026, 0.055), (0.016, 0.1), (0, 0.15)], mat('lanternPaperffcf7a'), n=5, M=oil)
    for a in (0, 90, 180):
        c.light(2.5 * math.cos(math.radians(a)), 14.6 + 2.5 * math.sin(math.radians(a)), z + 1.0, 5.0)
    for q in range(9):  # jade in the walls, in patches along a band that climbs and falls as it goes round
        a0 = math.radians(-90 + 40 + 280 * q / 8 + c.rnd.uniform(-9, 9))
        for k in range(c.rnd.choice((5, 8, 10))):
            a = a0 + c.rnd.uniform(-0.2, 0.2)
            d = Vector((math.cos(a), math.sin(a), 0))
            p = c.reach((0, 14.6, z + 1.3 + 0.5 * math.sin(2 * a) + 1.1 * (a - a0) + c.rnd.uniform(-0.13, 0.13)), d, 8)
            s = c.rnd.choice((0.09, 0.14, 0.2, 0.28)) * (1.2 - 2.5 * abs(a - a0))
            C._rock(c.m, c.rnd, tuple(p - d * s * 0.3), (s * 1.2, s * 1.2, s * 0.7), jade)
    c.spot('meditate', I, 0, 12.75, 180, z=z)


def mouth_jade(m, rnd):
    rock_mouth(m, rnd, paint('Green', '#6a8375', True), paint('GreenDark', '#50665a', True), paint('GreenFloor', '#4a5246'), moss=True)
    for x, z, s in ((-1.12, 0.7, 0.13), (1.1, 1.6, 0.16), (1.2, 0.5, 0.1), (-1.0, 1.9, 0.1)):
        lump(m, rnd, (x, -0.38, z), (s, s, s), paint('Jade', '#63b394'), n=6, rings=2)
